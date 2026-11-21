// Datos de fases y hábitos del sistema Monk Mode
const phases_es = {
  1: {
    title: "MODO MONJE I",
    subtitle: "Fundación y Limpieza",
    habits: [
      {
        id: 'h0_gratitud', icon: '🙏🏼', name: 'Gratitud Divina (AM/PM)',
        details: {
          purpose: "Conexión espiritual y alineación de intención. Primera acción del día, última de la noche.",
          protocol: ["AM: Dar gracias a Dios antes de tocar el teléfono o levantarse.", "PM: Agradecer por 3 victorias del día antes de dormir."],
          rescue: ["Si olvidaste en la mañana, detente 1 minuto ahora mismo y agradece.", "Mantén un diario de gratitud junto a tu cama."]
        }
      },
      {
        id: 'h0_5am', icon: '⚡', name: 'Club de las 5 AM',
        details: {
          purpose: "Conquistar el amanecer. La victoria privada precede a la victoria pública.",
          protocol: ["Despertar a las 5:00 AM sin posponer la alarma.", "Fórmula 20/20/20: Ejercicio, Reflexión/Oración, Aprendizaje."],
          rescue: ["Si fallaste hoy, acuéstate antes de las 10:00 PM sin excusas.", "Deja el teléfono fuera de tu habitación."]
        }
      },
      {
        id: 'h1', icon: '🌊', name: 'Hidratación Cognitiva (3L)',
        details: {
          purpose: "Optimizar la conductividad neuronal. El cerebro es 75% agua.",
          protocol: ["1L al despertar, antes de cualquier alimento.", "1L antes del almuerzo.", "1L en la tarde antes de las 6PM."],
          rescue: ["Si olvidaste: bebe 500ml con una pizca de sal de mar ahora.", "Agua con gas como alternativa de emergencia."]
        }
      },
      {
        id: 'h2', icon: '🌬️', name: 'Protocolo Respiratorio',
        details: {
          purpose: "Hackear el sistema nervioso. Oxígeno = combustible del rendimiento.",
          protocol: ["Usa la pestaña Alquimia Interna.", "Mínimo 1 ciclo completo de tu protocolo elegido.", "Ideal: al despertar, en ayunas."],
          rescue: ["Suspiros Fisiológicos: inhala nariz 2 veces seguidas, exhala largo por boca. Repite 3x."]
        }
      },
      {
        id: 'h3', icon: '🛡️', name: 'Soberanía Dopaminérgica',
        details: {
          purpose: "Restablecer receptores de dopamina. Tu atención es tu activo más valioso.",
          protocol: ["0% Drogas de ningún tipo.", "0% Pornografía ni contenido de baja vibración.", "Limitar redes sociales a bloques específicos."],
          rescue: ["Si sientes el impulso: ducha helada inmediata 2-3 minutos.", "Sal a caminar 15 minutos sin teléfono."]
        }
      },
      {
        id: 'h4', icon: '👁️', name: 'Calibración Mental',
        details: {
          purpose: "Dominio psicológico. El silencio es donde se programa el subconsciente.",
          protocol: ["15 minutos de silencio activo al despertar.", "Sin teléfono, sin música, sin input externo.", "Visualiza tu día ideal con detalle sensorial."],
          rescue: ["Si no puedes silencio: cuenta regresiva 100-0 respirando profundo.", "5 minutos mínimo cuenta."]
        }
      },
    ]
  },
  2: {
    title: "MODO MONJE II",
    subtitle: "Ejecución de Alto Impacto",
    habits: [
      {
        id: 'h5', icon: '🔥', name: 'Deep Work (2h)',
        details: {
          purpose: "Producción masiva en estado de flujo. Donde se construye el legado.",
          protocol: ["Modo Avión activado.", "Una sola tarea de máximo impacto.", "Cronómetro visible. Sin interrupciones."],
          rescue: ["Si no puedes concentrarte: Pomodoro 50/10. 50 minutos de trabajo, 10 de pausa.", "Box Breathing antes de iniciar."]
        }
      },
      {
        id: 'h6', icon: '💯', name: 'Inteligencia Financiera',
        details: {
          purpose: "Dominar el dinero. El conocimiento compuesto genera riqueza exponencial.",
          protocol: ["20 minutos de estudio en libro/curso de finanzas.", "Implementar al menos 1 concepto por semana.", "Registrar ideas de negocio o inversión."],
          rescue: ["Si no tienes tiempo: podcast de finanzas durante desplazamientos o ejercicio."]
        }
      },
      {
        id: 'h7', icon: '🥗', name: 'Fuel Premium',
        details: {
          purpose: "Eliminar caídas glucémicas que destruyen el rendimiento mental.",
          protocol: ["Cero azúcar refinada.", "Proteína en cada comida.", "Priorizar grasas buenas: aguacate, nueces, aceite de oliva."],
          rescue: ["Si fallaste: ayuno 16/8 al día siguiente para resetear.", "Té verde sin azúcar como estimulante de emergencia."]
        }
      },
    ]
  },
  3: {
    title: "MODO MONJE III",
    subtitle: "Legado y Dominio",
    habits: [
      {
        id: 'h8', icon: '✨', name: 'Construcción Imperio',
        details: {
          purpose: "Crear activos que trabajen mientras duermes. De empleado a propietario.",
          protocol: ["Delega todo lo mecánico y repetitivo.", "Trabaja SOBRE el negocio, no EN el negocio.", "1 decisión estratégica de alto impacto por día."],
          rescue: ["Si estás bloqueado: divide el objetivo en micro-tareas de 25 minutos.", "Consulta tu Lista de Mando."]
        }
      },
      {
        id: 'h9', icon: '🏋🏼', name: 'Físico Espartano',
        details: {
          purpose: "El cuerpo es el templo del rendimiento élite. Físico = disciplina visible.",
          protocol: ["Entrenamiento de fuerza 4 veces por semana mínimo.", "Cardio HIIT 2 veces por semana.", "Recuperación activa: estiramientos, movilidad."],
          rescue: ["Si no puedes ir al gym: 300 flexiones distribuidas en el día. Sin excusas.", "Caminata 45 minutos a paso rápido."]
        }
      },
      {
        id: 'h10', icon: '🔥', name: 'Estatus GOAT',
        details: {
          purpose: "Operar en el estándar del 1%. La excelencia es un hábito, no un evento.",
          protocol: ["Cero quejas, cero excusas, cero víctimas.", "Cumple lo que dices que vas a hacer.", "Tu entorno y apariencia reflejan tu nivel."],
          rescue: ["Si caíste: Memento Mori. Recuerda que el tiempo es finito.", "Vuelve al protocolo. No hay negociación."]
        }
      },
    ]
  }
};

