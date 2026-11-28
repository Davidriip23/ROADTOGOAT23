// src/utils/empirePhasesEngine.js — Motor de la Escalera de Soberanía Financiera (Get Rich, Stay Rich)
// ponytail: pure deterministic calculations, zero dependencies, tested for Node.js and browser.

export const EMPIRE_PHASES_META = [
  {
    phase: 0,
    title: "Fase 0: Estado Financiero & Colchón de Paz",
    subtitle: "Cero deuda tóxica + Fondo de emergencia de 3 a 6 meses",
    focus: "Defensa Absoluta",
    color: "#60A5FA",
    icon: "ShieldAlert",
    rules: [
      "Anota cada ingreso, gasto, activo y pasivo sin autoengaño.",
      "Elimina al 100% las deudas de consumo (tarjetas de crédito, préstamos de alta tasa).",
      "Acumula de 3 a 6 meses de gastos fijos en cuenta de alto rendimiento o CDT líquido."
    ],
    antiRule: "Prohibido comprar oro, bitcoin o meterse a opciones mientras tengas deuda de consumo o no tengas colchón de paz."
  },
  {
    phase: 1,
    title: "Fase 1: Motor de Flujo (El Negocio)",
    subtitle: "Bastion AI: Reinvertir en clientes recurrentes y sistemas",
    focus: "Ataque y Tracción (Cuadrante B)",
    color: "#D4A853",
    icon: "TrendingUp",
    rules: [
      "Con capital pequeño, el ROI más alto del planeta es tu propio negocio.",
      "Construye procesos y automatizaciones que no dependan 100% de tus horas de vida.",
      "Reinviertes utilidades operativas en captación y retención de clientes B2B de alto ticket."
    ],
    antiRule: "No desvíes capital operativo a la bolsa o finca raíz antes de tener flujo de caja recurrente y predecible."
  },
  {
    phase: 2,
    title: "Fase 2: Protección Gradual (Activos Duros)",
    subtitle: "10% a 20% de utilidades netas a activos que no se pueden imprimir",
    focus: "Estrategia Barbell (Antifrágil)",
    color: "#34D399",
    icon: "Lock",
    rules: [
      "Separa un 10% a 20% de las utilidades netas de la empresa cada mes.",
      "Distribución Barbell: Plata física (accesible por onza), Oro físico y Bitcoin.",
      "Regla Bitcoin: Solo el monto que puedas tolerar ver caer un 70% sin perder el sueño ni la paz."
    ],
    antiRule: "No compres ETF sintéticos ni dejes metales/criptos en exchanges con riesgo de contraparte. Soberanía es posesión física."
  },
  {
    phase: 3,
    title: "Fase 3: Inmuebles con Flujo Positivo",
    subtitle: "Cash-on-Cash positivo tras cuota, administración, predial y vacancia",
    focus: "Renta Tangible",
    color: "#A78BFA",
    icon: "Home",
    rules: [
      "Requiere cuota inicial (30%) + reserva de escrituración (3% a 5%) + fondo de vacancia.",
      "Calcula el Cash-on-Cash real: si no supera el rendimiento de un CDT o inflación, es un pasivo.",
      "El inquilino debe pagar la cuota del banco, el predial, el seguro y dejarte flujo neto en el bolsillo."
    ],
    antiRule: "Comprar un apartamento 'para engorde' que te genera flujo mensual negativo es comprar un empleo extra, no un activo."
  },
  {
    phase: 4,
    title: "Fase 4: Opciones de Cobertura (Avanzado)",
    subtitle: "Venta de puts cubiertos con efectivo y calls cubiertos",
    focus: "Generación de Rentas Sintéticas",
    color: "#F472B6",
    icon: "Zap",
    rules: [
      "Obligatorio: Mínimo 3 meses de práctica previa en cuenta de papel (paper trading).",
      "Solo opera con acciones de alta calidad que desearías poseer a largo plazo si te las asignan.",
      "Rendimiento objetivo sensato: 1% a 2% mensual. Promesas de 10%+ implican volatilidad letal."
    ],
    antiRule: "JAMÁS vendas opciones descubiertas (naked). Un solo movimiento adverso liquida años de trabajo."
  }
];

/**
 * Calcula el rendimiento Cash-on-Cash para evaluación de inmuebles en Colombia / LATAM
 */
