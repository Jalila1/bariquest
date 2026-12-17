import { MapPin, ScrollText, User } from 'lucide-react';
import { useLanguage } from '../providers/LanguageProvider';

export default function Navigation({ activeTab, setActiveTab }) {
  const { t } = useLanguage();
  const tabs = [
    { id: 'map', label: t('mapTab'), icon: MapPin },
    { id: 'missions', label: t('questsTab'), icon: ScrollText },
    { id: 'profile', label: t('profileTab'), icon: User }
  ];

  return (
    <nav style={styles.nav} aria-label="Primary sections">
      {tabs.map(({ id, label, icon: Icon }) => {
        const active = activeTab === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            style={{
              ...styles.btn,
              background: active ? '#ea580c' : '#ffffff',
              color: active ? '#ffffff' : '#334155',
              borderColor: active ? '#ea580c' : '#fed7aa',
              boxShadow: active ? '0 6px 14px rgba(234, 88, 12, 0.22)' : 'none'
            }}
          >
            <Icon size={16} />
            <bdi>{label}</bdi>
          </button>
        );
      })}
    </nav>
  );
}

const styles = {
  nav: {
    display: 'flex',
    gap: '10px',
    padding: '12px 20px',
    background: '#fff7ed',
    borderBottom: '1px solid #fed7aa',
    flexWrap: 'wrap'
  },
  btn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '9px 15px',
    border: '1px solid #fed7aa',
    borderRadius: '14px',
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  }
};