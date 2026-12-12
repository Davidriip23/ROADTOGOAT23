import React, { useState, useEffect, useRef, useMemo } from 'react';
import { TrendingUp, Landmark, Calculator, Receipt, ShieldAlert, ArrowUpRight } from 'lucide-react';
import { useRTGStore } from '../store/useRTGStore.js';

export default function BabylonProjector() {
  const theme = useRTGStore(state => state.theme);
  const lang = useRTGStore(state => state.lang || 'es');
  const globalCurrency = useRTGStore(state => state.currency || 'COP');
  const chartCanvasRef = useRef(null);
  
  // Estados de entrada
  const [monthlyIncome, setMonthlyIncome] = useState(() => {
    try {
      return localStorage.getItem('rtg_bab_income') || '1500000';
    } catch { return '1500000'; }
  });
  const [currency, setCurrency] = useState(() => {
    try {
      return localStorage.getItem('rtg_bab_currency') || globalCurrency || 'COP';
    } catch { return globalCurrency || 'COP'; }
  });
  const [annualReturn, setAnnualReturn] = useState(() => {
    try {
      return parseFloat(localStorage.getItem('rtg_bab_return') || '8');
    } catch { return 8; }
  });
  const [savingsPercent, setSavingsPercent] = useState(() => {
    try {
      return parseFloat(localStorage.getItem('rtg_bab_savings') || '10');
    } catch { return 10; }
  });
  const [activeDebts, setActiveDebts] = useState(() => {
    try {
      return localStorage.getItem('rtg_bab_debts_active') === 'true';
    } catch { return false; }
  });

  // Presets del Imperio
  const presets = [
    { name: "Inicio del Imperio", savings: 10, return: 6, label: "Monje Principiante" },
    { name: "Soberano Creciente", savings: 20, return: 10, label: "Enfoque Medio" },
    { name: "Élite Financiera", savings: 35, return: 15, label: "Inversionista Avanzado" },
    { name: "Punto Cero", savings: 50, return: 22, label: "Modo Leyenda" }
  ];

  // Aplicar Preset
  const applyPreset = (p) => {
    setSavingsPercent(p.savings);
    setAnnualReturn(p.return);
    localStorage.setItem('rtg_bab_savings', String(p.savings));
    localStorage.setItem('rtg_bab_return', String(p.return));
  };

  // Guardar en localStorage
  useEffect(() => {
    localStorage.setItem('rtg_bab_income', String(monthlyIncome));
    localStorage.setItem('rtg_bab_return', String(annualReturn));
    localStorage.setItem('rtg_bab_savings', String(savingsPercent));
    localStorage.setItem('rtg_bab_debts_active', String(activeDebts));
    localStorage.setItem('rtg_bab_currency', currency);
  }, [monthlyIncome, annualReturn, savingsPercent, activeDebts, currency]);

  // Si deudas están activas, redistribuir porcentajes de Babilonia:
  // - 10% Ahorro Sagrado (Fondo)
  // - 20% Amortización de Deudas
  // - 70% Gastos de Vida (Lienzo)
  const effectiveSavingsPercent = activeDebts ? 10 : savingsPercent;
  const debtPaymentPercent = activeDebts ? 20 : 0;
  const livingExpensesPercent = activeDebts ? 70 : (100 - savingsPercent);

  const incomeNum = parseFloat(monthlyIncome) || 0;
  const monthlySavings = (incomeNum * (effectiveSavingsPercent / 100));
  const monthlyDebtPayment = (incomeNum * (debtPaymentPercent / 100));

  // Generar datos de proyección decenal (10 años)
  const projectionData = useMemo(() => {
    const years = [];
    let compoundedBalance = 0;
    let simpleBalance = 0;
    let inflationReference = 0;
    
    const monthlyRate = (annualReturn / 100) / 12;
    const inflationRate = 0.04 / 12; // 4% inflación anual como referencia

    for (let month = 1; month <= 120; month++) {
      // Con interés compuesto
      compoundedBalance = (compoundedBalance + monthlySavings) * (1 + monthlyRate);
      
      // Sin interés
      simpleBalance += monthlySavings;
      
      // Referencia (ej. Ahorro ajustado por inflación)
      inflationReference = (inflationReference + monthlySavings) * (1 - inflationRate);

      if (month % 12 === 0) {
        const yearNum = month / 12;
        const totalContributed = monthlySavings * month;
        const interestEarned = Math.max(0, compoundedBalance - totalContributed);
        const multiplier = totalContributed > 0 ? (compoundedBalance / totalContributed).toFixed(2) : '1.0';

        years.push({
          year: yearNum,
          compounded: compoundedBalance,
          simple: simpleBalance,
          inflationRef: inflationReference,
          contributions: totalContributed,
          interest: interestEarned,
          multiplier: multiplier
        });
      }
    }
    return years;
  }, [monthlySavings, annualReturn]);

  // KPIs dinámicos
  const { cap5, cap10, cap20 } = useMemo(() => {
    let cap5 = 0, cap10 = 0, cap20 = 0;
    const r = (annualReturn / 100) / 12;
    
    // 5 años = 60 meses
    for (let m = 1; m <= 60; m++) cap5 = (cap5 + monthlySavings) * (1 + r);
    // 10 años = 120 meses
    for (let m = 1; m <= 120; m++) cap10 = (cap10 + monthlySavings) * (1 + r);
    // 20 años = 240 meses
    for (let m = 1; m <= 240; m++) cap20 = (cap20 + monthlySavings) * (1 + r);

    return { cap5, cap10, cap20 };
  }, [monthlySavings, annualReturn]);

  // Dibujar gráfico en Canvas
  useEffect(() => {
    const canvas = chartCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.offsetWidth;
    const height = 180;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, width, height);

    // Márgenes
    const paddingLeft = 40;
    const paddingRight = 30; // Aumentado para dar espacio al Año 10 en móvil y desktop
    const paddingTop = 15;
    const paddingBottom = 25;
    const graphWidth = width - paddingLeft - paddingRight;
    const graphHeight = height - paddingTop - paddingBottom;

    // Escalar valores
    const maxVal = Math.max(...projectionData.map(d => d.compounded)) * 1.05 || 1000;

    // Dibujar Grilla y Ejes
    ctx.strokeStyle = theme === 'light' ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = paddingTop + (graphHeight * (4 - i)) / 4;
      ctx.beginPath();
      ctx.moveTo(paddingLeft, y);
      ctx.lineTo(width - paddingRight, y);
      ctx.stroke();

      // Labels Y
      ctx.fillStyle = theme === 'light' ? 'rgba(0,0,0,0.45)' : 'rgba(255,255,255,0.3)';
      ctx.font = '7px monospace';
      const labelVal = (maxVal * i) / 4;
      ctx.fillText(labelVal >= 1e6 ? `$${(labelVal / 1e6).toFixed(1)}M` : labelVal >= 1e3 ? `$${(labelVal / 1e3).toFixed(0)}K` : `$${Math.round(labelVal)}`, 4, y + 2);
    }

    // Puntos X y Labels X
    const stepX = graphWidth / 9; // 10 puntos (0 a 9 índices)
    projectionData.forEach((d, idx) => {
      const x = paddingLeft + idx * stepX;
      ctx.fillStyle = theme === 'light' ? 'rgba(0,0,0,0.45)' : 'rgba(255,255,255,0.3)';
      ctx.font = '8px monospace';
      
      // Ajustar alineación horizontal para que los extremos no se corten
      if (idx === 0) {
        ctx.textAlign = 'left';
      } else if (idx === 9) {
        ctx.textAlign = 'right';
      } else {
        ctx.textAlign = 'center';
      }
      
      ctx.fillText(`Año ${d.year}`, x, height - 10);
    });

    // Función para dibujar serie
    const drawSeries = (getDataVal, color, lineWidth, gradientFillColor) => {
      ctx.beginPath();
      projectionData.forEach((d, idx) => {
        const x = paddingLeft + idx * stepX;
        const val = getDataVal(d);
        const y = height - paddingBottom - (val / maxVal) * graphHeight;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.stroke();

      // Relleno gradiente si aplica (para la serie principal)
      if (gradientFillColor) {
        ctx.lineTo(paddingLeft + 9 * stepX, height - paddingBottom);
        ctx.lineTo(paddingLeft, height - paddingBottom);
        ctx.closePath();
        const grad = ctx.createLinearGradient(0, paddingTop, 0, height - paddingBottom);
        grad.addColorStop(0, gradientFillColor);
        grad.addColorStop(1, 'rgba(212, 168, 83, 0)');
        ctx.fillStyle = grad;
        ctx.fill();
      }
    };

    // Serie 3: Referencia Inflación (Doblado inverso)
    drawSeries(d => d.inflationRef, 'rgba(239, 68, 68, 0.25)', 1.5);

    // Serie 2: Sin Interés (Ahorro lineal)
    drawSeries(d => d.simple, theme === 'light' ? 'rgba(0, 0, 0, 0.25)' : 'rgba(255, 255, 255, 0.2)', 1.5);

    // Serie 1: Con Interés Compuesto (La curva dorada exponencial)
    ctx.save();
    ctx.shadowColor = 'rgba(212, 168, 83, 0.4)';
    ctx.shadowBlur = 8;
    drawSeries(d => d.compounded, 'var(--gold-mid)', 3, 'rgba(212, 168, 83, 0.1)');
    ctx.restore();

  }, [projectionData, monthlyIncome, annualReturn, savingsPercent, activeDebts, currency]);

  // Formateador de moneda simplificado
  const fm = (v) => {
    const isUSD = currency === 'USD';
    return new Intl.NumberFormat(isUSD ? 'en-US' : 'es-CO', {
      style: 'currency',
      currency: isUSD ? 'USD' : 'COP',
      minimumFractionDigits: 0
    }).format(v || 0);
  };

  return (
    <div className="card animate-fadeUp" style={{ padding: '24px', marginTop: '24px', position: 'relative', overflow: 'hidden' }}>
      
      {/* Título */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '18px' }}>
        <Landmark size={16} color="var(--gold-mid)" strokeWidth={1.75} />
        <span className="label" style={{ color: 'var(--gold-mid)', letterSpacing: '0.12em', fontSize: '0.65rem' }}>
          {lang?.startsWith('en') ? 'BABYLON PROJECTOR — IMPERIAL MULTIPLIER' : 'PROYECTOR BABILONIA — MULTIPLICADOR IMPERIAL'}
        </span>
      </div>

      {/* Controles de Entrada */}
      <div className="babylon-inputs-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '18px' }}>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <label style={{ fontSize: '0.58rem', fontWeight: 700, color: 'var(--white-dim)', letterSpacing: '0.08em', textTransform: 'uppercase', margin: 0 }}>Ingreso Mensual</label>
            <div style={{ display: 'flex', gap: '4px', background: 'var(--black-void)', padding: '2px', borderRadius: '6px', border: '1px solid var(--black-border)', userSelect: 'none' }}>
              {['COP', 'USD'].map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCurrency(c)}
                  style={{
                    padding: '2px 8px',
                    fontSize: '0.5rem',
                    fontWeight: 900,
                    borderRadius: '4px',
                    border: 'none',
                    cursor: 'pointer',
                    background: currency === c ? 'var(--gold-gradient)' : 'transparent',
                    color: currency === c ? '#000' : 'var(--white-dim)',
                    transition: 'all 0.2s'
                  }}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
          <input
            type="number"
            value={monthlyIncome}
            onChange={e => setMonthlyIncome(e.target.value)}
            placeholder="0"
            className="input-luxury"
            style={{ padding: '10px', fontSize: '0.85rem' }}
          />
        </div>
        <div>
          <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.58rem', fontWeight: 700, color: 'var(--white-dim)', letterSpacing: '0.08em', marginBottom: '6px', textTransform: 'uppercase' }}>
            <span>Rendimiento Anual</span>
            <span style={{ color: 'var(--gold-mid)' }}>{annualReturn}%</span>
          </label>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', height: '36px' }}>
            <input
              type="range"
              min="1"
              max="25"
              step="1"
              value={annualReturn}
              onChange={e => setAnnualReturn(parseInt(e.target.value))}
              style={{ flex: 1, accentColor: 'var(--gold-mid)' }}
            />
          </div>
        </div>
      </div>

      {/* Selector de Porcentaje de Ahorro (si no está bloqueado por deudas) */}
      <div style={{ marginBottom: '18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
          <label style={{ fontSize: '0.58rem', fontWeight: 700, color: 'var(--white-dim)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Porcentaje de Ahorro Imperial</label>
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: activeDebts ? '#FB7185' : 'var(--gold-mid)' }}>
            {activeDebts ? "10% (Diezmo Sagrado Bloqueado)" : `${savingsPercent}%`}
          </span>
        </div>
        <input
          type="range"
          min="5"
          max="70"
          step="5"
          value={savingsPercent}
          disabled={activeDebts}
          onChange={e => setSavingsPercent(parseInt(e.target.value))}
          style={{ width: '100%', accentColor: activeDebts ? '#FB7185' : 'var(--gold-mid)', opacity: activeDebts ? 0.3 : 1 }}
        />
      </div>

      {/* Presets del Imperio */}
      <div className="babylon-presets-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px', marginBottom: '20px' }}>
        {presets.map((p, idx) => {
          const isSelected = !activeDebts && savingsPercent === p.savings && annualReturn === p.return;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => applyPreset(p)}
              disabled={activeDebts}
              style={{
                background: isSelected ? 'rgba(212,168,83,0.1)' : 'var(--black-card)',
                border: isSelected ? '1px solid var(--gold-mid)' : '1px solid var(--black-border)',
                borderRadius: '8px',
                padding: '6px 2px',
                cursor: activeDebts ? 'default' : 'pointer',
                opacity: activeDebts ? 0.2 : 1,
                transition: 'all 0.25s'
              }}
            >
              <div style={{ fontSize: '0.52rem', fontWeight: 700, color: isSelected ? 'var(--gold-mid)' : 'var(--white-dim)', textTransform: 'uppercase', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{p.name}</div>
              <div style={{ fontSize: '0.62rem', fontWeight: 700, color: 'var(--white-soft)', marginTop: '2px', fontFamily: 'var(--font-mono)' }}>{p.savings}% / {p.return}%</div>
            </button>
          );
        })}
      </div>

      {/* Toggle de Deudas Activas - Distribución de Babilonia */}
      <div style={{
        background: activeDebts ? 'rgba(251,113,133,0.06)' : 'rgba(255,255,255,0.01)',
        border: activeDebts ? '1px solid rgba(251,113,133,0.3)' : '1px solid var(--black-border)',
        borderRadius: 'var(--radius-md)',
        padding: '14px',
        marginBottom: '20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        transition: 'all 0.3s'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <ShieldAlert size={20} color={activeDebts ? '#FB7185' : 'var(--white-dim)'} />
          <div>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: activeDebts ? '#FB7185' : 'var(--white-soft)' }}>
              ¿Deudas Activas? (Regla del Diezmo)
            </div>
            <div style={{ fontSize: '0.58rem', color: 'var(--white-dim)', marginTop: '2px', maxWidth: '280px', lineHeight: 1.3 }}>
              {activeDebts 
                ? "Aplicando el Código de Babilonia: 10% Ahorro Sagrado, 20% Liquidación de Deudas, 70% Gastos de Vida." 
                : "Usa tus porcentajes personalizados de Imperio sin amortización automatizada."}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setActiveDebts(!activeDebts)}
          style={{
            width: '46px',
            height: '24px',
            borderRadius: '12px',
            background: activeDebts ? '#EF4444' : 'var(--black-border)',
            border: 'none',
            position: 'relative',
            cursor: 'pointer',
            transition: 'background 0.3s'
          }}
        >
          <div style={{
            position: 'absolute',
            top: '2px',
            left: activeDebts ? '24px' : '2px',
            width: '20px',
            height: '20px',
            borderRadius: '50%',
            background: '#fff',
            transition: 'left 0.3s'
          }} />
        </button>
      </div>

      {/* Gráfico Canvas */}
      <div style={{ background: theme === 'light' ? 'var(--black-rich)' : 'rgba(0,0,0,0.2)', border: '1px solid var(--black-border)', borderRadius: 'var(--radius-md)', padding: '10px 0', marginBottom: '20px' }}>
        <canvas ref={chartCanvasRef} style={{ width: '100%' }} />
        <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', fontSize: '0.55rem', color: 'var(--white-dim)', marginTop: '4px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <div style={{ width: '8px', height: '8px', background: 'var(--gold-mid)', borderRadius: '2px' }} />
            <span>Con Interés Compuesto</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <div style={{ width: '8px', height: '8px', background: theme === 'light' ? 'rgba(0,0,0,0.25)' : 'rgba(255,255,255,0.2)', borderRadius: '2px' }} />
            <span>Sin Interés</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <div style={{ width: '8px', height: '8px', background: 'rgba(239, 68, 68, 0.25)', borderRadius: '2px' }} />
            <span>Ref. Pérdida Inflación</span>
          </div>
        </div>
      </div>

      {/* KPIs Dinámicos */}
      <div className="babylon-grid-kpis" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(115px, 1fr))', gap: '8px', marginBottom: '20px' }}>
        <div style={{ background: theme === 'light' ? 'var(--black-rich)' : 'rgba(255,255,255,0.02)', border: '1px solid var(--black-border)', borderRadius: 'var(--radius-md)', padding: '10px', textAlign: 'center' }}>
          <div style={{ fontSize: '0.52rem', color: 'var(--white-dim)', textTransform: 'uppercase' }}>Ahorro Mes</div>
          <div style={{ fontSize: '0.85rem', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--gold-mid)', marginTop: '4px' }}>{fm(monthlySavings)}</div>
        </div>
        <div style={{ background: theme === 'light' ? 'var(--black-rich)' : 'rgba(255,255,255,0.02)', border: '1px solid var(--black-border)', borderRadius: '10px', padding: '10px', textAlign: 'center' }}>
          <div style={{ fontSize: '0.52rem', color: 'var(--white-dim)', textTransform: 'uppercase' }}>Tesoro 5A</div>
          <div style={{ fontSize: '0.85rem', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--white-soft)', marginTop: '4px' }}>{fm(cap5)}</div>
          <span style={{ fontSize: '0.48rem', color: theme === 'light' ? '#047857' : '#6EE7B7' }}>+{fm(Math.max(0, cap5 - (monthlySavings * 60)))} int.</span>
        </div>
        <div style={{ background: theme === 'light' ? 'var(--black-rich)' : 'rgba(255,255,255,0.02)', border: '1px solid var(--black-border)', borderRadius: '10px', padding: '10px', textAlign: 'center' }}>
          <div style={{ fontSize: '0.52rem', color: 'var(--white-dim)', textTransform: 'uppercase' }}>Tesoro 10A</div>
          <div style={{ fontSize: '0.85rem', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--white-soft)', marginTop: '4px' }}>{fm(cap10)}</div>
          <span style={{ fontSize: '0.48rem', color: theme === 'light' ? '#047857' : '#6EE7B7' }}>+{fm(Math.max(0, cap10 - (monthlySavings * 120)))} int.</span>
        </div>
        <div style={{ background: theme === 'light' ? 'var(--black-rich)' : 'rgba(255,255,255,0.02)', border: '1px solid var(--black-border)', borderRadius: '10px', padding: '10px', textAlign: 'center' }}>
          <div style={{ fontSize: '0.52rem', color: 'var(--white-dim)', textTransform: 'uppercase' }}>Tesoro 20A</div>
          <div style={{ fontSize: '0.85rem', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--white-soft)', marginTop: '4px' }}>{fm(cap20)}</div>
          <span style={{ fontSize: '0.48rem', color: theme === 'light' ? '#047857' : '#6EE7B7' }}>+{fm(Math.max(0, cap20 - (monthlySavings * 240)))} int.</span>
        </div>
      </div>

      {/* Tabla Decenal */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
          <Calculator size={12} color="var(--gold-mid)" />
          <span style={{ fontSize: '0.62rem', fontWeight: 700, color: 'var(--gold-mid)', letterSpacing: '0.05em' }}>PROGRESIÓN AÑO A AÑO</span>
        </div>
        <div style={{ position: 'relative', maxHeight: '160px', overflow: 'auto', border: '1px solid var(--black-border)', borderRadius: 'var(--radius-md)', background: theme === 'light' ? 'var(--black-card)' : 'rgba(0,0,0,0.1)', width: '100%' }}>
          <table className="babylon-table" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.72rem', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: theme === 'light' ? 'rgba(164,120,42,0.05)' : 'rgba(255,255,255,0.03)', borderBottom: '1px solid var(--black-border)' }}>
                <th style={{ padding: '8px', color: 'var(--white-dim)' }}>Año</th>
                <th style={{ padding: '8px', color: 'var(--white-dim)' }}>Aportes</th>
                <th style={{ padding: '8px', color: 'var(--white-dim)' }}>Interés Acumulado</th>
                <th style={{ padding: '8px', color: 'var(--white-dim)' }}>Tesoro Total</th>
                <th style={{ padding: '8px', color: 'var(--white-dim)', textAlign: 'right' }}>Multiplicador</th>
              </tr>
            </thead>
            <tbody>
              {projectionData.map((d, i) => (
                <tr key={i} style={{ borderBottom: '1px solid var(--black-border)', background: i % 2 === 0 ? 'transparent' : (theme === 'light' ? 'rgba(0,0,0,0.02)' : 'rgba(255,255,255,0.01)') }}>
                  <td style={{ padding: '8px', fontWeight: 700, color: 'var(--gold-light)' }}>Año {d.year}</td>
                  <td style={{ padding: '8px', color: 'var(--white-dim)', fontFamily: 'var(--font-mono)' }}>{fm(d.contributions)}</td>
                  <td style={{ padding: '8px', color: theme === 'light' ? '#047857' : '#6EE7B7', fontFamily: 'var(--font-mono)' }}>{fm(d.interest)}</td>
                  <td style={{ padding: '8px', fontWeight: 700, color: 'var(--white-soft)', fontFamily: 'var(--font-mono)' }}>{fm(d.compounded)}</td>
                  <td style={{ padding: '8px', textAlign: 'right', fontWeight: 900, color: 'var(--gold-mid)', fontFamily: 'var(--font-mono)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '2px' }}>
                      {d.multiplier}x <ArrowUpRight size={10} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
