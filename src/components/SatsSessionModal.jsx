// SatsSessionModal.jsx — Modal Inmersivo de SATS Nocturno (Fase Theta 4Hz)
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Eye, BookOpen, Volume2, VolumeX, Shield, Check } from 'lucide-react';
import { useRTGStore } from '../store/useRTGStore.js';
import { t } from '../data/translations.js';

export default function SatsSessionModal({ lang, isOpen, onClose }) {
  const theme = useRTGStore(state => state.theme);
  const isLight = theme === 'light';
  const txt = t(lang, 'subconsciente');
  const [step, setStep] = useState(1); // 1: Vision Board, 2: Breathing 4-6-8, 3: Journal Scene, 4: Sleep Seal
  
  // Zustand States
  const visionBoard = useRTGStore(state => state.visionBoard);
  const saveSatsScene = useRTGStore(state => state.saveSatsScene);
  const setShowSatsSession = useRTGStore(state => state.setShowSatsSession);
  
  // Audio state
  const [audioActive, setAudioActive] = useState(true);
  const audioCtxRef = useRef(null);
  const oscLeftRef = useRef(null);
  const oscRightRef = useRef(null);
  const gainNodeRef = useRef(null);

  // Timer states
  const [visionTime, setVisionTime] = useState(30);
  const [breathPhase, setBreathPhase] = useState('inhale'); // 'inhale', 'hold', 'exhale'
  const [breathSeconds, setBreathSeconds] = useState(4);
  const [breathCycles, setBreathCycles] = useState(0);
  const [sceneText, setSceneText] = useState('');
  const [sealSeconds, setSealSeconds] = useState(120);

  // Interval Refs
  const visionIntervalRef = useRef(null);
  const breathIntervalRef = useRef(null);
  const sealIntervalRef = useRef(null);

  // Web Audio Binaural beats helper (4Hz Theta differential)
  const startBinaural = (baseFreq, beatFreq) => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      stopBinaural();

      const oscLeft = ctx.createOscillator();
      const oscRight = ctx.createOscillator();
      const pannerLeft = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      const pannerRight = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      const gainNode = ctx.createGain();

      gainNode.gain.setValueAtTime(0.04, ctx.currentTime); // Soft volume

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
      oscLeft.frequency.value = baseFreq;
      oscRight.type = 'sine';
      oscRight.frequency.value = baseFreq + beatFreq;

      gainNode.connect(ctx.destination);
      oscLeft.start(0);
      oscRight.start(0);

      oscLeftRef.current = oscLeft;
      oscRightRef.current = oscRight;
      gainNodeRef.current = gainNode;
    } catch (e) {
      console.warn("Binaural Beats failed to start:", e);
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
    } catch (e) {
      console.warn("Binaural beats cleanup failed:", e);
    }
  };

  const toggleAudio = () => {
    if (audioActive) {
      stopBinaural();
      setAudioActive(false);
    } else {
      setAudioActive(true);
      if (step >= 2) {
        startBinaural(150, 4); // 4Hz Theta differential
      }
    }
  };

  // Step 1: Vision Board countdown
  useEffect(() => {
    if (step === 1 && isOpen) {
      visionIntervalRef.current = setInterval(() => {
        setVisionTime(prev => {
          if (prev <= 1) {
            clearInterval(visionIntervalRef.current);
            setStep(2);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(visionIntervalRef.current);
  }, [step, isOpen]);

  // Step 2: 4-6-8 breathing cycles and binaural beats trigger
  useEffect(() => {
    if (step === 2 && isOpen) {
      if (audioActive) {
        startBinaural(150, 4); // 4Hz Theta differential
      }

      setBreathPhase('inhale');
      setBreathSeconds(4);

      breathIntervalRef.current = setInterval(() => {
        setBreathSeconds(prev => {
          if (prev <= 1) {
            // Transition phases
            let nextPhase = 'inhale';
            let nextSecs = 4;
            
            setBreathPhase(current => {
              if (current === 'inhale') {
                nextPhase = 'hold';
                nextSecs = 6;
              } else if (current === 'hold') {
                nextPhase = 'exhale';
                nextSecs = 8;
              } else {
                nextPhase = 'inhale';
                nextSecs = 4;
                setBreathCycles(c => {
                  const updated = c + 1;
                  if (updated >= 10) {
                    clearInterval(breathIntervalRef.current);
                    setTimeout(() => setStep(3), 1000);
                  }
                  return updated;
                });
              }
              return nextPhase;
            });
            return nextSecs;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(breathIntervalRef.current);
  }, [step, isOpen, audioActive]);

  // Step 4: SATS sleep seal 120s slow black screen fade-out
  useEffect(() => {
    if (step === 4 && isOpen) {
      sealIntervalRef.current = setInterval(() => {
        setSealSeconds(prev => {
          if (prev <= 1) {
            clearInterval(sealIntervalRef.current);
            stopBinaural();
            setShowSatsSession(false);
            if (onClose) onClose();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(sealIntervalRef.current);
  }, [step, isOpen]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopBinaural();
      clearInterval(visionIntervalRef.current);
      clearInterval(breathIntervalRef.current);
      clearInterval(sealIntervalRef.current);
    };
  }, []);

  const handleSaveScene = (e) => {
    e.preventDefault();
    if (!sceneText.trim()) return;
    const todayStr = new Date().toISOString().split('T')[0];
    saveSatsScene(todayStr, sceneText);
    setStep(4);
  };

  const handleSkipVision = () => {
    clearInterval(visionIntervalRef.current);
    setStep(2);
  };

  const handleClose = () => {
    stopBinaural();
    setShowSatsSession(false);
    if (onClose) onClose();
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: isLight ? 'rgba(245, 239, 235, 0.98)' : '#040406',
      zIndex: 99999,
      color: isLight ? '#1F1F24' : '#fff',
      fontFamily: 'var(--font-sans)',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden'
    }}>
      {/* HEADER CONTROL BAR */}
      <div style={{
        padding: '16px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: isLight ? 'rgba(245, 239, 235, 0.95)' : 'rgba(4,4,6,0.8)',
        borderBottom: isLight ? '1px solid rgba(164, 120, 42, 0.15)' : '1px solid rgba(255,255,255,0.03)',
        zIndex: 100000
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '1rem' }}>🌌</span>
          <span style={{ fontSize: '0.62rem', fontWeight: 900, letterSpacing: '0.2em', color: 'var(--gold-mid)', textTransform: 'uppercase' }}>
            SATS {txt.sats_seal}
          </span>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {step >= 2 && (
            <button 
              onClick={toggleAudio}
              style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '8px',
                padding: '6px 12px',
                color: 'var(--white-soft)',
                fontSize: '0.58rem',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                cursor: 'pointer'
              }}
            >
              {audioActive ? <Volume2 size={12} color="var(--gold-mid)" /> : <VolumeX size={12} />}
              {audioActive ? txt.binaural_stop.toUpperCase() : txt.binaural_play.toUpperCase()}
            </button>
          )}

          {step < 4 && (
            <button 
              onClick={handleClose}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--white-dim)',
                cursor: 'pointer',
                padding: '4px'
              }}
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {/* SESSION BODY */}
      <div style={{ flex: 1, position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '24px' }}>
        
        {/* STEP 1: VISION BOARD */}
        {step === 1 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ width: '100%', maxWidth: '480px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}
          >
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', fontWeight: 300, color: '#fff', marginBottom: '8px' }}>
              {txt.sats_step_vision}
            </h2>
            <p style={{ fontSize: '0.72rem', color: 'var(--white-dim)', marginBottom: '24px', lineHeight: 1.4 }}>
              Visualiza tus objetivos ya manifestados. La vibración de logro imprimirá tu mente.
            </p>

            {visionBoard && visionBoard.length > 0 ? (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                width: '100%',
                marginBottom: '28px'
              }}>
                {visionBoard.slice(0, 4).map((item, i) => (
                  <div key={item.id || i} style={{ 
                    padding: '16px', 
                    borderRadius: 'var(--radius-sm)', 
                    border: '1px solid rgba(212,168,83,0.15)',
                    background: 'rgba(212,168,83,0.03)' 
                  }}>
                    <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--gold-light)', fontWeight: 600, fontStyle: 'italic' }}>
                      "{item.decreto}"
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{
                width: '100%',
                padding: '40px 20px',
                borderRadius: 'var(--radius-lg)',
                border: '1px dashed rgba(212,168,83,0.2)',
                background: 'rgba(212,168,83,0.02)',
                marginBottom: '28px'
              }}>
                <p style={{ fontSize: '0.78rem', color: 'var(--gold-mid)', lineHeight: 1.5 }}>
                  "Soberano: Plasma tu visión futura en el Tablero de Manifestación en Alquimia. Por ahora, visualiza tu meta con el ojo de tu mente consciente."
                </p>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.2rem', color: 'var(--gold-mid)', fontWeight: 700 }}>
                {visionTime}s
              </div>
              <button 
                onClick={handleSkipVision}
                className="btn-gold"
                style={{ padding: '8px 24px', fontSize: '0.68rem', fontWeight: 900 }}
              >
                {lang.startsWith('en') ? 'SKIP TO BREATH →' : 'SALTAR AL ALIENTO →'}
              </button>
            </div>
          </motion.div>
        )}

        {/* STEP 2: BREATHING 4-6-8 */}
        {step === 2 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}
          >
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', fontWeight: 300, color: '#fff', marginBottom: '8px' }}>
              {txt.sats_step_breathing}
            </h2>
            <p style={{ fontSize: '0.72rem', color: 'var(--white-dim)', marginBottom: '32px' }}>
              Baja las revoluciones cerebrales para sintonizar el estado Theta (4Hz).
            </p>

            {/* Glowing Orb */}
            <div style={{
              width: '160px',
              height: '160px',
              borderRadius: '50%',
              background: breathPhase === 'inhale' ? 'rgba(56,189,248,0.18)' : breathPhase === 'hold' ? 'rgba(129,140,248,0.18)' : 'rgba(212,168,83,0.12)',
              border: `3px solid ${breathPhase === 'inhale' ? '#38BDF8' : breathPhase === 'hold' ? '#818CF8' : 'var(--gold-mid)'}`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: breathPhase === 'inhale' ? '0 0 30px rgba(56,189,248,0.3)' : breathPhase === 'hold' ? '0 0 35px rgba(129,140,248,0.3)' : '0 0 25px rgba(212,168,83,0.2)',
              transform: `scale(${breathPhase === 'inhale' ? 1.3 : breathPhase === 'hold' ? 1.3 : 0.95})`,
              transition: 'all 1s ease-in-out',
              marginBottom: '32px'
            }}>
              <span style={{ fontSize: '1.4rem', fontWeight: 700, fontFamily: 'var(--font-mono)', color: '#fff' }}>
                {breathSeconds}s
              </span>
              <span style={{ fontSize: '0.45rem', letterSpacing: '0.15em', fontWeight: 900, color: 'var(--white-dim)', marginTop: '4px' }}>
                {breathPhase === 'inhale' ? txt.inhale : breathPhase === 'hold' ? txt.hold : txt.exhale}
              </span>
            </div>

            <div style={{ display: 'flex', gap: '6px', marginBottom: '12px', flexWrap: 'wrap', justifyContent: 'center', maxWidth: '240px' }}>
              {Array.from({ length: 10 }).map((_, i) => (
                <div 
                  key={i} 
                  style={{
                    width: '16px',
                    height: '6px',
                    borderRadius: '3px',
                    background: i < breathCycles ? 'var(--gold-mid)' : 'rgba(255,255,255,0.08)',
                    transition: 'background 0.3s'
                  }}
                />
              ))}
            </div>
            
            <span style={{ fontSize: '0.52rem', color: 'var(--white-dim)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              {txt.cycles_completed} {breathCycles} / 10
            </span>

            <p style={{ fontSize: '0.72rem', color: 'var(--white-soft)', fontStyle: 'italic', marginTop: '24px', minHeight: '22px', maxWidth: '280px', lineHeight: 1.4 }}>
              {breathPhase === 'hold' ? "Deja que el cuerpo se hunda. Tú eres el observador." : ""}
            </p>
          </motion.div>
        )}

        {/* STEP 3: JOURNAL META SCENE */}
        {step === 3 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ width: '100%', maxWidth: '440px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
          >
            <div style={{ textAlign: 'center', marginBottom: '18px' }}>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.3rem', fontWeight: 300, color: '#fff', marginBottom: '4px' }}>
                {txt.sats_journal}
              </h2>
              <p style={{ fontSize: '0.72rem', color: 'var(--white-dim)', lineHeight: 1.4 }}>
                {txt.sats_journal_desc}
              </p>
            </div>

            <form onSubmit={handleSaveScene} style={{ width: '100%' }}>
              <textarea
                value={sceneText}
                onChange={e => setSceneText(e.target.value)}
                className="input-luxury"
                rows={5}
                required
                placeholder={txt.sats_placeholder}
                style={{
                  padding: '12px',
                  lineHeight: 1.5,
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '20px',
                  background: 'rgba(255,255,255,0.01)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  color: '#fff',
                  resize: 'none'
                }}
              />

              <button
                type="submit"
                className="btn-gold animate-glowPulse"
                style={{ width: '100%', padding: '14px', fontSize: '0.75rem', fontWeight: 900 }}
              >
                ⚜️ {lang.startsWith('en') ? 'ENGRAVE IN SUBCONSCIOUS' : 'GRABAR EN MI SUBCONSCIENTE'}
              </button>
            </form>
          </motion.div>
        )}

        {/* STEP 4: SLEEP SEAL (BLACK FADE OUT OVER 2 MINS) */}
        {step === 4 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{
              position: 'absolute',
              inset: 0,
              background: '#000',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              padding: '24px',
              zIndex: 1000000
            }}
          >
            {/* Absolute black overlay that slowly animates to cover everything */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 120, ease: 'linear' }}
              style={{
                position: 'absolute',
                inset: 0,
                background: '#000000',
                pointerEvents: 'none',
                zIndex: 1000002
              }}
            />

            <div style={{ zIndex: 1000001, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <span style={{ fontSize: '3rem', animation: 'float 3s ease-in-out infinite' }}>🌙</span>
              
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', fontWeight: 300, color: 'var(--gold-light)', margin: '16px 0 8px' }}>
                {txt.sats_seal}
              </h2>
              
              <p style={{ fontSize: '0.78rem', color: 'var(--white-dim)', maxWidth: '320px', lineHeight: 1.5, marginBottom: '24px' }}>
                {lang.startsWith('en') ? 'The day is sealed. Theta brainwaves are active. Close your eyes and fall asleep in the feeling of the wish fulfilled.' : 'La jornada ha sido sellada. Las ondas Theta guían tu descanso. Cierra los ojos y duerme en la vibración de tu deseo cumplido.'}
              </p>

              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--gold-mid)', letterSpacing: '0.1em', marginBottom: '40px' }}>
                {Math.floor(sealSeconds / 60)}:{String(sealSeconds % 60).padStart(2, '0')}
              </div>

              {/* Emergent safety exit button */}
              <button 
                onClick={handleClose}
                style={{
                  background: 'none',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '8px',
                  padding: '8px 16px',
                  color: 'var(--white-dim)',
                  fontSize: '0.62rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                  zIndex: 1000005
                }}
              >
                {lang.startsWith('en') ? 'EXIT SILENTLY' : 'SALIR EN SILENCIO'}
              </button>
            </div>
          </motion.div>
        )}

      </div>
    </div>
  );
}
