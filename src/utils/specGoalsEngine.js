// src/utils/specGoalsEngine.js — Motor puro para Metas SPEC (Select · Project · Expect · Collect)
import { getMondayDateStr, addDaysDateStr } from './abiTrackerEngine.js';

export function countWords(str = '') {
  return String(str).trim().split(/\s+/).filter(Boolean).length;
}

/**
 * Validación de creación de meta (Select):
 * Si título o resultadoMedible tienen menos de 3 palabras, emite aviso anti-vaguedad con ejemplo claro.
 */
export function validateSpecGoalInput({ titulo = '', resultadoMedible = '', metaSemanalCollect = 1 }, lang = 'es') {
  const titleWords = countWords(titulo);
  const outcomeWords = countWords(resultadoMedible);
  const weeklyTarget = Math.max(1, Math.floor(Number(metaSemanalCollect) || 1));
  const warnings = [];
  const errors = [];

  if (!titulo.trim()) {
    errors.push(lang.startsWith('en') ? 'Title is required.' : 'El título es obligatorio.');
  }
  if (!resultadoMedible.trim()) {
    errors.push(lang.startsWith('en') ? 'Measurable outcome is required.' : 'El resultado medible es obligatorio.');
  }

  if (titleWords > 0 && titleWords < 3) {
    warnings.push(
      lang.startsWith('en')
        ? 'Your title looks vague (< 3 words). Bad: "Get lucky". Good: "Win a slogan contest with a travel prize".'
        : 'El título parece muy vago (menos de 3 palabras). Mal: "tener suerte". Bien: "ganar un concurso de eslóganes con premio de viaje".'
    );
  }
  if (outcomeWords > 0 && outcomeWords < 3) {
    warnings.push(
      lang.startsWith('en')
        ? 'Your measurable outcome is too brief (< 3 words). Specify how you will objectively know you achieved it.'
        : 'El resultado medible es muy vago (menos de 3 palabras). Ejemplo bien definido: "recibir el correo de confirmación o firmar 3 clientes".'
    );
  }

  return {
    valid: errors.length === 0,
    isVague: warnings.length > 0,
    warnings,
    errors,
    normalizedMetaSemanal: weeklyTarget
  };
}

/** Crea la entidad Goal + sus dos hábitos enlazados (Project diario y Collect semanal) */
export function buildSpecGoalBundle({
  id,
  titulo,
  resultadoMedible,
  fechaLimite = '',
  afirmacion = '',
  metaSemanalCollect = 3,
  nowIso = new Date().toISOString()
}) {
  const goalId = id || `spec_goal_${Date.now()}`;
  const cleanTarget = Math.max(1, Math.floor(Number(metaSemanalCollect) || 1));

  const goal = {
    id: goalId,
    titulo: titulo.trim(),
    resultadoMedible: resultadoMedible.trim(),
    fechaLimite: fechaLimite || '',
    estado: 'activa', // "activa" | "lograda" | "no_lograda" | "archivada"
    afirmacion: afirmacion.trim(),
    metaSemanalCollect: cleanTarget,
    creadoEn: nowIso,
    notaCierre: '',
    cerradoEn: null
  };

  const habits = [
    {
      id: `${goalId}_project`,
      goalId,
      tipo: 'project',
      frecuencia: 'diaria',
      meta: 3, // 2 a 5 min de enfoque visual
      archivado: false
    },
    {
      id: `${goalId}_collect`,
      goalId,
      tipo: 'collect',
      frecuencia: 'semanal',
      meta: cleanTarget,
      archivado: false
    }
  ];

  return { goal, habits };
}

