import React, { useState, useEffect, useRef } from 'react';
import { NEIDAN_QI_SHEN_PROTOCOL } from '../data/alchemyProtocols.ts';
import { getScopedKey } from '../hooks/useLocalStorage.js';
import { ShieldAlert, Flame, Check, Play, Pause, Square, RotateCcw, ChevronDown, ChevronUp, Award, Leaf, AlertTriangle } from 'lucide-react';

function readSessionsList(storageKey) {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function formatMMSS(sec) {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function NeidanSession() {
  const protocol = NEIDAN_QI_SHEN_PROTOCOL;
  const storageKey = getScopedKey('rtg_neidan_sessions');

  const [completedCount, setCompletedCount] = useState(() => readSessionsList(storageKey).length);
  const [showCandleCard, setShowCandleCard] = useState(true);
  const [showNutrition, setShowNutrition] = useState(false);

  // 4-step posture checklist
  const [checkedMap, setCheckedMap] = useState({
    cervical: false,
    tongue: false,
    gaze: false,
    crown: false
  });

  // 3-phase guided timer
  const phases = protocol.phases;
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(phases[0].durationSec);
  const [isRunning, setIsRunning] = useState(false);
  const [forcedCloseNotice, setForcedCloseNotice] = useState(false);
  const [sessionFinishedBanner, setSessionFinishedBanner] = useState(false);

  const timerRef = useRef(null);
  const phaseIdxRef = useRef(phaseIdx);
  phaseIdxRef.current = phaseIdx;

  const recordCompletedSession = () => {
    try {
      const list = readSessionsList(storageKey);
      const next = [
        {
          id: Date.now(),
          protocolId: protocol.id,
          completedAt: new Date().toISOString()
        },
        ...list
      ];
      window.localStorage.setItem(storageKey, JSON.stringify(next));
      setCompletedCount(next.length);
    } catch {
      // safe fallback
    }
  };

  useEffect(() => {
    if (!isRunning) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev > 1) return prev - 1;

        const currentIdx = phaseIdxRef.current;
        if (currentIdx < phases.length - 1) {
          const nextIdx = currentIdx + 1;
          phaseIdxRef.current = nextIdx;
          setPhaseIdx(nextIdx);
          if (nextIdx === 2) setForcedCloseNotice(false);
          return phases[nextIdx].durationSec;
        }

        // Phase 3 finished -> record session & close cleanly
        clearInterval(timerRef.current);
        setIsRunning(false);
        setForcedCloseNotice(false);
        setSessionFinishedBanner(true);
        recordCompletedSession();
        return 0;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning]);

  const togglePosture = (id) => {
    setCheckedMap(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const checkedCount = Object.values(checkedMap).filter(Boolean).length;
  const allPostureReady = checkedCount === protocol.postureChecklist.length;

  const handleStartOrResume = () => {
    setSessionFinishedBanner(false);
    if (secondsLeft <= 0) {
      setPhaseIdx(0);
      phaseIdxRef.current = 0;
      setSecondsLeft(phases[0].durationSec);
    }
    setIsRunning(true);
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  // MANDATORY Phase 3 transition whenever stopping/cancelling from Phase 1 or Phase 2
  const handleStopOrClose = () => {
    if (phaseIdx < 2 && (isRunning || secondsLeft < phases[phaseIdx].durationSec)) {
      setPhaseIdx(2);
      phaseIdxRef.current = 2;
      setSecondsLeft(phases[2].durationSec);
      setForcedCloseNotice(true);
      setSessionFinishedBanner(false);
      setIsRunning(true);
      return;
    }
    if (phaseIdx < 2) {
      // Even if stopped right after touching Phase 1/2 controls, anchor to Phase 3
      setPhaseIdx(2);
      phaseIdxRef.current = 2;
      setSecondsLeft(phases[2].durationSec);
      setForcedCloseNotice(true);
      setIsRunning(true);
      return;
    }
    // Already in Phase 3: reset only if not running, or keep mandatory notice
    if (!isRunning && secondsLeft === 0) {
      setPhaseIdx(0);
      phaseIdxRef.current = 0;
      setSecondsLeft(phases[0].durationSec);
      setForcedCloseNotice(false);
    }
  };

  const handleResetFull = () => {
    if (phaseIdx < 2 && (isRunning || secondsLeft < phases[phaseIdx].durationSec)) {
      // Transition to mandatory Phase 3 instead of abrupt abort
      setPhaseIdx(2);
      phaseIdxRef.current = 2;
      setSecondsLeft(phases[2].durationSec);
      setForcedCloseNotice(true);
      setIsRunning(true);
      return;
    }
    setIsRunning(false);
    setPhaseIdx(0);
    phaseIdxRef.current = 0;
    setSecondsLeft(phases[0].durationSec);
    setForcedCloseNotice(false);
    setSessionFinishedBanner(false);
  };

  const currentPhase = phases[phaseIdx];
  const phaseProgress = currentPhase.durationSec > 0 ? secondsLeft / currentPhase.durationSec : 0;
  const ringRadius = 76;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashoffset = ringCircumference * (1 - phaseProgress);

  return (
    <div id="neidan-session-root" className="animate-fadeIn" style={{ display: 'flex', flexDirection: 'column', gap: '18px', color: 'var(--white-soft)' }}>
      {/* Safety Notice Banner */}
      <div
        role="note"
        style={{
          background: 'rgba(212, 175, 55, 0.06)',
          border: '1px solid rgba(212, 175, 55, 0.38)',
          borderLeft: '3px solid #D4AF37',
          borderRadius: '10px',
          padding: '12px 14px',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '10px'
        }}
      >
        <ShieldAlert size={18} color="#F5D061" style={{ flexShrink: 0, marginTop: '2px' }} />
        <div style={{ fontSize: '0.73rem', lineHeight: 1.48, color: 'var(--white-dim)' }}>
          <strong style={{ color: 'var(--gold-light)', letterSpacing: '0.04em', textTransform: 'uppercase', fontSize: '0.66rem', display: 'block', marginBottom: '2px' }}>
            Aviso de Seguridad Fisiológica
          </strong>
          {protocol.safetyNotice}
        </div>
      </div>

      {/* Header Card */}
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
          gap: '12px',
          boxShadow: '0 8px 28px rgba(0, 0, 0, 0.55)'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span
              style={{
                fontSize: '0.6rem',
                fontWeight: 800,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: '#0B0B0D',
                background: 'linear-gradient(135deg, #D4AF37, #F5D061)',
                padding: '2px 8px',
                borderRadius: '999px'
              }}
            >
              NEIDAN · {protocol.totalDurationLabel}
            </span>
          </div>
          <h3 style={{ margin: '4px 0 2px', fontSize: '1.2rem', fontWeight: 800, color: 'var(--gold-light)', letterSpacing: '0.02em' }}>
            {protocol.title}
          </h3>
          <p style={{ margin: 0, fontSize: '0.76rem', color: 'var(--white-dim)' }}>
            {protocol.subtitle}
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
              {completedCount}
            </div>
            <div style={{ fontSize: '0.56rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--white-dim)' }}>
              Sesiones Completadas
            </div>
          </div>
        </div>
      </div>

      {/* (a) Collapsible Card: Analogía de la Vela (San Bao) & Los 4 Pilares */}
      <div
        style={{
          background: 'var(--black-card)',
          border: '1px solid rgba(212, 175, 55, 0.24)',
          borderRadius: '14px',
          overflow: 'hidden'
        }}
      >
        <button
          type="button"
          onClick={() => setShowCandleCard(v => !v)}
          style={{
            width: '100%',
            background: 'transparent',
            border: 'none',
            padding: '14px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'pointer',
            color: 'var(--gold-light)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Flame size={17} color="#D4AF37" />
            <span style={{ fontSize: '0.78rem', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              Analogía de la Vela (San Bao) & Los 4 Pilares
            </span>
          </div>
          {showCandleCard ? <ChevronUp size={17} color="#D4AF37" /> : <ChevronDown size={17} color="#D4AF37" />}
        </button>

        {showCandleCard && (
          <div style={{ padding: '4px 16px 18px', borderTop: '1px solid rgba(212, 175, 55, 0.14)' }}>
            {/* Candle SVG + San Bao Triad */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '88px 1fr',
                gap: '14px',
                alignItems: 'center',
                background: 'rgba(212, 175, 55, 0.03)',
                border: '1px solid rgba(212, 175, 55, 0.16)',
                borderRadius: '10px',
                padding: '12px',
                marginTop: '12px',
                marginBottom: '14px'
              }}
            >
              {/* Minimalist Gold Linear Flame / Candle SVG */}
              <svg viewBox="0 0 80 110" width="76" height="102" style={{ margin: '0 auto', display: 'block' }} aria-label="San Bao Vela">
                {/* Shen - Halo Radiance */}
                <circle cx="40" cy="30" r="22" fill="none" stroke="#F5D061" strokeWidth="1" strokeDasharray="3 3" opacity="0.7" />
                <circle cx="40" cy="30" r="15" fill="none" stroke="#D4AF37" strokeWidth="0.9" opacity="0.45" />
                {/* Qi - Linear Flame */}
                <path
                  d="M40 12 C48 23, 50 33, 40 44 C30 33, 32 23, 40 12 Z"
                  fill="rgba(245, 208, 97, 0.12)"
                  stroke="#F5D061"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <path
                  d="M40 22 C44 28, 44 34, 40 40 C36 34, 36 28, 40 22 Z"
                  fill="none"
                  stroke="#D4AF37"
                  strokeWidth="1.1"
                />
                {/* Wick */}
                <line x1="40" y1="44" x2="40" y2="52" stroke="#D4AF37" strokeWidth="1.4" />
                {/* Jing - Wax Body */}
                <rect x="27" y="52" width="26" height="44" rx="4" fill="rgba(212, 175, 55, 0.05)" stroke="#D4AF37" strokeWidth="1.5" />
                <line x1="31" y1="64" x2="49" y2="64" stroke="rgba(212, 175, 55, 0.35)" strokeWidth="1" />
                <line x1="18" y1="96" x2="62" y2="96" stroke="#D4AF37" strokeWidth="1.4" strokeLinecap="round" />
              </svg>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.73rem', lineHeight: 1.42 }}>
                <div>
                  <span style={{ color: 'var(--gold-light)', fontWeight: 800 }}>SHEN · </span>
                  <span style={{ color: 'var(--white-dim)' }}>{protocol.candleAnalogy.shen}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--gold-mid)', fontWeight: 800 }}>QI · </span>
                  <span style={{ color: 'var(--white-dim)' }}>{protocol.candleAnalogy.qi}</span>
                </div>
                <div>
                  <span style={{ color: '#C5A030', fontWeight: 800 }}>JING · </span>
                  <span style={{ color: 'var(--white-dim)' }}>{protocol.candleAnalogy.jing}</span>
                </div>
              </div>
            </div>

            {/* 4 Pillars Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '10px' }}>
              {protocol.pillars.map((p, idx) => (
                <div
                  key={idx}
                  style={{
                    background: 'rgba(255, 255, 255, 0.015)',
                    border: '1px solid rgba(212, 175, 55, 0.18)',
                    borderRadius: '10px',
                    padding: '11px 12px'
                  }}
                >
                  <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--gold-light)', marginBottom: '4px' }}>
                    {p.title}
                  </div>
                  <div style={{ fontSize: '0.69rem', color: 'var(--white-dim)', lineHeight: 1.42 }}>
                    {p.summary}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* (b) Interactive 4-Step Posture Checklist + Carbon & Gold SVG Silhouette */}
      <div
        style={{
          background: 'var(--black-card)',
          border: '1px solid rgba(212, 175, 55, 0.26)',
          borderRadius: '14px',
          padding: '16px'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
          <div>
            <span style={{ fontSize: '0.62rem', fontWeight: 800, letterSpacing: '0.12em', color: 'var(--gold-mid)', textTransform: 'uppercase' }}>
              Calibración Somática Previa
            </span>
            <h4 style={{ margin: '2px 0 0', fontSize: '0.95rem', fontWeight: 800, color: 'var(--white-soft)' }}>
              Checklist Postural de 4 Puntos + Dan Tian Inferior
            </h4>
          </div>
          <span
            style={{
              fontSize: '0.65rem',
              fontWeight: 800,
              padding: '3px 10px',
              borderRadius: '999px',
              background: allPostureReady ? 'rgba(212, 175, 55, 0.2)' : 'rgba(255, 255, 255, 0.04)',
              border: `1px solid ${allPostureReady ? '#F5D061' : 'rgba(212, 175, 55, 0.25)'}`,
              color: allPostureReady ? '#F5D061' : 'rgba(245, 245, 247, 0.7)'
            }}
          >
            {checkedCount}/4 ALINEADOS
          </span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '16px',
            alignItems: 'center'
          }}
        >
          {/* Minimalist Carbon & Gold Meditating Silhouette SVG */}
          <div
            style={{
              background: 'radial-gradient(circle at 50% 45%, rgba(212, 175, 55, 0.09) 0%, #0B0B0D 72%)',
              border: '1px solid rgba(212, 175, 55, 0.2)',
              borderRadius: '12px',
              padding: '12px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center'
            }}
          >
            <svg viewBox="0 0 180 220" width="168" height="205" aria-label="Silueta postural Neidan">
              {/* Central Axis (Chong Mai / Spine) */}
              <line
                x1="90"
                y1="20"
                x2="90"
                y2="168"
                stroke={allPostureReady ? '#F5D061' : 'rgba(212, 175, 55, 0.35)'}
                strokeWidth={allPostureReady ? '1.8' : '1.1'}
                strokeDasharray="3 3"
              />

              {/* Head & Neck Linear Silhouette */}
              <circle cx="90" cy="46" r="19" fill="#0B0B0D" stroke="rgba(212, 175, 55, 0.65)" strokeWidth="1.5" />
              {/* Neck */}
              <path d="M83 64 L83 76 M97 64 L97 76" stroke="rgba(212, 175, 55, 0.55)" strokeWidth="1.4" />
              {/* Shoulders & Seated Torso */}
              <path
                d="M52 108 C54 84, 70 76, 90 76 C110 76, 126 84, 128 108 L136 154 C138 168, 122 178, 90 178 C58 178, 42 168, 44 154 Z"
                fill="rgba(212, 175, 55, 0.03)"
                stroke="rgba(212, 175, 55, 0.55)"
                strokeWidth="1.5"
              />
              {/* Crossed Legs Base */}
              <path
                d="M32 182 C36 168, 64 166, 90 172 C116 166, 144 168, 148 182 C146 194, 118 196, 90 194 C62 196, 34 194, 32 182 Z"
                fill="rgba(212, 175, 55, 0.04)"
                stroke="rgba(212, 175, 55, 0.6)"
                strokeWidth="1.5"
              />

              {/* Node 4: Crown (Baihui) */}
              <g>
                {checkedMap.crown && <circle cx="90" cy="24" r="10" fill="rgba(245, 208, 97, 0.22)" />}
                <circle
                  cx="90"
                  cy="24"
                  r={checkedMap.crown ? '5' : '3.5'}
                  fill={checkedMap.crown ? '#F5D061' : '#0B0B0D'}
                  stroke="#F5D061"
                  strokeWidth="1.6"
                />
                <text x="104" y="27" fill={checkedMap.crown ? '#F5D061' : 'rgba(245,245,247,0.55)'} fontSize="8" fontWeight="700">
                  Baihui
                </text>
              </g>

              {/* Node 3: Gaze */}
              <g>
                {checkedMap.gaze && <circle cx="90" cy="42" r="8" fill="rgba(245, 208, 97, 0.2)" />}
                <circle
                  cx="90"
                  cy="42"
                  r={checkedMap.gaze ? '4.2' : '3'}
                  fill={checkedMap.gaze ? '#F5D061' : '#0B0B0D'}
                  stroke="#D4AF37"
                  strokeWidth="1.5"
                />
                <text x="36" y="44" fill={checkedMap.gaze ? '#F5D061' : 'rgba(245,245,247,0.55)'} fontSize="8" fontWeight="700">
                  Mirada
                </text>
              </g>

              {/* Node 2: Tongue (Ren-Du) */}
              <g>
                {checkedMap.tongue && <circle cx="90" cy="54" r="8" fill="rgba(245, 208, 97, 0.2)" />}
                <circle
                  cx="90"
                  cy="54"
                  r={checkedMap.tongue ? '4.2' : '3'}
                  fill={checkedMap.tongue ? '#F5D061' : '#0B0B0D'}
                  stroke="#D4AF37"
                  strokeWidth="1.5"
                />
                <text x="113" y="57" fill={checkedMap.tongue ? '#F5D061' : 'rgba(245,245,247,0.55)'} fontSize="8" fontWeight="700">
                  Ren–Du
                </text>
              </g>

              {/* Node 1: Cervical */}
              <g>
                {checkedMap.cervical && <circle cx="90" cy="70" r="8" fill="rgba(245, 208, 97, 0.2)" />}
                <circle
                  cx="90"
                  cy="70"
                  r={checkedMap.cervical ? '4.2' : '3'}
                  fill={checkedMap.cervical ? '#F5D061' : '#0B0B0D'}
                  stroke="#D4AF37"
                  strokeWidth="1.5"
                />
                <text x="34" y="73" fill={checkedMap.cervical ? '#F5D061' : 'rgba(245,245,247,0.55)'} fontSize="8" fontWeight="700">
                  Cervical
                </text>
              </g>

              {/* Anchor Node: Dan Tian Inferior (always anchored, brighter as items are checked or in Phase 3) */}
              <g>
                <circle
                  cx="90"
                  cy="152"
                  r={phaseIdx === 2 || checkedCount > 0 ? '14' : '10'}
                  fill={phaseIdx === 2 ? 'rgba(245, 208, 97, 0.28)' : 'rgba(212, 175, 55, 0.14)'}
                />
                <circle
                  cx="90"
                  cy="152"
                  r="6"
                  fill={checkedCount > 0 || phaseIdx === 2 ? '#F5D061' : '#D4AF37'}
                  stroke="#0B0B0D"
                  strokeWidth="1.5"
                />
                <text x="90" y="210" textAnchor="middle" fill="#F5D061" fontSize="8.5" fontWeight="800" letterSpacing="0.06em">
                  DAN TIAN INFERIOR
                </text>
              </g>
            </svg>
          </div>

          {/* Interactive Checklist Buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
            {protocol.postureChecklist.map(item => {
              const active = !!checkedMap[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => togglePosture(item.id)}
                  style={{
                    background: active ? 'rgba(212, 175, 55, 0.12)' : 'rgba(255, 255, 255, 0.015)',
                    border: `1px solid ${active ? '#F5D061' : 'rgba(212, 175, 55, 0.2)'}`,
                    borderRadius: '10px',
                    padding: '10px 12px',
                    textAlign: 'left',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div
                    style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '6px',
                      border: `1.5px solid ${active ? '#F5D061' : 'rgba(212, 175, 55, 0.45)'}`,
                      background: active ? '#D4AF37' : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      marginTop: '1px'
                    }}
                  >
                    {active && <Check size={13} color="#0B0B0D" strokeWidth={3} />}
                  </div>
                  <div>
                    <div style={{ fontSize: '0.76rem', fontWeight: 800, color: active ? '#F5D061' : '#F5F5F7', marginBottom: '2px' }}>
                      {item.label}
                    </div>
                    <div style={{ fontSize: '0.68rem', color: 'var(--white-dim)', lineHeight: 1.38 }}>
                      {item.cue}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* (c) 3-Phase Guided Timer with Mandatory Phase 3 Close */}
      <div
        style={{
          background: 'var(--black-card)',
          border: `1.5px solid ${phaseIdx === 2 ? '#F5D061' : 'rgba(212, 175, 55, 0.32)'}`,
          borderRadius: '14px',
          padding: '20px 18px',
          boxShadow: phaseIdx === 2 ? '0 0 28px rgba(212, 175, 55, 0.16)' : 'none'
        }}
      >
        {/* Phase Selector / Stepper */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginBottom: '18px' }}>
          {phases.map((ph, idx) => {
            const isCurrent = idx === phaseIdx;
            return (
              <button
                key={ph.id}
                type="button"
                onClick={() => {
                  // If currently active in Phase 1 or 2 and trying to skip, only allow advancing or jumping to mandatory Phase 3
                  if ((isRunning || secondsLeft < phases[phaseIdx].durationSec) && phaseIdx < 2 && idx === 0 && phaseIdx === 1) {
                    return;
                  }
                  setIsRunning(false);
                  setPhaseIdx(idx);
                  phaseIdxRef.current = idx;
                  setSecondsLeft(ph.durationSec);
                  setForcedCloseNotice(false);
                }}
                style={{
                  background: isCurrent ? 'rgba(212, 175, 55, 0.16)' : 'rgba(255, 255, 255, 0.02)',
                  border: `1px solid ${isCurrent ? '#F5D061' : 'rgba(212, 175, 55, 0.2)'}`,
                  borderRadius: '9px',
                  padding: '8px 6px',
                  cursor: 'pointer',
                  textAlign: 'center'
                }}
              >
                <div style={{ fontSize: '0.58rem', fontWeight: 800, color: isCurrent ? '#F5D061' : 'rgba(245, 245, 247, 0.6)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Fase {idx + 1} {ph.mandatoryClose ? '· Cierre' : ''}
                </div>
                <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--white-soft)', marginTop: '2px' }}>
                  {formatMMSS(ph.durationSec)}
                </div>
              </button>
            );
          })}
        </div>

        {forcedCloseNotice && (
          <div
            style={{
              background: 'rgba(245, 208, 97, 0.1)',
              border: '1px solid #F5D061',
              borderRadius: '10px',
              padding: '10px 12px',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '0.72rem',
              color: 'var(--gold-light)'
            }}
          >
            <AlertTriangle size={16} color="#F5D061" style={{ flexShrink: 0 }} />
            <span>
              <strong>Transición de Seguridad Activa:</strong> Antes de finalizar la práctica, completa los 90 s obligatorios de anclaje en el Dan Tian Inferior.
            </span>
          </div>
        )}

        {sessionFinishedBanner && (
          <div
            style={{
              background: 'rgba(212, 175, 55, 0.12)',
              border: '1px solid #D4AF37',
              borderRadius: '10px',
              padding: '10px 12px',
              marginBottom: '16px',
              textAlign: 'center',
              fontSize: '0.75rem',
              fontWeight: 700,
              color: 'var(--gold-light)'
            }}
          >
            Sesión Neidan sellada en Dan Tian Inferior. Claridad estable lista para ejecutar.
          </div>
        )}

        {/* Timer Ring + Current Phase Instruction */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <div style={{ position: 'relative', width: '176px', height: '176px', marginBottom: '14px' }}>
            <svg viewBox="0 0 180 180" width="176" height="176" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="90" cy="90" r={ringRadius} fill="none" stroke="rgba(212, 175, 55, 0.14)" strokeWidth="6" />
              <circle
                cx="90"
                cy="90"
                r={ringRadius}
                fill="none"
                stroke="#F5D061"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringDashoffset}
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
              <div style={{ fontSize: '2.1rem', fontWeight: 900, color: 'var(--white-soft)', fontFamily: 'var(--font-mono)', letterSpacing: '-0.03em' }}>
                {formatMMSS(secondsLeft)}
              </div>
              <div style={{ fontSize: '0.58rem', fontWeight: 800, letterSpacing: '0.12em', color: 'var(--gold-mid)', textTransform: 'uppercase', marginTop: '4px' }}>
                {currentPhase.mandatoryClose ? 'ANCLAJE OBLIGATORIO' : isRunning ? 'EN CURSO' : 'PREPARADO'}
              </div>
            </div>
          </div>

          <h4 style={{ margin: '0 0 6px', fontSize: '0.98rem', fontWeight: 800, color: 'var(--gold-light)' }}>
            {currentPhase.title}
          </h4>
          <p style={{ margin: '0 auto 18px', maxWidth: '460px', fontSize: '0.76rem', color: 'var(--white-dim)', lineHeight: 1.5 }}>
            {currentPhase.instruction}
          </p>

          {/* Controls */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center' }}>
            {!isRunning ? (
              <button
                type="button"
                id="neidan-start-btn"
                onClick={handleStartOrResume}
                style={{
                  background: 'linear-gradient(135deg, #D4AF37, #F5D061)',
                  color: '#0B0B0D',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '11px 22px',
                  fontSize: '0.75rem',
                  fontWeight: 900,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px'
                }}
              >
                <Play size={15} fill="#0B0B0D" />
                {secondsLeft < currentPhase.durationSec && secondsLeft > 0 ? 'Reanudar Fase' : 'Iniciar Práctica'}
              </button>
            ) : (
              <button
                type="button"
                onClick={handlePause}
                style={{
                  background: 'rgba(212, 175, 55, 0.14)',
                  color: 'var(--gold-light)',
                  border: '1px solid #D4AF37',
                  borderRadius: '10px',
                  padding: '11px 20px',
                  fontSize: '0.74rem',
                  fontWeight: 800,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px'
                }}
              >
                <Pause size={15} />
                Pausar
              </button>
            )}

            {phaseIdx < 2 && (
              <button
                type="button"
                id="neidan-stop-to-dantian-btn"
                onClick={handleStopOrClose}
                style={{
                  background: 'rgba(255, 255, 255, 0.03)',
                  color: 'var(--gold-light)',
                  border: '1px solid rgba(212, 175, 55, 0.4)',
                  borderRadius: '10px',
                  padding: '11px 16px',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
                title="Detiene el ascenso e inicia el cierre obligatorio en Dan Tian"
              >
                <Square size={13} />
                Cerrar → Anclar Dan Tian (90s)
              </button>
            )}

            {phaseIdx === 2 && !isRunning && secondsLeft === 0 && (
              <button
                type="button"
                onClick={handleResetFull}
                style={{
                  background: 'transparent',
                  color: 'var(--white-dim)',
                  border: '1px solid rgba(212, 175, 55, 0.28)',
                  borderRadius: '10px',
                  padding: '11px 16px',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <RotateCcw size={14} />
                Nueva Sesión
              </button>
            )}
          </div>
        </div>
      </div>

      {/* (d) Collapsible Pragmatic Nutrition Support Accordion */}
      <div
        style={{
          background: 'var(--black-card)',
          border: '1px solid rgba(212, 175, 55, 0.22)',
          borderRadius: '14px',
          overflow: 'hidden'
        }}
      >
        <button
          type="button"
          onClick={() => setShowNutrition(v => !v)}
          style={{
            width: '100%',
            background: 'transparent',
            border: 'none',
            padding: '14px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'pointer',
            color: 'var(--gold-light)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Leaf size={17} color="#D4AF37" />
            <span style={{ fontSize: '0.76rem', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              Soporte Nutricional Pre-Práctica & Referencia Clásica
            </span>
          </div>
          {showNutrition ? <ChevronUp size={17} color="#D4AF37" /> : <ChevronDown size={17} color="#D4AF37" />}
        </button>

        {showNutrition && (
          <div style={{ padding: '12px 16px 18px', borderTop: '1px solid rgba(212, 175, 55, 0.14)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <p style={{ margin: 0, fontSize: '0.73rem', color: 'var(--white-dim)', lineHeight: 1.45 }}>
              {protocol.nutritionSupport.note}
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
              <div
                style={{
                  background: 'rgba(212, 175, 55, 0.04)',
                  border: '1px solid rgba(212, 175, 55, 0.22)',
                  borderRadius: '10px',
                  padding: '12px'
                }}
              >
                <div style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--gold-light)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>
                  Favorecer (Ligereza & Claridad)
                </div>
                <ul style={{ margin: 0, paddingLeft: '16px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.7rem', color: 'var(--white-dim)', lineHeight: 1.4 }}>
                  {protocol.nutritionSupport.favor.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>

              <div
                style={{
                  background: 'rgba(255, 255, 255, 0.015)',
                  border: '1px solid rgba(212, 175, 55, 0.16)',
                  borderRadius: '10px',
                  padding: '12px'
                }}
              >
                <div style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--gold-mid)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>
                  Evitar 2–3 h Antes de Sentarte
                </div>
                <ul style={{ margin: 0, paddingLeft: '16px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.7rem', color: 'var(--white-dim)', lineHeight: 1.4 }}>
                  {protocol.nutritionSupport.avoidBeforePractice.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div
              style={{
                fontSize: '0.66rem',
                color: 'var(--white-dim)',
                borderTop: '1px dashed rgba(212, 175, 55, 0.2)',
                paddingTop: '10px',
                fontStyle: 'italic'
              }}
            >
              {protocol.reference}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
