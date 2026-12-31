export function haversineMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function createVerifyQuestGeofence({ questRepo, poiRepo }) {
  return async function verifyQuestGeofence(req, res, next) {
    try {
      const geofenceMode = (process.env.GEOFENCE_MODE || 'strict').toLowerCase();
      const allowDemoBypass = process.env.ALLOW_DEMO_BYPASS === 'true';

      const { coords, demoBypass, isSimulated } = req.body || {};
      const questId = req.params.id || req.params.questId || req.body?.questId;

      const quest = questRepo?.findById ? await questRepo.findById(questId) : null;
      if (!quest) return res.status(404).json({ error: 'Quest not found' });

      const poi = poiRepo?.findById ? await poiRepo.findById(quest.poi_id) : null;
      if (!poi) return res.status(404).json({ error: 'POI not found' });

      const radius = Number(poi.unlock_radius_meters) || 60;

      if (geofenceMode === 'demo' || (allowDemoBypass && (demoBypass || isSimulated))) {
        req.geofenceMeta = { mode: 'demo', distanceMeters: null, radiusMeters: radius };
        return next();
      }

      const lat = Number(coords?.latitude);
      const lng = Number(coords?.longitude);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        return res.status(403).json({
          error: 'GEOFENCE_COORDS_REQUIRED',
          message: 'Location coordinates are required to submit this quest.',
          unlockRadiusMeters: radius
        });
      }

      const distanceMeters = Math.round(
        haversineMeters(lat, lng, Number(poi.latitude), Number(poi.longitude))
      );

      if (distanceMeters > radius) {
        return res.status(403).json({
          error: 'OUT_OF_GEOFENCE',
          message: `You are ${distanceMeters} m away; must be within ${radius} m.`,
          distanceMeters,
          unlockRadiusMeters: radius
        });
      }

      req.geofenceMeta = { mode: 'strict', distanceMeters, radiusMeters: radius };
      return next();
    } catch (err) {
      return next(err);
    }
  };
}
