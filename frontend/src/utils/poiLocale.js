export function getLocalizedField(item, baseField, lang = 'en') {
  if (!item || typeof item !== 'object') return '';

  const nested = item.translations?.[lang]?.[baseField];
  if (typeof nested === 'string' && nested.trim()) return nested;

  const suffixed = item[`${baseField}_${lang}`];
  if (typeof suffixed === 'string' && suffixed.trim()) return suffixed;

  const direct = item[baseField];
  return typeof direct === 'string' ? direct : '';
}

export function getLocalizedList(item, baseField, lang = 'en') {
  if (!item || typeof item !== 'object') return [];

  const nested = item.translations?.[lang]?.[baseField];
  if (Array.isArray(nested) && nested.length > 0) return nested;

  const suffixed = item[`${baseField}_${lang}`];
  if (Array.isArray(suffixed) && suffixed.length > 0) return suffixed;

  const direct = item[baseField];
  if (Array.isArray(direct)) return direct;

  if (typeof direct === 'string' && direct.trim()) {
    try {
      const parsed = JSON.parse(direct);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      return direct
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }

  return [];
}