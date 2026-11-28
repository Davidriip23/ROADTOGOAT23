// src/utils/abiTrackerEngine.js — Motor puro del Protocolo ABI (5/25, Ciclo Diario, Elefante Blanco, Mala Racha)

export const DEFAULT_ABI_SETTINGS = {
  max_active: 3,               // Rango: 1 a 5
  rest_days_per_week: 1,       // Rango: 0 a 2
  low_compliance_pct: 30,      // Rango: 10 a 50 %
  suggest_drop_weeks: 3,       // Rango: 2 a 6 semanas
  low_streak_days_trigger: 3,  // Rango: 2 a 7 días sin check-in
  low_streak_mode: false,
  anchor_habit_id: null,
  low_streak_started_at: null
};

export const ABI_MAX_ACTIVE_LIMIT_MESSAGE_ES = 'Para empezar este, suelta uno. Llegarás más lejos con pocos.';
export const ABI_MAX_ACTIVE_LIMIT_MESSAGE_EN = 'To start this one, let one go. You will go further with fewer.';

export const DEFAULT_MINIMUM_VERSIONS_ES = {
  h0_gratitud: 'Escribir o pensar en 1 sola cosa que agradezco hoy (30 seg)',
  h4: 'Respirar en silencio 2 minutos sin pantallas',
  p_journaling: 'Escribir 1 sola línea honesta en la bitácora',
  p_lectura: 'Abrir el libro y leer 1 página (2 min)',
  h0_5am: 'Levantarse sin posponer alarma y beber medio vaso de agua',
  h3: 'Alejar el teléfono de la vista durante 15 minutos',
  p_nophone: 'No tocar el móvil los primeros 10 minutos al despertar',
  h1: 'Beber 1 vaso completo de agua ahora mismo',
  h2: 'Hacer 3 suspiros fisiológicos conscientes (1 min)',
  p_coldshower: 'Lavarse la cara y nuca con agua fría durante 30 segundos',
  p_fuel: 'Elegir proteína limpia y agua en tu próxima comida',
  h9: 'Ponerte la ropa deportiva o hacer 10 sentadillas (2 min)',
  h5: 'Abrir la tarea clave y trabajar 5 minutos sin pestañas extra',
  h6: 'Revisar saldos o leer 1 párrafo financiero (2 min)',
  h8: 'Dar 1 micro-paso de 2 minutos en el activo principal',
  h10: 'Ordenar tu escritorio y cumplir 1 palabra dada hoy'
};

export const DEFAULT_MINIMUM_VERSIONS_EN = {
  h0_gratitud: 'Name 1 single thing you are grateful for today (30 sec)',
  h4: 'Sit in silence for 2 minutes with no screens',
  p_journaling: 'Write 1 honest sentence in your log',
  p_lectura: 'Open the book and read 1 page (2 min)',
  h0_5am: 'Stand up without snoozing and drink half a glass of water',
  h3: 'Put your phone in another room for 15 minutes',
  p_nophone: 'Avoid your phone for the first 10 minutes after waking',
  h1: 'Drink 1 full glass of water right now',
  h2: 'Do 3 conscious physiological sighs (1 min)',
  p_coldshower: 'Splash cold water on face and neck for 30 seconds',
  p_fuel: 'Pick clean protein and water on your next meal',
  h9: 'Put on workout shoes or do 10 squats (2 min)',
  h5: 'Open the main task and work 5 minutes distraction-free',
  h6: 'Check balances or read 1 finance paragraph (2 min)',
  h8: 'Take 1 two-minute micro-step on your main asset',
  h10: 'Clear your desk and honor 1 promise today'
};

