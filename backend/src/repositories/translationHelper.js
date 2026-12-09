import db from '../db/database.js';

export function getTranslationMap(entityType, lang) {
  if (!lang || lang === 'en') return new Map();
  const rows = db
    .prepare('SELECT entity_id, payload_json FROM translations WHERE entity_type = ? AND lang = ?')
    .all(entityType, lang);

  const map = new Map();
  for (const row of rows) {
    try {
      map.set(row.entity_id, JSON.parse(row.payload_json));
    } catch {
      // Ignore malformed translation row and fall back to base entity
    }
  }
  return map;
}

export function getSingleTranslation(entityType, entityId, lang) {
  if (!lang || lang === 'en') return null;
  const row = db
    .prepare('SELECT payload_json FROM translations WHERE entity_type = ? AND entity_id = ? AND lang = ?')
    .get(entityType, entityId, lang);
  if (!row) return null;
  try {
    return JSON.parse(row.payload_json);
  } catch {
    return null;
  }
}

export function getSupportedLanguages() {
  const rows = db.prepare('SELECT DISTINCT lang FROM translations ORDER BY lang ASC').all();
  const set = new Set(['en', ...rows.map((r) => r.lang)]);
  return Array.from(set);
}
