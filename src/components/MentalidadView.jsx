import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Brain, BookOpen, Clock, ChevronDown, ChevronUp, Snowflake, Wind, Check, AlertTriangle } from 'lucide-react';
import { useRTGStore } from '../store/useRTGStore.js';
import { ApolloDionysusDailyTrackerCard } from './ApolloDionysusModule.jsx';

// ── MENTALIDAD VIEW ──
export default function MentalidadView({ lang = 'es', hideHeader = false }) {
  const [section, setSection] = useState('weekly');
  const [showInfo, setShowInfo] = useState(false);

  const SECTIONS = [
    { id: 'weekly', emoji: '📊', label: lang.startsWith('en') ? 'WEEKLY REVIEW' : 'REVISIÓN SEMANAL' },
    { id: 'apollo_dionysus', emoji: '🏛️', label: lang.startsWith('en') ? 'APOLLO & DIONYSUS' : 'APOLO & DIONISO' },
    { id: 'biohacking', emoji: '⚡', label: 'BIOHACKING' },
    { id: 'autoconciencia', emoji: '🪞', label: lang.startsWith('en') ? 'AWARENESS' : 'AUTOCONCIENCIA' },
  ];

  return (
    <div className="animate-fadeUp">
      {/* CSS Animaciones dinámicas de Biohacking */}
      <style>{`
        @keyframes apneaPulse {
          0% { transform: scale(1); filter: drop-shadow(0 0 5px rgba(56,189,248,0.3)); }
          50% { transform: scale(1.06); filter: drop-shadow(0 0 15px rgba(56,189,248,0.6)); }
          100% { transform: scale(1); filter: drop-shadow(0 0 5px rgba(56,189,248,0.3)); }
        }
        .apnea-running-pulse {
          animation: apneaPulse 2s infinite ease-in-out;
        }
      `}</style>

      {/* HEADER */}
      {!hideHeader && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '22px', gap: '4px' }}>
          <h3 className="display-lg" style={{ color: 'var(--gold-light)', textAlign: 'center', margin: 0, fontWeight: 800 }}>
            {lang.startsWith('en') ? 'Mind ' : 'Mente '}
            <span 
              onClick={() => setShowInfo(true)} 
              style={{ cursor: 'pointer', display: 'inline-block', filter: 'drop-shadow(0 0 4px rgba(212,168,83,0.4))' }}
              title={lang.startsWith('en') ? 'Click for info' : 'Clic para info'}
            >
              🧠
            </span>
          </h3>
          <p style={{ fontSize: '0.68rem', color: 'var(--white-dim)', textAlign: 'center', margin: 0, textTransform: 'uppercase', letterSpacing: '0.15em' }}>
            {lang.startsWith('en') 
              ? 'TRAIN YOUR COGNITIVE FOCUS AND FORGE RESILIENCE.'
              : 'ENTRENA TU ENFOQUE COGNITIVO Y FORJA RESILIENCIA.'}
          </p>
        </div>
      )}

      {showInfo && createPortal(
        <div 
          onClick={(e) => e.target === e.currentTarget && setShowInfo(false)}
          style={{
            position: 'fixed', inset: 0, zIndex: 99999,
            background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '20px', animation: 'fadeIn 0.25s', boxSizing: 'border-box'
          }}
        >
          <div style={{
            background: 'var(--black-card)', border: '1px solid var(--gold-mid)',
            borderRadius: 'var(--radius-lg)', padding: '24px', maxWidth: '360px', width: '100%',
            maxHeight: '85vh', overflowY: 'auto', boxSizing: 'border-box',
            textAlign: 'center', boxShadow: '0 10px 40px rgba(212,168,83,0.2)',
            display: 'flex', flexDirection: 'column', gap: '12px'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '4px' }}>🧠</div>
            <h4 style={{ margin: 0, color: 'var(--gold-light)', fontSize: '1.1rem', fontWeight: 800 }}>
              {lang.startsWith('en') ? 'Mind Chamber' : 'Cámara de la Mente'}
            </h4>
            <p style={{ fontSize: '0.72rem', color: 'var(--white-dim)', fontStyle: 'italic', margin: 0 }}>
              {lang.startsWith('en') 
                ? 'Weekly rituals, cognitive alignment, and somatic biohacking.' 
                : 'Rituales semanales, alineación cognitiva y biohacking somático.'}
            </p>
            <div style={{ textAlign: 'left', fontSize: '0.75rem', color: 'var(--white-soft)', lineHeight: 1.5, margin: '8px 0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <p style={{ margin: 0 }}>⚡ <strong>{lang.startsWith('en') ? 'Weekly Review:' : 'Revisión Semanal:'}</strong> {lang.startsWith('en') ? 'Sunday ritual. Analyze victories, lessons, and highest-impact action.' : 'Ritual dominical. Analiza victorias, lecciones y la acción de mayor impacto.'}</p>
              <p style={{ margin: 0 }}>⚡ <strong>{lang.startsWith('en') ? 'Biohacking:' : 'Biohacking Somático:'}</strong> {lang.startsWith('en') ? 'Breath-hold apnea logs and cold shower timers to fortify willpower.' : 'Registros de apnea y duchas frías para calzar tu resiliencia mental.'}</p>
              <p style={{ margin: 0 }}>⚡ <strong>{lang.startsWith('en') ? 'Self Awareness:' : 'Autoconciencia:'}</strong> {lang.startsWith('en') ? 'Deconstruct Character vs Self vs Soul acting layers.' : 'Deconstruye las capas operativas del Personaje, el Yo y el Alma.'}</p>
            </div>
            <button 
              onClick={() => setShowInfo(false)} 
              className="btn-gold card-glow"
              style={{
                width: '100%', padding: '12px', borderRadius: 'var(--radius-md)',
                background: 'var(--gold-gradient)', border: 'none', color: '#000',
                fontWeight: 900, fontSize: '0.72rem', letterSpacing: '0.1em', cursor: 'pointer'
              }}
            >
              {lang.startsWith('en') ? 'UNDERSTOOD' : 'ENTENDIDO'}
            </button>
          </div>
        </div>,
        document.body
      )}

      {/* Section Switcher */}
      <div className="subtab-container" style={{ marginBottom: '20px' }}>
        {SECTIONS.map(s => (
          <button
            key={s.id}
            onClick={() => setSection(s.id)}
            className={`btn-tab ${section === s.id ? 'active' : ''}`}
            style={{ flex: '1 0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
          >
            <span>{s.emoji}</span>
            <span>{s.label}</span>
          </button>
        ))}
      </div>

      {section === 'weekly' && <WeeklyReviewView lang={lang} />}
      {section === 'apollo_dionysus' && <ApolloDionysusDailyTrackerCard lang={lang} />}
      {section === 'biohacking' && <BiohackingSection lang={lang} />}
      {section === 'autoconciencia' && <AutoconcienciaSection lang={lang} />}
    </div>
  );
}

// ── REVISIÓN SEMANAL ──
function WeeklyReviewView({ lang }) {
  const reviews = useRTGStore(s => s.weeklyReviews) || [];
  const save = useRTGStore(s => s.saveWeeklyReview);
  const [victories, setVictories] = useState('');
  const [lesson, setLesson] = useState('');
  const [nextAction, setNextAction] = useState('');

  const handleSave = () => {
    if (!victories.trim()) return;
    save({ victories: victories.trim(), lesson: lesson.trim(), nextAction: nextAction.trim() });
    setVictories(''); setLesson(''); setNextAction('');
  };

  return (
    <div>
      <div style={{ background: 'var(--black-card)', border: '1px solid rgba(96,165,250,0.2)', borderRadius: 'var(--radius-lg)', padding: '16px', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
          <BookOpen size={16} color="#60A5FA" />
          <span style={{ fontSize: '0.62rem', fontWeight: 900, color: '#60A5FA', letterSpacing: '0.1em' }}>
            {lang.startsWith('en') ? 'WEEKLY REVIEW — 10 MIN' : 'REVISIÓN SEMANAL — 10 MIN'}
          </span>
        </div>
        <p style={{ fontSize: '0.6rem', color: 'var(--white-dim)', margin: '0 0 12px', lineHeight: 1.4, fontStyle: 'italic' }}>
          {lang.startsWith('en') ? 'Sunday ritual. 3 questions. Realign the system.' : 'Ritual del domingo. 3 preguntas. Realinea el sistema.'}
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div>
            <label style={{ fontSize: '0.52rem', color: 'var(--gold-mid)', fontWeight: 700 }}>{lang.startsWith('en') ? 'MY 3 VICTORIES THIS WEEK' : 'MIS 3 VICTORIAS DE LA SEMANA'}</label>
            <textarea value={victories} onChange={e => setVictories(e.target.value)} className="input-luxury" rows={2} style={{ resize: 'none' }} placeholder={lang.startsWith('en') ? '1. ... 2. ... 3. ...' : '1. ... 2. ... 3. ...'} />
          </div>
          <div>
            <label style={{ fontSize: '0.52rem', color: '#60A5FA', fontWeight: 700 }}>{lang.startsWith('en') ? 'MOST IMPORTANT LESSON' : 'LECCIÓN MÁS IMPORTANTE'}</label>
            <input type="text" value={lesson} onChange={e => setLesson(e.target.value)} className="input-luxury" placeholder={lang.startsWith('en') ? 'What is the key takeaway from this week?' : '¿Cuál es la clave de esta semana?'} />
          </div>
          <div>
            <label style={{ fontSize: '0.52rem', color: '#10B981', fontWeight: 700 }}>{lang.startsWith('en') ? 'SINGLE HIGHEST-IMPACT ACTION NEXT WEEK' : 'ÚNICA ACCIÓN DE MAYOR IMPACTO LA PRÓXIMA SEMANA'}</label>
            <input type="text" value={nextAction} onChange={e => setNextAction(e.target.value)} className="input-luxury" placeholder={lang.startsWith('en') ? 'The one thing that moves the needle...' : 'La única cosa que mueve la aguja...'} />
          </div>
        </div>
        <button onClick={handleSave} className="btn-gold" style={{ width: '100%', padding: '10px', fontSize: '0.72rem', fontWeight: 700, marginTop: '10px' }} disabled={!victories.trim()}>
          {lang.startsWith('en') ? 'SEAL WEEKLY REVIEW' : 'SELLAR REVISIÓN SEMANAL'}
        </button>
      </div>

      {reviews.map(r => (
        <div key={r.id} style={{ background: 'var(--black-card)', border: '1px solid var(--black-border)', borderRadius: '14px', padding: '14px', marginBottom: '10px' }}>
          <p style={{ fontSize: '0.55rem', color: '#60A5FA', margin: '0 0 6px', fontWeight: 600 }}>{new Date(r.createdAt).toLocaleDateString()}</p>
          <p style={{ fontSize: '0.72rem', color: 'var(--gold-light)', margin: '0 0 4px', whiteSpace: 'pre-wrap' }}>🏆 {r.victories}</p>
          {r.lesson && <p style={{ fontSize: '0.68rem', color: '#60A5FA', margin: '0 0 4px' }}>📘 {r.lesson}</p>}
          {r.nextAction && <p style={{ fontSize: '0.68rem', color: '#10B981', margin: 0 }}>🎯 {r.nextAction}</p>}
        </div>
      ))}
    </div>
  );
}

// ── SECCIÓN C: BIOHACKING ──
function BiohackingSection({ lang }) {
  const [sub, setSub] = useState('apnea');
  const TABS = [
    { id: 'apnea', label: lang.startsWith('en') ? 'Breath Hold' : 'Apnea', emoji: '🫁' },
    { id: 'cold', label: lang.startsWith('en') ? 'Cold Shower' : 'Ducha Fría', emoji: '🧊' },
  ];

  return (
    <div>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setSub(t.id)}
            style={{
              flex: 1, padding: '10px', fontSize: '0.65rem', fontWeight: sub === t.id ? 900 : 500,
              background: sub === t.id ? 'rgba(212,168,83,0.08)' : 'transparent',
              border: sub === t.id ? '1px solid var(--gold-mid)' : '1px solid var(--black-border)',
              borderRadius: 'var(--radius-md)', color: sub === t.id ? 'var(--gold-light)' : 'var(--white-dim)',
              cursor: 'pointer', letterSpacing: '0.05em', transition: 'all 0.25s'
            }}
          >
            {t.emoji} {t.label}
          </button>
        ))}
      </div>
      {sub === 'apnea' && <ApneaTracker lang={lang} />}
      {sub === 'cold' && <ColdShowerTracker lang={lang} />}
    </div>
  );
}

