import React from 'react';

export default function FABPoloATierra({ lang = 'es', onClick }) {
  return (
    <button
      onClick={onClick}
      title={lang.startsWith('es') ? "Protocolo de Emergencia Vagal" : "Vagal Emergency Protocol"}
      className="fab-emergencia"
      style={{
        position: 'absolute',
        bottom: '95px',
        right: '16px',
        background: 'radial-gradient(circle, #1a0000 0%, #000 70%)',
        color: '#FF4444',
        border: '2px solid #FF4444',
        borderRadius: '50%',
        width: '52px',
        height: '52px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        boxShadow: '0 0 18px rgba(255,68,68,0.35), 0 4px 12px rgba(0,0,0,0.6)',
        zIndex: 99,
        transition: 'all 0.2s ease',
        fontSize: '1.4rem',
        animation: 'pulse-emergency 2s infinite'
      }}
    >
      🆘
    </button>
  );
}
