import React, { useState } from 'react';
import { Activity } from 'lucide-react';
import { useRTGStore } from '../store/useRTGStore.js';

export default function CircadianWindows() {
  const lang = useRTGStore(state => state.lang);
  const theme = useRTGStore(state => state.theme);
  const isLight = theme === 'light';

  const [wakeTime, setWakeTime] = useState(() => {
    try {
      const activeUid = localStorage.getItem('rtg_active_user_uid') || 'local';
      return localStorage.getItem(`rtg_wake_time_${activeUid}`) || '06:00';
    } catch {
      return '06:00';
    }
  });

  const handleWakeTimeChange = (val) => {
    setWakeTime(val);
    try {
      const activeUid = localStorage.getItem('rtg_active_user_uid') || 'local';
      localStorage.setItem(`rtg_wake_time_${activeUid}`, val);
    } catch {}
  };

  const getCircadianStatus = () => {
    const [wH, wM] = wakeTime.split(':').map(Number);
    const wakeMin = wH * 60 + wM;

    const now = new Date();
    const currentMin = now.getHours() * 60 + now.getMinutes();

    let relMin = currentMin - wakeMin;
    if (relMin < 0) relMin += 1440;

    if (relMin >= 0 && relMin < 120) {
      return {
        id: 'activation',
        emoji: '☀️',
        title: lang.startsWith('en') ? 'CALIBRATION WINDOW' : 'VENTANA DE ACTIVACIÓN',
        desc: lang.startsWith('en')
          ? 'First 2 hours. Hydrate, seek natural light, and perform your Vagal Anchor ritual.'
          : 'Primeras 2 horas. Hidrátate, busca luz solar y realiza tu anclaje vagal.',
        color: '#D4A853'
      };
    } else if (relMin >= 120 && relMin < 300) {
      return {
        id: 'deepwork',
        emoji: '🧠',
        title: lang.startsWith('en') ? 'DEEP WORK PEAK' : 'PICO DE TRABAJO PROFUNDO',
        desc: lang.startsWith('en')
          ? 'Hours 2-5. Maximum focus and logical processing. Lock out distractions.'
          : 'Horas 2-5. Máximo foco cognitivo y procesamiento lógico. Cierra distracciones.',
        color: '#A855F7'
      };
    } else if (relMin >= 300 && relMin < 480) {
      return {
        id: 'secondary',
        emoji: '⚡',
        title: lang.startsWith('en') ? 'CREATIVE / ADAPTABILITY WINDOW' : 'FOCO SECUNDARIO Y ADAPTABILIDAD',
        desc: lang.startsWith('en')
          ? 'Hours 5-8. Perfect for strategic meetings, minor revisions, or creative tasks.'
          : 'Horas 5-8. Ideal para reuniones estratégicas, revisiones menores o diseño.',
        color: '#6EE7B7'
      };
    } else if (relMin >= 480 && relMin < 600) {
      return {
        id: 'valley',
        emoji: '⚙️',
        title: lang.startsWith('en') ? 'CIRCADIAN VALLEY' : 'VALLE CIRCADIANO',
        desc: lang.startsWith('en')
          ? 'Hours 8-10. Natural energy dip. Execute administrative tasks, organization, or rest.'
          : 'Horas 8-10. Caída natural de energía. Ejecuta tareas administrativas o descansa.',
        color: '#94A3B8'
      };
    } else if (relMin >= 600 && relMin < 720) {
      return {
        id: 'physical',
        emoji: '💪🏼',
        title: lang.startsWith('en') ? 'PHYSICAL PEAK' : 'PICO FÍSICO Y COORDINACIÓN',
        desc: lang.startsWith('en')
          ? 'Hours 10-12. Peak body temperature and reaction time. Optimal for exercise.'
          : 'Horas 10-12. Máxima temperatura y fuerza. Ventana óptima para entrenamiento.',
        color: '#F59E0B'
      };
    } else {
      return {
        id: 'decompression',
        emoji: '🌙',
        title: lang.startsWith('en') ? 'WIND DOWN WINDOW' : 'DESCOMPRESIÓN Y DESCANSO',
        desc: lang.startsWith('en')
          ? 'Pre-sleep window. Block blue light, cool down body temperature, and prepare SATS.'
          : 'Fase de relajación. Bloquea luz azul, baja temperatura corporal y prepara SATS.',
        color: '#3B82F6'
      };
    }
  };

  return (
    <div
      className="card-gold animate-fadeIn"
      style={{
        padding: '16px 20px',
        marginBottom: '24px',
        background: isLight ? 'rgba(255, 255, 255, 0.75)' : 'rgba(5, 5, 7, 0.6)',
        border: isLight ? '1.5px solid rgba(164, 120, 42, 0.22)' : '1.5px solid rgba(212, 168, 83, 0.15)',
        position: 'relative'
      }}
    >
      <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Activity size={15} color="var(--gold-mid)" />
          <span className="label" style={{ color: 'var(--gold-mid)', fontSize: '0.62rem', letterSpacing: '0.12em' }}>
            {lang.startsWith('en') ? 'CIRCADIAN PERFORMANCE WINDOWS' : 'VENTANAS DE RENDIMIENTO CIRCADIANO'}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontSize: '0.55rem', color: 'var(--white-dim)' }}>{lang.startsWith('en') ? 'WAKE TIME:' : 'DESPERTAR:'}</span>
          <input
            type="time"
            value={wakeTime}
            onChange={e => handleWakeTimeChange(e.target.value)}
            style={{
              background: isLight ? '#FFFFFF' : 'var(--black-void)',
              border: isLight ? '1px solid rgba(164,120,42,0.2)' : '1px solid var(--black-border)',
              borderRadius: '6px',
              padding: '2px 6px',
              fontSize: '0.68rem',
              color: isLight ? '#8A6421' : 'var(--gold-light)',
              fontFamily: 'var(--font-mono)',
              outline: 'none',
              cursor: 'pointer'
            }}
          />
        </div>
      </div>

      {(() => {
        const status = getCircadianStatus();
        return (
          <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start', background: isLight ? 'rgba(164, 120, 42, 0.06)' : 'rgba(255,255,255,0.01)', border: isLight ? '1px solid rgba(164,120,42,0.15)' : '1px solid var(--black-border)', borderRadius: 'var(--radius-md)', padding: '12px 14px' }}>
            <span style={{ fontSize: '1.8rem', flexShrink: 0, marginTop: '2px' }}>{status.emoji}</span>
            <div style={{ flex: 1 }}>
              <h4 style={{ fontSize: '0.78rem', fontWeight: 900, color: status.color, margin: '0 0 4px 0', letterSpacing: '0.04em' }}>
                {status.title}
              </h4>
              <p style={{ fontSize: '0.72rem', color: 'var(--white-soft)', margin: 0, lineHeight: 1.4 }}>
                {status.desc}
              </p>
            </div>
          </div>
        );
      })()}

      {/* Timeline Visualizador */}
      <div style={{ marginTop: '14px', display: 'flex', gap: '4px', height: '6px', borderRadius: '3px', overflow: 'hidden', background: isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.05)' }}>
        <div style={{ flex: 2, background: '#D4A853', opacity: getCircadianStatus().id === 'activation' ? 1 : 0.25 }} title="Activación (2h)" />
        <div style={{ flex: 3, background: '#A855F7', opacity: getCircadianStatus().id === 'deepwork' ? 1 : 0.25 }} title="Deep Work (3h)" />
        <div style={{ flex: 3, background: '#6EE7B7', opacity: getCircadianStatus().id === 'secondary' ? 1 : 0.25 }} title="Foco Secundario (3h)" />
        <div style={{ flex: 2, background: '#94A3B8', opacity: getCircadianStatus().id === 'valley' ? 1 : 0.25 }} title="Valle Circadiano (2h)" />
        <div style={{ flex: 2, background: '#F59E0B', opacity: getCircadianStatus().id === 'physical' ? 1 : 0.25 }} title="Pico Físico (2h)" />
        <div style={{ flex: 4, background: '#3B82F6', opacity: getCircadianStatus().id === 'decompression' ? 1 : 0.25 }} title="Descompresión (4h)" />
      </div>
    </div>
  );
}
