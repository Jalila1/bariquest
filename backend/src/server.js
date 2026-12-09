import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initDatabase } from './db/database.js';
import { getSupportedLanguages } from './repositories/translationHelper.js';
import authRoutes from './routes/authRoutes.js';
import poiRoutes from './routes/poiRoutes.js';
import questRoutes from './routes/questRoutes.js';
import { questService } from './services/questService.js';
import { authenticateToken } from './middleware/authMiddleware.js';

dotenv.config();
initDatabase();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    service: 'BariQuest API',
    status: 'ok',
    endpoints: [
      '/api/health',
      '/api/languages',
      '/api/auth',
      '/api/pois',
      '/api/quests',
      '/api/sync'
    ]
  });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'BariQuest API' });
});

app.get('/api/languages', (req, res) => {
  res.json({
    defaultLanguage: 'en',
    supportedLanguages: getSupportedLanguages()
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/pois', poiRoutes);
app.use('/api/quests', questRoutes);

app.post('/api/sync', authenticateToken, (req, res, next) => {
  try {
    const lang = (req.query.lang || req.body.lang || 'en').toString().toLowerCase();
    const syncReport = questService.syncOfflineActions(req.user.id, req.body.actions, lang);
    res.json(syncReport);
  } catch (err) {
    next(err);
  }
});

app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`BariQuest backend running on http://localhost:${PORT}`);
});
