import React, { useState, useEffect, useRef } from 'react';
import { useRTGStore } from '../store/useRTGStore.js';

const CHAKRAS_DATA = [
  {
    step: 1,
    name: 'Muladhara',
    translation: 'Chakra Raíz',
    location: 'Base de la columna vertebral',
    color: '#EF4444',
    blockage: 'MIEDO',
    frequency: 396,
    teaching: 'Este chakra se bloquea por el MIEDO. ¿Qué es lo que más temes? Déjalo entrar en tu mente por un momento... Tus miedos no son reales. Son la proyección de un dolor que aún no ha ocurrido. El miedo es una ilusión que tu mente fabrica para mantenerte inmóvil. Pero tú no estás aquí para quedarte inmóvil — estás aquí para conquistar.',
    affirmation: 'Yo soy tierra firme. Mis raíces son profundas e inquebrantables.',
    image: '/chakras/1.webp'
  },
  {
    step: 2,
    name: 'Svadhisthana',
    translation: 'Chakra Sacro',
    location: 'Debajo del ombligo',
    color: '#F97316',
    blockage: 'CULPA',
    frequency: 417,
    teaching: 'Este chakra se bloquea por la CULPA. ¿Qué te culpas a ti mismo? ¿Qué decisiones del pasado te persiguen? Acepta la realidad de que esas cosas sucedieron, pero no te defines por ellas. No permitas que la culpa te envenene la energía creativa que necesitas para construir tu imperio.',
    affirmation: 'Me perdono completamente. Mi energía creativa fluye sin restricción.',
    image: '/chakras/2.webp'
  },
  {
    step: 3,
    name: 'Manipura',
    translation: 'Plexo Solar',
    location: 'En el estómago',
    color: '#EAB308',
    blockage: 'VERGÜENZA',
    frequency: 528,
    teaching: 'Este chakra se bloquea por la VERGÜENZA. ¿Qué te avergüenza de ti mismo? Todos cometemos errores. Pero no debes dejar que esas acciones definan quién eres. En vez de vergüenza, acepta cada parte de ti mismo — incluso las sombras. De las cenizas surge el fuego más poderoso.',
    affirmation: 'Acepto mi totalidad. Mi poder personal arde con fuerza imparable.',
    image: '/chakras/3.webp'
  },
  {
    step: 4,
    name: 'Anahata',
    translation: 'Chakra del Corazón',
    location: 'Centro del pecho',
    color: '#22C55E',
    blockage: 'DOLOR / DUELO',
    frequency: 639,
    teaching: 'Este chakra se bloquea por el DOLOR. El duelo es la sombra del amor. Donde hubo pérdida, hubo conexión. No intentes borrar el dolor — deja que fluya a través de ti. El amor que recibiste no desapareció; se transformó en la fuerza que te sostiene hoy. Ese amor sigue presente.',
    affirmation: 'El amor que di y recibí me fortalece. Mi corazón está abierto y es invencible.',
    image: '/chakras/4.webp'
  },
  {
    step: 5,
    name: 'Vishuddha',
    translation: 'Chakra de la Garganta',
    location: 'En la garganta',
    color: '#3B82F6',
    blockage: 'MENTIRAS / NEGACIÓN',
    frequency: 741,
    teaching: 'Este chakra se bloquea por las MENTIRAS — especialmente las que nos decimos a nosotros mismos. Las excusas que te inventas, las verdades que evitas, las promesas que rompes contigo mismo. Hoy decides vivir en radical honestidad. Tu palabra es tu imperio.',
    affirmation: 'Mi verdad es mi poder. Hablo, actúo y vivo con integridad absoluta.',
    image: '/chakras/5.webp'
  },
  {
    step: 6,
    name: 'Ajna',
    translation: 'Tercer Ojo',
    location: 'Centro de la frente',
    color: '#8B5CF6',
    blockage: 'ILUSIÓN DE SEPARACIÓN',
    frequency: 852,
    teaching: 'Este chakra se bloquea por la ILUSIÓN. La ilusión más grande es la de la separación — creer que estás solo, que eres diferente, que nadie entiende. Pero todo está conectado. Los elementos, la naturaleza, tú y el universo entero son uno. Cuando dejas de sentirte separado, tu visión se vuelve infinita.',
    affirmation: 'Todo está conectado. Mi intuición ve más allá de lo visible.',
    image: '/chakras/6.webp'
  },
  {
    step: 7,
    name: 'Sahasrara',
    translation: 'Chakra Corona',
    location: 'Parte superior de la cabeza',
    color: '#D4A853', // Dorado
    blockage: 'APEGO TERRENAL',
    frequency: 963,
    teaching: 'El último chakra se bloquea por el APEGO terrenal. Para que la energía cósmica fluya libremente a través de ti, debes aprender a soltar. Desapego no significa dejar de amar — significa dejar de aferrarte. Cuando sueltas el control, paradójicamente, ganas el poder absoluto sobre ti mismo.',
    affirmation: 'Suelto lo que ya no me sirve. Soy libre, soberano y completo.',
    image: '/chakras/7.webp'
  }
];

