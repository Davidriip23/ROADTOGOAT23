import React, { useState, useEffect } from 'react';
import { useRTGStore } from '../store/useRTGStore.js';

export default function MorningCelebration({ onComplete, sovereignName = 'Soberano', streak = 0, quote }) {
  const theme = useRTGStore(state => state.theme);
  const [displayStreak, setDisplayStreak] = useState(0);
  const [timeGreeting, setTimeGreeting] = useState('');
  const [totalDays, setTotalDays] = useState(1);

  // Determinar saludo según la hora local
  useEffect(() => {
    const hours = new Date().getHours();
    if (hours >= 5 && hours < 12) {
      setTimeGreeting('Buenos días ☀️');
    } else if (hours >= 12 && hours < 18) {
      setTimeGreeting('Buenas tardes 🌤️');
    } else if (hours >= 18 && hours < 21) {
      setTimeGreeting('Buenas noches 🌙');
    } else {
      setTimeGreeting('Vigilia Soberana ✨');
    }
  }, []);

  // Animación de conteo para la racha y cálculo de total de días
  useEffect(() => {
    // Calcular días totales de la app
    const todayStr = new Date().toISOString().split('T')[0];
    const lastCelebration = localStorage.getItem('rtg_last_celebration_date');

    // Registrar días totales de acceso único
    let daysCount = parseInt(localStorage.getItem('rtg_total_app_days') || '0', 10);
    if (lastCelebration !== todayStr) {
      daysCount += 1;
      localStorage.setItem('rtg_total_app_days', daysCount.toString());
    }
    setTotalDays(daysCount || 1);

    // Si ya se celebró hoy y no queremos volver a mostrarla, podemos validarlo en App.jsx,
    // pero guardamos la lógica de persistencia y la ejecutamos cuando se da click a Continuar.

    if (streak <= 0) return;
    
    let start = 0;
    const duration = 1500; // ms
    const increment = streak / (duration / 16); // ~60fps
    
    const timer = setInterval(() => {
      start += increment;
      if (start >= streak) {
        setDisplayStreak(streak);
        clearInterval(timer);
      } else {
        setDisplayStreak(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [streak]);

  const handleDismiss = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    localStorage.setItem('rtg_last_celebration_date', todayStr);
    onComplete();
  };

  const finalQuote = quote || {
    latin: 'Memento Mori, Memento Vivere',
    translation: 'Recuerda que morirás, por tanto, recuerda vivir con grandeza.'
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: theme === 'light' ? 'rgba(245, 239, 235, 0.96)' : 'rgba(5,5,7,0.96)',
      backdropFilter: 'blur(20px)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 99990,
      padding: '24px',
      overflowY: 'auto',
      animation: 'fadeInCelebration 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards'
    }}>
      {/* Confeti de partículas doradas */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
        {Array.from({ length: 30 }).map((_, i) => {
          const delay = Math.random() * 0.5;
          const duration = 1.5 + Math.random() * 2;
          const left = 30 + Math.random() * 40; // centrado en el medio
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: `${left}%`,
                top: '45%',
                width: `${4 + Math.random() * 6}px`,
                height: `${4 + Math.random() * 6}px`,
                borderRadius: Math.random() > 0.5 ? '50%' : '2px',
                background: i % 2 === 0 ? 'var(--gold-mid)' : 'var(--gold-light)',
                boxShadow: '0 0 8px rgba(212, 168, 83, 0.6)',
                opacity: 0,
                transform: 'translate(0, 0) scale(1)',
                animation: `goldConfetti${i % 6} ${duration}s cubic-bezier(0.1, 0.8, 0.3, 1) ${delay}s forwards`
              }}
            />
          );
        })}
      </div>

      <div style={{
        maxWidth: '480px',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        transform: 'scale(0.95)',
        animation: 'scaleInCelebration 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.1s forwards'
      }}>
        {/* LOGO */}
        <div style={{
          width: '90px',
          height: '90px',
          borderRadius: '50%',
          border: '2px solid var(--gold-mid)',
          background: 'var(--black-rich)',
          boxShadow: '0 0 30px rgba(212,168,83,0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '24px',
          overflow: 'hidden',
          animation: 'logoBreatheCelebration 3s ease-in-out infinite'
        }}>
          <img 
            src="/OPEN_RTG1.webp" 
            alt="RTG Logo" 
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.parentNode.innerHTML = '<span style="font-size:2rem">🔥</span>';
            }}
          />
        </div>

        {/* SALUDO DE HORA */}
        <span style={{
          fontSize: '0.85rem',
          letterSpacing: '0.2em',
          textTransform: 'uppercase',
          color: 'var(--white-dim)',
          marginBottom: '8px'
        }}>
          {timeGreeting}
        </span>

        {/* NOMBRE SOBERANO */}
        <h1 className="gold-text" style={{
          fontFamily: 'var(--font-ui)',
          fontSize: '2.2rem',
          fontWeight: 300,
          letterSpacing: '0.05em',
          margin: '0 0 16px 0',
          textTransform: 'capitalize'
        }}>
          {sovereignName}
        </h1>

        {/* DIVIDER */}
        <div style={{
          width: '60px',
          height: '2px',
          background: 'var(--gold-gradient-h)',
          marginBottom: '16px'
        }} />

        {/* LEGADO */}
        <p style={{
          fontFamily: "var(--font-ui)",
          fontWeight: 600,
          fontSize: '1.1rem',
          color: 'var(--white-soft)',
          marginBottom: '24px',
          letterSpacing: '0.04em'
        }}>
          Tu legado continúa
        </p>

        {/* STREAK PILL */}
        <div style={{
          background: 'rgba(212, 168, 83, 0.05)',
          border: '1px solid var(--gold-mid)',
          borderRadius: 'var(--radius-xl)',
          padding: '12px 24px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          marginBottom: '16px',
          boxShadow: '0 0 20px rgba(212, 168, 83, 0.05)'
        }}>
          <span style={{ fontSize: '1.2rem' }}>🔥</span>
          <span style={{
            fontFamily: 'var(--font-mono)',
            fontWeight: 'bold',
            color: 'var(--gold-light)',
            fontSize: '0.95rem'
          }}>
            {displayStreak} {displayStreak === 1 ? 'día consecutivo' : 'días consecutivos'} forjando tu imperio
          </span>
        </div>

        {/* BONUS BADGE */}
        {streak >= 7 && (
          <div style={{
            background: 'linear-gradient(135deg, rgba(212,168,83,0.2) 0%, rgba(168,123,47,0.2) 100%)',
            border: '1px solid rgba(212,168,83,0.4)',
            borderRadius: '6px',
            padding: '6px 14px',
            fontSize: '0.65rem',
            letterSpacing: '0.15em',
            color: 'var(--gold-light)',
            fontWeight: 'bold',
            textTransform: 'uppercase',
            marginBottom: '20px',
            boxShadow: '0 0 15px rgba(212,168,83,0.15)',
            animation: 'pulseEliteBadge 2s infinite'
          }}>
            ⚜️ Racha Élite Activa ⚜️
          </div>
        )}

        {/* TOTAL DAYS */}
        <p style={{
          fontSize: '0.78rem',
          color: 'var(--white-dim)',
          letterSpacing: '0.05em',
          marginBottom: '32px'
        }}>
          Día <span style={{ color: 'var(--gold-mid)', fontWeight: 'bold' }}>#{totalDays}</span> de tu transformación soberana
        </p>

        {/* DIVIDER */}
        <div style={{
          width: '100%',
          height: '1px',
          background: 'var(--black-border)',
          marginBottom: '24px'
        }} />

        {/* CITA DEL DÍA */}
        <div style={{
          padding: '0 10px',
          marginBottom: '36px'
        }}>
          <p style={{
            fontFamily: "var(--font-ui)",
            fontWeight: 700,
            fontSize: '1.15rem',
            color: 'var(--gold-light)',
            lineHeight: 1.4,
            margin: '0 0 10px 0'
          }}>
            "{finalQuote.latin}"
          </p>
          <p style={{
            fontSize: '0.78rem',
            color: 'var(--white-dim)',
            lineHeight: 1.5,
            margin: 0
          }}>
            — {finalQuote.translation}
          </p>
        </div>

        {/* BOTÓN CONTINUAR */}
        <button 
          className="btn-gold" 
          onClick={handleDismiss}
          style={{
            padding: '14px 44px',
            fontSize: '0.82rem',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            boxShadow: '0 4px 20px rgba(212,168,83,0.3)',
            transition: 'all 0.3s ease',
            cursor: 'pointer'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.boxShadow = '0 6px 30px rgba(212,168,83,0.5)';
            e.currentTarget.style.transform = 'translateY(-2px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = '0 4px 20px rgba(212,168,83,0.3)';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          Continuar mi legado →
        </button>
      </div>

      <style>{`
        @keyframes fadeInCelebration {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scaleInCelebration {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        @keyframes logoBreatheCelebration {
          0% { transform: scale(1); box-shadow: 0 0 30px rgba(212,168,83,0.3); }
          50% { transform: scale(1.04); box-shadow: 0 0 45px rgba(212,168,83,0.5); }
          100% { transform: scale(1); box-shadow: 0 0 30px rgba(212,168,83,0.3); }
        }
        @keyframes pulseEliteBadge {
          0% { box-shadow: 0 0 15px rgba(212,168,83,0.15); border-color: rgba(212,168,83,0.4); }
          50% { box-shadow: 0 0 25px rgba(212,168,83,0.35); border-color: rgba(212,168,83,0.7); }
          100% { box-shadow: 0 0 15px rgba(212,168,83,0.15); border-color: rgba(212,168,83,0.4); }
        }

        /* Variaciones de partículas de confeti de izquierda a derecha */
        @keyframes goldConfetti0 {
          0% { opacity: 0; transform: translate(0, 0) scale(1) rotate(0deg); }
          10% { opacity: 1; }
          100% { opacity: 0; transform: translate(-120px, -200px) scale(0.5) rotate(360deg); }
        }
        @keyframes goldConfetti1 {
          0% { opacity: 0; transform: translate(0, 0) scale(1) rotate(0deg); }
          10% { opacity: 1; }
          100% { opacity: 0; transform: translate(140px, -180px) scale(0.4) rotate(-240deg); }
        }
        @keyframes goldConfetti2 {
          0% { opacity: 0; transform: translate(0, 0) scale(1) rotate(0deg); }
          10% { opacity: 1; }
          100% { opacity: 0; transform: translate(-80px, -240px) scale(0.6) rotate(180deg); }
        }
        @keyframes goldConfetti3 {
          0% { opacity: 0; transform: translate(0, 0) scale(1) rotate(0deg); }
          10% { opacity: 1; }
          100% { opacity: 0; transform: translate(100px, -220px) scale(0.5) rotate(-360deg); }
        }
        @keyframes goldConfetti4 {
          0% { opacity: 0; transform: translate(0, 0) scale(1) rotate(0deg); }
          10% { opacity: 1; }
          100% { opacity: 0; transform: translate(-150px, -140px) scale(0.4) rotate(420deg); }
        }
        @keyframes goldConfetti5 {
          0% { opacity: 0; transform: translate(0, 0) scale(1) rotate(0deg); }
          10% { opacity: 1; }
          100% { opacity: 0; transform: translate(120px, -160px) scale(0.6) rotate(-180deg); }
        }
      `}</style>
    </div>
  );
}
