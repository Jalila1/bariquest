import db from '../db/database.js';
import { getTranslationMap, getSingleTranslation } from './translationHelper.js';

export const questRepository = {
  findAllWithPoi(lang = 'en') {
    const rows = db
      .prepare(`
        SELECT q.*, p.name AS poi_name, p.latitude, p.longitude, p.unlock_radius_meters
        FROM quests q
        JOIN pois p ON q.poi_id = p.id
      `)
      .all();

    const questTranslations = getTranslationMap('quest', lang);
    const poiTranslations = getTranslationMap('poi', lang);

    return rows.map((row) => {
      const qOverride = questTranslations.get(row.id);
      const pOverride = poiTranslations.get(row.poi_id);
      return {
        ...row,
        ...(qOverride || {}),
        poi_name: pOverride?.name || row.poi_name,
        lang: qOverride ? lang : 'en'
      };
    });
  },

  findById(id, lang = 'en') {
    const quest = db.prepare('SELECT * FROM quests WHERE id = ?').get(id);
    if (!quest) return null;
    const override = getSingleTranslation('quest', quest.id, lang);
    return override ? { ...quest, ...override, lang } : { ...quest, lang: 'en' };
  },

  findUserCompletion(userId, questId) {
    return db
      .prepare(`
        SELECT * FROM user_progress
        WHERE user_id = ? AND quest_id = ? AND status = 'completed'
      `)
      .get(userId, questId);
  },

  startQuest(userId, questId) {
    db.prepare(`
      INSERT INTO user_progress (user_id, quest_id, status, score_earned)
      VALUES (?, ?, 'in_progress', 0)
      ON CONFLICT(user_id, quest_id) DO NOTHING
    `).run(userId, questId);

    return db
      .prepare(`
        SELECT up.quest_id, up.status, up.score_earned, up.completed_at, q.title
        FROM user_progress up
        JOIN quests q ON up.quest_id = q.id
        WHERE up.user_id = ? AND up.quest_id = ?
      `)
      .get(userId, questId);
  },

  getUserProgress(userId) {
    return db
      .prepare(`
        SELECT up.quest_id, up.status, up.score_earned, up.completed_at, q.title
        FROM user_progress up
        JOIN quests q ON up.quest_id = q.id
        WHERE up.user_id = ?
      `)
      .all(userId);
  },

  recordCompletion({ userId, questId, scoreEarned, completedAt }) {
    db.prepare(`
      INSERT INTO user_progress (user_id, quest_id, status, score_earned, completed_at)
      VALUES (?, ?, 'completed', ?, COALESCE(?, CURRENT_TIMESTAMP))
      ON CONFLICT(user_id, quest_id) DO UPDATE SET
        status = 'completed',
        score_earned = excluded.score_earned,
        completed_at = excluded.completed_at
    `).run(userId, questId, scoreEarned, completedAt || null);
  }
};
