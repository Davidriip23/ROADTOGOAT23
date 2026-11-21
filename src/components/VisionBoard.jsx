// VisionBoard.jsx — Tablero de Manifestación Local (Solo Texto)
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, Trash2, Plus } from 'lucide-react';
import { useRTGStore } from '../store/useRTGStore.js';
import { t } from '../data/translations.js';

export default function VisionBoard({ lang }) {
  const txt = t(lang, 'subconsciente');
  
  // Zustand State
  const visionBoard = useRTGStore(state => state.visionBoard);
  const addToVisionBoard = useRTGStore(state => state.addToVisionBoard);
  const removeFromVisionBoard = useRTGStore(state => state.removeFromVisionBoard);

  const [decretoText, setDecretoText] = useState('');

  const handleAddDecreto = () => {
    if (!decretoText.trim()) return;
    
    const newDecreto = {
      id: `vision_${Date.now()}`,
      decreto: decretoText.trim()
    };

    addToVisionBoard(newDecreto);
    setDecretoText('');
  };

  return (
    <div style={{
      background: 'var(--black-card)',
      border: '1px solid var(--black-border)',
      borderRadius: '20px',
      padding: '20px',
      boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Eye size={18} color="var(--gold-mid)" />
          <h3 style={{ fontSize: '0.88rem', fontWeight: 900, color: 'var(--gold-light)', letterSpacing: '0.05em', margin: 0, textTransform: 'uppercase' }}>
            {txt.vision_board_title}
          </h3>
        </div>
        <span style={{ fontSize: '0.52rem', color: 'var(--white-dim)', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>
          {visionBoard.length} total
        </span>
      </div>

      <p style={{ fontSize: '0.68rem', color: 'var(--white-dim)', lineHeight: 1.4, margin: '0 0 20px' }}>
        {lang.startsWith('en') ? 'Write your goals as if they have already manifested. The mind does not distinguish between reality and vivid imagination.' : 'Escribe tus objetivos como si ya se hubiesen manifestado. La mente no distingue entre realidad e imaginación vívida.'}
      </p>

      {/* UPLOAD & DECREE PANEL */}
      <div style={{
        background: 'rgba(255,255,255,0.01)',
        border: '1px solid rgba(255,255,255,0.04)',
        borderRadius: 'var(--radius-md)',
        padding: '14px',
        marginBottom: '20px'
      }}>
        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', fontSize: '0.55rem', fontWeight: 800, color: 'var(--gold-mid)', letterSpacing: '0.1em', marginBottom: '6px', textTransform: 'uppercase' }}>
            {txt.vision_decreto_label}
          </label>
          <input 
            type="text" 
            value={decretoText}
            onChange={e => setDecretoText(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAddDecreto()}
            placeholder={txt.vision_decreto_placeholder}
            className="input-luxury"
            style={{ height: '34px', background: 'var(--black-void)' }}
          />
        </div>

        <button
          onClick={handleAddDecreto}
          disabled={!decretoText.trim()}
          className="btn-gold"
          style={{
            width: '100%',
            height: '36px',
            fontSize: '0.68rem',
            fontWeight: 900,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            opacity: !decretoText.trim() ? 0.5 : 1
          }}
        >
          <Plus size={14} />
          {lang.startsWith('en') ? 'ADD DECREE' : 'AÑADIR DECRETO'}
        </button>
      </div>

      {/* DECREE GRID */}
      {visionBoard && visionBoard.length > 0 ? (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}>
          <AnimatePresence>
            {visionBoard.map((item) => (
              <motion.div 
                key={item.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                style={{
                  position: 'relative',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid rgba(212,168,83,0.15)',
                  background: 'rgba(212,168,83,0.02)',
                  padding: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
              >
                <p style={{
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  color: 'var(--gold-light)',
                  margin: 0,
                  lineHeight: 1.4,
                  flex: 1
                }}>
                  {item.decreto}
                </p>

                <button
                  onClick={() => removeFromVisionBoard(item.id)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'rgba(239,68,68,0.6)',
                    cursor: 'pointer',
                    padding: '4px',
                    marginLeft: '8px',
                    transition: 'color 0.2s'
                  }}
                  onMouseOver={e => e.currentTarget.style.color = '#EF4444'}
                  onMouseOut={e => e.currentTarget.style.color = 'rgba(239,68,68,0.6)'}
                >
                  <Trash2 size={14} />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div style={{
          padding: '30px 10px',
          border: '1px dashed rgba(255,255,255,0.06)',
          borderRadius: '12px',
          textAlign: 'center',
          color: 'var(--white-dim)',
          fontSize: '0.62rem'
        }}>
          {lang.startsWith('en') ? 'No decrees added yet. Declare your vision.' : 'Sin decretos aún. Declara tu visión y forja tu futuro.'}
        </div>
      )}
    </div>
  );
}
