import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../models/User.js';
import PasswordReset from '../models/PasswordReset.js';
import { sendEmail } from '../utils/emailService.js';
import {
  hashSecret,
  isValidEmail,
  validatePasswordStrength,
} from '../utils/passwordUtils.js';

// ADMIN LOGIN
export async function login(req, res) {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required.'
      });
    }

    // Find admin by email
    const user = await User.findOne({
      email: String(email).toLowerCase().trim()
    }).select('+password');

    if (!user) {
      return res.status(401).json({
        message: 'Admin account not found.'
      });
    }

    // Verify password
    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        message: 'Incorrect password.'
      });
    }

    // Verify admin role
    if (user.role !== 'admin') {
      return res.status(403).json({
        message: 'Admin access denied.'
      });
    }

    // Generate JWT
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is missing from .env');
    }

    const token = jwt.sign(
      {
        sub: user._id,
        role: user.role,
        tv: user.tokenVersion ?? 0
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || '1d'
      }
    );

    return res.status(200).json({
      token,
      admin: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error('LOGIN ERROR:', error);

    return res.status(500).json({
      message: 'Internal server error.'
    });
  }
}


// GET LOGGED-IN ADMIN PROFILE
export async function me(req, res) {
  try {
    return res.status(200).json({
      admin: req.admin
    });
  } catch (error) {
    console.error('PROFILE ERROR:', error);

    return res.status(500).json({
      message: 'Unable to fetch admin profile.'
    });
  }
}

// ADMIN FORGOT PASSWORD: SEND SINGLE-USE RESET LINK (15 MIN)
export async function forgotPassword(req, res) {
  try {
    const email = String(req.body?.email || '').toLowerCase().trim();
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }

    const genericMessage =
      'If an admin account with that email exists, a password reset link has been sent.';

    const admin = await User.findOne({ email, role: 'admin' });
    if (!admin) {
      return res.status(200).json({ message: genericMessage });
    }

    await PasswordReset.updateMany(
      { userId: admin._id, role: 'admin', used: false },
      { $set: { used: true } }
    );

    const rawToken = crypto.randomBytes(32).toString('hex');
    await PasswordReset.create({
      userId: admin._id,
      email: admin.email,
      role: 'admin',
      tokenHash: hashSecret(rawToken),
      expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      verified: true,
      used: false,
    });

    const clientBase = (process.env.CLIENT_URL || 'http://localhost:5173')
      .split(',')[0]
      .trim()
      .replace(/\/$/, '');
    const resetUrl = `${clientBase}/admin/reset-password/${rawToken}`;

    await sendEmail({
      to: admin.email,
      subject: 'Admin Password Reset - The Henna Shope',
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #292b24;">
          <h2 style="color: #294b38;">The Henna Shope — Admin Console</h2>
          <p>We received a request to reset your admin password.</p>
          <p>Click the button below to set a new password. This link expires in <strong>15 minutes</strong> and can only be used once.</p>
          <p style="margin: 24px 0;">
            <a href="${resetUrl}" style="background: #294b38; color: #fffdf7; padding: 12px 22px; text-decoration: none; border-radius: 6px; font-weight: bold;">
              Reset Admin Password
            </a>
          </p>
          <p style="font-size: 12px; color: #666;">If you did not request this, you can safely ignore this email.</p>
        </div>
      `,
    });

    return res.status(200).json({ message: genericMessage });
  } catch (error) {
    console.error('ADMIN FORGOT PASSWORD ERROR:', error.message);
    return res.status(500).json({
      message: 'Unable to send password reset email right now.',
    });
  }
}

// VALIDATE ADMIN RESET TOKEN
export async function validateResetToken(req, res) {
  try {
    const token = String(req.params.token || '').trim();
    if (!token) {
      return res.status(400).json({ valid: false, message: 'Reset token is required.' });
    }

    const record = await PasswordReset.findOne({
      tokenHash: hashSecret(token),
      role: 'admin',
      used: false,
      expiresAt: { $gt: new Date() },
    });

    if (!record) {
      return res.status(400).json({
        valid: false,
        message: 'This reset link is invalid, expired, or has already been used.',
      });
    }

    return res.status(200).json({ valid: true });
  } catch (error) {
    console.error('VALIDATE RESET TOKEN ERROR:', error.message);
    return res.status(500).json({ valid: false, message: 'Unable to validate token.' });
  }
}

// RESET ADMIN PASSWORD
export async function resetPassword(req, res) {
  try {
    const token = String(req.params.token || '').trim();
    const newPassword = String(req.body?.newPassword || '');
    const confirmPassword = String(req.body?.confirmPassword || '');

    if (!token) {
      return res.status(400).json({ message: 'Reset token is required.' });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match.' });
    }

    const strengthError = validatePasswordStrength(newPassword);
    if (strengthError) {
      return res.status(400).json({ message: strengthError });
    }

    const record = await PasswordReset.findOne({
      tokenHash: hashSecret(token),
      role: 'admin',
      used: false,
      expiresAt: { $gt: new Date() },
    });

    if (!record) {
      return res.status(400).json({
        message: 'This reset link is invalid, expired, or has already been used.',
      });
    }

    const admin = await User.findById(record.userId).select('+password');
    if (!admin || admin.role !== 'admin') {
      return res.status(404).json({ message: 'Admin account not found.' });
    }

    admin.password = await bcrypt.hash(newPassword, 12);
    admin.tokenVersion = (admin.tokenVersion || 0) + 1;
    await admin.save();

    record.used = true;
    await record.save();

    return res.status(200).json({
      message: 'Admin password reset successfully. Please log in with your new password.',
    });
  } catch (error) {
    console.error('ADMIN RESET PASSWORD ERROR:', error.message);
    return res.status(500).json({ message: 'Unable to reset admin password.' });
  }
}