const phases_en = {
  1: {
    title: "MONK MODE I",
    subtitle: "Foundation and Cleansing",
    habits: [
      {
        id: 'h0_gratitud', icon: '🙏🏼', name: 'Divine Gratitude (AM/PM)',
        details: {
          purpose: "Divine connection and alignment of intention. First action of the day, last action of the night.",
          protocol: ["AM: Give thanks to God before touching your phone or getting up.", "PM: Give thanks for 3 victories of the day before sleeping."],
          rescue: ["If you forgot in the morning, stop for 1 minute right now and give thanks.", "Keep a gratitude journal by your bed."]
        }
      },
      {
        id: 'h0_5am', icon: '⚡', name: '5 AM Club',
        details: {
          purpose: "Conquer the dawn. Private victory precedes public victory.",
          protocol: ["Wake up at 5:00 AM without snoozing the alarm.", "20/20/20 Formula: Exercise, Reflection/Prayer, Learning."],
          rescue: ["If you failed today, go to bed before 10:00 PM without excuses.", "Leave your phone outside your room."]
        }
      },
      {
        id: 'h1', icon: '🌊', name: 'Cognitive Hydration (3L)',
        details: {
          purpose: "Optimize neuronal conductivity. The brain is 75% water.",
          protocol: ["1L upon waking, before any food.", "1L before lunch.", "1L in the afternoon before 6PM."],
          rescue: ["If you forgot: drink 500ml with a pinch of sea salt now.", "Sparkling water is a quick alternative."]
        }
      },
      {
        id: 'h2', icon: '🌬️', name: 'Breathing Protocol',
        details: {
          purpose: "Hack the nervous system. Oxygen = performance fuel.",
          protocol: ["Use the Internal Alchemy tab.", "At least 1 complete cycle of your chosen protocol.", "Ideal: upon waking, fasting."],
          rescue: ["Physiological Sighs: inhale through nose twice in a row, long exhale through mouth. Repeat 3x."]
        }
      },
      {
        id: 'h3', icon: '🛡️', name: 'Dopaminergic Sovereignty',
        details: {
          purpose: "Reset dopamine receptors. Your attention is your most valuable asset.",
          protocol: ["0% Drugs of any kind.", "0% Pornography or low-vibration content.", "Limit social media to specific blocks."],
          rescue: ["If you feel the urge: immediate cold shower for 2-3 minutes.", "Go for a 15-minute walk without your phone."]
        }
      },
      {
        id: 'h4', icon: '👁️', name: 'Mental Calibration',
        details: {
          purpose: "Psychological mastery. Silence is where the subconscious is programmed.",
          protocol: ["15 minutes of active silence upon waking.", "No phone, no music, no external input.", "Visualize your ideal day with sensory detail."],
          rescue: ["If you cannot do silence: countdown 100-0 breathing deeply.", "5 minutes minimum counts."]
        }
      },
    ]
  },
  2: {
    title: "MONK MODE II",
    subtitle: "High-Impact Execution",
    habits: [
      {
        id: 'h5', icon: '🔥', name: 'Deep Work (2h)',
        details: {
          purpose: "Massive production in a flow state. Where legacy is built.",
          protocol: ["Airplane Mode activated.", "A single high-impact task.", "Visible timer. No interruptions."],
          rescue: ["If you can't focus: Pomodoro 50/10. 50 minutes of work, 10 of pause.", "Box Breathing before starting."]
        }
      },
      {
        id: 'h6', icon: '💯', name: 'Financial Intelligence',
        details: {
          purpose: "Master money. Compound knowledge generates exponential wealth.",
          protocol: ["20 minutes of study in finance book/course.", "Implement at least 1 concept per week.", "Record business or investment ideas."],
          rescue: ["If you don't have time: financial podcast during commutes or exercise."]
        }
      },
      {
        id: 'h7', icon: '🥗', name: 'Fuel Premium',
        details: {
          purpose: "Eliminate glycemic crashes that destroy mental performance.",
          protocol: ["Zero refined sugar.", "Protein in every meal.", "Prioritize good fats: avocado, nuts, olive oil."],
          rescue: ["If you failed: 16/8 fast the next day to reset.", "Sugar-free green tea as emergency stimulant."]
        }
      },
    ]
  },
  3: {
    title: "MONK MODE III",
    subtitle: "Legacy and Dominance",
    habits: [
      {
        id: 'h8', icon: '✨', name: 'Empire Building',
        details: {
          purpose: "Create assets that work while you sleep. From employee to owner.",
          protocol: ["Delegate everything mechanical and repetitive.", "Work ON the business, not IN the business.", "1 high-impact strategic decision per day."],
          rescue: ["If you are blocked: divide the goal into micro-tasks of 25 minutes.", "Consult your Command List."]
        }
      },
      {
        id: 'h9', icon: '🏋🏼', name: 'Spartan Physique',
        details: {
          purpose: "The body is the temple of elite performance. Physique = visible discipline.",
          protocol: ["Strength training at least 4 times per week.", "HIIT Cardio 2 times per week.", "Active recovery: stretches, mobility."],
          rescue: ["If you can't go to the gym: 300 pushups distributed throughout the day. No excuses.", "45-minute walk at a fast pace."]
        }
      },
      {
        id: 'h10', icon: '🔥', name: 'GOAT Status',
        details: {
          purpose: "Operate at the standard of the 1%. Excellence is a habit, not an event.",
          protocol: ["Zero complaints, zero excuses, zero victimhood.", "Do what you say you are going to do.", "Your environment and appearance reflect your level."],
          rescue: ["If you fell: Memento Mori. Remember that time is finite.", "Return to protocol. No negotiation."]
        }
      },
    ]
  }
};

