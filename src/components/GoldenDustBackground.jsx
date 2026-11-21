import React, { useEffect, useRef } from 'react';

/**
 * 🌟 MAJESTIC FLOATING GOLD PARTICLES (Partículas de Oro Flotantes RTG)
 * - 60fps high-performance fluid Canvas animation
 * - 24K Imperial Gold particles with rich luminous glowing halos
 * - Autonomous Brownian fluid drift + gentle upward buoyancy
 * - Dynamic diamond sparkles & star glints (✨)
 * - Touch & cursor interactive dispersion
 * - Floating layer (zIndex: 35, pointer-events: none) visibly floating across the app when enabled
 */
export default function GoldenDustBackground({ theme = 'dark' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    let animationFrameId;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Touch / Cursor tracking
    const pointer = { x: -1000, y: -1000, active: false };

    const handlePointerMove = (e) => {
      pointer.x = e.clientX || (e.touches && e.touches[0] ? e.touches[0].clientX : -1000);
      pointer.y = e.clientY || (e.touches && e.touches[0] ? e.touches[0].clientY : -1000);
      pointer.active = true;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
      pointer.x = -1000;
      pointer.y = -1000;
    };

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('touchstart', handlePointerMove, { passive: true });
    window.addEventListener('touchmove', handlePointerMove, { passive: true });
    window.addEventListener('mouseleave', handlePointerLeave);
    window.addEventListener('touchend', handlePointerLeave);

    const isLight = theme === 'light';
    const particleCount = Math.min(70, Math.max(35, Math.floor((width * height) / 10000)));

    // Rich 24K Gold Color Palette
    const goldPalette = isLight
      ? ['184, 134, 11', '212, 168, 83', '164, 120, 42', '201, 140, 30']
      : ['255, 215, 0', '255, 229, 143', '229, 186, 67', '245, 197, 100', '255, 240, 180', '255, 175, 40'];

    const particles = [];
    for (let i = 0; i < particleCount; i++) {
      const isSparkle = Math.random() > 0.72; // ~28% of particles have star glints
      const baseRadius = isSparkle 
        ? Math.random() * 1.6 + 1.8  // 1.8px - 3.4px (Glow spark)
        : Math.random() * 1.2 + 0.9; // 0.9px - 2.1px (Gold dust)

      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        baseRadius,
        radius: baseRadius,
        isSparkle,
        heading: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.4 + 0.18,
        turnRate: (Math.random() - 0.5) * 0.025,
        driftY: -(Math.random() * 0.3 + 0.12),
        baseAlpha: Math.random() * 0.45 + (isLight ? 0.35 : 0.45),
        alpha: Math.random() * 0.5 + 0.4,
        pulseSpeed: Math.random() * 0.025 + 0.01,
        pulseAngle: Math.random() * Math.PI * 2,
        rotation: Math.random() * Math.PI,
        rotSpeed: (Math.random() - 0.5) * 0.02,
        color: goldPalette[Math.floor(Math.random() * goldPalette.length)]
      });
    }

    let time = 0;

    const render = () => {
      time += 0.0028;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        p.turnRate += (Math.random() - 0.5) * 0.003;
        p.turnRate = Math.max(-0.02, Math.min(0.02, p.turnRate));
        p.heading += p.turnRate;

        let currentSpeed = p.speed + Math.sin(time * 1.8 + i) * 0.05;

        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120 && dist > 0) {
            const push = (1 - dist / 120) * 2.0;
            p.x += (dx / dist) * push;
            p.y += (dy / dist) * push;
          }
        }

        p.x += Math.cos(p.heading) * currentSpeed + Math.sin(time + i * 0.18) * 0.22;
        p.y += Math.sin(p.heading) * currentSpeed * 0.45 + p.driftY;
        p.rotation += p.rotSpeed;

        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;
        if (p.y < -20) p.y = height + 20;
        if (p.y > height + 20) p.y = -20;

        p.pulseAngle += p.pulseSpeed;
        const pulse = Math.sin(p.pulseAngle);
        p.alpha = Math.max(0.18, Math.min(0.92, p.baseAlpha + pulse * 0.32));
        p.radius = Math.max(0.8, p.baseRadius + pulse * 0.5);

        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
        ctx.shadowBlur = p.radius * 3.0;
        ctx.shadowColor = `rgba(${p.color}, ${Math.min(1, p.alpha * 1.1)})`;
        ctx.fill();

        // 4-point Diamond Star Glint
        if (p.isSparkle && p.alpha > 0.45) {
          const glintSize = p.radius * 2.0;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);

          ctx.beginPath();
          ctx.moveTo(0, -glintSize);
          ctx.quadraticCurveTo(0, 0, -glintSize, 0);
          ctx.quadraticCurveTo(0, 0, 0, glintSize);
          ctx.quadraticCurveTo(0, 0, glintSize, 0);
          ctx.quadraticCurveTo(0, 0, 0, -glintSize);
          ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha * 0.75})`;
          ctx.shadowBlur = 6;
          ctx.shadowColor = `rgba(${p.color}, 0.85)`;
          ctx.fill();
        }

        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('touchstart', handlePointerMove);
      window.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('mouseleave', handlePointerLeave);
      window.removeEventListener('touchend', handlePointerLeave);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 35,
        pointerEvents: 'none',
        background: 'transparent'
      }}
    />
  );
}
