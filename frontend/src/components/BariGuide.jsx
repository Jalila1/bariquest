import { useMemo, useState } from 'react';
import { haversineMeters } from '../hooks/useGeolocation';

const GUIDE_SPOTS = [
  // ── 1. Food & Restaurants ────────────────────────────────────────────────
  {
    id: 'nicolaus',
    name: 'Restaurant Nicolaus',
    area: 'Bari',
    category: 'restaurants',
    tag: 'Seafood',
    priceNote: 'Fresh catch',
    whatToTry: 'Fresh Bari seafood',
    atmosphere: 'Relaxed local seafood stop',
    note: 'Your go-to pick for fresh Bari seafood.',
    image: '/guide/nicolaus.jpg',
    latitude: 41.1171,
    longitude: 16.8719,
  },
  {
    id: 'mastro-ciccio',
    name: 'Mastro Ciccio',
    area: 'Bari Vecchia',
    category: 'restaurants',
    tag: 'Street Food',
    priceNote: '€5–15',
    whatToTry: 'Panino con polpo, burrata sandwiches & local specialties',
    atmosphere: 'Informal, lively, great for a quick lunch',
    note: 'Corso Vittorio Emanuele II, 15. Famous for creative Apulian seafood sandwiches.',
    image: '/guide/mastro-ciccio.jpg',
    latitude: 41.1252,
    longitude: 16.8698,
  },
  {
    id: 'osteria-le-arpie',
    name: 'Osteria Le Arpie',
    area: 'Bari Vecchia',
    category: 'restaurants',
    tag: 'Traditional',
    priceNote: '€15–30',
    whatToTry: 'Orecchiette, traditional meat dishes & Barese recipes',
    atmosphere: 'Authentic, rustic tavern under stone arches',
    note: 'Arco del Carmine, 2. Traditional little restaurant in the heart of Bari Vecchia.',
    image: '/guide/osteria-le-arpie.jpg',
    latitude: 41.1281,
    longitude: 16.8712,
  },
  {
    id: 'la-uascezze',
    name: 'La Uascezze',
    area: 'Bari Vecchia',
    category: 'restaurants',
    tag: 'Traditional',
    priceNote: '€15–30',
    whatToTry: 'Antipasti pugliesi, local cheeses, meatballs & focaccia',
    atmosphere: 'Cosy, informal, ideal for dinner with friends',
    note: 'Popular choice for discovering traditional Barese cooking.',
    image: '/guide/la-uascezze.jpg',
    latitude: 41.1284,
    longitude: 16.8692,
  },
  {
    id: 'orecchietteria-san-nicola',
    name: 'Orecchietteria San Nicola',
    area: 'Bari Vecchia',
    category: 'restaurants',
    tag: 'Handmade Pasta',
    priceNote: '€15–25',
    whatToTry: 'Orecchiette alle cime di rapa & seafood pasta',
    atmosphere: 'Small, traditional and local',
    note: 'Great place to discover Bari’s famous handmade pasta.',
    image: '/guide/orecchietteria-san-nicola.jpg',
    latitude: 41.1297,
    longitude: 16.8701,
  },
  {
    id: 'al-sorso-preferito',
    name: 'Al Sorso Preferito',
    area: 'Murat',
    category: 'restaurants',
    tag: 'Classic Bari',
    priceNote: '€15–25',
    whatToTry: "Spaghetti all'assassina (crispy, spicy tomato spaghetti)",
    atmosphere: 'Lively, historic local favorite',
    note: "Well-known name in Bari for traditional food and spaghetti all'assassina.",
    image: '/guide/al-sorso-preferito.jpg',
    latitude: 41.1213,
    longitude: 16.8692,
  },
  {
    id: 'crudo-al-barese',
    name: 'Crudo al Barese',
    area: 'Bari',
    category: 'restaurants',
    tag: 'Crudo & Orecchiette',
    priceNote: 'Barese classics',
    whatToTry: 'Crudo di mare & orecchiette con le braciole',
    atmosphere: 'Authentic Barese dining',
    note: 'Your pick for raw seafood and orecchiette al braciole.',
    image: '/guide/crudo-al-barese.jpg',
    latitude: 41.1271,
    longitude: 16.8705,
  },
  {
    id: 'da-michele',
    name: 'Pizzeria da Michele',
    area: 'Bari',
    category: 'restaurants',
    tag: 'Pizza',
    priceNote: 'Reasonable prices',
    whatToTry: 'Classic pies',
    atmosphere: 'Casual pizza night',
    note: 'Your pick for great pizza at reasonable prices.',
    image: '/guide/da-michele.jpg',
    latitude: 41.1194,
    longitude: 16.8748,
  },
  {
    id: 'chiodo-fisso-bari',
    name: 'Chiodo Fisso Pizzeria',
    area: 'Bari',
    category: 'restaurants',
    tag: 'Pizza',
    priceNote: 'Local pizzeria',
    whatToTry: 'Wood-fired pizza',
    atmosphere: 'Casual neighborhood pizzeria',
    note: 'Your pizzeria pick for Bari nights.',
    image: '/guide/chiodo-fisso.jpg',
    latitude: 41.1221,
    longitude: 16.8691,
  },

  // ── 2. Famous Bakeries, Street Food & Cheap Eats ─────────────────────────
  {
    id: 'santa-rita',
    name: 'Panificio Santa Rita Bari',
    area: 'Bari Vecchia',
    category: 'streetfood',
    tag: 'Famous Bakery',
    priceNote: 'Budget-friendly',
    whatToTry: 'Focaccia barese',
    atmosphere: 'Iconic old-town bakery',
    note: 'Famous bakery in Bari with reasonable prices.',
    image: '/guide/panificio-santa-rita.jpg',
    latitude: 41.1278,
    longitude: 16.8689,
  },
  {
    id: 'panificio-fiore',
    name: 'Panificio Fiore',
    area: 'Bari Vecchia',
    category: 'streetfood',
    tag: 'Historic Bakery (1508)',
    priceNote: '€2–5',
    whatToTry: 'Focaccia barese with tomatoes, olives & oregano',
    atmosphere: 'Historic, fast takeaway snack',
    note: 'Strada Palazzo di Città, 38. One of Bari’s oldest bakeries—ideal for breakfast or a cheap snack.',
    image: '/guide/panificio-fiore.jpg',
    latitude: 41.1288,
    longitude: 16.8681,
  },
  {
    id: 'panificio-violante',
    name: 'Panificio Violante',
    area: 'Bari',
    category: 'streetfood',
    tag: 'Bakery',
    priceNote: 'Cheap eats',
    whatToTry: 'Focaccia & traditional baked goods',
    atmosphere: 'Quick local bakery stop',
    note: 'Traditional bakery known for focaccia and inexpensive snacks.',
    image: '/guide/panificio-violante.jpg',
    latitude: 41.1235,
    longitude: 16.8664,
  },
  {
    id: 'panificio-magda',
    name: 'Panificio Magda',
    area: 'University Area',
    category: 'streetfood',
    tag: 'Student Favorite',
    priceNote: 'Budget-friendly',
    whatToTry: 'Classic tomato focaccia',
    atmosphere: 'Casual, affordable student stop',
    note: 'Popular bakery near the university for cheap, fresh focaccia.',
    image: '/guide/panificio-magda.jpg',
    latitude: 41.1165,
    longitude: 16.8712,
  },
  {
    id: 'el-chiringuito',
    name: 'El Chiringuito',
    area: 'Old Port',
    category: 'streetfood',
    tag: 'Panzerotti & Drinks',
    priceNote: '€2–10',
    whatToTry: 'Fresh panzerotti & cold drinks',
    atmosphere: 'Iconic informal meeting point by the sea',
    note: 'Great for an evening with friends overlooking the old port.',
    image: '/guide/el-chiringuito.jpg',
    latitude: 41.1268,
    longitude: 16.8746,
  },
  {
    id: 'largo-albicocca',
    name: 'Largo Albicocca',
    area: 'Bari Vecchia',
    category: 'streetfood',
    tag: 'Piazza & Street Food',
    priceNote: 'Free square / cheap bites',
    whatToTry: 'Sgagliozze, popizze & nearby pizzeria stops',
    atmosphere: 'Romantic square lit up at night under olive trees',
    note: 'Known as Piazza degli Innamorati—perfect for evening photos and fried Barese snacks.',
    image: '/guide/largo-al-bicoca.jpg',
    latitude: 41.1266,
    longitude: 16.8676,
  },
  {
    id: 'nderr-la-lanz',
    name: 'Nderr la Lanz – Molo San Nicola',
    area: 'Old Port',
    category: 'streetfood',
    tag: 'Seafood Culture',
    priceNote: 'Local market prices',
    whatToTry: 'Fresh raw seafood (crudo di mare)',
    atmosphere: 'Authentic historic fishing pier',
    note: 'Traditional fishing area where locals gather for fresh crudo.',
    image: '/guide/nderr-la-lanz.jpg',
    latitude: 41.1257,
    longitude: 16.8761,
  },

  // ── 3. Cafés, Desserts & Polignano Day Trip ──────────────────────────────
  {
    id: 'tropicana-polignano',
    name: 'Tropicana',
    area: 'Polignano a Mare',
    category: 'cafes',
    tag: 'Coffee & Panna',
    priceNote: 'Day trip stop',
    whatToTry: 'Special coffee with panna and lemon',
    atmosphere: 'Seaside café & local favorite',
    note: 'Your Polignano a Mare recommendation for coffee with lemon and panna.',
    image: '/guide/tropicana-polignano.jpg',
    latitude: 40.9963,
    longitude: 17.2167,
  },
  {
    id: 'gran-caffe-san-nicola',
    name: 'Gran Caffè San Nicola',
    area: 'Bari',
    category: 'cafes',
    tag: 'Classic Café',
    priceNote: 'Café prices',
    whatToTry: 'Italian espresso & breakfast pastry',
    atmosphere: 'Classic Italian coffee stop',
    note: 'Verify exact venue and current hours before visiting.',
    image: '/guide/gran-caffe.jpg',
    latitude: 41.1241,
    longitude: 16.8699,
  },
  {
    id: 'pasticceria-boccia',
    name: 'Pasticceria Boccia',
    area: 'Bari',
    category: 'cafes',
    tag: 'Pastry & Breakfast',
    priceNote: 'Café prices',
    whatToTry: 'Fresh pastries & sporcamuss',
    atmosphere: 'Morning breakfast stop',
    note: 'Verify the nearest branch before heading out.',
    image: '/guide/pasticceria-boccia.jpg',
    latitude: 41.1211,
    longitude: 16.8685,
  },
  {
    id: 'sporcamuss',
    name: 'Sporcamuss',
    area: 'Typical Dessert',
    category: 'cafes',
    tag: 'Must-Try Dessert',
    priceNote: 'Sweet treat',
    whatToTry: 'Warm puff pastry filled with custard & icing sugar',
    atmosphere: 'Order in any traditional Bari pasticceria',
    note: 'Not a venue, but the classic Barese dessert everyone tries.',
    image: '/guide/sporcamuss.jpg',
    latitude: 41.1255,
    longitude: 16.8691,
  },

  // ── 4. Famous Places to Visit in Bari ────────────────────────────────────
  {
    id: 'basilica-san-nicola',
    name: 'Basilica di San Nicola',
    area: 'Bari Vecchia',
    category: 'places',
    tag: 'Monument',
    priceNote: 'Free church entry',
    whatToTry: 'Romanesque architecture & relics of Saint Nicholas',
    atmosphere: 'Historic & iconic',
    note: 'A must-see landmark in Bari Vecchia; check museum access separately.',
    image: '/guide/basilica-san-nicola.jpg',
    latitude: 41.1302,
    longitude: 16.8703,
  },
  {
    id: 'castello-svevo',
    name: 'Castello Svevo',
    area: 'Bari Vecchia',
    category: 'places',
    tag: 'Medieval Castle',
    priceNote: 'Ticketed entry',
    whatToTry: 'Courtyards, walls & photography',
    atmosphere: 'Impressive medieval fortress',
    note: 'Great for history lovers and architecture at the edge of the old town.',
    image: '/guide/castello-svevo.jpg',
    latitude: 41.1285,
    longitude: 16.8664,
  },
  {
    id: 'cattedrale-san-sabino',
    name: 'Cattedrale di San Sabino',
    area: 'Bari Vecchia',
    category: 'places',
    tag: 'Cathedral',
    priceNote: 'Free church entry',
    whatToTry: 'Romanesque facade & underground archaeological area',
    atmosphere: 'Peaceful & historic',
    note: 'Easy to combine with a stroll through Bari Vecchia.',
    image: '/guide/cattedrale-san-sabino.jpg',
    latitude: 41.1284,
    longitude: 16.8689,
  },
  {
    id: 'lungomare-nazario-sauro',
    name: 'Lungomare Nazario Sauro',
    area: 'Seafront',
    category: 'places',
    tag: 'Sunset Walk',
    priceNote: 'Free',
    whatToTry: 'Sunset stroll under the famous street lamps',
    atmosphere: 'Scenic sea views & historic buildings',
    note: 'One of the most beautiful walks in Bari—great for photos and running.',
    image: '/guide/lungomare.jpg',
    latitude: 41.1228,
    longitude: 16.8781,
  },
  {
    id: 'teatro-petruzzelli',
    name: 'Teatro Petruzzelli',
    area: 'Murat',
    category: 'places',
    tag: 'Culture',
    priceNote: 'Events / tours',
    whatToTry: 'Opera, concerts & facade photos',
    atmosphere: 'Grand historic theatre',
    note: 'One of Italy’s most beautiful theatres and a symbol of Bari’s cultural life.',
    image: '/guide/teatro-petruzzelli.jpg',
    latitude: 41.1239,
    longitude: 16.8732,
  },
  {
    id: 'pane-e-pomodoro',
    name: 'Pane e Pomodoro',
    area: 'Central Beach',
    category: 'places',
    tag: 'City Beach',
    priceNote: 'Free',
    whatToTry: 'Swimming & relaxing with friends',
    atmosphere: 'Sunny summer beach vibe',
    note: 'Bari’s best-known central beach—easy to reach without leaving town.',
    image: '/guide/pane-e-pomodoro.jpg',
    latitude: 41.1149,
    longitude: 16.8998,
  },
  {
    id: 'piazza-del-ferrarese',
    name: 'Piazza del Ferrarese',
    area: 'Bari Vecchia',
    category: 'places',
    tag: 'Piazza & Aperitivo',
    priceNote: 'Free',
    whatToTry: 'Evening aperitivo & people-watching',
    atmosphere: 'Lively main meeting point',
    note: 'Surrounded by bars, restaurants and the entrance to Bari Vecchia.',
    image: '/guide/piazza-del-ferrarese.jpg',
    latitude: 41.1264,
    longitude: 16.8719,
  },

  // ── 5. Nightlife, Aperitivo & Fun ────────────────────────────────────────
  {
    id: 'piccolo-bar',
    name: 'Piccolo Bar',
    area: 'Bari',
    category: 'nightlife',
    tag: 'Casual Bar',
    priceNote: 'Bar prices',
    whatToTry: 'Evening drinks with friends',
    atmosphere: 'Casual social meeting point',
    note: 'Your pick for a fun night out—confirm exact address and hours before publishing.',
    image: '/guide/piccolo-bar.jpg',
    latitude: 41.1232,
    longitude: 16.8712,
  },
  {
    id: 'iosa-karaoke',
    name: 'Iosa Karaoke',
    area: 'Bari',
    category: 'nightlife',
    tag: 'Karaoke',
    priceNote: 'Group fun',
    whatToTry: 'Karaoke night with friends',
    atmosphere: 'Energetic & late-night',
    note: 'A fun option for karaoke nights and groups.',
    image: '/guide/iosa-karaoke.jpg',
    latitude: 41.1215,
    longitude: 16.8736,
  },
  {
    id: 'piazza-mercantile',
    name: 'Piazza Mercantile',
    area: 'Bari Vecchia',
    category: 'nightlife',
    tag: 'Aperitivo',
    priceNote: 'Outdoor drinks',
    whatToTry: 'Spritz or local wine outdoors',
    atmosphere: 'Lively evenings in the old town',
    note: 'Classic spot for outdoor drinks and meeting friends after dinner.',
    image: '/guide/piazza-mercantile.jpg',
    latitude: 41.1272,
    longitude: 16.8711,
  },
  {
    id: 'murat-cocktail-bars',
    name: 'Murat Cocktail Bars',
    area: 'Murat',
    category: 'nightlife',
    tag: 'Cocktails & Music',
    priceNote: 'Cocktail bar prices',
    whatToTry: 'Craft cocktails & late evening drinks',
    atmosphere: 'Modern, upbeat nightlife',
    note: 'Explore the Murat district for cocktails, music and evening gatherings.',
    image: '/guide/murat-nightlife.jpg',
    latitude: 41.1219,
    longitude: 16.8702,
  },
];

