// scripts/test_ev_engine.js
// Acceptance test for evEngine.js against Bill Benter spreadsheet benchmarks
import assert from 'node:assert';
import { calculateEVMetrics, calculateCalibrationMetrics } from '../src/utils/evEngine.js';

console.log('🧪 Iniciando prueba de aceptación de evEngine.js...');

const settings = {
  capital: 5000,
  maxRiskPct: 0.05,
  pCut: 0.10,
  kellyFrac: 0.25,
  gainCut: 0.30
};

// ── CASO 1: Propuesta cliente (APUESTA)
const ex1 = calculateEVMetrics({ p: 0.2, gain: 1200, loss: 0, cost: 100 }, settings);
assert.strictEqual(ex1.ev, 140, 'Ex1: EV debe ser 140');
assert.strictEqual(ex1.evPessimistic, 20, 'Ex1: EV pesimista debe ser 20');
assert(Math.abs(ex1.pMin - 0.08333333333333333) < 1e-6, 'Ex1: pMin');
assert(Math.abs(ex1.cushion - 0.1166666666666667) < 1e-6, 'Ex1: cushion');
assert.strictEqual(ex1.riskPct, 0.02, 'Ex1: riskPct debe ser 0.02 (2%)');
assert.strictEqual(ex1.kellySize, null, 'Ex1: Kelly debe ser n/a (null) cuando loss es 0');
assert.strictEqual(ex1.verdict, 'APUESTA', 'Ex1: Veredicto debe ser APUESTA');
console.log('✅ Caso 1 verificado: APUESTA');

// ── CASO 2: Anuncios pagos (MARGEN FLACO)
const ex2 = calculateEVMetrics({ p: 0.35, gain: 3000, loss: 900, cost: 150 }, settings);
assert.strictEqual(ex2.ev, 315, 'Ex2: EV debe ser 315');
assert(Math.abs(ex2.evPessimistic - (-75)) < 1e-6, 'Ex2: EV pesimista debe ser -75');
assert(Math.abs(ex2.pMin - 0.269230769230769) < 1e-6, 'Ex2: pMin');
assert.strictEqual(ex2.riskPct, 0.21, 'Ex2: riskPct debe ser 0.21');
assert(Math.abs(ex2.kellySize - 0.03875) < 1e-6, 'Ex2: Kelly debe ser 0.03875');
assert.strictEqual(ex2.verdict, 'MARGEN FLACO', 'Ex2: Veredicto debe ser MARGEN FLACO');
console.log('✅ Caso 2 verificado: MARGEN FLACO');

// ── CASO 3: Curso costoso (PASA)
const ex3 = calculateEVMetrics({ p: 0.15, gain: 4000, loss: 1500, cost: 60 }, settings);
assert.strictEqual(ex3.ev, -735, 'Ex3: EV debe ser -735');
assert.strictEqual(ex3.evPessimistic, -1285, 'Ex3: EV pesimista debe ser -1285');
assert.strictEqual(ex3.verdict, 'PASA', 'Ex3: Veredicto debe ser PASA');
console.log('✅ Caso 3 verificado: PASA');

// ── CASO 4: Contratar dev (REDUCE TAMAÑO)
const ex4 = calculateEVMetrics({ p: 0.7, gain: 12000, loss: 6000, cost: 500 }, settings);
assert.strictEqual(ex4.ev, 6100, 'Ex4: EV debe ser 6100');
assert.strictEqual(ex4.evPessimistic, 4300, 'Ex4: EV pesimista debe ser 4300');
assert.strictEqual(ex4.riskPct, 1.3, 'Ex4: riskPct debe ser 1.3 (130%)');
assert.strictEqual(ex4.kellySize, 0.05, 'Ex4: Kelly con tope maxRiskPct debe ser 0.05');
assert.strictEqual(ex4.verdict, 'REDUCE TAMAÑO', 'Ex4: Veredicto debe ser REDUCE TAMAÑO');
console.log('✅ Caso 4 verificado: REDUCE TAMAÑO');

// ── CASO 5: Calibración y Brier Score
const decisionsDataset = [
  { p: 0.2, ev: 140, action: 'Hice', outcome: 'Éxito', realPnl: 1100, verdict: 'APUESTA' },
  { p: 0.35, ev: 315, action: 'Hice', outcome: 'Fracaso', realPnl: -1050, verdict: 'MARGEN FLACO' },
  { p: 0.15, ev: -735, action: 'No hice', outcome: 'Sin dato', realPnl: 0, verdict: 'PASA' },
  { p: 0.7, ev: 6100, action: 'Pendiente', outcome: 'Pendiente', realPnl: null, verdict: 'REDUCE TAMAÑO' }
];

const calib = calculateCalibrationMetrics(decisionsDataset);
assert.strictEqual(calib.total, 4, 'Total decisiones');
assert.strictEqual(calib.resolvedCount, 2, 'Decisiones resueltas');
assert(Math.abs(calib.brierScore - 0.38125) < 1e-6, `Brier score esperado 0.38125, obtenido ${calib.brierScore}`);
assert(Math.abs(calib.confidenceBias - (-0.225)) < 1e-6, `Sesgo esperado -0.225, obtenido ${calib.confidenceBias}`);
assert.strictEqual(calib.disciplineScore, 1.0, 'Disciplina EV debe ser 100%');
assert.strictEqual(calib.expectedEVClosed, 455, 'EV esperado de cerradas');
assert.strictEqual(calib.realPnlClosed, 50, 'PnL real de cerradas');
assert.strictEqual(calib.pnlDiff, -405, 'Real - Esperado');

console.log('✅ Caso 5 verificado: Calibración, Brier Score y Disciplina de EV al 100%');
console.log('🎯 Todas las pruebas de evEngine.js pasaron con éxito.');