export default function MorningRitual({ onComplete, sovereignName = 'Soberano' }) {
  const theme = useRTGStore(state => state.theme);
  const [step, setStep] = useState(0); // 0: Intro, 1-7: Chakras, 8: Completion
  const [breathPhase, setBreathPhase] = useState('idle'); // idle -> inhale1 -> inhale2 -> hold -> exhale -> complete
  const [breathTimer, setBreathTimer] = useState(0);
  const [totalCompletions, setTotalCompletions] = useState(0);
  const [breathCycles, setBreathCycles] = useState(0);

  const audioCtxRef = useRef(null);
  const oscLeftRef = useRef(null);
  const oscRightRef = useRef(null);
  const binauralGainRef = useRef(null);
  const noiseSourceRef = useRef(null);

  useEffect(() => {
    // Inicializar estadísticas
    const comps = parseInt(localStorage.getItem('rtg_ritual_completions') || '0', 10);
    setTotalCompletions(comps);

    return () => {
      stopFrequency();
    };
  }, []);

  useEffect(() => {
    stopFrequency();
    setBreathCycles(0);
  }, [step]);

  const startFrequency = (freq) => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      stopFrequency();

      // 6 Hz Theta Binaural beat difference for deep mental state alignment in the morning
      const beatFreq = 6;

      const oscLeft = ctx.createOscillator();
      const oscRight = ctx.createOscillator();
      const pannerLeft = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      const pannerRight = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      const gainNode = ctx.createGain();
      
      gainNode.gain.setValueAtTime(0.035, ctx.currentTime); // gentle binaural volume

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
      oscLeft.frequency.value = freq - (beatFreq / 2);
      
      oscRight.type = 'sine';
      oscRight.frequency.value = freq + (beatFreq / 2);

      gainNode.connect(ctx.destination);
      oscLeft.start();
      oscRight.start();
      
      oscLeftRef.current = oscLeft;
      oscRightRef.current = oscRight;
      binauralGainRef.current = gainNode;

      // Add Brown Noise Soundscape
      const bufferSize = 10 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + (0.02 * white)) / 1.02;
        lastOut = output[i];
        output[i] *= 3.5;
      }
      
      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;
      noiseSource.loop = true;
      
      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.012, ctx.currentTime); // subtle ambient brown noise
      
      noiseSource.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noiseSource.start();
      
      noiseSourceRef.current = noiseSource;

    } catch (e) {
      console.warn("Audio failed in ritual:", e);
    }
  };

  const stopFrequency = () => {
    if (oscLeftRef.current) {
      try { oscLeftRef.current.stop(); } catch (e) {}
      oscLeftRef.current = null;
    }
    if (oscRightRef.current) {
      try { oscRightRef.current.stop(); } catch (e) {}
      oscRightRef.current = null;
    }
    if (noiseSourceRef.current) {
      try { noiseSourceRef.current.stop(); } catch (e) {}
      noiseSourceRef.current = null;
    }
    binauralGainRef.current = null;
  };

  // Lógica del temporizador de respiración para el Suspiro Fisiológico (Huberman)
  // Ciclo: Inhale1 (2s) -> Inhale2/Sniff (1s) -> Hold (1s) -> Exhale (5s)
  useEffect(() => {
    if (breathPhase === 'idle' || breathPhase === 'complete') return;

    const interval = setInterval(() => {
      setBreathTimer((prev) => {
        if (prev <= 1) {
          if (breathPhase === 'inhale1') {
            setBreathPhase('inhale2');
            return 1; // 1s extra quick inhale
          } else if (breathPhase === 'inhale2') {
            setBreathPhase('hold');
            return 1; // 1s hold
          } else if (breathPhase === 'hold') {
            setBreathPhase('exhale');
            return 5; // 5s extended release
          } else if (breathPhase === 'exhale') {
            setBreathCycles((c) => {
              const nextCycles = c + 1;
              if (nextCycles >= 3) {
                setBreathPhase('complete');
                stopFrequency();
                return nextCycles;
              } else {
                setBreathPhase('inhale1');
                return nextCycles;
              }
            });
            return 2; // 2s deep inhale for next cycle
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [breathPhase]);

  const startBreathing = () => {
    setBreathPhase('inhale1');
    setBreathTimer(2); // Inicia con 2 segundos de inhalación profunda
    setBreathCycles(0);
    if (currentChakra) {
      startFrequency(currentChakra.frequency);
    }
  };

  const handleNext = () => {
    if (step === 0) {
      setStep(1);
      setBreathPhase('idle');
      setBreathTimer(0);
      setBreathCycles(0);
    } else if (step >= 1 && step < 7) {
      setStep((prev) => prev + 1);
      setBreathPhase('idle');
      setBreathTimer(0);
      setBreathCycles(0);
    } else if (step === 7) {
      setStep(8);
      // Actualizar localStorage al llegar al paso final
      const todayStr = new Date().toISOString().split('T')[0];
      localStorage.setItem('rtg_last_ritual_date', todayStr);
      const newComps = totalCompletions + 1;
      localStorage.setItem('rtg_ritual_completions', newComps.toString());
      setTotalCompletions(newComps);
    }
  };

  const handleSkip = () => {
    stopFrequency();
    onComplete();
  };

  const currentChakra = step >= 1 && step <= 7 ? CHAKRAS_DATA[step - 1] : null;

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: theme === 'light' ? 'rgba(245, 239, 235, 0.98)' : 'rgba(5,5,7,0.98)',
      backdropFilter: 'blur(25px)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      zIndex: 99995,
      overflowY: 'auto',
      color: 'var(--white-soft)',
      fontFamily: 'var(--font-ui)',
      padding: '24px 16px'
    }}>
      {/* Barra de Progreso Superior */}
      {step >= 1 && step <= 7 && (
        <div style={{
          width: '100%',
          maxWidth: '600px',
          display: 'flex',
          gap: '6px',
          margin: '10px 0 24px 0'
        }}>
          {CHAKRAS_DATA.map((c) => (
            <div
              key={c.step}
              style={{
                flex: 1,
                height: '4px',
                borderRadius: '2px',
                background: c.step < step 
                  ? c.color 
                  : c.step === step 
                    ? `linear-gradient(to right, ${c.color}, rgba(255,255,255,0.2))` 
                    : 'var(--black-border)',
                transition: 'all 0.5s ease',
                boxShadow: c.step === step ? `0 0 8px ${c.color}` : 'none'
              }}
            />
          ))}
        </div>
      )}

      {/* Botón de saltar en la parte superior derecha */}
      {step < 8 && (
        <button
          onClick={handleSkip}
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            background: 'none',
            border: 'none',
            color: 'var(--white-dim)',
            fontSize: '0.75rem',
            letterSpacing: '0.15em',
            cursor: 'pointer',
            padding: '8px 12px',
            zIndex: 10,
            textTransform: 'uppercase',
            transition: 'color 0.2s'
          }}
          onMouseEnter={(e) => e.target.style.color = 'var(--gold-mid)'}
          onMouseLeave={(e) => e.target.style.color = 'var(--white-dim)'}
        >
          {(localStorage.getItem('rtg_lang') || '').startsWith('en') ? 'SKIP →' : 'SALTAR →'}
        </button>
      )}

      {/* INTRO SCREEN */}
      {step === 0 && (
        <div style={{
          maxWidth: '480px',
          width: '100%',
          margin: '20px auto 40px auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          animation: 'fadeUpRitual 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards'
        }}>
          {/* Logo */}
          <div style={{
            width: '90px',
            height: '90px',
            borderRadius: '50%',
            border: '2px solid var(--gold-mid)',
            background: 'var(--black-rich)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '32px',
            boxShadow: '0 0 40px rgba(212,168,83,0.2)',
            animation: 'breatheLogo 3s ease-in-out infinite'
          }}>
            <img 
              src="/OPEN_RTG1.webp" 
              alt="RTG" 
              style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.parentNode.innerHTML = '<span style="font-size:2rem">🔥</span>';
              }}
            />
          </div>

          <h2 style={{
            fontSize: '0.75rem',
            letterSpacing: '0.25em',
            color: 'var(--gold-mid)',
            textTransform: 'uppercase',
            marginBottom: '8px'
          }}>
            Anclaje Vagal Matutino
          </h2>

          <h1 className="gold-text" style={{
            fontFamily: 'var(--font-ui)',
            fontSize: '2.4rem',
            fontWeight: 300,
            letterSpacing: '0.05em',
            margin: '0 0 20px 0',
            textTransform: 'uppercase'
          }}>
            Ritual de Chakras
          </h1>

          <p style={{
            fontSize: '0.88rem',
            color: 'var(--white-dim)',
            lineHeight: 1.7,
            marginBottom: '32px',
            fontStyle: 'italic'
          }}>
            "Cada mañana, antes de actuar en el mundo exterior, el Soberano limpia su canal interior. Como el Gurú Pathik enseñó: el dominio de uno mismo es el primer paso indispensable."
          </p>

          <div style={{
            width: '100%',
            padding: '24px',
            background: 'linear-gradient(180deg, rgba(212, 168, 83, 0.05) 0%, rgba(212, 168, 83, 0.01) 100%)',
            border: '1px solid rgba(212, 168, 83, 0.15)',
            borderRadius: 'var(--radius-lg)',
            marginBottom: '36px',
            textAlign: 'center',
            boxShadow: '0 4px 20px rgba(0,0,0,0.2)'
          }}>
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '12px'
            }}>
              <span style={{ fontSize: '1.8rem', filter: 'drop-shadow(0 0 8px rgba(212,168,83,0.3))' }}>🌀</span>
              <h4 style={{ margin: 0, fontSize: '0.88rem', color: 'var(--gold-light)', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 800 }}>El Camino de la Sanación</h4>
            </div>
            <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--white-soft)', lineHeight: 1.6, textAlign: 'center' }}>
              Desbloquearás secuencialmente tus 7 centros energéticos. Cada uno representa una lección del Gurú Pathik. Enfrentarás el miedo, la culpa, la vergüenza, el dolor, la mentira, la ilusión y el apego para liberar tu flujo de poder absoluto.
            </p>
          </div>

          <button 
            className="btn-gold" 
            onClick={handleNext}
            style={{
              padding: '16px 48px',
              fontSize: '0.85rem',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              boxShadow: '0 6px 25px rgba(212,168,83,0.3)',
              cursor: 'pointer'
            }}
          >
            Iniciar Desbloqueo →
          </button>
        </div>
      )}

      {/* CHAKRA STEPS (1 - 7) */}
      {step >= 1 && step <= 7 && currentChakra && (
        <div style={{
          maxWidth: '540px',
          width: '100%',
          margin: '20px auto 40px auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          animation: 'fadeUpRitual 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards'
        }} key={step}>
          
          {/* Imagen del Chakra con máscara y resplandor */}
          <div style={{
            position: 'relative',
            width: 'min(140px, 35dvw)',
            height: 'min(140px, 35dvw)',
            borderRadius: '50%',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            animation: 'pulseChakraImage 3s ease-in-out infinite'
          }}>
            {/* Anillo de resplandor */}
            <div style={{
              position: 'absolute',
              inset: '-4px',
              borderRadius: '50%',
              border: `2px solid ${currentChakra.color}`,
              boxShadow: `0 0 35px ${currentChakra.color}`,
              opacity: breathPhase.startsWith('inhale') ? 0.9 : breathPhase === 'hold' ? 1 : breathPhase === 'exhale' ? 0.6 : 0.4,
              transition: 'all 1s ease'
            }} />
            
            <img 
              src={currentChakra.image} 
              alt={currentChakra.name} 
              style={{
                width: '100%',
                height: '100%',
                borderRadius: '50%',
                objectFit: 'cover',
                background: 'var(--black-rich)'
              }}
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.parentNode.innerHTML = `<div style="font-size:3.5rem; color:${currentChakra.color}">🌀</div>`;
              }}
            />
          </div>

          {/* Sanskrit & Spanish Name */}
          <div style={{ marginBottom: '6px' }}>
            <span style={{
              fontSize: '0.8rem',
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: 'var(--white-dim)'
            }}>
              {currentChakra.translation} • {currentChakra.location}
            </span>
          </div>

          <h1 style={{
            fontFamily: 'var(--font-ui)',
            fontSize: '1.8rem',
            fontWeight: 400,
            color: 'var(--white-soft)',
            margin: '0 0 12px 0',
            letterSpacing: '0.04em'
          }}>
            {currentChakra.name}
          </h1>

          {/* Bloqueo Prominente */}
          <div style={{
            background: `rgba(${parseInt(currentChakra.color.slice(1,3), 16)}, ${parseInt(currentChakra.color.slice(3,5), 16)}, ${parseInt(currentChakra.color.slice(5,7), 16)}, 0.1)`,
            border: `1px solid ${currentChakra.color}`,
            borderRadius: 'var(--radius-xs)',
            padding: '6px 16px',
            marginBottom: '16px',
            fontSize: '0.72rem',
            fontWeight: 'bold',
            letterSpacing: '0.15em',
            color: currentChakra.color,
            textTransform: 'uppercase'
          }}>
            Bloqueado por: {currentChakra.blockage}
          </div>

          {/* Enseñanzas */}
          <p style={{
            fontSize: 'min(0.8rem, 3.8vw)',
            color: 'var(--white-dim)',
            lineHeight: 1.5,
            marginBottom: '16px',
            maxWidth: '460px',
            textAlign: 'justify'
          }}>
            {currentChakra.teaching}
          </p>

          {/* Afirmación (Golden Card) */}
          <div style={{
            border: '1px solid var(--gold-mid)',
            background: 'rgba(212, 168, 83, 0.02)',
            borderRadius: 'var(--radius-md)',
            padding: '12px 16px',
            width: '100%',
            maxWidth: '460px',
            marginBottom: '20px',
            boxShadow: '0 4px 15px rgba(212, 168, 83, 0.03)'
          }}>
            <div style={{
              fontSize: '0.52rem',
              color: 'var(--gold-mid)',
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              marginBottom: '6px',
              fontWeight: 'bold'
            }}>
              Afirmación Soberana
            </div>
            <p style={{
              fontFamily: "var(--font-ui)",
              fontWeight: 700,
              fontSize: '1rem',
              color: 'var(--gold-light)',
              margin: 0,
              lineHeight: 1.35
            }}>
              "{currentChakra.affirmation}"
            </p>
          </div>

          {/* Guía de Respiración Interactiva */}
          <div style={{
            width: '100%',
            maxWidth: '460px',
            background: 'var(--black-card)',
            border: '1px solid var(--black-border)',
            borderRadius: 'var(--radius-md)',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            marginBottom: '24px'
          }}>
            {breathPhase === 'idle' && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <p style={{ fontSize: '0.78rem', color: 'var(--white-dim)', marginBottom: '12px' }}>
                  Realiza una respiración de anclaje vagal (Suspiro Fisiológico) para liberar la emoción.
                </p>
                <button
                  onClick={startBreathing}
                  style={{
                    background: 'none',
                    border: `1px solid ${currentChakra.color}`,
                    color: currentChakra.color,
                    padding: '8px 20px',
                    borderRadius: 'var(--radius-lg)',
                    fontSize: '0.75rem',
                    letterSpacing: '0.08em',
                    cursor: 'pointer',
                    textTransform: 'uppercase',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = currentChakra.color;
                    e.currentTarget.style.color = '#fff';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'none';
                    e.currentTarget.style.color = currentChakra.color;
                  }}
                >
                  💨 Iniciar Respiración
                </button>
              </div>
            )}

            {(breathPhase.startsWith('inhale') || breathPhase === 'hold' || breathPhase === 'exhale') && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                {/* Círculo de respiración dinámico */}
                <div style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '50%',
                  background: 'none',
                  border: `3px solid ${currentChakra.color}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '12px',
                  transform: breathPhase === 'inhale1' 
                    ? 'scale(1.2)' 
                    : breathPhase === 'inhale2'
                      ? 'scale(1.45)'
                      : breathPhase === 'hold' 
                        ? 'scale(1.45)' 
                        : 'scale(0.85)',
                  opacity: breathPhase === 'hold' ? 1 : 0.8,
                  transition: 'transform 4s linear, opacity 0.5s ease',
                  boxShadow: `0 0 20px ${currentChakra.color}`
                }}>
                  <span style={{ fontSize: '0.9rem', color: currentChakra.color, fontWeight: 'bold', fontFamily: 'var(--font-mono)' }}>
                    {breathTimer}
                  </span>
                </div>
                <div style={{
                  fontSize: '0.85rem',
                  fontWeight: 'bold',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: 'var(--white-soft)',
                  marginBottom: '6px',
                  minHeight: '24px'
                }}>
                  {breathPhase === 'inhale1' && '👃🏼 Inhala por la nariz (1/2)...'}
                  {breathPhase === 'inhale2' && '👃🏼 ¡Sniff rápido (2/2)!'}
                  {breathPhase === 'hold' && '🌀 Retén y confronta...'}
                  {breathPhase === 'exhale' && `💨 Exhala lento por la boca...`}
                </div>
                <div style={{ fontSize: '0.58rem', color: 'var(--white-dim)', fontFamily: 'var(--font-mono)', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <div>Resonancia Binaural: <strong>{currentChakra.frequency} Hz</strong> (Pulso Theta 6Hz)</div>
                  <div>Capa Acústica: <strong>Ruido Marrón (Enfoque Profundo)</strong></div>
                </div>
              </div>
            )}

            {breathPhase === 'complete' && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: 'rgba(34, 197, 94, 0.1)',
                  border: '1px solid #22C55E',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '10px'
                }}>
                  <span style={{ color: '#22C55E', fontSize: '1rem' }}>✓</span>
                </div>
                <div style={{
                  fontSize: '0.8rem',
                  color: '#22C55E',
                  fontWeight: 'bold',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  marginBottom: '6px'
                }}>
                  Paso Integrado
                </div>
                <p style={{ margin: 0, fontSize: '0.72rem', color: 'var(--white-dim)' }}>
                  La energía fluye libremente por este centro. Frecuencia {currentChakra.frequency} Hz integrada.
                </p>
              </div>
            )}
          </div>

          {/* Botón Siguiente / Desbloquear */}
          <button
            className="btn-gold"
            onClick={handleNext}
            style={{
              padding: '12px 36px',
              fontSize: '0.78rem',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              opacity: breathPhase === 'complete' ? 1 : 0.6,
              cursor: 'pointer'
            }}
          >
            {breathPhase === 'complete' 
              ? (step === 7 ? 'Completar Ritual →' : 'Siguiente Chakra →') 
              : 'Desbloquear Chakra (Omitir respiración) ›'}
          </button>
        </div>
      )}

      {/* COMPLETION SCREEN */}
      {step === 8 && (
        <div style={{
          maxWidth: '480px',
          width: '100%',
          margin: '20px auto 40px auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          animation: 'fadeUpRitual 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards'
        }}>
          {/* Alineación vertical de chakras glowing */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            alignItems: 'center',
            marginBottom: '24px'
          }}>
            {CHAKRAS_DATA.map((c) => (
              <div
                key={c.step}
                style={{
                  width: '14px',
                  height: '14px',
                  borderRadius: '50%',
                  background: c.color,
                  boxShadow: `0 0 15px ${c.color}`,
                  animation: `breatheChakraDot${c.step} 2s infinite ease-in-out ${c.step * 0.15}s`
                }}
              />
            ))}
          </div>

          <h2 style={{
            fontSize: '0.72rem',
            letterSpacing: '0.2em',
            color: 'var(--gold-mid)',
            textTransform: 'uppercase',
            marginBottom: '8px'
          }}>
            Alineación Completa
          </h2>

          <h1 className="gold-text" style={{
            fontFamily: 'var(--font-ui)',
            fontSize: '2.1rem',
            fontWeight: 300,
            letterSpacing: '0.04em',
            margin: '0 0 16px 0',
            textTransform: 'uppercase'
          }}>
            Canal Energético Despejado
          </h1>

          <p style={{
            fontSize: '0.85rem',
            color: 'var(--white-soft)',
            lineHeight: 1.6,
            marginBottom: '20px',
            fontStyle: 'italic'
          }}>
            "{sovereignName}, tus 7 centros de energía están alineados y activos. Tu campo interior está calibrado. Hoy no eres quien eras ayer. Sal al mundo con la certeza de que nada externo puede desestabilizarte."
          </p>

          {/* Stats Box */}
          <div style={{
            background: 'rgba(212, 168, 83, 0.04)',
            border: '1px solid rgba(212, 168, 83, 0.2)',
            borderRadius: 'var(--radius-md)',
            padding: '12px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '32px',
            boxShadow: '0 0 20px rgba(212, 168, 83, 0.05)'
          }}>
            <span style={{ fontSize: '1.4rem' }}>⚜️</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--white-dim)', textAlign: 'left' }}>
              Completado <strong style={{ color: 'var(--gold-light)' }}>{totalCompletions} {totalCompletions === 1 ? 'vez' : 'veces'}</strong> en tu camino a GOAT.
            </span>
          </div>

          <button 
            className="btn-gold" 
            onClick={onComplete}
            style={{
              padding: '16px 48px',
              fontSize: '0.85rem',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              boxShadow: '0 6px 25px rgba(212,168,83,0.4)',
              cursor: 'pointer'
            }}
          >
            Forjar mi día de élite →
          </button>
        </div>
      )}

      {/* ANIMATIONS */}
      <style>{`
        @keyframes fadeUpRitual {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes breatheLogo {
          0% { transform: scale(1); box-shadow: 0 0 30px rgba(212,168,83,0.2); }
          50% { transform: scale(1.03); box-shadow: 0 0 45px rgba(212,168,83,0.4); }
          100% { transform: scale(1); box-shadow: 0 0 30px rgba(212,168,83,0.2); }
        }
        @keyframes pulseChakraImage {
          0% { transform: scale(1); }
          50% { transform: scale(1.02); }
          100% { transform: scale(1); }
        }
        
        /* Animaciones para puntos de chakras en la pantalla de éxito */
        @keyframes breatheChakraDot1 { 0%, 100% { transform: scale(1); opacity: 0.8; } 50% { transform: scale(1.3); opacity: 1; } }
        @keyframes breatheChakraDot2 { 0%, 100% { transform: scale(1); opacity: 0.8; } 50% { transform: scale(1.3); opacity: 1; } }
        @keyframes breatheChakraDot3 { 0%, 100% { transform: scale(1); opacity: 0.8; } 50% { transform: scale(1.3); opacity: 1; } }
        @keyframes breatheChakraDot4 { 0%, 100% { transform: scale(1); opacity: 0.8; } 50% { transform: scale(1.3); opacity: 1; } }
        @keyframes breatheChakraDot5 { 0%, 100% { transform: scale(1); opacity: 0.8; } 50% { transform: scale(1.3); opacity: 1; } }
        @keyframes breatheChakraDot6 { 0%, 100% { transform: scale(1); opacity: 0.8; } 50% { transform: scale(1.3); opacity: 1; } }
        @keyframes breatheChakraDot7 { 0%, 100% { transform: scale(1); opacity: 0.8; } 50% { transform: scale(1.3); opacity: 1; } }
      `}</style>
    </div>
  );
}
