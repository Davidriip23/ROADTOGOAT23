import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Calendar, Award, RotateCcw, ShieldAlert, Check, Shield, Swords, Crown, Flame } from 'lucide-react';
import { readHistory, getTodayKey, calcStreak, getScopedKey } from '../hooks/useLocalStorage.js';

export default function StreakEngine({ progress }) {
  const canvasRef = useRef(null);
  const fireworkCanvasRef = useRef(null);
  const [history, setHistory] = useState(() => readHistory());
  const [currentStreak, setCurrentStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(() => {
    try {
      const scoped = getScopedKey('rtg_max_streak');
      return parseInt(localStorage.getItem(scoped) || '0');
    } catch { return 0; }
  });
  const [showRupture, setShowRupture] = useState(false);
  const [selectedMilestone, setSelectedMilestone] = useState(null);
  const [isPlayingFireworks, setIsPlayingFireworks] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const rtgPrevStreakKey = getScopedKey('rtg_prev_streak');

  // Recalcular racha e historial al cambiar el progreso
  useEffect(() => {
    const hist = readHistory();
    setHistory(hist);
    const streak = calcStreak(hist);
    setCurrentStreak(streak);

    // Guardar racha máxima histórica
    if (streak > maxStreak) {
      setMaxStreak(streak);
      localStorage.setItem(getScopedKey('rtg_max_streak'), String(streak));
    }

    // Detectar ruptura de cadena (si antes había racha > 0 y ahora es 0)
    const prev = parseInt(localStorage.getItem(rtgPrevStreakKey) || '0');
    if (prev > 0 && streak === 0) {
      setShowRupture(true);
    }
    localStorage.setItem(rtgPrevStreakKey, String(streak));
  }, [progress, maxStreak, rtgPrevStreakKey]);

  // Dibujar cadena dorada en Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    // Configurar retina / HD
    const dpr = window.devicePixelRatio || 1;
    const width = 450;
    const height = 90;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, width, height);

    const count = Math.max(currentStreak, 1); // Dibujar al menos un eslabón o hasta la racha actual
    const linkWidth = 36;
    const linkHeight = 22;
    const spacing = 22; // superposición para entrelazar
    const startX = Math.max(20, (width - (count * spacing + linkWidth - spacing)) / 2);
    const y = height / 2;

    for (let i = 0; i < count; i++) {
      const cx = startX + i * spacing + linkWidth / 2;
      const cy = y;

      // Calcular brillo progresivo (el último eslabón es el más brillante y glowy)
      const isLast = i === count - 1;
      const progressFactor = currentStreak > 0 ? (i + 1) / currentStreak : 0.5;
      
      // Sombreado de eslabón
      ctx.save();
      ctx.shadowColor = `rgba(212, 168, 83, ${isLast ? 0.8 : 0.3 * progressFactor})`;
      ctx.shadowBlur = isLast ? 14 : 4 * progressFactor;

      // Crear degradado metálico dorado
      const grad = ctx.createLinearGradient(cx - linkWidth/2, cy - linkHeight/2, cx + linkWidth/2, cy + linkHeight/2);
      if (currentStreak === 0) {
        // Eslabón de piedra/plomo si racha es 0
        grad.addColorStop(0, '#555555');
        grad.addColorStop(0.5, '#888888');
        grad.addColorStop(1, '#333333');
      } else {
        grad.addColorStop(0, '#FFF3D1');
        grad.addColorStop(0.3, '#D4A853');
        grad.addColorStop(0.7, '#A87B2F');
        grad.addColorStop(1, '#FFF3D1');
      }

      // Dibujar eslabón de cadena entrelazada
      ctx.beginPath();
      // Dibujar óvalo grueso
      ctx.ellipse(cx, cy, linkWidth / 2, linkHeight / 2, 0, 0, 2 * Math.PI);
      ctx.lineWidth = 5;
      ctx.strokeStyle = grad;
      ctx.stroke();

      // Dibujar brillo interno
      ctx.beginPath();
      ctx.ellipse(cx - 2, cy - 2, (linkWidth / 2) - 3, (linkHeight / 2) - 3, 0, 0, 2 * Math.PI);
      ctx.lineWidth = 1;
      ctx.strokeStyle = currentStreak === 0 ? 'rgba(255,255,255,0.1)' : 'rgba(255, 255, 255, 0.4)';
      ctx.stroke();

      // Si es el último eslabón y racha activa, dibujar chispa o estrella
      if (isLast && currentStreak > 0) {
        ctx.fillStyle = '#FFF';
        ctx.shadowColor = '#D4A853';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        // Estrella pequeña de 4 puntas
        const sx = cx + linkWidth / 3;
        const sy = cy - linkHeight / 3;
        ctx.moveTo(sx, sy - 6);
        ctx.lineTo(sx + 2, sy - 2);
        ctx.lineTo(sx + 6, sy);
        ctx.lineTo(sx + 2, sy + 2);
        ctx.moveTo(sx, sy + 6);
        ctx.lineTo(sx - 2, sy + 2);
        ctx.lineTo(sx - 6, sy);
        ctx.lineTo(sx - 2, sy - 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }, [currentStreak]);

  // Fuegos artificiales para ceremonias de hitos
  const triggerFireworks = (milestone) => {
    setSelectedMilestone(milestone);
    setIsPlayingFireworks(true);
    const canvas = fireworkCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const dpr = window.devicePixelRatio || 1;
    const w = canvas.offsetWidth;
    const h = canvas.offsetHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);

    const particles = [];
    const colors = ['#D4A853', '#FFF', '#F59E0B', '#EF4444', '#10B981', '#3B82F6'];

    // Lanzar chispas iniciales
    for (let i = 0; i < 6; i++) {
      const originX = w / 2 + (Math.random() - 0.5) * 150;
      const originY = h / 2 + (Math.random() - 0.5) * 100;
      const color = colors[Math.floor(Math.random() * colors.length)];
      for (let p = 0; p < 40; p++) {
        const angle = Math.random() * 2 * Math.PI;
        const speed = 1 + Math.random() * 5;
        particles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          color,
          size: 1.5 + Math.random() * 2
        });
      }
    }

    let frame = 0;
    const animate = () => {
      if (frame > 120) {
        setIsPlayingFireworks(false);
        setSelectedMilestone(null);
        return;
      }
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.fillRect(0, 0, w, h);

      particles.forEach((p, idx) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.05; // gravedad
        p.alpha -= 0.008;

        if (p.alpha > 0) {
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, 2 * Math.PI);
          ctx.fill();
          ctx.restore();
        }
      });

      frame++;
      requestAnimationFrame(animate);
    };

    animate();
  };

  // Evaluar automáticamente si desbloqueó un hito
  useEffect(() => {
    if ([7, 21, 40, 90].includes(currentStreak)) {
      triggerFireworks(currentStreak);
    }
  }, [currentStreak]);

  // Cómputo de KPIs
  const totalDays = Object.values(history).filter(d => d?.closed).length;
  const excellentDays = Object.values(history).filter(d => d?.closed && d?.progress >= 80).length;
  const winRate = totalDays > 0 ? Math.round((excellentDays / totalDays) * 100) : 0;

  // Calendario mensual
  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1).getDay(); // 0 (Dom) a 6 (Sáb)
    const totalDays = new Date(year, month + 1, 0).getDate();
    return { firstDay, totalDays };
  };

  const { firstDay, totalDays: daysCount } = getDaysInMonth(currentMonth);

  const prevMonth = () => {
    const d = new Date(currentMonth);
    d.setMonth(d.getMonth() - 1);
    setCurrentMonth(d);
  };

  const nextMonth = () => {
    const d = new Date(currentMonth);
    d.setMonth(d.getMonth() + 1);
    setCurrentMonth(d);
  };

  // Frases de resurrección estoica
  const resurrectionQuotes = [
    "La caída es un evento, la debilidad es una decisión. Mañana vuelves a forjar el primer eslabón.",
    "El oro se prueba en el fuego; el hombre se prueba en la adversidad. Levántate con más furia estoica.",
    "Una racha rota es solo un borrón y cuenta nueva. Tu valor no se mide en días continuos sino en la capacidad de empezar de nuevo.",
    "El fracaso es temporal, la rendición es permanente. El Imperio se reconstruye ladrillo a ladrillo.",
    "Caer es de humanos, levantarse es de dioses. Forja de nuevo tu corona."
  ];
  const [resQuote, setResQuote] = useState(() => resurrectionQuotes[Math.floor(Math.random() * resurrectionQuotes.length)]);

  const renderCalendarCells = () => {
    const cells = [];
    const today = new Date();
    
    // Ajustar primer día al formato lunes (0: Lunes, 6: Domingo)
    const startOffset = (firstDay + 6) % 7;
    
    // Celdas vacías del mes anterior
    for (let i = 0; i < startOffset; i++) {
      cells.push(<div key={`empty-${i}`} style={{ width: '32px', height: '32px' }} />);
    }

    // Celdas reales
    for (let day = 1; day <= daysCount; day++) {
      const cellDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
      const dateStr = `${cellDate.getFullYear()}-${String(cellDate.getMonth() + 1).padStart(2, '0')}-${String(cellDate.getDate()).padStart(2, '0')}`;
      
      const dayData = history[dateStr];
      const isToday = cellDate.getDate() === today.getDate() && cellDate.getMonth() === today.getMonth() && cellDate.getFullYear() === today.getFullYear();
      
      let bg = 'rgba(255, 255, 255, 0.02)';
      let border = '1px solid var(--black-border)';
      let color = 'var(--white-dim)';
      let isPulse = false;

      if (isToday) {
        bg = 'rgba(212, 168, 83, 0.15)';
        border = '2px solid var(--gold-mid)';
        color = 'var(--gold-light)';
        isPulse = true;
      } else if (dayData && dayData.closed) {
        if (dayData.progress >= 80) {
          bg = 'rgba(16, 185, 129, 0.15)';
          border = '1px solid #10B981';
          color = '#6EE7B7';
        } else {
          bg = 'rgba(239, 68, 68, 0.12)';
          border = '1px solid #EF4444';
          color = '#FB7185';
        }
      } else if (cellDate < today) {
        // Pasado sin registro cerrado
        bg = 'rgba(255, 255, 255, 0.01)';
        color = 'rgba(255,255,255,0.15)';
      }

      cells.push(
        <div
          key={dateStr}
          className={isPulse ? 'animate-pulse' : ''}
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            background: bg,
            border: border,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '0.78rem',
            fontWeight: isToday ? 900 : 500,
            color: color,
            position: 'relative',
            boxSizing: 'border-box'
          }}
        >
          {day}
        </div>
      );
    }
    return cells;
  };

  const hitos = [
    { target: 7, name: "INICIADO", icon: <Shield size={18} strokeWidth={1.75} /> },
    { target: 21, name: "VETERANO", icon: <Swords size={18} strokeWidth={1.75} /> },
    { target: 40, name: "GUERRERO", icon: <Crown size={18} strokeWidth={1.75} /> },
    { target: 90, name: "SUPER GOAT", icon: <Flame size={18} strokeWidth={1.75} /> },
  ];

  return (
    <div className="card animate-fadeUp" style={{ padding: '24px', marginBottom: '24px', position: 'relative', overflow: 'hidden' }}>
      
      {/* Fuegos artificiales overlay */}
      {isPlayingFireworks && (
        <canvas
          ref={fireworkCanvasRef}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            zIndex: 50,
            pointerEvents: 'none',
            background: 'transparent'
          }}
        />
      )}

      {/* Título de la sección */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sparkles size={16} color="var(--gold-mid)" />
          <span className="label" style={{ color: 'var(--gold-mid)', letterSpacing: '0.12em', fontSize: '0.65rem' }}>STREAK ENGINE SOBERANO</span>
        </div>
        {currentStreak > 0 && (
          <span style={{ fontSize: '0.72rem', color: 'var(--gold-light)', background: 'rgba(212,168,83,0.1)', padding: '3px 8px', borderRadius: 'var(--radius-lg)', fontWeight: 700 }}>
            🔥 Rachazo de {currentStreak} Días
          </span>
        )}
      </div>

      {/* Cadena Dorada interactiva dibujada en Canvas */}
      <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '14px', border: '1px solid var(--black-border)', padding: '10px 0', display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '20px', overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
        <canvas ref={canvasRef} />
      </div>

      {/* Hitos e insignias */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '20px' }}>
        {hitos.map((h, i) => {
          const isUnlocked = currentStreak >= h.target;
          return (
            <button
              key={i}
              onClick={() => isUnlocked && triggerFireworks(h.target)}
              style={{
                background: isUnlocked ? 'rgba(212,168,83,0.06)' : 'var(--black-card)',
                border: isUnlocked ? '1px solid var(--gold-mid)' : '1px solid var(--black-border)',
                borderRadius: 'var(--radius-md)',
                padding: '8px 4px',
                textAlign: 'center',
                cursor: isUnlocked ? 'pointer' : 'default',
                transition: 'all 0.3s',
                opacity: isUnlocked ? 1 : 0.4,
                position: 'relative'
              }}
            >
              {isUnlocked && (
                <div style={{ position: 'absolute', top: -3, right: -3, width: '12px', height: '12px', borderRadius: '50%', background: '#10B981', display: 'flex', alignItems: 'center', justifyItems: 'center', fontSize: '0.5rem', color: '#000', fontWeight: 900 }}>
                  <Check size={8} style={{ margin: 'auto' }} />
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '4px', color: isUnlocked ? 'var(--gold-mid)' : 'var(--white-dim)' }}>{h.icon}</div>
              <div style={{ fontSize: '0.52rem', fontWeight: 700, color: isUnlocked ? 'var(--gold-mid)' : 'var(--white-dim)', textTransform: 'uppercase' }}>{h.name}</div>
              <div style={{ fontSize: '0.62rem', fontFamily: 'var(--font-mono)', color: 'var(--white-soft)', fontWeight: 700, marginTop: '2px' }}>{h.target}D</div>
            </button>
          );
        })}
      </div>

      {/* Contenedor de doble columna: Calendario a la izquierda y KPIs a la derecha */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', alignItems: 'flex-start' }}>
        
        {/* Calendario mensual en miniatura */}
        <div style={{ flex: '1 1 240px', minWidth: '240px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--white-soft)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {currentMonth.toLocaleString('es-ES', { month: 'long', year: 'numeric' })}
            </span>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button onClick={prevMonth} className="btn-tab" style={{ padding: '4px 8px', fontSize: '0.65rem' }}>◀</button>
              <button onClick={nextMonth} className="btn-tab" style={{ padding: '4px 8px', fontSize: '0.65rem' }}>▶</button>
            </div>
          </div>

          {/* Días de la semana */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px', textAlign: 'center', marginBottom: '6px' }}>
            {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d, i) => (
              <span key={i} style={{ fontSize: '0.55rem', fontWeight: 700, color: 'var(--white-dim)' }}>{d}</span>
            ))}
          </div>

          {/* Grilla de celdas */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px' }}>
            {renderCalendarCells()}
          </div>
        </div>

        {/* KPIs del sistema */}
        <div style={{ flex: '1 1 180px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <span className="label" style={{ color: 'var(--white-dim)', fontSize: '0.6rem', letterSpacing: '0.08em', marginBottom: '4px' }}>MATRIZ DE RETENCIÓN</span>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--black-border)', borderRadius: '8px', padding: '10px' }}>
              <div style={{ fontSize: '0.52rem', color: 'var(--white-dim)', textTransform: 'uppercase' }}>Racha Max</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--gold-mid)' }}>{maxStreak}d</div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--black-border)', borderRadius: '8px', padding: '10px' }}>
              <div style={{ fontSize: '0.52rem', color: 'var(--white-dim)', textTransform: 'uppercase' }}>Días Totales</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--white-soft)' }}>{totalDays}d</div>
            </div>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--black-border)', borderRadius: '8px', padding: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <div style={{ fontSize: '0.52rem', color: 'var(--white-dim)', textTransform: 'uppercase' }}>Tasa de Victoria</div>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, fontFamily: 'var(--font-mono)', color: winRate >= 80 ? '#6EE7B7' : winRate >= 50 ? 'var(--gold-mid)' : '#FB7185' }}>{winRate}%</div>
            </div>
            <div className="progress-bar-track" style={{ height: '4px' }}>
              <div className="progress-bar-fill" style={{ width: `${winRate}%`, background: winRate >= 80 ? '#6EE7B7' : winRate >= 50 ? 'var(--gold-mid)' : '#FB7185' }} />
            </div>
          </div>
        </div>

      </div>

      {/* Overlay de ruptura de cadena con animación de shake */}
      {showRupture && (
        <div
          className="modal-overlay animate-fadeIn"
          style={{
            position: 'absolute',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(10, 10, 12, 0.95)',
            zIndex: 100,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '24px',
            boxSizing: 'border-box',
            textAlign: 'center',
            borderRadius: 'var(--radius-lg)'
          }}
        >
          <div className="animate-shake" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'rgba(239, 68, 68, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px', border: '2px solid #EF4444' }}>
              <ShieldAlert size={28} color="#EF4444" />
            </div>
            <h3 style={{ color: '#EF4444', fontWeight: 900, fontSize: '1.2rem', letterSpacing: '0.04em', margin: '0 0 8px' }}>CADENA RUPTURADA</h3>
            <p className="label" style={{ color: 'var(--white-dim)', marginBottom: '16px', fontSize: '0.6rem' }}>RACHA REINICIADA A 0</p>
            
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--black-border)', padding: '14px', borderRadius: 'var(--radius-md)', maxWidth: '300px', marginBottom: '20px' }}>
              <p style={{ fontStyle: 'italic', fontSize: '0.8rem', color: 'var(--white-soft)', lineHeight: 1.4, margin: 0 }}>
                "{resQuote}"
              </p>
            </div>

            <button
              onClick={() => {
                setShowRupture(false);
                setResQuote(resurrectionQuotes[Math.floor(Math.random() * resurrectionQuotes.length)]);
              }}
              className="btn-gold"
              style={{
                background: 'var(--gold-gradient)',
                color: '#000',
                padding: '10px 24px',
                fontSize: '0.78rem',
                fontWeight: 900
              }}
            >
              RECONSTRUIR EL IMPERIO ⚔️
            </button>
          </div>
          <style>{`
            .animate-shake {
              animation: shake 0.5s ease-in-out;
            }
            @keyframes shake {
              0%, 100% { transform: translateX(0); }
              10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
              20%, 40%, 60%, 80% { transform: translateX(5px); }
            }
            .animate-pulse {
              animation: pulseGlow 2s infinite ease-in-out;
            }
            @keyframes pulseGlow {
              0%, 100% { box-shadow: 0 0 4px rgba(212, 168, 83, 0.2); }
              50% { box-shadow: 0 0 16px rgba(212, 168, 83, 0.7); }
            }
          `}</style>
        </div>
      )}
    </div>
  );
}
