import { useMemo, useState } from 'react';
import { haversineMeters } from '../hooks/useGeolocation';
import { useLanguage } from '../providers/LanguageProvider';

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
    image: '/guide/Nicolaus.jpg',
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
    image: '/guide/Mastro Ciccio.webp',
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
    image: '/guide/Osteria Le Arpie.jpg',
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
    image: '/guide/La Uascezze.webp',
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
    image: '/guide/Orecchietteria San Nicola.jpg',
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
    image: '/guide/Al Sorso Preferito.webp',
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
    image: '/guide/Crudo al Barese.webp',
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
    image: '/guide/Pizzeria da Michele.jpg',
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
    image: '/guide/Chiodo Fisso Pizzeria.webp',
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
    image: '/guide/Panificio Santa Rita Bari.webp',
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
    image: '/guide/Panificio Fiore.webp',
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
    image: '/guide/Panificio Violante.webp',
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
    image: '/guide/Panificio Magda.jpg',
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
    image: '/guide/El Chiringuito.jpg',
    latitude: 41.1268,
    longitude: 16.8746,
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
    image: '/guide/Nderr la Lanz – Molo San Nicola.jpg',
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
    image: '/guide/Tropicana.jpg',
    latitude: 40.9963,
    longitude: 17.2167,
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
    image: '/guide/Sporcamuss.jpg',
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
    image: '/guide/Basilica di San Nicola.webp',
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
    image: '/guide/Castello Svevo.webp',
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
    image: '/guide/Cattedrale di San Sabino.webp',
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
    image: '/guide/Lungomare Nazario Sauro.jpg',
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
    image: '/guide/Teatro Petruzzelli.webp',
    latitude: 41.1239,
    longitude: 16.8732,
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
    image: '/guide/Piccolo Bar.webp',
    latitude: 41.1232,
    longitude: 16.8712,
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
    image: '/guide/Murat Cocktail Bars.jpg',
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

const GUIDE_UI = {
  en: {
    title: 'Bari & Polignano Guide',
    subtitle:
      'Affordable restaurants, historic bakeries, must-try Barese dishes, hidden gems, nightlife, cafés, and Polignano a Mare favorites.',
    backToMap: 'Back to Map',
    dishesTitle: 'Must-Try Dishes in Bari',
    tryLabel: 'Try:',
    vibeLabel: 'Vibe:',
    missingAsset: (img) => `Add ${img}`,
    filters: {
      all: 'All',
      restaurants: 'Food & Restaurants',
      streetfood: 'Bakeries & Street Food',
      cafes: 'Cafés & Desserts',
      places: 'Places to Visit',
      nightlife: 'Nightlife & Aperitivo',
      dishes: 'Must-Try Dishes',
    },
    areas: {
      'Bari': 'Bari',
      'Bari Vecchia': 'Bari Vecchia',
      'Murat': 'Murat',
      'University Area': 'University Area',
      'Old Port': 'Old Port',
      'Polignano a Mare': 'Polignano a Mare',
      'Typical Dessert': 'Typical Dessert',
      'Seafront': 'Seafront',
    },
  },
  it: {
    title: 'Guida di Bari e Polignano',
    subtitle:
      'Ristoranti accessibili, forni storici, piatti tipici baresi, angoli nascosti, locali serali, caffetterie e tappe a Polignano a Mare.',
    backToMap: 'Torna alla Mappa',
    dishesTitle: 'Piatti da Provare a Bari',
    tryLabel: 'Da provare:',
    vibeLabel: 'Atmosfera:',
    missingAsset: (img) => `Aggiungi ${img}`,
    filters: {
      all: 'Tutti',
      restaurants: 'Ristoranti',
      streetfood: 'Forni e Street Food',
      cafes: 'Bar e Dolci',
      places: 'Da Visitare',
      nightlife: 'Serate e Aperitivo',
      dishes: 'Piatti Tipici',
    },
    areas: {
      'Bari': 'Bari',
      'Bari Vecchia': 'Bari Vecchia',
      'Murat': 'Murat',
      'University Area': 'Zona Università',
      'Old Port': 'Porto Vecchio',
      'Polignano a Mare': 'Polignano a Mare',
      'Typical Dessert': 'Dolce Tipico',
      'Seafront': 'Lungomare',
    },
  },
  fr: {
    title: 'Guide de Bari & Polignano',
    subtitle:
      'Adresses abordables, boulangeries historiques, plats typiques de Bari, pépites, soirées, cafés et incontournables de Polignano a Mare.',
    backToMap: 'Retour à la carte',
    dishesTitle: 'Plats Incontournables à Bari',
    tryLabel: 'À goûter :',
    vibeLabel: 'Ambiance :',
    missingAsset: (img) => `Ajouter ${img}`,
    filters: {
      all: 'Tout',
      restaurants: 'Restaurants',
      streetfood: 'Boulangeries & Street Food',
      cafes: 'Cafés & Desserts',
      places: 'À visiter',
      nightlife: 'Soirées & Apéro',
      dishes: 'Plats typiques',
    },
    areas: {
      'Bari': 'Bari',
      'Bari Vecchia': 'Bari Vecchia',
      'Murat': 'Murat',
      'University Area': 'Quartier universitaire',
      'Old Port': 'Vieux-Port',
      'Polignano a Mare': 'Polignano a Mare',
      'Typical Dessert': 'Dessert typique',
      'Seafront': 'Front de mer',
    },
  },
  es: {
    title: 'Guía de Bari y Polignano',
    subtitle:
      'Restaurantes económicos, hornos históricos, platos típicos de Bari, rincones secretos, ocio nocturno, cafés y favoritos de Polignano a Mare.',
    backToMap: 'Volver al mapa',
    dishesTitle: 'Platos Imprescindibles en Bari',
    tryLabel: 'Probar:',
    vibeLabel: 'Ambiente:',
    missingAsset: (img) => `Añadir ${img}`,
    filters: {
      all: 'Todo',
      restaurants: 'Restaurantes',
      streetfood: 'Hornos y Street Food',
      cafes: 'Cafés y Postres',
      places: 'Qué visitar',
      nightlife: 'Noche y Aperitivo',
      dishes: 'Platos típicos',
    },
    areas: {
      'Bari': 'Bari',
      'Bari Vecchia': 'Bari Vecchia',
      'Murat': 'Murat',
      'University Area': 'Zona universitaria',
      'Old Port': 'Puerto viejo',
      'Polignano a Mare': 'Polignano a Mare',
      'Typical Dessert': 'Postre típico',
      'Seafront': 'Paseo marítimo',
    },
  },
};

