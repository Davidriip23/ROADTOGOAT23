import React, { useState, useEffect, useRef } from 'react';

/**
 * UnlockSeal — Animación fullscreen de sello dorado imperial
 * Aparece al desbloquear un módulo por primera vez
 */
export default function UnlockSeal({ moduleName, onClose, lang }) {
  const [phase, setPhase] = useState('enter'); // enter → hold → exit
  const audioCtxRef = useRef(null);

  useEffect(() => {
    // Play seal sound
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      audioCtxRef.current = ctx;
      if (ctx.state === 'suspended') ctx.resume();
      // Deep thud
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(80, ctx.currentTime);
      gain1.gain.setValueAtTime(0.3, ctx.currentTime);
      gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
      osc1.connect(gain1); gain1.connect(ctx.destination);
      osc1.start(); osc1.stop(ctx.currentTime + 0.6);
      // Shimmer
      setTimeout(() => {
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(2000, ctx.currentTime);
        osc2.frequency.exponentialRampToValueAtTime(4000, ctx.currentTime + 0.3);
        gain2.gain.setValueAtTime(0.06, ctx.currentTime);
        gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
        osc2.connect(gain2); gain2.connect(ctx.destination);
        osc2.start(); osc2.stop(ctx.currentTime + 0.8);
      }, 200);
    } catch (e) { /* silent */ }

    const t1 = setTimeout(() => setPhase('hold'), 600);
    const t2 = setTimeout(() => setPhase('exit'), 2800);
    const t3 = setTimeout(() => onClose(), 3200);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'rgba(5,5,7,0.92)',
      backdropFilter: 'blur(16px)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      zIndex: 99998,
      opacity: phase === 'exit' ? 0 : 1,
      transition: 'opacity 0.4s ease'
    }}>
      {/* Particles burst */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
        {Array.from({ length: 20 }).map((_, i) => (
          <div key={i} style={{
            position: 'absolute',
            left: '50%', top: '50%',
            width: `${3 + Math.random() * 4}px`,
            height: `${3 + Math.random() * 4}px`,
            borderRadius: '50%',
            background: `rgba(212,168,83,${0.4 + Math.random() * 0.5})`,
            animation: `sealParticle${i % 4} ${0.8 + Math.random() * 1.2}s ease-out ${Math.random() * 0.3}s forwards`,
            opacity: 0
          }} />
        ))}
      </div>

      {/* Seal icon */}
      <div style={{
        width: '120px', height: '120px',
        borderRadius: '50%',
        background: 'rgba(212,168,83,0.1)',
        border: '3px solid var(--gold-mid)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: '24px',
        transform: phase === 'enter' ? 'scale(0) rotate(-30deg)' : 'scale(1) rotate(0deg)',
        transition: 'transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)',
        boxShadow: '0 0 60px rgba(212,168,83,0.4), 0 0 120px rgba(212,168,83,0.15)'
      }}>
        <span style={{ fontSize: '3.5rem' }}>⚜️</span>
      </div>

      {/* Title */}
      <div className="label" style={{
        color: 'var(--gold-mid)', fontSize: '0.7rem', letterSpacing: '0.25em',
        marginBottom: '8px',
        opacity: phase === 'enter' ? 0 : 1,
        transform: phase === 'enter' ? 'translateY(10px)' : 'translateY(0)',
        transition: 'all 0.4s ease 0.3s'
      }}>
        {lang.startsWith('en') ? 'MODULE UNLOCKED' : 'MÓDULO DESBLOQUEADO'}
      </div>

      {/* Module name */}
      <h2 style={{
        fontFamily: 'var(--font-ui)', fontSize: '1.6rem', fontWeight: 300,
        color: 'var(--white-soft)', letterSpacing: '0.08em',
        opacity: phase === 'enter' ? 0 : 1,
        transform: phase === 'enter' ? 'translateY(10px)' : 'translateY(0)',
        transition: 'all 0.4s ease 0.4s'
      }}>
        {moduleName}
      </h2>

      {/* Divider */}
      <div style={{
        width: '50px', height: '2px',
        background: 'var(--gold-gradient-h)',
        margin: '16px auto',
        opacity: phase === 'enter' ? 0 : 1,
        transition: 'opacity 0.4s ease 0.5s'
      }} />

      <p style={{
        fontSize: '0.82rem', color: 'var(--white-dim)', fontStyle: 'italic',
        opacity: phase === 'enter' ? 0 : 1,
        transition: 'opacity 0.4s ease 0.6s'
      }}>
        {lang.startsWith('en') ? 'A new territory opens before you, Sovereign.' : 'Un nuevo territorio se abre ante ti, Soberano.'}
      </p>

      <style>{`
        @keyframes sealParticle0 { from { opacity:1; transform:translate(0,0); } to { opacity:0; transform:translate(-80px,-120px); } }
        @keyframes sealParticle1 { from { opacity:1; transform:translate(0,0); } to { opacity:0; transform:translate(90px,-100px); } }
        @keyframes sealParticle2 { from { opacity:1; transform:translate(0,0); } to { opacity:0; transform:translate(-60px,110px); } }
        @keyframes sealParticle3 { from { opacity:1; transform:translate(0,0); } to { opacity:0; transform:translate(70px,90px); } }
      `}</style>
    </div>
  );
}
