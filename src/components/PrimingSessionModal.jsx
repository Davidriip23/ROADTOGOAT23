// PrimingSessionModal.jsx — Modal Inmersivo de Priming Matutino (Fase Alfa 10Hz)
import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { X, Volume2, VolumeX, Flame, Award, Eye } from 'lucide-react';
import { useRTGStore } from '../store/useRTGStore.js';
import { t } from '../data/translations.js';

export default function PrimingSessionModal({ lang, isOpen, onClose }) {
  const theme = useRTGStore(state => state.theme);
  const isLight = theme === 'light';
  const txt = t(lang, 'subconsciente');
  const [step, setStep] = useState(1); // 1: Wim Hof Breathing, 2: Wim Hof Apnea/Hold, 3: Affirmations, 4: Day Visualization
  
  // Zustand States
  const primingAffirmations = useRTGStore(state => state.primingAffirmations);
  const setShowPrimingSession = useRTGStore(state => state.setShowPrimingSession);
  
  // Audio state
  const [audioActive, setAudioActive] = useState(true);
  const audioCtxRef = useRef(null);
  const oscLeftRef = useRef(null);
  const oscRightRef = useRef(null);
  const gainNodeRef = useRef(null);

  // Wim Hof states
  const [breathCycle, setBreathCycle] = useState(30);
  const [breathPhase, setBreathPhase] = useState('inhale'); // 'inhale', 'exhale'
  const [breathSecs, setBreathSecs] = useState(1.2); // Alternating
  const [holdTime, setHoldTime] = useState(0);

  // Affirmations states
  const [currentAffirmationIndex, setCurrentAffirmationIndex] = useState(0);

  // Day visualization states
  const [visSeconds, setVisSeconds] = useState(60);

  // Refs
  const breathIntervalRef = useRef(null);
  const holdIntervalRef = useRef(null);
  const visIntervalRef = useRef(null);

  // Web Audio Binaural beats (10Hz Alpha differential)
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
      startBinaural(150, 10); // 10Hz Alpha differential
    }
  };

  // Step 1: Wim Hof Breathing (30 cycles)
  useEffect(() => {
    if (step === 1 && isOpen) {
      if (audioActive) {
        startBinaural(150, 10); // 10Hz Alpha differential
      }
      
      let accum = 1.2;
      breathIntervalRef.current = setInterval(() => {
        accum -= 0.1;
        if (accum <= 0) {
          // Switch phase
          setBreathPhase(prev => {
            const next = prev === 'inhale' ? 'exhale' : 'inhale';
            if (next === 'inhale') {
              setBreathCycle(c => {
                if (c <= 1) {
                  clearInterval(breathIntervalRef.current);
                  setStep(2); // Go to Hold/Apnea
                  return 0;
                }
                return c - 1;
              });
            }
            accum = next === 'inhale' ? 1.2 : 1.3;
            setBreathSecs(accum);
            return next;
          });
        } else {
          setBreathSecs(Number(accum.toFixed(1)));
        }
      }, 100);
    }
    return () => clearInterval(breathIntervalRef.current);
  }, [step, isOpen, audioActive]);

  // Step 2: Wim Hof Apnea Hold (Count up time)
  useEffect(() => {
    if (step === 2 && isOpen) {
      // Keep playing Alfa beat to calm down
      holdIntervalRef.current = setInterval(() => {
        setHoldTime(h => h + 1);
      }, 1000);
    }
    return () => clearInterval(holdIntervalRef.current);
  }, [step, isOpen]);

  // Step 4: Day Visualization (60s countdown)
  useEffect(() => {
    if (step === 4 && isOpen) {
      visIntervalRef.current = setInterval(() => {
        setVisSeconds(prev => {
          if (prev <= 1) {
            clearInterval(visIntervalRef.current);
            handleFinish();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(visIntervalRef.current);
  }, [step, isOpen]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopBinaural();
      clearInterval(breathIntervalRef.current);
      clearInterval(holdIntervalRef.current);
      clearInterval(visIntervalRef.current);
    };
  }, []);

  const handleFinish = () => {
    stopBinaural();
    setShowPrimingSession(false);
    if (onClose) onClose();
  };

  const nextAffirmation = () => {
    if (currentAffirmationIndex < primingAffirmations.length - 1) {
      setCurrentAffirmationIndex(currentAffirmationIndex + 1);
    } else {
      setStep(4);
    }
  };

  const handleClose = () => {
    stopBinaural();
    setShowPrimingSession(false);
    if (onClose) onClose();
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: isLight ? 'rgba(245, 239, 235, 0.98)' : '#060504',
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
        background: isLight ? 'rgba(245, 239, 235, 0.95)' : 'rgba(6,5,4,0.8)',
        borderBottom: isLight ? '1px solid rgba(164, 120, 42, 0.15)' : '1px solid rgba(255,255,255,0.03)',
        zIndex: 100000
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '1rem' }}>🌅</span>
          <span style={{ fontSize: '0.62rem', fontWeight: 900, letterSpacing: '0.2em', color: 'var(--gold-mid)', textTransform: 'uppercase' }}>
            PRIMING {txt.priming_title.toUpperCase()}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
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
        </div>
      </div>

      {/* SESSION BODY */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '24px' }}>
        
        {/* STEP 1: WIM HOF BREATHING (30 CYCLES) */}
        {step === 1 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}
          >
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', fontWeight: 300, color: isLight ? '#1F1F24' : '#fff', marginBottom: '8px' }}>
              {txt.priming_step_breathing}
            </h2>
            <p style={{ fontSize: '0.72rem', color: 'var(--white-dim)', marginBottom: '32px', maxWidth: '320px', lineHeight: 1.4 }}>
              Hiperoxigena tu cuerpo y despierta tu energía somática con 30 respiraciones profundas.
            </p>

            {/* Wim Hof Breathing Orb */}
            <div style={{
              width: '160px',
              height: '160px',
              borderRadius: '50%',
              background: breathPhase === 'inhale' ? 'rgba(212,168,83,0.1)' : 'rgba(255,255,255,0.02)',
              border: `3px solid ${breathPhase === 'inhale' ? 'var(--gold-mid)' : 'rgba(255,255,255,0.08)'}`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: breathPhase === 'inhale' ? '0 0 30px rgba(212,168,83,0.2)' : 'none',
              transform: `scale(${breathPhase === 'inhale' ? 1.35 : 0.95})`,
              transition: 'all 1.1s ease-in-out',
              marginBottom: '32px'
            }}>
              <span style={{ fontSize: '0.9rem', fontWeight: 900, color: isLight ? '#1F1F24' : '#fff', letterSpacing: '0.05em' }}>
                {breathPhase === 'inhale' ? txt.breath_in : txt.breath_out}
              </span>
            </div>

            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.4rem', color: 'var(--gold-mid)', fontWeight: 700, marginBottom: '6px' }}>
              {breathCycle}
            </div>
            
            <span style={{ fontSize: '0.52rem', color: 'var(--white-dim)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              {txt.cycles_left.replace('{count}', breathCycle)}
            </span>

            <button 
              onClick={() => setStep(2)}
              style={{
                marginTop: '30px',
                background: 'none',
                border: '1px solid rgba(255,255,255,0.1)',
                padding: '6px 14px',
                borderRadius: '8px',
                color: 'var(--white-dim)',
                fontSize: '0.6rem',
                cursor: 'pointer'
              }}
            >
              {lang.startsWith('en') ? 'SKIP BREATHING' : 'SALTAR RESPIRACIÓN'}
            </button>
          </motion.div>
        )}

        {/* STEP 2: WIM HOF HOLD (APNEA) */}
        {step === 2 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}
          >
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', fontWeight: 300, color: isLight ? '#1F1F24' : '#fff', marginBottom: '8px' }}>
              {txt.wim_hof_hold}
            </h2>
            <p style={{ fontSize: '0.72rem', color: 'var(--white-dim)', marginBottom: '32px', maxWidth: '320px', lineHeight: 1.4 }}>
              Exhala y mantén los pulmones vacíos en profunda serenidad. Siente los latidos de tu corazón.
            </p>

            <div style={{
              width: '160px',
              height: '160px',
              borderRadius: '50%',
              background: 'rgba(212,168,83,0.03)',
              border: '2px solid rgba(212,168,83,0.2)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '32px'
            }}>
              <span style={{ fontSize: '1.5rem', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--gold-mid)' }}>
                {holdTime}s
              </span>
              <span style={{ fontSize: '0.45rem', letterSpacing: '0.05em', color: 'var(--white-dim)', marginTop: '4px', textTransform: 'uppercase' }}>
                {lang.startsWith('en') ? 'RETENTION TIME' : 'TIEMPO RETENIDO'}
              </span>
            </div>

            <button 
              onClick={() => setStep(3)}
              className="btn-gold animate-glowPulse"
              style={{ padding: '12px 30px', fontSize: '0.75rem', fontWeight: 900 }}
            >
              ⚜️ {txt.wim_hof_hold_done.toUpperCase()}
            </button>
          </motion.div>
        )}

        {/* STEP 3: IDENTITY DECLARATIONS */}
        {step === 3 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ width: '100%', maxWidth: '440px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}
          >
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', fontWeight: 300, color: isLight ? '#1F1F24' : '#fff', marginBottom: '8px' }}>
              {txt.priming_step_affirmations}
            </h2>
            <p style={{ fontSize: '0.72rem', color: 'var(--white-dim)', marginBottom: '40px' }}>
              Declara tu identidad con intención soberana y fuerza interna.
            </p>

            <AnimatePresence mode="wait">
              <motion.div 
                key={currentAffirmationIndex}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                style={{
                  minHeight: '100px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: isLight ? 'rgba(212,168,83,0.06)' : 'rgba(212,168,83,0.02)',
                  border: isLight ? '1px solid rgba(164, 120, 42, 0.2)' : '1px solid rgba(212,168,83,0.1)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '24px',
                  width: '100%',
                  marginBottom: '40px'
                }}
              >
                <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', fontStyle: 'italic', color: isLight ? '#1F1F24' : '#fff', lineHeight: 1.5, margin: 0 }}>
                  "{primingAffirmations[currentAffirmationIndex]}"
                </p>
              </motion.div>
            </AnimatePresence>

            <button 
              onClick={nextAffirmation}
              className="btn-gold card-glow"
              style={{ padding: '14px 40px', fontSize: '0.75rem', fontWeight: 900 }}
            >
              ⚔️ {lang.startsWith('en') ? 'I DECLARE THIS' : 'DECLARO ESTO'} ({(currentAffirmationIndex + 1)} / {primingAffirmations.length})
            </button>
          </motion.div>
        )}

        {/* STEP 4: DAY VISUALIZATION */}
        {step === 4 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ width: '100%', maxWidth: '440px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}
          >
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', fontWeight: 300, color: isLight ? '#1F1F24' : '#fff', marginBottom: '8px' }}>
              {txt.priming_step_vision}
            </h2>
            
            <p style={{ fontSize: '0.78rem', color: 'var(--white-soft)', lineHeight: 1.6, marginBottom: '24px', maxWidth: '360px' }}>
              {lang.startsWith('en') ? 'Visualize your tasks today, your deep focus blocks, and handling challenges with elegance and control. You conquer today.' : 'Visualiza tu día: tus prioridades operativas, tus bloques de concentración total y cómo superas cualquier obstáculo con calma y soberanía.'}
            </p>

            <div style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '2rem',
              color: 'var(--gold-mid)',
              fontWeight: 700,
              marginBottom: '32px',
              textShadow: '0 0 15px rgba(212,168,83,0.1)'
            }}>
              {visSeconds}s
            </div>

            <button 
              onClick={handleFinish}
              className="btn-gold animate-glowPulse"
              style={{ padding: '14px 40px', fontSize: '0.75rem', fontWeight: 900 }}
            >
              ⚜️ {lang.startsWith('en') ? 'ENTER THE JORNADA' : 'INICIAR LA JORNADA'}
            </button>
          </motion.div>
        )}

      </div>
    </div>
  );
}