const SPOT_TRANSLATIONS = {
  it: {
    nicolaus: {
      tag: 'Pesce',
      priceNote: 'Pescato fresco',
      whatToTry: 'Pesce fresco di Bari',
      atmosphere: 'Tappa di mare rilassata',
      note: 'La tua scelta per il pesce fresco barese.',
    },
    'mastro-ciccio': {
      tag: 'Street Food',
      priceNote: '5–15 €',
      whatToTry: 'Panino con polpo, burrata e specialità locali',
      atmosphere: 'Informale, vivace, perfetto per un pranzo veloce',
      note: 'Corso Vittorio Emanuele II, 15. Famoso per i panini pugliesi di mare.',
    },
    'osteria-le-arpie': {
      tag: 'Tradizione',
      priceNote: '15–30 €',
      whatToTry: 'Orecchiette, secondi di carne e ricette baresi',
      atmosphere: 'Trattoria autentica e rustica sotto archi in pietra',
      note: 'Arco del Carmine, 2. Piccola osteria tradizionale nel cuore di Bari Vecchia.',
    },
    'la-uascezze': {
      tag: 'Tradizione',
      priceNote: '15–30 €',
      whatToTry: 'Antipasti pugliesi, formaggi locali, polpette e focaccia',
      atmosphere: 'Accogliente e informale, ideale per una cena tra amici',
      note: 'Scelta amatissima per scoprire la cucina barese.',
    },
    'orecchietteria-san-nicola': {
      tag: 'Pasta a mano',
      priceNote: '15–25 €',
      whatToTry: 'Orecchiette alle cime di rapa e primi di mare',
      atmosphere: 'Piccola, tradizionale e locale',
      note: 'Ottimo posto per scoprire la celebre pasta fatta a mano di Bari.',
    },
    'al-sorso-preferito': {
      tag: 'Classico barese',
      priceNote: '15–25 €',
      whatToTry: "Spaghetti all'assassina (croccanti e piccanti)",
      atmosphere: 'Storico locale di quartiere, vivace',
      note: "Nome noto a Bari per la cucina tradizionale e l'assassina.",
    },
    'crudo-al-barese': {
      tag: 'Crudo e orecchiette',
      priceNote: 'Classici baresi',
      whatToTry: 'Crudo di mare e orecchiette con le braciole',
      atmosphere: 'Cucina barese autentica',
      note: 'La tua scelta per crudo di mare e orecchiette al braciole.',
    },
    'da-michele': {
      tag: 'Pizza',
      priceNote: 'Prezzi onesti',
      whatToTry: 'Pizze classiche',
      atmosphere: 'Serata pizza informale',
      note: 'Ottima pizza a prezzi contenuti.',
    },
    'chiodo-fisso-bari': {
      tag: 'Pizza',
      priceNote: 'Pizzeria di quartiere',
      whatToTry: 'Pizza a legna',
      atmosphere: 'Pizzeria casual per le serate a Bari',
      note: 'Una tappa sicura per la pizza a Bari.',
    },
    'santa-rita': {
      tag: 'Forno storico',
      priceNote: 'Economico',
      whatToTry: 'Focaccia barese',
      atmosphere: 'Icona del centro storico',
      note: 'Famoso forno di Bari con prezzi accessibili.',
    },
    'panificio-fiore': {
      tag: 'Forno storico (1508)',
      priceNote: '2–5 €',
      whatToTry: 'Focaccia barese con pomodori, olive e origano',
      atmosphere: 'Storico, veloce da asporto',
      note: 'Strada Palazzo di Città, 38. Uno dei forni più antichi di Bari.',
    },
    'panificio-violante': {
      tag: 'Forno',
      priceNote: 'Spuntini economici',
      whatToTry: 'Focaccia e prodotti da forno tradizionali',
      atmosphere: 'Sosta veloce in forno',
      note: 'Forno tradizionale noto per focaccia e spuntini.',
    },
    'panificio-magda': {
      tag: 'Preferito studenti',
      priceNote: 'Economico',
      whatToTry: 'Focaccia classica al pomodoro',
      atmosphere: 'Informale e conveniente vicino all’università',
      note: 'Molto frequentato dagli studenti per focaccia fresca.',
    },
    'el-chiringuito': {
      tag: 'Panzerotti e drink',
      priceNote: '2–10 €',
      whatToTry: 'Panzerotti caldi e bevande fresche',
      atmosphere: 'Ritrovo sul mare informale',
      note: 'Ideale la sera con gli amici affacciati sul porto vecchio.',
    },
    'nderr-la-lanz': {
      tag: 'Cultura del mare',
      priceNote: 'Prezzi di mercato',
      whatToTry: 'Crudo di mare freschissimo',
      atmosphere: 'Molo storico dei pescatori',
      note: 'Zona storica dove i locali si ritrovano per il crudo.',
    },
    'tropicana-polignano': {
      tag: 'Caffè e panna',
      priceNote: 'Gita fuori porta',
      whatToTry: 'Caffè speciale con panna e limone',
      atmosphere: 'Bar sul mare molto amato',
      note: 'Consiglio per Polignano a Mare: caffè con limone e panna.',
    },
    sporcamuss: {
      tag: 'Dolce tipico',
      priceNote: 'Sfizio dolce',
      whatToTry: 'Sfoglia calda con crema e zucchero a velo',
      atmosphere: 'In qualsiasi pasticceria tradizionale di Bari',
      note: 'Non un locale, ma il dolce barese da provare almeno una volta.',
    },
    'basilica-san-nicola': {
      tag: 'Monumento',
      priceNote: 'Ingresso libero',
      whatToTry: 'Architettura romanica e reliquie di San Nicola',
      atmosphere: 'Storico e iconico',
      note: 'Tappa imperdibile a Bari Vecchia; museo a parte.',
    },
    'castello-svevo': {
      tag: 'Castello medievale',
      priceNote: 'Biglietto',
      whatToTry: 'Cortili, mura e fotografie',
      atmosphere: 'Imponente fortezza medievale',
      note: 'Perfetto per storia e architettura ai margini del borgo.',
    },
    'cattedrale-san-sabino': {
      tag: 'Cattedrale',
      priceNote: 'Ingresso libero',
      whatToTry: 'Facciata romanica e area archeologica',
      atmosphere: 'Raccoglimento e storia',
      note: 'Facile da abbinare a una passeggiata a Bari Vecchia.',
    },
    'lungomare-nazario-sauro': {
      tag: 'Passeggiata al tramonto',
      priceNote: 'Gratis',
      whatToTry: 'Passeggiata al tramonto tra i lampioni storici',
      atmosphere: 'Vista mare e palazzi d’epoca',
      note: 'Una delle passeggiate più belle di Bari.',
    },
    'teatro-petruzzelli': {
      tag: 'Cultura',
      priceNote: 'Spettacoli / visite',
      whatToTry: 'Opera, concerti e facciata',
      atmosphere: 'Grande teatro storico',
      note: 'Uno dei teatri più belli d’Italia e simbolo culturale di Bari.',
    },
    'piccolo-bar': {
      tag: 'Bar informale',
      priceNote: 'Prezzi da bar',
      whatToTry: 'Drink serali con amici',
      atmosphere: 'Punto d’incontro conviviale',
      note: 'Ottimo per una serata informale; verifica orari prima di andare.',
    },
    'murat-cocktail-bars': {
      tag: 'Cocktail e musica',
      priceNote: 'Prezzi da cocktail bar',
      whatToTry: 'Cocktail d’autore e dopocena',
      atmosphere: 'Vita notturna moderna e vivace',
      note: 'Il quartiere Murat è perfetto per cocktail e musica serale.',
    },
  },
  fr: {
    nicolaus: {
      tag: 'Fruits de mer',
      priceNote: 'Pêche du jour',
      whatToTry: 'Poissons et fruits de mer frais de Bari',
      atmosphere: 'Halte marine détendue',
      note: 'Valeur sûre pour déguster des produits de la mer frais.',
    },
    'mastro-ciccio': {
      tag: 'Street Food',
      priceNote: '5–15 €',
      whatToTry: 'Panino au poulpe, burrata et spécialités locales',
      atmosphere: 'Animé et décontracté pour un déjeuner rapide',
      note: 'Corso Vittorio Emanuele II, 15. Célèbre pour ses sandwichs des Pouilles.',
    },
    'osteria-le-arpie': {
      tag: 'Tradition',
      priceNote: '15–30 €',
      whatToTry: 'Orecchiette, viandes et recettes de Bari',
      atmosphere: 'Taverne rustique sous voûtes de pierre',
      note: 'Arco del Carmine, 2. Petite adresse traditionnelle au cœur de Bari Vecchia.',
    },
    'la-uascezze': {
      tag: 'Tradition',
      priceNote: '15–30 €',
      whatToTry: 'Antipasti des Pouilles, fromages, boulettes et focaccia',
      atmosphere: 'Chaleureux, idéal entre amis',
      note: 'Très apprécié pour découvrir la cuisine de Bari.',
    },
    'orecchietteria-san-nicola': {
      tag: 'Pâtes maison',
      priceNote: '15–25 €',
      whatToTry: 'Orecchiette aux fanes de navet et pâtes aux fruits de mer',
      atmosphere: 'Petit, authentique et local',
      note: 'Parfait pour découvrir les célèbres pâtes façonnées à la main.',
    },
    'al-sorso-preferito': {
      tag: 'Classique de Bari',
      priceNote: '15–25 €',
      whatToTry: "Spaghetti all'assassina (croustillants et relevés)",
      atmosphere: 'Institution locale pleine de vie',
      note: "Adresse connue à Bari pour sa cuisine et l'assassina.",
    },
    'crudo-al-barese': {
      tag: 'Crudo & orecchiette',
      priceNote: 'Classiques locaux',
      whatToTry: 'Crudo de la mer et orecchiette aux braciole',
      atmosphere: 'Cuisine de Bari authentique',
      note: 'Idéal pour les fruits de mer crus et pâtes traditionnelles.',
    },
    'da-michele': {
      tag: 'Pizza',
      priceNote: 'Prix raisonnables',
      whatToTry: 'Pizzas classiques',
      atmosphere: 'Soirée pizza décontractée',
      note: 'Bonne option pizza à prix doux.',
    },
    'chiodo-fisso-bari': {
      tag: 'Pizza',
      priceNote: 'Pizzeria de quartier',
      whatToTry: 'Pizza au feu de bois',
      atmosphere: 'Ambiance de quartier conviviale',
      note: 'Une bonne adresse pour une soirée pizza à Bari.',
    },
    'santa-rita': {
      tag: 'Boulangerie célèbre',
      priceNote: 'Petit budget',
      whatToTry: 'Focaccia barese',
      atmosphere: 'Icône de la vieille ville',
      note: 'Boulangerie réputée de Bari aux tarifs accessibles.',
    },
    'panificio-fiore': {
      tag: 'Boulangerie historique (1508)',
      priceNote: '2–5 €',
      whatToTry: 'Focaccia barese tomates, olives et origan',
      atmosphere: 'Historique, snack rapide à emporter',
      note: 'Strada Palazzo di Città, 38. L’un des plus anciens fours de Bari.',
    },
    'panificio-violante': {
      tag: 'Boulangerie',
      priceNote: 'En-cas malins',
      whatToTry: 'Focaccia et pâtisseries boulangères',
      atmosphere: 'Pause rapide sur le pouce',
      note: 'Boulangerie traditionnelle connue pour sa focaccia.',
    },
    'panificio-magda': {
      tag: 'Côté campus',
      priceNote: 'Petit budget',
      whatToTry: 'Focaccia classique à la tomate',
      atmosphere: 'Simple et abordable près de l’université',
      note: 'Très prisé des étudiants pour sa focaccia fraîche.',
    },
    'el-chiringuito': {
      tag: 'Panzerotti & verres',
      priceNote: '2–10 €',
      whatToTry: 'Panzerotti chauds et boissons fraîches',
      atmosphere: 'Point de rendez-vous marin décontracté',
      note: 'Super en soirée face au vieux port.',
    },
    'nderr-la-lanz': {
      tag: 'Culture maritime',
      priceNote: 'Prix du marché',
      whatToTry: 'Crudo de la mer ultra-frais',
      atmosphere: 'Quai de pêche historique',
      note: 'Lieu traditionnel où les locaux dégustent le crudo.',
    },
    'tropicana-polignano': {
      tag: 'Café & crème',
      priceNote: 'Excursion',
      whatToTry: 'Café spécial crème et citron',
      atmosphere: 'Café de bord de mer apprécié',
      note: 'Recommandation à Polignano a Mare : café citron et crème.',
    },
    sporcamuss: {
      tag: 'Dessert typique',
      priceNote: 'Douceur',
      whatToTry: 'Feuilleté tiède à la crème et sucre glace',
      atmosphere: 'Dans toute pâtisserie traditionnelle de Bari',
      note: 'La pâtisserie emblématique de Bari à goûter.',
    },
    'basilica-san-nicola': {
      tag: 'Monument',
      priceNote: 'Entrée libre',
      whatToTry: 'Architecture romane et reliques de Saint-Nicolas',
      atmosphere: 'Historique et emblématique',
      note: 'Incontournable à Bari Vecchia ; musée séparé.',
    },
    'castello-svevo': {
      tag: 'Château médiéval',
      priceNote: 'Entrée payante',
      whatToTry: 'Cours, remparts et photos',
      atmosphere: 'Impressionnante forteresse médiévale',
      note: 'Parfait pour l’histoire à l’entrée de la vieille ville.',
    },
    'cattedrale-san-sabino': {
      tag: 'Cathédrale',
      priceNote: 'Entrée libre',
      whatToTry: 'Façade romane et fouilles souterraines',
      atmosphere: 'Paisible et chargée d’histoire',
      note: 'Facile à combiner avec une balade dans Bari Vecchia.',
    },
    'lungomare-nazario-sauro': {
      tag: 'Balade au coucher du soleil',
      priceNote: 'Gratuit',
      whatToTry: 'Marche au coucher du soleil sous les lampadaires',
      atmosphere: 'Vue mer et façades anciennes',
      note: 'L’une des plus belles promenades de Bari.',
    },
    'teatro-petruzzelli': {
      tag: 'Culture',
      priceNote: 'Spectacles / visites',
      whatToTry: 'Opéra, concerts et façade',
      atmosphere: 'Grand théâtre historique',
      note: 'L’un des plus beaux théâtres d’Italie.',
    },
    'piccolo-bar': {
      tag: 'Bar décontracté',
      priceNote: 'Tarifs bar',
      whatToTry: 'Verres du soir entre amis',
      atmosphere: 'Lieu de rencontre convivial',
      note: 'Sympa pour sortir ; vérifiez les horaires avant de venir.',
    },
    'murat-cocktail-bars': {
      tag: 'Cocktails & musique',
      priceNote: 'Tarifs cocktail bar',
      whatToTry: 'Cocktails créatifs et fin de soirée',
      atmosphere: 'Ambiance nocturne moderne',
      note: 'Le quartier Murat est idéal pour les cocktails en soirée.',
    },
  },
  es: {
    nicolaus: {
      tag: 'Marisco',
      priceNote: 'Pesca fresca',
      whatToTry: 'Marisco fresco de Bari',
      atmosphere: 'Parada marinera relajada',
      note: 'Tu opción para marisco fresco de Bari.',
    },
    'mastro-ciccio': {
      tag: 'Street Food',
      priceNote: '5–15 €',
      whatToTry: 'Panino con pulpo, burrata y especialidades locales',
      atmosphere: 'Informal y animado para comer rápido',
      note: 'Corso Vittorio Emanuele II, 15. Famoso por sus bocadillos apulianos.',
    },
    'osteria-le-arpie': {
      tag: 'Tradición',
      priceNote: '15–30 €',
      whatToTry: 'Orecchiette, carnes y recetas de Bari',
      atmosphere: 'Taberna rústica bajo arcos de piedra',
      note: 'Arco del Carmine, 2. Pequeña ostería tradicional en Bari Vecchia.',
    },
    'la-uascezze': {
      tag: 'Tradición',
      priceNote: '15–30 €',
      whatToTry: 'Entrantes de Apulia, quesos, albóndigas y focaccia',
      atmosphere: 'Acogedor e informal para cenar con amigos',
      note: 'Muy elegido para descubrir la cocina de Bari.',
    },
    'orecchietteria-san-nicola': {
      tag: 'Pasta artesanal',
      priceNote: '15–25 €',
      whatToTry: 'Orecchiette con grelos y pasta marinera',
      atmosphere: 'Pequeño, tradicional y local',
      note: 'Ideal para probar la famosa pasta hecha a mano de Bari.',
    },
    'al-sorso-preferito': {
      tag: 'Clásico de Bari',
      priceNote: '15–25 €',
      whatToTry: "Spaghetti all'assassina (crujientes y picantes)",
      atmosphere: 'Clásico local con mucha vida',
      note: "Muy conocido en Bari por su cocina y la assassina.",
    },
    'crudo-al-barese': {
      tag: 'Crudo y orecchiette',
      priceNote: 'Clásicos locales',
      whatToTry: 'Crudo de mar y orecchiette con braciole',
      atmosphere: 'Cocina auténtica de Bari',
      note: 'Buena elección para marisco crudo y pasta tradicional.',
    },
    'da-michele': {
      tag: 'Pizza',
      priceNote: 'Precios razonables',
      whatToTry: 'Pizzas clásicas',
      atmosphere: 'Noche de pizza informal',
      note: 'Buena pizza a precios contenidos.',
    },
    'chiodo-fisso-bari': {
      tag: 'Pizza',
      priceNote: 'Pizzería de barrio',
      whatToTry: 'Pizza al horno de leña',
      atmosphere: 'Ambiente casual para las noches en Bari',
      note: 'Una opción sencilla para cenar pizza.',
    },
    'santa-rita': {
      tag: 'Horno famoso',
      priceNote: 'Económico',
      whatToTry: 'Focaccia barese',
      atmosphere: 'Clásico del casco antiguo',
      note: 'Horno conocido de Bari con precios asequibles.',
    },
    'panificio-fiore': {
      tag: 'Horno histórico (1508)',
      priceNote: '2–5 €',
      whatToTry: 'Focaccia barese con tomate, aceitunas y orégano',
      atmosphere: 'Histórico, para llevar rápido',
      note: 'Strada Palazzo di Città, 38. Uno de los hornos más antiguos de Bari.',
    },
    'panificio-violante': {
      tag: 'Horno',
      priceNote: 'Barato',
      whatToTry: 'Focaccia y horneados tradicionales',
      atmosphere: 'Parada rápida en el barrio',
      note: 'Horno tradicional conocido por su focaccia.',
    },
    'panificio-magda': {
      tag: 'Zona universitaria',
      priceNote: 'Económico',
      whatToTry: 'Focaccia clásica de tomate',
      atmosphere: 'Informal y económico cerca de la universidad',
      note: 'Favorito de estudiantes por su focaccia recién hecha.',
    },
    'el-chiringuito': {
      tag: 'Panzerotti y copas',
      priceNote: '2–10 €',
      whatToTry: 'Panzerotti recién hechos y bebidas frías',
      atmosphere: 'Punto de encuentro junto al mar',
      note: 'Genial al atardecer frente al puerto viejo.',
    },
    'nderr-la-lanz': {
      tag: 'Cultura marinera',
      priceNote: 'Precios de lonja',
      whatToTry: 'Crudo de mar muy fresco',
      atmosphere: 'Muelle pesquero histórico',
      note: 'Zona tradicional donde los locales toman crudo.',
    },
    'tropicana-polignano': {
      tag: 'Café y nata',
      priceNote: 'Excursión',
      whatToTry: 'Café especial con nata y limón',
      atmosphere: 'Cafetería frente al mar',
      note: 'Recomendación en Polignano a Mare: café con limón y nata.',
    },
    sporcamuss: {
      tag: 'Postre típico',
      priceNote: 'Dulce',
      whatToTry: 'Hojaldre tibio con crema y azúcar glas',
      atmosphere: 'En cualquier pastelería tradicional de Bari',
      note: 'El dulce clásico de Bari que todos prueban.',
    },
    'basilica-san-nicola': {
      tag: 'Monumento',
      priceNote: 'Entrada libre',
      whatToTry: 'Arquitectura románica y reliquias de San Nicolás',
      atmosphere: 'Histórico e icónico',
      note: 'Imprescindible en Bari Vecchia; museo aparte.',
    },
    'castello-svevo': {
      tag: 'Castillo medieval',
      priceNote: 'Entrada de pago',
      whatToTry: 'Patios, murallas y fotos',
      atmosphere: 'Imponente fortaleza medieval',
      note: 'Ideal para amantes de la historia junto al casco antiguo.',
    },
    'cattedrale-san-sabino': {
      tag: 'Catedral',
      priceNote: 'Entrada libre',
      whatToTry: 'Fachada románica y zona arqueológica',
      atmosphere: 'Tranquila e histórica',
      note: 'Fácil de combinar con un paseo por Bari Vecchia.',
    },
    'lungomare-nazario-sauro': {
      tag: 'Paseo al atardecer',
      priceNote: 'Gratis',
      whatToTry: 'Paseo al atardecer bajo las farolas históricas',
      atmosphere: 'Vistas al mar y edificios clásicos',
      note: 'Uno de los paseos más bonitos de Bari.',
    },
    'teatro-petruzzelli': {
      tag: 'Cultura',
      priceNote: 'Funciones / visitas',
      whatToTry: 'Ópera, conciertos y fachada',
      atmosphere: 'Gran teatro histórico',
      note: 'Uno de los teatros más bellos de Italia.',
    },
    'piccolo-bar': {
      tag: 'Bar casual',
      priceNote: 'Precios de bar',
      whatToTry: 'Copas por la tarde con amigos',
      atmosphere: 'Encuentro informal',
      note: 'Buena opción para salir; confirma horarios antes.',
    },
    'murat-cocktail-bars': {
      tag: 'Cócteles y música',
      priceNote: 'Precios de coctelería',
      whatToTry: 'Cócteles de autor y copas nocturnas',
      atmosphere: 'Ambiente nocturno moderno',
      note: 'El barrio de Murat es ideal para cócteles y música.',
    },
  },
};

