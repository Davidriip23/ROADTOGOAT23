// src/components/ApolloDionysusModule.jsx — Lo Apolíneo y lo Dionisíaco en tu Vida Diaria (Nietzsche práctico)
import React, { useState } from 'react';
import { Scale, Flame, Clock, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useRTGStore } from '../store/useRTGStore.js';
import { getTodayKey } from '../hooks/useLocalStorage.js';
import {
  APOLLO_DIONYSUS_DIAGNOSTICS_ES,
  APOLLO_DIONYSUS_DIAGNOSTICS_EN,
  evaluateApolloDionysusBalance
} from '../utils/apolloDionysusEngine.js';

export function ApolloDionysusDailyTrackerCard({ lang = 'es' }) {
  const isEs = !lang.startsWith('en');
  const logs = useRTGStore(s => s.apolloDionysusLogs) || [];
  const saveLog = useRTGStore(s => s.saveApolloDionysusLog);

  const todayDateStr = getTodayKey().replace('rtg_day_', '');
  const existingToday = logs.find(l => l.date === todayDateStr) || { apollonian: '', dionysian: '' };

  const [apollonian, setApollonian] = useState(existingToday.apollonian || '');
  const [dionysian, setDionysian] = useState(existingToday.dionysian || '');
  const [selectedDiag, setSelectedDiag] = useState(null);
  const [savedToast, setSavedToast] = useState(false);

  const diagnostics = isEs ? APOLLO_DIONYSUS_DIAGNOSTICS_ES : APOLLO_DIONYSUS_DIAGNOSTICS_EN;
  const balance = evaluateApolloDionysusBalance(logs, todayDateStr, 3);

  const handleSave = (e) => {
    e.preventDefault();
    saveLog({
      date: todayDateStr,
      apollonian,
      dionysian,
      dominantCheck: selectedDiag || ''
    });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  return (
    <div className="animate-fadeIn" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {/* Matiz filosófico honesto */}
      <div style={{ background: 'rgba(212,168,83,0.04)', border: '1px solid rgba(212,168,83,0.2)', borderRadius: '14px', padding: '14px 16px' }}>
        <h4 style={{ margin: '0 0 6px', fontSize: '0.86rem', fontWeight: 900, color: 'var(--gold-light)' }}>
          🏛️🍇 {isEs ? 'Lo Apolíneo y lo Dionisíaco (Tensión Creativa)' : 'The Apollonian & The Dionysian'}
        </h4>
        <p style={{ margin: '0 0 8px', fontSize: '0.68rem', color: 'var(--white-dim)', lineHeight: 1.45 }}>
          {isEs
            ? 'Matiz importante: Nietzsche desarrolló estas dos fuerzas estéticas en El nacimiento de la tragedia (1872), no como receta de autoayuda. Como marco mental práctico: Apolo da forma, límites, estructura y calma; Dioniso siente sin filtro, conecta con el cuerpo, la música, la empatía y la vitalidad.'
            : 'Important nuance: Nietzsche introduced these aesthetic impulses in The Birth of Tragedy (1872). Practically: Apollo brings form, limits, and calm; Dionysus brings raw vitality, music, empathy, and embodied presence.'}
        </p>
        <p style={{ margin: 0, fontSize: '0.64rem', color: '#FDE68A', lineHeight: 1.4 }}>
          {isEs
            ? '⚠️ Advertencia honesta: lo dionisíaco no justifica excesos destructivos (alcohol, drogas, impulsos dañinos), y lo apolíneo mal entendido se vuelve frialdad o perfeccionismo rígido. No busques 50/50 fijo, sino qué necesita este momento.'
            : '⚠️ Honest warning: Dionysian vitality is never an excuse for destructive excess, and rigid Apollo becomes emotional repression. Listen to what this moment requires.'}
        </p>
      </div>

      {/* Alerta si una columna lleva >= 3 días vacía */}
      {balance.missingForce && (
        <div role="alert" style={{ background: 'rgba(251,113,133,0.08)', border: '1px solid rgba(251,113,133,0.35)', borderRadius: '12px', padding: '12px', display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
          <AlertCircle size={16} color="#FB7185" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div style={{ fontSize: '0.7rem', color: 'var(--white-soft)', lineHeight: 1.4 }}>
            {balance.missingForce === 'dionysian'
              ? (isEs
                  ? `Tu columna Dionisíaca lleva ${balance.emptyDionysusStreak} días vacía. Mucho cálculo y poca vitalidad: incluye hoy música, deporte, naturaleza o conversación real sin pantallas.`
                  : `Your Dionysian column has been empty for ${balance.emptyDionysusStreak} days. Add music, movement, nature, or screen-free connection today.`)
              : (isEs
                  ? `Tu columna Apolínea lleva ${balance.emptyApolloStreak} días vacía. Mucho impulso sin contorno: define hoy un horario simple, límites claros o un bloque de orden.`
                  : `Your Apollonian column has been empty for ${balance.emptyApolloStreak} days. Add structure, clear boundaries, or a focused planning block today.`)}
          </div>
        </div>
      )}

      {/* Detector rápido: ¿Cuál te está dominando hoy? */}
      <div className="card" style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <span style={{ fontSize: '0.62rem', fontWeight: 900, color: 'var(--gold-mid)', letterSpacing: '0.08em' }}>
          🧭 {isEs ? '¿CUÁL TE ESTÁ DOMINANDO HOY?' : 'WHICH IMPULSE DOMINATES TODAY?'}
        </span>
        {diagnostics.map(d => {
          const active = selectedDiag === d.id;
          return (
            <div key={d.id}>
              <button
                type="button"
                onClick={() => setSelectedDiag(active ? null : d.id)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '9px 11px',
                  borderRadius: '8px',
                  border: active ? '1px solid var(--gold-mid)' : '1px solid var(--black-border)',
                  background: active ? 'rgba(212,168,83,0.1)' : 'rgba(255,255,255,0.015)',
                  color: 'var(--white-soft)',
                  fontSize: '0.68rem',
                  fontWeight: active ? 700 : 500,
                  cursor: 'pointer'
                }}
              >
                {d.question}
              </button>
              {active && (
                <div style={{ marginTop: '4px', padding: '8px 10px', background: 'rgba(52,211,153,0.06)', borderLeft: '3px solid #34D399', borderRadius: '6px', fontSize: '0.66rem', color: 'var(--white-soft)' }}>
                  <strong style={{ color: '#34D399' }}>{d.diagnosis}:</strong> {d.action}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Ejercicio diario: las dos columnas */}
      <form onSubmit={handleSave} className="card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.62rem', fontWeight: 900, color: 'var(--gold-light)', letterSpacing: '0.08em' }}>
            ✍🏼 {isEs ? `REGISTRO DUAL DEL DÍA (${todayDateStr})` : `DAILY DUAL LOG (${todayDateStr})`}
          </span>
          <span style={{ fontSize: '0.58rem', color: 'var(--white-dim)' }}>
            7d: 🏛️ {balance.apolloCount7} · 🍇 {balance.dionysusCount7}
          </span>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.62rem', fontWeight: 800, color: '#60A5FA', marginBottom: '4px' }}>
            🏛️ {isEs ? '1. Momento Apolíneo (algo que planeaste, ordenaste o lograste con disciplina)' : '1. Apollonian Moment (planned, structured, or disciplined)'}
          </label>
          <input
            type="text"
            value={apollonian}
            onChange={e => setApollonian(e.target.value)}
            placeholder={isEs ? 'Ej: Respeté mi límite de trabajo y cerré la propuesta clave' : 'E.g., Completed my deep work block and honored boundaries'}
            className="input-luxury"
            style={{ fontSize: '0.72rem' }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.62rem', fontWeight: 800, color: '#FB7185', marginBottom: '4px' }}>
            🍇 {isEs ? '2. Momento Dionisíaco (algo que sentiste con intensidad o disfrutaste sin filtro)' : '2. Dionysian Moment (felt deeply or enjoyed unfiltered)'}
          </label>
          <input
            type="text"
            value={dionysian}
            onChange={e => setDionysian(e.target.value)}
            placeholder={isEs ? 'Ej: Reí fuerte cenando sin pantallas / entrené con música a tope' : 'E.g., Laughed with family screen-free / danced to music'}
            className="input-luxury"
            style={{ fontSize: '0.72rem' }}
          />
        </div>

        <button type="submit" className="btn-gold" style={{ minHeight: '42px', fontSize: '0.72rem', fontWeight: 900 }}>
          {savedToast ? (isEs ? '✓ EQUILIBRIO GUARDADO' : '✓ SAVED') : (isEs ? 'GUARDAR REGISTRO APOLÍNEO · DIONISÍACO' : 'SAVE DUAL LOG')}
        </button>
      </form>

      {logs.length > 0 && (
        <div className="card" style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <span style={{ fontSize: '0.58rem', fontWeight: 900, color: 'var(--white-dim)', letterSpacing: '0.08em' }}>
            {isEs ? 'ÚLTIMOS REGISTROS DUALES' : 'RECENT DUAL LOGS'}
          </span>
          {logs.slice(0, 5).map(item => (
            <div key={item.date} style={{ fontSize: '0.66rem', padding: '8px 10px', background: 'rgba(255,255,255,0.015)', borderRadius: '8px', border: '1px solid var(--black-border)' }}>
              <div style={{ fontWeight: 800, color: 'var(--gold-mid)', marginBottom: '3px', fontFamily: 'var(--font-mono)', fontSize: '0.6rem' }}>{item.date}</div>
              <div style={{ color: '#93C5FD' }}>🏛️ {item.apollonian || <em style={{ opacity: 0.5 }}>{isEs ? '(vacío)' : '(empty)'}</em>}</div>
              <div style={{ color: '#FDA4AF', marginTop: '2px' }}>🍇 {item.dionysian || <em style={{ opacity: 0.5 }}>{isEs ? '(vacío)' : '(empty)'}</em>}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** Ritual para decisiones importantes: Dioniso detecta, Apolo decide (con pausa de 24h opcional) */
export function ApolloDionysusDecisionRitual({ lang = 'es' }) {
  const isEs = !lang.startsWith('en');
  const decisions = useRTGStore(s => s.apolloDionysusDecisions) || [];
  const addDecision = useRTGStore(s => s.addApolloDionysusDecision);

  const [title, setTitle] = useState('');
  const [dionysianFeeling, setDionysianFeeling] = useState('');
  const [apollonianEvidence, setApollonianEvidence] = useState('');
  const [synthesis, setSynthesis] = useState('');
  const [wait24h, setWait24h] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    addDecision({ title, dionysianFeeling, apollonianEvidence, synthesis, wait24h });
    setTitle('');
    setDionysianFeeling('');
    setApollonianEvidence('');
    setSynthesis('');
    setWait24h(false);
  };

  return (
    <div className="animate-fadeIn" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <div style={{ background: 'rgba(212,168,83,0.05)', border: '1px solid rgba(212,168,83,0.22)', borderRadius: '14px', padding: '14px' }}>
        <h4 style={{ margin: '0 0 4px', fontSize: '0.84rem', fontWeight: 900, color: 'var(--gold-light)' }}>
          ⚖️ {isEs ? 'Ritual Dual: Usa a Dioniso para detectar y a Apolo para decidir' : 'Dual Ritual: Dionysus Detects, Apollo Decides'}
        </h4>
        <p style={{ margin: 0, fontSize: '0.68rem', color: 'var(--white-dim)', lineHeight: 1.45 }}>
          {isEs
            ? '1) Escribe la decisión (Apolo). 2) Camina o escucha música unos minutos y registra qué siente tu cuerpo sin filtro (Dioniso). 3) Evalúa evidencia y consecuencias (Apolo) y decide cuando ambas voces conversen.'
            : '1) Name the decision (Apollo). 2) Walk or listen to music to feel your body’s raw signal (Dionysus). 3) Weigh consequences and evidence (Apollo), then decide.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <input
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder={isEs ? 'Decisión importante sobre la mesa...' : 'Important decision on the table...'}
          className="input-luxury"
          required
        />
        <textarea
          rows={2}
          value={dionysianFeeling}
          onChange={e => setDionysianFeeling(e.target.value)}
          placeholder={isEs ? '🍇 Paso Dionisíaco: ¿Qué siento realmente en el cuerpo frente a esto? (entusiasmo vital, miedo, rechazo, enojo)...' : '🍇 Dionysian Step: What do I genuinely feel in my body?'}
          className="input-luxury"
          style={{ resize: 'none', fontSize: '0.72rem' }}
          required
        />
        <textarea
          rows={2}
          value={apollonianEvidence}
          onChange={e => setApollonianEvidence(e.target.value)}
          placeholder={isEs ? '🏛️ Paso Apolíneo: ¿Qué consecuencias concretas tiene, qué opciones reales existen y qué dice la evidencia?' : '🏛️ Apollonian Step: Consequences, concrete options, and evidence...'}
          className="input-luxury"
          style={{ resize: 'none', fontSize: '0.72rem' }}
          required
        />
        <input
          type="text"
          value={synthesis}
          onChange={e => setSynthesis(e.target.value)}
          placeholder={isEs ? 'Acuerdo final entre ambas voces (o acción inmediata)...' : 'Synthesis when both voices agree...'}
          className="input-luxury"
          style={{ fontSize: '0.72rem' }}
        />

        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.66rem', color: 'var(--gold-mid)', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={wait24h}
            onChange={e => setWait24h(e.target.checked)}
            style={{ accentColor: 'var(--gold-mid)' }}
          />
          {isEs ? '⏳ Activar enfriamiento Apolíneo de 24 horas (si hay enojo o impulso caliente)' : '⏳ Activate 24-hour Apollonian cooling period'}
        </label>

        <button type="submit" className="btn-gold" style={{ minHeight: '42px', fontSize: '0.72rem', fontWeight: 900 }}>
          {isEs ? 'GUARDAR RITUAL DE DECISIÓN DUAL' : 'SAVE DUAL DECISION RITUAL'}
        </button>
      </form>

      {decisions.map(d => {
        const coolingActive = d.wait24hUntil && new Date(d.wait24hUntil).getTime() > Date.now();
        return (
          <div key={d.id} className="card" style={{ padding: '14px', border: coolingActive ? '1px solid #FBBF24' : '1px solid var(--black-border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <strong style={{ fontSize: '0.8rem', color: 'var(--gold-light)' }}>{d.title}</strong>
              <span style={{ fontSize: '0.58rem', color: coolingActive ? '#FBBF24' : 'var(--white-dim)', fontFamily: 'var(--font-mono)' }}>
                {coolingActive ? (isEs ? '⏳ Enfriando 24h' : '⏳ 24h Cooling') : d.date}
              </span>
            </div>
            <p style={{ margin: '0 0 4px', fontSize: '0.68rem', color: '#FDA4AF' }}>🍇 <strong>Dioniso:</strong> {d.dionysianFeeling}</p>
            <p style={{ margin: '0 0 4px', fontSize: '0.68rem', color: '#93C5FD' }}>🏛️ <strong>Apolo:</strong> {d.apollonianEvidence}</p>
            {d.synthesis && <p style={{ margin: 0, fontSize: '0.7rem', color: '#34D399' }}>⚖️ <strong>Decisión:</strong> {d.synthesis}</p>}
          </div>
        );
      })}
    </div>
  );
}
