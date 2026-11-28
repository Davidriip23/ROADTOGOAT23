// SubconscienteView.jsx — Vista Principal de la Capa Subconsciente
import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { Moon, Sun, Headphones, Award, Save, Check, Volume2, VolumeX } from 'lucide-react';
import { useRTGStore } from '../store/useRTGStore.js';
import { t } from '../data/translations.js';
import SleepCalculator from './SleepCalculator.jsx';
import BiphasicSleepPanel from './BiphasicSleepPanel.jsx';

export default function SubconscienteView({ lang, hideHeader = false }) {
  const txt = t(lang, 'subconsciente');
  const [showInfo, setShowInfo] = useState(false);
  
  // Zustand State
  const primingAffirmations = useRTGStore(state => state.primingAffirmations);
  const setPrimingAffirmations = useRTGStore(state => state.setPrimingAffirmations);
  const setShowSatsSession = useRTGStore(state => state.setShowSatsSession);
  const setShowPrimingSession = useRTGStore(state => state.setShowPrimingSession);
  const satsScenes = useRTGStore(state => state.satsScenes) || {};
  const satsManifested = useRTGStore(state => state.satsManifested) || {};
  const toggleSatsManifested = useRTGStore(state => state.toggleSatsManifested);

  // Affirmations input state
  const [aff1, setAff1] = useState(primingAffirmations[0] || '');
  const [aff2, setAff2] = useState(primingAffirmations[1] || '');
  const [aff3, setAff3] = useState(primingAffirmations[2] || '');
  const [affSaveSuccess, setAffSaveSuccess] = useState(false);

  // Native Binaural Beats Player State
  const [activeBeat, setActiveBeat] = useState(null); // null, 'theta', 'alpha', 'gamma'
  const audioCtxRef = useRef(null);
  const oscLeftRef = useRef(null);
  const oscRightRef = useRef(null);
  const gainNodeRef = useRef(null);

  const handleSaveAffirmations = (e) => {
    e.preventDefault();
    setPrimingAffirmations([aff1.trim(), aff2.trim(), aff3.trim()]);
    setAffSaveSuccess(true);
    setTimeout(() => setAffSaveSuccess(false), 3000);
  };

  // Web Audio Beats Generator
  const playBinaural = (type, beatFreq) => {
    try {
      if (activeBeat === type) {
        stopBinaural();
        return;
      }
      
      stopBinaural();
      setActiveBeat(type);

      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const oscLeft = ctx.createOscillator();
      const oscRight = ctx.createOscillator();
      const pannerLeft = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      const pannerRight = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      const gainNode = ctx.createGain();

      gainNode.gain.setValueAtTime(0.05, ctx.currentTime); // Soft volume

      if (pannerLeft && pannerRight) {
        pannerLeft.pan.value = -1;
        pannerRight.pan.value = 1;
        oscLeft.connect(pannerLeft);
        pannerLeft.connect(gainNode);
        oscRight.connect(pannerRight);
        pannerRight.connect(gainNode);
      } else {
        oscLeft.connect(gainNode);
        oscRight.connect(gainNode);
      }

      oscLeft.type = 'sine';
      oscLeft.frequency.value = 150; // base frequency 150Hz (very calming)
      
      oscRight.type = 'sine';
      oscRight.frequency.value = 150 + beatFreq;

      gainNode.connect(ctx.destination);
      oscLeft.start(0);
      oscRight.start(0);

      oscLeftRef.current = oscLeft;
      oscRightRef.current = oscRight;
      gainNodeRef.current = gainNode;
    } catch (e) {
      console.warn("Binaural beats audio generation failed:", e);
    }
  };

  const stopBinaural = () => {
    try {
      if (oscLeftRef.current) {
        oscLeftRef.current.stop();
        oscLeftRef.current.disconnect();
        oscLeftRef.current = null;
      }
      if (oscRightRef.current) {
        oscRightRef.current.stop();
        oscRightRef.current.disconnect();
        oscRightRef.current = null;
      }
      if (gainNodeRef.current) {
        gainNodeRef.current.disconnect();
        gainNodeRef.current = null;
      }
      setActiveBeat(null);
    } catch (e) {
      console.warn("Binaural stop error:", e);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => stopBinaural();
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', paddingBottom: '30px' }}>
      
      {!hideHeader && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '18px', gap: '4px' }}>
          <h3 
            className="display-lg" 
            onClick={() => setShowInfo(true)}
            style={{ color: 'var(--gold-light)', textAlign: 'center', margin: 0, fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
            title={lang.startsWith('en') ? 'Click for info' : 'Clic para info'}
          >
            {txt.title}
          </h3>
          <p style={{ fontSize: '0.55rem', color: 'var(--white-dim)', textAlign: 'center', margin: 0, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            {txt.subtitle}
          </p>
        </div>
      )}

      {showInfo && createPortal(
        <div 
          onClick={(e) => e.target === e.currentTarget && setShowInfo(false)}
          style={{
            position: 'fixed', inset: 0, zIndex: 9999,
            background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '20px', animation: 'fadeIn 0.25s', boxSizing: 'border-box'
          }}
        >
          <div style={{
            background: 'var(--black-card)', border: '1px solid var(--gold-mid)',
            borderRadius: 'var(--radius-lg)', padding: '24px', maxWidth: '360px', width: '100%',
            maxHeight: '85vh', overflowY: 'auto', boxSizing: 'border-box',
            textAlign: 'center', boxShadow: '0 10px 40px rgba(212,168,83,0.2)',
            display: 'flex', flexDirection: 'column', gap: '12px'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '4px' }}>🌙</div>
            <h4 style={{ margin: 0, color: 'var(--gold-light)', fontSize: '1.1rem', fontWeight: 800 }}>
              {lang.startsWith('en') ? 'Subconscious' : 'Subconsciente'}
            </h4>
            <p style={{ fontSize: '0.72rem', color: 'var(--white-dim)', fontStyle: 'italic', margin: 0 }}>
              {lang.startsWith('en') 
                ? 'Reprogram your mind, alter somatic states, and visualize goals.' 
                : 'Reprograma tu mente subconsciente, altera tus estados somáticos y visualiza tu imperio.'}
            </p>
            <div style={{ textAlign: 'left', fontSize: '0.75rem', color: 'var(--white-soft)', lineHeight: 1.5, margin: '8px 0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <p style={{ margin: 0 }}>⚡ <strong>{lang.startsWith('en') ? 'Nightly SATS:' : 'SATS Nocturno:'}</strong> {lang.startsWith('en') ? 'Immersive visualization in Theta state (4Hz) before sleeping to sculpt beliefs.' : 'Visualización inmersiva en estado Theta (4Hz) antes de dormir. La última impresión esculpe tus creencias.'}</p>
              <p style={{ margin: 0 }}>⚡ <strong>{lang.startsWith('en') ? 'Morning Priming:' : 'Priming Matutino:'}</strong> {lang.startsWith('en') ? 'Neuro-somatic activation upon waking using Wim Hof breathwork and Alpha waves.' : 'Activación neuro-somática al despertar con respiración Wim Hof y ondas Alfa (10Hz).'}</p>
              <p style={{ margin: 0 }}>⚡ <strong>{lang.startsWith('en') ? 'Affirmations:' : 'Afirmaciones:'}</strong> {lang.startsWith('en') ? 'Declare 3 emotional, present-tense identity statements.' : 'Declara 3 afirmaciones de identidad en presente con alta carga emocional.'}</p>
            </div>
            <button 
              onClick={() => setShowInfo(false)} 
              className="btn-gold card-glow"
              style={{
                width: '100%', padding: '12px', borderRadius: 'var(--radius-md)',
                background: 'var(--gold-gradient)', border: 'none', color: '#000',
                fontWeight: 900, fontSize: '0.72rem', letterSpacing: '0.1em', cursor: 'pointer'
              }}
            >
              {lang.startsWith('en') ? 'UNDERSTOOD' : 'ENTENDIDO'}
            </button>
          </div>
        </div>,
        document.body
      )}


      {/* RITUAL SESION TRIGGERS */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        
        {/* PRIMING MATUTINO CARD */}
        <div style={{
          background: 'var(--black-card)',
          border: '1px solid var(--black-border)',
          borderRadius: 'var(--radius-lg)',
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          minHeight: '180px'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
              <Sun size={16} color="var(--gold-mid)" />
              <h4 style={{ fontSize: '0.72rem', fontWeight: 900, color: 'var(--gold-light)', margin: 0, textTransform: 'uppercase' }}>
                {lang.startsWith('en') ? 'MORNING PRIMING' : 'PRIMING MATUTINO'}
              </h4>
            </div>
            <p style={{ fontSize: '0.58rem', color: 'var(--white-dim)', lineHeight: 1.4, margin: 0 }}>
              {txt.priming_desc}
            </p>
          </div>

          <button 
            onClick={() => setShowPrimingSession(true)}
            className="btn-gold card-glow"
            style={{ width: '100%', padding: '10px', fontSize: '0.68rem', fontWeight: 900, marginTop: '16px' }}
          >
            ⚜️ {txt.priming_btn}
          </button>
        </div>

        {/* SATS NOCTURNO CARD */}
        <div style={{
          background: 'var(--black-card)',
          border: '1px solid var(--black-border)',
          borderRadius: 'var(--radius-lg)',
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          minHeight: '180px'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
              <Moon size={16} color="var(--gold-mid)" />
              <h4 style={{ fontSize: '0.72rem', fontWeight: 900, color: 'var(--gold-light)', margin: 0, textTransform: 'uppercase' }}>
                {lang.startsWith('en') ? 'NIGHTLY SATS' : 'SATS NOCTURNO'}
              </h4>
            </div>
            <p style={{ fontSize: '0.58rem', color: 'var(--white-dim)', lineHeight: 1.4, margin: 0 }}>
              {txt.sats_desc}
            </p>
          </div>

          <button 
            onClick={() => setShowSatsSession(true)}
            className="btn-gold card-glow"
            style={{ width: '100%', padding: '10px', fontSize: '0.68rem', fontWeight: 900, marginTop: '16px' }}
          >
            🔮 {txt.sats_btn}
          </button>
        </div>

      </div>


      {/* CIRCADIAN SLEEP CALCULATOR + PROTOCOLO SUEÑO BIFÁSICO */}
      <SleepCalculator lang={lang} />
      <BiphasicSleepPanel lang={lang} />

      {/* BINAURAL BEATS PLAYER */}
      <div style={{
        background: 'var(--black-card)',
        border: '1px solid var(--black-border)',
        borderRadius: 'var(--radius-lg)',
        padding: '20px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <Headphones size={18} color="var(--gold-mid)" />
          <h3 style={{ fontSize: '0.88rem', fontWeight: 900, color: 'var(--gold-light)', letterSpacing: '0.05em', margin: 0, textTransform: 'uppercase' }}>
            {txt.binaural_title}
          </h3>
        </div>
        <p style={{ fontSize: '0.68rem', color: 'var(--white-dim)', lineHeight: 1.4, margin: '0 0 20px' }}>
          {txt.binaural_desc}
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          
          {/* Alfa 10Hz */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '12px 14px',
            borderRadius: 'var(--radius-md)',
            background: 'rgba(255,255,255,0.01)',
            border: '1px solid rgba(255,255,255,0.04)'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#fff' }}>
                {lang.startsWith('en') ? 'Alpha Waves (10Hz)' : 'Ondas Alfa (10Hz)'}
              </span>
              <span style={{ fontSize: '0.52rem', color: 'var(--white-dim)' }}>
                {lang.startsWith('en') ? 'State of presence, learning & focus' : 'Estado de presencia, aprendizaje y enfoque'}
              </span>
            </div>
            
            <button
              onClick={() => playBinaural('alpha', 10)}
              className={activeBeat === 'alpha' ? 'btn-gold animate-glowPulse' : 'btn-gold'}
              style={{
                padding: '6px 14px',
                fontSize: '0.62rem',
                fontWeight: 900,
                background: activeBeat === 'alpha' ? 'var(--gold-light)' : 'none',
                border: '1px solid var(--gold-mid)',
                color: activeBeat === 'alpha' ? '#000' : 'var(--gold-light)'
              }}
            >
              {activeBeat === 'alpha' ? txt.binaural_stop.toUpperCase() : txt.binaural_play.toUpperCase()}
            </button>
          </div>

          {/* Theta 4Hz */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '12px 14px',
            borderRadius: '12px',
            background: 'rgba(255,255,255,0.01)',
            border: '1px solid rgba(255,255,255,0.04)'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#fff' }}>
                {lang.startsWith('en') ? 'Theta Waves (4Hz)' : 'Ondas Theta (4Hz)'}
              </span>
              <span style={{ fontSize: '0.52rem', color: 'var(--white-dim)' }}>
                {lang.startsWith('en') ? 'Subconscious programming & SATS state' : 'Programación subconsciente y estado SATS'}
              </span>
            </div>

            <button
              onClick={() => playBinaural('theta', 4)}
              className={activeBeat === 'theta' ? 'btn-gold animate-glowPulse' : 'btn-gold'}
              style={{
                padding: '6px 14px',
                fontSize: '0.62rem',
                fontWeight: 900,
                background: activeBeat === 'theta' ? 'var(--gold-light)' : 'none',
                border: '1px solid var(--gold-mid)',
                color: activeBeat === 'theta' ? '#000' : 'var(--gold-light)'
              }}
            >
              {activeBeat === 'theta' ? txt.binaural_stop.toUpperCase() : txt.binaural_play.toUpperCase()}
            </button>
          </div>

          {/* Gamma 40Hz */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '12px 14px',
            borderRadius: '12px',
            background: 'rgba(255,255,255,0.01)',
            border: '1px solid rgba(255,255,255,0.04)'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#fff' }}>
                {lang.startsWith('en') ? 'Gamma Waves (40Hz)' : 'Ondas Gamma (40Hz)'}
              </span>
              <span style={{ fontSize: '0.52rem', color: 'var(--white-dim)' }}>
                {lang.startsWith('en') ? 'Extreme concentration & Deep Work flow' : 'Concentración extrema y flujo de Deep Work'}
              </span>
            </div>

            <button
              onClick={() => playBinaural('gamma', 40)}
              className={activeBeat === 'gamma' ? 'btn-gold animate-glowPulse' : 'btn-gold'}
              style={{
                padding: '6px 14px',
                fontSize: '0.62rem',
                fontWeight: 900,
                background: activeBeat === 'gamma' ? 'var(--gold-light)' : 'none',
                border: '1px solid var(--gold-mid)',
                color: activeBeat === 'gamma' ? '#000' : 'var(--gold-light)'
              }}
            >
              {activeBeat === 'gamma' ? txt.binaural_stop.toUpperCase() : txt.binaural_play.toUpperCase()}
            </button>
          </div>

        </div>
      </div>

      {/* IDENTITY AFFIRMATIONS SETTING */}
      <div style={{
        background: 'var(--black-card)',
        border: '1px solid var(--black-border)',
        borderRadius: 'var(--radius-lg)',
        padding: '20px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <Award size={18} color="var(--gold-mid)" />
          <h3 style={{ fontSize: '0.88rem', fontWeight: 900, color: 'var(--gold-light)', letterSpacing: '0.05em', margin: 0, textTransform: 'uppercase' }}>
            {txt.priming_affirmations_title}
          </h3>
        </div>
        
        <p style={{ fontSize: '0.68rem', color: 'var(--white-dim)', lineHeight: 1.4, margin: '0 0 20px' }}>
          {txt.priming_affirmations_desc}
        </p>

        <form onSubmit={handleSaveAffirmations} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.5rem', fontWeight: 800, color: 'var(--white-dim)', letterSpacing: '0.1em', marginBottom: '4px', textTransform: 'uppercase' }}>
              {txt.priming_affirmation_1}
            </label>
            <input 
              type="text" 
              value={aff1}
              onChange={e => setAff1(e.target.value)}
              required
              className="input-luxury"
              style={{ height: '34px', background: 'var(--black-void)' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.5rem', fontWeight: 800, color: 'var(--white-dim)', letterSpacing: '0.1em', marginBottom: '4px', textTransform: 'uppercase' }}>
              {txt.priming_affirmation_2}
            </label>
            <input 
              type="text" 
              value={aff2}
              onChange={e => setAff2(e.target.value)}
              required
              className="input-luxury"
              style={{ height: '34px', background: 'var(--black-void)' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.5rem', fontWeight: 800, color: 'var(--white-dim)', letterSpacing: '0.1em', marginBottom: '4px', textTransform: 'uppercase' }}>
              {txt.priming_affirmation_3}
            </label>
            <input 
              type="text" 
              value={aff3}
              onChange={e => setAff3(e.target.value)}
              required
              className="input-luxury"
              style={{ height: '34px', background: 'var(--black-void)' }}
            />
          </div>

          <button
            type="submit"
            className="btn-gold"
            style={{
              padding: '12px',
              fontSize: '0.7rem',
              fontWeight: 900,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              marginTop: '8px'
            }}
          >
            {affSaveSuccess ? <Check size={14} /> : <Save size={14} />}
            {affSaveSuccess ? txt.priming_save_success : txt.priming_save_btn}
          </button>
        </form>
      </div>

      {/* ARCHIVO DE ESCENAS SATS */}
      <div style={{
        background: 'var(--black-card)',
        border: '1px solid var(--black-border)',
        borderRadius: 'var(--radius-lg)',
        padding: '20px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <Moon size={18} color="var(--gold-mid)" />
          <h3 style={{ fontSize: '0.88rem', fontWeight: 900, color: 'var(--gold-light)', letterSpacing: '0.05em', margin: 0, textTransform: 'uppercase' }}>
            {lang.startsWith('en') ? 'SATS Scenes Archive 🌌' : 'Archivo de Escenas SATS 🌌'}
          </h3>
        </div>
        <p style={{ fontSize: '0.68rem', color: 'var(--white-dim)', lineHeight: 1.4, margin: '0 0 20px' }}>
          {lang.startsWith('en') ? 'Review your night SATS scenes and mark the ones that have manifested in your physical reality.' : 'Revisa tus escenas nocturnas grabadas y marca aquellas que ya se han materializado en tu realidad física.'}
        </p>

        {Object.keys(satsScenes).length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '280px', overflowY: 'auto', paddingRight: '4px' }}>
            {Object.keys(satsScenes).sort().reverse().map(dateStr => {
              const text = satsScenes[dateStr];
              const isManifested = !!satsManifested[dateStr];
              return (
                <div 
                  key={dateStr}
                  style={{
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-md)',
                    background: isManifested ? 'rgba(212,168,83,0.04)' : 'rgba(255,255,255,0.01)',
                    border: `1px solid ${isManifested ? 'var(--gold-mid)' : 'rgba(255,255,255,0.04)'}`,
                    display: 'flex',
                    gap: '14px',
                    alignItems: 'flex-start'
                  }}
                >
                  <button
                    type="button"
                    onClick={() => toggleSatsManifested(dateStr)}
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      background: isManifested ? 'rgba(212,168,83,0.15)' : 'rgba(255,255,255,0.03)',
                      border: `1.5px solid ${isManifested ? 'var(--gold-mid)' : 'rgba(255,255,255,0.08)'}`,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      marginTop: '2px'
                    }}
                  >
                    {isManifested && <Check size={14} color="var(--gold-mid)" />}
                  </button>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <span style={{ fontSize: '0.62rem', fontWeight: 800, color: 'var(--gold-light)', fontFamily: 'var(--font-mono)' }}>
                        {dateStr}
                      </span>
                      {isManifested && (
                        <span style={{ fontSize: '0.48rem', fontWeight: 900, color: 'var(--gold-mid)', background: 'rgba(212,168,83,0.1)', padding: '2px 8px', borderRadius: '99px', letterSpacing: '0.05em' }}>
                          ✨ {lang.startsWith('en') ? 'MANIFESTED' : 'MATERIALIZADO'}
                        </span>
                      )}
                    </div>
                    <p style={{ fontSize: '0.75rem', color: isManifested ? 'var(--white-soft)' : 'var(--white-soft)', fontStyle: 'italic', margin: 0, lineHeight: 1.45 }}>
                      "{text}"
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{
            padding: '24px',
            border: '1px dashed rgba(255,255,255,0.05)',
            borderRadius: 'var(--radius-md)',
            textAlign: 'center',
            color: 'var(--white-dim)',
            fontSize: '0.68rem'
          }}>
            {lang.startsWith('en') ? 'No nightly SATS scenes recorded yet. Seal your first check-in to start.' : 'Aún no tienes escenas SATS nocturnas grabadas. Cierra tu primer día para iniciar.'}
          </div>
        )}
      </div>

    </div>
  );
}
