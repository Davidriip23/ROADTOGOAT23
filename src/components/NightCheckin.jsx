import React, { useState, useEffect, useRef } from 'react';
import { Moon, X, Clock, Eye, Sparkles, Check, CheckCircle2 } from 'lucide-react';
import { readHistory, getTodayKey, getScopedKey } from '../hooks/useLocalStorage.js';
import { useRTGStore } from '../store/useRTGStore.js';
import { useConfirmSeal } from './ConfirmSeal.jsx';

const NC_T = {
  es: {
    title: "Check-in Nocturno",
    subtitle: "EL RITUAL DE CIERRE DE JORNADA",
    start_vagal: "INICIAR CALIBRACIÓN VAGAL 🧘🏼",
    calib_title: "1. Calibración Bioenergética",
    calib_desc: (c) => `Calma tu sistema nervioso simpático. Ciclo ${c} de 3`,
    skip_breath: "OMITIR RESPIRACIÓN ⏩",
    somatic_title: "2. Estado Somático",
    somatic_desc: "¿Cómo se siente tu cuerpo físico y bioenergía hoy?",
    next_step: "SIGUIENTE PASO →",
    habits_title: "3. Auditoría de Hábitos",
    habits_desc: (p) => `Verifica y marca los hábitos de hoy. Progreso: ${p}%`,
    log_title: "4. Bitácora del Soberano",
    log_desc: "Registra tu reflexión de hoy e intención táctica de mañana",
    log_label: "Reflexión del Día (Máx. 120 car.)",
    log_placeholder: "Escribe una victoria o lección del día de hoy...",
    int_label: "Intención Táctica de Mañana",
    int_placeholder: "¿Cuál es tu meta no negociable para mañana?",
    grat1_label: "¿Qué funcionó bien hoy?",
    grat1_placeholder: "Algo que salió bien o te enorgulleció...",
    grat2_label: "¿Qué cambiarías o mejorarías?",
    grat2_placeholder: "Un ajuste concreto para la próxima vez...",
    grat3_label: "¿Por qué estás agradecido hoy?",
    grat3_placeholder: "Algo que valoras de este día...",
    socratic_high: "¿Qué versión de ti apareció hoy?",
    socratic_mid: "¿Qué micro-ajuste táctico harías mañana?",
    socratic_low: "¿Cuál fue el primer punto de quiebre?",
    socratic_placeholder: "Responde con honestidad...",
    seal_btn: "⚜ SELLAR JORNADA DE GUERRA",
    sealed_title: "Jornada Sellada",
    sealed_desc: (p) => `CIERRE DE DÍA IRREVERSIBLE AL ${p}%`,
    somatic_label: "Estado Somático:",
    reflection_label: "REFLEXIÓN:",
    tomorrow_label: "INTENCIÓN TÁCTICA MAÑANA:"
  },
  en: {
    title: "Night Check-in",
    subtitle: "THE END-OF-DAY RITUAL",
    start_vagal: "START VAGAL CALIBRATION 🧘🏼",
    calib_title: "1. Bioenergetic Calibration",
    calib_desc: (c) => `Calm your sympathetic nervous system. Cycle ${c} of 3`,
    skip_breath: "SKIP BREATHING ⏩",
    somatic_title: "2. Somatic State",
    somatic_desc: "How does your physical body and bioenergy feel today?",
    next_step: "NEXT STEP →",
    habits_title: "3. Habit Audit",
    habits_desc: (p) => `Verify and check off today's habits. Progress: ${p}%`,
    log_title: "4. Sovereign's Log",
    log_desc: "Record your reflection for today and tactical intention for tomorrow",
    log_label: "Reflection of the Day (Max. 120 char.)",
    log_placeholder: "Write a victory or lesson from today...",
    int_label: "Tomorrow's Tactical Intention",
    int_placeholder: "What is your non-negotiable goal for tomorrow?",
    grat1_label: "What worked well today?",
    grat1_placeholder: "Something that went well or made you proud...",
    grat2_label: "What would you change or improve?",
    grat2_placeholder: "A concrete adjustment for next time...",
    grat3_label: "What are you grateful for today?",
    grat3_placeholder: "Something you value about this day...",
    socratic_high: "What version of you showed up today?",
    socratic_mid: "What tactical micro-adjustment for tomorrow?",
    socratic_low: "What was the first breaking point?",
    socratic_placeholder: "Answer with honesty...",
    seal_btn: "⚜ SEAL WAR DAY JOURNEY",
    sealed_title: "Day Sealed",
    sealed_desc: (p) => `IRREVERSIBLE DAY CLOSURE AT ${p}%`,
    somatic_label: "Somatic State:",
    reflection_label: "REFLECTION:",
    tomorrow_label: "TOMORROW'S TACTICAL INTENTION:"
  }
};

