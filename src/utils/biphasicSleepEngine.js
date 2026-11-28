// src/utils/biphasicSleepEngine.js — Motor puro del Protocolo de Sueño Bifásico (Segmentado)
import { addDaysDateStr } from './abiTrackerEngine.js';

export const BIPHASIC_PROTOCOL_JSON = {
  protocol: 'sueno-bifasico',
  version: 1,
  min_sleep_hours: 7,
  phases: [
    { id: 'baseline', days: 3, blocks: [] },
    {
      id: 'fase1',
      days: 14,
      blocks: [
        { type: 'sleep', start: '22:00', end: '02:00' },
        { type: 'awake', start: '02:00', end: '03:00' },
        { type: 'sleep', start: '03:00', end: '06:00' }
      ]
    },
    {
      id: 'fase2',
      step_minutes: 15,
      hold_days: [2, 3],
      from: '22:00',
      to: '21:00',
      advance_if: { avg_sleep_hours_gte: 7, energy_gte: 3 }
    },
    {
      id: 'fase3',
      blocks: [
        { type: 'sleep', start: '21:00', end: '01:00' },
        { type: 'awake', start: '01:00', end: '02:00' },
        { type: 'sleep', start: '02:00', end: '05:00' }
      ]
    }
  ],
  habits: [
    { id: 'bedtime', type: 'time' },
    { id: 'awake_hour_done', type: 'check', goal: true },
    { id: 'awake_activity', type: 'text' },
    { id: 'wake_time', type: 'time' },
    { id: 'total_sleep', type: 'number', unit: 'h', goal_gte: 7 },
    { id: 'energy', type: 'scale', min: 1, max: 5, goal_gte: 3 },
    { id: 'screens_off', type: 'check', goal: true },
    { id: 'dim_light', type: 'check', goal: true },
    { id: 'morning_light', type: 'check', goal: true },
    { id: 'no_caffeine_after_14', type: 'check', goal: true },
    { id: 'no_alcohol', type: 'check', goal: true },
    { id: 'same_schedule_weekend', type: 'check', goal: true }
  ],
  stop_rules: [
    { if: 'avg_sleep_hours_lt', value: 6.5, days: 3, action: 'pause' },
    { if: 'energy_lte', value: 2, days: 3, action: 'pause' },
    { if: 'no_improvement_weeks_gte', value: 3, action: 'revert_to_monophasic' }
  ]
};

export const PHASE2_STEPS = [
  { step: 0, sleep1Start: '22:00', awakeStart: '02:00', sleep2Start: '03:00', wakeEnd: '06:00' },
  { step: 1, sleep1Start: '21:45', awakeStart: '01:45', sleep2Start: '02:45', wakeEnd: '05:45' },
  { step: 2, sleep1Start: '21:30', awakeStart: '01:30', sleep2Start: '02:30', wakeEnd: '05:30' },
  { step: 3, sleep1Start: '21:15', awakeStart: '01:15', sleep2Start: '02:15', wakeEnd: '05:15' },
  { step: 4, sleep1Start: '21:00', awakeStart: '01:00', sleep2Start: '02:00', wakeEnd: '05:00' }
];

function shiftTimeStr(hhmm, deltaMinutes) {
  const [h, m] = hhmm.split(':').map(Number);
  const total = ((h * 60 + m + deltaMinutes) % 1440 + 1440) % 1440;
  const nh = String(Math.floor(total / 60)).padStart(2, '0');
  const nm = String(total % 60).padStart(2, '0');
  return `${nh}:${nm}`;
}

export function getBiphasicSchedule(phaseId = 'baseline', phase2Step = 0) {
  if (phaseId === 'baseline') {
    return {
      phaseId: 'baseline',
      labelEs: 'Fase 0 · Línea Base (Días 1-3)',
      labelEn: 'Phase 0 · Baseline (Days 1-3)',
      blocks: [],
      reminders: []
    };
  }

  let stepObj = PHASE2_STEPS[0];
  let shiftMin = 0;

  if (phaseId === 'fase2') {
    const safeStep = Math.min(4, Math.max(0, Number(phase2Step) || 0));
    stepObj = PHASE2_STEPS[safeStep];
    shiftMin = -15 * safeStep;
  } else if (phaseId === 'fase3') {
    stepObj = PHASE2_STEPS[4];
    shiftMin = -60;
  }

  const blocks = [
    { type: 'sleep1', labelEs: 'Primer sueño (4 h)', labelEn: 'First sleep (4 h)', start: stepObj.sleep1Start, end: stepObj.awakeStart },
    { type: 'awake', labelEs: 'Hora despierta (luz tenue, sin pantallas)', labelEn: 'Awake hour (dim warm light, no screens)', start: stepObj.awakeStart, end: stepObj.sleep2Start },
    { type: 'sleep2', labelEs: 'Segundo sueño (3 h)', labelEn: 'Second sleep (3 h)', start: stepObj.sleep2Start, end: stepObj.wakeEnd }
  ];

  const reminders = [
    { time: shiftTimeStr('13:30', shiftMin), textEs: 'Última cafeína del día', textEn: 'Last caffeine of the day' },
    { time: shiftTimeStr('20:30', shiftMin), textEs: 'Luces tenues y pantallas apagadas', textEn: 'Dim lights & screens off' },
    { time: stepObj.sleep1Start, textEs: 'A dormir (Bloque 1)', textEn: 'Bedtime (First sleep)' },
    { time: stepObj.awakeStart, textEs: 'Inicio hora despierta (alarma suave solo primeros días)', textEn: 'Awake hour start (gentle alarm first days only)' },
    { time: stepObj.sleep2Start, textEs: 'Volver a la cama (Bloque 2)', textEn: 'Return to bed (Second sleep)' },
    { time: stepObj.wakeEnd, textEs: 'Alarma final y luz natural brillante', textEn: 'Final wake-up & bright natural light' }
  ];

  const labels = {
    fase1: { es: 'Fase 1 · Adaptación 22:00–06:00 (Semanas 1-2)', en: 'Phase 1 · Adaptation 22:00–06:00 (Weeks 1-2)' },
    fase2: { es: `Fase 2 · Adelanto Paso ${stepObj.step}/4 (${stepObj.sleep1Start}–${stepObj.wakeEnd})`, en: `Phase 2 · Shift Step ${stepObj.step}/4 (${stepObj.sleep1Start}–${stepObj.wakeEnd})` },
    fase3: { es: 'Fase 3 · Mantenimiento Final 21:00–05:00', en: 'Phase 3 · Final Maintenance 21:00–05:00' }
  };

  return {
    phaseId,
    step: stepObj.step,
    labelEs: labels[phaseId]?.es || labels.fase1.es,
    labelEn: labels[phaseId]?.en || labels.fase1.en,
    blocks,
    reminders
  };
}

