// src/components/SpecGoalsModule.jsx — Módulo Metas SPEC (Select · Project · Expect · Collect)
import React, { useState, useEffect, useRef } from 'react';
import { Target, Play, Pause, RotateCcw, Plus, CheckCircle2, Archive, BarChart3, AlertCircle } from 'lucide-react';
import { useRTGStore } from '../store/useRTGStore.js';
import { getTodayKey } from '../hooks/useLocalStorage.js';
import {
  validateSpecGoalInput,
  computeSpecGoalMetrics
} from '../utils/specGoalsEngine.js';

const formatDateDMY = (iso) => iso && /^\d{4}-\d{2}-\d{2}/.test(iso) ? iso.slice(0, 10).split('-').reverse().join('/') : (iso || '');

export function SpecGoalsTodayQuickCard({ onGoToFullSpec }) {
  const lang = useRTGStore(s => s.lang) || 'es';
  const isEs = !lang.startsWith('en');
  const specGoals = useRTGStore(s => s.specGoals) || [];
  const specHabits = useRTGStore(s => s.specHabits) || [];
  const specLogs = useRTGStore(s => s.specLogs) || [];
  const specCheckins = useRTGStore(s => s.specCheckins) || [];
  const logSpecHabit = useRTGStore(s => s.logSpecHabit);
  const saveSpecExpectCheckin = useRTGStore(s => s.saveSpecExpectCheckin);

  const activeGoals = specGoals.filter(g => g.estado === 'activa');
  const todayDateStr = getTodayKey().replace('rtg_day_', '');

  if (activeGoals.length === 0) return null;

  return (
    <div className="card-gold animate-fadeUp" style={{ padding: '16px 18px', marginBottom: '20px', border: '1px solid rgba(212,168,83,0.3)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Target size={16} color="var(--gold-mid)" />
          <span className="label" style={{ color: 'var(--gold-mid)', fontSize: '0.62rem', letterSpacing: '0.1em' }}>
            {isEs ? 'METAS SPEC ACTIVAS · FLUJO DE 3 TOQUES' : 'ACTIVE SPEC GOALS · 3-TAP FLOW'}
          </span>
        </div>
        {onGoToFullSpec && (
          <button
            type="button"
            onClick={onGoToFullSpec}
            style={{ background: 'none', border: 'none', color: 'var(--gold-light)', fontSize: '0.62rem', cursor: 'pointer', textDecoration: 'underline', fontWeight: 700 }}
          >
            {isEs ? 'Ver métricas →' : 'Metrics →'}
          </button>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {activeGoals.map(goal => {
          const projectHabit = specHabits.find(h => h.goalId === goal.id && h.tipo === 'project');
          const collectHabit = specHabits.find(h => h.goalId === goal.id && h.tipo === 'collect');
          const metrics = computeSpecGoalMetrics({
            goal,
            habits: specHabits,
            logs: specLogs,
            checkins: specCheckins,
            todayDateStr
          });

          return (
            <div key={goal.id} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--black-border)', borderRadius: '12px', padding: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '6px' }}>
                <div>
                  <p style={{ margin: 0, fontSize: '0.82rem', fontWeight: 800, color: 'var(--white-soft)' }}>{goal.titulo}</p>
                  {goal.afirmacion && (
                    <p style={{ margin: '2px 0 0', fontSize: '0.68rem', color: 'var(--gold-mid)', fontStyle: 'italic' }}>
                      “{goal.afirmacion}”
                    </p>
                  )}
                </div>
                <span style={{ fontSize: '0.62rem', fontFamily: 'var(--font-mono)', fontWeight: 800, color: '#34D399', background: 'rgba(52,211,153,0.1)', padding: '3px 8px', borderRadius: '99px', whiteSpace: 'nowrap' }}>
                  {metrics.currentWeekCollect.actionsThisWeek}/{metrics.currentWeekCollect.target} {isEs ? 'sem' : 'wk'}
                </span>
              </div>

              {/* 3 toques: 1) Project, 2) Expect 1-5, 3) Collect +1 */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', marginTop: '8px' }}>
                <button
                  type="button"
                  aria-label={isEs ? 'Marcar Project cumplido hoy' : 'Mark Project done today'}
                  disabled={metrics.todayProjectDone}
                  onClick={() => projectHabit && logSpecHabit({ habitId: projectHabit.id, fecha: todayDateStr, cantidad: 3 })}
                  style={{
                    minHeight: '38px',
                    padding: '6px 12px',
                    borderRadius: '8px',
                    border: metrics.todayProjectDone ? '1px solid #34D399' : '1px solid var(--gold-mid)',
                    background: metrics.todayProjectDone ? 'rgba(52,211,153,0.12)' : 'rgba(212,168,83,0.08)',
                    color: metrics.todayProjectDone ? '#34D399' : 'var(--gold-light)',
                    fontSize: '0.66rem',
                    fontWeight: 800,
                    cursor: metrics.todayProjectDone ? 'default' : 'pointer'
                  }}
                >
                  {metrics.todayProjectDone ? '✓ Project (Hoy)' : '1. Project (3m)'}
                </button>

                <div
                  role="group"
                  aria-label={isEs ? 'Certeza Expect 1 a 5' : 'Expect certainty 1 to 5'}
                  style={{ display: 'flex', alignItems: 'center', gap: '3px', background: 'var(--black-void)', padding: '3px 6px', borderRadius: '8px', border: '1px solid var(--black-border)' }}
                >
                  <span style={{ fontSize: '0.56rem', color: 'var(--white-dim)', marginRight: '3px', fontWeight: 700 }}>Expect:</span>
                  {[1, 2, 3, 4, 5].map(val => (
                    <button
                      key={val}
                      type="button"
                      aria-label={`Expect ${val}`}
                      onClick={() => saveSpecExpectCheckin({ goalId: goal.id, fecha: todayDateStr, certeza: val })}
                      style={{
                        minWidth: '28px',
                        minHeight: '30px',
                        borderRadius: '6px',
                        border: metrics.todayExpect === val ? '1px solid var(--gold-mid)' : 'none',
                        background: metrics.todayExpect === val ? 'var(--gold-gradient)' : 'transparent',
                        color: metrics.todayExpect === val ? '#000' : 'var(--white-soft)',
                        fontSize: '0.68rem',
                        fontWeight: 800,
                        cursor: 'pointer'
                      }}
                    >
                      {val}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  aria-label={isEs ? 'Sumar 1 acción Collect' : 'Add 1 Collect action'}
                  onClick={() => collectHabit && logSpecHabit({ habitId: collectHabit.id, fecha: todayDateStr, cantidad: 1 })}
                  className="btn-gold"
                  style={{ minHeight: '38px', padding: '6px 12px', fontSize: '0.68rem', fontWeight: 900, marginLeft: 'auto' }}
                >
                  +1 {isEs ? 'Acción Collect' : 'Collect Action'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function SpecGoalsModule() {
  const lang = useRTGStore(s => s.lang) || 'es';
  const isEs = !lang.startsWith('en');

  const specGoals = useRTGStore(s => s.specGoals) || [];
  const specHabits = useRTGStore(s => s.specHabits) || [];
  const specLogs = useRTGStore(s => s.specLogs) || [];
  const specCheckins = useRTGStore(s => s.specCheckins) || [];
  const createSpecGoal = useRTGStore(s => s.createSpecGoal);
  const logSpecHabit = useRTGStore(s => s.logSpecHabit);
  const saveSpecExpectCheckin = useRTGStore(s => s.saveSpecExpectCheckin);
  const finalizeSpecGoal = useRTGStore(s => s.finalizeSpecGoal);

  const todayDateStr = getTodayKey().replace('rtg_day_', '');

  // Form Select
  const [showCreate, setShowCreate] = useState(specGoals.length === 0);
  const [titulo, setTitulo] = useState('');
  const [resultadoMedible, setResultadoMedible] = useState('');
  const [fechaLimite, setFechaLimite] = useState('');
  const [afirmacion, setAfirmacion] = useState('');
  const [metaSemanalCollect, setMetaSemanalCollect] = useState(5);

  // Temporizador Project (2 a 5 min)
  const [timerGoalId, setTimerGoalId] = useState(null);
  const [timerDurationMin, setTimerDurationMin] = useState(3);
  const [timerSecondsLeft, setTimerSecondsLeft] = useState(180);
  const [timerRunning, setTimerRunning] = useState(false);
  const [projectNotes, setProjectNotes] = useState({});
  const [collectNotes, setCollectNotes] = useState({});
  const [expandedMetricsId, setExpandedMetricsId] = useState(null);
  const [closingGoalId, setClosingGoalId] = useState(null);
  const [closeOutcome, setCloseOutcome] = useState('lograda');
  const [closeNote, setCloseNote] = useState('');

  const timerRef = useRef(null);

  useEffect(() => {
    if (!timerRunning) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }
    timerRef.current = setInterval(() => {
      setTimerSecondsLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          setTimerRunning(false);
          const pHabit = specHabits.find(h => h.goalId === timerGoalId && h.tipo === 'project');
          if (pHabit) {
            logSpecHabit({
              habitId: pHabit.id,
              fecha: todayDateStr,
              cantidad: timerDurationMin,
              nota: projectNotes[timerGoalId] || ''
            });
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [timerRunning, timerGoalId, timerDurationMin]);

  const validation = validateSpecGoalInput({ titulo, resultadoMedible, metaSemanalCollect }, lang);

  const handleCreate = (e) => {
    e.preventDefault();
    if (!validation.valid) return;
    const created = createSpecGoal({
      titulo,
      resultadoMedible,
      fechaLimite,
      afirmacion,
      metaSemanalCollect: validation.normalizedMetaSemanal
    });
    setTitulo('');
    setResultadoMedible('');
    setFechaLimite('');
    setAfirmacion('');
    setMetaSemanalCollect(5);
    setShowCreate(false);
    setExpandedMetricsId(created.id);
  };

  const activeGoals = specGoals.filter(g => g.estado === 'activa');
  const closedGoals = specGoals.filter(g => g.estado !== 'activa');

  return (
    <div className="animate-fadeIn" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Copy honesto obligatorio */}
      <div style={{ background: 'rgba(212,168,83,0.05)', border: '1px solid rgba(212,168,83,0.22)', borderRadius: '14px', padding: '14px 16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
          <span style={{ fontSize: '0.66rem', fontWeight: 900, color: 'var(--gold-light)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            🎯 {isEs ? 'MÉTODO SPEC (SELECT · PROJECT · EXPECT · COLLECT)' : 'SPEC METHOD (SELECT · PROJECT · EXPECT · COLLECT)'}
          </span>
          <button
            type="button"
            onClick={() => setShowCreate(!showCreate)}
            className="btn-gold"
            style={{ padding: '6px 12px', fontSize: '0.65rem', fontWeight: 800, minHeight: '36px' }}
          >
            {showCreate ? (isEs ? 'Cerrar formulario' : 'Close form') : (isEs ? '+ Nueva Meta SPEC' : '+ New SPEC Goal')}
          </button>
        </div>
        <p style={{ margin: 0, fontSize: '0.72rem', color: 'var(--white-dim)', lineHeight: 1.45 }}>
          {isEs
            ? 'Nota honesta: visualizar no garantiza resultados por sí solo. Project y Expect entrenan tu atención y claridad; el progreso real se mide por tus acciones concretas en Collect.'
            : 'Honest note: visualization alone does not guarantee outcomes. Project and Expect sharpen focus; real progress is measured by concrete actions in Collect.'}
        </p>
      </div>

      {/* 5.1 Crear Meta (Select) */}
      {showCreate && (
        <form onSubmit={handleCreate} className="card" style={{ padding: '18px', border: '1px solid var(--gold-mid)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h4 style={{ margin: 0, fontSize: '0.82rem', color: 'var(--gold-light)', fontWeight: 800, textTransform: 'uppercase' }}>
            1. Select — {isEs ? 'Definir Meta Concreta y Medible' : 'Define Concrete & Measurable Goal'}
          </h4>

          <div>
            <label htmlFor="spec-title" style={{ display: 'block', fontSize: '0.62rem', fontWeight: 700, color: 'var(--white-soft)', marginBottom: '4px' }}>
              {isEs ? 'Título de la meta *' : 'Goal Title *'}
            </label>
            <input
              id="spec-title"
              type="text"
              value={titulo}
              onChange={e => setTitulo(e.target.value)}
              placeholder={isEs ? 'Ej: Ganar un concurso de diseño o cerrar 5 clientes B2B' : 'E.g., Close 5 new enterprise clients this quarter'}
              className="input-luxury"
              required
            />
          </div>

          <div>
            <label htmlFor="spec-outcome" style={{ display: 'block', fontSize: '0.62rem', fontWeight: 700, color: 'var(--white-soft)', marginBottom: '4px' }}>
              {isEs ? 'Resultado medible (¿cómo sabrás que lo lograste?) *' : 'Measurable outcome (how will you know you achieved it?) *'}
            </label>
            <input
              id="spec-outcome"
              type="text"
              value={resultadoMedible}
              onChange={e => setResultadoMedible(e.target.value)}
              placeholder={isEs ? 'Ej: Recibir transferencia inicial de 5 contratos firmados' : 'E.g., 5 signed agreements and first payment received'}
              className="input-luxury"
              required
            />
          </div>

          {validation.isVague && (
            <div role="alert" style={{ background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.35)', borderRadius: '10px', padding: '10px 12px', display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
              <AlertCircle size={16} color="#FBBF24" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div style={{ fontSize: '0.68rem', color: '#FDE68A', lineHeight: 1.4 }}>
                {validation.warnings.map((w, idx) => (
                  <p key={idx} style={{ margin: idx === 0 ? 0 : '4px 0 0' }}>{w}</p>
                ))}
              </div>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div>
              <label htmlFor="spec-weekly" style={{ display: 'block', fontSize: '0.62rem', fontWeight: 700, color: '#34D399', marginBottom: '4px' }}>
                {isEs ? 'Meta semanal Collect (acciones) *' : 'Weekly Collect target *'}
              </label>
              <input
                id="spec-weekly"
                type="number"
                min={1}
                max={100}
                value={metaSemanalCollect}
                onChange={e => setMetaSemanalCollect(e.target.value)}
                className="input-luxury"
                required
              />
            </div>
            <div>
              <label htmlFor="spec-deadline" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', fontSize: '0.62rem', fontWeight: 700, color: 'var(--white-dim)', marginBottom: '4px' }}>
                <span>{isEs ? 'Fecha límite (DD/MM/AAAA)' : 'Deadline (DD/MM/YYYY)'}</span>
                {fechaLimite && (
                  <span style={{ fontSize: '0.58rem', fontFamily: 'var(--font-mono)', color: 'var(--gold-light)', background: 'rgba(212,168,83,0.12)', border: '1px solid rgba(212,168,83,0.3)', padding: '1px 6px', borderRadius: '99px' }}>
                    {formatDateDMY(fechaLimite)}
                  </span>
                )}
              </label>
              <input
                id="spec-deadline"
                type="date"
                lang="es-CO"
                value={fechaLimite}
                onChange={e => setFechaLimite(e.target.value)}
                className="input-luxury"
              />
            </div>
          </div>

          <div>
            <label htmlFor="spec-affirmation" style={{ display: 'block', fontSize: '0.62rem', fontWeight: 700, color: 'var(--gold-mid)', marginBottom: '4px' }}>
              {isEs ? 'Frase de enfoque para Expect (opcional)' : 'Focus statement for Expect (optional)'}
            </label>
            <input
              id="spec-affirmation"
              type="text"
              value={afirmacion}
              onChange={e => setAfirmacion(e.target.value)}
              placeholder={isEs ? 'Ej: Ejecuto cada propuesta con claridad y constancia.' : 'E.g., I execute every outreach with clarity and consistency.'}
              className="input-luxury"
            />
          </div>

          <button type="submit" className="btn-gold" style={{ padding: '12px', fontSize: '0.75rem', fontWeight: 900, minHeight: '44px' }}>
            {isEs ? 'CREAR META Y GENERAR HÁBITOS PROJECT + COLLECT' : 'CREATE GOAL & GENERATE PROJECT + COLLECT HABITS'}
          </button>
        </form>
      )}

      {/* 5.2 Lista de Metas Activas: Hoy + Métricas + Cierre */}
      {activeGoals.length === 0 && !showCreate && (
        <div className="card" style={{ padding: '24px', textAlign: 'center', color: 'var(--white-dim)', fontSize: '0.75rem' }}>
          {isEs ? 'No tienes Metas SPEC activas. Crea una para activar sus hábitos Project y Collect.' : 'No active SPEC Goals yet. Create one to start tracking Project and Collect.'}
        </div>
      )}

      {activeGoals.map(goal => {
        const projectHabit = specHabits.find(h => h.goalId === goal.id && h.tipo === 'project');
        const collectHabit = specHabits.find(h => h.goalId === goal.id && h.tipo === 'collect');
        const m = computeSpecGoalMetrics({
          goal,
          habits: specHabits,
          logs: specLogs,
          checkins: specCheckins,
          todayDateStr
        });
        const isDeadlineReached = Boolean(goal.fechaLimite && goal.fechaLimite <= todayDateStr);
        const showMetrics = expandedMetricsId === goal.id;
        const isTimerThisGoal = timerGoalId === goal.id;
        const maxBar = Math.max(goal.metaSemanalCollect, ...m.weeklySeries.map(w => w.actions), 1);

        return (
          <div key={goal.id} className="card" style={{ padding: '18px', border: '1px solid rgba(212,168,83,0.28)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
              <div>
                <h4 style={{ margin: '0 0 4px', fontSize: '0.92rem', fontWeight: 800, color: 'var(--gold-light)' }}>
                  {goal.titulo}
                </h4>
                <p style={{ margin: 0, fontSize: '0.72rem', color: 'var(--white-soft)' }}>
                  <strong>{isEs ? 'Resultado medible:' : 'Outcome:'}</strong> {goal.resultadoMedible}
                </p>
                {goal.fechaLimite && (
                  <p style={{ margin: '4px 0 0', fontSize: '0.62rem', color: isDeadlineReached ? '#FBBF24' : 'var(--white-dim)' }}>
                    {isEs ? 'Fecha límite:' : 'Deadline:'} {formatDateDMY(goal.fechaLimite)} {isDeadlineReached ? (isEs ? '· Fecha alcanzada, puedes evaluar el cierre' : '· Reached, ready to review') : ''}
                  </p>
                )}
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  type="button"
                  onClick={() => setExpandedMetricsId(showMetrics ? null : goal.id)}
                  aria-label={isEs ? 'Mostrar resumen y métricas' : 'Toggle metrics'}
                  style={{ minHeight: '38px', padding: '6px 10px', borderRadius: '8px', border: '1px solid var(--black-border)', background: 'rgba(255,255,255,0.03)', color: 'var(--gold-mid)', fontSize: '0.65rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  <BarChart3 size={14} /> {isEs ? 'Métricas' : 'Metrics'}
                </button>
                <button
                  type="button"
                  onClick={() => { setClosingGoalId(closingGoalId === goal.id ? null : goal.id); setCloseOutcome('lograda'); setCloseNote(''); }}
                  aria-label={isEs ? 'Cerrar o archivar meta' : 'Close or archive goal'}
                  style={{ minHeight: '38px', padding: '6px 10px', borderRadius: '8px', border: '1px solid var(--black-border)', background: 'rgba(255,255,255,0.03)', color: 'var(--white-dim)', fontSize: '0.65rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  <Archive size={14} /> {isEs ? 'Cerrar' : 'Close'}
                </button>
              </div>
            </div>

            {/* 1. PROJECT (Hábito diario 2-5 min + Temporizador + Nota opcional) */}
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--black-border)', borderRadius: '12px', padding: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
                <div>
                  <span style={{ fontSize: '0.65rem', fontWeight: 900, color: '#A78BFA', letterSpacing: '0.06em' }}>
                    2. PROJECT · {isEs ? 'VISUALIZACIÓN DIARIA (2–5 MIN)' : 'DAILY VISUALIZATION (2–5 MIN)'}
                  </span>
                  <span style={{ marginLeft: '8px', fontSize: '0.6rem', color: 'var(--white-dim)' }}>
                    🔥 {isEs ? 'Racha:' : 'Streak:'} {m.projectStreak}d
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  {[2, 3, 5].map(mins => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => {
                        setTimerGoalId(goal.id);
                        setTimerDurationMin(mins);
                        setTimerSecondsLeft(mins * 60);
                        setTimerRunning(false);
                      }}
                      style={{
                        minHeight: '32px',
                        padding: '4px 8px',
                        borderRadius: '6px',
                        border: isTimerThisGoal && timerDurationMin === mins ? '1px solid #A78BFA' : '1px solid var(--black-border)',
                        background: isTimerThisGoal && timerDurationMin === mins ? 'rgba(167,139,250,0.15)' : 'transparent',
                        color: 'var(--white-soft)',
                        fontSize: '0.62rem',
                        cursor: 'pointer'
                      }}
                    >
                      {mins}m
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      if (!isTimerThisGoal) {
                        setTimerGoalId(goal.id);
                        setTimerDurationMin(3);
                        setTimerSecondsLeft(180);
                        setTimerRunning(true);
                      } else {
                        setTimerRunning(!timerRunning);
                      }
                    }}
                    style={{ minHeight: '36px', padding: '6px 10px', borderRadius: '8px', border: '1px solid #A78BFA', background: 'rgba(167,139,250,0.12)', color: '#DDD6FE', fontSize: '0.65rem', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                  >
                    {isTimerThisGoal && timerRunning ? <Pause size={13} /> : <Play size={13} />}
                    {isTimerThisGoal
                      ? `${String(Math.floor(timerSecondsLeft / 60)).padStart(2, '0')}:${String(timerSecondsLeft % 60).padStart(2, '0')}`
                      : (isEs ? 'Temporizador' : 'Timer')}
                  </button>
                  <button
                    type="button"
                    disabled={m.todayProjectDone}
                    onClick={() => projectHabit && logSpecHabit({
                      habitId: projectHabit.id,
                      fecha: todayDateStr,
                      cantidad: timerDurationMin,
                      nota: projectNotes[goal.id] || ''
                    })}
                    style={{
                      minHeight: '36px',
                      padding: '6px 12px',
                      borderRadius: '8px',
                      border: 'none',
                      background: m.todayProjectDone ? 'rgba(52,211,153,0.2)' : '#A78BFA',
                      color: m.todayProjectDone ? '#34D399' : '#000',
                      fontSize: '0.66rem',
                      fontWeight: 900,
                      cursor: m.todayProjectDone ? 'default' : 'pointer'
                    }}
                  >
                    {m.todayProjectDone ? (isEs ? '✓ Cumplido hoy' : '✓ Done today') : (isEs ? 'Marcar cumplido' : 'Mark done')}
                  </button>
                </div>
              </div>
              <input
                type="text"
                value={projectNotes[goal.id] || ''}
                onChange={e => setProjectNotes(prev => ({ ...prev, [goal.id]: e.target.value }))}
                placeholder={isEs ? 'Nota opcional de enfoque (qué obstáculo o paso viste con claridad)...' : 'Optional focus note...'}
                className="input-luxury"
                style={{ fontSize: '0.68rem', padding: '7px 10px' }}
              />
            </div>

            {/* 2. EXPECT (Check-in informativo 1-5 sin juicio) */}
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--black-border)', borderRadius: '12px', padding: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                <div>
                  <span style={{ fontSize: '0.65rem', fontWeight: 900, color: 'var(--gold-mid)', letterSpacing: '0.06em', display: 'block' }}>
                    3. EXPECT · {isEs ? 'CERTEZA PERCIBIDA HOY (1 A 5 · SOLO INFORMATIVO)' : 'TODAY CERTAINTY (1–5 · INFORMATIONAL ONLY)'}
                  </span>
                  {goal.afirmacion && (
                    <span style={{ fontSize: '0.72rem', color: 'var(--white-soft)', fontStyle: 'italic' }}>
                      “{goal.afirmacion}”
                    </span>
                  )}
                </div>
                <div role="group" aria-label={isEs ? 'Selector de certeza 1 a 5' : 'Certainty selector 1 to 5'} style={{ display: 'flex', gap: '6px' }}>
                  {[1, 2, 3, 4, 5].map(val => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => saveSpecExpectCheckin({ goalId: goal.id, fecha: todayDateStr, certeza: val })}
                      style={{
                        minWidth: '38px',
                        minHeight: '38px',
                        borderRadius: '8px',
                        border: m.todayExpect === val ? '1.5px solid var(--gold-mid)' : '1px solid var(--black-border)',
                        background: m.todayExpect === val ? 'var(--gold-gradient)' : 'var(--black-void)',
                        color: m.todayExpect === val ? '#000' : 'var(--white-soft)',
                        fontWeight: 900,
                        fontSize: '0.78rem',
                        cursor: 'pointer'
                      }}
                    >
                      {val}
                    </button>
                  ))}
                </div>
              </div>
              {m.todayExpect !== null && (
                <p style={{ margin: '6px 0 0', fontSize: '0.64rem', color: 'var(--white-dim)' }}>
                  {isEs
                    ? `Registro guardado (${m.todayExpect}/5). Este dato es únicamente de observación personal.`
                    : `Recorded (${m.todayExpect}/5). Observational data point only.`}
                </p>
              )}
            </div>

            {/* 3. COLLECT (Métrica Principal: Acciones concretas de la semana) */}
            <div style={{ background: 'rgba(52,211,153,0.05)', border: '1px solid rgba(52,211,153,0.28)', borderRadius: '12px', padding: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', gap: '8px' }}>
                <div>
                  <span style={{ fontSize: '0.65rem', fontWeight: 900, color: '#34D399', letterSpacing: '0.06em', display: 'block' }}>
                    4. COLLECT · {isEs ? 'MÉTRICA PRINCIPAL DE ACCIÓN' : 'PRIMARY ACTION METRIC'}
                  </span>
                  <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--white-soft)' }}>
                    {isEs
                      ? `${m.currentWeekCollect.actionsThisWeek} de ${m.currentWeekCollect.target} esta semana`
                      : `${m.currentWeekCollect.actionsThisWeek} of ${m.currentWeekCollect.target} this week`}
                    <span style={{ fontSize: '0.62rem', color: 'var(--white-dim)', marginLeft: '8px' }}>
                      ({isEs ? 'Racha semanal:' : 'Weekly streak:'} {m.collectWeeklyStreak})
                    </span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!collectHabit) return;
                    logSpecHabit({
                      habitId: collectHabit.id,
                      fecha: todayDateStr,
                      cantidad: 1,
                      nota: collectNotes[goal.id] || ''
                    });
                    setCollectNotes(prev => ({ ...prev, [goal.id]: '' }));
                  }}
                  className="btn-gold"
                  style={{ minHeight: '42px', padding: '8px 16px', fontSize: '0.74rem', fontWeight: 900 }}
                >
                  +1 {isEs ? 'Acción' : 'Action'}
                </button>
              </div>

              <div style={{ height: '7px', background: 'var(--black-void)', borderRadius: '99px', overflow: 'hidden', marginBottom: '8px' }}>
                <div style={{ width: `${m.currentWeekCollect.pct}%`, height: '100%', background: '#34D399', transition: 'width 0.3s ease' }} />
              </div>

              <input
                type="text"
                value={collectNotes[goal.id] || ''}
                onChange={e => setCollectNotes(prev => ({ ...prev, [goal.id]: e.target.value }))}
                placeholder={isEs ? 'Nota opcional antes de pulsar +1 (ej: envié propuesta a clínica X)...' : 'Optional action note before tapping +1...'}
                className="input-luxury"
                style={{ fontSize: '0.68rem', padding: '7px 10px' }}
              />
            </div>

            {/* 5.3 Resumen y Métricas */}
            {showMetrics && (
              <div className="animate-fadeIn" style={{ background: '#07070A', border: '1px solid var(--black-border)', borderRadius: '12px', padding: '14px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', textAlign: 'center' }}>
                  <div style={{ background: 'rgba(255,255,255,0.02)', padding: '8px', borderRadius: '8px' }}>
                    <span style={{ fontSize: '0.54rem', color: 'var(--white-dim)', display: 'block' }}>PROJECT (30D)</span>
                    <strong style={{ fontSize: '0.92rem', color: '#A78BFA', fontFamily: 'var(--font-mono)' }}>{m.projectPctLast30}%</strong>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.02)', padding: '8px', borderRadius: '8px' }}>
                    <span style={{ fontSize: '0.54rem', color: 'var(--white-dim)', display: 'block' }}>{isEs ? 'RACHA PROJECT' : 'PROJECT STREAK'}</span>
                    <strong style={{ fontSize: '0.92rem', color: 'var(--gold-light)', fontFamily: 'var(--font-mono)' }}>{m.projectStreak}d</strong>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.02)', padding: '8px', borderRadius: '8px' }}>
                    <span style={{ fontSize: '0.54rem', color: 'var(--white-dim)', display: 'block' }}>{isEs ? 'SEMANAS COLLECT' : 'COLLECT WEEKS'}</span>
                    <strong style={{ fontSize: '0.92rem', color: '#34D399', fontFamily: 'var(--font-mono)' }}>{m.collectWeeklyStreak}w</strong>
                  </div>
                </div>

                {/* Gráfico simple de barras: Acciones Collect por semana vs meta */}
                <div>
                  <span style={{ fontSize: '0.6rem', fontWeight: 800, color: '#34D399', display: 'block', marginBottom: '6px' }}>
                    📊 {isEs ? `ACCIONES COLLECT POR SEMANA (META: ${goal.metaSemanalCollect})` : `WEEKLY COLLECT ACTIONS (TARGET: ${goal.metaSemanalCollect})`}
                  </span>
                  <svg viewBox="0 0 260 90" width="100%" height="90" role="img" aria-label="Gráfico semanal Collect">
                    {/* Línea punteada de meta */}
                    {(() => {
                      const targetY = 72 - (goal.metaSemanalCollect / maxBar) * 56;
                      return (
                        <line x1="8" y1={targetY} x2="252" y2={targetY} stroke="rgba(212,168,83,0.55)" strokeDasharray="3 3" strokeWidth="1" />
                      );
                    })()}
                    {m.weeklySeries.map((wk, idx) => {
                      const barH = (wk.actions / maxBar) * 56;
                      const x = 16 + idx * 40;
                      const y = 72 - barH;
                      const met = wk.actions >= wk.target;
                      return (
                        <g key={wk.weekStart}>
                          <rect x={x} y={y} width="22" height={Math.max(2, barH)} rx="4" fill={met ? '#34D399' : 'rgba(96,165,250,0.65)'} />
                          <text x={x + 11} y={Math.max(10, y - 4)} textAnchor="middle" fill="#F5E6C8" fontSize="8" fontWeight="700">{wk.actions}</text>
                          <text x={x + 11} y="85" textAnchor="middle" fill="#888" fontSize="7">{wk.label}</text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Línea simple de tendencia de Expect (1 a 5, sin juicio) */}
                <div>
                  <span style={{ fontSize: '0.6rem', fontWeight: 800, color: 'var(--gold-mid)', display: 'block', marginBottom: '6px' }}>
                    📈 {isEs ? 'TENDENCIA DE CERTEZA EXPECT (1–5 · OBSERVACIONAL)' : 'EXPECT CERTAINTY TREND (1–5 · OBSERVATIONAL)'}
                  </span>
                  {m.certaintySeries.length < 2 ? (
                    <p style={{ margin: 0, fontSize: '0.66rem', color: 'var(--white-dim)' }}>
                      {isEs ? 'Registra al menos 2 días de Expect para ver la línea temporal.' : 'Log at least 2 days of Expect to view the trend line.'}
                    </p>
                  ) : (
                    <svg viewBox="0 0 260 65" width="100%" height="65" role="img" aria-label="Tendencia de certeza Expect">
                      {(() => {
                        const pts = m.certaintySeries.map((c, idx) => {
                          const x = 14 + (idx / Math.max(1, m.certaintySeries.length - 1)) * 232;
                          const y = 52 - ((c.certeza - 1) / 4) * 40;
                          return `${x},${y}`;
                        }).join(' ');
                        return (
                          <>
                            <polyline fill="none" stroke="#D4A853" strokeWidth="2" points={pts} />
                            {m.certaintySeries.map((c, idx) => {
                              const x = 14 + (idx / Math.max(1, m.certaintySeries.length - 1)) * 232;
                              const y = 52 - ((c.certeza - 1) / 4) * 40;
                              return <circle key={c.fecha} cx={x} cy={y} r="3" fill="#FFE8A3" />;
                            })}
                          </>
                        );
                      })()}
                    </svg>
                  )}
                </div>
              </div>
            )}

            {/* 5.4 Flujo de Cierre de Meta */}
            {closingGoalId === goal.id && (
              <div className="animate-fadeIn" style={{ background: 'rgba(212,168,83,0.06)', border: '1px solid var(--gold-mid)', borderRadius: '12px', padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <h5 style={{ margin: 0, fontSize: '0.76rem', color: 'var(--gold-light)', fontWeight: 800 }}>
                  {isEs ? 'Cierre y Aprendizaje de la Meta SPEC' : 'SPEC Goal Closure & Summary'}
                </h5>
                <p style={{ margin: 0, fontSize: '0.68rem', color: 'var(--white-soft)', lineHeight: 1.4 }}>
                  {isEs
                    ? `Tus datos acumulados: ${m.totalCollectActions} acciones Collect · ${m.totalProjectDays} días de Project (${m.totalProjectMinutes} min) · Certeza media: ${m.avgCertainty ?? '—'}/5.`
                    : `Your data: ${m.totalCollectActions} Collect actions · ${m.totalProjectDays} Project days (${m.totalProjectMinutes} min) · Avg certainty: ${m.avgCertainty ?? '—'}/5.`}
                </p>
                <div style={{ display: 'flex', gap: '6px' }}>
                  {[
                    { id: 'lograda', label: isEs ? '✓ Lograda' : '✓ Achieved' },
                    { id: 'no_lograda', label: isEs ? 'No lograda aún' : 'Not achieved' },
                    { id: 'archivada', label: isEs ? 'Archivar' : 'Archive' }
                  ].map(opt => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setCloseOutcome(opt.id)}
                      style={{
                        flex: 1,
                        minHeight: '36px',
                        borderRadius: '8px',
                        border: closeOutcome === opt.id ? '1px solid var(--gold-mid)' : '1px solid var(--black-border)',
                        background: closeOutcome === opt.id ? 'rgba(212,168,83,0.18)' : 'var(--black-void)',
                        color: 'var(--white-soft)',
                        fontSize: '0.65rem',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <textarea
                  value={closeNote}
                  onChange={e => setCloseNote(e.target.value)}
                  rows={2}
                  placeholder={isEs ? '¿Qué parte del método te sirvió más y qué aprendiste?' : 'Which part of the method served you best?'}
                  className="input-luxury"
                  style={{ fontSize: '0.7rem', resize: 'none' }}
                />
                <button
                  type="button"
                  onClick={() => {
                    finalizeSpecGoal({ goalId: goal.id, nuevoEstado: closeOutcome, notaCierre: closeNote });
                    setClosingGoalId(null);
                  }}
                  className="btn-gold"
                  style={{ padding: '10px', fontSize: '0.72rem', fontWeight: 900 }}
                >
                  {isEs ? 'GUARDAR CIERRE Y ARCHIVAR HÁBITOS VINCULADOS' : 'SAVE CLOSURE & ARCHIVE LINKED HABITS'}
                </button>
              </div>
            )}
          </div>
        );
      })}

      {/* Historial de Metas Cerradas con Resumen */}
      {closedGoals.length > 0 && (
        <div className="card" style={{ padding: '16px' }}>
          <span style={{ fontSize: '0.62rem', fontWeight: 900, color: 'var(--gold-mid)', letterSpacing: '0.08em', display: 'block', marginBottom: '10px' }}>
            📜 {isEs ? 'HISTORIAL DE METAS CERRADAS / ARCHIVADAS' : 'CLOSED & ARCHIVED GOALS'}
          </span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {closedGoals.map(g => {
              const m = computeSpecGoalMetrics({
                goal: g,
                habits: specHabits,
                logs: specLogs,
                checkins: specCheckins,
                todayDateStr
              });
              return (
                <div key={g.id} style={{ padding: '10px 12px', background: 'rgba(255,255,255,0.015)', border: '1px solid var(--black-border)', borderRadius: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ fontSize: '0.78rem', color: 'var(--white-soft)' }}>{g.titulo}</strong>
                    <span style={{ fontSize: '0.58rem', fontWeight: 800, color: g.estado === 'lograda' ? '#34D399' : 'var(--white-dim)', textTransform: 'uppercase' }}>
                      {g.estado.replace('_', ' ')}
                    </span>
                  </div>
                  <p style={{ margin: '4px 0 0', fontSize: '0.65rem', color: 'var(--white-dim)' }}>
                    Collect: <strong>{m.totalCollectActions}</strong> · Project: <strong>{m.totalProjectDays}d</strong> · Expect prom: <strong>{m.avgCertainty ?? '—'}/5</strong>
                  </p>
                  {g.notaCierre && (
                    <p style={{ margin: '4px 0 0', fontSize: '0.66rem', color: 'var(--gold-light)', fontStyle: 'italic' }}>
                      “{g.notaCierre}”
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
