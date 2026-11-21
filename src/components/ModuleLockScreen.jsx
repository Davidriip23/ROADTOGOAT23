import React from 'react';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useRTGStore } from '../store/useRTGStore.js';

export default function ModuleLockScreen({ moduleName, requiredStreak, currentStreak }) {
  const lang = useRTGStore(state => state.lang);
  const setActiveTab = useRTGStore(state => state.setActiveTab);

  const isEs = !lang || lang.startsWith('es');

  return (
    <div className="animate-scaleIn" style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '60vh',
      padding: '24px',
      textAlign: 'center',
      boxSizing: 'border-box'
    }}>
      <div style={{
        background: 'rgba(212, 168, 83, 0.03)',
        border: '1.5px solid var(--gold-mid)',
        borderRadius: 'var(--radius-xl)',
        padding: '36px 28px',
        maxWidth: '420px',
        width: '100%',
        boxShadow: '0 10px 40px rgba(0,0,0,0.6), 0 0 25px rgba(212, 168, 83, 0.08)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '18px',
        boxSizing: 'border-box'
      }}>
        {/* Icono de Seguridad Dorado */}
        <div style={{
          width: '70px',
          height: '70px',
          borderRadius: '50%',
          background: 'rgba(212, 168, 83, 0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '1px solid rgba(212, 168, 83, 0.3)',
          marginBottom: '6px'
        }}>
          <ShieldAlert size={36} color="var(--gold-mid)" />
        </div>

        {/* Declaración Soberana de Bloqueo */}
        <h4 style={{
          margin: 0,
          color: 'var(--gold-light)',
          fontSize: '1.15rem',
          fontWeight: 900,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          fontFamily: 'var(--font-ui)'
        }}>
          {isEs ? 'MÓDULO SELLADO' : 'MODULE LOCKED'}
        </h4>

        {/* Frase Fuerte del Ecosistema */}
        <div style={{
          padding: '12px 16px',
          borderLeft: '2px solid var(--gold-mid)',
          background: 'rgba(255,255,255,0.01)',
          borderRadius: '0 var(--radius-sm) var(--radius-sm) 0',
          margin: '4px 0'
        }}>
          <p style={{
            margin: 0,
            fontSize: '0.78rem',
            color: 'var(--white-soft)',
            fontStyle: 'italic',
            lineHeight: 1.5,
            fontWeight: 500
          }}>
            {isEs 
              ? '"UN GOAT NO TEME AL ÉXITO Y SABE QUE NO ES FÁCIL. LA FRAGILIDAD AQUÍ NO TIENE ESPACIO."'
              : '"A GOAT DOES NOT FEAR SUCCESS AND KNOWS IT IS NOT EASY. FRAGILITY HAS NO ROOM HERE."'}
          </p>
        </div>

        {/* Detalles de la racha */}
        <div style={{ fontSize: '0.75rem', color: 'var(--white-dim)', lineHeight: 1.6 }}>
          <p style={{ margin: '0 0 6px 0' }}>
            {isEs 
              ? `El acceso a ${moduleName} exige constancia y disciplina absoluta.` 
              : `Access to ${moduleName} demands consistency and absolute discipline.`}
          </p>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'var(--black-void)',
            padding: '6px 14px',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--black-border)',
            marginTop: '8px'
          }}>
            <span style={{ color: 'var(--gold-mid)', fontWeight: 800 }}>
              {isEs ? `Racha actual: ${currentStreak}d` : `Current streak: ${currentStreak}d`}
            </span>
            <span style={{ opacity: 0.3 }}>|</span>
            <span style={{ color: 'var(--white-soft)' }}>
              {isEs ? `Requerida: ${requiredStreak}d` : `Required: ${requiredStreak}d`}
            </span>
          </div>
        </div>

        {/* Botón de Retorno a la Forja */}
        <button
          onClick={() => setActiveTab('tracker')}
          className="btn-gold card-glow"
          style={{
            width: '100%',
            padding: '12px 18px',
            fontSize: '0.75rem',
            fontWeight: 900,
            letterSpacing: '0.08em',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            cursor: 'pointer',
            marginTop: '10px'
          }}
        >
          <ArrowLeft size={14} />
          <span>{isEs ? 'VOLVER AL TRACKER' : 'BACK TO TRACKER'}</span>
        </button>
      </div>
    </div>
  );
}