function bedtimeMinutesFromMidnight(hhmm) {
  if (!hhmm || !hhmm.includes(':')) return null;
  const [h, m] = hhmm.split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
  // Normalizar horas nocturnas (ej. 23:30 -> -30, 00:30 -> +30) alrededor de medianoche para medir variación real
  const raw = h * 60 + m;
  return raw >= 720 ? raw - 1440 : raw;
}

/**
 * Calcula revisión semanal + evalúa reglas de avance (Fase 2) y reglas de pausa inmediata (Sección 5 y 6).
 */
export function evaluateBiphasicStatus(logsByDate = {}, todayDateStr) {
  // Últimos 7 días para revisión semanal
  const last7 = [];
  for (let i = 0; i < 7; i++) {
    const dStr = addDaysDateStr(todayDateStr, -i);
    if (logsByDate[dStr]) last7.push({ date: dStr, ...logsByDate[dStr] });
  }

  // Últimos 3 días consecutivos para reglas de pausa inmediata
  const last3Consecutive = [0, 1, 2]
    .map(i => ({ date: addDaysDateStr(todayDateStr, -i), log: logsByDate[addDaysDateStr(todayDateStr, -i)] }))
    .filter(x => x.log && Number.isFinite(Number(x.log.total_sleep)));

  const sleepVals7 = last7.map(l => Number(l.total_sleep)).filter(n => Number.isFinite(n) && n > 0);
  const energyVals7 = last7.map(l => Number(l.energy)).filter(n => Number.isFinite(n) && n > 0);
  const bedMins7 = last7.map(l => bedtimeMinutesFromMidnight(l.bedtime)).filter(n => n !== null);

  const avgSleep7 = sleepVals7.length ? Number((sleepVals7.reduce((a, b) => a + b, 0) / sleepVals7.length).toFixed(2)) : 0;
  const avgEnergy7 = energyVals7.length ? Number((energyVals7.reduce((a, b) => a + b, 0) / energyVals7.length).toFixed(2)) : 0;
  const awakeDays7 = last7.filter(l => Boolean(l.awake_hour_done)).length;

  let bedtimeVariationMin = 0;
  if (bedMins7.length >= 2) {
    bedtimeVariationMin = Math.round((Math.max(...bedMins7) - Math.min(...bedMins7)) / 2);
  }

  // Reglas de parada de 3 días seguidos
  const pauseAlerts = [];
  if (last3Consecutive.length === 3) {
    const avg3Sleep = last3Consecutive.reduce((s, x) => s + Number(x.log.total_sleep), 0) / 3;
    const allLowEnergy3 = last3Consecutive.every(x => Number(x.log.energy) > 0 && Number(x.log.energy) <= 2);
    if (avg3Sleep < 6.5) {
      pauseAlerts.push('sleep_lt_6_5_3days');
    }
    if (allLowEnergy3) {
      pauseAlerts.push('energy_lte_2_3days');
    }
  }

  const redFlagsToday = logsByDate[todayDateStr];
  if (redFlagsToday?.drowsy_driving || redFlagsToday?.night_anxiety) {
    pauseAlerts.push('safety_red_flag');
  }

  // Puede avanzar de paso en Fase 2 solo si mantuvo 2-3 días con sueño >= 7h y energía >= 3
  const last2 = [0, 1]
    .map(i => logsByDate[addDaysDateStr(todayDateStr, -i)])
    .filter(Boolean);
  const canAdvancePhase2Step =
    pauseAlerts.length === 0 &&
    last2.length >= 2 &&
    last2.every(l => Number(l.total_sleep) >= 7 && Number(l.energy) >= 3);

  let weeklyDecision = 'collect_more_data';
  if (pauseAlerts.length > 0) {
    weeklyDecision = 'pause_immediately';
  } else if (sleepVals7.length >= 3) {
    if (avgSleep7 >= 7 && avgEnergy7 >= 3) {
      weeklyDecision = 'continue_or_advance';
    } else if (avgSleep7 >= 6 && avgSleep7 < 7) {
      weeklyDecision = 'extend_30m_or_repeat';
    } else {
      weeklyDecision = 'pause_and_monophasic';
    }
  }

  return {
    avgSleep7,
    avgEnergy7,
    awakeDays7,
    bedtimeVariationMin,
    loggedDays7: last7.length,
    pauseAlerts,
    canAdvancePhase2Step,
    weeklyDecision
  };
}
