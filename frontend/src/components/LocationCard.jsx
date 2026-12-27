import { Volume2, Square, MapPin, Sparkles, UtensilsCrossed, Compass } from 'lucide-react';
import { useLanguage } from '../providers/LanguageProvider';
import { getLocalizedField, getLocalizedList } from '../utils/poiLocale';

export default function LocationCard({
  poi,
  quest,
  isCompletedOpen,
  justArrived,
  voice,
  onSimulateArrival,
  onOpenQuiz,
}) {
  const { lang, t } = useLanguage();
  if (!poi) return null;

  const name = getLocalizedField(poi, 'name', lang) || poi.name;
  const story =
    getLocalizedField(poi, 'story', lang) ||
    getLocalizedField(poi, 'description', lang) ||
    poi.story ||
    poi.description ||
    '';
  const tip = getLocalizedField(poi, 'tip', lang) || poi.tip || '';
  const origin = getLocalizedField(poi, 'origin', lang) || poi.origin || '';
  const provided = getLocalizedList(poi, 'provided', lang);

  const spokenText = [name, story, origin ? `${t('originHeading')}: ${origin}` : '', tip ? `${t('tipHeading')}: ${tip}` : '']
    .filter(Boolean)
    .join('. ');

  const handleToggleVoice = () => {
    if (!voice?.speak) return;
    if (voice.isSpeaking) {
      voice.stopSpeaking?.();
    } else {
      voice.speak(spokenText);
    }
  };

  return (
    <section className="bq-mission-row" style={{ marginTop: '14px', display: 'block' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
        <div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="bq-node-tag active">
              <MapPin size={12} style={{ marginRight: '4px' }} />
              {t('questPlaceTag')}
            </span>
            {justArrived && <span className="bq-node-tag stamped">{t('arrivedBadge')}</span>}
            {isCompletedOpen && <span className="bq-node-tag stamped">100%</span>}
          </div>
          <h3 style={{ margin: '8px 0 4px', fontSize: '1.2rem', color: '#2b241d' }}>
            <bdi>{name}</bdi>
          </h3>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
          {voice?.speak && (
            <button type="button" className="bq-sfx-btn" onClick={handleToggleVoice}>
              {voice.isSpeaking ? <Square size={14} /> : <Volume2 size={14} />}{' '}
              {voice.isSpeaking ? t('stopListening') : t('listenStory')}
            </button>
          )}
          <button
            type="button"
            className="bq-sfx-btn bq-sfx-btn--teal"
            onClick={() => onSimulateArrival?.(poi)}
          >
            {t('simulateArrival')}
          </button>
          {quest && (
            <button
              type="button"
              className="bq-btn-game"
              onClick={onOpenQuiz}
              style={{ background: '#c05a37', color: '#fff', padding: '8px 14px' }}
            >
              {t('openMissionQuiz')}
            </button>
          )}
        </div>
      </div>

      {story && (
        <div style={{ marginTop: '12px' }}>
          <strong style={{ fontSize: '0.85rem', color: '#6b5e52' }}>{t('storyHeading')}</strong>
          <p style={{ margin: '4px 0 0', lineHeight: 1.55, color: '#2b241d' }}>
            <bdi>{story}</bdi>
          </p>
        </div>
      )}

      {(origin || tip) && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '10px',
            marginTop: '12px',
          }}
        >
          {origin && (
            <div style={{ background: '#f8f5f0', borderRadius: '12px', padding: '10px 12px' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#1f5e6b' }}>
                <Compass size={13} style={{ marginRight: '5px', verticalAlign: '-2px' }} />
                {t('originHeading')}
              </div>
              <div style={{ fontSize: '0.9rem', marginTop: '4px' }}>
                <bdi>{origin}</bdi>
              </div>
            </div>
          )}
          {tip && (
            <div style={{ background: '#fff6e6', borderRadius: '12px', padding: '10px 12px' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#8a4b14' }}>
                <Sparkles size={13} style={{ marginRight: '5px', verticalAlign: '-2px' }} />
                {t('tipHeading')}
              </div>
              <div style={{ fontSize: '0.9rem', marginTop: '4px' }}>
                <bdi>{tip}</bdi>
              </div>
            </div>
          )}
        </div>
      )}

      {provided.length > 0 && (
        <div style={{ marginTop: '12px' }}>
          <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#6b5e52', marginBottom: '6px' }}>
            <UtensilsCrossed size={13} style={{ marginRight: '5px', verticalAlign: '-2px' }} />
            {t('providedHeading')}
          </div>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {provided.map((item, idx) => (
              <span key={idx} className="bq-xp-pill">
                <bdi>{item}</bdi>
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}