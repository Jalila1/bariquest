import { Fragment } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { haversineMeters } from '../hooks/useGeolocation';
import { useLanguage } from '../providers/LanguageProvider';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png'
});

export default function MapView({
  pois,
  quests,
  progress,
  userPosition,
  selectedPoi,
  onSelectPoi
}) {
  const { t } = useLanguage();
  const center = [41.1275, 16.8695];

  const completedQuestIds = new Set(
    (progress || []).filter((p) => p.status === 'completed').map((p) => p.quest_id)
  );

  return (
    <div style={styles.mapWrap}>
      <MapContainer center={center} zoom={15} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {userPosition && (
          <Circle
            center={[userPosition.latitude, userPosition.longitude]}
            radius={16}
            pathOptions={{ color: '#0d9488', fillColor: '#14b8a6', fillOpacity: 0.85 }}
          >
            <Popup>You are here</Popup>
          </Circle>
        )}

        {pois.map((poi) => {
          const linkedQuest = quests.find((q) => q.poi_id === poi.id);
          const isCompletedOpen = linkedQuest && completedQuestIds.has(linkedQuest.id);
          const distMeters = userPosition
            ? Math.round(
                haversineMeters(
                  userPosition.latitude,
                  userPosition.longitude,
                  poi.latitude,
                  poi.longitude
                )
              )
            : null;
          const isNearby = distMeters !== null && distMeters <= 250;

          return (
            <Fragment key={poi.id}>
              <Circle
                center={[poi.latitude, poi.longitude]}
                radius={poi.unlock_radius_meters || 40}
                pathOptions={{
                  color: isCompletedOpen ? '#16a34a' : isNearby ? '#ea580c' : '#0284c7',
                  fillOpacity: 0.16
                }}
              />
              <Marker
                position={[poi.latitude, poi.longitude]}
                eventHandlers={{ click: () => onSelectPoi(poi) }}
              >
                <Popup>
                  <strong>{poi.name}</strong>
                  {distMeters !== null && <div>Distance: {distMeters} m</div>}
                  <div>
                    {isCompletedOpen
                      ? t('completedOpenTag')
                      : linkedQuest
                        ? t('questPlaceTag')
                        : poi.category}
                  </div>
                </Popup>
              </Marker>
            </Fragment>
          );
        })}
      </MapContainer>
    </div>
  );
}

const styles = {
  mapWrap: {
    height: '360px',
    borderRadius: '20px',
    overflow: 'hidden',
    border: '2px solid #fde68a',
    boxShadow: '0 10px 25px rgba(15, 23, 42, 0.06)'
  }
};
