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

export function useGeolocation(pois, onEnterPoi) {
  const [position, setPosition] = useState({ latitude: 41.1292, longitude: 16.8685 });
  const [geoStatus, setGeoStatus] = useState('default'); // 'default' | 'watching' | 'denied' | 'unavailable'
  const [triggeredPoiIds, setTriggeredPoiIds] = useState([]);

  useEffect(() => {
    if (!('geolocation' in navigator)) {
      setGeoStatus('unavailable');
      return undefined;
    }

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setGeoStatus('watching');
        setPosition({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude
        });
      },
      (err) => {
        if (err?.code === 1) {
          setGeoStatus('denied');
        }
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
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
      const radius = poi.unlock_radius_meters || 60;
      if (dist <= radius && !triggeredPoiIds.includes(poi.id)) {
        setTriggeredPoiIds((prev) => [...prev, poi.id]);
        onEnterPoi?.(poi);
        break;
      }
    }
  }, [position, pois, triggeredPoiIds, onEnterPoi]);

  const simulateMoveTo = useCallback((poi) => {
    setTriggeredPoiIds((prev) => prev.filter((id) => id !== poi.id));
    setPosition({ latitude: poi.latitude, longitude: poi.longitude });
  }, []);

  const resetTriggeredPois = useCallback(() => {
    setTriggeredPoiIds([]);
  }, []);

  return { position, geoStatus, simulateMoveTo, resetTriggeredPois };
}