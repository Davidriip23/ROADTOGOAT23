const habitCatalog_es = [
  // 🌅 MENTE & ESPÍRITU
  {
    id: 'h0_gratitud',
    icon: '🙏🏼',
    name: 'Gratitud Divina (AM/PM)',
    cat: 'mind',
    details: {
      purpose: "Conexión espiritual y alineación de intención. Primera acción del día, última de la noche.",
      protocol: ["AM: Dar gracias a Dios antes de tocar el teléfono o levantarse.", "PM: Agradecer por 3 victorias del día antes de dormir."],
      rescue: ["Si olvidaste en la mañana, detente 1 minuto ahora mismo y agradece.", "Mantén un diario de gratitud junto a tu cama."]
    }
  },
  {
    id: 'h4',
    icon: '👁️',
    name: 'Calibración Mental (15 min)',
    cat: 'mind',
    details: {
      purpose: "Dominio psicológico. El silencio es donde se programa el subconsciente.",
      protocol: ["15 minutos de silencio activo al despertar.", "Sin teléfono, sin música, sin input externo.", "Visualiza tu día ideal con detalle sensorial."],
      rescue: ["Si no puedes silencio: cuenta regresiva 100-0 respirando profundo.", "5 minutos mínimo cuenta."]
    }
  },
  {
    id: 'p_journaling',
    icon: '✍🏼',
    name: 'Journaling / Diario Serif',
    cat: 'mind',
    details: {
      purpose: "Escribir reflexiones y auditar tu mente diariamente.",
      protocol: ["Escribir al menos 3 líneas sobre tu estado mental, lecciones y victorias.", "Idealmente realizar al final de la jornada antes del check-in."],
      rescue: ["Una sola oración reflexiva profunda en tu bitácora vale para no romper la consistencia."]
    }
  },
  {
    id: 'p_lectura',
    icon: '📖',
    name: 'Lectura Diaria (30 min)',
    cat: 'mind',
    details: {
      purpose: "Adquisición de sabiduría de líderes e imperios del pasado.",
      protocol: ["Leer 30 minutos de un libro de no ficción (negocios, estoicismo, biografía).", "Subrayar las 3 ideas principales de la lectura."],
      rescue: ["Escucha 15 minutos de un audiolibro o lee 5 páginas. Lo importante es no tener días cero."]
    }
  },

  // ⚔️ GUERRERO & DISCIPLINA
  {
    id: 'h0_5am',
    icon: '⚡',
    name: 'Club de las 5 AM',
    cat: 'mind',
    details: {
      purpose: "Conquistar el amanecer. La victoria privada precede a la victoria pública.",
      protocol: ["Despertar a las 5:00 AM sin posponer la alarma.", "Fórmula 20/20/20: Ejercicio, Reflexión/Oración, Aprendizaje."],
      rescue: ["Si fallaste hoy, acuéstate antes de las 10:00 PM sin excusas.", "Deja el teléfono fuera de tu habitación."]
    }
  },
  {
    id: 'h3',
    icon: '🛡️',
    name: 'Soberanía Dopaminérgica',
    cat: 'empire',
    details: {
      purpose: "Restablecer receptores de dopamina. Tu atención es tu activo más valioso.",
      protocol: ["0% Drogas de ningún tipo.", "0% Pornografía ni contenido de baja vibración.", "Limitar redes sociales a bloques específicos."],
      rescue: ["Si sientes el impulso: ducha helada inmediata 2-3 minutos.", "Sal a caminar 15 minutos sin teléfono."]
    }
  },
  {
    id: 'p_nophone',
    icon: '📵',
    name: 'Sin Pantallas (1h AM)',
    cat: 'mind',
    details: {
      purpose: "Evitar el secuestro de atención reactiva al despertar.",
      protocol: ["No abrir redes sociales, correos o mensajes durante la primera hora del día.", "Concentra tu mente en tus rituales matutinos."],
      rescue: ["Carga el teléfono en otra habitación o déjalo en Modo Avión hasta terminar tu meditación."]
    }
  },

  // 🌊 CUERPO & SALUD
  {
    id: 'h1',
    icon: '🌊',
    name: 'Hidratación Cognitiva (3L)',
    cat: 'body',
    details: {
      purpose: "Optimizar la conductividad neuronal. El cerebro es 75% agua.",
      protocol: ["1L al despertar, antes de cualquier alimento.", "1L antes del almuerzo.", "1L en la tarde antes de las 6PM."],
      rescue: ["Si olvidaste: bebe 500ml con una pizca de sal de mar ahora.", "Agua con gas como alternativa de emergencia."]
    }
  },
  {
    id: 'h2',
    icon: '🌬️',
    name: 'Protocolo Respiratorio',
    cat: 'body',
    details: {
      purpose: "Hackear el sistema nervioso. Oxígeno = combustible del rendimiento.",
      protocol: ["Usa la pestaña Alquimia Interna.", "Mínimo 1 ciclo completo de tu protocolo elegido.", "Ideal: al despertar, en ayunas."],
      rescue: ["Suspiros Fisiológicos: inhala nariz 2 veces seguidas, exhala largo por boca. Repite 3x."]
    }
  },
  {
    id: 'p_coldshower',
    icon: '🧊',
    name: 'Ducha Fría / Ice Bath',
    cat: 'body',
    details: {
      purpose: "Activar la producción de dopamina sostenida y fortalecer el sistema inmune.",
      protocol: ["Permanecer bajo agua helada o inmersión en hielo durante 2 a 3 minutos continuos.", "Controlar la respiración lenta durante la exposición al frío."],
      rescue: ["Lavado de cara con agua helada o sumergir la cabeza en un tazón con hielo por 1 minuto."]
    }
  },
  {
    id: 'p_fuel',
    icon: '🥗',
    name: 'Nutrición (0 azúcar)',
    cat: 'body',
    details: {
      purpose: "Eliminar caídas glucémicas que destruyen el rendimiento mental.",
      protocol: ["Cero azúcar refinada.", "Proteína en cada comida.", "Priorizar grasas buenas: aguacate, nueces, aceite de oliva."],
      rescue: ["Si fallaste: ayuno 16/8 al día siguiente para resetear.", "Té verde sin azúcar como estimulante de emergencia."]
    }
  },
  {
    id: 'h9',
    icon: '💪🏼',
    name: 'Entrenamiento del Día',
    cat: 'body',
    details: {
      purpose: "El cuerpo es el templo del rendimiento élite. Físico = disciplina visible.",
      protocol: ["Entrenamiento de fuerza 4 veces por semana mínimo.", "Cardio HIIT 2 veces por semana.", "Recuperación activa: estiramientos, movilidad."],
      rescue: ["Si no puedes ir al gym: 300 flexiones o sentadillas distribuidas en el día. Sin excusas."]
    }
  },

  // 👑 IMPERIO & LEGADO
  {
    id: 'h5',
    icon: '🔥',
    name: 'Deep Work (2h)',
    cat: 'empire',
    details: {
      purpose: "Producción masiva en estado de flujo. Donde se construye el legado.",
      protocol: ["Modo Avión activado.", "Una sola tarea de máximo impacto.", "Cronómetro visible. Sin interrupciones."],
      rescue: ["Si no puedes concentrarte: Pomodoro 50/10. 50 minutos de trabajo, 10 de pausa.", "Box Breathing antes de iniciar."]
    }
  },
  {
    id: 'h6',
    icon: '💯',
    name: 'Inteligencia Financiera',
    cat: 'empire',
    details: {
      purpose: "Dominar el dinero. El conocimiento compuesto genera riqueza exponencial.",
      protocol: ["20 minutos de estudio en libro/curso de finanzas.", "Implementar al menos 1 concepto por semana.", "Registrar ideas de negocio o inversión."],
      rescue: ["Si no tienes tiempo: podcast de finanzas durante desplazamientos o ejercicio."]
    }
  },
  {
    id: 'h8',
    icon: '✨',
    name: 'Construcción Imperio',
    cat: 'empire',
    details: {
      purpose: "Crear activos que trabajen mientras duermes. De empleado a propietario.",
      protocol: ["Delega todo lo mecánico y repetitivo.", "Trabaja SOBRE el negocio, no EN el negocio.", "1 decisión estratégica de alto impacto por día."],
      rescue: ["Si estás bloqueado: divide el objetivo en micro-tareas de 25 minutos.", "Consulta tu Lista de Mando."]
    }
  },
  {
    id: 'h10',
    icon: '👑',
    name: 'Estatus GOAT',
    cat: 'empire',
    details: {
      purpose: "Operar en el estándar del 1%. La excelencia es un hábito, no un evento.",
      protocol: ["Cero quejas, cero excusas, cero víctimas.", "Cumple lo que dices que vas a hacer.", "Tu entorno y apariencia reflejan tu nivel."],
      rescue: ["Si caíste: Memento Mori. Recuerda que el tiempo es finito.", "Vuelve al protocolo. No hay negociación."]
    }
  }
];

