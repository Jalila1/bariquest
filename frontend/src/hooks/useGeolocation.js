import { useEffect, useState, useCallback } from 'react';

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

export function useGeolocation(pois, onEnterPoi, options = {}) {
  const { strictGeofence = true } = options;

  const [position, setPosition] = useState(null);
  const [geoStatus, setGeoStatus] = useState('default'); // 'default' | 'watching' | 'denied' | 'unavailable' | 'simulated'
  const [isSimulated, setIsSimulated] = useState(false);
  const [triggeredPoiIds, setTriggeredPoiIds] = useState([]);

  useEffect(() => {
    if (!('geolocation' in navigator)) {
      setGeoStatus('unavailable');
      return undefined;
    }

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        if (isSimulated) return;
        setGeoStatus('watching');
        setPosition({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude
        });
      },
      (err) => {
        if (isSimulated) return;
        if (err?.code === 1) {
          setGeoStatus('denied');
        } else {
          setGeoStatus('unavailable');
        }
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [isSimulated]);

  useEffect(() => {
    if (!position || !pois?.length) return;
    for (const poi of pois) {
      const dist = haversineMeters(
        position.latitude,
        position.longitude,
        poi.latitude,
        poi.longitude
      );
      const radius = poi.unlock_radius_meters || 60;
      if (dist <= radius && !triggeredPoiIds.includes(poi.id)) {
        setTriggeredPoiIds((prev) => [...prev, poi.id]);
        onEnterPoi?.(poi);
        break;
      }
    }
  }, [position, pois, triggeredPoiIds, onEnterPoi]);

  const isPoiUnlocked = useCallback(
    (poi) => {
      if (!poi) return false;
      if (!strictGeofence) return true;
      if (geoStatus === 'denied' || geoStatus === 'unavailable') return true;
      if (!position) return false;

      const dist = haversineMeters(
        position.latitude,
        position.longitude,
        poi.latitude,
        poi.longitude
      );
      const radius = poi.unlock_radius_meters || 60;
      return dist <= radius;
    },
    [strictGeofence, geoStatus, position]
  );

  const simulateMoveTo = useCallback((poi) => {
    setIsSimulated(true);
    setGeoStatus('simulated');
    setTriggeredPoiIds((prev) => prev.filter((id) => id !== poi.id));
    setPosition({ latitude: poi.latitude, longitude: poi.longitude });
  }, []);

  const useRealGps = useCallback(() => {
    setIsSimulated(false);
    setGeoStatus('default');
    setPosition(null);
    setTriggeredPoiIds([]);
  }, []);

  const resetTriggeredPois = useCallback(() => {
    setTriggeredPoiIds([]);
  }, []);

  return {
    position,
    geoStatus,
    isSimulated,
    isPoiUnlocked,
    simulateMoveTo,
    useRealGps,
    resetTriggeredPois
  };
}