const quotes_es = [
  { text: "No bajes la meta, aumenta el esfuerzo.", author: "Grant Cardone" },
  { text: "Tu red de contactos determina tu valor neto.", author: "Dan Peña" },
  { text: "Los perdedores tienen metas, los ganadores tienen sistemas.", author: "Scott Adams" },
  { text: "Haz lo difícil ahora. Tu yo del futuro te lo agradecerá.", author: "David Goggins" },
  { text: "La disciplina es el puente entre metas y logros.", author: "Jim Rohn" },
  { text: "Lo que no te mata te hace más fuerte — si lo usas.", author: "Friedrich Nietzsche" },
  { text: "El éxito no es accidental. Es trabajo, perseverancia, aprendizaje.", author: "Pelé" },
];

const quotes_en = [
  { text: "Do not lower the goal, increase the effort.", author: "Grant Cardone" },
  { text: "Your network determines your net worth.", author: "Dan Peña" },
  { text: "Losers have goals, winners have systems.", author: "Scott Adams" },
  { text: "Do the hard thing now. Your future self will thank you.", author: "David Goggins" },
  { text: "Discipline is the bridge between goals and accomplishment.", author: "Jim Rohn" },
  { text: "What doesn't kill you makes you stronger — if you use it.", author: "Friedrich Nietzsche" },
  { text: "Success is not accidental. It is hard work, perseverance, learning.", author: "Pelé" },
];