/** Upsert de check-in diario de Expect (1 a 5): un solo registro por día y meta, sin juicios de valor */
export function upsertExpectCheckin(checkins = [], { goalId, fecha, certeza }) {
  const cleanCert = Math.min(5, Math.max(1, Math.round(Number(certeza) || 3)));
  const idx = checkins.findIndex(c => c.goalId === goalId && c.fecha === fecha);
  if (idx >= 0) {
    const next = [...checkins];
    next[idx] = { ...next[idx], certeza: cleanCert };
    return next;
  }
  return [...checkins, { id: `exp_${goalId}_${fecha}`, goalId, fecha, certeza: cleanCert }];
}

/** Progreso semanal de Collect (semana empieza lunes) */
export function getWeeklyCollectProgress(goal, habits = [], logs = [], referenceDateStr) {
  const collectHabit = habits.find(h => h.goalId === goal.id && h.tipo === 'collect');
  const monday = getMondayDateStr(referenceDateStr);
  const sunday = addDaysDateStr(monday, 6);
  const target = Math.max(1, Number(goal.metaSemanalCollect) || 1);

  if (!collectHabit) {
    return { actionsThisWeek: 0, target, ratio: 0, pct: 0, weekStart: monday, weekEnd: sunday };
  }

  const actionsThisWeek = logs
    .filter(l => l.habitId === collectHabit.id && l.fecha >= monday && l.fecha <= sunday)
    .reduce((sum, l) => sum + (Number(l.cantidad) || 0), 0);

  const ratio = actionsThisWeek / target;
  return {
    actionsThisWeek,
    target,
    ratio,
    pct: Math.min(100, Math.round(ratio * 100)),
    weekStart: monday,
    weekEnd: sunday
  };
}

/** Racha de días consecutivos con Project cumplido */
export function getProjectDailyStreak(projectHabitId, logs = [], todayDateStr) {
  if (!projectHabitId) return 0;
  const datesWithProject = new Set(
    logs.filter(l => l.habitId === projectHabitId && (Number(l.cantidad) || 0) > 0).map(l => l.fecha)
  );

  let streak = 0;
  for (let i = 0; i < 365; i++) {
    const dStr = addDaysDateStr(todayDateStr, -i);
    if (datesWithProject.has(dStr)) {
      streak++;
    } else if (i === 0) {
      continue;
    } else {
      break;
    }
  }
  return streak;
}

/** Racha de semanas consecutivas cumpliendo la meta semanal de Collect */
export function getCollectWeeklyStreak(goal, collectHabitId, logs = [], todayDateStr) {
  if (!collectHabitId) return 0;
  const target = Math.max(1, Number(goal.metaSemanalCollect) || 1);
  const currentMonday = getMondayDateStr(todayDateStr);

  const sumWeek = (mondayStr) => {
    const sundayStr = addDaysDateStr(mondayStr, 6);
    return logs
      .filter(l => l.habitId === collectHabitId && l.fecha >= mondayStr && l.fecha <= sundayStr)
      .reduce((s, l) => s + (Number(l.cantidad) || 0), 0);
  };

  let streak = 0;
  for (let w = 0; w < 104; w++) {
    const wkMonday = addDaysDateStr(currentMonday, -7 * w);
    const total = sumWeek(wkMonday);
    if (total >= target) {
      streak++;
    } else if (w === 0) {
      // Semana actual aún en progreso
      continue;
    } else {
      break;
    }
  }
  return streak;
}

