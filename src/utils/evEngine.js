// evEngine.js — Motor Cuantitativo de Valor Esperado & Calibración (Bill Benter)
// ponytail: pure deterministic math, zero dependencies, runs identically in browser and Node.js.

export const DEFAULT_EV_SETTINGS = {
  capital: 5000,
  maxRiskPct: 0.05, // 5%
  pCut: 0.10,      // 10 puntos porcentuales
  kellyFrac: 0.25, // Un cuarto de Kelly
  gainCut: 0.30    // 30% de recorte en sensibilidad
};

/**
 * Calcula todas las métricas de decisión de Valor Esperado (EV)
 */
export function calculateEVMetrics(inputs, settings = DEFAULT_EV_SETTINGS) {
  const p = Math.max(0, Math.min(1, parseFloat(inputs.p) || 0));
  const gain = Math.max(0, parseFloat(inputs.gain) || 0);
  const loss = Math.max(0, parseFloat(inputs.loss) || 0);
  const cost = Math.max(0, parseFloat(inputs.cost) || 0);

  const capital = Math.max(1, parseFloat(settings.capital) || DEFAULT_EV_SETTINGS.capital);
  const maxRiskPct = parseFloat(settings.maxRiskPct) || DEFAULT_EV_SETTINGS.maxRiskPct;
  const pCut = parseFloat(settings.pCut) || DEFAULT_EV_SETTINGS.pCut;
  const kellyFrac = parseFloat(settings.kellyFrac) || DEFAULT_EV_SETTINGS.kellyFrac;

  // 1. Valor Esperado Base
  const ev = (p * gain) - ((1 - p) * loss) - cost;

  // 2. EV con p pesimista (stress test)
  const pPessimistic = Math.max(0, p - pCut);
  const evPessimistic = (pPessimistic * gain) - ((1 - pPessimistic) * loss) - cost;

  // 3. p mínima de equilibrio (EV = 0)
  const totalStake = gain + loss;
  const pMin = totalStake > 0 ? (loss + cost) / totalStake : 1;

  // 4. Colchón de p (cuánto margen de error toleras)
  const cushion = p - pMin;

  // 5. Riesgo sobre capital disponible
  const riskAmount = loss + cost;
  const riskPct = riskAmount / capital;

  // 6. Criterio de Kelly Fraccional
  let kellySize = null;
  if (loss > 0 && gain > 0) {
    const b = gain / loss;
    const fullKelly = ((b * p) - (1 - p)) / b;
    if (fullKelly > 0) {
      const scaledKelly = fullKelly * kellyFrac;
      kellySize = Math.min(maxRiskPct, scaledKelly);
    } else {
      kellySize = 0;
    }
  }

  // 7. Veredicto Oficial (Precedencia Matemática Estricta)
  let verdict = 'PASA';
  let explanation = 'El EV es cero o negativo. La matemática dice que no vale la pena.';

  if (ev <= 0) {
    verdict = 'PASA';
    explanation = 'El EV es negativo o nulo. No hay ventaja matemática.';
  } else if (evPessimistic <= 0) {
    verdict = 'MARGEN FLACO';
    explanation = 'El EV es positivo pero se derrumba si sobreestimas tu probabilidad por unos pocos puntos.';
  } else if (riskPct > maxRiskPct) {
    verdict = 'REDUCE TAMAÑO';
    explanation = 'La ventaja matemática es sólida, pero arriesgas más de tu límite de capital. Achica la apuesta.';
  } else {
    verdict = 'APUESTA';
    explanation = 'El EV es positivo, resiste el estrés pesimista y el riesgo cabe en tu capital disponible.';
  }

  return {
    p,
    gain,
    loss,
    cost,
    ev,
    pPessimistic,
    evPessimistic,
    pMin,
    cushion,
    riskAmount,
    riskPct,
    kellySize,
    verdict,
    explanation
  };
}

