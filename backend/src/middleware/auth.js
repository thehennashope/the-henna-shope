import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export async function requireAdmin(req, res, next) {
  try {
    const h = req.headers.authorization || '';
    const token = h.startsWith('Bearer ') ? h.slice(7) : null;
    if (!token) {
      return res.status(401).json({ message: 'Authentication required.' });
    }
    const data = jwt.verify(token, process.env.JWT_SECRET);
    const admin = await User.findById(data.sub).select('name email role tokenVersion');
    if (!admin || admin.role !== 'admin') {
      return res.status(401).json({ message: 'Invalid admin session.' });
    }
    if ((data.tv ?? 0) !== (admin.tokenVersion ?? 0)) {
      return res.status(401).json({ message: 'Session expired. Please log in again.' });
    }
    req.admin = admin;
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
}

export async function requireUser(req, res, next) {
  try {
    const h = req.headers.authorization || '';
    const token = h.startsWith('Bearer ') ? h.slice(7) : null;
    if (!token) {
      return res.status(401).json({ message: 'Authentication required.' });
    }
    const data = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(data.sub).select('name email role isBlocked tokenVersion');
    if (!user || user.role !== 'user') {
      return res.status(401).json({ message: 'Invalid user session.' });
    }
    if ((data.tv ?? 0) !== (user.tokenVersion ?? 0)) {
      return res.status(401).json({ message: 'Session expired. Please log in again.' });
    }
    if (user.isBlocked) {
      return res.status(403).json({
        message: 'Your account has been blocked by the administrator.',
        isBlocked: true,
      });
    }
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
}
