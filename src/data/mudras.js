// ─── MUDRAS × CHAKRAS — SISTEMA DE CONTROL ENERGÉTICO ─────────────────────────
// Cada mudra es un "anclaje físico" que, combinado con respiración específica,
// permite hackear el estado de ánimo: activación, flujo, o recuperación.

const mudras_es = [
  {
    id: 'muladhara',
    name: 'Muladhara',
    mantra: 'LAM',
    chakra: 'Raíz',
    color: '#FF1744',
    glowColor: 'rgba(255,23,68,0.35)',
    icon: '🔴',
    handEmoji: '👌🏼',
    purpose: 'Seguridad & Base',
    subtitle: 'Conexión con la tierra. Estabilidad total.',
    description: 'Activa cuando necesites sentirte centrado, seguro y con los pies firmes. Ideal antes de decisiones importantes o cuando sientes ansiedad.',
    handPosition: 'Junta las puntas de los pulgares con los índices formando un círculo (Gyan Mudra). Apoya las manos sobre las rodillas con las palmas hacia abajo.',
    handSteps: ['Une la punta del dedo índice con la punta del pulgar', 'Mantén los otros tres dedos extendidos y relajados', 'Apoya el dorso de las manos sobre las rodillas', 'Mantén las palmas mirando hacia abajo'],
    breathPattern: { inhale: 4, hold: 4, exhale: 6, holdEmpty: 2, name: 'Box Grounding', cycles: 8 },
    useCase: 'Pre-decisiones, ansiedad, inestabilidad',
    element: 'Tierra',
    bodyZone: 'Base de la columna',
    level: 1,
    chakraInfo: {
      location: 'Base de la columna vertebral',
      governs: 'Mejora tu sensación de seguridad, estabilidad y conexión con la tierra.',
      imbalanceSigns: ['Ansiedad y desorientación', 'Indecisión y dificultad para concentrarse', 'Baja energía física o fatiga'],
      blockedBy: 'El Miedo',
      blockPhysical: ['Fatiga crónica', 'Problemas en la espalda baja y ciática', 'Trastornos del sistema inmunológico'],
      blockEmotional: ['Ansiedad constante y ataques de pánico', 'Miedo a la escasez económica', 'Sensación de no pertenecer o estar desconectado'],
      balanceSign: 'Te sientes seguro, centrado, con energía física sostenida y con los pies en la tierra.',
    },
    alternativeMudras: [
      {
        name: 'Prithvi Mudra',
        benefit: 'Promueve la estabilidad, reduce la inquietud y aumenta la fuerza física.',
        steps: [
          'Siéntese cómodamente con la espalda recta y las manos apoyadas sobre las rodillas, con las palmas hacia arriba.',
          'Toca la punta de tu dedo anular con la punta de tu pulgar en ambas manos.',
          'Mantén los demás dedos extendidos y relajados.',
          'Cierra los ojos y respira profundamente durante 5 a 15 minutos.',
        ],
        duration: '5-15 min',
      },
      {
        name: 'Muladhara Mudra',
        benefit: 'Enraíza tu energía y te ayuda a sentirte seguro y centrado.',
        steps: [
          'Siéntese con las piernas cruzadas o en cualquier posición sentada estable.',
          'Junta las manos delante de la parte baja del abdomen.',
          'Entrelaza los dedos, manteniendo los meñiques extendidos y tocándose, apuntando hacia abajo.',
          'Presione suavemente las puntas de sus pulgares.',
          'Coloca el mudra cerca de la zona pélvica y respira lentamente durante unos minutos.',
        ],
        duration: '5-10 min',
      },
    ],
  },
  {
    id: 'svadhisthana',
    name: 'Svadhisthana',
    mantra: 'VAM',
    chakra: 'Sacro',
    color: '#FF6D00',
    glowColor: 'rgba(255,109,0,0.35)',
    icon: '🟠',
    handEmoji: '🤲🏼',
    purpose: 'Creatividad & Flujo',
    subtitle: 'Desbloquea la expresión. Fluye sin resistencia.',
    description: 'Abre el canal creativo y libera bloqueos emocionales. Úsalo cuando necesites ideas frescas o reconectar con tu pasión.',
    handPosition: 'Coloca la mano derecha sobre la izquierda, ambas palmas hacia arriba. Los pulgares se tocan suavemente formando un cuenco a la altura del bajo abdomen.',
    handSteps: ['Coloca la mano derecha sobre la palma de la izquierda', 'Une las puntas de los pulgares suavemente', 'Mantén los dedos ligeramente curvados formando un cuenco', 'Descansa las manos en el regazo a la altura del abdomen'],
    breathPattern: { inhale: 4, hold: 2, exhale: 6, holdEmpty: 0, name: 'Wave Flow', cycles: 10 },
    useCase: 'Bloqueo creativo, trabajo artístico, escritura',
    element: 'Agua',
    bodyZone: 'Bajo abdomen',
    level: 2,
    chakraInfo: {
      location: 'Justo debajo del ombligo',
      governs: 'Es responsable de tus emociones, creatividad y sensualidad.',
      imbalanceSigns: ['Turbulencia emocional', 'Bloqueos creativos o artísticos', 'Baja libido o falta de motivación'],
      blockedBy: 'La Culpa',
      blockPhysical: ['Problemas reproductivos y disfunción sexual', 'Dolor de caderas o rigidez pélvica', 'Problemas renales'],
      blockEmotional: ['Represión emocional y falta de creatividad', 'Miedo al cambio y adicciones', 'Incapacidad para disfrutar el momento'],
      balanceSign: 'Tienes relaciones sanas, disfrutas del placer sin culpa, fluyes con los cambios y tu creatividad es alta.',
    },
    alternativeMudras: [
      {
        name: 'Varuna Mudra',
        benefit: 'Promueve el equilibrio emocional y ayuda a regular la retención de líquidos y el flujo creativo.',
        steps: [
          'Siéntese cómodamente con las manos sobre los muslos o las rodillas.',
          'Toca la punta de tu dedo meñique con la punta de tu pulgar en ambas manos.',
          'Mantén los demás dedos extendidos y relajados.',
          'Practica durante 10-15 minutos al día, respirando suavemente.',
        ],
        duration: '10-15 min',
      },
      {
        name: 'Shakti Mudra',
        benefit: 'Calma el sistema nervioso, favoreciendo la liberación emocional y la relajación.',
        steps: [
          'Entrelaza los dedos delante del pecho.',
          'Junta las puntas de los dedos anular y meñique de ambas manos.',
          'Mantén los dedos índice y medio doblados dentro de las palmas de las manos.',
          'Mantén el mudra suavemente cerca de la parte baja del abdomen y respira lentamente durante 5-10 minutos.',
        ],
        duration: '5-10 min',
      },
    ],
  },
  {
    id: 'manipura',
    name: 'Manipura',
    mantra: 'RAM',
    chakra: 'Plexo Solar',
    color: '#FFD600',
    glowColor: 'rgba(255,214,0,0.35)',
    icon: '🟡',
    handEmoji: '🔥',
    purpose: 'Poder & Voluntad',
    subtitle: 'Fuego interno. Disciplina imparable.',
    description: 'Enciende tu motor interno. Activa antes de entrenar, competir o enfrentar cualquier reto que requiera determinación absoluta.',
    handPosition: 'Entrelaza los dedos frente al plexo solar. Extiende los pulgares hacia arriba, juntos y rectos, apuntando al cielo. Presiona firme.',
    handSteps: ['Entrelaza los dedos de ambas manos frente al abdomen', 'Extiende los dedos índice hacia arriba, presionándolos entre sí', 'Cruza los pulgares uno sobre otro', 'Mantén la tensión firme y los codos ligeramente separados'],
    breathPattern: { inhale: 4, hold: 7, exhale: 8, holdEmpty: 0, name: 'Fire Breath', cycles: 7 },
    useCase: 'Pre-entreno, competición, disciplina',
    element: 'Fuego',
    bodyZone: 'Plexo solar',
    level: 3,
    chakraInfo: {
      location: 'Parte superior del abdomen',
      governs: 'Es el centro de tu poder personal, confianza y digestión.',
      imbalanceSigns: ['Baja autoestima o indecisión', 'Malestar digestivo', 'Falta de motivación o sentirse atascado'],
      blockedBy: 'La Vergüenza',
      blockPhysical: ['Problemas digestivos y úlceras', 'Fatiga crónica', 'Problemas de hígado o metabolismo lento'],
      blockEmotional: ['Síndrome del impostor y baja autoestima', 'Necesidad constante de validación externa', 'Mentalidad de víctima y falta de disciplina'],
      balanceSign: 'Confianza inquebrantable en tus habilidades, proactividad, disciplina natural y respeto por ti mismo.',
    },
    alternativeMudras: [
      {
        name: 'Ganesh Mudra',
        benefit: 'Potencia la fuerza interior, ayudándote a superar bloqueos emocionales o mentales.',
        steps: [
          'Coloca la mano izquierda delante del pecho, con la palma hacia afuera.',
          'Sujeta tu mano izquierda con la derecha, con la palma hacia adentro, entrelazando los dedos como en un apretón flojo.',
          'Exhala y tira suavemente de tus manos en direcciones opuestas sin soltarlas.',
          'Relájate y repite durante unas cuantas respiraciones. Cambia de lado después de unos minutos.',
        ],
        duration: '5-10 min',
      },
      {
        name: 'Surya Mudra',
        benefit: 'Estimula la digestión y la energía, fomentando la confianza y la fuerza de voluntad.',
        steps: [
          'Siéntese cómodamente con las manos sobre los muslos.',
          'Dobla el dedo anular hacia la palma de la mano y presiónalo suavemente hacia abajo con el pulgar.',
          'Mantén los demás dedos extendidos.',
          'Mantén la postura durante 10-15 minutos, concentrándote en tu respiración.',
        ],
        duration: '10-15 min',
      },
    ],
  },
  {
    id: 'anahata',
    name: 'Anahata',
    mantra: 'YAM',
    chakra: 'Corazón',
    color: '#00E676',
    glowColor: 'rgba(0,230,118,0.35)',
    icon: '💚',
    handEmoji: '🫀',
    purpose: 'Compasión & Equilibrio',
    subtitle: 'Centro del ser. Amor incondicional.',
    description: 'Equilibra mente y cuerpo. Activa para recuperarte emocionalmente, perdonar, o encontrar paz después de un día intenso.',
    handPosition: 'Junta las yemas de los dedos índice y pulgar de ambas manos. Coloca la mano derecha sobre el centro del pecho, la izquierda sobre la rodilla izquierda.',
    handSteps: ['Une las yemas del índice y pulgar de cada mano', 'Coloca la mano derecha sobre el centro del pecho', 'Apoya la mano izquierda sobre la rodilla izquierda', 'Mantén los dedos restantes relajados'],
    breathPattern: { inhale: 5, hold: 5, exhale: 5, holdEmpty: 5, name: 'Heart Coherence', cycles: 8 },
    useCase: 'Recuperación emocional, meditación, balance',
    element: 'Aire',
    bodyZone: 'Centro del pecho',
    level: 4,
    chakraInfo: {
      location: 'Centro del pecho',
      governs: 'Está asociado con el amor, la compasión y la conexión.',
      imbalanceSigns: ['Dificultad para confiar en los demás', 'Sentirse emocionalmente no disponible', 'Opresión en el pecho o respiración superficial'],
      blockedBy: 'El Dolor y la Aflicción',
      blockPhysical: ['Problemas respiratorios (asma)', 'Presión arterial alta', 'Tensión en hombros y espalda superior'],
      blockEmotional: ['Resentimiento e incapacidad para perdonar', 'Aislamiento social y amargura', 'Miedo al compromiso o frialdad emocional'],
      balanceSign: 'Sientes empatía genuina, perdonas con facilidad, amas sin apegos tóxicos y te sientes en paz contigo mismo.',
    },
    alternativeMudras: [
      {
        name: 'Padma Mudra',
        benefit: 'Promueve la vulnerabilidad emocional, la aceptación y el amor abriendo el corazón.',
        steps: [
          'Junta las palmas de las manos frente a tu corazón.',
          'Mantén la base de las palmas, los pulgares y los meñiques tocándose.',
          'Extiende los demás dedos abiertos como un loto en flor.',
          'Mantén el gesto a la altura del corazón y respira profundamente durante unos minutos.',
        ],
        duration: '5-10 min',
      },
      {
        name: 'Hridaya Mudra',
        benefit: 'Libera la tensión emocional y favorece la salud cardiovascular.',
        steps: [
          'Toca la base del pulgar con la punta del dedo índice.',
          'Toca con las puntas de los dedos medio y anular la punta del pulgar.',
          'Mantén el dedo meñique extendido.',
          'Apoya las manos sobre las rodillas o los muslos y respira profundamente durante 5 a 15 minutos.',
        ],
        duration: '5-15 min',
      },
    ],
  },
  {
    id: 'vishuddha',
    name: 'Vishuddha',
    mantra: 'HAM',
    chakra: 'Garganta',
    color: '#00B0FF',
    glowColor: 'rgba(0,176,255,0.35)',
    icon: '🔵',
    handEmoji: '🗣️',
    purpose: 'Expresión & Verdad',
    subtitle: 'Comunica tu esencia. Sin filtros.',
    description: 'Desbloquea tu voz auténtica. Ideal antes de presentaciones, negociaciones, o cualquier momento donde necesites comunicar con claridad y poder.',
    handPosition: 'Entrelaza los dedos por dentro, con los pulgares tocándose arriba formando un óvalo. Eleva las manos frente a la garganta.',
    handSteps: ['Entrelaza los dedos de las manos por dentro de las palmas', 'Junta las yemas de los pulgares formando un arco', 'Mantén los dedos anulares apuntando hacia arriba', 'Ubica las manos frente a la garganta'],
    breathPattern: { inhale: 4, hold: 4, exhale: 8, holdEmpty: 0, name: 'Voice Power', cycles: 8 },
    useCase: 'Presentaciones, ventas, comunicación difícil',
    element: 'Éter',
    bodyZone: 'Garganta',
    level: 5,
    chakraInfo: {
      location: 'Base de la garganta',
      governs: 'Está relacionado con la comunicación y la autoexpresión.',
      imbalanceSigns: ['Dificultad para expresarse', 'Dolor de garganta o tensión en el cuello', 'Miedo a hablar o a ser malinterpretado'],
      blockedBy: 'Las Mentiras (autoengaño)',
      blockPhysical: ['Dolor de garganta frecuente', 'Problemas de tiroides', 'Rigidez en cuello y mandíbula (bruxismo)'],
      blockEmotional: ['Miedo a hablar en público', 'Incapacidad para decir "no"', 'Hablar demasiado sin escuchar o decir solo lo que otros quieren oír'],
      balanceSign: 'Eres honesto contigo y con los demás, te comunicas con claridad, firmeza y sin temor al juicio.',
    },
    alternativeMudras: [
      {
        name: 'Shuni Mudra',
        benefit: 'Fomenta la claridad y apoya una comunicación tranquila y clara.',
        steps: [
          'Toca la punta del pulgar con la punta del dedo medio.',
          'Mantén los demás dedos extendidos y relajados.',
          'Coloca las manos sobre los muslos, con las palmas hacia arriba.',
          'Respira lentamente durante unos minutos.',
        ],
        duration: '5-10 min',
      },
      {
        name: 'Vishuddha Mudra',
        benefit: 'Activa el chakra de la garganta y mejora la expresión vocal.',
        steps: [
          'Entrelaza los dedos con los pulgares tocándose en las puntas, formando un círculo.',
          'Mantén el mudra a la altura de tu garganta.',
          'Cierra los ojos y respira profundamente.',
          'Visualiza una luz azul en la garganta.',
        ],
        duration: '5-10 min',
      },
    ],
  },
  {
    id: 'ajna',
    name: 'Ajna',
    mantra: 'SHAM',
    chakra: 'Tercer Ojo',
    color: '#AA00FF',
    glowColor: 'rgba(170,0,255,0.35)',
    icon: '🟣',
    handEmoji: '👁️',
    purpose: 'Intuición & Visión',
    subtitle: 'Ve más allá. Claridad absoluta.',
    description: 'Agudiza tu percepción y accede a tu inteligencia profunda. Para análisis estratégico, toma de decisiones complejas, o visualización de metas.',
    handPosition: 'Junta las puntas de los dedos medios apuntando hacia adelante. Los demás dedos se entrelazan con los pulgares tocándose, apuntando hacia ti. Manos a la altura del entrecejo.',
    handSteps: ['Junta las puntas de los dedos medios hacia adelante', 'Entrelaza los dedos restantes', 'Junta las puntas de los pulgares apuntando hacia el pecho', 'Coloca las manos a la altura del entrecejo'],
    breathPattern: { inhale: 6, hold: 6, exhale: 6, holdEmpty: 0, name: 'Third Eye Focus', cycles: 9 },
    useCase: 'Estrategia, visualización, deep work',
    element: 'Luz',
    bodyZone: 'Entrecejo',
    level: 6,
    chakraInfo: {
      location: 'Entre las cejas',
      governs: 'Rige la intuición y la perspicacia.',
      imbalanceSigns: ['Niebla mental o exceso de pensamiento', 'Falta de concentración', 'Problemas para confiar en tu intuición'],
      blockedBy: 'La Ilusión (separación)',
      blockPhysical: ['Dolores de cabeza y migrañas', 'Problemas de visión o tensión ocular', 'Insomnio'],
      blockEmotional: ['Sobrepensamiento y falta de visión', 'Desconexión de la intuición', 'Pensamiento en blanco y negro o rigidez mental'],
      balanceSign: 'Tienes una mente aguda, confías en tus instintos, percibes el panorama general y ves conexiones ocultas.',
    },
    alternativeMudras: [
      {
        name: 'Hakini Mudra',
        benefit: 'Mejora la concentración, la memoria y la claridad mental.',
        steps: [
          'Junta las puntas de los dedos de ambas manos, formando una especie de cúpula.',
          'Mantén un pequeño espacio entre las palmas de las manos.',
          'Mantén el mudra a la altura del pecho o la frente mientras te concentras en tu respiración.',
          'Dirige tu mirada (con los ojos cerrados) hacia el centro de tu tercer ojo.',
        ],
        duration: '5-15 min',
      },
      {
        name: 'Anjali Mudra',
        benefit: 'Aporta calma, equilibrio y consciencia interior.',
        steps: [
          'Junta las palmas de las manos a la altura del corazón o del centro del tercer ojo.',
          'Mantén los dedos apuntando hacia arriba y los codos ligeramente relajados.',
          'Respira profundamente, manteniendo el mudra durante varios minutos.',
          'Ideal durante la meditación o la quietud.',
        ],
        duration: '5-10 min',
      },
    ],
  },
  {
    id: 'sahasrara',
    name: 'Sahasrara',
    mantra: 'OM',
    chakra: 'Corona',
    color: '#E040FB',
    glowColor: 'rgba(224,64,251,0.35)',
    icon: '👑',
    handEmoji: '✨',
    purpose: 'Conexión & Trascendencia',
    subtitle: 'El GOAT dentro de ti. Conciencia pura.',
    description: 'Estado cumbre. Para los momentos de máxima claridad, conexión con tu propósito, y cierre de jornadas épicas. El nivel final del protocolo.',
    handPosition: 'Junta las palmas en posición de oración (Anjali Mudra) a la altura de la coronilla. Los pulgares tocan ligeramente la parte superior de la cabeza.',
    handSteps: ['Junta las palmas de las manos (Anjali Mudra)', 'Entrelaza los dedos ligeramente si se prefiere', 'Eleva las manos hasta la coronilla', 'Toca suavemente la parte superior de la cabeza con los pulgares'],
    breathPattern: { inhale: 8, hold: 4, exhale: 8, holdEmpty: 4, name: 'Crown Expansion', cycles: 7 },
    useCase: 'Cierre del día, gratitud, conexión con propósito',
    element: 'Cosmos',
    bodyZone: 'Coronilla',
    level: 7,
    chakraInfo: {
      location: 'Parte superior de la cabeza',
      governs: 'Está vinculado a la conexión espiritual y a una mayor consciencia.',
      imbalanceSigns: ['Sentirse desconectado o sin inspiración', 'Pensamientos hiperactivos', 'Falta de propósito o dirección'],
      blockedBy: 'Los Apegos Mundanos',
      blockPhysical: ['Sensibilidad a la luz y el sonido', 'Niebla mental (brain fog)', 'Trastornos neurológicos'],
      blockEmotional: ['Cinismo extremo y materialismo obsesivo', 'Crisis existenciales y apatía', 'Miedo a la muerte y rigidez mental'],
      balanceSign: 'Entiendes que todo es transitorio, tienes profunda paz interior, desapego de resultados y actúas desde un propósito superior.',
    },
    alternativeMudras: [
      {
        name: 'Sahasrara Mudra',
        benefit: 'Promueve la apertura espiritual y la conexión con una conciencia superior.',
        steps: [
          'Entrelaza los dedos de ambas manos, con las palmas hacia adentro.',
          'Extiende los dedos anulares hacia arriba, tocándose las puntas.',
          'Mantén los pulgares cruzados y relájate.',
          'Sosténgalo sobre su cabeza o sobre su regazo mientras medita durante 5 a 10 minutos.',
        ],
        duration: '5-10 min',
      },
      {
        name: 'Mudra Mukula',
        benefit: 'Calma la mente y ayuda a atraer prana (fuerza vital) a las zonas que necesitan sanación.',
        steps: [
          'Junta las yemas de todos los dedos, formando una especie de capullo (como un pico).',
          'Coloca suavemente la punta del mudra sobre tu frente o el centro de tu corazón.',
          'Inhala profundamente y mantén la respiración durante varias respiraciones.',
          'Mantén el equilibrio y la calma interior.',
        ],
        duration: '5-10 min',
      },
    ],
  },
];

