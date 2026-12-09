import db from '../db/database.js';
import { getTranslationMap } from '../repositories/translationHelper.js';

export const userRepository = {
  findByEmail(email) {
    return db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  },

  findByUsername(username) {
    return db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  },

  findById(id) {
    return db
      .prepare('SELECT id, username, email, total_points, created_at FROM users WHERE id = ?')
      .get(id);
  },

  create({ username, email, passwordHash }) {
    const stmt = db.prepare(`
      INSERT INTO users (username, email, password_hash)
      VALUES (?, ?, ?)
    `);
    const result = stmt.run(username, email, passwordHash);
    return this.findById(result.lastInsertRowid);
  },

  addPoints(userId, points) {
    db.prepare('UPDATE users SET total_points = total_points + ? WHERE id = ?').run(points, userId);
    return this.findById(userId);
  },

  getBadges(userId, lang = 'en') {
    const rows = db
      .prepare(`
        SELECT b.id, b.name, b.description, b.icon, ub.awarded_at
        FROM user_badges ub
        JOIN badges b ON ub.badge_id = b.id
        WHERE ub.user_id = ?
        ORDER BY ub.awarded_at DESC
      `)
      .all(userId);

    const translations = getTranslationMap('badge', lang);
    return rows.map((b) => {
      const override = translations.get(b.id);
      return override ? { ...b, ...override } : b;
    });
  },

  awardEligibleBadges(userId, totalPoints, lang = 'en') {
    const eligible = db
      .prepare(`
        SELECT id, name, description, icon
        FROM badges
        WHERE points_required <= ?
          AND id NOT IN (SELECT badge_id FROM user_badges WHERE user_id = ?)
      `)
      .all(totalPoints, userId);

    const insertBadge = db.prepare('INSERT INTO user_badges (user_id, badge_id) VALUES (?, ?)');
    const translations = getTranslationMap('badge', lang);

    return eligible.map((badge) => {
      insertBadge.run(userId, badge.id);
      const override = translations.get(badge.id);
      return override ? { ...badge, ...override } : badge;
    });
  }
};
