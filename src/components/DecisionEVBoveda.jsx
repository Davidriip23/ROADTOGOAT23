// src/components/DecisionEVBoveda.jsx — Bóveda de Decisiones & Valor Esperado (Bill Benter)
// ponytail: modular luxury component with pure deterministic calculations and localStorage persistence.

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Target, Scale, CheckCircle2, AlertTriangle, Shield, X, 
  HelpCircle, Sparkles, Plus, Trash2, ArrowRight, RotateCcw, 
  TrendingUp, Award, BarChart2, Calendar, DollarSign
} from 'lucide-react';
import { useRTGStore } from '../store/useRTGStore.js';
import { 
  calculateEVMetrics, 
  calculateSensitivity, 
  calculateCalibrationMetrics, 
  DEFAULT_EV_SETTINGS 
} from '../utils/evEngine.js';

const CATEGORIES = ['Negocio', 'Finanzas', 'Carrera', 'Aprendizaje', 'Salud', 'Relaciones', 'Personal'];

// Ejemplos precargados opcionales de la metodología Benter
const BENCHMARK_EXAMPLES = [
  {
    id: 'ex_1',
    date: '2026-10-20',
    title: 'Propuesta a medida para un cliente (4 h)',
    category: 'Negocio',
    p: 0.2,
    gain: 1200,
    loss: 0,
    cost: 100,
    ev: 140,
    evPessimistic: 20,
    pMin: 0.0833,
    cushion: 0.1167,
    riskPct: 0.02,
    kellySize: null,
    verdict: 'APUESTA',
    reviewDate: '2026-10-27',
    action: 'Hice',
    outcome: 'Éxito',
    realPnl: 1100,
    lesson: 'Cerró a la primera. Mi tasa de cierre real puede ser mayor a 20%: seguir midiendo.'
  },
  {
    id: 'ex_2',
    date: '2026-10-06',
    title: 'Anuncios pagos durante un mes',
    category: 'Negocio',
    p: 0.35,
    gain: 3000,
    loss: 900,
    cost: 150,
    ev: 315,
    evPessimistic: -75,
    pMin: 0.2692,
    cushion: 0.0808,
    riskPct: 0.21,
    kellySize: 0.03875,
    verdict: 'MARGEN FLACO',
    reviewDate: '2026-10-20',
    action: 'Hice',
    outcome: 'Fracaso',
    realPnl: -1050,
    lesson: 'El costo por lead salió el doble. Probar con presupuesto chico antes de escalar.'
  },
  {
    id: 'ex_3',
    date: '2026-10-12',
    title: 'Comprar curso de 1.500 para clientes',
    category: 'Aprendizaje',
    p: 0.15,
    gain: 4000,
    loss: 1500,
    cost: 60,
    ev: -735,
    evPessimistic: -1285,
    pMin: 0.2836,
    cushion: -0.1336,
    riskPct: 0.312,
    kellySize: 0,
    verdict: 'PASA',
    reviewDate: '',
    action: 'No hice',
    outcome: 'Sin dato',
    realPnl: 0,
    lesson: 'Pasé. Mejor usar ese tiempo prospectando directamente.'
  },
  {
    id: 'ex_4',
    date: '2026-10-26',
    title: 'Contratar desarrollador por 3 meses',
    category: 'Negocio',
    p: 0.7,
    gain: 12000,
    loss: 6000,
    cost: 500,
    ev: 6100,
    evPessimistic: 4300,
    pMin: 0.3611,
    cushion: 0.3389,
    riskPct: 1.3,
    kellySize: 0.05,
    verdict: 'REDUCE TAMAÑO',
    reviewDate: '2026-12-26',
    action: 'Pendiente',
    outcome: 'Pendiente',
    realPnl: null,
    lesson: 'Reducir a 1 mes de prueba para bajar el riesgo.'
  }
];

