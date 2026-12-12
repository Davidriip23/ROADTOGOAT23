import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, Sparkles, MessageSquare, ShieldAlert, Wind, Moon } from 'lucide-react';
import { useRTGStore } from '../store/useRTGStore.js';

export default function FABGenioHub({ 
  lang = 'es', 
  onOpenChat, 
  onOpenSOS, 
  onOpenRitual,
  onNavigateAlquimia,
  onOpenJournal 
}) {
  const [isOpen, setIsOpen] = useState(false);
  const isEs = !lang || lang.startsWith('es');
  const menuRef = useRef(null);

  // Cerrar al hacer clic fuera o presionar Escape
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const navigateAlquimiaFn = onNavigateAlquimia || onOpenRitual || (() => useRTGStore.getState().setActiveTab?.('breathing'));

  const subButtons = [
    {
      id: 'chat',
      label: isEs ? 'Mentor IA · El Genio' : 'AI Mentor · Genie',
      Icon: MessageSquare,
      color: 'var(--gold-mid)',
      glow: 'rgba(212, 168, 83, 0.5)',
      bg: 'linear-gradient(135deg, #1f1b10 0%, #0d0d12 100%)',
      border: 'rgba(212, 168, 83, 0.65)',
      action: () => { setIsOpen(false); onOpenChat?.(); }
    },
    {
      id: 'sos',
      label: 'Polo a Tierra · SOS',
      Icon: ShieldAlert,
      color: '#EF4444',
      glow: 'rgba(239, 68, 68, 0.5)',
      bg: 'linear-gradient(135deg, #220f0f 0%, #0d0d12 100%)',
      border: 'rgba(239, 68, 68, 0.65)',
      action: () => { setIsOpen(false); onOpenSOS?.(); }
    },
    {
      id: 'vagal',
      label: isEs ? 'Anclaje Vagal' : 'Vagal Anchor',
      Icon: Wind,
      color: '#38BDF8',
      glow: 'rgba(56, 189, 248, 0.45)',
      bg: 'linear-gradient(135deg, #0f1822 0%, #0d0d12 100%)',
      border: 'rgba(56, 189, 248, 0.6)',
      action: () => {
        setIsOpen(false);
        useRTGStore.getState().setAlquimiaSubTab?.('vagal');
        navigateAlquimiaFn();
      }
    },
    {
      id: 'journal',
      label: isEs ? 'Cierre Nocturno' : 'Night Check-in',
      Icon: Moon,
      color: '#C084FC',
      glow: 'rgba(168, 85, 247, 0.45)',
      bg: 'linear-gradient(135deg, #1b0f22 0%, #0d0d12 100%)',
      border: 'rgba(168, 85, 247, 0.6)',
      action: () => { setIsOpen(false); onOpenJournal?.(); }
    }
  ];

  const content = (
    <div ref={menuRef} className="fab-genio-wrapper">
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

      {/* Clean vertical stack above the FAB */}
      {isOpen && (
        <div
          style={{
            position: 'absolute',
            bottom: '68px',
            right: '0px',
            zIndex: 9999,
            display: 'flex',
            flexDirection: 'column-reverse',
            alignItems: 'flex-end',
            gap: '10px',
            pointerEvents: 'auto'
          }}
        >
          {subButtons.map((btn, index) => {
            const BtnIcon = btn.Icon;
            return (
              <div
                key={btn.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  gap: '10px',
                  animation: `fab-fan-pop 0.25s cubic-bezier(0.32, 0.72, 0, 1) ${index * 0.04}s both`
                }}
              >
                <button
                  type="button"
                  onClick={btn.action}
                  style={{
                    background: 'rgba(13, 13, 18, 0.94)',
                    border: `1px solid ${btn.border}`,
                    color: '#F3E8CF',
                    fontFamily: 'var(--font-ui)',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    letterSpacing: '0.03em',
                    padding: '7px 13px',
                    borderRadius: '999px',
                    whiteSpace: 'nowrap',
                    boxShadow: `0 4px 14px rgba(0,0,0,0.75), 0 0 10px ${btn.glow}`,
                    cursor: 'pointer',
                    WebkitTapHighlightColor: 'transparent'
                  }}
                >
                  {btn.label}
                </button>
                <button
                  type="button"
                  onClick={btn.action}
                  title={btn.label}
                  aria-label={btn.label}
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '50%',
                    background: btn.bg,
                    border: `1.5px solid ${btn.border}`,
                    boxShadow: `0 0 16px ${btn.glow}, 0 4px 14px rgba(0,0,0,0.85)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    padding: 0,
                    flexShrink: 0,
                    WebkitTapHighlightColor: 'transparent',
                    transition: 'transform 0.15s ease, box-shadow 0.15s ease'
                  }}
                  onPointerDown={(e) => { e.currentTarget.style.transform = 'scale(1.1)'; }}
                  onPointerUp={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
                  onPointerLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
                >
                  <BtnIcon size={18} color={btn.color} strokeWidth={2.2} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Main FAB: EL GENIO */}
      <button
        type="button"
        className={`fab-genio-btn ${isOpen ? 'is-open' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        title={isEs ? 'Menú del Genio' : 'Genie Menu'}
        aria-label={isEs ? 'Menú del Genio' : 'Genie Menu'}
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
          <Sparkles size={24} color="var(--gold-light)" style={{ filter: 'drop-shadow(0 2px 6px rgba(212, 168, 83, 0.5))' }} />
        )}
      </button>

      <style>{`
        @keyframes fab-fan-pop {
          from { opacity: 0; transform: translateY(8px) scale(0.92); }
          to { opacity: 1; transform: translateY(0) scale(1); }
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
