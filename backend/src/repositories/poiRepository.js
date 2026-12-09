import db from '../db/database.js';
import { getTranslationMap, getSingleTranslation } from './translationHelper.js';

export const poiRepository = {
  findAll(lang = 'en') {
    const pois = db.prepare('SELECT * FROM pois').all();
    const translations = getTranslationMap('poi', lang);
    return pois.map((poi) => {
      const override = translations.get(poi.id);
      return override ? { ...poi, ...override, lang } : { ...poi, lang: 'en' };
    });
  },

  findById(id, lang = 'en') {
    const poi = db.prepare('SELECT * FROM pois WHERE id = ?').get(id);
    if (!poi) return null;
    const override = getSingleTranslation('poi', poi.id, lang);
    return override ? { ...poi, ...override, lang } : { ...poi, lang: 'en' };
  }
};