const MUST_TRY_DISHES = [
  {
    id: 'dish-focaccia',
    name: 'Focaccia barese',
    desc: 'Soft potato-based dough topped with tomatoes, olives and oregano.',
  },
  {
    id: 'dish-panzerotto',
    name: 'Panzerotto',
    desc: 'Fried dough pocket filled with hot tomato and mozzarella.',
  },
  {
    id: 'dish-orecchiette',
    name: 'Orecchiette',
    desc: 'Traditional handmade pasta, especially with turnip greens (cime di rapa).',
  },
  {
    id: 'dish-assassina',
    name: "Spaghetti all'assassina",
    desc: 'Spicy tomato pasta cooked in a skillet until slightly crispy.',
  },
  {
    id: 'dish-crudo',
    name: 'Crudo di mare',
    desc: 'Fresh raw seafood—a true Barese tradition by the old port.',
  },
  {
    id: 'dish-riso-patate-cozze',
    name: 'Riso patate e cozze',
    desc: 'Traditional baked dish of rice, potatoes and mussels.',
  },
];

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'restaurants', label: 'Food & Restaurants' },
  { id: 'streetfood', label: 'Bakeries & Street Food' },
  { id: 'cafes', label: 'Cafés & Desserts' },
  { id: 'places', label: 'Places to Visit' },
  { id: 'nightlife', label: 'Nightlife & Aperitivo' },
  { id: 'dishes', label: 'Must-Try Dishes' },
];