const journalQuestions_es = [
  "¿Cuál fue tu victoria más importante del día?",
  "¿En qué hábito fallaste y cuál fue la causa raíz?",
  "¿Cuál es tu intención táctica para mañana?",
];

const journalQuestions_en = [
  "What was your most important victory of the day?",
  "Which habit did you fail and what was the root cause?",
  "What is your tactical intention for tomorrow?",
];

const getLang = () => (typeof localStorage !== 'undefined' ? localStorage.getItem('rtg_lang') || 'es' : 'es');

export const phases = new Proxy({}, {
  get(target, prop) {
    const lang = getLang();
    const source = lang.startsWith('en') ? phases_en : phases_es;
    return source[prop];
  }
});

export const quotes = new Proxy([], {
  get(target, prop) {
    const lang = getLang();
    const source = lang.startsWith('en') ? quotes_en : quotes_es;
    if (prop === 'length') return source.length;
    if (prop === 'map') return source.map.bind(source);
    if (prop === 'filter') return source.filter.bind(source);
    if (prop === 'find') return source.find.bind(source);
    if (prop === 'forEach') return source.forEach.bind(source);
    return source[prop];
  }
});

export const journalQuestions = new Proxy([], {
  get(target, prop) {
    const lang = getLang();
    const source = lang.startsWith('en') ? journalQuestions_en : journalQuestions_es;
    if (prop === 'length') return source.length;
    if (prop === 'map') return source.map.bind(source);
    if (prop === 'filter') return source.filter.bind(source);
    if (prop === 'find') return source.find.bind(source);
    if (prop === 'forEach') return source.forEach.bind(source);
    return source[prop];
  }
});
