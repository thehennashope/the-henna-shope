import { Router } from 'express';
import rateLimit from 'express-rate-limit';

import {
  signup,
  userLogin,
  verifyEmail,
  resendOTP,
  me,
  forgotPassword,
  verifyResetOtp,
  resetPassword,
  changePassword
} from '../controllers/userAuth.js';
import { requireUser } from '../middleware/auth.js';

const router = Router();

const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests. Please try again later.' }
});

router.post('/signup', signup);
router.post('/login', userLogin);
router.post('/verify-email', verifyEmail);
router.post('/resend-otp', otpLimiter, resendOTP);
router.get('/me', requireUser, me);
router.post('/forgot-password', otpLimiter, forgotPassword);
router.post('/verify-reset-otp', otpLimiter, verifyResetOtp);
router.post('/reset-password', otpLimiter, resetPassword);
router.post('/change-password', requireUser, changePassword);

export default router;