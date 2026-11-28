import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { sendContactEnquiry } from '../controllers/contact.js';

const router = Router();

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'Too many enquiries. Please try again later.',
  },
});

router.post('/', contactLimiter, sendContactEnquiry);

export default router;