const DISH_TRANSLATIONS = {
  it: {
    'dish-focaccia': {
      name: 'Focaccia barese',
      desc: 'Impasto soffice con patate, pomodorini, olive e origano.',
    },
    'dish-panzerotto': {
      name: 'Panzerotto',
      desc: 'Mezzaluna fritta ripiena di pomodoro caldo e mozzarella.',
    },
    'dish-orecchiette': {
      name: 'Orecchiette',
      desc: 'Pasta fatta a mano tradizionale, soprattutto con cime di rapa.',
    },
    'dish-assassina': {
      name: "Spaghetti all'assassina",
      desc: 'Spaghetti piccanti al pomodoro risottati in padella fino a diventare croccanti.',
    },
    'dish-crudo': {
      name: 'Crudo di mare',
      desc: 'Pesce crudo freschissimo, tradizione barese sul porto vecchio.',
    },
    'dish-riso-patate-cozze': {
      name: 'Riso patate e cozze',
      desc: 'Tiella tradizionale al forno con riso, patate e cozze.',
    },
  },
  fr: {
    'dish-focaccia': {
      name: 'Focaccia barese',
      desc: 'Pâte moelleuse à la pomme de terre, tomates, olives et origan.',
    },
    'dish-panzerotto': {
      name: 'Panzerotto',
      desc: 'Chausson frit garni de tomate chaude et de mozzarella.',
    },
    'dish-orecchiette': {
      name: 'Orecchiette',
      desc: 'Pâtes artisanales traditionnelles, surtout aux fanes de navet.',
    },
    'dish-assassina': {
      name: "Spaghetti all'assassina",
      desc: 'Spaghetti relevés à la tomate saisis à la poêle jusqu’à croustiller.',
    },
    'dish-crudo': {
      name: 'Crudo di mare',
      desc: 'Fruits de mer crus ultra-frais, tradition du vieux port.',
    },
    'dish-riso-patate-cozze': {
      name: 'Riso patate e cozze',
      desc: 'Gratin traditionnel au four de riz, pommes de terre et moules.',
    },
  },
  es: {
    'dish-focaccia': {
      name: 'Focaccia barese',
      desc: 'Masa tierna con patata, tomates, aceitunas y orégano.',
    },
    'dish-panzerotto': {
      name: 'Panzerotto',
      desc: 'Empanadilla frita rellena de tomate caliente y mozzarella.',
    },
    'dish-orecchiette': {
      name: 'Orecchiette',
      desc: 'Pasta artesanal tradicional, sobre todo con grelos.',
    },
    'dish-assassina': {
      name: "Spaghetti all'assassina",
      desc: 'Espaguetis picantes de tomate cocinados en sartén hasta quedar crujientes.',
    },
    'dish-crudo': {
      name: 'Crudo di mare',
      desc: 'Marisco crudo fresco, tradición de Bari junto al puerto viejo.',
    },
    'dish-riso-patate-cozze': {
      name: 'Riso patate e cozze',
      desc: 'Plato tradicional al horno con arroz, patatas y mejillones.',
    },
  },
};

