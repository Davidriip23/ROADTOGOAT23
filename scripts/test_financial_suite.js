// scripts/test_financial_suite.js
// Acceptance test suite for RTG Financial & Decision Engines
import assert from 'node:assert';
import { calculateEVMetrics, calculateCalibrationMetrics } from '../src/utils/evEngine.js';
import { calculateCashOnCash, calculateHardAssetsBreakdown, EMPIRE_PHASES_META } from '../src/utils/empirePhasesEngine.js';

console.log('🧪 Ejecutando Suite Financiera RTG (EV Bill Benter + Fases Get Rich Stay Rich)...');

// ── 1. TEST BÓVEDA EV (BILL BENTER) ──
const settings = {
  capital: 5000,
  maxRiskPct: 0.05,
  pCut: 0.10,
  kellyFrac: 0.25,
  gainCut: 0.30
};

const ex1 = calculateEVMetrics({ p: 0.2, gain: 1200, loss: 0, cost: 100 }, settings);
assert.strictEqual(ex1.ev, 140, 'EV Ex1');
assert.strictEqual(ex1.verdict, 'APUESTA', 'Veredicto Ex1');

const ex2 = calculateEVMetrics({ p: 0.35, gain: 3000, loss: 900, cost: 150 }, settings);
assert.strictEqual(ex2.ev, 315, 'EV Ex2');
assert.strictEqual(ex2.verdict, 'MARGEN FLACO', 'Veredicto Ex2');

const ex3 = calculateEVMetrics({ p: 0.15, gain: 4000, loss: 1500, cost: 60 }, settings);
assert.strictEqual(ex3.ev, -735, 'EV Ex3');
assert.strictEqual(ex3.verdict, 'PASA', 'Veredicto Ex3');

const ex4 = calculateEVMetrics({ p: 0.7, gain: 12000, loss: 6000, cost: 500 }, settings);
assert.strictEqual(ex4.ev, 6100, 'EV Ex4');
assert.strictEqual(ex4.verdict, 'REDUCE TAMAÑO', 'Veredicto Ex4');

console.log('✅ 1. Motor EV Bill Benter: 4 casos benchmark aprobados');

// ── 2. TEST CASH-ON-CASH INMOBILIARIO (COLOMBIA CHECK) ──
// Caso Colombia típico (Apto 250M COP con hipoteca cara donde los números no dan)
const colProp = calculateCashOnCash({
  propertyPrice: 250000000,
  downPayment: 75000000,     // 30%
  closingCosts: 8750000,     // 3.5%
  monthlyGrossRent: 1800000,
  monthlyMortgage: 1300000,
  monthlyAdmin: 200000,
  monthlyTaxes: 120000,
  vacancyPct: 0.0833
});
assert(colProp.netMonthlyCashflow < 50000, 'Flujo mensual ahogado por hipoteca');
assert.strictEqual(colProp.verdict, 'DESTRUCTOR DE CAPITAL', 'Debe alertar que el inmueble destruye capital');
console.log(`✅ 2. Cash-on-Cash Colombia detectó correctamente: ${colProp.verdict} (${colProp.cashOnCashPct}% anual)`);

// Caso Inmueble de Alta Rentabilidad (Flujo positivo real)
const highYieldProp = calculateCashOnCash({
  propertyPrice: 100000,
  downPayment: 25000,
  closingCosts: 3500,
  monthlyGrossRent: 1500,
  monthlyMortgage: 600,
  monthlyAdmin: 100,
  monthlyTaxes: 100,
  vacancyPct: 0.0833
});
assert(highYieldProp.cashOnCashPct >= 8, 'Rendimiento debe ser >= 8%');
assert.strictEqual(highYieldProp.verdict, 'IMPERIO RENTABLE', 'Debe calificar como IMPERIO RENTABLE');
console.log(`✅ 3. Cash-on-Cash Rentable detectó: ${highYieldProp.verdict} (${highYieldProp.cashOnCashPct}% anual)`);

// ── 3. TEST ASIGNACIÓN BARBELL DE ACTIVOS DUROS ──
const safeBarbell = calculateHardAssetsBreakdown({
  fiatYield: 10000,
  gold: 3000,
  silver: 1000,
  btc: 2000 // 2000 / 16000 = 12.5%
});
assert.strictEqual(safeBarbell.total, 16000, 'Total de activos duros');
assert.strictEqual(safeBarbell.btcAlert, false, 'No debe disparar alerta con 12.5% en BTC');

const riskyBarbell = calculateHardAssetsBreakdown({
  fiatYield: 5000,
  gold: 1000,
  silver: 500,
  btc: 6000 // 6000 / 12500 = 48%
});
assert.strictEqual(riskyBarbell.btcAlert, true, 'Debe disparar alerta si BTC supera el 25%');
console.log('✅ 4. Bóveda Barbell: Verificación de regla del 70% drawdown en BTC aprobada');

// ── 4. VERIFICACIÓN DE FASES DEL IMPERIO ──
assert.strictEqual(EMPIRE_PHASES_META.length, 5, 'Deben existir 5 fases (0 a 4)');
assert.strictEqual(EMPIRE_PHASES_META[0].phase, 0, 'Fase 0 Colchón de Paz');
assert.strictEqual(EMPIRE_PHASES_META[1].phase, 1, 'Fase 1 Motor de Flujo (Bastion AI)');
console.log('✅ 5. Fases del Imperio: 5 fases verificadas');

console.log('🎯 Toda la Suite Financiera pasó con 100% de éxito.');
