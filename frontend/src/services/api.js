import { openDB } from 'idb';

const API_BASE = 'http://localhost:5000/api';
const DB_NAME = 'bariquest-offline';
const STORE_NAME = 'syncQueue';

async function getDb() {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    }
  });
}

export async function enqueueOfflineAction(action){
  const db = await getDb();
  const item = {
    id: `offline-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    ...action
  };
  await db.put(STORE_NAME, item);
  return item;
}

export async function getQueuedActions() {
  const db = await getDb();
  return db.getAll(STORE_NAME);
}

export async function clearQueuedActions() {
  const db = await getDb();
  await db.clear(STORE_NAME);
}

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || data.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.code = data.error;
    err.distanceMeters = data.distanceMeters;
    err.unlockRadiusMeters = data.unlockRadiusMeters;
    err.payload = data;
    throw err;
  }
  return data;
}

export const api = {
  register: (payload) => request('/auth/register',{ method: 'POST', body: payload }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  getProfile: (token) => request('/auth/me', { token }),
  getPois: (lang = 'en') => request(`/pois?lang=${encodeURIComponent(lang)}`),
  getQuests: (lang = 'en') => request(`/quests?lang=${encodeURIComponent(lang)}`),
  getProgress: (token) => request('/quests/progress', { token }),
  startQuest: (questId, token) =>
    request(`/quests/${questId}/start`, { method: 'POST', token }),
  completeQuest: (
    questId,
    selectedOptionIndex,
    token,
    lang = 'en',
    questionIndex = 0,
    earnedPointsOverride = null,
    geofence = {}
  ) =>
    request(`/quests/${questId}/complete?lang=${encodeURIComponent(lang)}`, {
      method: 'POST',
      token,
      body: {
        selectedOptionIndex,
        questionIndex,
        earnedPointsOverride,
        lang,
        coords: geofence.coords ?? null,
        isSimulated: Boolean(geofence.isSimulated),
        demoBypass: Boolean(geofence.demoBypass)
      }
    }),
  syncActions: (actions, token, lang = 'en') =>
    request(`/sync?lang=${encodeURIComponent(lang)}`, {
      method: 'POST',
      token,
      body: { actions, lang }
    })
};
