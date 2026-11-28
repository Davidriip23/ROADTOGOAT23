// scripts/test_protocols_suite.js
// Unit & Acceptance Tests for ABI Tracker, Metas SPEC, Biphasic Sleep & Apollonian/Dionysian Engines
import assert from 'node:assert';
import {
  canActivateHabit,
  ABI_MAX_ACTIVE_LIMIT_MESSAGE_ES,
  computeAbiDayProgress,
  computeAbiStreak,
  getWhiteElephantSuggestions,
  evaluateLowStreakMode,
  getVisibleTodayHabits
} from '../src/utils/abiTrackerEngine.js';
import {
  validateSpecGoalInput,
  buildSpecGoalBundle,
  upsertExpectCheckin,
  getWeeklyCollectProgress,
  computeSpecGoalMetrics,
  closeOrArchiveSpecGoal
} from '../src/utils/specGoalsEngine.js';
import {
  getBiphasicSchedule,
  evaluateBiphasicStatus
} from '../src/utils/biphasicSleepEngine.js';
import {
  evaluateApolloDionysusBalance
} from '../src/utils/apolloDionysusEngine.js';

console.log('🧪 Ejecutando Suite de Pruebas Unitarias — 4 Protocolos RTG...');

// ── 1. PROTOCOLO ABI ──
const gateBlocked = canActivateHabit(['h1', 'h2', 'h3'], { max_active: 3 }, 'es');
assert.strictEqual(gateBlocked.allowed, false, 'ABI: no debe permitir pasar de max_active');
assert.strictEqual(gateBlocked.message, ABI_MAX_ACTIVE_LIMIT_MESSAGE_ES, 'ABI: mensaje exacto al tope');

const progWithRestAndMin = computeAbiDayProgress(
  [{ id: 'h1' }, { id: 'h2' }, { id: 'h3' }],
  { h1: 'done', h2: 'minimum', h3: 'rest' }
);
assert.strictEqual(progWithRestAndMin, 100, 'ABI: minimum cuenta cumplido y rest no penaliza');

const abiStreak = computeAbiStreak({
  activeHabitIds: ['h1'],
  checkinsByDate: {
    '2026-11-27': { h1: 'done' },
    '2026-11-26': { h1: 'rest' },   // Día de descanso: no rompe la racha
    '2026-11-25': { h1: 'minimum' },
    '2026-11-24': { h1: 'done' }
  },
  settings: { max_active: 3, rest_days_per_week: 1 },
  todayDateStr: '2026-11-27'
});
assert.strictEqual(abiStreak, 3, 'ABI: un día rest no rompe la racha y conserva los 3 días positivos');

const elephant = getWhiteElephantSuggestions({
  activeHabits: [{ id: 'h_skip', name: 'Correr' }, { id: 'h_heavy', name: 'Alemán' }],
  checkinsByDate: {
    '2026-11-27': { h_skip: 'skipped' },
    '2026-11-26': { h_skip: 'skipped' },
    '2026-11-25': { h_skip: 'skipped' },
    '2026-11-24': { h_skip: 'skipped' },
    '2026-11-23': { h_skip: 'skipped' }
  },
  abiMeta: { h_heavy: { feels_heavy: true } },
  todayDateStr: '2026-11-27'
});
assert.strictEqual(elephant.length, 2, 'ABI: detecta 5 skipped seguidos y hábito que pesa');

const lowModeEval = evaluateLowStreakMode({
  checkinsByDate: { '2026-11-20': { h1: 'done' } },
  historyByDate: {},
  settings: { low_streak_days_trigger: 3, low_streak_mode: false },
  todayDateStr: '2026-11-27'
});
assert.strictEqual(lowModeEval.shouldSuggestEnter, true, 'ABI: sugiere Modo Mala racha tras 3 días sin check-in');

const visibleLowStreak = getVisibleTodayHabits(
  [{ id: 'h1', name: 'Agua' }, { id: 'h2', name: 'Lectura' }, { id: 'h3', name: 'Fuerza' }],
  { h1: { status: 'active' }, h2: { status: 'active' }, h3: { status: 'backlog' } },
  { max_active: 3, low_streak_mode: true, anchor_habit_id: 'h2' }
);
assert.strictEqual(visibleLowStreak.length, 1, 'ABI: Modo Mala racha deja visible 1 solo hábito ancla');
assert.strictEqual(visibleLowStreak[0].id, 'h2', 'ABI: respeta el hábito ancla elegido');
console.log('✅ 1. Protocolo ABI: reglas 5/25, rest sin romper racha, Elefante Blanco y Mala Racha aprobados');

// ── 2. METAS SPEC ──
const vagueCheck = validateSpecGoalInput({ titulo: 'Tener suerte', resultadoMedible: 'Ganar algo', metaSemanalCollect: 4 }, 'es');
assert.strictEqual(vagueCheck.isVague, true, 'SPEC: detecta título/resultado vago (< 3 palabras)');

const bundle = buildSpecGoalBundle({
  id: 'g1',
  titulo: 'Cerrar 3 clínicas nuevas en CAV',
  resultadoMedible: 'Tener 3 contratos firmados y primer pago recibido',
  afirmacion: 'Cada conversación abre valor clínico real',
  metaSemanalCollect: 5
});
assert.strictEqual(bundle.habits.length, 2, 'SPEC: genera automáticamente hábitos Project y Collect');

