import { Router } from 'express';
import { poiRepository } from '../repositories/poiRepository.js';

const router = Router();

router.get('/', (req, res) => {
  const lang = (req.query.lang || 'en').toString().toLowerCase();
  res.json(poiRepository.findAll(lang));
});

router.get('/:id', (req, res) => {
  const lang = (req.query.lang || 'en').toString().toLowerCase();
  const poi = poiRepository.findById(Number(req.params.id), lang);
  if (!poi) {
    return res.status(404).json({ error: 'POI not found' });
  }
  res.json(poi);
});

export default router;
