import { Router } from 'express';
import { authService } from '../services/authService.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/register', async (req, res, next) => {
  try {
    const result = await authService.register(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const result = await authService.login(req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.get('/me', authenticateToken, (req, res, next) => {
  try {
    const profile = authService.getProfile(req.user.id);
    res.json(profile);
  } catch (err) {
    next(err);
  }
});

export default router;
