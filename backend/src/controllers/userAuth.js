import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../models/User.js';
import PasswordReset from '../models/PasswordReset.js';
import { sendEmail } from '../utils/emailService.js';
import {
  hashSecret,
  isValidEmail,
  safeCompareHex,
  validatePasswordStrength,
} from '../utils/passwordUtils.js';

// GENERATE OTP
function generateOTP() {
  return crypto.randomInt(100000, 1000000).toString();
}

// HASH OTP
function hashOTP(otp) {
  return hashSecret(otp);
}

// SEND OTP EMAIL
async function sendOTPEmail(email, otp, heading = 'Verify your email address') {
  const subject = 'Your verification code - The Henna Shope';
  const html = `
    <div style="font-family: Arial, sans-serif; padding: 20px; color: #292b24;">
      <h2 style="color: #294b38;">The Henna Shope</h2>
      <p>${heading}:</p>
      <h1 style="letter-spacing: 8px; color: #294b38;">${otp}</h1>
      <p>This OTP expires in 5 minutes.</p>
      <p>If you did not request this, please ignore this email.</p>
    </div>
  `;

  await sendEmail({ to: email, subject, html });
}

// GENERATE JWT
function generateToken(user) {
  return jwt.sign(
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
}


// CUSTOMER SIGNUP
export async function signup(req, res) {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'All fields are required.'
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: 'Password must contain at least 8 characters.'
      });
    }

    const normalizedEmail = String(email).toLowerCase().trim();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser && existingUser.isEmailVerified) {
      return res.status(409).json({
        message: 'An account with this email already exists.'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const otp = generateOTP();
    const otpHash = hashOTP(otp);
    const otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);

    if (existingUser) {
      existingUser.name = name.trim();
      existingUser.password = hashedPassword;
      existingUser.otpHash = otpHash;
      existingUser.otpExpiresAt = otpExpiresAt;
      existingUser.otpAttempts = 0;
      await existingUser.save();
    } else {
      await User.create({
        name: name.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        role: 'user',
        isEmailVerified: false,
        otpHash,
        otpExpiresAt,
        otpAttempts: 0
      });
    }

    try {
      await sendOTPEmail(normalizedEmail, otp);
    } catch (emailError) {
      console.error('OTP email error:', emailError);

      return res.status(500).json({
        message: 'Account created, but OTP email could not be sent. Please try resending the OTP.'
      });
    }

    return res.status(201).json({
      message: 'OTP sent successfully. Please verify your email.',
      email: normalizedEmail
    });

  } catch (error) {
    console.error('Signup error:', error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: 'Email already registered.'
      });
    }

    return res.status(500).json({
      message: 'Unable to create account.'
    });
  }
}


// VERIFY EMAIL OTP
export async function verifyEmail(req, res) {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        message: 'Email and OTP are required.'
      });
    }

    const user = await User.findOne({
      email: String(email).toLowerCase().trim(),
      role: 'user',
      isEmailVerified: false
    }).select('+otpHash +otpExpiresAt +otpAttempts');

    if (!user) {
      return res.status(404).json({
        message: 'Account not found or already verified.'
      });
    }

    if (!user.otpHash || !user.otpExpiresAt) {
      return res.status(400).json({
        message: 'Please request a new OTP.'
      });
    }

    if (user.otpExpiresAt.getTime() < Date.now()) {
      return res.status(400).json({
        message: 'OTP expired. Please request a new one.'
      });
    }

    if (user.otpAttempts >= 5) {
      return res.status(429).json({
        message: 'Too many incorrect attempts. Please request a new OTP.'
      });
    }

    const submittedHash = hashOTP(String(otp).trim());

    const isMatch = crypto.timingSafeEqual(
      Buffer.from(submittedHash, 'hex'),
      Buffer.from(user.otpHash, 'hex')
    );

    if (!isMatch) {
      user.otpAttempts += 1;
      await user.save();

      return res.status(400).json({
        message: 'Incorrect OTP.'
      });
    }

    user.isEmailVerified = true;
    user.otpHash = undefined;
    user.otpExpiresAt = undefined;
    user.otpAttempts = 0;

    await user.save();

    const token = generateToken(user);

    return res.status(200).json({
      message: 'Email verified successfully.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Email verification error:', error);

    return res.status(500).json({
      message: 'Unable to verify email.'
    });
  }
}