export function clampAbiSettings(raw = {}) {
  const merged = { ...DEFAULT_ABI_SETTINGS, ...raw };
  return {
    ...merged,
    max_active: Math.min(5, Math.max(1, Number(merged.max_active) || 3)),
    rest_days_per_week: Math.min(2, Math.max(0, Number.isFinite(Number(merged.rest_days_per_week)) ? Number(merged.rest_days_per_week) : 1)),
    low_compliance_pct: Math.min(50, Math.max(10, Number(merged.low_compliance_pct) || 30)),
    suggest_drop_weeks: Math.min(6, Math.max(2, Number(merged.suggest_drop_weeks) || 3)),
    low_streak_days_trigger: Math.min(7, Math.max(2, Number(merged.low_streak_days_trigger) || 3)),
    low_streak_mode: Boolean(merged.low_streak_mode)
  };
}

export function getMinimumVersion(habit, abiMeta = {}, lang = 'es') {
  const customMin = abiMeta[habit?.id]?.minimum_version;
  if (customMin && customMin.trim()) return customMin.trim();
  const dict = lang.startsWith('en') ? DEFAULT_MINIMUM_VERSIONS_EN : DEFAULT_MINIMUM_VERSIONS_ES;
  if (dict[habit?.id]) return dict[habit.id];
  return lang.startsWith('en')
    ? `2-min minimum step of "${habit?.name || 'habit'}"`
    : `Versión de 2 min de "${habit?.name || 'hábito'}"`;
}

export function canActivateHabit(activeIds = [], settings = DEFAULT_ABI_SETTINGS, lang = 'es') {
  const clean = clampAbiSettings(settings);
  if (activeIds.length >= clean.max_active) {
    return {
      allowed: false,
      max: clean.max_active,
      message: lang.startsWith('en') ? ABI_MAX_ACTIVE_LIMIT_MESSAGE_EN : ABI_MAX_ACTIVE_LIMIT_MESSAGE_ES
    };
  }
  return { allowed: true, max: clean.max_active, message: '' };
}

/** Obtiene el lunes ISO YYYY-MM-DD de una fecha dada YYYY-MM-DD */
export function getMondayDateStr(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const day = dt.getUTCDay(); // 0 dom .. 6 sab
  const diff = day === 0 ? -6 : 1 - day;
  dt.setUTCDate(dt.getUTCDate() + diff);
  return dt.toISOString().slice(0, 10);
}

export function addDaysDateStr(dateStr, deltaDays) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return dt.toISOString().slice(0, 10);
}

/** Cuenta cuántos días `rest` ha usado un hábito (o globalmente en el día) en la semana actual */
export function countRestDaysInWeek(checkinsByDate = {}, habitId, referenceDateStr) {
  const monday = getMondayDateStr(referenceDateStr);
  let count = 0;
  for (let i = 0; i < 7; i++) {
    const dStr = addDaysDateStr(monday, i);
    const dayMap = checkinsByDate[dStr] || {};
    if (habitId) {
      if (dayMap[habitId] === 'rest') count++;
    } else if (Object.values(dayMap).some(v => v === 'rest')) {
      count++;
    }
  }
  return count;
}

/**
 * Calcula progreso del día respetando estados ABI:
 * - done = 100% del hábito
 * - minimum = 100% del hábito (cumple el paso mínimo para sostener identidad)
 * - rest = excluido del denominador (no penaliza ni rompe racha) si está dentro del cupo semanal
 * - skipped / sin marcar = 0%
 */
export function computeAbiDayProgress(visibleHabits = [], dayCheckins = {}, legacyBooleanStatus = {}) {
  if (!visibleHabits.length) return 0;
  let completed = 0;
  let countable = 0;

  for (const h of visibleHabits) {
    const st = dayCheckins[h.id] || (legacyBooleanStatus[h.id] ? 'done' : null);
    if (st === 'rest') {
      continue;
    }
    countable++;
    if (st === 'done' || st === 'minimum') {
      completed++;
    }
  }

  if (countable === 0) return 100; // Día de descanso legítimo completo
  return Math.round((completed / countable) * 100);
}

/**
 * Calcula la racha ABI sin romperla en días `rest` válidos (hasta rest_days_per_week por semana).
 */