const FILTER_IDS = [
  'all',
  'restaurants',
  'streetfood',
  'cafes',
  'places',
  'nightlife',
  'dishes',
];

function formatDistance(meters) {
  if (meters === null || meters === undefined || Number.isNaN(meters)) return null;
  if (meters >= 1000) return `${(meters / 1000).toFixed(1)} km`;
  return `${Math.round(meters)} m`;
}

export default function BariGuide({ userLocation = null, onBack = null }) {
  const { lang } = useLanguage();
  const [filter, setFilter] = useState('all');
  const [brokenImages, setBrokenImages] = useState({});

  const shortLang = String(lang || 'en').split('-')[0].toLowerCase();
  const ui = GUIDE_UI[shortLang] || GUIDE_UI.en;
  const spotMap = SPOT_TRANSLATIONS[shortLang] || {};
  const dishMap = DISH_TRANSLATIONS[shortLang] || {};

  const dishes = useMemo(
    () =>
      MUST_TRY_DISHES.map((dish) => ({
        ...dish,
        ...(dishMap[dish.id] || {}),
      })),
    [dishMap]
  );

  const spots = useMemo(() => {
    if (filter === 'dishes') return [];
    const filtered =
      filter === 'all'
        ? GUIDE_SPOTS
        : GUIDE_SPOTS.filter((spot) => spot.category === filter);

    return filtered.map((spot) => ({
      ...spot,
      ...(spotMap[spot.id] || {}),
      areaLabel: ui.areas[spot.area] || spot.area,
      distanceMeters: userLocation
        ? haversineMeters(
            userLocation.latitude,
            userLocation.longitude,
            spot.latitude,
            spot.longitude
          )
        : null,
    }));
  }, [filter, spotMap, ui.areas, userLocation]);

  return (
    <section style={styles.wrap}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}><bdi>{ui.title}</bdi></h2>
          <p style={styles.subtitle}><bdi>{ui.subtitle}</bdi></p>
        </div>
        {onBack && (
          <button type="button" className="bq-sfx-btn" onClick={onBack}>
            {ui.backToMap}
          </button>
        )}
      </div>

      <div style={styles.filterRow}>
        {FILTER_IDS.map((id) => {
          const active = filter === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              style={{
                ...styles.filterBtn,
                background: active ? '#d95d39' : '#fffdf9',
                color: active ? '#ffffff' : '#231914',
                borderColor: active ? '#a63d20' : '#edd7be',
                boxShadow: active ? '0 3px 0 #a63d20' : '0 3px 0 #e3c7a8',
              }}
            >
              {ui.filters[id] || id}
            </button>
          );
        })}
      </div>

      {(filter === 'dishes' || filter === 'all') && (
        <div style={styles.dishesPanel}>
          <h3 style={styles.dishesTitle}><bdi>{ui.dishesTitle}</bdi></h3>
          <div style={styles.dishesGrid}>
            {dishes.map((dish) => (
              <div key={dish.id} style={styles.dishCard}>
                <strong style={styles.dishName}><bdi>{dish.name}</bdi></strong>
                <span style={styles.dishDesc}><bdi>{dish.desc}</bdi></span>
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
                      <strong><bdi>{spot.areaLabel}</bdi></strong>
                      <span>{ui.missingAsset(spot.image)}</span>
                    </div>
                  )}
                </div>

                <div style={styles.body}>
                  <div style={styles.metaRow}>
                    <span style={styles.tag}><bdi>{spot.tag}</bdi></span>
                    <span style={styles.area}>
                      <bdi>{spot.areaLabel}</bdi>
                      {dist ? ` • ${dist}` : ''}
                    </span>
                  </div>

                  <h3 style={styles.name}><bdi>{spot.name}</bdi></h3>
                  <p style={styles.note}><bdi>{spot.note}</bdi></p>

                  {spot.whatToTry && (
                    <div style={styles.detailLine}>
                      <strong>{ui.tryLabel}</strong> <bdi>{spot.whatToTry}</bdi>
                    </div>
                  )}
                  {spot.atmosphere && (
                    <div style={styles.detailLine}>
                      <strong>{ui.vibeLabel}</strong> <bdi>{spot.atmosphere}</bdi>
                    </div>
                  )}
                  <div style={styles.priceNote}><bdi>{spot.priceNote}</bdi></div>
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
    background: 'linear-gradient(135deg, #fffdf9 0%, #fff4e4 100%)',
    border: '2px solid #edd7be',
    borderRadius: '20px',
    padding: '18px 20px',
    boxShadow: '0 6px 0 #ead0b5, 0 8px 24px rgba(35, 25, 20, 0.08)',
  },
  title: {
    margin: 0,
    fontSize: '1.35rem',
    fontWeight: 800,
    color: '#231914',
  },
  subtitle: {
    margin: '6px 0 0',
    fontSize: '0.92rem',
    color: '#6b584c',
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
    border: '2px solid #edd7be',
    fontSize: '0.84rem',
    fontWeight: 800,
    cursor: 'pointer',
    transition: 'transform 0.12s ease, box-shadow 0.12s ease',
  },
  dishesPanel: {
    background: '#fffdf9',
    border: '2px solid #edd7be',
    borderRadius: '20px',
    padding: '16px 18px',
    boxShadow: '0 4px 0 #e3c7a8',
  },
  dishesTitle: {
    margin: '0 0 10px',
    fontSize: '1.05rem',
    fontWeight: 800,
    color: '#096c75',
  },
  dishesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
    gap: '10px',
  },
  dishCard: {
    background: '#fdf6ec',
    border: '1.5px solid #edd7be',
    borderRadius: '14px',
    padding: '10px 12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '3px',
  },
  dishName: {
    color: '#a63d20',
    fontSize: '0.9rem',
  },
  dishDesc: {
    color: '#6b584c',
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
    border: '2px solid #edd7be',
    borderRadius: '18px',
    overflow: 'hidden',
    boxShadow: '0 4px 0 #e3c7a8',
    display: 'flex',
    flexDirection: 'column',
  },
  photoBox: {
    height: '165px',
    background: '#fdf6ec',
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
    color: '#6b584c',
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
    background: '#fdebe2',
    color: '#a63d20',
    fontSize: '0.74rem',
    fontWeight: 800,
    padding: '3px 9px',
    borderRadius: '999px',
    transform: 'rotate(-2deg)',
  },
  area: {
    fontSize: '0.78rem',
    color: '#096c75',
    fontWeight: 800,
  },
  name: {
    margin: '2px 0 0',
    fontSize: '1.05rem',
    fontWeight: 800,
    color: '#231914',
  },
  note: {
    margin: 0,
    fontSize: '0.86rem',
    color: '#6b584c',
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
    fontWeight: 800,
    color: '#096c75',
  },
};