import db, { initDatabase } from './database.js';

initDatabase();

// Ensure optional columns exist BEFORE preparing statements
const poiCols = db.prepare('PRAGMA table_info(pois)').all().map((c) => c.name);
if (!poiCols.includes('story')) {
  db.exec("ALTER TABLE pois ADD COLUMN story TEXT NOT NULL DEFAULT ''");
}

const questCols = db.prepare('PRAGMA table_info(quests)').all().map((c) => c.name);
if (!questCols.includes('questions_json')) {
  db.exec("ALTER TABLE quests ADD COLUMN questions_json TEXT NOT NULL DEFAULT '[]'");
}

const seedTransaction = db.transaction(() => {
  const pois = [
    {
      name: 'Basilica di San Nicola',
      description:
        'Iconic Romanesque basilica in Bari Vecchia housing the relics of Saint Nicholas, built between 1087 and 1197.',
      story:
        'Imagine bustling 11th-century sailors slipping into Bari’s harbor at dawn with precious relics from Myra. Soon, warm stone arches rose in Bari Vecchia, turning this courtyard into a living meeting point of faith, sea breeze, and old-town stories.',
      category: 'Religious Heritage',
      latitude: 41.13026,
      longitude: 16.87028,
      unlock_radius_meters: 50,
      image_url: ''
    },
    {
      name: 'Castello Normanno-Svevo',
      description:
        '12th-century Norman fortress rebuilt by Emperor Frederick II of Hohenstaufen on the edge of Bari’s old town.',
      story:
        'Behind thick limestone walls and a quiet moat, royal banners once waved over the coast. Emperor Frederick II reshaped this fortress into a grand stone stronghold where courtly feasts, guards’ footsteps, and sea winds all left their mark.',
      category: 'Historic Landmark',
      latitude: 41.12801,
      longitude: 16.86711,
      unlock_radius_meters: 50,
      image_url: ''
    },
    {
      name: 'Teatro Petruzzelli',
      description:
        'Grand 19th-century opera house in Murat district, one of the largest theatres in Italy and a symbol of Bari’s cultural life.',
      story:
        'Step from sunlit Murat avenues into velvet, gold leaf, and soaring acoustics. For over a century, Bari has gathered here for opera, music, and applause—rising again with pride whenever the curtain lifts.',
      category: 'Cultural Venue',
      latitude: 41.12348,
      longitude: 16.87254,
      unlock_radius_meters: 50,
      image_url: ''
    },
    {
      name: 'Chiesa Russa (San Nicola)',
      description:
        'Orthodox church of Saint Nicholas in Bari built in the early 20th century for pilgrims visiting the saint’s relics.',
      story:
        'Surrounded by quiet gardens near the sea, the white-and-gold domes of the Russian Church recall long pilgrimages from Eastern Europe to Bari. Inside, icons and warm candlelight connect centuries of devotion to Saint Nicholas.',
      category: 'Religious Heritage',
      latitude: 41.12055,
      longitude: 16.88562,
      unlock_radius_meters: 50,
      image_url: ''
    },
    {
      name: 'Piazza del Ferrarese',
      description:
        'Historic waterfront square linking Bari Vecchia and Borgo Murattiano, known for Roman paving stones and lively evenings.',
      story:
        'Where ancient Appian Way stones meet the edge of Bari Vecchia, Piazza del Ferrarese has always linked trade, travel, and neighborhood life. By day it frames old arches; by evening it hums with conversation and sea air.',
      category: 'Historic Square',
      latitude: 41.12745,
      longitude: 16.87265,
      unlock_radius_meters: 50,
      image_url: ''
    },
    {
      name: 'Lungomare Nazario Sauro',
      description:
        'Scenic Adriatic seafront promenade in Bari lined with historic lamps, palazzi, and views toward the old harbor.',
      story:
        'Walking along Lungomare Nazario Sauro puts the Adriatic right beside you—waves rolling against stone parapets, historic streetlamps glowing at dusk, and a sweeping view back toward Bari’s coastal skyline.',
      category: 'Coastal Promenade',
      latitude: 41.1246,
      longitude: 16.8768,
      unlock_radius_meters: 60,
      image_url: ''
    },
    {
      name: 'Strada delle Orecchiette',
      description:
        'Famous Bari Vecchia lane where local women hand-shape orecchiette pasta outside their doorways.',
      story:
        'Follow the rhythm of butter knives clicking against wooden boards in Bari Vecchia. Here, generations of nonnas turn semolina and water into little ear-shaped shells right in the sunlit alleys.',
      category: 'Culinary Landmark',
      latitude: 41.12945,
      longitude: 16.86935,
      unlock_radius_meters: 45,
      image_url: ''
    },
    {
      name: 'Piazza Mercantile',
      description:
        'Historic civic square in Bari Vecchia home to the Column of Justice and Palazzo del Sedile.',
      story:
        'Once the bustling heart of medieval commerce and public justice, Piazza Mercantile still anchors Bari Vecchia’s evening passeggiata beneath stone arcades and warm aperitivo lights.',
      category: 'Historic Square',
      latitude: 41.12818,
      longitude: 16.87148,
      unlock_radius_meters: 45,
      image_url: ''
    },
    {
      name: 'Cattedrale di San Sabino',
      description:
        'Romanesque cathedral in the heart of Bari Vecchia showcasing warm stone arches and serene Apulian craftsmanship.',
      story:
        'Tucked among Bari Vecchia’s narrow lanes, Cattedrale di San Sabino pairs quiet Romanesque stone geometry with centuries of local history—a peaceful pause between bustling alleys and seaside squares.',
      category: 'Religious Heritage',
      latitude: 41.12905,
      longitude: 16.86842,
      unlock_radius_meters: 45,
      image_url: ''
    },
    {
      name: 'Pane e Pomodoro Beach',
      description:
        'Beloved sandy city beach in Bari—named "Bread and Tomato"—great for cooling off by the Adriatic.',
      story:
        'Locals call it "Bread and Tomato" beach—a nod to simple, sunny Bari picnic lunches by the water. Just a short trip from the center, it is a breezy spot to unwind after exploring historic streets.',
      category: 'Coastal Spot',
      latitude: 41.11836,
      longitude: 16.89188,
      unlock_radius_meters: 70,
      image_url: ''
    }
  ];

  const findPoi = db.prepare('SELECT id FROM pois WHERE name = ?');
  const insertPoi = db.prepare(`
    INSERT INTO pois (name, description, story, category, latitude, longitude, unlock_radius_meters, image_url)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const updatePoi = db.prepare(`
    UPDATE pois
    SET description = ?, story = ?, category = ?, latitude = ?, longitude = ?, unlock_radius_meters = ?
    WHERE id = ?
  `);

  const poiIds = {};
  for (const poi of pois) {
    const existing = findPoi.get(poi.name);
    if (existing) {
      updatePoi.run(
        poi.description,
        poi.story,
        poi.category,
        poi.latitude,
        poi.longitude,
        poi.unlock_radius_meters,
        existing.id
      );
      poiIds[poi.name] = existing.id;
    } else {
      const res = insertPoi.run(
        poi.name,
        poi.description,
        poi.story,
        poi.category,
        poi.latitude,
        poi.longitude,
        poi.unlock_radius_meters,
        poi.image_url
      );
      poiIds[poi.name] = res.lastInsertRowid;
    }
  }

  const quests = [
    {
      poiKey: 'Basilica di San Nicola',
      title: 'Relics of Bari Vecchia',
      description: 'Five challenges on the maritime history, architecture, and traditions of Basilica di San Nicola.',
      points: 175,
      questions: [
        {
          question: 'From which coastal city did sailors bring the relics of Saint Nicholas to Bari in 1087?',
          options: ['Myra (modern-day Demre)', 'Venice', 'Amalfi'],
          correct_option_index: 0,
          points: 50
        },
        {
          question: 'Which architectural style defines the Basilica di San Nicola in Bari Vecchia?',
          options: ['Apulian Romanesque', 'Baroque', 'Gothic'],
          correct_option_index: 0,
          points: 50
        },
        {
          question: 'Beneath which part of the basilica is the tomb of Saint Nicholas located?',
          options: ['The crypt beneath the altar', 'The bell tower roof', 'The outer courtyard well'],
          correct_option_index: 0,
          points: 25
        },
        {
          question: 'What annual May event in Bari celebrates Saint Nicholas with a sea procession?',
          options: ['La Festa di San Nicola', 'Carnevale di Venezia', 'Palio di Siena'],
          correct_option_index: 0,
          points: 25
        },
        {
          question: 'Which medieval rulers granted the basilica major royal patronage?',
          options: ['Norman kings of Sicily and Apulia', 'Doges of Genoa', 'Habsburg emperors'],
          correct_option_index: 0,
          points: 25
        }
      ]
    },
    {
      poiKey: 'Castello Normanno-Svevo',
      title: 'Emperor Frederick’s Fortress',
      description: 'Five challenges covering Bari’s medieval coastal castle and its builders.',
      points: 225,
      questions: [
        {
          question: 'Which ruler famously rebuilt and expanded the castle in the 13th century?',
          options: ['Napoleon Bonaparte', 'Emperor Frederick II', 'Lorenzo de’ Medici'],
          correct_option_index: 1,
          points: 75
        },
        {
          question: 'What originally surrounded Castello Normanno-Svevo on its landward sides?',
          options: ['A defensive moat', 'A botanical conservatory', 'A train station'],
          correct_option_index: 0,
          points: 75
        },
        {
          question: 'Which earlier civilization laid foundations on this coastal site before the Normans?',
          options: ['Byzantine fortifications', 'Aztec builders', 'Viking shipyards'],
          correct_option_index: 0,
          points: 25
        },
        {
          question: 'What roles did the castle serve after its medieval defense era?',
          options: ['Royal residence, prison, and exhibition space', 'Submarine dock', 'Astronomical dome'],
          correct_option_index: 0,
          points: 25
        },
        {
          question: 'Which defensive feature is characteristic of Swabian-era upgrades here?',
          options: ['Reinforced polygonal and angled towers', 'Glass skybridges', 'Wooden canal locks'],
          correct_option_index: 0,
          points: 25
        }
      ]
    },
    {
      poiKey: 'Teatro Petruzzelli',
      title: 'Curtain Call in Bari',
      description: 'Five challenges about Bari’s grand opera house in the Murat district.',
      points: 195,
      questions: [
        {
          question: 'In which part of Bari is Teatro Petruzzelli located?',
          options: ['Murat district', 'San Girolamo', 'Japigia'],
          correct_option_index: 0,
          points: 60
        },
        {
          question: 'What kind of venue is Teatro Petruzzelli famous for being?',
          options: ['A grand opera and performing arts theatre', 'A lighthouse', 'An ancient aqueduct'],
          correct_option_index: 0,
          points: 60
        },
        {
          question: 'Roughly when did the original Teatro Petruzzelli open in Bari?',
          options: ['Early 20th century (1903)', 'Ancient Roman times', '1985'],
          correct_option_index: 0,
          points: 25
        },
        {
          question: 'What major tragedy struck the theatre in 1991 before its restoration?',
          options: ['A devastating fire', 'A volcanic ash burial', 'A tidal wave'],
          correct_option_index: 0,
          points: 25
        },
        {
          question: 'Which family funded and gave their name to the theatre?',
          options: ['The Petruzzelli brothers', 'The Medici family', 'The Borgia family'],
          correct_option_index: 0,
          points: 25
        }
      ]
    },
    {
      poiKey: 'Chiesa Russa (San Nicola)',
      title: 'Pilgrims at Chiesa Russa',
      description: 'Five challenges exploring the history, domes, and pilgrimage heritage of Chiesa Russa.',
      points: 195,
      questions: [
        {
          question: 'Why was Chiesa Russa built in Bari in the early 20th century?',
          options: ['To serve pilgrims honoring Saint Nicholas', 'As a naval observatory', 'As a Roman amphitheatre'],
          correct_option_index: 0,
          points: 60
        },
        {
          question: 'Which religious tradition is represented by Chiesa Russa?',
          options: ['Russian Orthodox Christianity', 'Byzantine Zoroastrianism', 'Nordic Paganism'],
          correct_option_index: 0,
          points: 60
        },
        {
          question: 'What distinctive roof feature tops the Russian Orthodox Church in Bari?',
          options: ['Onion-shaped domes', 'Thatch gables', 'Flat concrete decks'],
          correct_option_index: 0,
          points: 25
        },
        {
          question: 'Which architectural revival style inspires the church exterior?',
          options: ['Old Muscovite / Russian Revival', 'Brutalist', 'Rococo'],
          correct_option_index: 0,
          points: 25
        },
        {
          question: 'What practical need did the complex originally meet for eastern pilgrims?',
          options: ['Worship space and hospice lodging support', 'Salt mining', 'Rail freight depot'],
          correct_option_index: 0,
          points: 25
        }
      ]
    },
    {
      poiKey: 'Piazza del Ferrarese',
      title: 'Crossroads of Old and New Bari',
      description: 'Five challenges on Piazza del Ferrarese at the edge of Bari Vecchia.',
      points: 175,
      questions: [
        {
          question: 'What does Piazza del Ferrarese connect in Bari?',
          options: ['Bari Vecchia and the Murat district', 'Two mountain passes', 'A subway tunnel to Rome'],
          correct_option_index: 0,
          points: 50
        },
        {
          question: 'What historic road remains are visible near Piazza del Ferrarese?',
          options: ['Ancient Roman paving stones', 'A wooden canal lock', 'A medieval windmill'],
          correct_option_index: 0,
          points: 50
        },
        {
          question: 'Which ancient Roman road passes right through this historic zone of Bari?',
          options: ['Via Traiana', 'Via Aurelia', 'Via Flaminia'],
          correct_option_index: 0,
          points: 25
        },
        {
          question: 'What kind of atmosphere does the square have from late afternoon into night?',
          options: ['A lively social hub with cafes and outdoor seating', 'A closed industrial yard', 'A quiet cemetery'],
          correct_option_index: 0,
          points: 25
        },
        {
          question: 'Which neighboring square sits immediately beside Piazza del Ferrarese?',
          options: ['Piazza Mercantile', 'Piazza Navona', 'St. Peter’s Square'],
          correct_option_index: 0,
          points: 25
        }
      ]
    },
    {
      poiKey: 'Lungomare Nazario Sauro',
      title: 'Along the Adriatic Shore',
      description: 'Five challenges along Bari’s iconic seafront promenade.',
      points: 175,
      questions: [
        {
          question: 'Which sea borders Lungomare Nazario Sauro in Bari?',
          options: ['The Adriatic Sea', 'The Black Sea', 'The Caspian Sea'],
          correct_option_index: 0,
          points: 50
        },
        {
          question: 'What makes Lungomare Nazario Sauro a popular walk in Bari?',
          options: ['Seafront views, historic lamps, and coastal breezes', 'Alpine ski slopes', 'Desert sand dunes'],
          correct_option_index: 0,
          points: 50
        },
        {
          question: 'What style of historic streetlights lines much of Bari’s seafront promenade?',
          options: ['Art Nouveau / Liberty-style lamps', 'Neon billboards', 'Oil torches'],
          correct_option_index: 0,
          points: 25
        },
        {
          question: 'Which Italian region is Bari the capital of?',
          options: ['Apulia (Puglia)', 'Piedmont', 'Aosta Valley'],
          correct_option_index: 0,
          points: 25
        },
        {
          question: 'What is a classic local sight along the harbor/seafront in the morning?',
          options: ['Fishing boats returning with the catch', 'Icebreakers', 'Cable cars'],
          correct_option_index: 0,
          points: 25
        }
      ]
    },
    {
      poiKey: 'Strada delle Orecchiette',
      title: 'Handmade Pasta in Bari Vecchia',
      description: 'Five foodie challenges along Strada delle Orecchiette.',
      points: 175,
      questions: [
        {
          question: 'What shape gives orecchiette pasta its name in Bari?',
          options: ['Little ears', 'Tiny stars', 'Braided ropes'],
          correct_option_index: 0,
          points: 50
        },
        {
          question: 'Which classic Apulian dish pairs orecchiette with greens?',
          options: ['Orecchiette alle cime di rapa', 'Fondue with pretzels', 'Sushi with miso ramen'],
          correct_option_index: 0,
          points: 50
        },
        {
          question: 'Which two pantry staples make up traditional orecchiette dough in Puglia?',
          options: ['Durum wheat semolina and water', 'Butter, yeast, and cream', 'Rice flour and eggs only'],
          correct_option_index: 0,
          points: 25
        },
        {
          question: 'How are orecchiette traditionally shaped by hand?',
          options: ['Dragged and flipped with a thumb or knife blade', 'Stamped by steam rollers', 'Extruded through ice molds'],
          correct_option_index: 0,
          points: 25
        },
        {
          question: 'Where do local women traditionally set up wooden boards to shape the pasta?',
          options: ['Right outside their doorways in the alleys', 'Inside underground bunkers', 'On offshore buoys'],
          correct_option_index: 0,
          points: 25
        }
      ]
    },
    {
      poiKey: 'Piazza Mercantile',
      title: 'Sunset & Stories in Piazza Mercantile',
      description: 'Five challenges about Piazza Mercantile in Bari Vecchia.',
      points: 175,
      questions: [
        {
          question: 'What historic monument stands out in Piazza Mercantile?',
          options: ['The Column of Justice', 'A suspension bridge', 'An ice rink'],
          correct_option_index: 0,
          points: 50
        },
        {
          question: 'What local ritual is Piazza Mercantile especially popular for in the evening?',
          options: ['Enjoying an aperitivo and strolling Bari Vecchia', 'Skiing', 'Ice fishing'],
          correct_option_index: 0,
          points: 50
        },
        {
          question: 'What was the medieval civic purpose of the Column of Justice in the square?',
          options: ['Publicly shaming debtors and minor offenders', 'Measuring tides', 'Anchoring galleons'],
          correct_option_index: 0,
          points: 25
        },
        {
          question: 'Which historic building faces the square and once housed local government?',
          options: ['Palazzo del Sedile', 'The Colosseum', 'Doges’ Palace'],
          correct_option_index: 0,
          points: 25
        },
        {
          question: 'What commercial activity gave the square its name historically?',
          options: ['Markets and merchant trade', 'Shipbuilding drydocks', 'Silk weaving looms'],
          correct_option_index: 0,
          points: 25
        }
      ]
    },
    {
      poiKey: 'Cattedrale di San Sabino',
      title: 'San Sabino’s Stone Sanctuary',
      description: 'Five challenges exploring Cattedrale di San Sabino in Bari Vecchia.',
      points: 175,
      questions: [
        {
          question: 'Where is Cattedrale di San Sabino located?',
          options: ['In Bari Vecchia', 'On a snowy glacier', 'Inside a train station'],
          correct_option_index: 0,
          points: 50
        },
        {
          question: 'Which architectural tradition is Cattedrale di San Sabino known for?',
          options: ['Romanesque stone architecture', 'Modern glass skyscrapers', 'Art Deco towers'],
          correct_option_index: 0,
          points: 50
        },
        {
          question: 'What stone finish is typical of Apulian Romanesque cathedrals like San Sabino?',
          options: ['Warm pale limestone / tufa', 'Black volcanic glass', 'Painted terracotta tiles'],
          correct_option_index: 0,
          points: 25
        },
        {
          question: 'What astronomical detail appears on the floor of the cathedral during the solstice?',
          options: ['A sunlight rose-window projection alignment', 'A rotating brass globe', 'A water clock'],
          correct_option_index: 0,
          points: 25
        },
        {
          question: 'What lies beneath the main cathedral floor, echoing Bari’s layered past?',
          options: ['Earlier church and Roman-era ruins', 'A subway platform', 'A wine cellar railway'],
          correct_option_index: 0,
          points: 25
        }
      ]
    },
    {
      poiKey: 'Pane e Pomodoro Beach',
      title: 'Bari’s "Bread and Tomato" Shore',
      description: 'Five challenges wrapping up your tour at Pane e Pomodoro Beach.',
      points: 175,
      questions: [
        {
          question: 'What does "Pane e Pomodoro" translate to in English?',
          options: ['Bread and Tomato', 'Salt and Pepper', 'Sun and Snow'],
          correct_option_index: 0,
          points: 50
        },
        {
          question: 'What can visitors do at Pane e Pomodoro Beach?',
          options: ['Relax by the Adriatic coast after sightseeing', 'Board a mountain chairlift', 'Visit a desert oasis'],
          correct_option_index: 0,
          points: 50
        },
        {
          question: 'Which classic Apulian bakery snack pairs naturally with a beach day in Bari?',
          options: ['Focaccia barese with tomatoes and olives', 'Croissant au beurre', 'Pretzel bites'],
          correct_option_index: 0,
          points: 25
        },
        {
          question: 'What kind of beach experience does Pane e Pomodoro offer relative to downtown?',
          options: ['An easily reachable urban Adriatic beach', 'A remote private atoll', 'A glacial fjord'],
          correct_option_index: 0,
          points: 25
        },
        {
          question: 'What direction do swimmers face looking straight out from the shore?',
          options: ['East/northeast across the Adriatic', 'West into the Alps', 'North into the Sahara'],
          correct_option_index: 0,
          points: 25
        }
      ]
    }
  ];

  const findQuest = db.prepare('SELECT id FROM quests WHERE title = ?');
  const insertQuest = db.prepare(`
    INSERT INTO quests (poi_id, title, description, question, options_json, correct_option_index, points, questions_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const updateQuest = db.prepare(`
    UPDATE quests
    SET description = ?, question = ?, options_json = ?, correct_option_index = ?, points = ?, questions_json = ?
    WHERE id = ?
  `);

  const questIds = {};
  for (const q of quests) {
    const poiId = poiIds[q.poiKey];
    const firstQ = q.questions[0];
    const existing = findQuest.get(q.title);
    if (existing) {
      updateQuest.run(
        q.description,
        firstQ.question,
        JSON.stringify(firstQ.options),
        firstQ.correct_option_index,
        q.points,
        JSON.stringify(q.questions),
        existing.id
      );
      questIds[q.title] = existing.id;
    } else {
      const res = insertQuest.run(
        poiId,
        q.title,
        q.description,
        firstQ.question,
        JSON.stringify(firstQ.options),
        firstQ.correct_option_index,
        q.points,
        JSON.stringify(q.questions)
      );
      questIds[q.title] = res.lastInsertRowid;
    }
  }

  const badges = [
    {
      name: 'Bari Vecchia Explorer',
      description: 'Completed your first cultural quest in Bari.',
      icon: 'compass',
      points_required: 100
    },
    {
      name: 'Apulian Heritage Guardian',
      description: 'Earned at least 250 exploration points across Bari.',
      icon: 'award',
      points_required: 250
    }
  ];

  const findBadge = db.prepare('SELECT id FROM badges WHERE name = ?');
  const insertBadge = db.prepare(`
    INSERT INTO badges (name, description, icon, points_required)
    VALUES (?, ?, ?, ?)
  `);

  for (const b of badges) {
    if (!findBadge.get(b.name)) {
      insertBadge.run(b.name, b.description, b.icon, b.points_required);
    }
  }

  const upsertTranslation = db.prepare(`
    INSERT INTO translations (entity_type, entity_id, lang, payload_json)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(entity_type, entity_id, lang) DO UPDATE SET
      payload_json = excluded.payload_json
  `);

  const translations = [
    [
      'poi',
      poiIds['Basilica di San Nicola'],
      'fr',
      {
        name: 'Basilique Saint-Nicolas',
        description:
          'Basilique romane emblématique de Bari Vecchia abritant les reliques de saint Nicolas, construite entre 1087 et 1197.',
        story:
          'Imaginez des marins du XIe siècle accostant à l’aube avec de précieuses reliques venues de Myre. Bientôt, de chaleureuses arches de pierre se sont élevées à Bari Vecchia, faisant de cette place un carrefour vivant d’histoire et de brise marine.',
        category: 'Patrimoine religieux'
      }
    ],
    [
      'poi',
      poiIds['Basilica di San Nicola'],
      'it',
      {
        name: 'Basilica di San Nicola',
        description:
          'Iconica basilica romanica di Bari Vecchia che custodisce le reliquie di San Nicola, costruita tra il 1087 e il 1197.',
        story:
          'Immagina i marinai dell’XI secolo arrivare all’alba nel porto di Bari con le preziose reliquie da Mira. Presto, caldi archi in pietra sorsero a Bari Vecchia, rendendo questo luogo un incontro vivo di fede, mare e racconti.',
        category: 'Patrimonio Religioso'
      }
    ],
    [
      'quest',
      questIds['Relics of Bari Vecchia'],
      'fr',
      {
        title: 'Les reliques de Bari Vecchia',
        description: 'Répondez à plusieurs questions sur l’histoire de la basilique Saint-Nicolas.',
        question: 'De quelle ville côtière les marins ont-ils rapporté les reliques de saint Nicolas à Bari en 1087 ?',
        options: ['Myre (actuelle Demre)', 'Venise', 'Amalfi']
      }
    ],
    [
      'quest',
      questIds['Relics of Bari Vecchia'],
      'it',
      {
        title: 'Le Reliquie di Bari Vecchia',
        description: 'Rispondi a più domande sulla storia della Basilica di San Nicola.',
        question: 'Da quale città costiera i marinai portarono a Bari le reliquie di San Nicola nel 1087?',
        options: ['Mira (attuale Demre)', 'Venezia', 'Amalfi']
      }
    ]
  ];

  for (const [entityType, entityId, lang, payload] of translations) {
    upsertTranslation.run(entityType, entityId, lang, JSON.stringify(payload));
  }
});

seedTransaction();
console.log('Seeded Bari stops and 5-question quests successfully.');