// RESEND OTP
export async function resendOTP(req, res) {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: 'Email is required.'
      });
    }

    const user = await User.findOne({
      email: String(email).toLowerCase().trim(),
      role: 'user',
      isEmailVerified: false
    });

    if (!user) {
      return res.status(404).json({
        message: 'Unverified account not found.'
      });
    }

    const otp = generateOTP();

    user.otpHash = hashOTP(otp);
    user.otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);
    user.otpAttempts = 0;

    await user.save();

    await sendOTPEmail(user.email, otp);

    return res.status(200).json({
      message: 'A new OTP has been sent to your email.'
    });

  } catch (error) {
    console.error('Resend OTP error:', error);

    return res.status(500).json({
      message: 'Unable to resend OTP.'
    });
  }
}


// CUSTOMER LOGIN
export async function userLogin(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required.'
      });
    }

    const normalizedEmail = String(email).toLowerCase().trim();

    const user = await User.findOne({
      email: normalizedEmail,
      role: 'user'
    }).select('+password');

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        message: 'Incorrect email or password.'
      });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        message: 'Your account has been blocked by the administrator.',
        isBlocked: true
      });
    }

    if (!user.isEmailVerified) {
      return res.status(403).json({
        message: 'Please verify your email before logging in.',
        requiresVerification: true,
        email: user.email
      });
    }

    const token = generateToken(user);

    return res.status(200).json({
      message: 'Login successful.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error('User login error:', error);

    return res.status(500).json({
      message: 'Unable to login.'
    });
  }
}

// GET CURRENT CUSTOMER PROFILE
export async function me(req, res) {
  return res.status(200).json({
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      isBlocked: Boolean(req.user.isBlocked)
    }
  });
}

// FORGOT PASSWORD - STEP 1: SEND 6-DIGIT OTP
export async function forgotPassword(req, res) {
  try {
    const email = String(req.body?.email || '').toLowerCase().trim();
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }

    const genericMessage =
      'If an account with that email exists, a 6-digit OTP has been sent.';

    const user = await User.findOne({ email, role: 'user' });
    if (!user || user.isBlocked) {
      return res.status(200).json({ message: genericMessage });
    }

    await PasswordReset.updateMany(
      { userId: user._id, role: 'user', used: false },
      { $set: { used: true } }
    );

    const otp = generateOTP();
    await PasswordReset.create({
      userId: user._id,
      email: user.email,
      role: 'user',
      tokenHash: hashOTP(otp),
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
      attempts: 0,
      verified: false,
      used: false,
    });

    await sendOTPEmail(
      user.email,
      otp,
      'Use the following OTP to reset your password'
    );

    return res.status(200).json({ message: genericMessage });
  } catch (error) {
    console.error('Forgot password error:', error.message);
    return res.status(500).json({
      message: 'Unable to process password reset request right now.',
    });
  }
}