export default function NightCheckin({ progress: initialProgress, habitsStatus, toggleHabit, currentPhaseHabits = [], onSeal, onClose, lang = 'es' }) {
  const theme = useRTGStore(state => state.theme);
  const isLight = theme === 'light';
  const [step, setStep] = useState(0); // 0: Intro, 1: Breathing, 2: Somatic, 3: Habits, 4: Journal/Intention, 5: Sealed Stamp
  const [time, setTime] = useState(new Date());
  
  // Estados del check-in
  const [somaticRating, setSomaticRating] = useState(0);
  const [journalNote, setJournalNote] = useState('');
  const [tomorrowIntention, setTomorrowIntention] = useState('');

  // Gratitud Estructurada + Diario Socrático
  const [gratitude1, setGratitude1] = useState('');
  const [gratitude2, setGratitude2] = useState('');
  const [gratitude3, setGratitude3] = useState('');
  const [socraticAnswer, setSocraticAnswer] = useState('');
  const [apollonianMoment, setApollonianMoment] = useState('');
  const [dionysianMoment, setDionysianMoment] = useState('');
  const saveApolloDionysusLog = useRTGStore(state => state.saveApolloDionysusLog);

  const confirmSeal = useConfirmSeal();

  // Calcular progreso actualizado en vivo en base al estado de los hábitos
  const getLiveProgress = () => {
    let completed = 0;
    const total = currentPhaseHabits.length + 1; // +1 del entrenamiento diario
    
    // Contar hábitos completados
    currentPhaseHabits.forEach(h => {
      if (habitsStatus[h.id]) completed++;
    });

    // Contar entrenamiento
    const todayKey = getTodayKey();
    const trainKey = 'rtg_train_' + todayKey;
    if (!!localStorage.getItem(trainKey)) completed++;

    return Math.round((completed / total) * 100);
  };

  const currentProgress = getLiveProgress();

  const triggerConfirmSeal = async () => {
    const isConfirmed = await confirmSeal.confirm({
      progress: currentProgress,
      eliteDayThreshold: 80
    });
    if (isConfirmed) {
      handleSeal();
    }
  };

  const handleSeal = () => {
    // Componer journalNote desde gratitud estructurada
    const composedJournal = `[1] ${gratitude1.trim()} [2] ${gratitude2.trim()} [3] ${gratitude3.trim()}`;
    setJournalNote(composedJournal);

    if (apollonianMoment.trim() || dionysianMoment.trim()) {
      saveApolloDionysusLog({
        apollonian: apollonianMoment,
        dionysian: dionysianMoment
      });
    }

    // Sellar Jornada e inyectar datos
    const closeData = {
      progress: currentProgress,
      somaticRating,
      journalNote: composedJournal,
      tomorrowIntention: tomorrowIntention.trim(),
      socraticAnswer: socraticAnswer.trim(),
      apollonianMoment: apollonianMoment.trim(),
      dionysianMoment: dionysianMoment.trim(),
      closedAt: new Date().toISOString(),
      closed: true
    };

    // Disparar acción de cierre
    if (onSeal) {
      onSeal(closeData);
    }

    // Vibración háptica expansiva de victoria al sellar la jornada
    const haptic = useRTGStore.getState().haptic;
    if (haptic && typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([100, 50, 150, 50, 300]);
    }

    // Disparar evento personalizado
    const event = new CustomEvent('rtg:checkin-complete', { detail: closeData });
    window.dispatchEvent(event);

    setStep(5); // Ir a la pantalla de sello exitoso

    // Recargar ventana o cerrar después de un lapso de solemnidad
    setTimeout(() => {
      onClose();
      window.location.reload();
    }, 3500);
  };
  
  // Respirador guiada
  const [breathPhase, setBreathPhase] = useState('INHALA'); // INHALA, RETÉN, EXHALA
  const [breathCount, setBreathCount] = useState(4);
  const [breathCycle, setBreathCycle] = useState(1);
  const breathTimerRef = useRef(null);

  // Reloj en vivo
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Respirador guiador (3 ciclos: 4s Inhala / 4s Retén / 4s Exhala)
  useEffect(() => {
    if (step !== 1) {
      if (breathTimerRef.current) clearInterval(breathTimerRef.current);
      return;
    }

    setBreathCount(4);
    setBreathPhase('INHALA');
    setBreathCycle(1);

    breathTimerRef.current = setInterval(() => {
      setBreathCount(prev => {
        if (prev > 1) return prev - 1;
        
        // Cambio de fase
        let nextPhase = 'INHALA';
        let nextCycle = breathCycle;

        setBreathPhase(curr => {
          if (curr === 'INHALA') {
            nextPhase = 'RETÉN';
          } else if (curr === 'RETÉN') {
            nextPhase = 'EXHALA';
          } else if (curr === 'EXHALA') {
            nextPhase = 'INHALA';
            nextCycle = breathCycle + 1;
            setBreathCycle(nextCycle);
          }
          return nextPhase;
        });

        // Terminar después de 3 ciclos
        if (nextCycle > 3) {
          clearInterval(breathTimerRef.current);
          setStep(2); // Avanzar a Somático
          return 4;
        }

        return 4;
      });
    }, 1000);

    return () => {
      if (breathTimerRef.current) clearInterval(breathTimerRef.current);
    };
  }, [step, breathCycle]);

  // Formateadores de fecha militar
  const militaryTime = time.toLocaleTimeString(lang.startsWith('en') ? 'en-US' : 'es-CO', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const militaryDate = time.toLocaleDateString(lang.startsWith('en') ? 'en-US' : 'es-CO', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).toUpperCase();

  const ratings = lang.startsWith('en') ? [
    { value: 1, emoji: '😤', label: 'Exhausted', quote: "Fatigue is the price of combat. Today's rest is the fuel for tomorrow's victory." },
    { value: 2, emoji: '🤕', label: 'Heavy', quote: "Carrying weight builds character. Rest deeply, purge the mind, and prepare to rise again." },
    { value: 3, emoji: '😐', label: 'Neutral', quote: "Temperance is the virtue of the stoic sage. Stay consistent, success is geometric." },
    { value: 4, emoji: '🙂', label: 'Good', quote: "Steady progress. The Empire is built on orderly, consistent days. Keep it up." },
    { value: 5, emoji: '🔥', label: 'Unstoppable', quote: "Active Combat Status. You have mastered the day with absolute focus. You own your destiny." }
  ] : [
    { value: 1, emoji: '😤', label: 'Agotado', quote: "La fatiga es el precio del combate. Tu descanso de hoy es el combustible de tu victoria de mañana." },
    { value: 2, emoji: '🤕', label: 'Pesado', quote: "Cargar peso forma carácter. Descansa profundamente, purga la mente y prepárate para resurgir." },
    { value: 3, emoji: '😐', label: 'Neutral', quote: "La templanza es la virtud del sabio estoico. Mantente consistente, el éxito es geométrico." },
    { value: 4, emoji: '🙂', label: 'Bien', quote: "Progreso firme. El Imperio se construye con días ordenados y consistentes. Sigue así." },
    { value: 5, emoji: '🔥', label: 'Imparable', quote: "Estatus de Combate Activo. Has dominado el día con enfoque absoluto. Eres el dueño de tu destino." }
  ];

  const txt = NC_T[lang.startsWith('en') ? 'en' : 'es'];

  const getBreathPhaseLabel = (phase) => {
    if (lang.startsWith('en')) {
      if (phase === 'INHALA') return 'INHALE';
      if (phase === 'RETÉN') return 'HOLD';
      if (phase === 'EXHALA') return 'EXHALE';
    }
    return phase;
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0, left: 0, right: 0, bottom: 0,
        background: isLight ? 'rgba(245, 239, 235, 0.97)' : 'rgba(5, 5, 7, 0.98)',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '24px',
        boxSizing: 'border-box'
      }}
    >
      <div
        className="card-gold animate-modalIn night-checkin-modal"
        style={{
          width: '100%',
          maxWidth: '460px',
          maxHeight: '94vh',
          background: isLight ? 'radial-gradient(circle at top, rgba(212,168,83,0.12), #FFFFFF)' : 'radial-gradient(circle at top, rgba(212,168,83,0.06), #0A0A0C)',
          border: isLight ? '1.5px solid rgba(212,168,83,0.4)' : '1px solid rgba(212,168,83,0.35)',
          borderRadius: 'var(--radius-xl)',
          padding: '28px',
          boxSizing: 'border-box',
          position: 'relative',
          overflowY: 'auto',
          boxShadow: isLight ? '0 10px 40px rgba(0,0,0,0.15)' : '0 10px 40px rgba(0,0,0,0.8), 0 0 40px rgba(212,168,83,0.1)'
        }}
      >
        
        {/* Botón de Salir */}
        {step < 5 && (
          <button
            onClick={onClose}
            style={{
              position: 'absolute',
              top: '18px',
              right: '18px',
              background: 'none',
              border: 'none',
              color: 'var(--white-dim)',
              cursor: 'pointer',
              opacity: 0.6,
              transition: 'opacity 0.2s'
            }}
            onMouseEnter={e => e.currentTarget.style.opacity = 1}
            onMouseLeave={e => e.currentTarget.style.opacity = 0.6}
          >
            <X size={20} />
          </button>
        )}

        {step === 0 && (
          <div style={{ textAlign: 'center' }} className="animate-fadeUp">
            <div style={{ 
              width: '74px', 
              height: '74px', 
              borderRadius: '50%', 
              background: 'rgba(212,168,83,0.06)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              margin: '0 auto 20px', 
              border: '1.5px solid var(--gold-mid)',
              boxShadow: '0 0 15px rgba(212,168,83,0.2)'
            }}>
              <span style={{ fontSize: '2.2rem', filter: 'drop-shadow(0 0 8px rgba(212,168,83,0.3))' }}>🌙</span>
            </div>
            
            <h2 style={{ fontSize: '1.2rem', fontWeight: 900, color: 'var(--white-soft)', letterSpacing: '0.08em', textTransform: 'uppercase', margin: '0 0 4px' }}>
              {txt.title}
            </h2>
            <p className="label" style={{ color: 'var(--white-dim)', fontSize: '0.6rem', letterSpacing: '0.12em', marginBottom: '24px' }}>
              {txt.subtitle}
            </p>

            {/* Reloj y Fecha Militar */}
            <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--black-border)', padding: '16px', borderRadius: '14px', marginBottom: '28px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '6px' }}>
                <Clock size={14} color="var(--gold-mid)" />
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '1.6rem', fontWeight: 900, color: 'var(--white-soft)', letterSpacing: '0.02em' }}>{militaryTime}</span>
              </div>
              <div style={{ fontSize: '0.62rem', color: 'var(--gold-mid)', fontWeight: 700, letterSpacing: '0.08em' }}>{militaryDate}</div>
            </div>

            <button
              onClick={() => setStep(1)}
              className="btn-gold animate-pulse"
              style={{
                width: '100%',
                padding: '16px',
                fontSize: '0.85rem',
                fontWeight: 900,
                background: 'var(--gold-gradient)',
                color: '#000'
              }}
            >
              {txt.start_vagal}
            </button>
          </div>
        )}

        {/* ── PASO 1: RESPIRACIÓN GUIADA (CALIBRACIÓN) ── */}
        {step === 1 && (
          <div style={{ textAlign: 'center' }} className="animate-fadeIn">
            <h3 style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--gold-light)', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 6px' }}>
              {txt.calib_title}
            </h3>
            <p style={{ fontSize: '0.72rem', color: 'var(--white-dim)', marginBottom: '30px' }}>
              {txt.calib_desc(breathCycle)}
            </p>

            {/* Círculo de Respiración con Pulsaciones */}
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '140px', marginBottom: '30px', position: 'relative' }}>
              
              {/* Círculo pulsante animado por CSS */}
              <div
                style={{
                  width: breathPhase === 'INHALA' ? '120px' : breathPhase === 'RETÉN' ? '120px' : '60px',
                  height: breathPhase === 'INHALA' ? '120px' : breathPhase === 'RETÉN' ? '120px' : '60px',
                  borderRadius: '50%',
                  background: breathPhase === 'INHALA' ? 'rgba(212,168,83,0.15)' : breathPhase === 'RETÉN' ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.1)',
                  border: `2px solid ${breathPhase === 'INHALA' ? 'var(--gold-mid)' : breathPhase === 'RETÉN' ? '#10B981' : '#EF4444'}`,
                  transition: 'all 4s linear',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: breathPhase === 'INHALA' ? '0 0 30px rgba(212,168,83,0.3)' : breathPhase === 'RETÉN' ? '0 0 30px rgba(16,185,129,0.3)' : 'none'
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <span style={{ fontSize: '1.1rem', fontWeight: 900, color: '#fff', letterSpacing: '0.04em' }}>{getBreathPhaseLabel(breathPhase)}</span>
                  <span style={{ fontSize: '1.3rem', fontWeight: 900, color: 'var(--gold-light)', fontFamily: 'var(--font-mono)', marginTop: '4px' }}>{breathCount}s</span>
                </div>
              </div>

            </div>

            {/* Botón de Omitir */}
            <button
              onClick={() => setStep(2)}
              className="btn-tab"
              style={{ padding: '8px 24px', fontSize: '0.72rem', color: 'var(--white-dim)' }}
            >
              {txt.skip_breath}
            </button>
          </div>
        )}

        {/* ── PASO 2: EVALUACIÓN SOMÁTICA ── */}
        {step === 2 && (
          <div className="animate-fadeUp">
            <h3 style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--gold-light)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '4px', textAlign: 'center' }}>
              {txt.somatic_title}
            </h3>
            <p style={{ fontSize: '0.72rem', color: 'var(--white-dim)', textAlign: 'center', marginBottom: '24px' }}>
              {txt.somatic_desc}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
              {ratings.map(r => (
                <button
                  key={r.value}
                  onClick={() => setSomaticRating(r.value)}
                  style={{
                    background: somaticRating === r.value ? 'rgba(212,168,83,0.15)' : 'var(--black-card)',
                    border: `1px solid ${somaticRating === r.value ? 'var(--gold-mid)' : 'var(--black-border)'}`,
                    borderRadius: '14px',
                    padding: '12px 16px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                    transition: 'all 0.25s',
                    textAlign: 'left'
                  }}
                >
                  <span style={{ fontSize: '1.6rem' }}>{r.emoji}</span>
                  <div>
                    <div style={{ fontSize: '0.82rem', fontWeight: 700, color: somaticRating === r.value ? 'var(--gold-light)' : 'var(--white-soft)' }}>
                      {r.label}
                    </div>
                    <div style={{ fontSize: '0.58rem', color: 'var(--white-dim)', marginTop: '2px', lineHeight: 1.2 }}>
                      {r.quote.substring(0, 75)}...
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <button
              disabled={somaticRating === 0}
              onClick={() => setStep(3)}
              className="btn-gold"
              style={{
                width: '100%',
                padding: '14px',
                fontSize: '0.8rem',
                opacity: somaticRating > 0 ? 1 : 0.4
              }}
            >
              {txt.next_step}
            </button>
          </div>
        )}

        {/* ── PASO 3: VERIFICACIÓN RÁPIDA DE HÁBITOS ── */}
        {step === 3 && (
          <div className="animate-fadeUp">
            <h3 style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--gold-light)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '4px', textAlign: 'center' }}>
              {txt.habits_title}
            </h3>
            <p style={{ fontSize: '0.72rem', color: 'var(--white-dim)', textAlign: 'center', marginBottom: '18px' }}>
              {lang.startsWith('en') ? "Verify and check off today's habits. Progress: " : "Verifica y marca los hábitos de hoy. Progreso: "}<strong style={{ color: 'var(--gold-mid)' }}>{currentProgress}%</strong>
            </p>

            <div style={{ maxHeight: '200px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', padding: '4px', boxSizing: 'border-box', marginBottom: '20px', border: '1px solid var(--black-border)', borderRadius: '14px', background: 'rgba(0,0,0,0.1)' }}>
              
              {/* Hábitos de la Fase */}
              {currentPhaseHabits.map(h => (
                <div
                  key={h.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    background: habitsStatus[h.id] ? 'rgba(212,168,83,0.04)' : 'transparent',
                    border: '1px solid var(--black-border)',
                    borderRadius: 'var(--radius-md)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '1.1rem' }}>{h.icon}</span>
                    <span style={{ fontSize: '0.78rem', color: habitsStatus[h.id] ? 'var(--gold-light)' : 'var(--white-soft)', fontWeight: habitsStatus[h.id] ? 700 : 500 }}>{h.name}</span>
                  </div>
                  <button
                    onClick={() => toggleHabit(h.id)}
                    style={{
                      width: '26px', height: '26px', borderRadius: '50%',
                      background: habitsStatus[h.id] ? 'rgba(212,168,83,0.2)' : 'rgba(255,255,255,0.04)',
                      border: habitsStatus[h.id] ? '1px solid var(--gold-mid)' : '1px solid rgba(255,255,255,0.1)',
                      cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}
                  >
                    {habitsStatus[h.id] && <Check size={14} color="var(--gold-mid)" />}
                  </button>
                </div>
              ))}

            </div>

            <button
              onClick={() => setStep(4)}
              className="btn-gold"
              style={{ width: '100%', padding: '14px', fontSize: '0.8rem' }}
            >
              {txt.next_step}
            </button>
          </div>
        )}

        {/* ── PASO 4: BITÁCORA E INTENCIÓN ── */}
        {step === 4 && (
          <div className="animate-fadeUp">
            <h3 style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--gold-light)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '4px', textAlign: 'center' }}>
              {txt.log_title}
            </h3>
            <p style={{ fontSize: '0.72rem', color: 'var(--white-dim)', textAlign: 'center', marginBottom: '18px' }}>
              {txt.log_desc}
            </p>

            {/* ── Gratitud Estructurada ── */}
            {[
              { val: gratitude1, set: setGratitude1, label: txt.grat1_label, ph: txt.grat1_placeholder },
              { val: gratitude2, set: setGratitude2, label: txt.grat2_label, ph: txt.grat2_placeholder },
              { val: gratitude3, set: setGratitude3, label: txt.grat3_label, ph: txt.grat3_placeholder }
            ].map((field, i) => (
              <div key={i} style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.55rem', fontWeight: 900, color: 'var(--gold-mid)', letterSpacing: '0.05em', marginBottom: '6px', textTransform: 'uppercase' }}>
                  {field.label}
                </label>
                <input
                  type="text"
                  value={field.val}
                  onChange={e => field.set(e.target.value.slice(0, 80))}
                  placeholder={field.ph}
                  className="input-luxury"
                  style={{ padding: '10px' }}
                />
                <div style={{ textAlign: 'right', fontSize: '0.55rem', color: 'var(--white-dim)', marginTop: '4px' }}>
                  {field.val.length}/80
                </div>
              </div>
            ))}

            {/* Intención de mañana */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.55rem', fontWeight: 900, color: 'var(--gold-mid)', letterSpacing: '0.05em', marginBottom: '6px', textTransform: 'uppercase' }}>{txt.int_label}</label>
              <input
                type="text"
                value={tomorrowIntention}
                onChange={e => setTomorrowIntention(e.target.value.slice(0, 80))}
                placeholder={txt.int_placeholder}
                className="input-luxury"
                style={{ padding: '10px' }}
              />
            </div>

            {/* Balance Diario: 1 Momento Apolíneo + 1 Momento Dionisíaco */}
            <div style={{ marginBottom: '18px', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(212,168,83,0.2)', background: 'rgba(212,168,83,0.03)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span style={{ fontSize: '0.55rem', fontWeight: 900, color: 'var(--gold-light)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                🏛️🍇 {lang.startsWith('en') ? 'Apollonian & Dionysian Balance' : 'Equilibrio Apolíneo y Dionisíaco'}
              </span>
              <input
                type="text"
                value={apollonianMoment}
                onChange={e => setApollonianMoment(e.target.value.slice(0, 90))}
                placeholder={lang.startsWith('en') ? '🏛️ Apollonian: 1 thing planned, ordered or achieved with discipline...' : '🏛️ Apolíneo: 1 cosa planeada, ordenada o lograda con disciplina...'}
                className="input-luxury"
                style={{ padding: '8px 10px', fontSize: '0.72rem' }}
              />
              <input
                type="text"
                value={dionysianMoment}
                onChange={e => setDionysianMoment(e.target.value.slice(0, 90))}
                placeholder={lang.startsWith('en') ? '🍇 Dionysian: 1 thing felt deeply or enjoyed without filter...' : '🍇 Dionisíaco: 1 cosa sentida con intensidad o disfrutada sin filtro...'}
                className="input-luxury"
                style={{ padding: '8px 10px', fontSize: '0.72rem' }}
              />
            </div>

            {/* ── Diario Socrático Adaptativo ── */}
            {(() => {
              let socQ, borderClr;
              if (currentProgress >= 80) {
                socQ = txt.socratic_high;
                borderClr = 'var(--gold-mid)';
              } else if (currentProgress < 50) {
                socQ = txt.socratic_low;
                borderClr = '#EF4444';
              } else {
                socQ = txt.socratic_mid;
                borderClr = 'rgba(255,255,255,0.18)';
              }
              return (
                <div style={{
                  marginBottom: '22px',
                  padding: '14px',
                  border: `1.5px solid ${borderClr}`,
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(255,255,255,0.02)'
                }}>
                  <p style={{ fontSize: '0.72rem', fontWeight: 700, color: borderClr === '#EF4444' ? '#FCA5A5' : 'var(--gold-light)', marginBottom: '10px', textAlign: 'center', lineHeight: 1.4 }}>
                    {socQ}
                  </p>
                  <textarea
                    value={socraticAnswer}
                    onChange={e => setSocraticAnswer(e.target.value.slice(0, 120))}
                    placeholder={txt.socratic_placeholder}
                    className="input-luxury"
                    rows={2}
                    style={{ resize: 'none', padding: '10px' }}
                  />
                  <div style={{ textAlign: 'right', fontSize: '0.55rem', color: 'var(--white-dim)', marginTop: '4px' }}>
                    {socraticAnswer.length}/120
                  </div>
                </div>
              );
            })()}

            <button
              onClick={triggerConfirmSeal}
              className="btn-gold animate-pulse"
              style={{
                width: '100%',
                padding: '16px',
                fontSize: '0.88rem',
                fontWeight: 900,
                background: 'var(--gold-gradient)',
                color: '#000',
                boxShadow: '0 6px 24px rgba(212,168,83,0.35)'
              }}
            >
              {txt.seal_btn}
            </button>
          </div>
        )}

        {/* ── PASO 5: JORNADA SELLADA / STAMP ÉXITO ── */}
        {step === 5 && (
          <div style={{ textAlign: 'center', padding: '10px 0' }} className="animate-scaleIn">
            <div style={{ fontSize: '3rem', marginBottom: '14px', animation: 'float 2s infinite ease-in-out' }}>⚜️</div>
            
            <h3 style={{ color: 'var(--gold-mid)', fontWeight: 900, fontSize: '1.2rem', letterSpacing: '0.12em', marginBottom: '6px', textTransform: 'uppercase' }}>
              {txt.sealed_title}
            </h3>
            <p className="label" style={{ color: '#6EE7B7', fontSize: '0.62rem', letterSpacing: '0.08em', marginBottom: '20px' }}>
              {txt.sealed_desc(currentProgress)}
            </p>

            {/* Resumen Card */}
            <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--black-border)', padding: '14px', borderRadius: '14px', textAlign: 'left', marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '0.72rem' }}>
                <span style={{ color: 'var(--white-dim)' }}>{txt.somatic_label}</span>
                <span style={{ fontWeight: 700, color: 'var(--gold-light)' }}>
                  {ratings[somaticRating - 1]?.emoji} {ratings[somaticRating - 1]?.label}
                </span>
              </div>
              {journalNote.trim() && (
                <div style={{ borderTop: '1px solid var(--black-border)', paddingTop: '8px', marginTop: '8px' }}>
                  <span style={{ fontSize: '0.52rem', color: 'var(--gold-mid)', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>{txt.reflection_label}</span>
                  <span style={{ fontSize: '0.75rem', fontStyle: 'italic', color: 'var(--white-soft)', lineHeight: 1.3 }}>
                    "{journalNote.trim()}"
                  </span>
                </div>
              )}
              {tomorrowIntention.trim() && (
                <div style={{ borderTop: '1px solid var(--black-border)', paddingTop: '8px', marginTop: '8px' }}>
                  <span style={{ fontSize: '0.52rem', color: 'var(--gold-mid)', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>{txt.tomorrow_label}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--white-soft)', fontWeight: 700 }}>
                    🛡️ {tomorrowIntention.trim()}
                  </span>
                </div>
              )}
            </div>

            {/* Frase de sabio estoico contextual */}
            <div style={{ padding: '12px 16px', background: 'rgba(212,168,83,0.03)', borderLeft: '3px solid var(--gold-mid)', borderRadius: '6px', textAlign: 'center' }}>
              <p style={{ fontStyle: 'italic', fontSize: '0.78rem', color: 'var(--white-dim)', lineHeight: 1.45, margin: 0 }}>
                "{ratings[somaticRating - 1]?.quote || (lang.startsWith('en') ? "Operate in excellence. Consistency is the cement of success." : "Opera en la excelencia. La constancia es el cemento del éxito.")}"
              </p>
            </div>

          </div>
        )}


      </div>
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
      `}</style>
    </div>
  );
}