const mudras_en = [
  {
    id: 'muladhara',
    name: 'Muladhara',
    mantra: 'LAM',
    chakra: 'Root',
    color: '#FF1744',
    glowColor: 'rgba(255,23,68,0.35)',
    icon: '🔴',
    handEmoji: '👌🏼',
    purpose: 'Security & Foundation',
    subtitle: 'Earth connection. Total stability.',
    description: 'Activate when you need to feel centered, secure, and grounded. Ideal before important decisions or when feeling anxious.',
    handPosition: 'Join the tips of the thumbs and index fingers forming a circle (Gyan Mudra). Rest your hands on your knees with palms facing down.',
    handSteps: ['Touch the tip of the index finger with the tip of the thumb', 'Keep the other three fingers extended and relaxed', 'Rest the back of the hands on the knees', 'Keep palms facing down'],
    breathPattern: { inhale: 4, hold: 4, exhale: 6, holdEmpty: 2, name: 'Box Grounding', cycles: 8 },
    useCase: 'Pre-decisions, anxiety, instability',
    element: 'Earth',
    bodyZone: 'Base of spine',
    level: 1,
    chakraInfo: {
      location: 'Base of the spinal column',
      governs: 'Improves your sense of security, stability, and connection to the earth.',
      imbalanceSigns: ['Anxiety and disorientation', 'Indecisiveness and difficulty concentrating', 'Low physical energy or fatigue'],
      blockedBy: 'Fear',
      blockPhysical: ['Chronic fatigue', 'Lower back problems and sciatica', 'Immune system disorders'],
      blockEmotional: ['Constant anxiety and panic attacks', 'Fear of financial scarcity', 'Feeling disconnected or not belonging'],
      balanceSign: 'You feel safe, centered, with sustained physical energy and grounded.',
    },
    alternativeMudras: [
      {
        name: 'Prithvi Mudra',
        benefit: 'Promotes stability, reduces restlessness, and increases physical strength.',
        steps: [
          'Sit comfortably with a straight back and hands resting on your knees, palms facing up.',
          'Touch the tip of your ring finger with the tip of your thumb on both hands.',
          'Keep the other fingers extended and relaxed.',
          'Close your eyes and breathe deeply for 5 to 15 minutes.'
        ],
        duration: '5-15 min'
      },
      {
        name: 'Muladhara Mudra',
        benefit: 'Grounds your energy and helps you feel secure and centered.',
        steps: [
          'Sit with crossed legs or in any stable sitting position.',
          'Join your hands in front of the lower abdomen.',
          'Interlace your fingers, keeping the pinky fingers extended and touching, pointing downwards.',
          'Gently press the tips of your thumbs.',
          'Place the mudra near the pelvic area and breathe slowly for a few minutes.'
        ],
        duration: '5-10 min'
      }
    ],
  },
  {
    id: 'svadhisthana',
    name: 'Svadhisthana',
    mantra: 'VAM',
    chakra: 'Sacral',
    color: '#FF6D00',
    glowColor: 'rgba(255,109,0,0.35)',
    icon: '🟠',
    handEmoji: '🤲🏼',
    purpose: 'Creativity & Flow',
    subtitle: 'Unlocks expression. Flow without resistance.',
    description: 'Opens the creative channel and releases emotional blockages. Use it when you need fresh ideas or to reconnect with your passion.',
    handPosition: 'Place your right hand over the left, both palms facing up. The thumbs touch gently, forming a bowl at the level of the lower abdomen.',
    handSteps: ['Place the right hand on the palm of the left hand', 'Join the tips of the thumbs gently', 'Keep the fingers slightly curved forming a bowl', 'Rest hands in the lap at the level of the abdomen'],
    breathPattern: { inhale: 4, hold: 2, exhale: 6, holdEmpty: 0, name: 'Wave Flow', cycles: 10 },
    useCase: 'Creative block, artistic work, writing',
    element: 'Water',
    bodyZone: 'Lower abdomen',
    level: 2,
    chakraInfo: {
      location: 'Just below the navel',
      governs: 'It is responsible for your emotions, creativity, and sensuality.',
      imbalanceSigns: ['Emotional turbulence', 'Creative or artistic blocks', 'Low libido or lack of motivation'],
      blockedBy: 'Guilt',
      blockPhysical: ['Reproductive problems and sexual dysfunction', 'Hip pain or pelvic rigidity', 'Kidney issues'],
      blockEmotional: ['Emotional repression and lack of creativity', 'Fear of change and addictions', 'Inability to enjoy the moment'],
      balanceSign: 'You have healthy relationships, enjoy pleasure without guilt, flow with changes and your creativity is high.',
    },
    alternativeMudras: [
      {
        name: 'Varuna Mudra',
        benefit: 'Promotes emotional balance and helps regulate water retention and creative flow.',
        steps: [
          'Sit comfortably with hands on your thighs or knees.',
          'Touch the tip of your pinky finger with the tip of your thumb on both hands.',
          'Keep the other fingers extended and relaxed.',
          'Practice for 10-15 minutes a day, breathing gently.'
        ],
        duration: '10-15 min'
      },
      {
        name: 'Shakti Mudra',
        benefit: 'Calms the nervous system, favoring emotional release and relaxation.',
        steps: [
          'Interlace the fingers in front of the chest.',
          'Join the tips of the ring and pinky fingers of both hands.',
          'Keep the index and middle fingers bent inside the palms of the hands.',
          'Gently hold the mudra near the lower abdomen and breathe slowly for 5-10 minutes.'
        ],
        duration: '5-10 min'
      }
    ],
  },
  {
    id: 'manipura',
    name: 'Manipura',
    mantra: 'RAM',
    chakra: 'Solar Plexus',
    color: '#FFD600',
    glowColor: 'rgba(255,214,0,0.35)',
    icon: '🟡',
    handEmoji: '🔥',
    purpose: 'Power & Will',
    subtitle: 'Inner fire. Unstoppable discipline.',
    description: 'Ignites your internal engine. Activate before training, competing, or facing any challenge that requires absolute determination.',
    handPosition: 'Interlace your fingers in front of the solar plexus. Extend the index fingers upwards, together and straight, pointing to the sky. Cross the thumbs.',
    handSteps: ['Interlace the fingers of both hands in front of the abdomen', 'Extend the index fingers pointing straight up, pressing them together', 'Cross the thumbs over each other', 'Maintain firm tension and elbows slightly apart'],
    breathPattern: { inhale: 4, hold: 7, exhale: 8, holdEmpty: 0, name: 'Fire Breath', cycles: 7 },
    useCase: 'Pre-workout, competition, discipline',
    element: 'Fire',
    bodyZone: 'Solar plexus',
    level: 3,
    chakraInfo: {
      location: 'Upper abdomen',
      governs: 'It is the center of your personal power, confidence, and digestion.',
      imbalanceSigns: ['Low self-esteem or indecisiveness', 'Digestive discomfort', 'Lack of motivation or feeling stuck'],
      blockedBy: 'Shame',
      blockPhysical: ['Digestive problems and ulcers', 'Chronic fatigue', 'Liver problems or slow metabolism'],
      blockEmotional: ['Impostor syndrome and low self-esteem', 'Constant need for external validation', 'Victim mentality and lack of discipline'],
      balanceSign: 'Unshakeable confidence in your abilities, proactivity, natural discipline and self-respect.',
    },
    alternativeMudras: [
      {
        name: 'Ganesh Mudra',
        benefit: 'Boosts inner strength, helping you overcome emotional or mental blocks.',
        steps: [
          'Place the left hand in front of the chest, palm facing out.',
          'Grasp your left hand with your right, palm facing in, locking the fingers in a loose grip.',
          'Exhale and gently pull your hands in opposite directions without releasing.',
          'Relax and repeat for a few breaths. Switch sides after a few minutes.'
        ],
        duration: '5-10 min'
      },
      {
        name: 'Surya Mudra',
        benefit: 'Stimulates digestion and energy, fostering confidence and willpower.',
        steps: [
          'Sit comfortably with hands on your thighs.',
          'Bend the ring finger down to the palm of the hand and press it gently down with the thumb.',
          'Keep the other fingers extended.',
          'Hold the posture for 10-15 minutes, focusing on your breathing.'
        ],
        duration: '10-15 min'
      }
    ],
  },
  {
    id: 'anahata',
    name: 'Anahata',
    mantra: 'YAM',
    chakra: 'Heart',
    color: '#00E676',
    glowColor: 'rgba(0,230,118,0.35)',
    icon: '💚',
    handEmoji: '🫀',
    purpose: 'Compassion & Balance',
    subtitle: 'Center of being. Unconditional love.',
    description: 'Balances mind and body. Activate to recover emotionally, forgive, or find peace after an intense day.',
    handPosition: 'Join the tips of the index fingers and thumbs of both hands. Place your right hand over the center of the chest, the left hand on the left knee.',
    handSteps: ['Join the tips of the index and thumb of each hand', 'Place the right hand over the center of the chest', 'Rest the left hand on the left knee', 'Keep the remaining fingers relaxed'],
    breathPattern: { inhale: 5, hold: 5, exhale: 5, holdEmpty: 5, name: 'Heart Coherence', cycles: 8 },
    useCase: 'Emotional recovery, meditation, balance',
    element: 'Air',
    bodyZone: 'Center of chest',
    level: 4,
    chakraInfo: {
      location: 'Center of the chest',
      governs: 'It is associated with love, compassion, and connection.',
      imbalanceSigns: ['Difficulty trusting others', 'Feeling emotionally unavailable', 'Tightness in the chest or shallow breathing'],
      blockedBy: 'Grief and Sorrow',
      blockPhysical: ['Respiratory problems (asthma)', 'High blood pressure', 'Shoulder and upper back tension'],
      blockEmotional: ['Resentment and inability to forgive', 'Social isolation and bitterness', 'Fear of commitment or emotional coldness'],
      balanceSign: 'You feel genuine empathy, forgive easily, love without toxic attachments and feel at peace with yourself.',
    },
    alternativeMudras: [
      {
        name: 'Padma Mudra',
        benefit: 'Promotes emotional vulnerability, acceptance, and love by opening the heart.',
        steps: [
          'Bring your palms together in front of your heart.',
          'Keep the base of the palms, the thumbs, and the pinkies touching.',
          'Spread the other fingers wide open like a blooming lotus.',
          'Hold the gesture at the heart level and breathe deeply for a few minutes.'
        ],
        duration: '5-10 min'
      },
      {
        name: 'Hridaya Mudra',
        benefit: 'Releases emotional tension and supports cardiovascular health.',
        steps: [
          'Touch the base of the thumb with the tip of the index finger.',
          'Touch the tips of the middle and ring fingers to the tip of the thumb.',
          'Keep the pinky finger extended.',
          'Rest hands on knees or thighs and breathe deeply for 5 to 15 minutes.'
        ],
        duration: '5-15 min'
      }
    ],
  },
  {
    id: 'vishuddha',
    name: 'Vishuddha',
    mantra: 'HAM',
    chakra: 'Throat',
    color: '#00B0FF',
    glowColor: 'rgba(0,176,255,0.35)',
    icon: '🔵',
    handEmoji: '🗣️',
    purpose: 'Expression & Truth',
    subtitle: 'Communicate your essence. Without filters.',
    description: 'Unlocks your authentic voice. Ideal before presentations, negotiations, or any moment where you need to communicate with clarity and power.',
    handPosition: 'Interlace your fingers inside the palms, with the thumbs touching at the tips to form an oval. Hold hands in front of the throat.',
    handSteps: ['Interlace the fingers of both hands inside the palms', 'Join the tips of the thumbs forming an arch', 'Keep ring fingers pointing upwards', 'Locate hands in front of the throat'],
    breathPattern: { inhale: 4, hold: 4, exhale: 8, holdEmpty: 0, name: 'Voice Power', cycles: 8 },
    useCase: 'Presentations, sales, difficult communication',
    element: 'Ether',
    bodyZone: 'Throat',
    level: 5,
    chakraInfo: {
      location: 'Base of the throat',
      governs: 'It is related to communication and self-expression.',
      imbalanceSigns: ['Difficulty expressing oneself', 'Sore throat or neck tension', 'Fear of speaking or being misunderstood'],
      blockedBy: 'Lies (self-deception)',
      blockPhysical: ['Frequent sore throat', 'Thyroid problems', 'Neck and jaw rigidity (bruxism)'],
      blockEmotional: ['Fear of public speaking', 'Inability to say "no"', 'Talking too much without listening or people-pleasing'],
      balanceSign: 'You are honest with yourself and others, communicate with clarity, firmness and without fear of judgment.',
    },
    alternativeMudras: [
      {
        name: 'Shuni Mudra',
        benefit: 'Fosters clarity and supports calm, clear communication.',
        steps: [
          'Touch the tip of the thumb with the tip of the middle finger.',
          'Keep other fingers extended and relaxed.',
          'Place hands on thighs, palms up.',
          'Breathe slowly for a few minutes.'
        ],
        duration: '5-10 min'
      },
      {
        name: 'Vishuddha Mudra',
        benefit: 'Activates the throat chakra and improves vocal expression.',
        steps: [
          'Interlace fingers with thumbs touching at the tips, forming a circle.',
          'Hold the mudra at throat level.',
          'Close your eyes and breathe deeply.',
          'Visualize a blue light in the throat.'
        ],
        duration: '5-10 min'
      }
    ],
  },
  {
    id: 'ajna',
    name: 'Ajna',
    mantra: 'SHAM',
    chakra: 'Third Eye',
    color: '#AA00FF',
    glowColor: 'rgba(170,0,255,0.35)',
    icon: '🟣',
    handEmoji: '👁️',
    purpose: 'Intuition & Vision',
    subtitle: 'See beyond. Absolute clarity.',
    description: 'Sharpens your perception and accesses your deep intelligence. For strategic analysis, complex decision making, or goal visualization.',
    handPosition: 'Join the tips of the middle fingers pointing forward. The other fingers are interlaced with the thumbs touching, pointing towards you. Hands at the level of the brow.',
    handSteps: ['Join the tips of the middle fingers pointing forward', 'Interlace the remaining fingers', 'Join the tips of the thumbs pointing towards the chest', 'Place hands at brow level'],
    breathPattern: { inhale: 6, hold: 6, exhale: 6, holdEmpty: 0, name: 'Third Eye Focus', cycles: 9 },
    useCase: 'Strategy, visualization, deep work',
    element: 'Light',
    bodyZone: 'Between the brows',
    level: 6,
    chakraInfo: {
      location: 'Between the eyebrows',
      governs: 'Governs intuition and insight.',
      imbalanceSigns: ['Brain fog or overthinking', 'Lack of focus', 'Trouble trusting your intuition'],
      blockedBy: 'Illusion (separation)',
      blockPhysical: ['Headaches and migraines', 'Vision problems or eye strain', 'Insomnia'],
      blockEmotional: ['Overthinking and lack of vision', 'Disconnection from intuition', 'Black-and-white thinking or mental rigidity'],
      balanceSign: 'You have a sharp mind, trust your instincts, see the big picture and hidden connections.',
    },
    alternativeMudras: [
      {
        name: 'Hakini Mudra',
        benefit: 'Improves concentration, memory, and mental clarity.',
        steps: [
          'Bring the tips of all fingers together, forming a dome shape.',
          'Keep a small space between the palms of your hands.',
          'Hold the mudra at chest or forehead level while focusing on your breath.',
          'Direct your gaze (with eyes closed) towards the center of your third eye.'
        ],
        duration: '5-15 min'
      },
      {
        name: 'Anjali Mudra',
        benefit: 'Brings calm, balance, and inner awareness.',
        steps: [
          'Bring palms together at heart level or center of the third eye.',
          'Keep fingers pointing upwards and elbows slightly relaxed.',
          'Breathe deeply, holding the mudra for several minutes.',
          'Ideal during meditation or quietness.'
        ],
        duration: '5-10 min'
      }
    ],
  },
  {
    id: 'sahasrara',
    name: 'Sahasrara',
    mantra: 'OM',
    chakra: 'Crown',
    color: '#E040FB',
    glowColor: 'rgba(224,64,251,0.35)',
    icon: '👑',
    handEmoji: '✨',
    purpose: 'Connection & Transcendence',
    subtitle: 'The GOAT within you. Pure consciousness.',
    description: 'Peak state. For moments of maximum clarity, connection with your purpose, and closing of epic days. The final level of the protocol.',
    handPosition: 'Join the palms in prayer position (Anjali Mudra) at the level of the crown. The thumbs lightly touch the top of the head.',
    handSteps: ['Bring palms of hands together (Anjali Mudra)', 'Interlace fingers slightly if preferred', 'Raise hands to the crown', 'Gently touch the top of the head with the thumbs'],
    breathPattern: { inhale: 8, hold: 4, exhale: 8, holdEmpty: 4, name: 'Crown Expansion', cycles: 7 },
    useCase: 'End of day, gratitude, connection with purpose',
    element: 'Cosmos',
    bodyZone: 'Crown of head',
    level: 7,
    chakraInfo: {
      location: 'Top of the head',
      governs: 'It is linked to spiritual connection and a higher awareness.',
      imbalanceSigns: ['Feeling disconnected or uninspired', 'Hyperactive thoughts', 'Lack of purpose or direction'],
      blockedBy: 'Worldly Attachments',
      blockPhysical: ['Sensitivity to light and sound', 'Brain fog', 'Neurological disorders'],
      blockEmotional: ['Extreme cynicism and obsessive materialism', 'Existential crises and apathy', 'Fear of death and mental rigidity'],
      balanceSign: 'You understand everything is transitory, have deep inner peace, detachment from outcomes and act from a higher purpose.',
    },
    alternativeMudras: [
      {
        name: 'Sahasrara Mudra',
        benefit: 'Promotes spiritual opening and connection with a higher consciousness.',
        steps: [
          'Interlace fingers of both hands, palms facing in.',
          'Extend the ring fingers upwards, touching at the tips.',
          'Keep thumbs crossed and relax.',
          'Hold it over your head or on your lap while meditating for 5 to 10 minutes.'
        ],
        duration: '5-10 min'
      },
      {
        name: 'Mukula Mudra',
        benefit: 'Calms the mind and helps attract prana (vital force) to areas that need healing.',
        steps: [
          'Bring the tips of all fingers together, forming a bud (like a beak).',
          'Gently place the tip of the mudra on your forehead or the center of your heart.',
          'Inhale deeply and hold your breath for several breaths.',
          'Maintain inner balance and calm.'
        ],
        duration: '5-10 min'
      }
    ],
  },
];

