import { Router } from 'express';
import { questService } from '../services/questService.js';
import { questRepository } from '../repositories/questRepository.js';
import { poiRepository } from '../repositories/poiRepository.js';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { createVerifyQuestGeofence } from '../middleware/verifyQuestGeofence.js';

const router = Router();

const questRepoAdapter = {
  findById(id) {
    const numId = Number(id);
    const all = questService.getAllQuests('en') || [];
    return all.find((q) => Number(q.id) === numId) || null;
  }
};

const verifyQuestGeofence = createVerifyQuestGeofence({
  questRepo: questRepoAdapter,
  poiRepo: poiRepository
});

router.get('/', (req, res) => {
  const lang = (req.query.lang || 'en').toString().toLowerCase();
  res.json(questService.getAllQuests(lang));
});

router.get('/progress', authenticateToken, (req, res) => {
  res.json(questRepository.getUserProgress(req.user.id));
});

router.post('/:id/start', authenticateToken, (req, res, next) => {
  try {
    const progress = questService.startQuest({
      userId: req.user.id,
      questId: Number(req.params.id)
    });
    res.json({ started: true, progress });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/complete', authenticateToken, verifyQuestGeofence, (req, res, next) => {
  try {
    const lang = (req.query.lang || req.body.lang || 'en').toString().toLowerCase();
    const result = questService.completeQuest({
      userId: req.user.id,
      questId: Number(req.params.id),
      selectedOptionIndex: Number(req.body.selectedOptionIndex),
      questionIndex: Number(req.body.questionIndex ?? 0),
      lang
    });
    res.json({ ...result, geofence: req.geofenceMeta || null });
  } catch (err) {
    next(err);
  }
});

export default router;