const habitCatalog_en = [
  // 🌅 MENTE & ESPÍRITU
  {
    id: 'h0_gratitud',
    icon: '🙏🏼',
    name: 'Divine Gratitude (AM/PM)',
    cat: 'mind',
    details: {
      purpose: "Divine connection and alignment of intention. First action of the day, last action of the night.",
      protocol: ["AM: Give thanks to God before touching your phone or getting up.", "PM: Give thanks for 3 victories of the day before sleeping."],
      rescue: ["If you forgot in the morning, stop for 1 minute right now and give thanks.", "Keep a gratitude journal by your bed."]
    }
  },
  {
    id: 'h4',
    icon: '👁️',
    name: 'Mental Calibration (15 min)',
    cat: 'mind',
    details: {
      purpose: "Psychological mastery. Silence is where the subconscious is programmed.",
      protocol: ["15 minutes of active silence upon waking.", "No phone, no music, no external input.", "Visualize your ideal day with sensory detail."],
      rescue: ["If you cannot do silence: countdown 100-0 breathing deeply.", "5 minutes minimum counts."]
    }
  },
  {
    id: 'p_journaling',
    icon: '✍🏼',
    name: 'Journaling / Serif Diary',
    cat: 'mind',
    details: {
      purpose: "Write reflections and audit your mind daily.",
      protocol: ["Write at least 3 lines on your mental state, lessons, and victories.", "Ideally perform at the end of the day before check-in."],
      rescue: ["A single deep reflective sentence in your log counts to not break consistency."]
    }
  },
  {
    id: 'p_lectura',
    icon: '📖',
    name: 'Daily Reading (30 min)',
    cat: 'mind',
    details: {
      purpose: "Acquisition of wisdom from leaders and empires of the past.",
      protocol: ["Read 30 minutes of a non-fiction book (business, stoicism, biography).", "Underline the 3 main ideas from the reading."],
      rescue: ["Listen to 15 minutes of an audiobook or read 5 pages. The important thing is no zero days."]
    }
  },

  // ⚔️ GUERRERO & DISCIPLINA
  {
    id: 'h0_5am',
    icon: '⚡',
    name: '5 AM Club',
    cat: 'mind',
    details: {
      purpose: "Conquer the dawn. Private victory precedes public victory.",
      protocol: ["Wake up at 5:00 AM without snoozing the alarm.", "20/20/20 Formula: Exercise, Reflection/Prayer, Learning."],
      rescue: ["If you failed today, go to bed before 10:00 PM without excuses.", "Leave your phone outside your room."]
    }
  },
  {
    id: 'h3',
    icon: '🛡️',
    name: 'Dopaminergic Sovereignty',
    cat: 'empire',
    details: {
      purpose: "Reset dopamine receptors. Your attention is your most valuable asset.",
      protocol: ["0% Drugs of any kind.", "0% Pornography or low-vibration content.", "Limit social media to specific blocks."],
      rescue: ["If you feel the urge: immediate cold shower for 2-3 minutes.", "Go for a 15-minute walk without your phone."]
    }
  },
  {
    id: 'p_nophone',
    icon: '📵',
    name: 'No Phone (1h AM)',
    cat: 'mind',
    details: {
      purpose: "Avoid reactive attention hijack upon waking.",
      protocol: ["Do not open social media, emails, or messages during the first hour of the day.", "Focus your mind on your morning rituals."],
      rescue: ["Charge your phone in another room or leave it in Airplane Mode until you finish your meditation."]
    }
  },

  // 🌊 CUERPO & SALUD
  {
    id: 'h1',
    icon: '🌊',
    name: 'Cognitive Hydration (3L)',
    cat: 'body',
    details: {
      purpose: "Optimize neuronal conductivity. The brain is 75% water.",
      protocol: ["1L upon waking, before any food.", "1L before lunch.", "1L in the afternoon before 6PM."],
      rescue: ["If you forgot: drink 500ml with a pinch of sea salt now.", "Sparkling water is a quick alternative."]
    }
  },
  {
    id: 'h2',
    icon: '🌬️',
    name: 'Breathing Protocol',
    cat: 'body',
    details: {
      purpose: "Hack the nervous system. Oxygen = performance fuel.",
      protocol: ["Use the Internal Alchemy tab.", "At least 1 complete cycle of your chosen protocol.", "Ideal: upon waking, fasting."],
      rescue: ["Physiological Sighs: inhale through nose twice in a row, long exhale through mouth. Repeat 3x."]
    }
  },
  {
    id: 'p_coldshower',
    icon: '🧊',
    name: 'Cold Shower / Ice Bath',
    cat: 'body',
    details: {
      purpose: "Activate sustained dopamine production and strengthen the immune system.",
      protocol: ["Stay under freezing water or ice immersion for 2 to 3 continuous minutes.", "Control slow breathing during cold exposure."],
      rescue: ["Splash face with freezing water or submerge head in ice bowl for 1 minute."]
    }
  },
  {
    id: 'p_fuel',
    icon: '🥗',
    name: 'Nutrition (0 sugar)',
    cat: 'body',
    details: {
      purpose: "Eliminate glycemic crashes that destroy mental performance.",
      protocol: ["Zero refined sugar.", "Protein in every meal.", "Prioritize good fats: avocado, nuts, olive oil."],
      rescue: ["If you failed: 16/8 fast the next day to reset.", "Sugar-free green tea as emergency stimulant."]
    }
  },
  {
    id: 'h9',
    icon: '💪🏼',
    name: 'Workout of the Day',
    cat: 'body',
    details: {
      purpose: "The body is the temple of elite performance. Physique = visible discipline.",
      protocol: ["Strength training at least 4 times per week.", "HIIT Cardio 2 times per week.", "Active recovery: stretches, mobility."],
      rescue: ["If you can't go to the gym: 300 pushups or squats distributed throughout the day. No excuses."]
    }
  },

  // 👑 IMPERIO & LEGADO
  {
    id: 'h5',
    icon: '🔥',
    name: 'Deep Work (2h)',
    cat: 'empire',
    details: {
      purpose: "Massive production in a flow state. Where legacy is built.",
      protocol: ["Airplane Mode activated.", "A single high-impact task.", "Visible timer. No interruptions."],
      rescue: ["If you can't focus: Pomodoro 50/10. 50 minutes of work, 10 of pause.", "Box Breathing before starting."]
    }
  },
  {
    id: 'h6',
    icon: '💯',
    name: 'Financial Intelligence',
    cat: 'empire',
    details: {
      purpose: "Master money. Compound knowledge generates exponential wealth.",
      protocol: ["20 minutes of study in finance book/course.", "Implement at least 1 concept per week.", "Record business or investment ideas."],
      rescue: ["If you don't have time: financial podcast during commutes or exercise."]
    }
  },
  {
    id: 'h8',
    icon: '✨',
    name: 'Empire Building',
    cat: 'empire',
    details: {
      purpose: "Create assets that work while you sleep. From employee to owner.",
      protocol: ["Delegate everything mechanical and repetitive.", "Work ON the business, not IN the business.", "1 high-impact strategic decision per day."],
      rescue: ["If you are blocked: divide the goal into micro-tasks of 25 minutes.", "Consult your Command List."]
    }
  },
  {
    id: 'h10',
    icon: '👑',
    name: 'GOAT Status',
    cat: 'empire',
    details: {
      purpose: "Operate at the standard of the 1%. Excellence is a habit, not an event.",
      protocol: ["Zero complaints, zero excuses, zero victimhood.", "Do what you say you are going to do.", "Your environment and appearance reflect your level."],
      rescue: ["If you fell: Memento Mori. Remember that time is finite.", "Return to protocol. No negotiation."]
    }
  }
];

