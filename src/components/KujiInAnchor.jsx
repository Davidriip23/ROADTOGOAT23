import React, { useState, useEffect, useRef } from 'react';
import { KUJI_IN_PROTOCOL, KUJI_IN_QUICK_PRESET_SEALS } from '../data/alchemyProtocols.ts';
import { useRTGStore } from '../store/useRTGStore.js';
import { getScopedKey } from '../hooks/useLocalStorage.js';
import { Play, Pause, RotateCcw, ArrowLeft, Award, Sparkles, Timer, X } from 'lucide-react';

function readKujiSessions(storageKey) {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * 9 Distinct Minimalist Linear Gold Mudra SVGs (#D4AF37 / #F5D061 on #0B0B0D)
 * Geometric anatomical hand/finger schematics for Rin, Pyō, Tō, Sha, Kai, Jin, Retsu, Zai, Zen.
 */
function KujiMudraSVG({ sealName, size = 76 }) {
  const strokeMain = '#F5D061';
  const strokeSub = '#D4AF37';

  switch (sealName) {
    case 'Rin': // Dedos entrelazados, medios extendidos unidos al frente (Aguja vertical central)
      return (
        <svg viewBox="0 0 100 100" width={size} height={size} aria-label="Mudra Rin">
          <circle cx="50" cy="50" r="44" fill="#0B0B0D" stroke="rgba(212,175,55,0.22)" strokeWidth="1.2" />
          {/* Extended joined middle fingers */}
          <path d="M46 54 L46 18 C46 15, 50 15, 50 18 L50 54" fill="none" stroke={strokeMain} strokeWidth="2" strokeLinecap="round" />
          <path d="M50 54 L50 18 C50 15, 54 15, 54 18 L54 54" fill="none" stroke={strokeMain} strokeWidth="2" strokeLinecap="round" />
          {/* Interlaced base knuckles */}
          <rect x="28" y="54" width="44" height="22" rx="10" fill="rgba(212,175,55,0.08)" stroke={strokeSub} strokeWidth="1.6" />
          <path d="M34 60 L66 60 M34 66 L66 66 M36 72 L64 72" stroke={strokeSub} strokeWidth="1.3" strokeLinecap="round" />
          <path d="M24 78 C26 66, 30 62, 34 62 M76 78 C74 66, 70 62, 66 62" fill="none" stroke={strokeSub} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    case 'Pyō': // Índices unidos extendidos, pulgares paralelos, anulares/meñiques plegados adentro
      return (
        <svg viewBox="0 0 100 100" width={size} height={size} aria-label="Mudra Pyo">
          <circle cx="50" cy="50" r="44" fill="#0B0B0D" stroke="rgba(212,175,55,0.22)" strokeWidth="1.2" />
          {/* Spire of index fingers + arched middle lock */}
          <path d="M47 56 L48 20 L52 20 L53 56" fill="none" stroke={strokeMain} strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M36 56 C36 38, 44 34, 47 42 M64 56 C64 38, 56 34, 53 42" fill="none" stroke={strokeSub} strokeWidth="1.5" />
          {/* Parallel thumbs */}
          <line x1="45" y1="54" x2="45" y2="74" stroke={strokeMain} strokeWidth="2" strokeLinecap="round" />
          <line x1="55" y1="54" x2="55" y2="74" stroke={strokeMain} strokeWidth="2" strokeLinecap="round" />
          {/* Folded inner core */}
          <path d="M28 74 C28 56, 72 56, 72 74" fill="none" stroke={strokeSub} strokeWidth="1.6" />
        </svg>
      );

    case 'Tō': // Índices y medios plegados; anulares y meñiques extendidos formando V/horquilla armónica
      return (
        <svg viewBox="0 0 100 100" width={size} height={size} aria-label="Mudra To">
          <circle cx="50" cy="50" r="44" fill="#0B0B0D" stroke="rgba(212,175,55,0.22)" strokeWidth="1.2" />
          {/* Ring + little fingers extended in twin pillars */}
          <path d="M40 58 L36 22 M44 58 L42 22" stroke={strokeMain} strokeWidth="1.9" strokeLinecap="round" />
          <path d="M60 58 L64 22 M56 58 L58 22" stroke={strokeMain} strokeWidth="1.9" strokeLinecap="round" />
          {/* Folded index & middle arch */}
          <path d="M32 62 C38 48, 62 48, 68 62" fill="rgba(212,175,55,0.08)" stroke={strokeSub} strokeWidth="1.6" />
          {/* Thumb bridge */}
          <path d="M36 72 L64 72" stroke={strokeMain} strokeWidth="2" strokeLinecap="round" />
          <path d="M28 80 L34 62 M72 80 L66 62" stroke={strokeSub} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    case 'Sha': // Índices unidos en punta triangular; resto entrelazado suave al interior
      return (
        <svg viewBox="0 0 100 100" width={size} height={size} aria-label="Mudra Sha">
          <circle cx="50" cy="50" r="44" fill="#0B0B0D" stroke="rgba(212,175,55,0.22)" strokeWidth="1.2" />
          {/* Triangular index spire */}
          <path d="M35 58 L50 20 L65 58" fill="none" stroke={strokeMain} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
          {/* Thumbs horizontal seal */}
          <line x1="35" y1="58" x2="65" y2="58" stroke={strokeMain} strokeWidth="1.8" strokeLinecap="round" />
          {/* Soft inward clasp */}
          <ellipse cx="50" cy="69" rx="18" ry="10" fill="rgba(212,175,55,0.08)" stroke={strokeSub} strokeWidth="1.5" />
          <path d="M40 67 L60 67 M42 72 L58 72" stroke={strokeSub} strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );

    case 'Kai': // Todos los dedos entrelazados hacia afuera formando un escudo compacto
      return (
        <svg viewBox="0 0 100 100" width={size} height={size} aria-label="Mudra Kai">
          <circle cx="50" cy="50" r="44" fill="#0B0B0D" stroke="rgba(212,175,55,0.22)" strokeWidth="1.2" />
          {/* Compact outer woven shield */}
          <polygon
            points="50,22 74,38 70,72 30,72 26,38"
            fill="rgba(212,175,55,0.08)"
            stroke={strokeMain}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          {/* Crossed outer fingers lattice */}
          <path d="M34 40 L66 40 M32 48 L68 48 M33 56 L67 56 M35 64 L65 64" stroke={strokeSub} strokeWidth="1.5" strokeLinecap="round" />
          <line x1="50" y1="26" x2="50" y2="70" stroke={strokeMain} strokeWidth="1.3" strokeDasharray="3 3" />
        </svg>
      );

    case 'Jin': // Todos los dedos entrelazados hacia adentro cerrando las palmas (Bóveda interna)
      return (
        <svg viewBox="0 0 100 100" width={size} height={size} aria-label="Mudra Jin">
          <circle cx="50" cy="50" r="44" fill="#0B0B0D" stroke="rgba(212,175,55,0.22)" strokeWidth="1.2" />
          {/* Closed palms dome */}
          <path
            d="M26 68 C26 34, 42 26, 50 26 C58 26, 74 34, 74 68 Z"
            fill="rgba(212,175,55,0.07)"
            stroke={strokeMain}
            strokeWidth="1.9"
          />
          {/* Inward tucked fingers */}
          <circle cx="50" cy="52" r="11" fill="none" stroke={strokeSub} strokeWidth="1.4" strokeDasharray="2.5 2.5" />
          <circle cx="50" cy="52" r="4" fill={strokeMain} />
          <path d="M34 68 L66 68" stroke={strokeMain} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'Retsu': // Puño derecho rodea el índice izquierdo extendido verticalmente (Columna de sabiduría)
      return (
        <svg viewBox="0 0 100 100" width={size} height={size} aria-label="Mudra Retsu">
          <circle cx="50" cy="50" r="44" fill="#0B0B0D" stroke="rgba(212,175,55,0.22)" strokeWidth="1.2" />
          {/* Left index vertical column */}
          <rect x="46.5" y="16" width="7" height="58" rx="3.5" fill="rgba(245,208,97,0.16)" stroke={strokeMain} strokeWidth="2" />
          {/* Right fist wrapping rings */}
          <rect x="34" y="36" width="32" height="9" rx="4.5" fill="#0B0B0D" stroke={strokeMain} strokeWidth="1.7" />
          <rect x="33" y="46" width="34" height="9" rx="4.5" fill="#0B0B0D" stroke={strokeMain} strokeWidth="1.7" />
          <rect x="34" y="56" width="32" height="9" rx="4.5" fill="#0B0B0D" stroke={strokeSub} strokeWidth="1.6" />
          {/* Base wrist support */}
          <path d="M38 76 L62 76" stroke={strokeSub} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'Zai': // Palmas abiertas hacia afuera formando un triángulo con pulgares e índices
      return (
        <svg viewBox="0 0 100 100" width={size} height={size} aria-label="Mudra Zai">
          <circle cx="50" cy="50" r="44" fill="#0B0B0D" stroke="rgba(212,175,55,0.22)" strokeWidth="1.2" />
          {/* Solar / spatial triangle */}
          <polygon
            points="50,24 76,66 24,66"
            fill="rgba(245,208,97,0.1)"
            stroke={strokeMain}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Open outer palm rays */}
          <path d="M34 38 L22 28 M30 48 L18 44 M66 38 L78 28 M70 48 L82 44" stroke={strokeSub} strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="50" cy="51" r="5" fill="none" stroke={strokeSub} strokeWidth="1.3" />
        </svg>
      );

    case 'Zen': // Mano izquierda reposa abierta sobre la derecha, pulgares tocándose formando óvalo sereno (Dhyana)
    default:
      return (
        <svg viewBox="0 0 100 100" width={size} height={size} aria-label="Mudra Zen">
          <circle cx="50" cy="50" r="44" fill="#0B0B0D" stroke="rgba(212,175,55,0.22)" strokeWidth="1.2" />
          {/* Cosmic meditation oval (thumbs touching) */}
          <ellipse cx="50" cy="48" rx="24" ry="13" fill="rgba(245,208,97,0.08)" stroke={strokeMain} strokeWidth="1.9" />
          <circle cx="50" cy="35" r="2.6" fill={strokeMain} />
          {/* Left palm resting over right palm */}
          <path d="M22 60 C34 70, 66 70, 78 60" fill="none" stroke={strokeMain} strokeWidth="2" strokeLinecap="round" />
          <path d="M25 67 C36 77, 64 77, 75 67" fill="none" stroke={strokeSub} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
  }
}

export default function KujiInAnchor() {
  const protocol = KUJI_IN_PROTOCOL;
  const presetSeals = KUJI_IN_QUICK_PRESET_SEALS; // Rin, Pyō, Retsu
  const storageKey = getScopedKey('rtg_kuji_sessions');

  const kujiPreFocusAutoStart = useRTGStore(state => state.kujiPreFocusAutoStart);
  const clearKujiPreFocusAutoStart = useRTGStore(state => state.clearKujiPreFocusAutoStart);
  const setActiveTab = useRTGStore(state => state.setActiveTab);

  const [sessionsCount, setSessionsCount] = useState(() => readKujiSessions(storageKey).length);

  // Quick 60s Pre-Focus Ritual State (20s Rin -> 20s Pyo -> 20s Retsu)
  const STEP_SEC = 20;
  const [ritualMode, setRitualMode] = useState('idle'); // 'idle' | 'running' | 'paused' | 'done'
  const [ritualIdx, setRitualIdx] = useState(0);
  const [ritualSecLeft, setRitualSecLeft] = useState(STEP_SEC);

  // Individual Seal Detail & Single Practice Timer
  const [selectedSealOrder, setSelectedSealOrder] = useState(null);
  const [singleSealSec, setSingleSealSec] = useState(30);
  const [singleSealRunning, setSingleSealRunning] = useState(false);

  const ritualTimerRef = useRef(null);
  const ritualIdxRef = useRef(ritualIdx);
  ritualIdxRef.current = ritualIdx;

  const singleTimerRef = useRef(null);

  const recordSession = (modeLabel) => {
    try {
      const prev = readKujiSessions(storageKey);
      const next = [
        {
          id: Date.now(),
          mode: modeLabel,
          completedAt: new Date().toISOString()
        },
        ...prev
      ];
      window.localStorage.setItem(storageKey, JSON.stringify(next));
      setSessionsCount(next.length);
    } catch {
      // ignore storage quota errors
    }
  };

  const startQuickRitual = () => {
    setSingleSealRunning(false);
    setRitualIdx(0);
    ritualIdxRef.current = 0;
    setRitualSecLeft(STEP_SEC);
    setRitualMode('running');
  };

  // Auto-start when navigated from Friccion / Deep Work via openKujiPreFocus()
  useEffect(() => {
    if (kujiPreFocusAutoStart) {
      clearKujiPreFocusAutoStart();
      startQuickRitual();
    }
  }, [kujiPreFocusAutoStart]);

  // 60s Ritual interval
  useEffect(() => {
    if (ritualMode !== 'running') {
      if (ritualTimerRef.current) clearInterval(ritualTimerRef.current);
      return;
    }

    ritualTimerRef.current = setInterval(() => {
      setRitualSecLeft(prev => {
        if (prev > 1) return prev - 1;

        const curr = ritualIdxRef.current;
        if (curr < presetSeals.length - 1) {
          const next = curr + 1;
          ritualIdxRef.current = next;
          setRitualIdx(next);
          return STEP_SEC;
        }

        clearInterval(ritualTimerRef.current);
        setRitualMode('done');
        recordSession('pre-focus-60s');
        return 0;
      });
    }, 1000);

    return () => {
      if (ritualTimerRef.current) clearInterval(ritualTimerRef.current);
    };
  }, [ritualMode]);

  // Individual seal timer
  useEffect(() => {
    if (!singleSealRunning) {
      if (singleTimerRef.current) clearInterval(singleTimerRef.current);
      return;
    }

    singleTimerRef.current = setInterval(() => {
      setSingleSealSec(prev => {
        if (prev > 1) return prev - 1;
        clearInterval(singleTimerRef.current);
        setSingleSealRunning(false);
        recordSession(`seal-${selectedSealOrder}`);
        return 0;
      });
    }, 1000);

    return () => {
      if (singleTimerRef.current) clearInterval(singleTimerRef.current);
    };
  }, [singleSealRunning, selectedSealOrder]);

  const activeRitualSeal = presetSeals[ritualIdx] || presetSeals[0];
  const ringR = 66;
  const ringC = 2 * Math.PI * ringR;
  const ringOffset = ringC * (1 - ritualSecLeft / STEP_SEC);

  const selectedSeal = protocol.seals.find(s => s.order === selectedSealOrder) || null;

  return (
    <div id="kuji-in-anchor-root" className="animate-fadeIn" style={{ display: 'flex', flexDirection: 'column', gap: '18px', color: 'var(--white-soft)' }}>
      {/* Header + Sessions Counter */}
      <div
        style={{
          background: 'var(--black-card)',
          border: '1px solid rgba(212, 175, 55, 0.28)',
          borderRadius: '14px',
          padding: '18px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px'
        }}
      >
        <div style={{ flex: '1 1 240px' }}>
          <span
            style={{
              fontSize: '0.58rem',
              fontWeight: 800,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: '#0B0B0D',
              background: 'linear-gradient(135deg, #D4AF37, #F5D061)',
              padding: '2px 8px',
              borderRadius: '999px'
            }}
          >
            KUJI-IN · ANCLAJE NEUROMOTOR
          </span>
          <h3 style={{ margin: '6px 0 2px', fontSize: '1.16rem', fontWeight: 800, color: 'var(--gold-light)' }}>
            {protocol.title}
          </h3>
          <p style={{ margin: '0 0 6px', fontSize: '0.75rem', color: 'var(--white-dim)' }}>
            {protocol.subtitle}
          </p>
          <p style={{ margin: 0, fontSize: '0.67rem', color: 'var(--white-dim)', lineHeight: 1.4 }}>
            {protocol.originNote}
          </p>
        </div>

        <div
          style={{
            background: 'rgba(212, 175, 55, 0.08)',
            border: '1px solid rgba(212, 175, 55, 0.35)',
            borderRadius: '10px',
            padding: '8px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <Award size={16} color="#F5D061" />
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.95rem', fontWeight: 900, color: 'var(--gold-light)', lineHeight: 1 }}>
              {sessionsCount}
            </div>
            <div style={{ fontSize: '0.56rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--white-dim)' }}>
              Anclajes Sellados
            </div>
          </div>
        </div>
      </div>

      {/* Featured Top Button & Guided 60s Pre-Focus Sequence */}
      <div
        style={{
          background: 'linear-gradient(145deg, #0B0B0D 0%, #12110E 100%)',
          border: '1.5px solid #D4AF37',
          borderRadius: '14px',
          padding: '18px',
          boxShadow: '0 8px 28px rgba(212, 175, 55, 0.12)'
        }}
      >
        {ritualMode === 'idle' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'center', textAlign: 'center' }}>
            <div style={{ fontSize: '0.66rem', fontWeight: 800, letterSpacing: '0.12em', color: 'var(--gold-mid)', textTransform: 'uppercase' }}>
              Secuencia Táctica de Entrada (20s × 3)
            </div>
            <button
              type="button"
              id="kuji-prefocus-60s-btn"
              onClick={startQuickRitual}
              style={{
                width: '100%',
                maxWidth: '460px',
                background: 'linear-gradient(135deg, #D4AF37 0%, #F5D061 100%)',
                color: '#0B0B0D',
                border: 'none',
                borderRadius: '11px',
                padding: '14px 18px',
                fontSize: '0.8rem',
                fontWeight: 900,
                letterSpacing: '0.05em',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: '0 4px 18px rgba(212, 175, 55, 0.28)'
              }}
            >
              <Sparkles size={16} />
              Ritual Pre-Foco 60s (3 Sellos: Rin → Pyō → Retsu)
            </button>
            <span style={{ fontSize: '0.68rem', color: 'var(--white-dim)' }}>
              Firmeza corporal (Rin) · Dirección de energía (Pyō) · Corte de distracción (Retsu)
            </span>
          </div>
        )}

        {(ritualMode === 'running' || ritualMode === 'paused') && activeRitualSeal && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '12px' }}>
            {/* 3-Step Indicator */}
            <div style={{ display: 'flex', gap: '8px', width: '100%', maxWidth: '360px' }}>
              {presetSeals.map((seal, idx) => (
                <div
                  key={seal.order}
                  style={{
                    flex: 1,
                    padding: '5px 8px',
                    borderRadius: '8px',
                    border: `1px solid ${idx === ritualIdx ? '#F5D061' : 'rgba(212, 175, 55, 0.22)'}`,
                    background: idx === ritualIdx ? 'rgba(245, 208, 97, 0.14)' : idx < ritualIdx ? 'rgba(212, 175, 55, 0.08)' : 'transparent',
                    fontSize: '0.65rem',
                    fontWeight: 800,
                    color: idx <= ritualIdx ? '#F5D061' : 'rgba(245, 245, 247, 0.5)'
                  }}
                >
                  {idx + 1}. {seal.name} ({seal.kanji})
                </div>
              ))}
            </div>

            {/* Countdown Ring + Mudra SVG inside */}
            <div style={{ position: 'relative', width: '154px', height: '154px', margin: '4px 0' }}>
              <svg viewBox="0 0 154 154" width="154" height="154" style={{ transform: 'rotate(-90deg)' }}>
                <circle cx="77" cy="77" r={ringR} fill="none" stroke="rgba(212, 175, 55, 0.16)" strokeWidth="5" />
                <circle
                  cx="77"
                  cy="77"
                  r={ringR}
                  fill="none"
                  stroke="#F5D061"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={ringC}
                  strokeDashoffset={ringOffset}
                  style={{ transition: 'stroke-dashoffset 0.8s linear' }}
                />
              </svg>
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <KujiMudraSVG sealName={activeRitualSeal.name} size={74} />
                <span style={{ fontSize: '0.92rem', fontWeight: 900, color: 'var(--gold-light)', fontFamily: 'var(--font-mono)', marginTop: '2px' }}>
                  {ritualSecLeft}s
                </span>
              </div>
            </div>

            <div>
              <div style={{ fontSize: '1rem', fontWeight: 900, color: 'var(--gold-light)' }}>
                Sello {activeRitualSeal.order} · {activeRitualSeal.name} ({activeRitualSeal.kanji}) — {activeRitualSeal.archetype}
              </div>
              <p style={{ margin: '4px auto', maxWidth: '430px', fontSize: '0.73rem', color: 'var(--white-dim)' }}>
                <strong>Mudra:</strong> {activeRitualSeal.mudraSummary}
              </p>
              <p style={{ margin: '4px auto', maxWidth: '430px', fontSize: '0.73rem', color: 'var(--gold-mid)' }}>
                <strong>Respiración:</strong> {activeRitualSeal.breathCue}
              </p>
              <div
                style={{
                  marginTop: '8px',
                  padding: '8px 14px',
                  borderRadius: '8px',
                  background: 'rgba(212, 175, 55, 0.08)',
                  border: '1px solid rgba(212, 175, 55, 0.3)',
                  fontSize: '0.78rem',
                  fontWeight: 800,
                  color: 'var(--white-soft)',
                  fontStyle: 'italic'
                }}
              >
                "{activeRitualSeal.anchorPhrase}"
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '4px' }}>
              <button
                type="button"
                onClick={() => setRitualMode(m => (m === 'running' ? 'paused' : 'running'))}
                style={{
                  background: 'rgba(212, 175, 55, 0.14)',
                  color: 'var(--gold-light)',
                  border: '1px solid #D4AF37',
                  borderRadius: '9px',
                  padding: '8px 16px',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                {ritualMode === 'running' ? <><Pause size={14} /> Pausar</> : <><Play size={14} /> Reanudar</>}
              </button>
              <button
                type="button"
                onClick={() => setRitualMode('idle')}
                style={{
                  background: 'transparent',
                  color: 'var(--white-dim)',
                  border: '1px solid rgba(212, 175, 55, 0.25)',
                  borderRadius: '9px',
                  padding: '8px 14px',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

        {ritualMode === 'done' && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '12px' }}>
            <div style={{ fontSize: '0.66rem', fontWeight: 900, letterSpacing: '0.14em', color: 'var(--gold-light)', textTransform: 'uppercase' }}>
              Anclaje 60s Completado · Rin → Pyō → Retsu
            </div>
            <div style={{ fontSize: '0.96rem', fontWeight: 800, color: 'var(--white-soft)' }}>
              "Corto la distracción; solo existe esta tarea."
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center' }}>
              <button
                type="button"
                id="kuji-back-to-deepwork-btn"
                onClick={() => setActiveTab('todo')}
                style={{
                  background: 'linear-gradient(135deg, #D4AF37 0%, #F5D061 100%)',
                  color: '#0B0B0D',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '11px 20px',
                  fontSize: '0.76rem',
                  fontWeight: 900,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px'
                }}
              >
                <ArrowLeft size={15} />
                Volver a Deep Work
              </button>
              <button
                type="button"
                onClick={() => setRitualMode('idle')}
                style={{
                  background: 'transparent',
                  color: 'var(--gold-light)',
                  border: '1px solid rgba(212, 175, 55, 0.35)',
                  borderRadius: '10px',
                  padding: '11px 16px',
                  fontSize: '0.73rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <RotateCcw size={14} />
                Repetir
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 9 Seals Grid */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <span style={{ fontSize: '0.68rem', fontWeight: 800, letterSpacing: '0.1em', color: 'var(--gold-mid)', textTransform: 'uppercase' }}>
            Matriz de los 9 Sellos · Toca un sello para practicar
          </span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))',
            gap: '12px'
          }}
        >
          {protocol.seals.map(seal => {
            const isSelected = selectedSealOrder === seal.order;
            return (
              <button
                key={seal.order}
                type="button"
                onClick={() => {
                  if (isSelected) {
                    setSelectedSealOrder(null);
                    setSingleSealRunning(false);
                  } else {
                    setSelectedSealOrder(seal.order);
                    setSingleSealRunning(false);
                    setSingleSealSec(30);
                  }
                }}
                style={{
                  background: isSelected ? 'rgba(212, 175, 55, 0.11)' : '#0B0B0D',
                  border: `1px solid ${isSelected ? '#F5D061' : 'rgba(212, 175, 55, 0.24)'}`,
                  borderRadius: '12px',
                  padding: '14px 12px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '8px',
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.6rem', fontWeight: 800, color: 'var(--white-dim)', fontFamily: 'var(--font-mono)' }}>
                    0{seal.order}
                  </span>
                  {seal.quickPreset && (
                    <span
                      style={{
                        fontSize: '0.52rem',
                        fontWeight: 800,
                        color: '#0B0B0D',
                        background: '#D4AF37',
                        padding: '1px 6px',
                        borderRadius: '999px',
                        textTransform: 'uppercase'
                      }}
                    >
                      Pre-Foco
                    </span>
                  )}
                  <span style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--gold-light)' }}>{seal.kanji}</span>
                </div>

                <KujiMudraSVG sealName={seal.name} size={68} />

                <div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 900, color: 'var(--gold-light)' }}>
                    {seal.name}
                  </div>
                  <div style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--white-soft)', marginTop: '1px' }}>
                    {seal.archetype}
                  </div>
                  <div style={{ fontSize: '0.62rem', color: 'var(--white-dim)', marginTop: '4px', lineHeight: 1.3 }}>
                    {seal.bestUseCase}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Expandable Detail / Practice Timer for Selected Seal */}
      {selectedSeal && (
        <div
          className="animate-fadeIn"
          style={{
            background: 'var(--black-card)',
            border: '1.5px solid #F5D061',
            borderRadius: '14px',
            padding: '18px',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.65)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <KujiMudraSVG sealName={selectedSeal.name} size={64} />
              <div>
                <span style={{ fontSize: '0.6rem', fontWeight: 800, color: 'var(--gold-mid)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                  Sello 0{selectedSeal.order} · {selectedSeal.kanji}
                </span>
                <h4 style={{ margin: '2px 0', fontSize: '1.05rem', fontWeight: 900, color: 'var(--gold-light)' }}>
                  {selectedSeal.name} — {selectedSeal.archetype}
                </h4>
                <div style={{ fontSize: '0.68rem', color: 'var(--white-dim)' }}>
                  Uso óptimo: {selectedSeal.bestUseCase}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedSealOrder(null);
                setSingleSealRunning(false);
              }}
              style={{ background: 'transparent', border: 'none', color: 'var(--white-dim)', cursor: 'pointer', padding: '4px' }}
            >
              <X size={18} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.75rem', lineHeight: 1.45, marginBottom: '14px' }}>
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(212,175,55,0.18)', borderRadius: '9px', padding: '10px 12px' }}>
              <strong style={{ color: 'var(--gold-light)' }}>Configuración Manual (Mudra): </strong>
              <span style={{ color: 'var(--white-dim)' }}>{selectedSeal.mudraSummary}</span>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(212,175,55,0.18)', borderRadius: '9px', padding: '10px 12px' }}>
              <strong style={{ color: 'var(--gold-mid)' }}>Pauta Respiratoria: </strong>
              <span style={{ color: 'var(--white-dim)' }}>{selectedSeal.breathCue}</span>
            </div>
            <div style={{ background: 'rgba(212,175,55,0.08)', border: '1px solid rgba(212,175,55,0.3)', borderRadius: '9px', padding: '10px 12px', fontStyle: 'italic', color: 'var(--white-soft)', fontWeight: 700 }}>
              "{selectedSeal.anchorPhrase}"
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Timer size={16} color="#F5D061" />
              <span style={{ fontSize: '1rem', fontWeight: 900, fontFamily: 'var(--font-mono)', color: 'var(--gold-light)' }}>
                00:{String(singleSealSec).padStart(2, '0')}
              </span>
              <span style={{ fontSize: '0.66rem', color: 'var(--white-dim)' }}>
                Práctica individual (30s)
              </span>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={() => {
                  if (singleSealSec === 0) setSingleSealSec(30);
                  setSingleSealRunning(r => !r);
                }}
                style={{
                  background: 'linear-gradient(135deg, #D4AF37, #F5D061)',
                  color: '#0B0B0D',
                  border: 'none',
                  borderRadius: '9px',
                  padding: '8px 16px',
                  fontSize: '0.72rem',
                  fontWeight: 900,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                {singleSealRunning ? <><Pause size={14} /> Pausar</> : <><Play size={14} fill="#0B0B0D" /> Practicar Sello</>}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSingleSealRunning(false);
                  setSingleSealSec(30);
                }}
                style={{
                  background: 'transparent',
                  color: 'var(--white-dim)',
                  border: '1px solid rgba(212, 175, 55, 0.28)',
                  borderRadius: '9px',
                  padding: '8px 12px',
                  fontSize: '0.72rem',
                  cursor: 'pointer'
                }}
              >
                <RotateCcw size={14} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