export function calculateCashOnCash(inputs) {
  const propertyPrice = Math.max(0, parseFloat(inputs.propertyPrice) || 0);
  const downPayment = Math.max(0, parseFloat(inputs.downPayment) || (propertyPrice * 0.30));
  const closingCosts = Math.max(0, parseFloat(inputs.closingCosts) || (propertyPrice * 0.035));
  const monthlyGrossRent = Math.max(0, parseFloat(inputs.monthlyGrossRent) || 0);
  const monthlyMortgage = Math.max(0, parseFloat(inputs.monthlyMortgage) || 0);
  const monthlyAdmin = Math.max(0, parseFloat(inputs.monthlyAdmin) || 0);
  const monthlyTaxes = Math.max(0, parseFloat(inputs.monthlyTaxes) || 0);
  // Vacancia anual recomendada: 1 mes al año = 1/12 = 8.33%
  const vacancyPct = Math.max(0, Math.min(0.5, parseFloat(inputs.vacancyPct !== undefined ? inputs.vacancyPct : 0.0833)));

  const totalCashInvested = downPayment + closingCosts;
  const effectiveRent = monthlyGrossRent * (1 - vacancyPct);
  const netMonthlyCashflow = effectiveRent - monthlyMortgage - monthlyAdmin - monthlyTaxes;
  const netAnnualCashflow = netMonthlyCashflow * 12;

  const cashOnCashPct = totalCashInvested > 0 
    ? (netAnnualCashflow / totalCashInvested) * 100 
    : 0;

  let verdict = 'DESTRUCTOR DE CAPITAL';
  let verdictColor = '#EF4444';
  let explanation = 'Flujo negativo o menor al 4%. En Colombia, un CDT o la inflación rinden más sin lidiar con inquilinos o reparaciones.';

  if (cashOnCashPct >= 8) {
    verdict = 'IMPERIO RENTABLE';
    verdictColor = '#34D399';
    explanation = 'Excelente rendimiento Cash-on-Cash (≥ 8%). El inmueble se paga solo y genera flujo neto real para reinversión.';
  } else if (cashOnCashPct >= 4) {
    verdict = 'MARGEN MODESTO';
    verdictColor = '#F59E0B';
    explanation = 'Rendimiento ajustado (4% - 8%). Apenas cubre el costo de oportunidad. Solo viable si existe una tesis sólida de plusvalía urbana.';
  }

  return {
    propertyPrice,
    downPayment,
    closingCosts,
    totalCashInvested,
    monthlyGrossRent,
    effectiveRent,
    netMonthlyCashflow: Math.round(netMonthlyCashflow * 100) / 100,
    netAnnualCashflow: Math.round(netAnnualCashflow * 100) / 100,
    cashOnCashPct: Math.round(cashOnCashPct * 100) / 100,
    verdict,
    verdictColor,
    explanation
  };
}

/**
 * Calcula la distribución Barbell de Activos Duros y verifica el perfil de riesgo
 */
export function calculateHardAssetsBreakdown(assets) {
  const fiatYield = Math.max(0, parseFloat(assets.fiatYield) || 0);
  const gold = Math.max(0, parseFloat(assets.gold) || 0);
  const silver = Math.max(0, parseFloat(assets.silver) || 0);
  const btc = Math.max(0, parseFloat(assets.btc) || 0);

  const total = fiatYield + gold + silver + btc;
  if (total === 0) {
    return {
      total: 0,
      fiatPct: 0,
      goldPct: 0,
      silverPct: 0,
      btcPct: 0,
      btcAlert: false,
      summaryText: 'Sin activos duros registrados aún.'
    };
  }

  const fiatPct = (fiatYield / total) * 100;
  const goldPct = (gold / total) * 100;
  const silverPct = (silver / total) * 100;
  const btcPct = (btc / total) * 100;

  // Regla del 70% de drawdown: Bitcoin no debería superar el 25% del total protegido
  const btcAlert = btcPct > 25;

  return {
    total,
    fiatPct: Math.round(fiatPct),
    goldPct: Math.round(goldPct),
    silverPct: Math.round(silverPct),
    btcPct: Math.round(btcPct),
    btcAlert,
    summaryText: btcAlert 
      ? '⚠️ Advertencia: Bitcoin supera el 25% de tu reserva. Si cae 70%, impactará tu estabilidad emocional.' 
      : '✓ Distribución Barbell disciplinada y antifrágil.'
  };
}