function formatDistance(meters) {
  if (meters === null || meters === undefined || Number.isNaN(meters)) return null;
  if (meters >= 1000) return `${(meters / 1000).toFixed(1)} km`;
  return `${Math.round(meters)} m`;
}

export default function BariGuide({ userLocation = null, onBack = null }) {
  const [filter, setFilter] = useState('all');
  const [brokenImages, setBrokenImages] = useState({});

  const spots = useMemo(() => {
    if (filter === 'dishes') return [];
    const filtered =
      filter === 'all'
        ? GUIDE_SPOTS
        : GUIDE_SPOTS.filter((spot) => spot.category === filter);

    return filtered.map((spot) => ({
      ...spot,
      distanceMeters: userLocation
        ? haversineMeters(
            userLocation.latitude,
            userLocation.longitude,
            spot.latitude,
            spot.longitude
          )
        : null,
    }));
  }, [filter, userLocation]);

  return (
    <section style={styles.wrap}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>Bari &amp; Polignano Guide</h2>
          <p style={styles.subtitle}>
            Affordable restaurants, historic bakeries, must-try Barese dishes, hidden gems,
            nightlife, cafés, and Polignano a Mare favorites.
          </p>
        </div>
        {onBack && (
          <button type="button" className="bq-sfx-btn" onClick={onBack}>
            Back to Map
          </button>
        )}
      </div>

      <div style={styles.filterRow}>
        {FILTERS.map((item) => {
          const active = filter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              style={{
                ...styles.filterBtn,
                background: active ? '#c05a37' : '#ffffff',
                color: active ? '#ffffff' : '#2b241d',
                borderColor: active ? '#c05a37' : '#e6dccb',
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {(filter === 'dishes' || filter === 'all') && (
        <div style={styles.dishesPanel}>
          <h3 style={styles.dishesTitle}>Must-Try Dishes in Bari</h3>
          <div style={styles.dishesGrid}>
            {MUST_TRY_DISHES.map((dish) => (
              <div key={dish.id} style={styles.dishCard}>
                <strong style={styles.dishName}>{dish.name}</strong>
                <span style={styles.dishDesc}>{dish.desc}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {filter !== 'dishes' && (
        <div style={styles.grid}>
          {spots.map((spot) => {
            const dist = formatDistance(spot.distanceMeters);
            const showFallback = Boolean(brokenImages[spot.id]);

            return (
              <article key={spot.id} style={styles.card}>
                <div style={styles.photoBox}>
                  {!showFallback ? (
                    <img
                      src={spot.image}
                      alt={spot.name}
                      style={styles.photo}
                      onError={() =>
                        setBrokenImages((prev) => ({ ...prev, [spot.id]: true }))
                      }
                    />
                  ) : (
                    <div style={styles.photoFallback}>
                      <strong>{spot.area}</strong>
                      <span>Add {spot.image}</span>
                    </div>
                  )}
                </div>

                <div style={styles.body}>
                  <div style={styles.metaRow}>
                    <span style={styles.tag}>{spot.tag}</span>
                    <span style={styles.area}>
                      {spot.area}
                      {dist ? ` • ${dist}` : ''}
                    </span>
                  </div>

                  <h3 style={styles.name}>{spot.name}</h3>
                  <p style={styles.note}>{spot.note}</p>

                  {spot.whatToTry && (
                    <div style={styles.detailLine}>
                      <strong>Try:</strong> {spot.whatToTry}
                    </div>
                  )}
                  {spot.atmosphere && (
                    <div style={styles.detailLine}>
                      <strong>Vibe:</strong> {spot.atmosphere}
                    </div>
                  )}
                  <div style={styles.priceNote}>{spot.priceNote}</div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

const styles = {
  wrap: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '12px',
    flexWrap: 'wrap',
    background: '#ffffff',
    border: '1px solid #e6dccb',
    borderRadius: '16px',
    padding: '18px 20px',
    boxShadow: '0 2px 8px rgba(43, 36, 29, 0.05)',
  },
  title: {
    margin: 0,
    fontSize: '1.35rem',
    color: '#2b241d',
  },
  subtitle: {
    margin: '6px 0 0',
    fontSize: '0.92rem',
    color: '#6b5e52',
    maxWidth: '680px',
  },
  filterRow: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
  },
  filterBtn: {
    padding: '8px 14px',
    borderRadius: '999px',
    border: '1px solid #e6dccb',
    fontSize: '0.84rem',
    fontWeight: 700,
    cursor: 'pointer',
  },
  dishesPanel: {
    background: '#fffdf9',
    border: '1px solid #e6dccb',
    borderRadius: '16px',
    padding: '16px 18px',
    boxShadow: '0 2px 8px rgba(43, 36, 29, 0.04)',
  },
  dishesTitle: {
    margin: '0 0 10px',
    fontSize: '1.05rem',
    color: '#1f5e6b',
  },
  dishesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
    gap: '10px',
  },
  dishCard: {
    background: '#f8f5f0',
    border: '1px solid #e6dccb',
    borderRadius: '12px',
    padding: '10px 12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '3px',
  },
  dishName: {
    color: '#c05a37',
    fontSize: '0.9rem',
  },
  dishDesc: {
    color: '#6b5e52',
    fontSize: '0.82rem',
    lineHeight: 1.4,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(275px, 1fr))',
    gap: '14px',
  },
  card: {
    background: '#ffffff',
    border: '1px solid #e6dccb',
    borderRadius: '16px',
    overflow: 'hidden',
    boxShadow: '0 2px 8px rgba(43, 36, 29, 0.05)',
    display: 'flex',
    flexDirection: 'column',
  },
  photoBox: {
    height: '165px',
    background: '#f1ebe1',
    overflow: 'hidden',
  },
  photo: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block',
  },
  photoFallback: {
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '4px',
    color: '#6b5e52',
    fontSize: '0.82rem',
    padding: '12px',
    textAlign: 'center',
  },
  body: {
    padding: '14px 16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    flex: 1,
  },
  metaRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '8px',
    flexWrap: 'wrap',
  },
  tag: {
    background: '#fcebe4',
    color: '#c05a37',
    fontSize: '0.74rem',
    fontWeight: 700,
    padding: '3px 9px',
    borderRadius: '999px',
  },
  area: {
    fontSize: '0.78rem',
    color: '#1f5e6b',
    fontWeight: 700,
  },
  name: {
    margin: '2px 0 0',
    fontSize: '1.05rem',
    color: '#2b241d',
  },
  note: {
    margin: 0,
    fontSize: '0.86rem',
    color: '#6b5e52',
    lineHeight: 1.45,
  },
  detailLine: {
    fontSize: '0.82rem',
    color: '#3c3228',
    lineHeight: 1.35,
  },
  priceNote: {
    marginTop: 'auto',
    paddingTop: '6px',
    fontSize: '0.78rem',
    fontWeight: 700,
    color: '#1f5e6b',
  },
};