const categoriesMap_es = {
  mind: { label: "Mente & Espíritu", icon: "🧠", color: "var(--violet-elite)" },
  body: { label: "Cuerpo & Fisiología", icon: "⚡", color: "#10B981" },
  empire: { label: "Imperio & Legado", icon: "🔥", color: "var(--gold-mid)" },
  custom: { label: "Mis Custom Disciplinas", icon: "🛡️", color: "var(--white-soft)" }
};

const categoriesMap_en = {
  mind: { label: "Mind & Spirit", icon: "🧠", color: "var(--violet-elite)" },
  body: { label: "Body & Physiology", icon: "⚡", color: "#10B981" },
  empire: { label: "Empire & Legacy", icon: "🔥", color: "var(--gold-mid)" },
  custom: { label: "My Custom Disciplines", icon: "🛡️", color: "var(--white-soft)" }
};

const getLang = () => (typeof localStorage !== 'undefined' ? localStorage.getItem('rtg_lang') || 'es' : 'es');

export const habitCatalog = new Proxy([], {
  get(target, prop) {
    const lang = getLang();
    const source = lang.startsWith('en') ? habitCatalog_en : habitCatalog_es;
    if (prop === 'length') return source.length;
    if (prop === 'map') return source.map.bind(source);
    if (prop === 'filter') return source.filter.bind(source);
    if (prop === 'find') return source.find.bind(source);
    if (prop === 'forEach') return source.forEach.bind(source);
    return source[prop];
  }
});

export const categoriesMap = new Proxy({}, {
  get(target, prop) {
    const lang = getLang();
    const source = lang.startsWith('en') ? categoriesMap_en : categoriesMap_es;
    return source[prop];
  }
});

