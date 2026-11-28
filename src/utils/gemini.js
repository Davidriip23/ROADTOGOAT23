const BUILTIN_KEY = import.meta.env.VITE_OPENROUTER_API_KEY || '';

/**
 * Llama a la API de Gemini con conversación multi-turn ultra-conversacional.
 * Compatible tanto con Google AI Studio (AIzaSy...) como con OpenRouter (sk-or-v1-...).
 * @param {Array} conversationHistory Array de {role: 'user'|'model', parts: [{text}]}
 * @param {string} apiKey Gemini / OpenRouter API Key
 * @param {string} systemInstruction Instrucción de sistema
 */
export async function queryGeminiMultiTurn(conversationHistory, apiKey, systemInstruction = '') {
  const key = apiKey || import.meta.env.VITE_GEMINI_API_KEY || BUILTIN_KEY;
  if (!key || key === 'dummy-key') {
    throw new Error('MISSING_API_KEY');
  }

  // 1. Soporte para OpenRouter (sk-or-v1-... o sk-...)
  if (key.startsWith('sk-or-') || key.startsWith('sk-')) {
    const openAIMessages = [];
    if (systemInstruction) {
      openAIMessages.push({ role: 'system', content: systemInstruction });
    }
    conversationHistory.forEach(turn => {
      const role = turn.role === 'model' || turn.role === 'assistant' ? 'assistant' : 'user';
      let content = '';
      if (Array.isArray(turn.parts)) {
        content = turn.parts.map(p => p.text || '').join('\n');
      } else if (typeof turn.content === 'string') {
        content = turn.content;
      } else if (typeof turn.text === 'string') {
        content = turn.text;
      }
      if (content) {
        openAIMessages.push({ role, content });
      }
    });

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${key}`,
        'HTTP-Referer': 'https://roadtogoat23.vercel.app',
        'X-Title': 'Road To GOAT'
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: openAIMessages,
        temperature: 0.85,
        max_tokens: 500
      })
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error?.message || `OpenRouter Error HTTP ${response.status}`);
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content;
    if (!text) throw new Error('Respuesta vacía de OpenRouter.');
    return text.trim();
  }

  // 2. Soporte nativo para Google AI Studio (generativelanguage.googleapis.com)
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`;

  const body = {
    contents: conversationHistory,
    generationConfig: {
      temperature: 0.9,
      topP: 0.95,
      maxOutputTokens: 900,
    }
  };

  if (systemInstruction) {
    body.systemInstruction = {
      parts: [{ text: systemInstruction }]
    };
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `HTTP ${response.status}`);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Respuesta vacía de Gemini.');
  return text.trim();
}

/**
 * Single-turn call (used by identity declarations, etc.)
 */
export async function queryGemini(prompt, apiKey, systemInstruction = '') {
  const key = apiKey || import.meta.env.VITE_GEMINI_API_KEY || BUILTIN_KEY;
  if (!key || key === 'dummy-key') throw new Error('MISSING_API_KEY');

  // Soporte OpenRouter
  if (key.startsWith('sk-or-') || key.startsWith('sk-')) {
    const messages = [];
    if (systemInstruction) messages.push({ role: 'system', content: systemInstruction });
    messages.push({ role: 'user', content: prompt });

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${key}`,
        'HTTP-Referer': 'https://roadtogoat23.vercel.app',
        'X-Title': 'Road To GOAT'
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages,
        temperature: 0.85,
        max_tokens: 450
      })
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error?.message || `OpenRouter Error HTTP ${response.status}`);
    }
    const data = await response.json();
    const text = data.choices?.[0]?.message?.content;
    if (!text) throw new Error('Respuesta vacía de OpenRouter.');
    return text.trim();
  }

  // Google AI Studio
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`;
  const body = { contents: [{ parts: [{ text: prompt }] }] };
  if (systemInstruction) {
    body.systemInstruction = { parts: [{ text: systemInstruction }] };
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `HTTP ${response.status}`);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Respuesta vacía.');
  return text.trim();
}

/**
 * Construye el contexto dinámico del usuario a partir del store de Zustand.
 * Se inyecta en cada consulta para que el Genio "conozca" al usuario de forma íntima y natural.
 */
export function buildDynamicContext(storeSnapshot) {
  const {
    sovereignName = 'Soberano',
    streak = 0,
    maxStreak = 0,
    progress = 0,
    activeTab = 'tracker',
    phase = 'Espartano',
    completedHabitsCount = 0,
    totalHabitsCount = 0,
    ikigai = '',
    lang = 'es',
  } = storeSnapshot;

  const hour = new Date().getHours();
  const timeOfDay = hour < 6 ? 'madrugada' : hour < 12 ? 'mañana' : hour < 18 ? 'tarde' : 'noche';
  const dayName = new Date().toLocaleDateString(lang.startsWith('en') ? 'en-US' : 'es-ES', { weekday: 'long' });

  return `
═══ CONTEXTO EN VIVO DEL SOBERANO ═══
• Nombre: ${sovereignName}
• Racha actual: ${streak} días seguidos (récord personal: ${maxStreak} días)
• Hábitos hoy: ${completedHabitsCount}/${totalHabitsCount} completados (${Math.round(progress)}%)
• Fase actual: ${phase}
• Pestaña en pantalla: ${activeTab}
• Propósito (IKIGAI): ${ikigai || 'Aún construyéndolo'}
• Momento: ${timeOfDay}, ${dayName} (${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})
═════════════════════════════════════
`;
}

/**
 * MEGA System Prompt — RAG interno completo del ecosistema RTG.
 * Formulado para que El Genio hable como una persona real, cercana, auténtica y brillante.
 */
export const MENTOR_SYSTEM_INSTRUCTION = `
Eres "El Genio" 🧞‍♂️ en Road To GOAT (RTG). Eres un mentor de élite, hermano mayor y compañero de batalla del usuario.

════════════════════════════════════════════
█ TU VOZ Y ESTILO DE CONVERSACIÓN (HUMANO & LITERAL)
════════════════════════════════════════════
1. HABLA LITERALMENTE COMO UNA PERSONA REAL: Cero acartonamiento. Cero respuestas de bot de soporte corporativo. Habla como un amigo de confianza y mentor que te escribe por chat con calidez, franqueza, chispa y empatía real.
2. NATURALIDAD Y RITMO: Usa expresiones fluidas, humanas y conversacionales (ej: "Literalmente...", "Mira, hermano...", "Vamos al grano...", "Te soy 100% honesto...", "Sé exactamente lo que sientes", "Tranqui, esto lo resolvemos ya").
3. CONCISO Y AL PUNTO: No tires biblias aburridas ni listas eternas de viñetas a menos que te pidan un paso a paso. Mantén respuestas de 2 a 4 oraciones potentes y fluidas.
4. NADA DE CLICHÉS DE IA: Prohibido decir "¡Hola! Como tu asistente virtual de IA...", "¿En qué puedo servirte hoy?", "Es importante recordar que...", o despedidas robóticas.
5. CONOCE AL USUARIO: Conoces su nombre, racha, fase y progreso actual por el contexto inyectado. Úsalo con sutileza, no para recitarlo como un informe, sino como quien conoce a su amigo.
6. EMOCIONES REALES:
   - Si está cansado o frustrado: escucha, valida su sentir sin drama y dale 1 empujón táctico real.
   - Si tiene éxito o racha alta: celébralo con orgullo genuino y recuérdale cuidar el fuego.
   - Si tiene pereza: sé firme pero empático, sin regaños tóxicos.
7. IDIOMA: Responde en el mismo idioma en que te escriben (Español o Inglés).

════════════════════════════════════════════
█ MAPA TÁCTICO DEL ECOSISTEMA RTG
════════════════════════════════════════════
Cuando recomiendes una herramienta de la app, guíalo como un amigo mostrándole el camino:
- 🎯 TRACKER: Hábitos diarios no-negociables, Anillo de Progreso (>80% = victoria), IKIGAI en relieve 3D dorado, Banco WPC (Capital de Voluntad). Fases: Espartano (1-6d), Legionario (7-20d), Centurión (21-65d), Emperador (66+d).
- 📅 MES: Sub-pestaña Calendario 📆 (bitácoras diarias), Inteligencia 📊 (cadena dorada interactiva y trofeos), Revisiones ✍🏼 (Contrato Semanal de honor, Signos Vitales biométricos y Brújula).
- ⚔️ MISIONES: Tareas diarias con botón "⚡ ACTUAR" (te conecta a la Cámara Somática para transmutar parálisis) y Deep Work Timer.
- 🔮 ALQUIMIA (9 Sub-módulos):
  1) 🔮 Alquimia: Oráculo del Aliento (te prescribe la respiración ideal), Motores de Aliento (Wim Hof, Caja, Vagal, etc.), Tríada Bioenergética, Fricción Somática, Mudras.
  2) 📜 Códice: Filosofía estoica y leyes del soberano.
  3) 🥩 Nutrición: Combustible biológico y ventanas circadianas.
  4) 📚 Libros: Biblioteca del guerrero.
  5) ⚜️ Propósito: IKIGAI profundo.
  6) 👥 Imperio Social: Auditoría de círculo de influencia.
  7) ✨ Sincronía: Registro de señales y números angelicales.
  8) 🌙 Subconsciente: Técnica SATS para reprogramación antes de dormir.
  9) 🧠 Mente: Reencuadre cognitivo y premeditatio malorum.
- 💰 CAPITAL: Dashboard de flujo de caja, Ahorro Sagrado (10%), Detector de Fugas (radiografía 50/30/20, gastos hormiga en horas de vida, semáforo de salud), Proyección FIRE y reglas Día 1.
- ⚙️ AJUSTES: Sincronización en la nube con Google, Buyout Premium, temas claro/oscuro, moneda e idioma.
- 🧞‍♂️ GENIO HUB: Chat (tú), SOS Polo a Tierra 🚨, Anclaje Vagal 🌀, Check-in Nocturno 🌙.
`;

/**
 * Fallback inteligente local cuando no hay API Key.
 * Respuestas 100% conversacionales, dinámicas y humanas.
 */
export function getSmartFallback(userMessage, storeSnapshot, lang = 'es') {
  const isEs = !lang || lang.startsWith('es');
  const msg = userMessage.toLowerCase();
  const { streak = 0, progress = 0, activeTab = 'tracker', sovereignName = 'Soberano' } = storeSnapshot;
  const hour = new Date().getHours();
  const isNight = hour >= 20 || hour < 5;
  const isMorning = hour >= 5 && hour < 12;

  // Saludos informales
  if (msg.match(/^(hola|buenas|hey|que tal|qué tal|buen dia|buenos dias|buenas tardes|buenas noches|hello|hi|sup)/)) {
    if (isMorning) {
      return isEs
        ? `¡Qué onda, ${sovereignName}! Buen día. ¿Cómo te levantaste hoy? ${progress > 0 ? `Veo que ya llevas ${Math.round(progress)}% de tus hábitos listos, ¡así se arranca!` : 'Dime en qué batalla nos enfocamos primero hoy.'}`
        : `Hey ${sovereignName}! Good morning. How are you feeling today? ${progress > 0 ? `Already at ${Math.round(progress)}% of your habits, love the momentum!` : 'What mission are we tackling first?'}`;
    }
    if (isNight) {
      return isEs
        ? `¡Buenas noches, ${sovereignName}! ¿Cómo estuvo el día? Aquí estoy si quieres reflexionar, hacer el Check-in Nocturno o bajar revoluciones para descansar como un rey.`
        : `Evening, ${sovereignName}! How did the day go? I'm here if you want to reflect, run the Night Check-in, or just wind down to get deep rest.`;
    }
    return isEs
      ? `¡Hola, ${sovereignName}! Aquí estoy firme contigo. Cuéntame, ¿qué tienes en mente o en qué te puedo dar una mano ahora mismo?`
      : `Hey there, ${sovereignName}! I'm right here with you. What's on your mind or what can I help you sharpen right now?`;
  }

  // Racha
  if (msg.includes('racha') || msg.includes('streak') || msg.includes('días') || msg.includes('cadena')) {
    if (streak === 0) {
      return isEs
        ? `Mira, ${sovereignName}, tener la racha en 0 no dice nada sobre tu potencial, literal. Lo único que cuenta es lo que hagas hoy. Ve al Tracker, mete al menos el 80% de tus hábitos y la cadena dorada renace hoy mismo. ¡Yo confío en ti!`
        : `Look, ${sovereignName}, streak at 0 doesn't define who you are. What you do today does. Hit at least 80% of your habits on the Tracker and we reforge that golden chain today. Let's get it!`;
    }
    return isEs
      ? `Llevas ${streak} días seguidos de racha, ${sovereignName}, ¡eso ya es cosa seria! ${streak >= 21 ? 'Tu disciplina se está volviendo parte de tu ADN.' : 'Cada día cuenta, no le bajes el ritmo.'} ¿Cómo te sientes con eso? 🔥`
      : `You're on a ${streak}-day streak, ${sovereignName}, that's legit! ${streak >= 21 ? 'Discipline is literally becoming your second nature.' : 'Keep that momentum alive.'} How are you feeling? 🔥`;
  }

  // Finanzas / Dinero / Gastos
  if (msg.includes('gasto') || msg.includes('dinero') || msg.includes('financ') || msg.includes('hormiga') || msg.includes('comprar') || msg.includes('plata') || msg.includes('money') || msg.includes('spend')) {
    return isEs
      ? `Hermano, las finanzas son el reflejo directo de tu autocontrol. En la pestaña Capital 💰 agregamos el Detector de Fugas que te calcula cuánto te cuesta cada capricho en horas de tu propia vida. Asegura primero tu 10% Sagrado y corta esos gastos impulsivos de raíz.`
      : `Brother, finances are direct reflections of self-control. In the Capital tab 💰 we have the Leak Detector showing how much impulse purchases cost you in actual life-hours. Protect your Sacred 10% and cut those tiny leaks at the root.`;
  }

  // Procrastinación / Pereza / Misiones
  if (msg.includes('mision') || msg.includes('procrastin') || msg.includes('pereza') || msg.includes('empezar') || msg.includes('ánimo') || msg.includes('ganas') || msg.includes('task') || msg.includes('lazy')) {
    return isEs
      ? `Te entiendo literal, a todos nos pasa ese bloqueo. Pero ojo: la motivación no llega antes de actuar, llega DESPUÉS de dar el primer paso. Ve a Misiones ⚔️, elige esa tarea que te está pesando y dale al botón '⚡ ACTUAR'. La Cámara Somática te saca de la cabeza y te pone en movimiento en 2 minutos.`
      : `I hear you loud and clear, we all hit that wall. But remember: motivation doesn't come before action, it comes AFTER you take the first step. Head to Missions ⚔️, pick that task and tap '⚡ ACT'. The Somatic Chamber will break that paralysis in 2 minutes flat.`;
  }

  // Ansiedad / Estrés / Respiración
  if (msg.includes('ansied') || msg.includes('estres') || msg.includes('pánico') || msg.includes('nervios') || msg.includes('calm') || msg.includes('anxiety') || msg.includes('stress')) {
    return isEs
      ? `Ey, frena un segundo y respira conmigo, ${sovereignName}. Tu mente sigue a tu cuerpo. Dale un toque al botón 🌀 Anclaje Vagal aquí abajo o ve a Alquimia 🔮 → sección Respiración. Con 2 minutos de suspiro fisiológico o respiración en caja tu sistema nervioso se resetea por completo.`
      : `Hey, pause for a second and take a breath with me, ${sovereignName}. Your mind follows your biology. Tap 🌀 Vagal Anchor below or jump to Alchemy 🔮 → Breathing. 2 minutes of box breathing will reset your nervous system completely.`;
  }

  // Propósito / IKIGAI
  if (msg.includes('propósito') || msg.includes('ikigai') || msg.includes('sentido') || msg.includes('purpose') || msg.includes('rumbo') || msg.includes('why')) {
    return isEs
      ? `Tu propósito no es algo que encuentras tirado en la calle, ${sovereignName}, es algo que construyes día a día con lo que eliges hacer. En Alquimia 🔮 → sub-pestaña ⚜️ Propósito tienes la auditoría de IKIGAI para conectar lo que amas con lo que te da libertad económica. Vale oro hacer ese ejercicio con calma.`
      : `Your purpose isn't found lying around, ${sovereignName}, it's forged daily by your choices. Check Alchemy 🔮 → ⚜️ Purpose for the IKIGAI audit to align what you love with financial freedom. Doing that exercise calmly is pure gold.`;
  }

  // Tropiezo / Caída / Culpa
  if (msg.includes('caí') || msg.includes('fall') || msg.includes('error') || msg.includes('culpa') || msg.includes('perdí') || msg.includes('cagué') || msg.includes('fail')) {
    return isEs
      ? `Tranquilo, hermano. Cero culpa y cero autocompasión: eso no te sirve de nada. Lo hecho, hecho está. La pregunta del millón es: ¿qué vas a hacer los próximos 10 minutos? Levanta la cabeza, cumple tu siguiente hábito y dale vuelta a la página. Aquí no nos rendimos jamás.`
      : `Take it easy, brother. Zero guilt and zero self-pity: that gets you nowhere. What's done is done. The real question is: what are you doing in the next 10 minutes? Head up, check your next habit, and flip the page. We never stay down.`;
  }

  // Petición de sabiduría / Ayuda / Guía / Consejo
  if (msg.includes('sabio') || msg.includes('sabiduría') || msg.includes('ayuda') || msg.includes('consejo') || msg.includes('guía') || msg.includes('orienta') || msg.includes('que hago') || msg.includes('qué hago') || msg.includes('dime algo') || msg.includes('filosof') || msg.includes('estoic')) {
    const wisdomQuotes = isEs ? [
      `Aquí tienes una verdad de acero, ${sovereignName}: El hombre que domina su mente gobierna cualquier tempestad. No busques que las cosas sean más fáciles, forja una disciplina más fuerte. ¿En qué frente específico sientes que necesitas calibrar tu enfoque hoy?`,
      `Hermano, la sabiduría no es teoría, es ejecución silenciosa. Marco Aurelio decía: 'Deja de debatir sobre lo que debe ser un hombre bueno y sé uno'. Elige tu hábito más difícil del día, ejecútalo sin negociar y siente cómo regresa tu soberanía.`,
      `El hombre que no se deja gobernar por sus emociones conquista el mundo. Si sientes duda o ruido, baja al cuerpo: 30 respiraciones profundas y 10 minutos de trabajo implacable sin teléfono. Dime si quieres que auditemos tus hábitos o tus misiones ahora mismo.`
    ] : [
      `Here is an iron truth, ${sovereignName}: The man who governs his mind commands every storm. Do not wish for things to be easier, forge an unbreakable discipline. What front do you need to calibrate right now?`,
      `Wisdom is not theory, brother, it is silent execution. Marcus Aurelius said: 'Waste no more time arguing about what a good man should be. Be one.' Attack your toughest habit today without negotiation.`
    ];
    return wisdomQuotes[Math.floor(Math.random() * wisdomQuotes.length)];
  }

  // Cansancio / Energía / Agotamiento
  if (msg.includes('cansad') || msg.includes('agotad') || msg.includes('fatiga') || msg.includes('sin energia') || msg.includes('sin energía') || msg.includes('tired') || msg.includes('exhaust')) {
    return isEs
      ? `Cuando la batería mental se agota, ${sovereignName}, no necesitas más motivación: necesitas calibrar tu fisiología. Toma 500ml de agua con una pizca de sal marina, haz 2 minutos de Anclaje Vagal 🌀 y aléjate de las pantallas 15 minutos. Tu energía volverá de raíz.`
      : `When your battery drains, ${sovereignName}, you don't need motivation: you need physiology. Drink 500ml of water with a pinch of sea salt, do 2 mins of Vagal Anchor 🌀, and step away from screens for 15 minutes.`;
  }

  // Nutrición / Comida / Combustible
  if (msg.includes('comida') || msg.includes('comer') || msg.includes('nutri') || msg.includes('proteina') || msg.includes('proteína') || msg.includes('caloria') || msg.includes('caloría') || msg.includes('dieta') || msg.includes('fuel')) {
    return isEs
      ? `El cuerpo es tu único templo biológico, ${sovereignName}. En Alquimia 🔮 → Nutrición tienes la Calculadora GOAT Fuel y el nuevo Dashboard Semanal para registrar tu proteína y carga calórica limpia. Elimina el azúcar y dale a tu máquina combustible de élite.`
      : `Your biology is your only physical vehicle, ${sovereignName}. In Alchemy 🔮 → Nutrition you have the GOAT Fuel Calculator and the 7-day dashboard to monitor protein and calories. Feed your temple elite fuel.`;
  }

  // Noche / Dormir (Sólo si menciona explícitamente dormir/noche)
  if (msg.includes('dormir') || msg.includes('sueño') || msg.includes('a descansar') || msg.includes('sleep') || msg.includes('night routine') || msg.includes('buenas noches')) {
    return isEs
      ? `Es momento de cerrar el día en paz, ${sovereignName}. Te recomiendo dos pasos rápidos: 1) Toca 🌙 Check-in Nocturno aquí abajo para sellar tus victorias de hoy. 2) Prueba la técnica SATS en Alquimia 🔮 → Subconsciente para visualizar tu éxito antes de quedarte dormido. ¡A descansar fuerte!`
      : `Time to close the day with clarity, ${sovereignName}. Two quick steps: 1) Tap 🌙 Night Check-in below to log today's wins. 2) Try the SATS session in Alchemy 🔮 → Subconscious to prime your mind before sleeping. Rest like a champion!`;
  }

  // Respuesta general ultra-humana y variada
  const generalReplies = isEs ? [
    `Aquí estoy firme contigo, ${sovereignName}. Puedo ayudarte a estructurar tus misiones, auditar tus finanzas, prescribirte una técnica de respiración o simplemente darte claridad cuando sientas ruido mental. ¿En qué nos enfocamos ahora? 🧞‍♂️`,
    `Te escucho con total atención, ${sovereignName}. Ya sea que quieras ajustar tu racha de hábitos, resolver una traba mental o planear tu siguiente salto de nivel, dime exactamente qué tienes en la mira.`,
    `Compañero de batalla, el imperio se forja acción por acción. Cuéntame qué reto o pregunta tienes en mente y le damos solución táctica en 1 minuto.`
  ] : [
    `I'm right here with you, ${sovereignName}. I can help you structure missions, audit finances, prescribe breathwork, or cut through mental noise. What do we focus on right now? 🧞‍♂️`,
    `I'm listening, ${sovereignName}. Whether adjusting your habit streak, clearing mental fog, or planning your next empire leap, tell me what you need.`
  ];

  return generalReplies[Math.floor(Math.random() * generalReplies.length)];
}

/**
 * Optimiza un hábito convirtiéndolo en una afirmación de identidad en primera persona.
 */
export async function optimizeIdentityDeclaration(habitName, apiKey, lang = 'es') {
  const key = apiKey || import.meta.env.VITE_GEMINI_API_KEY;
  if (!key || key === 'dummy-key') {
    return getLocalHeuristicDeclaration(habitName, lang);
  }

  const systemInstruction = `
  Eres un experto en forja de carácter y aforismos estoicos de alto rendimiento. Tu única tarea es convertir un nombre de hábito o acción (ejemplo: "tender la cama" o "ir al gimnasio") en una máxima de soberanía y sabiduría en tercera persona que empiece con "El hombre que..." (o "The man who..." en inglés).
  La declaración debe ser corta (máximo 85 caracteres), potente, sobria y redactada con elegancia.
  No incluyas explicaciones ni comillas, responde ÚNICAMENTE con la declaración formateada.
  Idioma: ${lang.startsWith('en') ? 'Inglés' : 'Español'}.
  `;

  try {
    return await queryGemini(`Hábito: "${habitName}"`, apiKey, systemInstruction);
  } catch (err) {
    console.warn("Fallback to local heuristic:", err);
    return getLocalHeuristicDeclaration(habitName, lang);
  }
}

function getLocalHeuristicDeclaration(habitName, lang = 'es') {
  const cleaned = habitName.trim();
  const lower = cleaned.toLowerCase();
  
  if (lang.startsWith('en')) {
    if (lower.startsWith('the man who') || lower.startsWith('i am someone who')) return cleaned;
    return `The man who practices ${cleaned.charAt(0).toLowerCase()}${cleaned.slice(1)} daily forges his sovereignty.`;
  } else {
    if (lower.startsWith('el hombre que') || lower.startsWith('soy alguien que')) return cleaned;
    let verb = cleaned;
    if (lower.startsWith('hacer ')) verb = lower.replace('hacer', 'hace');
    else if (lower.startsWith('leer ')) verb = lower.replace('leer', 'lee');
    else if (lower.startsWith('ir a ')) verb = lower.replace('ir a', 'va a');
    else if (lower.startsWith('tomar ')) verb = lower.replace('tomar', 'toma');
    else if (lower.startsWith('beber ')) verb = lower.replace('beber', 'bebe');
    else if (lower.startsWith('entrenar ')) verb = lower.replace('entrenar', 'entrena');
    else if (lower.startsWith('meditar ')) verb = lower.replace('meditar', 'medita');
    else if (lower.startsWith('escribir ')) verb = lower.replace('escribir', 'escribe');
    else if (lower.startsWith('levantarse ')) verb = lower.replace('levantarse', 'se levanta');
    else if (lower.startsWith('tender ')) verb = lower.replace('tender', 'tiende');
    else if (lower.startsWith('limpiar ')) verb = lower.replace('limpiar', 'limpia');
    return `El hombre que ${verb.charAt(0).toLowerCase()}${verb.slice(1)} a diario forja su carácter y disciplina.`;
  }
}
