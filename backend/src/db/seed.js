import db, { initDatabase } from './database.js';

initDatabase();

const seedTransaction = db.transaction(() => {
  const pois = [
    {
      name: 'Basilica di San Nicola',
      description:
        'Iconic Romanesque basilica in Bari Vecchia housing the relics of Saint Nicholas, built between 1087 and 1197.',
      story:
        'Imagine bustling 11th-century sailors slipping into Bari’s harbor at dawn with precious relics from Myra. Soon, warm stone arches rose in Bari Vecchia, turning this courtyard into a living meeting point of faith, sea breeze, and old-town stories.',
      category: 'Religious Heritage',
      latitude: 41.1303,
      longitude: 16.8703,
      unlock_radius_meters: 40,
      image_url: ''
    },
    {
      name: 'Castello Normanno-Svevo',
      description:
        '12th-century Norman fortress rebuilt by Emperor Frederick II of Hohenstaufen on the edge of Bari’s old town.',
      story:
        'Behind thick limestone walls and a quiet moat, royal banners once waved over the coast. Emperor Frederick II reshaped this fortress into a grand stone stronghold where courtly feasts, guards’ footsteps, and sea winds all left their mark.',
      category: 'Historic Landmark',
      latitude: 41.1281,
      longitude: 16.8665,
      unlock_radius_meters: 45,
      image_url: ''
    },
    {
      name: 'Teatro Petruzzelli',
      description:
        'Grand 19th-century opera house in Murat district, one of the largest theatres in Italy and a symbol of Bari’s cultural life.',
      story:
        'Step from sunlit Murat avenues into velvet, gold leaf, and soaring acoustics. For over a century, Bari has gathered here for opera, music, and applause—rising again with pride whenever the curtain lifts.',
      category: 'Cultural Venue',
      latitude: 41.1214,
      longitude: 16.8726,
      unlock_radius_meters: 40,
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

  const poiCols = db.prepare('PRAGMA table_info(pois)').all().map((c) => c.name);
  if (!poiCols.includes('story')) {
    db.exec("ALTER TABLE pois ADD COLUMN story TEXT NOT NULL DEFAULT ''");
  }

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

  const questCols = db.prepare('PRAGMA table_info(quests)').all().map((c) => c.name);
  if (!questCols.includes('questions_json')) {
    db.exec("ALTER TABLE quests ADD COLUMN questions_json TEXT NOT NULL DEFAULT '[]'");
  }

  const quests = [
    {
      poiKey: 'Basilica di San Nicola',
      title: 'Relics of Bari Vecchia',
      description: 'Answer multiple questions about the maritime history and architecture of Basilica di San Nicola.',
      question: 'From which coastal city did sailors bring the relics of Saint Nicholas to Bari in 1087?',
      options: ['Myra (modern-day Demre)', 'Venice', 'Amalfi'],
      correct_option_index: 0,
      points: 100,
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
        }
      ]
    },
    {
      poiKey: 'Castello Normanno-Svevo',
      title: 'Emperor Frederick’s Fortress',
      description: 'Answer multiple questions about Bari’s medieval coastal castle.',
      question: 'Which ruler famously rebuilt and expanded the castle in the 13th century?',
      options: ['Napoleon Bonaparte', 'Emperor Frederick II', 'Lorenzo de’ Medici'],
      correct_option_index: 1,
      points: 150,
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
        }
      ]
    },
    {
      poiKey: 'Teatro Petruzzelli',
      title: 'Curtain Call in Bari',
      description: 'Answer multiple questions about Bari’s grand opera house.',
      question: 'In which part of Bari is Teatro Petruzzelli located?',
      options: ['Murat district', 'San Girolamo', 'Japigia'],
      correct_option_index: 0,
      points: 120,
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
    const existing = findQuest.get(q.title);
    if (existing) {
      updateQuest.run(
        q.description,
        q.question,
        JSON.stringify(q.options),
        q.correct_option_index,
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
        q.question,
        JSON.stringify(q.options),
        q.correct_option_index,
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
console.log('Seeded multi-question quests and stories successfully.');