export function computeAbiStreak({
  activeHabitIds = [],
  checkinsByDate = {},
  historyByDate = {},
  settings = DEFAULT_ABI_SETTINGS,
  todayDateStr
}) {
  const clean = clampAbiSettings(settings);
  let streak = 0;
  const restUsedByWeek = {};

  for (let i = 0; i < 365; i++) {
    const dStr = addDaysDateStr(todayDateStr, -i);
    const dayCheckins = checkinsByDate[dStr] || {};
    const hist = historyByDate[dStr];
    const monday = getMondayDateStr(dStr);
    restUsedByWeek[monday] = restUsedByWeek[monday] || 0;

    const statuses = activeHabitIds.map(id => dayCheckins[id]).filter(Boolean);
    const hasPositive = statuses.some(s => s === 'done' || s === 'minimum');
    const allRest = statuses.length > 0 && statuses.every(s => s === 'rest');

    if (hasPositive || (hist && hist.progress >= 80)) {
      streak++;
      continue;
    }

    if (allRest && restUsedByWeek[monday] < clean.rest_days_per_week) {
      restUsedByWeek[monday]++;
      // El día `rest` no rompe la racha (la preserva)
      continue;
    }

    if (i === 0) {
      // Hoy puede seguir en curso sin romper la racha acumulada de ayer
      continue;
    }
    break;
  }

  return streak;
}

/**
 * Evalúa disparadores automáticos de la Revisión del Elefante Blanco:
 * 1) Cumplimiento < low_compliance_pct (30%) durante suggest_drop_weeks (3) semanas seguidas
 * 2) 5 veces seguidas marcando `skipped`
 * 3) Calificado como `feels_heavy: true` ("me pesa")
 */
export function getWhiteElephantSuggestions({
  activeHabits = [],
  checkinsByDate = {},
  abiMeta = {},
  settings = DEFAULT_ABI_SETTINGS,
  todayDateStr
}) {
  const clean = clampAbiSettings(settings);
  const suggestions = [];

  for (const h of activeHabits) {
    const reasons = [];
    const meta = abiMeta[h.id] || {};

    if (meta.feels_heavy) {
      reasons.push('marked_heavy');
    }

    // Revisar últimos check-ins explícitos para detectar 5 `skipped` seguidos
    let consecutiveSkipped = 0;
    for (let d = 0; d < 30; d++) {
      const dStr = addDaysDateStr(todayDateStr, -d);
      const st = checkinsByDate[dStr]?.[h.id];
      if (!st) continue;
      if (st === 'skipped') {
        consecutiveSkipped++;
        if (consecutiveSkipped >= 5) break;
      } else {
        break;
      }
    }
    if (consecutiveSkipped >= 5) {
      reasons.push('five_consecutive_skips');
    }

    // Cumplimiento semanal en las últimas N semanas cerradas/en curso
    let lowWeeks = 0;
    const currentMonday = getMondayDateStr(todayDateStr);
    for (let w = 1; w <= clean.suggest_drop_weeks; w++) {
      const weekStart = addDaysDateStr(currentMonday, -7 * w);
      let doneCount = 0;
      let recordedAny = false;
      let effectiveDays = 7;

      for (let k = 0; k < 7; k++) {
        const dayStr = addDaysDateStr(weekStart, k);
        const st = checkinsByDate[dayStr]?.[h.id];
        if (st) recordedAny = true;
        if (st === 'rest') {
          effectiveDays = Math.max(1, effectiveDays - 1);
        } else if (st === 'done' || st === 'minimum') {
          doneCount++;
        }
      }

      if (recordedAny) {
        const pct = (doneCount / effectiveDays) * 100;
        if (pct < clean.low_compliance_pct) {
          lowWeeks++;
        }
      }
    }

    if (lowWeeks >= clean.suggest_drop_weeks) {
      reasons.push('low_weekly_compliance');
    }

    if (reasons.length > 0) {
      suggestions.push({
        habitId: h.id,
        habitName: h.name,
        reasons,
        recommendedDecision: reasons.includes('marked_heavy') ? 'pause' : 'reduce'
      });
    }
  }

  return suggestions;
}

