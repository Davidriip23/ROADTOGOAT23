import React, { useEffect, useMemo, useState } from 'react';
import { Sparkles, Trophy } from 'lucide-react';
import Particles, { initParticlesEngine } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";
import { useRTGStore } from '../store/useRTGStore.js';
import { t } from '../data/translations.js';

export default function Celebration100({ onClose }) {
  const lang = useRTGStore(state => state.lang);
  const theme = useRTGStore(state => state.theme);
  const haptic = useRTGStore(state => state.haptic);
  const txt = t(lang, 'tracker');

  const [particlesInit, setParticlesInit] = useState(false);

  useEffect(() => {
    initParticlesEngine(async (engine) => {
      await loadSlim(engine);
    }).then(() => {
      setParticlesInit(true);
    });
  }, []);

  useEffect(() => {
    // Somatic victory drum haptic pattern on mount
    if (haptic && typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([100, 50, 150, 50, 300, 50, 100, 50, 100, 50, 400]);
    }
  }, [haptic]);

  const victoryQuotes = useMemo(() => {
    return lang.startsWith('en') ? [
      { text: "There is no grander victory than conquering oneself.", author: "Seneca" },
      { text: "The reward of a good deed is to have done it.", author: "Seneca" },
      { text: "He who reigns within himself is more than a king.", author: "Milton" },
      { text: "The destiny of sovereignty is absolute consistency.", author: "GOAT Codex" }
    ] : [
      { text: "No hay victoria más grande que conquistarse a uno mismo.", author: "Séneca" },
      { text: "La recompensa de una buena acción es haberla hecho.", author: "Séneca" },
      { text: "El hombre que se domina a sí mismo es más fuerte que el que conquista ciudades.", author: "Proverbio" },
      { text: "El destino de la soberanía es la consistencia absoluta.", author: "Códice GOAT" }
    ];
  }, [lang]);

  const randomQuote = useMemo(() => {
    const idx = Math.floor(Math.random() * victoryQuotes.length);
    return victoryQuotes[idx];
  }, [victoryQuotes]);

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: 9999,
      background: theme === 'light' ? 'rgba(245, 239, 235, 0.95)' : 'rgba(0,0,0,0.92)',
      backdropFilter: 'blur(10px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '16px',
      overflow: 'hidden'
    }}>
      <style>{`
        .celebration-glow {
          box-shadow: 0 0 40px rgba(212, 168, 83, 0.25);
          animation: pulse-glow 3s infinite ease-in-out;
        }
        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 0 30px rgba(212, 168, 83, 0.2); }
          50% { box-shadow: 0 0 50px rgba(212, 168, 83, 0.4); }
        }
      `}</style>

      {/* Partículas doradas de fondo via tsparticles */}
      {particlesInit && (
        <Particles
          id="celebration-particles"
          options={{
            background: { color: { value: "transparent" } },
            fullScreen: { enable: true, zIndex: 9998 },
            fpsLimit: 120,
            particles: {
              color: { value: ["#D4A853", "#FCD34D", "#FBBF24"] },
              move: {
                direction: "bottom",
                enable: true,
                outModes: { default: "out" },
                speed: { min: 2, max: 6 },
                straight: false,
              },
              number: {
                value: 60,
              },
              opacity: {
                value: { min: 0.4, max: 0.9 },
              },
              shape: { type: ["circle", "square"] },
              size: {
                value: { min: 3, max: 8 },
              },
              wobble: {
                enable: true,
                distance: 15,
                speed: 15
              },
              rotate: {
                value: { min: 0, max: 360 },
                animation: { enable: true, speed: 15 }
              }
            },
            detectRetina: true,
          }}
        />
      )}

      {/* Tarjeta de Celebración */}
      <div 
        className="card-gold celebration-glow animate-scaleIn"
        style={{
          width: '100%',
          maxWidth: '330px',
          background: theme === 'light' ? '#FFFFFF' : 'radial-gradient(circle at center, #1C1917, #0C0A09)',
          border: '2px solid var(--gold-mid)',
          borderRadius: '16px',
          padding: '20px 16px',
          textAlign: 'center',
          position: 'relative',
          boxSizing: 'border-box',
          zIndex: 9999
        }}
      >
        {/* Decoración superior */}
        <img 
          src="/logo_pwa_ofc.webp" 
          alt="RTG Goat" 
          style={{ 
            width: '44px', 
            height: '44px', 
            borderRadius: '50%', 
            objectFit: 'cover',
            border: '1.5px solid var(--gold-mid)',
            boxShadow: '0 0 12px rgba(212, 168, 83, 0.35)',
            position: 'absolute',
            top: '-22px',
            left: '50%',
            transform: 'translateX(-50%)'
          }} 
        />

        <div style={{ marginTop: '12px', marginBottom: '12px' }}>
          <h2 style={{
            fontSize: '1rem',
            fontWeight: 900,
            color: 'var(--gold-light)',
            letterSpacing: '0.04em',
            margin: '0 0 4px 0',
            textTransform: 'uppercase'
          }}>
            {txt.celebration_100_title || '✦ ¡JORNADA CONQUISTADA AL 100%! ✦'}
          </h2>
          <p style={{
            fontSize: '0.72rem',
            color: 'var(--white-dim)',
            lineHeight: 1.35,
            margin: 0
          }}>
            {txt.celebration_100_subtitle || 'Has forjado tu imperio mental con disciplina inquebrantable hoy.'}
          </p>
        </div>

        {/* Cita estoica de victoria */}
        <div style={{
          background: theme === 'light' ? 'rgba(164, 120, 42, 0.04)' : 'rgba(212,168,83,0.03)',
          border: theme === 'light' ? '1px solid rgba(164, 120, 42, 0.15)' : '1px solid rgba(212,168,83,0.15)',
          borderRadius: '10px',
          padding: '12px 14px',
          marginBottom: '16px',
          position: 'relative'
        }}>
          <span style={{
            position: 'absolute',
            top: '2px',
            left: '6px',
            fontSize: '1.2rem',
            color: 'rgba(212,168,83,0.1)',
            fontFamily: 'var(--font-serif)',
            lineHeight: 1
          }}>“</span>
          <p style={{
            margin: '0 0 4px 0',
            fontSize: '0.75rem',
            color: 'var(--white-soft)',
            fontStyle: 'italic',
            lineHeight: 1.3,
            fontWeight: 400
          }}>
            {randomQuote.text}
          </p>
          <span style={{
            fontSize: '0.6rem',
            color: 'var(--gold-mid)',
            fontWeight: 900,
            letterSpacing: '0.04em',
            textTransform: 'uppercase'
          }}>
            — {randomQuote.author}
          </span>
        </div>

        {/* Botón premium de cierre */}
        <button
          onClick={onClose}
          className="btn-gold"
          style={{
            width: '100%',
            padding: '10px 16px',
            fontSize: '0.75rem',
            fontWeight: 800,
            letterSpacing: '0.08em',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            boxShadow: '0 4px 10px rgba(212,168,83,0.12)',
            border: 'none'
          }}
          onMouseEnter={e => {
            e.currentTarget.style.transform = 'scale(1.02)';
            e.currentTarget.style.boxShadow = '0 6px 14px rgba(212,168,83,0.25)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.transform = 'none';
            e.currentTarget.style.boxShadow = '0 4px 10px rgba(212,168,83,0.12)';
          }}
        >
          <Sparkles size={12} />
          {txt.celebration_100_btn || 'CONTINUAR ASCENSO'}
        </button>
      </div>
    </div>
  );
}