export default function DecisionEVBoveda() {
  const theme = useRTGStore(state => state.theme);
  const globalCurrency = useRTGStore(state => state.currency || 'COP');
  const isLight = theme === 'light';

  const formatDateDDMMYYYY = (raw) => {
    if (!raw || typeof raw !== 'string') return '';
    const iso = raw.split('T')[0];
    const parts = iso.split('-');
    if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
    return iso;
  };

  // ── ESTADOS PERSISTENTES ──
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('rtg_ev_settings');
      return saved ? JSON.parse(saved) : DEFAULT_EV_SETTINGS;
    } catch {
      return DEFAULT_EV_SETTINGS;
    }
  });

  const [decisions, setDecisions] = useState(() => {
    try {
      const saved = localStorage.getItem('rtg_ev_decisions');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('rtg_ev_settings', JSON.stringify(settings));
    } catch (e) {
      console.warn('Error saving EV settings', e);
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem('rtg_ev_decisions', JSON.stringify(decisions));
    } catch (e) {
      console.warn('Error saving EV decisions', e);
    }
  }, [decisions]);

  // ── NAVEGACIÓN INTERNA ──
  const [subTab, setSubTab] = useState('calc'); // 'calc' | 'journal' | 'panel' | 'settings'
  const [journalFilter, setJournalFilter] = useState('all'); // 'all' | 'pending' | 'closed'

  // ── INPUTS DE LA CALCULADORA ──
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Negocio');
  const [pInput, setPInput] = useState(0.20);
  const [gainInput, setGainInput] = useState('1200');
  const [lossInput, setLossInput] = useState('0');
  const [costInput, setCostInput] = useState('100');
  const [reviewDate, setReviewDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().split('T')[0];
  });
  const [showSavedFeedback, setShowSavedFeedback] = useState(false);

  // ── ESTADO PARA RESOLVER DECISIÓN ──
  const [resolvingId, setResolvingId] = useState(null);
  const [resolveAction, setResolveAction] = useState('Hice');
  const [resolveOutcome, setResolveOutcome] = useState('Éxito');
  const [resolvePnl, setResolvePnl] = useState('');
  const [resolveLesson, setResolveLesson] = useState('');

  // ── CÁLCULO EN TIEMPO REAL ──
  const activeMetrics = useMemo(() => {
    return calculateEVMetrics({
      p: pInput,
      gain: gainInput,
      loss: lossInput,
      cost: costInput
    }, settings);
  }, [pInput, gainInput, lossInput, costInput, settings]);

  const sensitivity = useMemo(() => {
    return calculateSensitivity({
      gain: gainInput,
      loss: lossInput,
      cost: costInput
    }, settings);
  }, [gainInput, lossInput, costInput, settings]);

  const calibration = useMemo(() => {
    return calculateCalibrationMetrics(decisions);
  }, [decisions]);

  // Formato monetario
  const formatMoney = (val) => {
    if (val === null || val === undefined || isNaN(val)) return '—';
    const num = Math.round(val);
    const sign = num < 0 ? '-' : '';
    const locale = globalCurrency === 'COP' ? 'es-CO' : globalCurrency === 'EUR' ? 'es-ES' : 'en-US';
    const symbol = globalCurrency === 'EUR' ? '€' : '$';
    return `${sign}${symbol}${Math.abs(num).toLocaleString(locale)} ${globalCurrency}`;
  };

  // ── GUARDAR DECISIÓN EN DIARIO ──
  const handleSaveDecision = (e) => {
    if (e) e.preventDefault();
    if (!title.trim()) return;

    const newDecision = {
      id: 'ev_' + Date.now(),
      date: new Date().toISOString().split('T')[0],
      title: title.trim(),
      category,
      p: activeMetrics.p,
      gain: activeMetrics.gain,
      loss: activeMetrics.loss,
      cost: activeMetrics.cost,
      ev: activeMetrics.ev,
      evPessimistic: activeMetrics.evPessimistic,
      pMin: activeMetrics.pMin,
      cushion: activeMetrics.cushion,
      riskPct: activeMetrics.riskPct,
      kellySize: activeMetrics.kellySize,
      verdict: activeMetrics.verdict,
      reviewDate,
      action: 'Pendiente',
      outcome: 'Pendiente',
      realPnl: null,
      lesson: ''
    };

    setDecisions([newDecision, ...decisions]);
    setShowSavedFeedback(true);
    setTimeout(() => setShowSavedFeedback(false), 2500);
    setTitle('');
  };

  // ── CERRAR/RESOLVER DECISIÓN ──
  const handleStartResolve = (dec) => {
    setResolvingId(dec.id);
    setResolveAction(dec.action === 'Pendiente' ? 'Hice' : dec.action);
    setResolveOutcome(dec.outcome === 'Pendiente' ? 'Éxito' : dec.outcome);
    setResolvePnl(dec.realPnl !== null ? String(dec.realPnl) : '');
    setResolveLesson(dec.lesson || '');
  };

  const handleCommitResolve = (id) => {
    setDecisions(decisions.map(d => {
      if (d.id !== id) return d;
      return {
        ...d,
        action: resolveAction,
        outcome: resolveAction === 'No hice' ? 'Sin dato' : resolveOutcome,
        realPnl: resolveAction === 'No hice' ? 0 : (parseFloat(resolvePnl) || 0),
        lesson: resolveLesson.trim()
      };
    }));
    setResolvingId(null);
  };

  const handleDeleteDecision = (id) => {
    if (window.confirm('¿Eliminar esta decisión del diario?')) {
      setDecisions(decisions.filter(d => d.id !== id));
    }
  };

  const handleLoadExamples = () => {
    if (window.confirm('¿Cargar las 4 decisiones maestras de ejemplo de Bill Benter?')) {
      setDecisions(BENCHMARK_EXAMPLES);
    }
  };

  // ── ESTILOS DINÁMICOS POR VEREDICTO ──
  const getVerdictStyle = (v) => {
    switch (v) {
      case 'APUESTA':
        return {
          bg: 'rgba(16, 185, 129, 0.12)',
          border: '#10B981',
          text: '#10B981',
          badgeBg: '#10B981',
          badgeText: '#000',
          icon: <CheckCircle2 size={18} />
        };
      case 'MARGEN FLACO':
        return {
          bg: 'rgba(245, 158, 11, 0.12)',
          border: '#F59E0B',
          text: '#F59E0B',
          badgeBg: '#F59E0B',
          badgeText: '#000',
          icon: <AlertTriangle size={18} />
        };
      case 'REDUCE TAMAÑO':
        return {
          bg: 'rgba(96, 165, 250, 0.12)',
          border: '#60A5FA',
          text: '#60A5FA',
          badgeBg: '#60A5FA',
          badgeText: '#000',
          icon: <Shield size={18} />
        };
      case 'PASA':
      default:
        return {
          bg: 'rgba(239, 68, 68, 0.12)',
          border: '#EF4444',
          text: '#EF4444',
          badgeBg: '#EF4444',
          badgeText: '#fff',
          icon: <X size={18} />
        };
    }
  };

  const activeVStyle = getVerdictStyle(activeMetrics.verdict);

  // Filtrado del diario
  const filteredDecisions = decisions.filter(d => {
    if (journalFilter === 'pending') return d.outcome === 'Pendiente';
    if (journalFilter === 'closed') return d.outcome !== 'Pendiente';
    return true;
  });

  return (
    <div className="card animate-fadeUp" style={{ padding: '20px', marginBottom: '22px', border: '1px solid rgba(212,168,83,0.3)', background: 'linear-gradient(180deg, rgba(20,20,22,0.95) 0%, rgba(11,11,12,0.98) 100%)' }}>
      
      {/* ── ENCABEZADO PRINCIPAL ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <Scale size={20} color="var(--gold-mid)" />
            <span style={{ fontSize: '0.78rem', fontWeight: 800, letterSpacing: '0.12em', color: 'var(--gold-mid)', textTransform: 'uppercase' }}>
              BÓVEDA DE DECISIONES & EV
            </span>
          </div>
          <p style={{ fontSize: '0.68rem', color: 'var(--white-dim)', margin: 0 }}>
            Método Bill Benter: calcula antes de actuar. Apuesta solo con ventaja matemática real.
          </p>
        </div>

        {/* Capital activo badge */}
        <div style={{ background: 'rgba(212,168,83,0.08)', border: '1px solid rgba(212,168,83,0.25)', borderRadius: '16px', padding: '4px 10px', fontSize: '0.65rem', color: 'var(--gold-light)' }}>
          Capital Riesgo: <strong>{formatMoney(settings.capital)}</strong> (Tope {Math.round(settings.maxRiskPct * 100)}%)
        </div>
      </div>

      {/* ── BARRA DE SUBTABS ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(125px, 1fr))', gap: '6px', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '10px' }}>
        {[
          { id: 'calc', label: 'Calculadora 30s', count: null },
          { id: 'journal', label: 'Diario', count: decisions.length },
          { id: 'panel', label: 'Calibración', count: null },
          { id: 'settings', label: 'Parámetros', count: null }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setSubTab(tab.id)}
            style={{
              background: subTab === tab.id ? 'var(--gold-mid)' : 'rgba(255,255,255,0.04)',
              color: subTab === tab.id ? '#0B0B0C' : 'var(--white-soft)',
              border: subTab === tab.id ? '1px solid var(--gold-light)' : '1px solid rgba(255,255,255,0.08)',
              borderRadius: '20px',
              padding: '7px 10px',
              fontSize: '0.68rem',
              fontWeight: subTab === tab.id ? 800 : 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              whiteSpace: 'nowrap',
              transition: 'all 0.2s'
            }}
          >
            {tab.label}
            {tab.count !== null && (
              <span style={{
                background: subTab === tab.id ? '#000' : 'rgba(212,168,83,0.3)',
                color: subTab === tab.id ? 'var(--gold-light)' : '#fff',
                fontSize: '0.58rem',
                padding: '1px 6px',
                borderRadius: '10px',
                fontWeight: 800
              }}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ════════════════════════════════════════════════════════════════════════
          VISTA 1: CALCULADORA RÁPIDA 30s
      ════════════════════════════════════════════════════════════════════════ */}
      {subTab === 'calc' && (
        <div>
          <form onSubmit={handleSaveDecision}>
            {/* Título de la decisión */}
            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.08em', color: 'var(--white-dim)', marginBottom: '6px', textTransform: 'uppercase' }}>
                ¿Cuál es la decisión o apuesta en juego?
              </label>
              <input
                className="input-luxury"
                placeholder="Ej: Campaña de anuncios para captar clientes (1 mes)"
                value={title}
                onChange={e => setTitle(e.target.value)}
                style={{ width: '100%' }}
                required
              />
            </div>

            {/* Categoría y Fecha */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.08em', color: 'var(--white-dim)', marginBottom: '6px', textTransform: 'uppercase' }}>
                  Categoría
                </label>
                <select
                  className="input-luxury"
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  style={{ width: '100%', background: '#161618', color: '#fff', cursor: 'pointer' }}
                >
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <label style={{ display: 'block', fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.08em', color: 'var(--white-dim)', textTransform: 'uppercase' }}>
                    Fecha de Revisión
                  </label>
                  {reviewDate && (
                    <span style={{ fontSize: '0.58rem', fontFamily: 'var(--font-mono)', color: 'var(--gold-light)', background: 'rgba(212,168,83,0.12)', border: '1px solid rgba(212,168,83,0.28)', borderRadius: '6px', padding: '1px 6px' }}>
                      {formatDateDDMMYYYY(reviewDate)}
                    </span>
                  )}
                </div>
                <input
                  type="date"
                  lang="es-CO"
                  className="input-luxury"
                  value={reviewDate}
                  onChange={e => setReviewDate(e.target.value)}
                  style={{ width: '100%', color: '#fff' }}
                />
              </div>
            </div>

            {/* Probabilidad Slider */}
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 'var(--radius-md)', padding: '14px', marginBottom: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--white-dim)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  p · Probabilidad Real de Éxito
                </span>
                <span style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--gold-light)', fontFamily: 'var(--font-mono)' }}>
                  {Math.round(pInput * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0.01"
                max="0.99"
                step="0.01"
                value={pInput}
                onChange={e => setPInput(parseFloat(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--gold-mid)', cursor: 'pointer' }}
              />
              <p style={{ fontSize: '0.58rem', color: 'var(--white-dim)', marginTop: '6px', margin: '6px 0 0' }}>
                ⚠️ Basada en datos históricos o tasa de cierre demostrada, no en optimismo emocional.
              </p>
            </div>

            {/* Triada de Capital (Ganancia, Pérdida, Costo) */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', gap: '10px', marginBottom: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.60rem', fontWeight: 700, color: '#34D399', marginBottom: '4px', textTransform: 'uppercase' }}>
                  Ganancia Neta ({globalCurrency})
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  className="input-luxury"
                  value={gainInput}
                  onChange={e => setGainInput(e.target.value)}
                  placeholder="1200"
                  style={{ width: '100%', borderColor: 'rgba(52,211,153,0.3)' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.60rem', fontWeight: 700, color: '#FB7185', marginBottom: '4px', textTransform: 'uppercase' }}>
                  Pérdida si falla ({globalCurrency})
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  className="input-luxury"
                  value={lossInput}
                  onChange={e => setLossInput(e.target.value)}
                  placeholder="0"
                  style={{ width: '100%', borderColor: 'rgba(251,113,133,0.3)' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.60rem', fontWeight: 700, color: 'var(--gold-mid)', marginBottom: '4px', textTransform: 'uppercase' }}>
                  Costo de intentar ({globalCurrency})
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  className="input-luxury"
                  value={costInput}
                  onChange={e => setCostInput(e.target.value)}
                  placeholder="100"
                  style={{ width: '100%', borderColor: 'rgba(212,168,83,0.3)' }}
                />
              </div>
            </div>

            {/* ── CARD HERO DE VEREDICTO ── */}
            <div style={{
              background: activeVStyle.bg,
              border: `1px solid ${activeVStyle.border}`,
              borderRadius: 'var(--radius-md)',
              padding: '16px',
              marginBottom: '16px',
              transition: 'all 0.3s'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ color: activeVStyle.text }}>{activeVStyle.icon}</span>
                  <span style={{
                    background: activeVStyle.badgeBg,
                    color: activeVStyle.badgeText,
                    fontSize: '0.72rem',
                    fontWeight: 900,
                    letterSpacing: '0.08em',
                    padding: '3px 10px',
                    borderRadius: '4px',
                    textTransform: 'uppercase'
                  }}>
                    {activeMetrics.verdict}
                  </span>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '0.58rem', color: 'var(--white-dim)', display: 'block', textTransform: 'uppercase' }}>Valor Esperado (EV)</span>
                  <span style={{
                    fontSize: '1.25rem',
                    fontWeight: 900,
                    fontFamily: 'var(--font-mono)',
                    color: activeMetrics.ev > 0 ? 'var(--gold-light)' : '#EF4444'
                  }}>
                    {activeMetrics.ev > 0 ? '+' : ''}{formatMoney(activeMetrics.ev)}
                  </span>
                </div>
              </div>

              <p style={{ fontSize: '0.72rem', color: 'var(--white-soft)', margin: '0 0 10px 0', lineHeight: 1.4 }}>
                {activeMetrics.explanation}
              </p>

              {activeMetrics.ev > 0 && (
                <div style={{ fontSize: '0.62rem', color: 'var(--gold-mid)', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '8px' }}>
                  ⚖️ <strong>Ley de los Grandes Números:</strong> Si repites decisiones idénticas 100 veces, promediarías un beneficio neto de <strong>{formatMoney(activeMetrics.ev * 100)}</strong>.
                </div>
              )}
            </div>

            {/* ── GRID DE MÉTRICAS ANALÍTICAS ── */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginBottom: '16px' }}>
              <div style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '8px', padding: '10px', textAlign: 'center' }}>
                <span style={{ fontSize: '0.55rem', color: 'var(--white-dim)', display: 'block', textTransform: 'uppercase' }}>EV Pesimista (-{Math.round(settings.pCut * 100)}pts)</span>
                <strong style={{ fontSize: '0.85rem', color: activeMetrics.evPessimistic > 0 ? '#34D399' : '#EF4444', fontFamily: 'var(--font-mono)' }}>
                  {formatMoney(activeMetrics.evPessimistic)}
                </strong>
              </div>

              <div style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '8px', padding: '10px', textAlign: 'center' }}>
                <span style={{ fontSize: '0.55rem', color: 'var(--white-dim)', display: 'block', textTransform: 'uppercase' }}>p mínima (EV = 0)</span>
                <strong style={{ fontSize: '0.85rem', color: 'var(--white-soft)', fontFamily: 'var(--font-mono)' }}>
                  {Math.round(activeMetrics.pMin * 100)}%
                </strong>
              </div>

              <div style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '8px', padding: '10px', textAlign: 'center' }}>
                <span style={{ fontSize: '0.55rem', color: 'var(--white-dim)', display: 'block', textTransform: 'uppercase' }}>Colchón de error</span>
                <strong style={{ fontSize: '0.85rem', color: activeMetrics.cushion > 0 ? '#34D399' : '#EF4444', fontFamily: 'var(--font-mono)' }}>
                  {activeMetrics.cushion > 0 ? '+' : ''}{(activeMetrics.cushion * 100).toFixed(1)}%
                </strong>
              </div>

              <div style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '8px', padding: '10px', textAlign: 'center' }}>
                <span style={{ fontSize: '0.55rem', color: 'var(--white-dim)', display: 'block', textTransform: 'uppercase' }}>Riesgo / Capital</span>
                <strong style={{ fontSize: '0.85rem', color: activeMetrics.riskPct <= settings.maxRiskPct ? 'var(--white-soft)' : '#FB7185', fontFamily: 'var(--font-mono)' }}>
                  {(activeMetrics.riskPct * 100).toFixed(1)}%
                </strong>
              </div>

              <div style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '8px', padding: '10px', textAlign: 'center' }}>
                <span style={{ fontSize: '0.55rem', color: 'var(--white-dim)', display: 'block', textTransform: 'uppercase' }}>Kelly Fraccional</span>
                <strong style={{ fontSize: '0.85rem', color: 'var(--gold-mid)', fontFamily: 'var(--font-mono)' }}>
                  {activeMetrics.kellySize !== null ? `${(activeMetrics.kellySize * 100).toFixed(2)}%` : 'n/a'}
                </strong>
              </div>

              <div style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '8px', padding: '10px', textAlign: 'center' }}>
                <span style={{ fontSize: '0.55rem', color: 'var(--white-dim)', display: 'block', textTransform: 'uppercase' }}>Capital en Riesgo</span>
                <strong style={{ fontSize: '0.85rem', color: '#FB7185', fontFamily: 'var(--font-mono)' }}>
                  {formatMoney(activeMetrics.riskAmount)}
                </strong>
              </div>
            </div>

            {/* Botón Guardar */}
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <button
                type="submit"
                className="btn-gold"
                style={{
                  flex: 1,
                  padding: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  fontWeight: 800,
                  fontSize: '0.75rem'
                }}
              >
                <Plus size={16} /> SELLAR EN EL DIARIO DE DECISIONES
              </button>

              {decisions.length === 0 && (
                <button
                  type="button"
                  onClick={handleLoadExamples}
                  className="btn-ghost"
                  style={{
                    padding: '14px 18px',
                    fontSize: '0.68rem',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap'
                  }}
                  title="Cargar los 4 ejemplos de Bill Benter"
                >
                  Cargar Ejemplos
                </button>
              )}
            </div>

            {showSavedFeedback && (
              <div style={{ marginTop: '10px', padding: '8px', borderRadius: '6px', background: 'rgba(16,185,129,0.15)', border: '1px solid #10B981', color: '#10B981', fontSize: '0.7rem', textAlign: 'center', fontWeight: 700 }}>
                ✓ Decisión registrada con éxito en tu Diario. Se auditará en la fecha de revisión.
              </div>
            )}
          </form>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════════
          VISTA 2: DIARIO DE DECISIONES (SEGUIMIENTO Y CIERRE)
      ════════════════════════════════════════════════════════════════════════ */}
      {subTab === 'journal' && (
        <div>
          {/* Filtros de estado */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <div style={{ display: 'flex', gap: '6px' }}>
              {[
                { id: 'all', label: 'Todas' },
                { id: 'pending', label: 'Pendientes' },
                { id: 'closed', label: 'Cerradas' }
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setJournalFilter(f.id)}
                  style={{
                    background: journalFilter === f.id ? 'rgba(212,168,83,0.2)' : 'none',
                    border: journalFilter === f.id ? '1px solid var(--gold-mid)' : '1px solid rgba(255,255,255,0.06)',
                    color: journalFilter === f.id ? 'var(--gold-light)' : 'var(--white-dim)',
                    borderRadius: '12px',
                    padding: '3px 10px',
                    fontSize: '0.62rem',
                    cursor: 'pointer',
                    fontWeight: 700
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {decisions.length === 0 && (
              <button
                onClick={handleLoadExamples}
                style={{ background: 'none', border: 'none', color: 'var(--gold-mid)', fontSize: '0.62rem', cursor: 'pointer', textDecoration: 'underline' }}
              >
                Cargar plantilla de ejemplo
              </button>
            )}
          </div>

          {filteredDecisions.length === 0 ? (
            <div style={{ padding: '30px 20px', textAlign: 'center', background: 'rgba(0,0,0,0.2)', borderRadius: 'var(--radius-md)', border: '1px dashed rgba(255,255,255,0.1)' }}>
              <Scale size={32} color="var(--gold-deep)" style={{ margin: '0 auto 10px auto', opacity: 0.5 }} />
              <p style={{ fontSize: '0.78rem', color: 'var(--white-soft)', margin: '0 0 6px 0', fontWeight: 600 }}>
                {journalFilter === 'all' ? 'Aún no has registrado decisiones.' : `No hay decisiones ${journalFilter === 'pending' ? 'pendientes' : 'cerradas'}.`}
              </p>
              <p style={{ fontSize: '0.65rem', color: 'var(--white-dim)', margin: '0 0 12px 0' }}>
                Usa la Calculadora antes de iniciar cualquier proyecto o gasto importante.
              </p>
              <button
                onClick={() => setSubTab('calc')}
                className="btn-gold"
                style={{ padding: '8px 16px', fontSize: '0.7rem' }}
              >
                Abrir Calculadora
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {filteredDecisions.map(d => {
                const vStyle = getVerdictStyle(d.verdict);
                const isResolving = resolvingId === d.id;

                return (
                  <div
                    key={d.id}
                    style={{
                      background: 'rgba(0,0,0,0.3)',
                      border: `1px solid ${d.outcome === 'Pendiente' ? 'rgba(212,168,83,0.25)' : 'rgba(255,255,255,0.08)'}`,
                      borderRadius: 'var(--radius-md)',
                      padding: '14px',
                      position: 'relative'
                    }}
                  >
                    {/* Header de tarjeta */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px', gap: '10px' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px', flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '0.58rem', background: 'rgba(255,255,255,0.06)', padding: '2px 6px', borderRadius: '4px', color: 'var(--white-dim)' }}>
                            {d.category}
                          </span>
                          <span style={{ fontSize: '0.58rem', color: 'var(--white-dim)' }}>
                            {formatDateDDMMYYYY(d.date)}
                          </span>
                          {d.reviewDate && (
                            <span style={{ fontSize: '0.58rem', color: 'var(--gold-mid)' }}>
                              • Rev: {formatDateDDMMYYYY(d.reviewDate)}
                            </span>
                          )}
                        </div>
                        <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff', margin: 0 }}>
                          {d.title}
                        </h4>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{
                          background: vStyle.badgeBg,
                          color: vStyle.badgeText,
                          fontSize: '0.6rem',
                          fontWeight: 900,
                          padding: '2px 8px',
                          borderRadius: '4px'
                        }}>
                          {d.verdict}
                        </span>
                        <button
                          onClick={() => handleDeleteDecision(d.id)}
                          style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.25)', cursor: 'pointer', padding: '2px' }}
                          title="Eliminar decisión"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    {/* Fila de parámetros numéricos */}
                    <div style={{ display: 'flex', gap: '12px', fontSize: '0.65rem', color: 'var(--white-dim)', marginBottom: '10px', flexWrap: 'wrap', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
                      <span>p: <strong style={{ color: 'var(--gold-light)' }}>{Math.round(d.p * 100)}%</strong></span>
                      <span>Ganancia: <strong style={{ color: '#34D399' }}>{formatMoney(d.gain)}</strong></span>
                      <span>Pérdida: <strong style={{ color: '#FB7185' }}>{formatMoney(d.loss)}</strong></span>
                      <span>Costo: <strong>{formatMoney(d.cost)}</strong></span>
                      <span>EV Estimado: <strong style={{ color: d.ev > 0 ? 'var(--gold-light)' : '#EF4444' }}>{formatMoney(d.ev)}</strong></span>
                    </div>

                    {/* Estado de Resolución */}
                    {d.outcome === 'Pendiente' ? (
                      <div>
                        {!isResolving ? (
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '0.65rem', color: '#F59E0B', display: 'flex', alignItems: 'center', gap: '4px' }}>
                              ⏳ Decisión en curso / Pendiente de resultado
                            </span>
                            <button
                              onClick={() => handleStartResolve(d)}
                              className="btn-gold"
                              style={{ padding: '6px 12px', fontSize: '0.62rem', fontWeight: 800, cursor: 'pointer' }}
                            >
                              Cerrar Ciclo & Registrar P&L
                            </button>
                          </div>
                        ) : (
                          <div style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid var(--gold-mid)', borderRadius: '8px', padding: '12px', marginTop: '8px' }}>
                            <p style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--gold-light)', margin: '0 0 10px 0', textTransform: 'uppercase' }}>
                              Cierre de Decisión (Cero Autoengaño)
                            </p>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
                              <div>
                                <label style={{ display: 'block', fontSize: '0.58rem', color: 'var(--white-dim)', marginBottom: '3px' }}>¿Qué hiciste?</label>
                                <select
                                  className="input-luxury"
                                  value={resolveAction}
                                  onChange={e => setResolveAction(e.target.value)}
                                  style={{ width: '100%', fontSize: '0.7rem', padding: '6px' }}
                                >
                                  <option value="Hice">Hice (Aposté)</option>
                                  <option value="No hice">No hice (Pasé)</option>
                                </select>
                              </div>

                              <div>
                                <label style={{ display: 'block', fontSize: '0.58rem', color: 'var(--white-dim)', marginBottom: '3px' }}>Resultado Real</label>
                                <select
                                  className="input-luxury"
                                  value={resolveOutcome}
                                  onChange={e => setResolveOutcome(e.target.value)}
                                  disabled={resolveAction === 'No hice'}
                                  style={{ width: '100%', fontSize: '0.7rem', padding: '6px' }}
                                >
                                  <option value="Éxito">Éxito</option>
                                  <option value="Fracaso">Fracaso</option>
                                </select>
                              </div>
                            </div>

                            {resolveAction === 'Hice' && (
                              <div style={{ marginBottom: '8px' }}>
                                <label style={{ display: 'block', fontSize: '0.58rem', color: 'var(--white-dim)', marginBottom: '3px' }}>P&L Real Obtenido ({globalCurrency} Neto)</label>
                                <input
                                  type="number"
                                  className="input-luxury"
                                  placeholder="Ej: 1100 o -1050"
                                  value={resolvePnl}
                                  onChange={e => setResolvePnl(e.target.value)}
                                  style={{ width: '100%', fontSize: '0.7rem', padding: '6px' }}
                                />
                              </div>
                            )}

                            <div style={{ marginBottom: '10px' }}>
                              <label style={{ display: 'block', fontSize: '0.58rem', color: 'var(--white-dim)', marginBottom: '3px' }}>Lección Aprendida</label>
                              <input
                                className="input-luxury"
                                placeholder="¿Qué descubriste de tu estimación de p o del mercado?"
                                value={resolveLesson}
                                onChange={e => setResolveLesson(e.target.value)}
                                style={{ width: '100%', fontSize: '0.7rem', padding: '6px' }}
                              />
                            </div>

                            <div style={{ display: 'flex', gap: '8px' }}>
                              <button
                                onClick={() => handleCommitResolve(d.id)}
                                className="btn-gold"
                                style={{ flex: 1, padding: '8px', fontSize: '0.65rem', fontWeight: 800, cursor: 'pointer' }}
                              >
                                Guardar Cierre
                              </button>
                              <button
                                onClick={() => setResolvingId(null)}
                                className="btn-ghost"
                                style={{ padding: '8px 12px', fontSize: '0.65rem', cursor: 'pointer' }}
                              >
                                Cancelar
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      /* Decisión Ya Cerrada */
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{
                            background: d.outcome === 'Éxito' ? 'rgba(52,211,153,0.2)' : d.outcome === 'Fracaso' ? 'rgba(239,68,68,0.2)' : 'rgba(255,255,255,0.1)',
                            color: d.outcome === 'Éxito' ? '#34D399' : d.outcome === 'Fracaso' ? '#EF4444' : 'var(--white-dim)',
                            padding: '2px 8px',
                            borderRadius: '4px',
                            fontSize: '0.62rem',
                            fontWeight: 800
                          }}>
                            {d.action}: {d.outcome}
                          </span>

                          {d.realPnl !== null && (
                            <span style={{ fontSize: '0.72rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: d.realPnl >= 0 ? '#34D399' : '#EF4444' }}>
                              P&L Real: {formatMoney(d.realPnl)}
                            </span>
                          )}
                        </div>

                        {d.lesson && (
                          <span style={{ fontSize: '0.62rem', fontStyle: 'italic', color: 'var(--white-dim)', maxWidth: '100%' }}>
                            "{d.lesson}"
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════════
          VISTA 3: PANEL DE CALIBRACIÓN & BRIER SCORE
      ════════════════════════════════════════════════════════════════════════ */}
      {subTab === 'panel' && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px', marginBottom: '16px' }}>
            {/* Disciplina de EV */}
            <div style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(212,168,83,0.2)', borderRadius: 'var(--radius-md)', padding: '12px' }}>
              <span style={{ fontSize: '0.58rem', color: 'var(--white-dim)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                Disciplina de EV
              </span>
              <div style={{ fontSize: '1.2rem', fontWeight: 900, color: 'var(--gold-light)', fontFamily: 'var(--font-mono)' }}>
                {calibration.disciplineScore !== null ? `${Math.round(calibration.disciplineScore * 100)}%` : '—'}
              </div>
              <span style={{ fontSize: '0.55rem', color: 'var(--white-dim)' }}>
                Veces que acataste el veredicto ({calibration.disciplineCount}/{calibration.disciplineTotal})
              </span>
            </div>

            {/* Brier Score */}
            <div style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(212,168,83,0.2)', borderRadius: 'var(--radius-md)', padding: '12px' }}>
              <span style={{ fontSize: '0.58rem', color: 'var(--white-dim)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                Brier Score
              </span>
              <div style={{ fontSize: '1.2rem', fontWeight: 900, color: calibration.brierScore !== null && calibration.brierScore <= 0.20 ? '#34D399' : '#F59E0B', fontFamily: 'var(--font-mono)' }}>
                {calibration.brierScore !== null ? calibration.brierScore.toFixed(3) : '—'}
              </div>
              <span style={{ fontSize: '0.55rem', color: 'var(--white-dim)' }}>
                {calibration.brierScore === null ? 'Requiere decisiones cerradas' : calibration.brierScore < 0.25 ? 'Mejor que azar (< 0.25)' : 'Calibrar estimación'}
              </span>
            </div>

            {/* Sesgo de Confianza */}
            <div style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(212,168,83,0.2)', borderRadius: 'var(--radius-md)', padding: '12px' }}>
              <span style={{ fontSize: '0.58rem', color: 'var(--white-dim)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                Sesgo de Confianza
              </span>
              <div style={{ fontSize: '1.2rem', fontWeight: 900, color: calibration.confidenceBias !== null && Math.abs(calibration.confidenceBias) < 0.1 ? '#34D399' : '#FB7185', fontFamily: 'var(--font-mono)' }}>
                {calibration.confidenceBias !== null ? `${calibration.confidenceBias > 0 ? '+' : ''}${(calibration.confidenceBias * 100).toFixed(1)}%` : '—'}
              </div>
              <span style={{ fontSize: '0.55rem', color: 'var(--white-dim)' }}>
                {calibration.confidenceBias === null ? 'Sin datos' : calibration.confidenceBias > 0.05 ? 'Sobreconfiado (p muy altas)' : calibration.confidenceBias < -0.05 ? 'Conservador (p muy bajas)' : 'Bien calibrado'}
              </span>
            </div>

            {/* P&L Real vs Esperado */}
            <div style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(212,168,83,0.2)', borderRadius: 'var(--radius-md)', padding: '12px' }}>
              <span style={{ fontSize: '0.58rem', color: 'var(--white-dim)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                P&L Real vs EV
              </span>
              <div style={{ fontSize: '1.2rem', fontWeight: 900, color: calibration.pnlDiff >= 0 ? '#34D399' : '#FB7185', fontFamily: 'var(--font-mono)' }}>
                {formatMoney(calibration.pnlDiff)}
              </div>
              <span style={{ fontSize: '0.55rem', color: 'var(--white-dim)' }}>
                Real: {formatMoney(calibration.realPnlClosed)} | EV: {formatMoney(calibration.expectedEVClosed)}
              </span>
            </div>
          </div>

          {/* Distribución de Veredictos emitidos */}
          <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 'var(--radius-md)', padding: '14px', marginBottom: '16px' }}>
            <span style={{ fontSize: '0.62rem', fontWeight: 700, color: 'var(--white-dim)', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: '10px' }}>
              Distribución de Veredictos Emitidos
            </span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', textAlign: 'center' }}>
              {['APUESTA', 'MARGEN FLACO', 'REDUCE TAMAÑO', 'PASA'].map(v => (
                <div key={v} style={{ padding: '8px', borderRadius: '6px', background: 'rgba(255,255,255,0.02)' }}>
                  <span style={{ fontSize: '0.55rem', color: 'var(--white-dim)', display: 'block' }}>{v}</span>
                  <strong style={{ fontSize: '1rem', color: getVerdictStyle(v).text, fontFamily: 'var(--font-mono)' }}>
                    {calibration.verdictCounts[v] || 0}
                  </strong>
                </div>
              ))}
            </div>
          </div>

          {/* Advertencia estadística */}
          <div style={{ fontSize: '0.62rem', color: 'var(--white-dim)', fontStyle: 'italic', lineHeight: 1.4, textAlign: 'center' }}>
            💡 <strong>Nota del Maestro Benter:</strong> Con menos de 30 decisiones cerradas, la diferencia entre lo esperado y lo real está dominada por la varianza a corto plazo. Juzga la calidad de tu proceso, no una decisión aislada.
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════════
          VISTA 4: AJUSTES DE RIESGO & PARÁMETROS
      ════════════════════════════════════════════════════════════════════════ */}
      {subTab === 'settings' && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.62rem', fontWeight: 700, color: 'var(--white-dim)', marginBottom: '4px', textTransform: 'uppercase' }}>
                Capital Disponible para Riesgo ({globalCurrency})
              </label>
              <input
                type="number"
                min="100"
                step="100"
                className="input-luxury"
                value={settings.capital}
                onChange={e => setSettings({ ...settings, capital: parseFloat(e.target.value) || 1000 })}
                style={{ width: '100%' }}
              />
              <span style={{ fontSize: '0.55rem', color: 'var(--white-dim)', display: 'block', marginTop: '2px' }}>
                El capital que puedes arriesgar sin que perder te saque del juego.
              </span>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.62rem', fontWeight: 700, color: 'var(--white-dim)', marginBottom: '4px', textTransform: 'uppercase' }}>
                Riesgo Máx por Decisión (%)
              </label>
              <input
                type="number"
                min="0.01"
                max="0.5"
                step="0.01"
                className="input-luxury"
                value={Math.round(settings.maxRiskPct * 100)}
                onChange={e => setSettings({ ...settings, maxRiskPct: (parseFloat(e.target.value) || 5) / 100 })}
                style={{ width: '100%' }}
              />
              <span style={{ fontSize: '0.55rem', color: 'var(--white-dim)', display: 'block', marginTop: '2px' }}>
                Tope de (Pérdida + Costo) / Capital. Recomendado: 2% a 5%.
              </span>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.62rem', fontWeight: 700, color: 'var(--white-dim)', marginBottom: '4px', textTransform: 'uppercase' }}>
                Recorte Pesimista de p (pts %)
              </label>
              <input
                type="number"
                min="0.05"
                max="0.30"
                step="0.01"
                className="input-luxury"
                value={Math.round(settings.pCut * 100)}
                onChange={e => setSettings({ ...settings, pCut: (parseFloat(e.target.value) || 10) / 100 })}
                style={{ width: '100%' }}
              />
              <span style={{ fontSize: '0.55rem', color: 'var(--white-dim)', display: 'block', marginTop: '2px' }}>
                Puntos porcentuales que se restan a tu p para probar el margen de error.
              </span>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.62rem', fontWeight: 700, color: 'var(--white-dim)', marginBottom: '4px', textTransform: 'uppercase' }}>
                Fracción de Kelly
              </label>
              <select
                className="input-luxury"
                value={settings.kellyFrac}
                onChange={e => setSettings({ ...settings, kellyFrac: parseFloat(e.target.value) })}
                style={{ width: '100%', background: '#161618', color: '#fff' }}
              >
                <option value={0.125}>1/8 Kelly (Ultra Conservador)</option>
                <option value={0.25}>1/4 Kelly (Recomendado Benter)</option>
                <option value={0.5}>1/2 Kelly (Moderado)</option>
                <option value={1.0}>Full Kelly (Agresivo)</option>
              </select>
              <span style={{ fontSize: '0.55rem', color: 'var(--white-dim)', display: 'block', marginTop: '2px' }}>
                Fracción para controlar la volatilidad del criterio de Kelly.
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '12px' }}>
            <button
              onClick={() => {
                if (window.confirm('¿Restaurar valores predeterminados de riesgo?')) {
                  setSettings(DEFAULT_EV_SETTINGS);
                }
              }}
              className="btn-ghost"
              style={{ fontSize: '0.65rem', padding: '6px 12px', cursor: 'pointer' }}
            >
              Restaurar Predeterminados
            </button>

            <span style={{ fontSize: '0.6rem', color: 'var(--gold-mid)' }}>
              ✓ Cambios guardados automáticamente en tu dispositivo.
            </span>
          </div>
        </div>
      )}

    </div>
  );
}
