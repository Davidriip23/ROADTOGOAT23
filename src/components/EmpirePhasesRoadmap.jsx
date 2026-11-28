// src/components/EmpirePhasesRoadmap.jsx — Escalera de Soberanía Financiera (Get Rich, Stay Rich)
// ponytail: modular luxury component with pure deterministic logic and localStorage persistence.

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Crown, ShieldAlert, TrendingUp, Lock, Home, Zap, 
  CheckCircle2, AlertTriangle, ChevronRight, DollarSign, 
  Coins, Landmark, HelpCircle, ArrowUpRight, BarChart2
} from 'lucide-react';
import { useRTGStore } from '../store/useRTGStore.js';
import { 
  EMPIRE_PHASES_META, 
  calculateCashOnCash, 
  calculateHardAssetsBreakdown 
} from '../utils/empirePhasesEngine.js';

export default function EmpirePhasesRoadmap() {
  const theme = useRTGStore(state => state.theme);
  const globalCurrency = useRTGStore(state => state.currency || 'USD');

  // ── ESTADOS PERSISTENTES ──
  const [activePhase, setActivePhase] = useState(() => {
    try {
      return parseInt(localStorage.getItem('rtg_empire_active_phase') || '1', 10);
    } catch {
      return 1;
    }
  });

  const [subTab, setSubTab] = useState('roadmap'); // 'roadmap' | 'hard_assets' | 'cash_on_cash'

  // Activos duros
  const [hardAssets, setHardAssets] = useState(() => {
    try {
      const saved = localStorage.getItem('rtg_hard_assets');
      return saved ? JSON.parse(saved) : {
        fiatYield: 3000,
        gold: 1500,
        silver: 500,
        btc: 1000
      };
    } catch {
      return { fiatYield: 3000, gold: 1500, silver: 500, btc: 1000 };
    }
  });

  // Calculadora Cash-on-Cash
  const [cocInputs, setCocInputs] = useState(() => {
    try {
      const saved = localStorage.getItem('rtg_coc_inputs');
      return saved ? JSON.parse(saved) : {
        propertyPrice: 250000000,
        downPayment: 75000000,
        closingCosts: 8750000,
        monthlyGrossRent: 1800000,
        monthlyMortgage: 1100000,
        monthlyAdmin: 200000,
        monthlyTaxes: 100000,
        vacancyPct: 0.0833
      };
    } catch {
      return {
        propertyPrice: 250000000,
        downPayment: 75000000,
        closingCosts: 8750000,
        monthlyGrossRent: 1800000,
        monthlyMortgage: 1100000,
        monthlyAdmin: 200000,
        monthlyTaxes: 100000,
        vacancyPct: 0.0833
      };
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('rtg_empire_active_phase', String(activePhase));
    } catch (e) { console.warn(e); }
  }, [activePhase]);

  useEffect(() => {
    try {
      localStorage.setItem('rtg_hard_assets', JSON.stringify(hardAssets));
    } catch (e) { console.warn(e); }
  }, [hardAssets]);

  useEffect(() => {
    try {
      localStorage.setItem('rtg_coc_inputs', JSON.stringify(cocInputs));
    } catch (e) { console.warn(e); }
  }, [cocInputs]);

  // Cálculos reactivos
  const barbellMetrics = useMemo(() => {
    return calculateHardAssetsBreakdown(hardAssets);
  }, [hardAssets]);

  const cocMetrics = useMemo(() => {
    return calculateCashOnCash(cocInputs);
  }, [cocInputs]);

  // Formato monetario
  const formatMoney = (val) => {
    if (val === null || val === undefined || isNaN(val)) return '—';
    const num = Math.round(val);
    const sign = num < 0 ? '-' : '';
    return `${sign}$${Math.abs(num).toLocaleString('en-US')}`;
  };

  const getPhaseIcon = (iconName) => {
    switch (iconName) {
      case 'ShieldAlert': return <ShieldAlert size={16} />;
      case 'TrendingUp': return <TrendingUp size={16} />;
      case 'Lock': return <Lock size={16} />;
      case 'Home': return <Home size={16} />;
      case 'Zap': return <Zap size={16} />;
      default: return <Crown size={16} />;
    }
  };

  return (
    <div className="card animate-fadeUp" style={{ padding: '20px', marginBottom: '22px', border: '1px solid rgba(212,168,83,0.3)', background: 'linear-gradient(180deg, rgba(20,20,22,0.95) 0%, rgba(11,11,12,0.98) 100%)' }}>
      
      {/* ── ENCABEZADO ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <Crown size={20} color="var(--gold-mid)" />
            <span style={{ fontSize: '0.78rem', fontWeight: 800, letterSpacing: '0.12em', color: 'var(--gold-mid)', textTransform: 'uppercase' }}>
              ESCALERA DEL IMPERIO · GET RICH, STAY RICH
            </span>
          </div>
          <p style={{ fontSize: '0.68rem', color: 'var(--white-dim)', margin: 0 }}>
            Estrategia Macro: Deuda Cero → Motor Bastion AI → Activos Duros → Inmuebles.
          </p>
        </div>

        {/* Fase activa badge */}
        <div style={{ background: 'rgba(212,168,83,0.1)', border: '1px solid rgba(212,168,83,0.3)', borderRadius: '16px', padding: '4px 12px', fontSize: '0.65rem', color: 'var(--gold-light)', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span>Fase Actual:</span>
          <strong style={{ color: '#fff', textTransform: 'uppercase' }}>Fase {activePhase}</strong>
        </div>
      </div>

      {/* ── SUBTABS DE NAVEGACIÓN ── */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '10px', overflowX: 'auto' }}>
        {[
          { id: 'roadmap', label: 'Las 5 Fases' },
          { id: 'hard_assets', label: 'Bóveda Barbell (Activos Duros)' },
          { id: 'cash_on_cash', label: 'Calculadora Cash-on-Cash' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setSubTab(tab.id)}
            style={{
              background: subTab === tab.id ? 'var(--gold-mid)' : 'rgba(255,255,255,0.04)',
              color: subTab === tab.id ? '#0B0B0C' : 'var(--white-soft)',
              border: subTab === tab.id ? '1px solid var(--gold-light)' : '1px solid rgba(255,255,255,0.08)',
              borderRadius: '20px',
              padding: '6px 14px',
              fontSize: '0.68rem',
              fontWeight: subTab === tab.id ? 800 : 600,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'all 0.2s'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ════════════════════════════════════════════════════════════════════════
          VISTA 1: LAS 5 FASES DEL IMPERIO (ROADMAP INTERACTIVO)
      ════════════════════════════════════════════════════════════════════════ */}
      {subTab === 'roadmap' && (
        <div>
          {/* Stepper Horizontal de Fases */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '6px', marginBottom: '20px' }}>
            {EMPIRE_PHASES_META.map(p => {
              const isSelected = activePhase === p.phase;
              const isPast = activePhase > p.phase;

              return (
                <button
                  key={p.phase}
                  onClick={() => setActivePhase(p.phase)}
                  style={{
                    background: isSelected ? 'rgba(212,168,83,0.18)' : isPast ? 'rgba(52,211,153,0.1)' : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${isSelected ? 'var(--gold-mid)' : isPast ? '#34D399' : 'rgba(255,255,255,0.08)'}`,
                    borderRadius: '8px',
                    padding: '8px 4px',
                    cursor: 'pointer',
                    textAlign: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '4px',
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{ color: isSelected ? 'var(--gold-light)' : isPast ? '#34D399' : 'var(--white-dim)' }}>
                    {getPhaseIcon(p.icon)}
                  </div>
                  <span style={{ fontSize: '0.6rem', fontWeight: 800, color: isSelected ? 'var(--gold-light)' : isPast ? '#34D399' : 'var(--white-dim)' }}>
                    F{p.phase}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Tarjeta Detallada de la Fase Seleccionada */}
          {(() => {
            const current = EMPIRE_PHASES_META[activePhase] || EMPIRE_PHASES_META[0];
            return (
              <div style={{ background: 'rgba(0,0,0,0.35)', border: `1px solid ${current.color}`, borderRadius: 'var(--radius-md)', padding: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <div>
                    <span style={{ fontSize: '0.58rem', fontWeight: 800, color: current.color, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                      {current.focus}
                    </span>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#fff', margin: '2px 0 4px 0' }}>
                      {current.title}
                    </h4>
                    <p style={{ fontSize: '0.7rem', color: 'var(--white-dim)', margin: 0 }}>
                      {current.subtitle}
                    </p>
                  </div>

                  <span style={{
                    background: current.color,
                    color: '#000',
                    fontSize: '0.6rem',
                    fontWeight: 900,
                    padding: '3px 8px',
                    borderRadius: '4px'
                  }}>
                    ESTADO ACTUAL
                  </span>
                </div>

                {/* Mandamientos / Reglas de la Fase */}
                <div style={{ marginBottom: '14px' }}>
                  <span style={{ fontSize: '0.62rem', fontWeight: 700, color: 'var(--white-dim)', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                    Mandamientos de Ejecución:
                  </span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {current.rules.map((rule, idx) => (
                      <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.7rem', color: 'var(--white-soft)', lineHeight: 1.4 }}>
                        <CheckCircle2 size={14} color="#34D399" style={{ flexShrink: 0, marginTop: '2px' }} />
                        <span>{rule}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Anti-Regla (Lo que está prohibido en esta fase) */}
                <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '6px', padding: '10px', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                  <AlertTriangle size={15} color="#EF4444" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <span style={{ fontSize: '0.58rem', fontWeight: 800, color: '#EF4444', textTransform: 'uppercase', display: 'block' }}>
                      PROHIBICIÓN ESTRICTA:
                    </span>
                    <p style={{ fontSize: '0.68rem', color: 'var(--white-soft)', margin: 0 }}>
                      {current.antiRule}
                    </p>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════════
          VISTA 2: BÓVEDA BARBELL (PROTECCIÓN CON ACTIVOS DUROS)
      ════════════════════════════════════════════════════════════════════════ */}
      {subTab === 'hard_assets' && (
        <div>
          <p style={{ fontSize: '0.72rem', color: 'var(--white-dim)', marginBottom: '14px', lineHeight: 1.4 }}>
            Estrategia Antifrágil: El negocio genera flujo agresivo, y el 10%-20% de las utilidades se refugia en activos que los bancos centrales no pueden imprimir.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: '10px', marginBottom: '16px' }}>
            {/* Fiat Alto Rendimiento / CDT */}
            <div>
              <label style={{ display: 'block', fontSize: '0.6rem', fontWeight: 700, color: '#60A5FA', marginBottom: '4px', textTransform: 'uppercase' }}>
                Reserva Líquida / CDT ($)
              </label>
              <input
                type="number"
                className="input-luxury"
                value={hardAssets.fiatYield}
                onChange={e => setHardAssets({ ...hardAssets, fiatYield: parseFloat(e.target.value) || 0 })}
                style={{ width: '100%', borderColor: 'rgba(96,165,250,0.3)' }}
              />
            </div>

            {/* Oro Físico */}
            <div>
              <label style={{ display: 'block', fontSize: '0.6rem', fontWeight: 700, color: 'var(--gold-mid)', marginBottom: '4px', textTransform: 'uppercase' }}>
                Oro Físico ($)
              </label>
              <input
                type="number"
                className="input-luxury"
                value={hardAssets.gold}
                onChange={e => setHardAssets({ ...hardAssets, gold: parseFloat(e.target.value) || 0 })}
                style={{ width: '100%', borderColor: 'rgba(212,168,83,0.3)' }}
              />
            </div>

            {/* Plata Física */}
            <div>
              <label style={{ display: 'block', fontSize: '0.6rem', fontWeight: 700, color: '#E2E8F0', marginBottom: '4px', textTransform: 'uppercase' }}>
                Plata Física ($)
              </label>
              <input
                type="number"
                className="input-luxury"
                value={hardAssets.silver}
                onChange={e => setHardAssets({ ...hardAssets, silver: parseFloat(e.target.value) || 0 })}
                style={{ width: '100%', borderColor: 'rgba(226,232,240,0.3)' }}
              />
            </div>

            {/* Bitcoin */}
            <div>
              <label style={{ display: 'block', fontSize: '0.6rem', fontWeight: 700, color: '#F59E0B', marginBottom: '4px', textTransform: 'uppercase' }}>
                Bitcoin ($)
              </label>
              <input
                type="number"
                className="input-luxury"
                value={hardAssets.btc}
                onChange={e => setHardAssets({ ...hardAssets, btc: parseFloat(e.target.value) || 0 })}
                style={{ width: '100%', borderColor: 'rgba(245,158,11,0.3)' }}
              />
            </div>
          </div>

          {/* Radiografía de Distribución */}
          <div style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 'var(--radius-md)', padding: '14px', marginBottom: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <span style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--white-dim)', textTransform: 'uppercase' }}>
                Total en Protección Soberana:
              </span>
              <strong style={{ fontSize: '1.1rem', color: 'var(--gold-light)', fontFamily: 'var(--font-mono)' }}>
                {formatMoney(barbellMetrics.total)}
              </strong>
            </div>

            {/* Barra visual proporcional */}
            {barbellMetrics.total > 0 && (
              <div style={{ display: 'flex', height: '8px', borderRadius: '4px', overflow: 'hidden', marginBottom: '10px' }}>
                <div style={{ width: `${barbellMetrics.fiatPct}%`, background: '#60A5FA' }} title={`Líquido CDT: ${barbellMetrics.fiatPct}%`} />
                <div style={{ width: `${barbellMetrics.goldPct}%`, background: 'var(--gold-mid)' }} title={`Oro: ${barbellMetrics.goldPct}%`} />
                <div style={{ width: `${barbellMetrics.silverPct}%`, background: '#E2E8F0' }} title={`Plata: ${barbellMetrics.silverPct}%`} />
                <div style={{ width: `${barbellMetrics.btcPct}%`, background: '#F59E0B' }} title={`Bitcoin: ${barbellMetrics.btcPct}%`} />
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px', fontSize: '0.62rem', textAlign: 'center' }}>
              <div><span style={{ color: '#60A5FA' }}>Líquido:</span> <strong>{barbellMetrics.fiatPct}%</strong></div>
              <div><span style={{ color: 'var(--gold-mid)' }}>Oro:</span> <strong>{barbellMetrics.goldPct}%</strong></div>
              <div><span style={{ color: '#E2E8F0' }}>Plata:</span> <strong>{barbellMetrics.silverPct}%</strong></div>
              <div><span style={{ color: '#F59E0B' }}>BTC:</span> <strong>{barbellMetrics.btcPct}%</strong></div>
            </div>
          </div>

          {/* Feedback de la Regla del 70% */}
          <div style={{
            background: barbellMetrics.btcAlert ? 'rgba(239,68,68,0.1)' : 'rgba(52,211,153,0.1)',
            border: `1px solid ${barbellMetrics.btcAlert ? '#EF4444' : '#34D399'}`,
            borderRadius: '6px',
            padding: '10px',
            fontSize: '0.68rem',
            color: 'var(--white-soft)',
            lineHeight: 1.4
          }}>
            {barbellMetrics.summaryText}
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════════
          VISTA 3: CALCULADORA CASH-ON-CASH (INMUEBLES REALISTAS)
      ════════════════════════════════════════════════════════════════════════ */}
      {subTab === 'cash_on_cash' && (
        <div>
          <p style={{ fontSize: '0.72rem', color: 'var(--white-dim)', marginBottom: '14px', lineHeight: 1.4 }}>
            Evalúa si un inmueble en arriendo genera riqueza real o si la cuota del banco y los costos de Colombia te ahogan el flujo de caja.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.6rem', color: 'var(--white-dim)', marginBottom: '3px', textTransform: 'uppercase' }}>
                Precio Inmueble ($)
              </label>
              <input
                type="number"
                className="input-luxury"
                value={cocInputs.propertyPrice}
                onChange={e => setCocInputs({ ...cocInputs, propertyPrice: parseFloat(e.target.value) || 0 })}
                style={{ width: '100%' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.6rem', color: 'var(--white-dim)', marginBottom: '3px', textTransform: 'uppercase' }}>
                Cuota Inicial (ej. 30%) ($)
              </label>
              <input
                type="number"
                className="input-luxury"
                value={cocInputs.downPayment}
                onChange={e => setCocInputs({ ...cocInputs, downPayment: parseFloat(e.target.value) || 0 })}
                style={{ width: '100%' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.6rem', color: 'var(--white-dim)', marginBottom: '3px', textTransform: 'uppercase' }}>
                Gastos Escrituración (3%-4%) ($)
              </label>
              <input
                type="number"
                className="input-luxury"
                value={cocInputs.closingCosts}
                onChange={e => setCocInputs({ ...cocInputs, closingCosts: parseFloat(e.target.value) || 0 })}
                style={{ width: '100%' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.6rem', color: '#34D399', marginBottom: '3px', textTransform: 'uppercase' }}>
                Renta Mensual Bruta ($)
              </label>
              <input
                type="number"
                className="input-luxury"
                value={cocInputs.monthlyGrossRent}
                onChange={e => setCocInputs({ ...cocInputs, monthlyGrossRent: parseFloat(e.target.value) || 0 })}
                style={{ width: '100%', borderColor: 'rgba(52,211,153,0.3)' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.6rem', color: '#FB7185', marginBottom: '3px', textTransform: 'uppercase' }}>
                Cuota Hipotecaria Mes ($)
              </label>
              <input
                type="number"
                className="input-luxury"
                value={cocInputs.monthlyMortgage}
                onChange={e => setCocInputs({ ...cocInputs, monthlyMortgage: parseFloat(e.target.value) || 0 })}
                style={{ width: '100%', borderColor: 'rgba(251,113,133,0.3)' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.6rem', color: 'var(--white-dim)', marginBottom: '3px', textTransform: 'uppercase' }}>
                Admin + Predial + Seguro ($)
              </label>
              <input
                type="number"
                className="input-luxury"
                value={cocInputs.monthlyAdmin + cocInputs.monthlyTaxes}
                onChange={e => {
                  const val = parseFloat(e.target.value) || 0;
                  setCocInputs({ ...cocInputs, monthlyAdmin: val * 0.65, monthlyTaxes: val * 0.35 });
                }}
                style={{ width: '100%' }}
              />
            </div>
          </div>

          {/* Veredicto Cash-on-Cash Card */}
          <div style={{
            background: cocMetrics.cashOnCashPct >= 8 ? 'rgba(52,211,153,0.12)' : cocMetrics.cashOnCashPct >= 4 ? 'rgba(245,158,11,0.12)' : 'rgba(239,68,68,0.12)',
            border: `1px solid ${cocMetrics.verdictColor}`,
            borderRadius: 'var(--radius-md)',
            padding: '16px',
            marginBottom: '14px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{
                background: cocMetrics.verdictColor,
                color: '#000',
                fontSize: '0.65rem',
                fontWeight: 900,
                padding: '3px 8px',
                borderRadius: '4px'
              }}>
                {cocMetrics.verdict}
              </span>

              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '0.55rem', color: 'var(--white-dim)', display: 'block' }}>Rendimiento Cash-on-Cash</span>
                <span style={{ fontSize: '1.2rem', fontWeight: 900, color: cocMetrics.verdictColor, fontFamily: 'var(--font-mono)' }}>
                  {cocMetrics.cashOnCashPct}% / año
                </span>
              </div>
            </div>

            <p style={{ fontSize: '0.7rem', color: 'var(--white-soft)', margin: '0 0 10px 0', lineHeight: 1.4 }}>
              {cocMetrics.explanation}
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px', fontSize: '0.62rem', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '8px' }}>
              <div>Inversión Total: <strong>{formatMoney(cocMetrics.totalCashInvested)}</strong></div>
              <div>Flujo Neto Mes: <strong style={{ color: cocMetrics.netMonthlyCashflow >= 0 ? '#34D399' : '#EF4444' }}>{formatMoney(cocMetrics.netMonthlyCashflow)}</strong></div>
              <div>Flujo Neto Año: <strong style={{ color: cocMetrics.netAnnualCashflow >= 0 ? '#34D399' : '#EF4444' }}>{formatMoney(cocMetrics.netAnnualCashflow)}</strong></div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
