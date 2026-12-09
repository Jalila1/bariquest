import { useEffect, useState } from 'react';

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

export function useGeolocation(pois, onEnterPoi) {
  const [position, setPosition] = useState({ latitude: 41.1292, longitude: 16.8685 });
  const [triggeredPoiIds, setTriggeredPoiIds] = useState([]);

  useEffect(() => {
    if (!('geolocation' in navigator)) return;
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setPosition({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude
        });
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 5000 }
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  useEffect(() => {
    if (!position || !pois?.length) return;
    for (const poi of pois) {
      const dist = haversineMeters(
        position.latitude,
        position.longitude,
        poi.latitude,
        poi.longitude
      );
      const radius = poi.unlock_radius_meters || 40;
      if (dist <= radius && !triggeredPoiIds.includes(poi.id)) {
        setTriggeredPoiIds((prev) => [...prev, poi.id]);
        onEnterPoi?.(poi);
        break;
      }
    }
  }, [position, pois, triggeredPoiIds, onEnterPoi]);

  const simulateMoveTo = (poi) => {
    setTriggeredPoiIds((prev) => prev.filter((id) => id !== poi.id));
    setPosition({ latitude: poi.latitude, longitude: poi.longitude });
  };

  return { position, simulateMoveTo };
}
