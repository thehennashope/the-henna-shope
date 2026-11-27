import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  forgotPassword,
  login,
  me,
  resetPassword,
  validateResetToken,
} from '../controllers/auth.js';
import { requireAdmin } from '../middleware/auth.js';

const r = Router();

const resetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests. Please try again later.' },
});

r.post('/login', login);
r.get('/me', requireAdmin, me);
r.post('/forgot-password', resetLimiter, forgotPassword);
r.get('/reset-password/:token/validate', validateResetToken);
r.post('/reset-password/:token', resetLimiter, resetPassword);

export default r;