// FORGOT PASSWORD - STEP 2: VERIFY RESET OTP
export async function verifyResetOtp(req, res) {
  try {
    const email = String(req.body?.email || '').toLowerCase().trim();
    const otp = String(req.body?.otp || '').trim();

    if (!isValidEmail(email) || !/^\d{6}$/.test(otp)) {
      return res.status(400).json({
        message: 'Valid email and 6-digit OTP are required.',
      });
    }

    const record = await PasswordReset.findOne({
      email,
      role: 'user',
      used: false,
    }).sort({ createdAt: -1 });

    if (!record) {
      return res.status(400).json({
        message: 'No active reset request found. Please request a new OTP.',
      });
    }

    if (record.expiresAt.getTime() < Date.now()) {
      record.used = true;
      await record.save();
      return res.status(400).json({
        message: 'OTP has expired. Please request a new one.',
      });
    }

    if (record.attempts >= 5) {
      return res.status(429).json({
        message: 'Too many incorrect attempts. Please request a new OTP.',
      });
    }

    const submittedHash = hashOTP(otp);
    if (!safeCompareHex(submittedHash, record.tokenHash)) {
      record.attempts += 1;
      await record.save();
      return res.status(400).json({
        message:
          record.attempts >= 5
            ? 'Too many incorrect attempts. Please request a new OTP.'
            : 'Incorrect OTP.',
      });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    record.verified = true;
    record.resetTokenHash = hashSecret(resetToken);
    await record.save();

    return res.status(200).json({
      message: 'OTP verified successfully.',
      resetToken,
    });
  } catch (error) {
    console.error('Verify reset OTP error:', error.message);
    return res.status(500).json({ message: 'Unable to verify OTP.' });
  }
}

// FORGOT PASSWORD - STEP 3: RESET PASSWORD
export async function resetPassword(req, res) {
  try {
    const email = String(req.body?.email || '').toLowerCase().trim();
    const resetToken = String(req.body?.resetToken || '').trim();
    const newPassword = String(req.body?.newPassword || '');
    const confirmPassword = String(req.body?.confirmPassword || '');

    if (!isValidEmail(email) || !resetToken) {
      return res.status(400).json({ message: 'Invalid password reset request.' });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match.' });
    }

    const strengthError = validatePasswordStrength(newPassword);
    if (strengthError) {
      return res.status(400).json({ message: strengthError });
    }

    const record = await PasswordReset.findOne({
      email,
      role: 'user',
      verified: true,
      used: false,
    }).sort({ createdAt: -1 });

    if (!record || record.expiresAt.getTime() < Date.now()) {
      return res.status(400).json({
        message: 'Reset session expired. Please request a new OTP.',
      });
    }

    if (!safeCompareHex(hashSecret(resetToken), record.resetTokenHash)) {
      return res.status(400).json({ message: 'Invalid reset token.' });
    }

    const user = await User.findById(record.userId).select('+password');
    if (!user || user.role !== 'user') {
      return res.status(404).json({ message: 'Account not found.' });
    }

    user.password = await bcrypt.hash(newPassword, 12);
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    record.used = true;
    await record.save();

    return res.status(200).json({
      message: 'Password reset successfully. Please sign in with your new password.',
    });
  } catch (error) {
    console.error('Reset password error:', error.message);
    return res.status(500).json({ message: 'Unable to reset password.' });
  }
}

// CHANGE PASSWORD (AUTHENTICATED USER)
export async function changePassword(req, res) {
  try {
    const oldPassword = String(req.body?.oldPassword || '');
    const newPassword = String(req.body?.newPassword || '');
    const confirmPassword = String(req.body?.confirmPassword || '');

    if (!oldPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({ message: 'All password fields are required.' });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ message: 'New passwords do not match.' });
    }

    const strengthError = validatePasswordStrength(newPassword);
    if (strengthError) {
      return res.status(400).json({ message: strengthError });
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const isOldMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isOldMatch) {
      return res.status(400).json({ message: 'Current password is incorrect.' });
    }

    const isSamePassword = await bcrypt.compare(newPassword, user.password);
    if (isSamePassword) {
      return res.status(400).json({
        message: 'New password must be different from your current password.',
      });
    }

    user.password = await bcrypt.hash(newPassword, 12);
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    const token = generateToken(user);

    return res.status(200).json({
      message: 'Password changed successfully.',
      token,
    });
  } catch (error) {
    console.error('Change password error:', error.message);
    return res.status(500).json({ message: 'Unable to change password.' });
  }
}