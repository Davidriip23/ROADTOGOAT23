import React, { useEffect, useRef } from 'react';

/**
 * MorphicBackground — Fluid Lava Lamp Ambient Glowing Blobs
 * Uses continuous Lissajous trigonometric curves so blobs morph softly,
 * continuously, and infinitely with zero hard edge bounces or pops.
 */
const MorphicBackground = ({
  ballColor = '#ff5733',
  blurAmount = '45px',
  contrastAmount = '20',
}) => {
  const containerRef = useRef(null);

  useEffect(() => {
    const balls = [];
    const numBalls = 4;
    const container = containerRef.current;
    
    if (!container) return;

    // Create lava lamp spheres
    for (let i = 0; i < numBalls; i++) {
      const el = document.createElement('div');
      el.style.position = 'absolute';
      const size = Math.random() * 180 + 200; // 200px to 380px
      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
      el.style.borderRadius = '50%';
      el.style.backgroundColor = ballColor;
      el.style.opacity = '0.55';
      el.style.filter = `blur(${blurAmount})`;
      container.appendChild(el);

      balls.push({
        el,
        size,
        speedX: 0.2 + i * 0.08,
        speedY: 0.15 + i * 0.06,
        phaseX: i * 1.5,
        phaseY: i * 2.2,
      });
    }

    let animationFrameId;
    let time = 0;

    const animate = () => {
      time += 0.002;
      const w = window.innerWidth;
      const h = window.innerHeight;

      balls.forEach((ball) => {
        // Continuous Lissajous curve morphing (smooth infinite lava lamp movement)
        const x = (w * 0.5) + Math.sin(time * ball.speedX + ball.phaseX) * (w * 0.35) - ball.size * 0.5;
        const y = (h * 0.5) + Math.cos(time * ball.speedY + ball.phaseY) * (h * 0.3) - ball.size * 0.5;

        ball.el.style.transform = `translate(${x}px, ${y}px)`;
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      container.innerHTML = '';
    };
  }, [ballColor, blurAmount]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        zIndex: -1,
        pointerEvents: 'none',
        overflow: 'hidden',
        background: 'transparent',
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          filter: `contrast(${contrastAmount})`,
          background: 'transparent'
        }}
        ref={containerRef}
      />
    </div>
  );
};

export default MorphicBackground;
