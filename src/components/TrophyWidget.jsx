import React, { useState, useEffect, useRef } from 'react';
import { useTrophyEngine } from '../hooks/useTrophyEngine.js';
import { ChevronDown, ChevronUp, Lock, Award, Sparkles, X } from 'lucide-react';
import { useRTGStore } from '../store/useRTGStore.js';

// Paleta de trofeos: beige / skin tone cálido
const TROPHY_BEIGE   = '#C8A882';   // beige dorado principal
const TROPHY_LIGHT   = '#E4CEAA';   // texto claro sobre trofeo
const TROPHY_GLOW    = 'rgba(200,168,130,0.22)';
const TROPHY_BORDER  = 'rgba(200,168,130,0.3)';
const TROPHY_BG      = 'linear-gradient(135deg, rgba(200,168,130,0.09), rgba(200,168,130,0.01))';

// ── PANTALLA DE ANUNCIO DE TROFEO DESBLOQUEADO ──────────────────────────
function TrophyUnlockScreen({ trophy, lang, onClose }) {
  const [phase, setPhase] = useState(0); // 0=explosión, 1=show, 2=fade

  useEffect(() => {
    // Secuencia de animación
    const t1 = setTimeout(() => setPhase(1), 80);
    const t2 = setTimeout(() => setPhase(2), 4200);
    const t3 = setTimeout(() => onClose(), 4800);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  // Sonido de celebración generado por Web Audio API
  useEffect(() => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const playNote = (freq, start, dur, vol = 0.18) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
        gain.gain.setValueAtTime(0, ctx.currentTime + start);
        gain.gain.linearRampToValueAtTime(vol, ctx.currentTime + start + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(ctx.currentTime + start);
        osc.stop(ctx.currentTime + start + dur);
      };
      // Fanfarria ascendente
      playNote(523, 0, 0.2);   // C5
      playNote(659, 0.18, 0.2);// E5
      playNote(784, 0.34, 0.2);// G5
      playNote(1047, 0.5, 0.55, 0.22); // C6
      playNote(880, 0.72, 0.3, 0.12);  // A5 echo
    } catch(e) { /* silencioso si no hay audio */ }
  }, []);

  const particleCount = 18;
  const particles = Array.from({ length: particleCount }, (_, i) => {
    const angle = (i / particleCount) * 360;
    const dist = 90 + Math.random() * 60;
    const size = 4 + Math.random() * 6;
    const colors = [TROPHY_BEIGE, TROPHY_LIGHT, '#FFE4B5', '#F0D9B5', '#E8C99A', '#fff'];
    return { angle, dist, size, color: colors[i % colors.length], delay: Math.random() * 0.3 };
  });

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 999999,
        background: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'blur(6px)',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: '20px',
        transition: 'opacity 0.4s ease',
        opacity: phase === 0 ? 0 : phase === 2 ? 0 : 1,
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {/* Partículas de confeti */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
        {particles.map((p, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              top: '50%', left: '50%',
              width: p.size + 'px', height: p.size + 'px',
              borderRadius: '50%',
              background: p.color,
              transform: phase >= 1
                ? `translate(-50%,-50%) rotate(${p.angle}deg) translate(${p.dist + 80 + Math.random() * 80}px) scale(0)`
                : 'translate(-50%,-50%) scale(0)',
              transition: `transform 1.4s cubic-bezier(0.16,1,0.3,1) ${p.delay}s, opacity 0.6s ease ${0.9 + p.delay}s`,
              opacity: phase >= 1 ? 0 : 1,
              boxShadow: `0 0 6px ${p.color}`,
            }}
          />
        ))}
      </div>

      {/* Cuerpo central (Tarjeta Modal Sutil) */}
      <div
        style={{
          background: 'linear-gradient(135deg, #0C0C0F 0%, #16161A 100%)',
          border: '2px solid var(--gold-mid)',
          borderRadius: 'var(--radius-lg)',
          padding: '30px 24px',
          textAlign: 'center',
          zIndex: 1,
          maxWidth: '360px',
          width: '100%',
          boxShadow: '0 12px 40px rgba(0,0,0,0.85), 0 0 25px rgba(212,168,83,0.12)',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          transform: phase === 0 ? 'scale(0.9) translateY(10px)' : 'scale(1) translateY(0)',
          transition: 'all 0.4s cubic-bezier(0.34,1.56,0.64,1)',
        }}
      >
        {/* Botón cerrar modal en la tarjeta */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute', top: '14px', right: '14px',
            background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '50%', width: '32px', height: '32px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', color: 'rgba(255,255,255,0.4)',
            transition: 'all 0.2s',
          }}
        >
          <X size={14} />
        </button>

        {/* Etiqueta superior */}
        <span style={{
          fontSize: '0.58rem', fontWeight: 900, letterSpacing: '0.25em',
          color: TROPHY_BEIGE, textTransform: 'uppercase', marginBottom: '16px',
          background: `rgba(200,168,130,0.08)`,
          border: `1px solid ${TROPHY_BORDER}`,
          padding: '4px 14px', borderRadius: '99px',
          boxShadow: `0 0 12px ${TROPHY_GLOW}`,
        }}>
          {lang.startsWith('en') ? '⚜️ TROPHY UNLOCKED ⚜️' : '⚜️ TROFEO DESBLOQUEADO ⚜️'}
        </span>

        {/* Emoji del trofeo */}
        <div style={{
          width: '90px', height: '90px',
          borderRadius: '50%',
          background: `radial-gradient(circle, rgba(200,168,130,0.18) 0%, rgba(200,168,130,0.03) 70%)`,
          border: `3px solid ${TROPHY_BEIGE}`,
          boxShadow: `0 0 40px ${TROPHY_GLOW}, 0 0 80px rgba(200,168,130,0.1)`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '2.8rem',
          marginBottom: '18px',
          animation: 'trophy-emoji-bounce 0.8s cubic-bezier(0.34,1.56,0.64,1) forwards',
        }}>
          {trophy.emoji}
        </div>

        {/* Nombre del trofeo */}
        <h2 style={{
          fontFamily: 'var(--font-ui)', fontSize: '1.3rem', fontWeight: 900,
          color: TROPHY_LIGHT, margin: 0, letterSpacing: '0.06em',
          textTransform: 'uppercase',
          textShadow: `0 0 20px ${TROPHY_GLOW}`,
          marginBottom: '8px',
        }}>
          {trophy.name}
        </h2>

        {/* Descripción */}
        <p style={{
          fontSize: '0.74rem', color: 'rgba(255,255,255,0.6)',
          lineHeight: 1.5, margin: '0 0 8px',
          fontStyle: 'italic',
        }}>
          {trophy.desc}
        </p>

        {/* Requisito cumplido */}
        <span style={{
          fontSize: '0.58rem', fontWeight: 800, color: TROPHY_BEIGE,
          letterSpacing: '0.1em', textTransform: 'uppercase',
          opacity: 0.85,
        }}>
          ✦ {trophy.req} ✦
        </span>

        {/* Línea decorativa */}
        <div style={{
          width: '80px', height: '1px',
          background: `linear-gradient(90deg, transparent, ${TROPHY_BEIGE}, transparent)`,
          margin: '16px auto 0',
          opacity: 0.5,
        }} />

        {/* Tap para continuar */}
        <p style={{
          fontSize: '0.58rem', color: 'rgba(255,255,255,0.25)',
          marginTop: '14px', letterSpacing: '0.1em',
          animation: 'trophy-blink 1.2s ease-in-out infinite',
        }}>
          {lang.startsWith('en') ? 'TAP TO CONTINUE' : 'TOCA PARA CONTINUAR'}
        </p>
      </div>

      <style>{`
        @keyframes trophy-ring-pulse {
          0%   { transform: scale(1); opacity: 0.6; }
          50%  { transform: scale(1.06); opacity: 0.9; }
          100% { transform: scale(1); opacity: 0.6; }
        }
        @keyframes trophy-emoji-bounce {
          0%   { transform: scale(0) rotate(-15deg); }
          60%  { transform: scale(1.15) rotate(5deg); }
          100% { transform: scale(1) rotate(0deg); }
        }
        @keyframes trophy-blink {
          0%, 100% { opacity: 0.25; }
          50%       { opacity: 0.6; }
        }
      `}</style>
    </div>
  );
}