/**
 * Evalúa sugerencia de entrada y salida del Modo Mala Racha ("Vístete para la fiesta")
 * - Entrada sugerida tras `low_streak_days_trigger` (3) días pasados seguidos sin ningún check-in positivo/rest
 * - Salida sugerida tras 7 días con check-in estando en Modo Mala Racha
 */
export function evaluateLowStreakMode({
  checkinsByDate = {},
  historyByDate = {},
  settings = DEFAULT_ABI_SETTINGS,
  todayDateStr
}) {
  const clean = clampAbiSettings(settings);

  if (!clean.low_streak_mode) {
    let missedDays = 0;
    let hadPriorActivity = false;

    // Verificar si el usuario ya tiene historial previo (para no disparar en día 1 de uso nuevo)
    const allDates = new Set([...Object.keys(checkinsByDate), ...Object.keys(historyByDate)]);
    for (const dt of allDates) {
      if (dt < addDaysDateStr(todayDateStr, -clean.low_streak_days_trigger)) {
        hadPriorActivity = true;
        break;
      }
    }
    if (!hadPriorActivity && allDates.size >= clean.low_streak_days_trigger) {
      hadPriorActivity = true;
    }

    if (hadPriorActivity) {
      for (let i = 1; i <= clean.low_streak_days_trigger; i++) {
        const dStr = addDaysDateStr(todayDateStr, -i);
        const dayMap = checkinsByDate[dStr] || {};
        const hasCheckin = Object.values(dayMap).some(st => st === 'done' || st === 'minimum' || st === 'rest');
        const hasLegacy = Boolean(historyByDate[dStr]?.progress > 0 || historyByDate[dStr]?.closed);
        if (!hasCheckin && !hasLegacy) {
          missedDays++;
        } else {
          break;
        }
      }
    }

    return {
      shouldSuggestEnter: missedDays >= clean.low_streak_days_trigger,
      shouldSuggestExit: false,
      recoveryDaysCount: 0
    };
  }

  // En modo mala racha: contar días con check-in desde low_streak_started_at (o últimos 14 días)
  const startRef = clean.low_streak_started_at || addDaysDateStr(todayDateStr, -14);
  let recoveryDaysCount = 0;
  for (let i = 0; i < 30; i++) {
    const dStr = addDaysDateStr(todayDateStr, -i);
    if (dStr < startRef) break;
    const dayMap = checkinsByDate[dStr] || {};
    const anchorOk = clean.anchor_habit_id
      ? (dayMap[clean.anchor_habit_id] === 'done' || dayMap[clean.anchor_habit_id] === 'minimum' || dayMap[clean.anchor_habit_id] === 'rest')
      : Object.values(dayMap).some(st => st === 'done' || st === 'minimum' || st === 'rest');
    if (anchorOk) recoveryDaysCount++;
  }

  return {
    shouldSuggestEnter: false,
    shouldSuggestExit: recoveryDaysCount >= 7,
    recoveryDaysCount
  };
}

/** Filtra los hábitos visibles en Hoy: solo activos (Lista B excluida), y si Modo Mala Racha está activo, solo el 1 hábito ancla */
export function getVisibleTodayHabits(activeHabits = [], abiMeta = {}, settings = DEFAULT_ABI_SETTINGS) {
  const clean = clampAbiSettings(settings);
  const onlyActive = activeHabits.filter(h => {
    const st = abiMeta[h.id]?.status || 'active';
    return st === 'active';
  });

  if (!clean.low_streak_mode) return onlyActive.slice(0, clean.max_active);
  if (!onlyActive.length) return [];

  const anchor = onlyActive.find(h => h.id === clean.anchor_habit_id) || onlyActive[0];
  return anchor ? [anchor] : [];
}