// ── APNEA TRACKER (WIM HOF) ──
function ApneaTracker({ lang }) {
  const log = useRTGStore(s => s.breathHoldLog) || [];
  const addHold = useRTGStore(s => s.addBreathHold);
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const intervalRef = useRef(null);

  const start = () => {
    setSeconds(0);
    setRunning(true);
    intervalRef.current = setInterval(() => setSeconds(s => s + 1), 1000);
  };

  const stop = () => {
    clearInterval(intervalRef.current);
    setRunning(false);
    if (seconds >= 5) addHold(seconds);
  };

  useEffect(() => () => clearInterval(intervalRef.current), []);

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const best = log.length > 0 ? Math.max(...log.map(l => l.seconds)) : 0;
  const last5 = log.slice(-5).reverse();

  return (
    <div>
      <div style={{ 
        background: 'var(--black-card)', 
        border: running ? '1.5px solid #38BDF8' : '1px solid rgba(56,189,248,0.2)', 
        boxShadow: running ? '0 0 20px rgba(56,189,248,0.2)' : 'none',
        borderRadius: 'var(--radius-lg)', 
        padding: '20px', 
        marginBottom: '16px', 
        textAlign: 'center',
        transition: 'all 0.3s'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '12px' }}>
          <Wind size={16} color="#38BDF8" />
          <span style={{ fontSize: '0.62rem', fontWeight: 900, color: '#38BDF8', letterSpacing: '0.1em' }}>
            {lang.startsWith('en') ? 'BREATH HOLD TIMER (WIM HOF)' : 'CRONÓMETRO DE APNEA (WIM HOF)'}
          </span>
        </div>

        <div 
          className={running ? "apnea-running-pulse" : ""}
          style={{ 
            fontSize: '3.2rem', 
            fontWeight: 900, 
            fontFamily: 'var(--font-mono)', 
            color: running ? '#38BDF8' : 'var(--white-soft)', 
            transition: 'color 0.3s', 
            marginBottom: '16px',
            textShadow: running ? '0 0 15px rgba(56,189,248,0.4)' : 'none'
          }}
        >
          {formatTime(seconds)}
        </div>

        {!running ? (
          <button onClick={start} className="btn-gold card-glow" style={{ padding: '12px 40px', fontSize: '0.8rem', fontWeight: 900 }}>
            {lang.startsWith('en') ? '▶ START HOLD' : '▶ INICIAR RETENCIÓN'}
          </button>
        ) : (
          <button onClick={stop} style={{ padding: '12px 40px', fontSize: '0.8rem', fontWeight: 900, background: 'rgba(56,189,248,0.15)', border: '1px solid #38BDF8', borderRadius: 'var(--radius-md)', color: '#38BDF8', cursor: 'pointer' }}>
            {lang.startsWith('en') ? '⏹ STOP & RECORD' : '⏹ DETENER Y REGISTRAR'}
          </button>
        )}

        {best > 0 && (
          <p style={{ fontSize: '0.68rem', color: 'var(--gold-mid)', marginTop: '12px', fontWeight: 700 }}>
            {lang.startsWith('en') ? `Personal Record: ${formatTime(best)}` : `Récord Personal: ${formatTime(best)}`}
          </p>
        )}
      </div>

      {/* Mini chart */}
      {last5.length > 0 && (
        <div style={{ background: 'var(--black-card)', border: '1px solid var(--black-border)', borderRadius: '14px', padding: '14px' }}>
          <p style={{ fontSize: '0.55rem', color: 'var(--white-dim)', fontWeight: 700, marginBottom: '8px', letterSpacing: '0.08em' }}>{lang.startsWith('en') ? 'LAST 5 SESSIONS' : 'ÚLTIMAS 5 SESIONES'}</p>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '6px', height: '60px' }}>
            {last5.map((l, i) => {
              const h = Math.max(10, (l.seconds / (best || 1)) * 100);
              return (
                <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                  <span style={{ fontSize: '0.5rem', color: 'var(--white-dim)' }}>{formatTime(l.seconds)}</span>
                  <div style={{ width: '100%', height: `${h}%`, background: 'linear-gradient(to top, #38BDF8, rgba(56,189,248,0.3))', borderRadius: '4px 4px 0 0', transition: 'height 0.5s' }} />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ── DUCHAS FRÍAS ──
function ColdShowerTracker({ lang }) {
  const log = useRTGStore(s => s.coldShowerLog) || [];
  const addShower = useRTGStore(s => s.addColdShower);
  const [duration, setDuration] = useState(30);
  const [temp, setTemp] = useState('fria');

  const TEMPS = [
    { id: 'fresca', label: lang.startsWith('en') ? 'Cool (~20°C)' : 'Fresca (~20°C)', color: '#60A5FA' },
    { id: 'fria', label: lang.startsWith('en') ? 'Cold (~14°C)' : 'Fría (~14°C)', color: '#38BDF8' },
    { id: 'muyfria', label: lang.startsWith('en') ? 'Very Cold (~10°C)' : 'Muy Fría (~10°C)', color: '#0EA5E9' },
    { id: 'hielo', label: lang.startsWith('en') ? 'Ice (~5°C)' : 'Casi Hielo (~5°C)', color: '#7DD3FC' },
  ];

  const handleAdd = () => {
    addShower({ 
      durationSeconds: duration, 
      temperature: temp,
      time: new Date().toLocaleTimeString(lang.startsWith('en') ? 'en-US' : 'es-ES', { hour: '2-digit', minute: '2-digit', hour12: true })
    });
  };

  const last7 = log.slice(-7).reverse();

  return (
    <div>
      <div style={{ background: 'var(--black-card)', border: '1px solid rgba(14,165,233,0.2)', borderRadius: 'var(--radius-lg)', padding: '16px', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <Snowflake size={16} color="#0EA5E9" />
          <span style={{ fontSize: '0.62rem', fontWeight: 900, color: '#0EA5E9', letterSpacing: '0.1em' }}>
            {lang.startsWith('en') ? 'COLD SHOWER LOG' : 'REGISTRO DE DUCHAS FRÍAS'}
          </span>
        </div>

        <div style={{ marginBottom: '10px' }}>
          <label style={{ fontSize: '0.52rem', color: 'var(--white-dim)', fontWeight: 700, marginBottom: '4px', display: 'block' }}>{lang.startsWith('en') ? 'DURATION (seconds)' : 'DURACIÓN (segundos)'}</label>
          <input type="number" value={duration} onChange={e => setDuration(Math.max(5, Number(e.target.value)))} className="input-luxury" style={{ width: '100px', fontSize: '1rem', fontWeight: 700, textAlign: 'center' }} min={5} />
        </div>

        <div style={{ marginBottom: '12px' }}>
          <label style={{ fontSize: '0.52rem', color: 'var(--white-dim)', fontWeight: 700, marginBottom: '6px', display: 'block' }}>{lang.startsWith('en') ? 'TEMPERATURE' : 'TEMPERATURA'}</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
            {TEMPS.map(t => (
              <button key={t.id} onClick={() => setTemp(t.id)} style={{
                padding: '8px', fontSize: '0.62rem', fontWeight: temp === t.id ? 900 : 500,
                background: temp === t.id ? `${t.color}15` : 'transparent',
                border: temp === t.id ? `1px solid ${t.color}` : '1px solid var(--black-border)',
                borderRadius: '8px', color: temp === t.id ? t.color : 'var(--white-dim)',
                cursor: 'pointer', transition: 'all 0.2s'
              }}>
                🧊 {t.label}
              </button>
            ))}
          </div>
        </div>

        <button onClick={handleAdd} className="btn-gold" style={{ width: '100%', padding: '10px', fontSize: '0.72rem', fontWeight: 700 }}>
          {lang.startsWith('en') ? '❄️ LOG COLD SHOWER' : '❄️ REGISTRAR DUCHA FRÍA'}
        </button>
      </div>

      {last7.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {last7.map((s, i) => {
            const tempInfo = TEMPS.find(t => t.id === s.temperature) || TEMPS[1];
            return (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: 'var(--black-card)', border: '1px solid var(--black-border)', borderRadius: 'var(--radius-md)' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                  <span style={{ fontSize: '0.62rem', color: 'var(--white-dim)' }}>{new Date(s.date).toLocaleDateString()}</span>
                  {s.time && <span style={{ fontSize: '0.52rem', color: 'var(--white-dim)', opacity: 0.6, marginTop: '2px' }}>{s.time}</span>}
                </div>
                <span style={{ fontSize: '0.72rem', color: tempInfo.color, fontWeight: 700 }}>{s.durationSeconds}s</span>
                <span style={{ fontSize: '0.55rem', color: tempInfo.color, fontWeight: 600 }}>{tempInfo.label}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── AUTOCONCIENCIA — ¿Desde Dónde Estoy Actuando? ──
function AutoconcienciaSection({ lang }) {
  const [openLayer, setOpenLayer] = useState(null);
  const isEn = lang.startsWith('en');

  const LAYERS = [
    {
      id: 'personaje',
      emoji: '🎭',
      title: isEn ? 'The Character (Mask)' : 'El Personaje (Máscara)',
      subtitle: isEn ? 'The automated role you play for the world' : 'El rol automatizado que actúas para el mundo',
      color: '#FB7185',
      description: isEn
        ? 'This is the social avatar — the collection of habits, defenses, and scripts you\'ve built to navigate society. It reacts on autopilot. Most people live their entire life here without realizing it.'
        : 'Es el avatar social — la colección de hábitos, defensas y guiones que has construido para navegar la sociedad. Reacciona en piloto automático. La mayoría vive aquí toda su vida sin darse cuenta.',
      signals: isEn
        ? ['You react emotionally before thinking', 'You seek approval or avoid conflict reflexively', 'You feel "triggered" by criticism or judgment', 'You act from fear, habit, or social pressure', 'Your internal dialogue is defensive or victimizing']
        : ['Reaccionas emocionalmente antes de pensar', 'Buscas aprobación o evitas conflicto reflexivamente', 'Te sientes "provocado" por críticas o juicios', 'Actúas desde el miedo, la costumbre o la presión social', 'Tu diálogo interno es defensivo o victimizante'],
      antidote: isEn
        ? 'PAUSE. Ask: "Who is reacting right now — the real me, or a character I built years ago?" The mask dissolves the moment you see it.'
        : 'PAUSA. Pregunta: "¿Quién está reaccionando ahora — el verdadero yo, o un personaje que construí hace años?" La máscara se disuelve en el momento que la ves.',
    },
    {
      id: 'yo',
      emoji: '🧠',
      title: isEn ? 'The Self (Ego)' : 'El Yo (Ego)',
      subtitle: isEn ? 'The conscious observer who chooses' : 'El observador consciente que elige',
      color: '#60A5FA',
      description: isEn
        ? 'This is the executive center — the part of you that can observe the Character\'s patterns and choose differently. It\'s where discipline, strategy, and deliberate action live. The GOAT operates primarily from here.'
        : 'Es el centro ejecutivo — la parte de ti que puede observar los patrones del Personaje y elegir diferente. Aquí habitan la disciplina, la estrategia y la acción deliberada. El GOAT opera principalmente desde aquí.',
      signals: isEn
        ? ['You observe your emotions without being hijacked by them', 'You choose your response instead of reacting', 'You can delay gratification for a greater purpose', 'You recognize your biases and correct course', 'You feel authorship of your life, not victimhood']
        : ['Observas tus emociones sin ser secuestrado por ellas', 'Eliges tu respuesta en vez de reaccionar', 'Puedes retrasar la gratificación por un propósito mayor', 'Reconoces tus sesgos y corriges el rumbo', 'Sientes autoría de tu vida, no victimismo'],
      antidote: isEn
        ? 'This is your operating level. Strengthen it daily: journaling, cold exposure, meditation, and discipline rituals all fortify the Self.'
        : 'Este es tu nivel operativo. Fortalécelo diario: bitácoras, exposición al frío, meditación y rituales de disciplina fortalecen el Yo.',
    },
    {
      id: 'alma',
      emoji: '✦',
      title: isEn ? 'The Soul (True Self)' : 'El Alma (Ser Verdadero)',
      subtitle: isEn ? 'The unchanging essence beneath all layers' : 'La esencia inmutable debajo de todas las capas',
      color: 'var(--gold-mid)',
      description: isEn
        ? 'This is the deepest layer — pure awareness beyond name, story, or identity. It\'s the part of you that was the same at 5 years old and will be the same at 80. It doesn\'t need to prove, defend, or achieve. It simply IS. Accessing it brings an unshakeable peace.'
        : 'Es la capa más profunda — consciencia pura más allá del nombre, la historia o la identidad. La parte de ti que era igual a los 5 años y será igual a los 80. No necesita probar, defender ni lograr. Simplemente ES. Accederla trae una paz inquebrantable.',
      signals: isEn
        ? ['You feel peace independent of external results', 'You act from love and purpose, not fear or competition', 'Time seems to disappear — you\'re fully present', 'You feel compassion even for those who wronged you', 'You sense connection with something greater than yourself']
        : ['Sientes paz independiente de resultados externos', 'Actúas desde el amor y el propósito, no desde el miedo o la competencia', 'El tiempo parece desaparecer — estás completamente presente', 'Sientes compasión incluso por quienes te han herido', 'Percibes conexión con algo más grande que tú mismo'],
      antidote: isEn
        ? 'You can\'t "arrive" here through effort — only through surrender. Deep meditation, breathwork, and silence are the gates. The soul doesn\'t speak in words; it speaks in knowing.'
        : 'No puedes "llegar" aquí con esfuerzo — solo con rendición. Meditación profunda, respiración y silencio son las puertas. El alma no habla con palabras; habla con certeza.',
    },
  ];

  return (
    <div className="animate-fadeIn" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {/* Intro */}
      <div style={{
        background: 'rgba(212,168,83,0.04)',
        border: '1px solid rgba(212,168,83,0.15)',
        borderRadius: '14px',
        padding: '16px',
        textAlign: 'center'
      }}>
        <p style={{ fontSize: '1.2rem', margin: '0 0 6px' }}>🪞</p>
        <h4 style={{ margin: '0 0 6px', color: 'var(--gold-light)', fontSize: '0.85rem', fontWeight: 800 }}>
          {isEn ? 'Where Am I Operating From?' : '¿Desde Dónde Estoy Actuando?'}
        </h4>
        <p style={{ fontSize: '0.65rem', color: 'var(--white-dim)', lineHeight: 1.5, margin: 0 }}>
          {isEn
            ? 'At any moment, you\'re operating from one of three layers. Identifying which one determines the quality of your decisions and your sovereignty level.'
            : 'En todo momento operas desde una de tres capas. Identificar cuál determina la calidad de tus decisiones y tu nivel de soberanía.'}
        </p>
      </div>

      {/* Layers */}
      {LAYERS.map(layer => (
        <div key={layer.id} style={{
          background: 'var(--black-card)',
          border: `1px solid ${openLayer === layer.id ? (layer.color.startsWith('var') ? 'var(--gold-mid)' : layer.color + '40') : 'var(--black-border)'}`,
          borderRadius: '14px',
          overflow: 'hidden',
          transition: 'border-color 0.2s'
        }}>
          <button
            onClick={() => setOpenLayer(openLayer === layer.id ? null : layer.id)}
            style={{
              width: '100%', padding: '14px 16px', background: 'none', border: 'none',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '1.3rem' }}>{layer.emoji}</span>
              <div style={{ textAlign: 'left' }}>
                <p style={{ fontSize: '0.78rem', fontWeight: 800, color: layer.color.startsWith('var') ? 'var(--gold-light)' : layer.color, margin: 0 }}>{layer.title}</p>
                <p style={{ fontSize: '0.55rem', color: 'var(--white-dim)', margin: 0 }}>{layer.subtitle}</p>
              </div>
            </div>
            {openLayer === layer.id ? <ChevronUp size={14} color="var(--gold-mid)" /> : <ChevronDown size={14} color="var(--gold-mid)" />}
          </button>

          {openLayer === layer.id && (
            <div className="animate-fadeIn" style={{ padding: '0 16px 16px', borderTop: '1px solid var(--black-border)' }}>
              <p style={{ fontSize: '0.68rem', color: 'var(--white-soft)', lineHeight: 1.5, margin: '12px 0' }}>
                {layer.description}
              </p>

              <p style={{ fontSize: '0.55rem', fontWeight: 900, color: 'var(--white-dim)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '6px' }}>
                {isEn ? '🔍 SIGNALS YOU\'RE HERE:' : '🔍 SEÑALES DE QUE ESTÁS AQUÍ:'}
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '12px' }}>
                {layer.signals.map((s, i) => (
                  <p key={i} style={{
                    fontSize: '0.6rem', color: 'var(--white-soft)', margin: 0,
                    paddingLeft: '10px',
                    borderLeft: `2px solid ${layer.color.startsWith('var') ? 'var(--gold-mid)' : layer.color}40`
                  }}>
                    {s}
                  </p>
                ))}
              </div>

              <div style={{
                background: 'rgba(212,168,83,0.04)',
                border: '1px solid rgba(212,168,83,0.15)',
                borderRadius: '10px',
                padding: '10px'
              }}>
                <p style={{ fontSize: '0.55rem', fontWeight: 900, color: 'var(--gold-light)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '4px' }}>
                  ⚡ {isEn ? 'UPGRADE PATH:' : 'CAMINO DE ASCENSO:'}
                </p>
                <p style={{ fontSize: '0.62rem', color: 'var(--white-soft)', lineHeight: 1.5, margin: 0, fontStyle: 'italic' }}>
                  {layer.antidote}
                </p>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
