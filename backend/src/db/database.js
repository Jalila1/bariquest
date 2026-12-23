import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataDir = path.resolve(__dirname, '../../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'bariquest.sqlite');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      total_points INTEGER NOT NULL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS pois (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      unlock_radius_meters INTEGER NOT NULL DEFAULT 40,
      image_url TEXT
    );

    CREATE TABLE IF NOT EXISTS quests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      poi_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      question TEXT NOT NULL,
      options_json TEXT NOT NULL,
      correct_option_index INTEGER NOT NULL,
      points INTEGER NOT NULL DEFAULT 100,
      FOREIGN KEY (poi_id) REFERENCES pois(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS user_question_progress (
  user_id INTEGER NOT NULL,
  quest_id INTEGER NOT NULL,
  question_index INTEGER NOT NULL,
  is_correct INTEGER NOT NULL DEFAULT 0,
  answered_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, quest_id, question_index)
);

    CREATE TABLE IF NOT EXISTS badges (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL,
      icon TEXT NOT NULL,
      points_required INTEGER NOT NULL DEFAULT 100
    );

    CREATE TABLE IF NOT EXISTS user_progress (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      quest_id INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'in_progress',
      score_earned INTEGER NOT NULL DEFAULT 0,
      completed_at DATETIME,
      UNIQUE(user_id, quest_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (quest_id) REFERENCES quests(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS user_badges (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      badge_id INTEGER NOT NULL,
      awarded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, badge_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (badge_id) REFERENCES badges(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS translations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      entity_type TEXT NOT NULL,
      entity_id INTEGER NOT NULL,
      lang TEXT NOT NULL,
      payload_json TEXT NOT NULL,
      UNIQUE(entity_type, entity_id, lang)
    );
  `);

  // Safe migration if an older bariquest.sqlite already exists without unlock_radius_meters
  const poiColumns = db.prepare('PRAGMA table_info(pois)').all().map((c) => c.name);
  if (!poiColumns.includes('unlock_radius_meters')) {
    db.exec('ALTER TABLE pois ADD COLUMN unlock_radius_meters INTEGER NOT NULL DEFAULT 40');
  }
}

export default db;
