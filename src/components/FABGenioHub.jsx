import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

export default function FABGenioHub({ 
  lang = 'es', 
  onOpenChat, 
  onOpenSOS, 
  onOpenRitual, 
  onOpenJournal 
}) {
  const [isOpen, setIsOpen] = useState(false);
  const isEs = !lang || lang.startsWith('es');
  const menuRef = useRef(null);

  // Cerrar al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isOpen]);

  const subButtons = [
    {
      id: 'chat',
      label: isEs ? 'Hablar con el Genio' : 'Talk to Genie',
      icon: '💬',
      color: 'var(--gold-mid)',
      glow: 'rgba(212, 168, 83, 0.5)',
      bg: 'linear-gradient(135deg, #1f1b10 0%, #0d0d12 100%)',
      border: 'rgba(212, 168, 83, 0.65)',
      action: () => { setIsOpen(false); onOpenChat?.(); }
    },
    {
      id: 'sos',
      label: 'Polo a Tierra (SOS)',
      icon: '🚨',
      color: '#EF4444',
      glow: 'rgba(239, 68, 68, 0.5)',
      bg: 'linear-gradient(135deg, #220f0f 0%, #0d0d12 100%)',
      border: 'rgba(239, 68, 68, 0.65)',
      action: () => { setIsOpen(false); onOpenSOS?.(); }
    },
    {
      id: 'vagal',
      label: isEs ? 'Anclaje Vagal' : 'Vagal Anchor',
      icon: '🌀',
      color: '#38BDF8',
      glow: 'rgba(56, 189, 248, 0.45)',
      bg: 'linear-gradient(135deg, #0f1822 0%, #0d0d12 100%)',
      border: 'rgba(56, 189, 248, 0.6)',
      action: () => { setIsOpen(false); onOpenRitual?.(); }
    },
    {
      id: 'journal',
      label: isEs ? 'Check-in Nocturno' : 'Night Check-in',
      icon: '🌙',
      color: '#C084FC',
      glow: 'rgba(168, 85, 247, 0.45)',
      bg: 'linear-gradient(135deg, #1b0f22 0%, #0d0d12 100%)',
      border: 'rgba(168, 85, 247, 0.6)',
      action: () => { setIsOpen(false); onOpenJournal?.(); }
    }
  ];

  // Perfect 90° arc in top-left quadrant (from -180° straight left to -90° straight up)
  // This guarantees ZERO clipping on the right edge of the screen!
  const RADIUS = 76; // px from center of FAB
  const START_ANGLE = -180; // degrees (straight left)
  const END_ANGLE = -90;    // degrees (straight up)
  const angleStep = (END_ANGLE - START_ANGLE) / (subButtons.length - 1);

  const getPosition = (index) => {
    const angleDeg = START_ANGLE + (index * angleStep);
    const angleRad = (angleDeg * Math.PI) / 180;
    return {
      x: Math.cos(angleRad) * RADIUS,
      y: Math.sin(angleRad) * RADIUS,
    };
  };

  const content = (
    <div ref={menuRef} className="fab-genio-wrapper" style={{ position: 'fixed', bottom: 'calc(104px + env(safe-area-inset-bottom, 0px))', right: 'max(16px, calc(50vw - 440px))', zIndex: 9999 }}>
      {/* Backdrop */}
      {isOpen && (
        <div 
          onClick={() => setIsOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.45)',
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
            zIndex: 9998
          }}
        />
      )}

      {/* Circular fan sub-buttons */}
      {isOpen && subButtons.map((btn, index) => {
        const pos = getPosition(index);
        // Half sizes: FAB half = 27px, Sub-button half = 21px (42px diameter)
        const subBottom = 27 - pos.y - 21;
        const subRight = 27 - pos.x - 21;

        return (
          <div
            key={btn.id}
            style={{
              position: 'absolute',
              bottom: `${subBottom}px`,
              right: `${subRight}px`,
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              pointerEvents: 'auto'
            }}
          >
            {/* Circular Sub-Button */}
            <button
              onClick={btn.action}
              title={btn.label}
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '50%',
                background: btn.bg,
                border: `1.5px solid ${btn.border}`,
                boxShadow: `0 0 16px ${btn.glow}, 0 4px 14px rgba(0,0,0,0.85)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                padding: 0,
                animation: `fab-fan-pop 0.3s cubic-bezier(0.32, 0.72, 0, 1) ${index * 0.05}s both`,
                WebkitTapHighlightColor: 'transparent',
                transition: 'transform 0.15s ease, box-shadow 0.15s ease'
              }}
              onPointerDown={(e) => { e.currentTarget.style.transform = 'scale(1.15)'; }}
              onPointerUp={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
              onPointerLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
            >
              <span style={{ fontSize: '1.15rem', lineHeight: 1 }}>{btn.icon}</span>
            </button>
          </div>
        );
      })}

      {/* Main FAB: EL GENIO */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        title={isEs ? 'Menú del Genio' : 'Genie Menu'}
        style={{
          background: isOpen 
            ? 'radial-gradient(circle, #1f1a10 0%, #08080c 100%)' 
            : 'radial-gradient(circle, rgba(212, 168, 83, 0.25) 0%, rgba(10, 10, 15, 0.95) 75%)',
          color: 'var(--gold-mid)',
          border: `2px solid ${isOpen ? 'var(--gold-mid)' : 'rgba(212, 168, 83, 0.7)'}`,
          borderRadius: '50%',
          width: '54px',
          height: '54px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: isOpen 
            ? '0 0 30px rgba(212, 168, 83, 0.55), 0 6px 18px rgba(0,0,0,0.8)'
            : '0 0 20px rgba(212, 168, 83, 0.35), 0 6px 18px rgba(0,0,0,0.7)',
          zIndex: 9999,
          transition: 'all 0.25s cubic-bezier(0.32, 0.72, 0, 1)',
          WebkitTapHighlightColor: 'transparent',
          position: 'relative',
          padding: 0,
          animation: isOpen ? 'fab-main-glow 2s ease-in-out infinite' : 'none'
        }}
      >
        {isOpen ? (
          <X size={22} color="var(--gold-light)" />
        ) : (
          <span style={{ fontSize: '1.55rem', filter: 'drop-shadow(0 2px 6px rgba(212, 168, 83, 0.5))' }}>
            🧞‍♂️
          </span>
        )}
      </button>

      <style>{`
        @keyframes fab-fan-pop {
          from { opacity: 0; transform: scale(0.2); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes fab-main-glow {
          0%, 100% { box-shadow: 0 0 30px rgba(212, 168, 83, 0.55), 0 6px 18px rgba(0,0,0,0.8); }
          50% { box-shadow: 0 0 45px rgba(212, 168, 83, 0.75), 0 6px 18px rgba(0,0,0,0.8); }
        }
      `}</style>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(content, document.body) : content;
}
