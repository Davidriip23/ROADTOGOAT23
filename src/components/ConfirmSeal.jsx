import React, { useState } from 'react';

export function useConfirmSeal() {
  const [promise, setPromise] = useState(null);
  const [props, setProps] = useState(null);

  const confirm = (config) => {
    return new Promise((resolve) => {
      setProps(config);
      setPromise({ resolve });
    });
  };

  const handleClose = (result) => {
    promise?.resolve(result);
    setPromise(null);
  };

  return {
    confirm,
    modalProps: {
      isOpen: promise !== null,
      onClose: handleClose,
      ...props
    }
  };
}

export function ConfirmSealModal({ isOpen, onClose, progress, eliteDayThreshold }) {
  if (!isOpen) return null;
  const isElite = progress >= eliteDayThreshold;

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'rgba(5,5,7,0.95)',
      backdropFilter: 'blur(8px)',
      zIndex: 9999,
      display: 'flex', justifyContent: 'center', alignItems: 'center',
      color: '#F0EDE8', fontFamily: "'DM Sans', sans-serif"
    }}>
      <div style={{
        background: '#0E0E12', border: '1px solid #1A1A22', borderRadius: '14px',
        padding: '30px', maxWidth: '400px', textAlign: 'center'
      }}>
        <h2 className="gold-text" style={{ fontFamily: "var(--font-ui)", fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', margin: '0 0 10px' }}>Sellar el Día</h2>
        <p style={{ color: '#7a7670', margin: '14px 0 20px', fontSize: '0.85rem' }}>
          Has completado el {progress}%. {isElite ? '¡Un Día Élite!' : ''}<br/><br/>
          ¿Estás seguro de que deseas cerrar el día irreversiblemente?
        </p>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '15px' }}>
          <button 
            onClick={() => onClose(false)}
            style={{
              background: 'transparent', border: '1px solid #1A1A22', color: '#F0EDE8',
              padding: '10px 20px', borderRadius: '12px', cursor: 'pointer', flex: 1,
              fontFamily: "var(--font-ui)", fontWeight: 700
            }}>
            Cancelar
          </button>
          <button 
            onClick={() => onClose(true)}
            style={{
              background: 'linear-gradient(135deg, #D4A853, #A87B2F)',
              color: '#050507', borderRadius: '12px',
              fontFamily: "var(--font-ui)", fontWeight: 800,
              padding: '10px 20px', border: 'none', cursor: 'pointer', flex: 1
            }}>
            Sellar
          </button>
        </div>
      </div>
    </div>
  );
}