// Cambio de semana (domingo 2026-11-22 pertenece a la semana anterior; lunes 2026-11-23 abre nueva semana)
const specLogs = [
  { habitId: 'g1_collect', fecha: '2026-11-22', cantidad: 5 }, // Semana previa (cumplida: 5/5)
  { habitId: 'g1_collect', fecha: '2026-11-23', cantidad: 2 }, // Lunes semana actual
  { habitId: 'g1_collect', fecha: '2026-11-25', cantidad: 1 }, // Miércoles semana actual -> total 3 de 5
  { habitId: 'g1_project', fecha: '2026-11-26', cantidad: 3 },
  { habitId: 'g1_project', fecha: '2026-11-27', cantidad: 4 }
];
const wkProg = getWeeklyCollectProgress(bundle.goal, bundle.habits, specLogs, '2026-11-27');
assert.strictEqual(wkProg.actionsThisWeek, 3, 'SPEC: progreso semanal reinicia lunes y suma exactamente 3 de 5');
assert.strictEqual(wkProg.pct, 60, 'SPEC: porcentaje semanal de Collect = 60%');

let specCheckins = upsertExpectCheckin([], { goalId: 'g1', fecha: '2026-11-27', certeza: 2 });
specCheckins = upsertExpectCheckin(specCheckins, { goalId: 'g1', fecha: '2026-11-27', certeza: 4 });
assert.strictEqual(specCheckins.length, 1, 'SPEC: 1 solo check-in de Expect por día (actualiza existente)');
assert.strictEqual(specCheckins[0].certeza, 4, 'SPEC: certeza actualizada a 4');

const metrics = computeSpecGoalMetrics({
  goal: bundle.goal,
  habits: bundle.habits,
  logs: specLogs,
  checkins: specCheckins,
  todayDateStr: '2026-11-27'
});
assert.strictEqual(metrics.projectStreak, 2, 'SPEC: racha diaria de Project = 2 días');
assert.strictEqual(metrics.collectWeeklyStreak, 1, 'SPEC: racha semanal de Collect cuenta semana previa cumplida');
assert.strictEqual(metrics.totalCollectActions, 8, 'SPEC: acciones totales acumuladas = 8');

const archived = closeOrArchiveSpecGoal({
  goals: [bundle.goal],
  habits: bundle.habits,
  goalId: 'g1',
  nuevoEstado: 'archivada',
  notaCierre: 'Pausado para Q1'
});
assert(archived.habits.every(h => h.archivado === true), 'SPEC: archivar meta archiva en cascada sus hábitos');
console.log('✅ 2. Metas SPEC: creación, cambio de semana, rachas, métricas y archivado en cascada aprobados');

// ── 3. SUEÑO BIFÁSICO ──
const fase2Step2 = getBiphasicSchedule('fase2', 2);
assert.strictEqual(fase2Step2.blocks[0].start, '21:30', 'Bifásico: Paso 2 adelanta 30 min (21:30)');
assert.strictEqual(fase2Step2.blocks[2].end, '05:30', 'Bifásico: Paso 2 termina a las 05:30');

const pauseCheck = evaluateBiphasicStatus({
  '2026-11-27': { total_sleep: 6.0, energy: 2 },
  '2026-11-26': { total_sleep: 6.2, energy: 2 },
  '2026-11-25': { total_sleep: 6.1, energy: 2 }
}, '2026-11-27');
assert(pauseCheck.pauseAlerts.includes('sleep_lt_6_5_3days'), 'Bifásico: dispara pausa inmediata si promedio < 6.5h en 3 días');
assert(pauseCheck.pauseAlerts.includes('energy_lte_2_3days'), 'Bifásico: dispara pausa inmediata si energía <= 2 en 3 días');

const advanceCheck = evaluateBiphasicStatus({
  '2026-11-27': { total_sleep: 7.2, energy: 4, awake_hour_done: true, bedtime: '22:00' },
  '2026-11-26': { total_sleep: 7.5, energy: 4, awake_hour_done: true, bedtime: '22:10' },
  '2026-11-25': { total_sleep: 7.0, energy: 3, awake_hour_done: true, bedtime: '21:55' }
}, '2026-11-27');
assert.strictEqual(advanceCheck.canAdvancePhase2Step, true, 'Bifásico: habilita avance de paso cuando sueño >= 7h y energía >= 3');
console.log('✅ 3. Sueño Bifásico: horarios por fase/paso, avance condicional y reglas de pausa inmediata aprobados');

// ── 4. APOLÍNEO & DIONISÍACO ──
const adBalance = evaluateApolloDionysusBalance([
  { date: '2026-11-27', apollonian: 'Bloque de código 2h', dionysian: '' },
  { date: '2026-11-26', apollonian: 'Planificación trimestral', dionysian: '' },
  { date: '2026-11-25', apollonian: 'Auditoría financiera', dionysian: '' }
], '2026-11-27', 3);
assert.strictEqual(adBalance.missingForce, 'dionysian', 'Apolíneo/Dionisíaco: detecta 3 días seguidos con columna Dioniso vacía');
console.log('✅ 4. Apolíneo & Dionisíaco: detector de columna vacía consecutiva aprobado');

console.log('🎯 Suite Cuádruple RTG aprobada al 100%.');
