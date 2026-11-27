import { Router } from 'express';
import * as c from '../controllers/users.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', requireAdmin, (req, res, next) => {
  c.list(req, res).catch(next);
});

router.patch('/:id/block', requireAdmin, (req, res, next) => {
  c.setBlocked(req, res).catch(next);
});

export default router;
