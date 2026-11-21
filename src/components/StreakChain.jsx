import React, { useState, useEffect, useRef } from 'react';

/**
 * StreakChain — Cadena de eslabones dorados visual
 * Cada eslabón = 1 día de racha
 * Niveles: bronce (1-7), plata (8-21), oro (22+)
 * Animación de ruptura cuando streak cae a 0
 */
export default function StreakChain({ streak = 0, history = {} }) {
  const [showBreak, setShowBreak] = useState(false);
  const [prevStreak, setPrevStreak] = useState(() => {
    try { return parseInt(localStorage.getItem('rtg_prev_streak') || '0'); } catch { return 0; }
  });
  const scrollRef = useRef(null);
  const audioCtxRef = useRef(null);

  // Detect break
  useEffect(() => {
    if (prevStreak > 0 && streak === 0) {
      setShowBreak(true);
      playBreakSound();
      const t = setTimeout(() => setShowBreak(false), 3000);
      return () => clearTimeout(t);
    }
    localStorage.setItem('rtg_prev_streak', String(streak));
    setPrevStreak(streak);
  }, [streak]);

  const playBreakSound = () => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      // Metallic clink
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1200, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.3);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + 0.5);
    } catch (e) { /* silent fail */ }
  };

  const getColor = (dayIdx) => {
    if (dayIdx < 7) return { fill: '#CD7F32', stroke: '#A0621E', label: 'Bronce' };
    if (dayIdx < 21) return { fill: '#C0C0C0', stroke: '#909090', label: 'Plata' };
    return { fill: '#D4A853', stroke: '#A87B2F', label: 'Oro' };
  };

  const maxVisible = Math.min(streak, 30);

  if (streak === 0 && !showBreak) return null;

  // Break animation
  if (showBreak) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', gap: '4px',
        background: 'rgba(251,113,133,0.1)',
        border: '1px solid rgba(251,113,133,0.3)',
        borderRadius: '99px', padding: '5px 12px',
        animation: 'shakeX 0.5s ease'
      }}>
        <span style={{ fontSize: '0.9rem' }}>💔</span>
        <span style={{
          fontFamily: 'var(--font-mono)', fontSize: '0.7rem',
          fontWeight: 700, color: 'var(--red-alert)', letterSpacing: '0.04em'
        }}>
          CADENA ROTA
        </span>
        <style>{`
          @keyframes shakeX {
            0%, 100% { transform: translateX(0); }
            20% { transform: translateX(-4px); }
            40% { transform: translateX(4px); }
            60% { transform: translateX(-3px); }
            80% { transform: translateX(2px); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '2px',
      background: 'rgba(212,168,83,0.08)',
      border: '1px solid rgba(212,168,83,0.2)',
      borderRadius: '99px', padding: '4px 10px 4px 8px',
      overflow: 'hidden', maxWidth: '180px',
      position: 'relative'
    }} ref={scrollRef}>
      {/* Chain links SVG */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '0px',
        overflowX: 'auto', scrollbarWidth: 'none',
        maxWidth: '110px'
      }}>
        {Array.from({ length: Math.min(maxVisible, 12) }).map((_, i) => {
          const dayIdx = i;
          const c = getColor(dayIdx);
          const isLast = i === Math.min(maxVisible, 12) - 1;
          return (
            <svg key={i} width="14" height="20" viewBox="0 0 14 20" style={{
              flexShrink: 0,
              animation: isLast ? 'breatheScale 2s ease-in-out infinite' : 'none',
              filter: isLast ? `drop-shadow(0 0 3px ${c.fill})` : 'none'
            }}>
              <ellipse cx="7" cy="10" rx="5" ry="8"
                fill="none" stroke={c.fill} strokeWidth="2.5"
                opacity={0.9}
              />
              {/* Inner shine */}
              <ellipse cx="5.5" cy="7" rx="1.5" ry="3"
                fill={c.fill} opacity="0.2"
              />
            </svg>
          );
        })}
      </div>

      {/* Counter */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '3px', marginLeft: '2px' }}>
        <span className="streak-flame" style={{ fontSize: '0.85rem' }}>🔥</span>
        <span style={{
          fontFamily: 'var(--font-mono)', fontSize: '0.75rem',
          fontWeight: 700, color: getColor(streak - 1).fill,
          minWidth: '28px'
        }}>
          {streak}d
        </span>
      </div>
    </div>
  );
}