// Categorías rápidas para selección contextual
const mudraPresets_es = [
  { label: '⚡ ACTIVACIÓN', description: 'Pre-entreno / Competir', mudraIds: ['manipura', 'muladhara'] },
  { label: '🌊 FLUJO CREATIVO', description: 'Deep Work / Crear', mudraIds: ['svadhisthana', 'ajna'] },
  { label: '🧘🏼 RECUPERACIÓN', description: 'Post-esfuerzo / Calma', mudraIds: ['anahata', 'sahasrara'] },
  { label: '🎯 FOCO TOTAL', description: 'Decisiones / Estrategia', mudraIds: ['ajna', 'vishuddha'] },
];

const mudraPresets_en = [
  { label: '⚡ ACTIVATION', description: 'Pre-workout / Competing', mudraIds: ['manipura', 'muladhara'] },
  { label: '🌊 CREATIVE FLOW', description: 'Deep Work / Create', mudraIds: ['svadhisthana', 'ajna'] },
  { label: '🧘🏼 RECOVERY', description: 'Post-effort / Calm', mudraIds: ['anahata', 'sahasrara'] },
  { label: '🎯 TOTAL FOCUS', description: 'Decisions / Strategy', mudraIds: ['ajna', 'vishuddha'] },
];

// Consejos de experto para la práctica de mudras
const mudraTips_es = [
  { icon: '🫁', title: 'Conciencia de la respiración', tip: 'Conéctate con tu interior con unas cuantas respiraciones profundas antes de empezar. Esto te ayudará a experimentar la práctica plenamente.' },
  { icon: '🧘🏼', title: 'Combina con meditaciones', tip: 'Combinar los mudras con una afirmación o visualización sencilla, como imaginar un cálido resplandor del color de tu chakra, puede amplificar el efecto curativo.' },
  { icon: '🤲🏼', title: 'Mantén la suavidad', tip: 'Los mudras funcionan mediante el contacto suave. Evita presionar con los dedos con demasiada fuerza. Un toque ligero es suficiente para activar los canales energéticos.' },
  { icon: '📅', title: 'Sé constante', tip: 'La constancia es clave. Incluso unos pocos minutos al día pueden generar un cambio notable. Intenta mantener el mudra de 5 a 15 minutos.' },
];