// ── WIDGET PRINCIPAL ────────────────────────────────────────────────────
export default function TrophyWidget({ lang }) {
  const trophies = useTrophyEngine();

  // Detectar nuevos trofeos desbloqueados comparando contra snapshot previo
  const prevUnlockedRef = useRef(null);
  const [pendingAnnounce, setPendingAnnounce] = useState([]); // cola de trofeos a anunciar
  const [activeTrophy, setActiveTrophy] = useState(null);

  useEffect(() => {
    const currentUnlocked = new Set(trophies.filter(t => t.unlocked).map(t => t.id));

    if (prevUnlockedRef.current === null) {
      // Primera carga: no anunciar, solo registrar estado actual
      prevUnlockedRef.current = currentUnlocked;
      return;
    }

    const newlyUnlocked = trophies.filter(
      t => t.unlocked && !prevUnlockedRef.current.has(t.id)
    );

    if (newlyUnlocked.length > 0) {
      setPendingAnnounce(prev => [...prev, ...newlyUnlocked]);
    }

    prevUnlockedRef.current = currentUnlocked;
  }, [trophies]);

  // Procesar la cola uno a uno
  useEffect(() => {
    if (!activeTrophy && pendingAnnounce.length > 0) {
      setActiveTrophy(pendingAnnounce[0]);
      setPendingAnnounce(prev => prev.slice(1));
    }
  }, [activeTrophy, pendingAnnounce]);

  const handleCloseAnnounce = () => setActiveTrophy(null);

  // Categorías
  const categoriesList = [
    { id: 'habits',      title: lang.startsWith('en') ? '🔥 WAR HABITS' : '🔥 HÁBITOS DE GUERRA',            subtitle: lang.startsWith('en') ? 'Consistency, focus, and iron streak' : 'Consistencia, foco y racha de hierro',           color: TROPHY_BEIGE },
    { id: 'somatic',     title: lang.startsWith('en') ? '🔮 ALCHEMY & SOMATICS' : '🔮 ALQUIMIA & SOMÁTICA',  subtitle: lang.startsWith('en') ? 'Mastery of breathing, mudras, and Spartan strength' : 'Dominio de respiración, mudras y fuerza espartana', color: TROPHY_BEIGE },
    { id: 'capital',     title: lang.startsWith('en') ? '📈 CAPITAL EMPIRE' : '📈 IMPERIO CAPITAL',           subtitle: lang.startsWith('en') ? 'Wealth accumulation and the Babylon method' : 'Acumulación de riqueza y el método Babilonia',       color: TROPHY_BEIGE },
    { id: 'sovereignty', title: lang.startsWith('en') ? '⚔️ SOVEREIGNTY & TRANSCENDENCE' : '⚔️ SOBERANÍA & TRASCENDENCIA', subtitle: lang.startsWith('en') ? 'Irreversible closures and legendary rank' : 'Cierres irreversibles y rango legendario', color: TROPHY_BEIGE }
  ];

  const [expandedCats, setExpandedCats] = useState({ habits: false, somatic: false, capital: false, sovereignty: false });
  const toggleCat = (catId) => setExpandedCats(prev => ({ ...prev, [catId]: !prev[catId] }));

  const theme = useRTGStore(state => state.theme);
  const totalUnlocked = trophies.filter(t => t.unlocked).length;
  const totalTrophies = trophies.length;
  const overallPct = totalTrophies > 0 ? ((totalUnlocked / totalTrophies) * 100).toFixed(0) : 0;

  return (
    <>
      {/* Pantalla fullscreen de anuncio de trofeo */}
      {activeTrophy && (
        <TrophyUnlockScreen
          trophy={activeTrophy}
          lang={lang}
          onClose={handleCloseAnnounce}
        />
      )}

      <div style={{
        background: theme === 'light' ? 'var(--black-card)' : 'rgba(255,255,255,0.01)',
        border: theme === 'light' ? '1px solid var(--black-border)' : `1px solid ${TROPHY_BORDER}`,
        borderRadius: '20px',
        padding: '20px',
        marginTop: '28px',
        marginBottom: '16px',
        boxShadow: theme === 'light' ? 'none' : `0 4px 30px rgba(0,0,0,0.4), 0 0 0 1px rgba(200,168,130,0.05)`,
        boxSizing: 'border-box',
        width: '100%',
      }}>
        {/* Cabecera */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
          <div>
            <h3 style={{
              fontFamily: 'var(--font-ui)', fontSize: '1rem', fontWeight: 900,
              color: theme === 'light' ? 'var(--gold-light)' : TROPHY_LIGHT, margin: 0, letterSpacing: '0.08em', textTransform: 'uppercase',
            }}>
              {lang.startsWith('en') ? '🏆 TROPHY CHAMBER' : '🏆 CÁMARA DE TROFEOS'}
            </h3>
            <p style={{ fontSize: '0.65rem', color: 'var(--white-dim)', margin: '3px 0 0' }}>
              {lang.startsWith('en') ? 'Overall empire progress • ' : 'Progreso general de tu imperio • '}
              <strong style={{ color: TROPHY_BEIGE }}>{totalUnlocked} {lang.startsWith('en') ? 'of' : 'de'} {totalTrophies}</strong> ({overallPct}%)
            </p>
          </div>
          {totalUnlocked === totalTrophies && (
            <span style={{
              fontSize: '0.52rem', fontWeight: 900,
              background: `linear-gradient(90deg, ${TROPHY_BEIGE}, #E8C99A)`,
              color: '#1a0f05', padding: '3px 10px', borderRadius: '99px', letterSpacing: '0.04em',
              boxShadow: `0 0 12px ${TROPHY_GLOW}`,
            }}>
              {lang.startsWith('en') ? 'THE SUPER GOAT 🐐' : 'EL SUPER GOAT 🐐'}
            </span>
          )}
        </div>

        {/* Barra de progreso global */}
        <div style={{ height: '4px', background: theme === 'light' ? 'var(--black-rich)' : 'rgba(255,255,255,0.05)', borderRadius: '99px', overflow: 'hidden', marginBottom: '20px' }}>
          <div style={{
            height: '100%', borderRadius: '99px',
            background: theme === 'light' ? 'var(--gold-gradient-h)' : `linear-gradient(90deg, ${TROPHY_BEIGE}, ${TROPHY_LIGHT})`,
            width: overallPct + '%',
            transition: 'width 1s cubic-bezier(0.16,1,0.3,1)',
            boxShadow: `0 0 8px ${TROPHY_GLOW}`,
          }} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {categoriesList.map(cat => {
            const filteredTrophies = trophies.filter(t => t.cat === cat.id);
            const unlockedCount = filteredTrophies.filter(t => t.unlocked).length;
            const totalCount = filteredTrophies.length;
            const pct = totalCount > 0 ? ((unlockedCount / totalCount) * 100).toFixed(0) : 0;
            const isExpanded = expandedCats[cat.id];

            return (
              <div key={cat.id} style={{
                background: theme === 'light' ? 'var(--black-card)' : 'rgba(5,5,7,0.4)',
                border: unlockedCount > 0 ? (theme === 'light' ? '1px solid rgba(164,120,42,0.35)' : TROPHY_BORDER) : '1px solid var(--black-border)',
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden',
                transition: 'all 0.3s ease',
                boxShadow: unlockedCount > 0 ? `0 0 14px rgba(200,168,130,0.04)` : 'none',
              }}>
                {/* Header colapsable */}
                <button
                  onClick={() => toggleCat(cat.id)}
                  style={{
                    width: '100%', padding: '12px 14px',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                      width: '32px', height: '32px', borderRadius: '8px', flexShrink: 0,
                      background: unlockedCount > 0 ? TROPHY_BG : (theme === 'light' ? 'var(--black-rich)' : 'rgba(255,255,255,0.01)'),
                      border: unlockedCount > 0 ? (theme === 'light' ? '1px solid rgba(164,120,42,0.25)' : TROPHY_BORDER) : '1px solid var(--black-border)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: unlockedCount > 0 ? TROPHY_BEIGE : 'var(--white-dim)',
                    }}>
                      <Award size={16} />
                    </div>
                    <div>
                      <p style={{ fontSize: '0.78rem', fontWeight: 800, color: unlockedCount > 0 ? (theme === 'light' ? 'var(--gold-light)' : TROPHY_LIGHT) : (theme === 'light' ? 'var(--white-dim)' : 'rgba(255,255,255,0.4)'), margin: 0, letterSpacing: '0.04em' }}>
                        {cat.title}
                      </p>
                      <p style={{ fontSize: '0.58rem', color: 'var(--white-dim)', margin: '2px 0 0' }}>
                        {unlockedCount} {lang.startsWith('en') ? 'of' : 'de'} {totalCount} ({pct}%)
                      </p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {unlockedCount === totalCount && totalCount > 0 && (
                      <span style={{
                        fontSize: '0.45rem', fontWeight: 900,
                        background: TROPHY_BG,
                        color: TROPHY_BEIGE, padding: '2px 7px', borderRadius: '4px',
                        border: TROPHY_BORDER, letterSpacing: '0.04em',
                      }}>
                        {lang.startsWith('en') ? 'MASTERED' : 'DOMINADO'}
                      </span>
                    )}
                    {isExpanded ? <ChevronUp size={14} color="var(--white-dim)" /> : <ChevronDown size={14} color="var(--white-dim)" />}
                  </div>
                </button>

                {/* Lista de trofeos */}
                {isExpanded && (
                  <div className="animate-fadeIn" style={{
                    borderTop: theme === 'light' ? '1px solid rgba(164,120,42,0.12)' : '1px solid var(--black-border)',
                    padding: '12px 14px',
                    background: theme === 'light' ? 'rgba(164, 120, 42, 0.02)' : 'rgba(0,0,0,0.15)',
                    display: 'flex', flexDirection: 'column', gap: '8px',
                  }}>
                    {filteredTrophies.map(t => (
                      <div
                        key={t.id}
                        style={{
                          display: 'flex', alignItems: 'center', gap: '10px',
                          padding: '10px', borderRadius: 'var(--radius-md)',
                          border: t.unlocked ? (theme === 'light' ? '1px solid rgba(164,120,42,0.3)' : TROPHY_BORDER) : '1px solid var(--black-border)',
                          background: t.unlocked ? TROPHY_BG : (theme === 'light' ? 'var(--black-card)' : 'rgba(255,255,255,0.01)'),
                          boxShadow: t.unlocked ? `0 0 12px rgba(200,168,130,0.05)` : 'none',
                          transition: 'all 0.3s ease',
                        }}
                      >
                        {/* Icono / lock */}
                        <div style={{
                          width: '36px', height: '36px', borderRadius: 'var(--radius-md)', flexShrink: 0,
                          background: t.unlocked
                            ? `linear-gradient(135deg, ${TROPHY_BEIGE}, #A0785A)`
                            : (theme === 'light' ? 'var(--black-rich)' : 'rgba(255,255,255,0.02)'),
                          border: t.unlocked ? 'none' : (theme === 'light' ? '1px solid rgba(0,0,0,0.06)' : '1px solid rgba(255,255,255,0.04)'),
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '1.15rem',
                          boxShadow: t.unlocked ? `0 0 14px ${TROPHY_GLOW}` : 'none',
                          position: 'relative',
                        }}>
                          {t.unlocked ? t.emoji : <Lock size={13} color={theme === 'light' ? 'var(--white-dim)' : 'rgba(255,255,255,0.12)'} />}
                        </div>

                        {/* Texto */}
                        <div style={{ flexGrow: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                            <p style={{
                              fontSize: '0.72rem', fontWeight: 800, margin: 0,
                              color: t.unlocked ? (theme === 'light' ? 'var(--gold-light)' : TROPHY_LIGHT) : (theme === 'light' ? 'var(--white-dim)' : 'rgba(255,255,255,0.28)'),
                              textTransform: 'uppercase', letterSpacing: '0.02em',
                            }}>
                              {t.name}
                            </p>
                            <span style={{
                              fontSize: '0.5rem', fontWeight: 900, letterSpacing: '0.02em',
                              color: t.unlocked ? TROPHY_BEIGE : (theme === 'light' ? 'var(--white-dim)' : 'rgba(255,255,255,0.15)'),
                            }}>
                              {t.req}
                            </span>
                          </div>
                          <p style={{
                            fontSize: '0.58rem', margin: '2px 0 0', lineHeight: 1.3,
                            color: t.unlocked ? 'var(--white-dim)' : (theme === 'light' ? 'var(--white-dim)' : 'rgba(255,255,255,0.12)'),
                          }}>
                            {t.desc}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
