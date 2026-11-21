import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Sparkles } from 'lucide-react';

const MIRROR_TIMES = [
  '00:00', '01:11', '02:22', '03:33', '04:44', '05:55',
  '11:11', '12:12', '13:13', '14:14', '15:15', '22:22', '23:23'
];

export default function ShootingStar() {
  const [isVisible, setIsVisible] = useState(false);
  const [starKey, setStarKey] = useState(0);
  const [showBlessing, setShowBlessing] = useState(false);
  const [starStyle, setStarStyle] = useState({ top: '15%', left: '80%' });

  const triggerStar = () => {
    const randomTop = Math.floor(Math.random() * 35) + 5; // 5% - 40%
    const randomLeft = Math.floor(Math.random() * 40) + 50; // 50% - 90%
    setStarStyle({ top: `${randomTop}%`, left: `${randomLeft}%` });
    setStarKey(prev => prev + 1);
    setIsVisible(true);
    setTimeout(() => setIsVisible(false), 2400);
  };

  useEffect(() => {
    // 1. Comprobar horas espejo cada 30 segundos
    const checkMirrorHour = () => {
      const now = new Date();
      const hrs = String(now.getHours()).padStart(2, '0');
      const mins = String(now.getMinutes()).padStart(2, '0');
      const currentTime = `${hrs}:${mins}`;
      
      if (MIRROR_TIMES.includes(currentTime)) {
        const lastTrigger = localStorage.getItem('rtg_last_shooting_star');
        const todayMinute = `${now.toISOString().split('T')[0]}_${currentTime}`;
        if (lastTrigger !== todayMinute) {
          localStorage.setItem('rtg_last_shooting_star', todayMinute);
          triggerStar();
        }
      }
    };

    const interval = setInterval(checkMirrorHour, 30000);
    checkMirrorHour();

    // 2. Disparo aleatorio ambiental una vez cada 20 a 45 minutos de sesión
    const initialDelay = Math.floor(Math.random() * (45000 - 20000) + 20000); // Entre 20 y 45s tras iniciar
    const firstTimer = setTimeout(() => {
      triggerStar();
    }, initialDelay);

    const recurringInterval = setInterval(() => {
      triggerStar();
    }, Math.floor(Math.random() * (2400000 - 1200000) + 1200000)); // 20 - 40 mins

    return () => {
      clearInterval(interval);
      clearTimeout(firstTimer);
      clearInterval(recurringInterval);
    };
  }, []);

  const handleCatchStar = (e) => {
    e.stopPropagation();
    setShowBlessing(true);
    setTimeout(() => setShowBlessing(false), 5000);
  };

  return (
    <>
      {isVisible && createPortal(
        <div 
          key={starKey}
          onClick={handleCatchStar}
          style={{
            position: 'fixed',
            top: starStyle.top,
            left: starStyle.left,
            zIndex: 999998,
            pointerEvents: 'auto',
            cursor: 'pointer',
            transform: 'rotate(-38deg)',
            animation: 'shooting-star-anim 2.2s cubic-bezier(0.15, 0.85, 0.35, 1) forwards'
          }}
          title="✨ ¡Estrella fugaz del destino! Haz clic para atrapar su bendición."
        >
          {/* Cabeza Luminosa */}
          <div style={{
            position: 'relative',
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            background: '#FFFFFF',
            boxShadow: '0 0 16px 6px rgba(255, 240, 180, 1), 0 0 35px 12px rgba(212, 168, 83, 0.9), 0 0 50px 20px rgba(212, 168, 83, 0.4)',
          }}>
            {/* Cola Cósmica Dorada */}
            <div style={{
              position: 'absolute',
              top: '50%',
              left: '3px',
              transform: 'translateY(-50%)',
              width: '180px',
              height: '2.5px',
              borderRadius: '99px',
              background: 'linear-gradient(90deg, rgba(255,255,255,0.95) 0%, rgba(255,232,163,0.85) 20%, rgba(212,168,83,0.5) 60%, rgba(212,168,83,0) 100%)',
              boxShadow: '0 0 10px rgba(212, 168, 83, 0.6)'
            }} />
          </div>
        </div>,
        document.body
      )}

      {/* Notificación de Bendición Soberana */}
      {showBlessing && createPortal(
        <div 
          className="animate-scaleIn"
          onClick={() => setShowBlessing(false)}
          style={{
            position: 'fixed',
            bottom: '30px',
            right: '20px',
            maxWidth: '320px',
            zIndex: 999999,
            background: 'linear-gradient(135deg, rgba(16,16,22,0.96) 0%, rgba(25,22,15,0.98) 100%)',
            border: '1.5px solid var(--gold-mid)',
            borderRadius: '16px',
            padding: '14px 16px',
            boxShadow: '0 10px 40px rgba(0,0,0,0.8), 0 0 25px rgba(212,168,83,0.35)',
            backdropFilter: 'blur(16px)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}
        >
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            background: 'rgba(212,168,83,0.15)',
            border: '1px solid var(--gold-mid)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}>
            <Sparkles size={18} color="var(--gold-light)" />
          </div>
          <div>
            <span style={{ fontSize: '0.62rem', fontWeight: 900, color: 'var(--gold-mid)', letterSpacing: '0.1em', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
              🌟 Sincronicidad Soberana
            </span>
            <p style={{ fontSize: '0.72rem', color: 'var(--white-soft)', margin: 0, lineHeight: 1.35 }}>
              Has presenciado la <strong>Estrella Fugaz</strong>. Tu enfoque constante alinea tu destino con la grandeza.
            </p>
          </div>
        </div>,
        document.body
      )}

      <style>{`
        @keyframes shooting-star-anim {
          0% {
            opacity: 0;
            transform: rotate(-38deg) translateX(0) scale(0.6);
          }
          15% {
            opacity: 1;
            transform: rotate(-38deg) translateX(-80px) scale(1.1);
          }
          85% {
            opacity: 0.9;
            transform: rotate(-38deg) translateX(-420px) scale(0.9);
          }
          100% {
            opacity: 0;
            transform: rotate(-38deg) translateX(-650px) scale(0.3);
          }
        }
      `}</style>
    </>
  );
}