/**
 * Genera la matriz de sensibilidad para evaluar cambios en p y ganancia
 */
export function calculateSensitivity(inputs, settings = DEFAULT_EV_SETTINGS) {
  const gain = Math.max(0, parseFloat(inputs.gain) || 0);
  const loss = Math.max(0, parseFloat(inputs.loss) || 0);
  const cost = Math.max(0, parseFloat(inputs.cost) || 0);
  const gainCut = parseFloat(settings.gainCut) || DEFAULT_EV_SETTINGS.gainCut;
  const pessimisticGain = gain * (1 - gainCut);

  const steps = [];
  for (let i = 0; i <= 10; i++) {
    const pStep = Math.round((i * 0.1) * 10) / 10;
    const evBase = (pStep * gain) - ((1 - pStep) * loss) - cost;
    const evPessimisticGain = (pStep * pessimisticGain) - ((1 - pStep) * loss) - cost;
    steps.push({
      p: pStep,
      evBase: Math.round(evBase * 100) / 100,
      evPessimisticGain: Math.round(evPessimisticGain * 100) / 100
    });
  }
  return steps;
}

/**
 * Calcula las métricas de calibración y desempeño del panel
 */
export function calculateCalibrationMetrics(decisions = []) {
  const total = decisions.length;
  const resolved = decisions.filter(d => d.outcome === 'Éxito' || d.outcome === 'Fracaso');
  const resolvedCount = resolved.length;

  // 1. Disciplina de EV (solo en veredictos binarios APUESTA / PASA)
  let disciplineCount = 0;
  let disciplineTotal = 0;
  decisions.forEach(d => {
    if (d.verdict === 'APUESTA') {
      disciplineTotal++;
      if (d.action === 'Hice') disciplineCount++;
    } else if (d.verdict === 'PASA') {
      disciplineTotal++;
      if (d.action === 'No hice') disciplineCount++;
    }
  });
  const disciplineScore = disciplineTotal > 0 ? disciplineCount / disciplineTotal : null;

  // 2. Brier Score & Sesgo de Confianza
  let brierScore = null;
  let confidenceBias = null;
  if (resolvedCount > 0) {
    const sumSquaredError = resolved.reduce((acc, d) => {
      const outcomeVal = d.outcome === 'Éxito' ? 1 : 0;
      return acc + Math.pow(d.p - outcomeVal, 2);
    }, 0);
    brierScore = sumSquaredError / resolvedCount;

    const avgP = resolved.reduce((acc, d) => acc + d.p, 0) / resolvedCount;
    const successCount = resolved.filter(d => d.outcome === 'Éxito').length;
    const actualSuccessRate = successCount / resolvedCount;
    confidenceBias = avgP - actualSuccessRate;
  }

  // 3. P&L Real vs EV Esperado (Solo para decisiones que se ejecutaron y están cerradas)
  const closedExecuted = resolved.filter(d => d.action === 'Hice' && typeof d.realPnl === 'number');
  const expectedEVClosed = closedExecuted.reduce((acc, d) => acc + (d.ev || 0), 0);
  const realPnlClosed = closedExecuted.reduce((acc, d) => acc + (d.realPnl || 0), 0);
  const pnlDiff = realPnlClosed - expectedEVClosed;

  // 4. Distribución de Veredictos
  const verdictCounts = {
    APUESTA: decisions.filter(d => d.verdict === 'APUESTA').length,
    'MARGEN FLACO': decisions.filter(d => d.verdict === 'MARGEN FLACO').length,
    'REDUCE TAMAÑO': decisions.filter(d => d.verdict === 'REDUCE TAMAÑO').length,
    PASA: decisions.filter(d => d.verdict === 'PASA').length
  };

  return {
    total,
    resolvedCount,
    disciplineScore,
    disciplineCount,
    disciplineTotal,
    brierScore,
    confidenceBias,
    expectedEVClosed,
    realPnlClosed,
    pnlDiff,
    verdictCounts
  };
}