const mudraTips_en = [
  { icon: '🫁', title: 'Breath awareness', tip: 'Connect with your inner self with a few deep breaths before starting. This will help you experience the practice fully.' },
  { icon: '🧘🏼', title: 'Combine with meditations', tip: 'Combining mudras with a simple affirmation or visualization, like imagining a warm glow of your chakra\'s color, can amplify the healing effect.' },
  { icon: '🤲🏼', title: 'Keep it gentle', tip: 'Mudras work through gentle contact. Avoid pressing your fingers too hard. A light touch is enough to activate energy channels.' },
  { icon: '📅', title: 'Be consistent', tip: 'Consistency is key. Even a few minutes a day can make a noticeable change. Try holding the mudra for 5 to 15 minutes.' },
];

const getLang = () => (typeof localStorage !== 'undefined' ? localStorage.getItem('rtg_lang') || 'es' : 'es');

function createArrayProxy(arrayEs, arrayEn) {
  return new Proxy(arrayEs, {
    get(target, prop) {
      const lang = getLang();
      const source = lang.startsWith('en') ? arrayEn : arrayEs;
      if (typeof source[prop] === 'function') {
        return source[prop].bind(source);
      }
      return source[prop];
    }
  });
}

export const mudras = createArrayProxy(mudras_es, mudras_en);
export const mudraPresets = createArrayProxy(mudraPresets_es, mudraPresets_en);
export const mudraTips = createArrayProxy(mudraTips_es, mudraTips_en);
