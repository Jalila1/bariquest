import { Fragment, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { BookOpen, HelpCircle, CheckCircle2 } from 'lucide-react';
import { haversineMeters } from '../hooks/useGeolocation';
import { useLanguage } from '../providers/LanguageProvider';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png'
});

function MapFocusController({ selectedPoi, userPosition, markerRefs }) {
  const map = useMap();

  useEffect(() => {
    if (selectedPoi?.latitude && selectedPoi?.longitude) {
      const targetZoom = Math.max(map.getZoom(), 16);
      map.setView([selectedPoi.latitude, selectedPoi.longitude], targetZoom, {
        animate: true
      });
      const marker = markerRefs.current[selectedPoi.id];
      if (marker) {
        marker.openPopup();
      }
      return;
    }

    if (userPosition?.latitude && userPosition?.longitude) {
      map.panTo([userPosition.latitude, userPosition.longitude], { animate: true });
    }
  }, [
    selectedPoi?.id,
    selectedPoi?.latitude,
    selectedPoi?.longitude,
    userPosition?.latitude,
    userPosition?.longitude,
    map,
    markerRefs
  ]);

  return null;
}

export default function MapView({
  pois,
  quests,
  progress,
  userPosition,
  selectedPoi,
  onSelectPoi,
  onOpenStory,
  onOpenQuiz
}) {
  const { t } = useLanguage();
  const markerRefs = useRef({});
  const defaultCenter = [41.1268, 16.8715];

  const completedQuestIds = new Set(
    (progress || []).filter((p) => p.status === 'completed').map((p) => p.quest_id)
  );

  return (
    <div style={styles.mapWrap}>
      <MapContainer center={defaultCenter} zoom={15} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapFocusController
          selectedPoi={selectedPoi}
          userPosition={userPosition}
          markerRefs={markerRefs}
        />

        {userPosition && (
          <Circle
            center={[userPosition.latitude, userPosition.longitude]}
            radius={16}
            pathOptions={{ color: '#0d9488', fillColor: '#14b8a6', fillOpacity: 0.85 }}
          >
            <Popup>{t('arrivalBariVecchia')}</Popup>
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

          const shortStory = poi.story
            ? poi.story.length > 110
              ? `${poi.story.slice(0, 110)}…`
              : poi.story
            : poi.description;

          return (
            <Fragment key={poi.id}>
              <Circle
                center={[poi.latitude, poi.longitude]}
                radius={poi.unlock_radius_meters || 45}
                pathOptions={{
                  color: isCompletedOpen ? '#16a34a' : isNearby ? '#ea580c' : '#0284c7',
                  fillOpacity: selectedPoi?.id === poi.id ? 0.28 : 0.14
                }}
              />
              <Marker
                ref={(el) => {
                  if (el) {
                    markerRefs.current[poi.id] = el;
                  }
                }}
                position={[poi.latitude, poi.longitude]}
                eventHandlers={{ click: () => onSelectPoi(poi) }}
              >
                <Popup maxWidth={260}>
                  <div style={styles.popupBox}>
                    <div style={styles.popupHeader}>
                      <strong style={styles.popupTitle}>{poi.name}</strong>
                      {isCompletedOpen && <CheckCircle2 size={15} color="#16a34a" />}
                    </div>

                    <div style={styles.popupMeta}>
                      {poi.category}
                      {distMeters !== null ? ` • ${distMeters} m` : ''}
                    </div>

                    <p style={styles.popupStory}>{shortStory}</p>

                    <div style={styles.popupActions}>
                      <button
  type="button"
  style={styles.storyBtn}
  onClick={(e) => {
    e.stopPropagation();
    onSelectPoi(poi);
    onOpenStory?.(poi);
  }}
>
  <BookOpen size={14} />
  {t('listenStory') || 'Story'}
</button>

                      {linkedQuest && (
                        <button
                          type="button"
                          style={styles.quizBtn}
                          onClick={() => {
                            onSelectPoi(poi);
                            onOpenQuiz?.(linkedQuest, poi);
                          }}
                        >
                          <HelpCircle size={14} />
                          {t('openMissionQuiz') || 'Quiz'}
                        </button>
                      )}
                    </div>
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
    height: '380px',
    borderRadius: '20px',
    overflow: 'hidden',
    border: '2px solid #fde68a',
    boxShadow: '0 10px 25px rgba(15, 23, 42, 0.06)'
  },
  popupBox: {
    minWidth: '210px',
    fontFamily: 'inherit'
  },
  popupHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '6px'
  },
  popupTitle: {
    fontSize: '0.95rem',
    color: '#0f172a'
  },
  popupMeta: {
    fontSize: '0.75rem',
    color: '#64748b',
    marginTop: '2px',
    marginBottom: '6px',
    fontWeight: 600
  },
  popupStory: {
    fontSize: '0.82rem',
    color: '#334155',
    lineHeight: 1.4,
    margin: '0 0 10px'
  },
  popupActions: {
    display: 'flex',
    gap: '6px'
  },
  storyBtn: {
    flex: 1,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '4px',
    background: '#ea580c',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    padding: '6px 8px',
    fontSize: '0.78rem',
    fontWeight: 700,
    cursor: 'pointer'
  },
  quizBtn: {
    flex: 1,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '4px',
    background: '#0284c7',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    padding: '6px 8px',
    fontSize: '0.78rem',
    fontWeight: 700,
    cursor: 'pointer'
  }
};