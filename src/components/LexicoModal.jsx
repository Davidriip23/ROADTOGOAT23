import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { BookOpen, Sparkles, X, Lightbulb } from 'lucide-react';
import { t } from '../data/translations.js';
import { useRTGStore } from '../store/useRTGStore.js';

export default function LexicoModal({ isOpen, onClose }) {
  const lang = useRTGStore(state => state.lang);
  const theme = useRTGStore(state => state.theme);
  const [activeTerm, setActiveTerm] = useState('vagal');
  
  const isEs = !lang || lang.startsWith('es');
  const isLight = theme === 'light';

  useEffect(() => {
    if (isOpen) {
      setActiveTerm('vagal');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        localStorage.setItem('rtg_lexicon_seen', '1');
        onClose?.();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Glosario traducido
  const glossary = {
    title: isEs ? 'El Léxico del Soberano' : "The Sovereign's Lexicon",
    subtitle: isEs ? 'RTG HABLA EN SU PROPIO IDIOMA' : 'RTG SPEAKS IN ITS OWN LANGUAGE',
    prompt: isEs 
      ? 'Presiona los términos subrayados para ver su definición imperial.' 
      : 'Tap the underlined terms to reveal their imperial definition.',
    btn: isEs ? 'ENTENDIDO, COMENZAR ASCENSO' : 'UNDERSTOOD, BEGIN ASCENT',
    vagal: {
      term: isEs ? 'Anclaje Vagal' : 'Vagal Grounding',
      def: isEs 
        ? 'Técnica de estimulación del nervio vago mediante respiraciones controladas para apagar el estado de alerta (simpático) e inducir calma biológica inmediata.'
        : 'Vagus nerve stimulation technique using controlled breathing to switch off high-alert states and induce immediate biological calm.'
    },
    somatic: {
      term: isEs ? 'Resistencia Somática' : 'Somatic Resistance',
      def: isEs 
        ? 'La fricción física o pereza que siente el cuerpo ante tareas difíciles. No es falta de motivación, es una señal de tu sistema nervioso que debes transmutar.'
        : 'The physical friction or laziness the body feels before difficult tasks. It is not lack of motivation, but a nervous system signal to be transmuted.'
    },
    desire: {
      term: isEs ? 'Transmutador de Deseo' : 'Desire Transmuter',
      def: isEs 
        ? 'El botón Actuar ⚡. Canaliza la energía acumulada por la pereza y la convierte en acción real dentro de la cámara somática.'
        : 'The Act ⚡ button. Channels energy built up from resistance and converts it into real action within the somatic chamber.'
    },
    capital: {
      term: isEs ? 'Imperio Capital' : 'Capital Empire',
      def: isEs 
        ? 'Tu balance financiero regido por la regla de Babilonia del 10%. Un indicador de tu soberanía monetaria libre de deudas.'
        : 'Your financial balance governed by the Babylonian 10% rule. An indicator of your debt-free monetary sovereignty.'
    }
  };

  const text = isEs
    ? 'Cada mañana activarás tu Anclaje Vagal mediante respiraciones guiadas. Si caes en Resistencia Somática, el Transmutador de Deseo convierte esa energía en ejecución. Tu Imperio Capital crece mientras tú descansas.'
    : 'Each morning you will activate your Vagal Grounding through guided breaths. If you fall into Somatic Resistance, the Desire Transmuter converts that energy into execution. Your Capital Empire grows while you rest.';

  const terms = [
    { key: 'vagal', term: glossary.vagal.term, def: glossary.vagal.def },
    { key: 'somatic', term: glossary.somatic.term, def: glossary.somatic.def },
    { key: 'desire', term: glossary.desire.term, def: glossary.desire.def },
    { key: 'capital', term: glossary.capital.term, def: glossary.capital.def }
  ];

  // Separar el texto para insertar elementos interactivos clickeables
  let parts = [{ text: text, isTerm: false }];
  terms.forEach(tInfo => {
    const newParts = [];
    parts.forEach(part => {
      if (part.isTerm) {
        newParts.push(part);
      } else {
        const idx = part.text.toLowerCase().indexOf(tInfo.term.toLowerCase());
        if (idx !== -1) {
          const before = part.text.substring(0, idx);
          const match = part.text.substring(idx, idx + tInfo.term.length);
          const after = part.text.substring(idx + tInfo.term.length);
          if (before) newParts.push({ text: before, isTerm: false });
          newParts.push({ text: match, isTerm: true, key: tInfo.key, term: tInfo.term, def: tInfo.def });
          if (after) newParts.push({ text: after, isTerm: false });
        } else {
          newParts.push(part);
        }
      }
    });
    parts = newParts;
  });

  return createPortal(
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          localStorage.setItem('rtg_lexicon_seen', '1');
          onClose?.();
        }
      }}
      style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(5, 5, 8, 0.85)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000010,
      pointerEvents: 'auto',
      padding: '16px',
      animation: 'modal-fade-in 0.16s ease-out',
      boxSizing: 'border-box'
    }}>
      <div 
        className="card-gold card-glow"
        style={{
          width: '100%',
          maxWidth: '380px',
          background: isLight ? '#FFFFFF' : 'radial-gradient(circle at center, #131217 0%, #0A0A0E 100%)',
          border: '2px solid var(--gold-mid)',
          borderRadius: '20px',
          padding: '24px 20px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          boxSizing: 'border-box',
          position: 'relative'
        }}
      >
        {/* Logo de la Cabra en la Cabecera */}
        <img 
          src="/logo_pwa_ofc.webp" 
          alt="RTG Goat" 
          style={{ 
            width: '48px', 
            height: '48px', 
            borderRadius: '50%', 
            objectFit: 'cover',
            border: '1.5px solid var(--gold-mid)',
            boxShadow: '0 0 12px rgba(212, 168, 83, 0.3)',
            marginBottom: '14px'
          }} 
        />

        <h3 style={{
          fontSize: '1rem',
          fontWeight: 900,
          color: 'var(--gold-light)',
          letterSpacing: '0.04em',
          margin: '0 0 4px 0',
          textTransform: 'uppercase',
          textAlign: 'center'
        }}>
          {glossary.title}
        </h3>
        
        <p style={{
          fontSize: '0.58rem',
          color: 'var(--white-dim)',
          letterSpacing: '0.12em',
          fontWeight: 800,
          textTransform: 'uppercase',
          margin: '0 0 16px 0',
          textAlign: 'center'
        }}>
          {glossary.subtitle}
        </p>

        {/* Bloque interactivo del glosario */}
        <div style={{
          background: isLight ? '#F5EFE9' : 'rgba(255, 255, 255, 0.025)',
          border: `1px solid ${isLight ? 'rgba(164,120,42,0.2)' : 'rgba(212, 168, 83, 0.25)'}`,
          borderRadius: '14px',
          padding: '16px 18px',
          width: '100%',
          boxSizing: 'border-box',
          marginBottom: '16px'
        }}>
          <p style={{
            fontSize: '0.82rem',
            color: isLight ? '#1F1E1B' : 'var(--white-soft)',
            lineHeight: 1.65,
            textAlign: 'justify',
            textJustify: 'inter-word',
            textWrap: 'pretty',
            margin: 0,
            letterSpacing: '0.01em'
          }}>
            {parts.map((part, i) => {
              if (part.isTerm) {
                const isActive = activeTerm === part.key;
                return (
                  <button
                    key={i}
                    type="button"
                    aria-pressed={isActive}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveTerm(part.key);
                    }}
                    style={{
                      display: 'inline',
                      appearance: 'none',
                      WebkitAppearance: 'none',
                      border: 'none',
                      fontFamily: 'inherit',
                      fontSize: 'inherit',
                      lineHeight: 'inherit',
                      minHeight: 'unset',
                      color: 'var(--gold-light)',
                      fontWeight: 800,
                      textDecoration: 'underline',
                      textDecorationColor: 'var(--gold-mid)',
                      textUnderlineOffset: '3px',
                      cursor: 'pointer',
                      background: isActive ? 'rgba(212,168,83,0.22)' : 'transparent',
                      padding: '1px 4px',
                      margin: 0,
                      borderRadius: '4px',
                      transition: 'all 0.2s'
                    }}
                  >
                    {part.text}
                  </button>
                );
              }
              return <span key={i}>{part.text}</span>;
            })}
          </p>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginTop: '12px',
            borderTop: `1px solid ${isLight ? 'rgba(164,120,42,0.1)' : 'rgba(212, 168, 83, 0.12)'}`,
            paddingTop: '10px'
          }}>
            <Lightbulb size={14} color="var(--gold-mid)" style={{ flexShrink: 0 }} />
            <span style={{ fontSize: '0.62rem', color: 'var(--white-dim)', textAlign: 'left', lineHeight: 1.35 }}>
              {glossary.prompt}
            </span>
          </div>
        </div>

        {/* Panel explicativo del término seleccionado */}
        {activeTerm && (
          <div style={{
            width: '100%',
            background: isLight ? 'rgba(164,120,42,0.06)' : 'rgba(212,168,83,0.03)',
            border: '1.5px solid var(--gold-mid)',
            borderRadius: '10px',
            padding: '12px 14px',
            marginBottom: '16px',
            textAlign: 'left',
            boxSizing: 'border-box',
            animation: 'lexico-scale-in 0.2s ease-out'
          }}>
            <span style={{
              fontSize: '0.58rem',
              fontWeight: 900,
              color: 'var(--gold-mid)',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              display: 'block',
              marginBottom: '4px'
            }}>
              {glossary[activeTerm].term}
            </span>
            <p style={{
              fontSize: '0.72rem',
              color: 'var(--white-soft)',
              margin: 0,
              lineHeight: 1.45
            }}>
              {glossary[activeTerm].def}
            </p>
          </div>
        )}

        {/* Botón de cierre */}
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            localStorage.setItem('rtg_lexicon_seen', '1');
            onClose?.();
          }}
          onClick={(e) => {
            e.stopPropagation();
            localStorage.setItem('rtg_lexicon_seen', '1');
            onClose?.();
          }}
          className="btn-gold card-glow"
          style={{
            width: '100%',
            padding: '12px',
            fontSize: '0.72rem',
            fontWeight: 900,
            letterSpacing: '0.06em',
            borderRadius: '10px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            border: 'none',
            color: '#0B0B0D',
            pointerEvents: 'auto',
            position: 'relative',
            zIndex: 2
          }}
        >
          <Sparkles size={13} color="#0B0B0D" />
          {glossary.btn}
        </button>
      </div>

      <style>{`
        @keyframes modal-fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes lexico-scale-in {
          from { transform: scale(0.96); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>,
    document.body
  );
}