/** Métricas completas de una Meta SPEC para pantalla de Resumen y Cierre */
export function computeSpecGoalMetrics({
  goal,
  habits = [],
  logs = [],
  checkins = [],
  todayDateStr,
  weeksCount = 6
}) {
  const projectHabit = habits.find(h => h.goalId === goal.id && h.tipo === 'project');
  const collectHabit = habits.find(h => h.goalId === goal.id && h.tipo === 'collect');

  // 1. % de días con Project cumplido en los últimos 30 días
  const start30 = addDaysDateStr(todayDateStr, -29);
  const projectDates30 = new Set(
    projectHabit
      ? logs
          .filter(l => l.habitId === projectHabit.id && l.fecha >= start30 && l.fecha <= todayDateStr && (Number(l.cantidad) || 0) > 0)
          .map(l => l.fecha)
      : []
  );
  const projectPctLast30 = Math.round((projectDates30.size / 30) * 100);

  // Días totales históricos de Project
  const allProjectDates = new Set(
    projectHabit
      ? logs.filter(l => l.habitId === projectHabit.id && (Number(l.cantidad) || 0) > 0).map(l => l.fecha)
      : []
  );

  // Minutos totales de Project
  const totalProjectMinutes = projectHabit
    ? logs.filter(l => l.habitId === projectHabit.id).reduce((s, l) => s + (Number(l.cantidad) || 0), 0)
    : 0;

  // 2. Serie semanal de Collect (últimas N semanas, lunes a domingo)
  const currentMonday = getMondayDateStr(todayDateStr);
  const weeklySeries = [];
  for (let w = weeksCount - 1; w >= 0; w--) {
    const wkStart = addDaysDateStr(currentMonday, -7 * w);
    const wkEnd = addDaysDateStr(wkStart, 6);
    const count = collectHabit
      ? logs
          .filter(l => l.habitId === collectHabit.id && l.fecha >= wkStart && l.fecha <= wkEnd)
          .reduce((s, l) => s + (Number(l.cantidad) || 0), 0)
      : 0;
    weeklySeries.push({
      weekStart: wkStart,
      label: wkStart.slice(5),
      actions: count,
      target: goal.metaSemanalCollect
    });
  }

  const totalCollectActions = collectHabit
    ? logs.filter(l => l.habitId === collectHabit.id).reduce((s, l) => s + (Number(l.cantidad) || 0), 0)
    : 0;

  // 3. Tendencia de certeza (Expect) ordenada cronológicamente, sin juicio de valor
  const goalCheckins = checkins
    .filter(c => c.goalId === goal.id)
    .sort((a, b) => a.fecha.localeCompare(b.fecha));

  const avgCertainty = goalCheckins.length > 0
    ? Number((goalCheckins.reduce((s, c) => s + Number(c.certeza || 0), 0) / goalCheckins.length).toFixed(2))
    : null;

  const todayProjectDone = projectHabit
    ? logs.some(l => l.habitId === projectHabit.id && l.fecha === todayDateStr && (Number(l.cantidad) || 0) > 0)
    : false;
  const todayExpect = goalCheckins.find(c => c.fecha === todayDateStr)?.certeza || null;
  const currentWeekCollect = getWeeklyCollectProgress(goal, habits, logs, todayDateStr);

  return {
    projectPctLast30,
    projectDaysLast30: projectDates30.size,
    totalProjectDays: allProjectDates.size,
    totalProjectMinutes,
    totalCollectActions,
    weeklySeries,
    certaintySeries: goalCheckins.slice(-14),
    avgCertainty,
    projectStreak: getProjectDailyStreak(projectHabit?.id, logs, todayDateStr),
    collectWeeklyStreak: getCollectWeeklyStreak(goal, collectHabit?.id, logs, todayDateStr),
    todayProjectDone,
    todayExpect,
    currentWeekCollect
  };
}

/** Cierra o archiva una Meta SPEC y archiva automáticamente sus hábitos Project y Collect */
export function closeOrArchiveSpecGoal({ goals = [], habits = [], goalId, nuevoEstado, notaCierre = '', closedAtIso = new Date().toISOString() }) {
  const shouldArchiveHabits = nuevoEstado === 'archivada' || nuevoEstado === 'lograda' || nuevoEstado === 'no_lograda';
  const nextGoals = goals.map(g =>
    g.id === goalId
      ? { ...g, estado: nuevoEstado, notaCierre: notaCierre.trim(), cerradoEn: closedAtIso }
      : g
  );
  const nextHabits = habits.map(h =>
    h.goalId === goalId && shouldArchiveHabits
      ? { ...h, archivado: true }
      : h
  );
  return { goals: nextGoals, habits: nextHabits };
}
