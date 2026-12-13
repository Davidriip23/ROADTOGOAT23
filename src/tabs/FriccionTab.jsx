import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { t } from '../data/translations.js';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { Zap, Play, Check, X, RotateCcw, Edit3, Calendar, Shield, Activity, Flame, Wind, Timer, Sparkles } from 'lucide-react';
import { useRTGStore } from '../store/useRTGStore.js';
import { saveMatrizEntry } from '../utils/wellbeingDetector.js';
import { startAcousticShield, stopAcousticShield, playBreathPhaseCue } from '../utils/binauralAudio.js';

const BLOCK_LABELS_ES = {
  no_se_como: 'No sé cómo empezar',
  miedo: 'Miedo al resultado',
  conversacion: 'Conversación incómoda',
  perfeccionismo: 'Perfeccionismo',
  ambiguo: 'Paso siguiente ambiguo',
  otro: 'Otro'
};

const BLOCK_LABELS_EN = {
  no_se_como: 'Don\'t know how to start',
  miedo: 'Fear of the result',
  conversacion: 'Uncomfortable conversation',
  perfeccionismo: 'Perfectionism',
  ambiguo: 'Ambiguous next step',
  otro: 'Other'
};

const SOMATIC_BLOCKAGES = [
  {
    id: 'miedo',
    name: 'Muladhara',
    chakra: 'Raíz',
    chakra_en: 'Root',
    color: '#EF4444',
    frequency: 396,
    blockage: 'Miedo / Síndrome del Impostor',
    blockage_en: 'Fear / Impostor Syndrome',
    desc: 'Sentir que no estás a la altura, dudar de tus capacidades o temer el fracaso/juicio.',
    desc_en: 'Feeling that you are not up to it, doubting your capabilities, or fearing failure/judgment.',
    teaching: 'El síndrome del impostor es una mentira de tu ego que teme ser expuesto. Tus logros son el resultado de tu audacia y tu trabajo constante, no del azar. Tus dudas son ecos del pasado. Eres el dueño y Soberano absoluto de tu destino.',
    teaching_en: 'Impostor syndrome is a lie of your ego that fears being exposed. Your achievements are the result of your boldness and your constant work, not chance. Your doubts are echoes of the past. You are the owner and absolute Sovereign of your destiny.',
    affirmation: 'Soy digno de mi grandeza. Confío en mi capacidad para aprender, ejecutar y vencer.',
    affirmation_en: 'I am worthy of my greatness. I trust my ability to learn, execute, and conquer.',
    decree: 'Transmuto el síndrome del impostor en autoridad soberana. Asumo mi poder y actúo.',
    decree_en: 'I transmute impostor syndrome into sovereign authority. I claim my power and act.',
    breathConfig: {
      techName: 'Respiración Ósea de Enraizamiento (4-4-6-2)',
      techName_en: 'Grounding Bone Breathing (4-4-6-2)',
      techDesc: 'Absorbe energía hacia tus huesos y médula (Gu Sui Xi) y descarga el miedo en la tierra.',
      techDesc_en: 'Draw energy into your bones and marrow (Gu Sui Xi) and discharge fear into the earth.',
      cycles: 3,
      phases: [
        { type: 'inhale', duration: 4, scale: 1.3, label: '🦴 INHALA HACIA TUS HUESOS Y RAÍZ (4s)...', label_en: '🦴 INHALE INTO BONES & ROOT (4s)...' },
        { type: 'hold', duration: 4, scale: 1.38, label: '🪨 RETÉN: DENSIFICA TU MÉDULA (4s)...', label_en: '🪨 HOLD: DENSIFY YOUR MARROW (4s)...' },
        { type: 'exhale', duration: 6, scale: 0.82, label: '🌱 EXHALA: DISUELVE EL MIEDO EN LA TIERRA (6s)...', label_en: '🌱 EXHALE: DISSOLVE FEAR INTO EARTH (6s)...' },
        { type: 'holdEmpty', duration: 2, scale: 0.82, label: '⚓ VACÍO FIRME: PESO INAMOVIBLE (2s)...', label_en: '⚓ FIRM EMPTY: UNSHAKABLE WEIGHT (2s)...' }
      ]
    }
  },
  {
    id: 'culpa',
    name: 'Svadhisthana',
    chakra: 'Sacro',
    chakra_en: 'Sacral',
    color: '#F97316',
    frequency: 417,
    blockage: 'Culpa / Auto-sabotaje',
    blockage_en: 'Guilt / Self-sabotage',
    desc: 'Culpa por inacción previa, pereza acumulada o deslices en tus compromisos.',
    desc_en: 'Guilt for prior inaction, accumulated laziness, or slips in your commitments.',
    teaching: 'El auto-sabotaje se alimenta de la culpa. Acepta que el pasado ya sucedió y libéralo en este instante. No necesitas ser perfecto para ser extraordinario. Tu energía creativa despierta hoy.',
    teaching_en: 'Self-sabotage feeds on guilt. Accept that the past already happened and release it in this instant. You do not need to be perfect to be extraordinary. Your creative energy awakens today.',
    affirmation: 'Me perdono completamente. Mi energía creativa fluye sin restricción.',
    affirmation_en: 'I forgive myself completely. My creative energy flows without restriction.',
    decree: 'Me libero del peso de mis errores pasados. Mi poder creativo se activa en este segundo.',
    decree_en: 'I free myself from the weight of my past mistakes. My creative power activates in this second.',
    breathConfig: {
      techName: 'Flujo de Ola Continua (4-2-6)',
      techName_en: 'Continuous Wave Flow (4-2-6)',
      techDesc: 'Respiración pélvica circular como una ola para disolver la rigidez de la culpa.',
      techDesc_en: 'Circular pelvic wave breathing to dissolve the rigidity of guilt.',
      cycles: 3,
      phases: [
        { type: 'inhale', duration: 4, scale: 1.35, label: '🌊 INHALA FLUIDO EN EL BAJO ABDOMEN (4s)...', label_en: '🌊 INHALE FLUIDLY INTO LOWER BELLY (4s)...' },
        { type: 'hold', duration: 2, scale: 1.4, label: '💧 SUSPENDE SUAVE EN LA CRESTA (2s)...', label_en: '💧 SOFTLY SUSPEND AT WAVE CREST (2s)...' },
        { type: 'exhale', duration: 6, scale: 0.85, label: '🌊 EXHALA SOLTANDO TODA CULPA (6s)...', label_en: '🌊 EXHALE RELEASING ALL GUILT (6s)...' }
      ]
    }
  },
  {
    id: 'verguenza',
    name: 'Manipura',
    chakra: 'Plexo Solar',
    chakra_en: 'Solar Plexus',
    color: '#EAB308',
    frequency: 528,
    blockage: 'Vergüenza / Perfeccionismo',
    blockage_en: 'Shame / Perfectionism',
    desc: 'Perfeccionismo paralizante, miedo a cometer errores visibles o al ridículo.',
    desc_en: 'Paralyzing perfectionism, fear of making visible mistakes, or ridicule.',
    teaching: 'El perfeccionismo es una máscara del miedo al rechazo. El éxito exige acción masiva imperfecta, no parálisis impecable. Abraza tu imperfección temporal y forja tu carácter en el fuego del hacer.',
    teaching_en: 'Perfectionism is a mask of the fear of rejection. Success demands imperfect massive action, not flawless paralysis. Embrace your temporary imperfection and forge your character in the fire of doing.',
    affirmation: 'Acepto mi totalidad. Mi poder personal arde con fuerza imparable.',
    affirmation_en: 'I accept my wholeness. My personal power burns with unstoppable strength.',
    decree: 'El juicio ajeno no tiene poder sobre mí. Actúo con valentía y determino mi estándar.',
    decree_en: 'The judgment of others has no power over me. I act with courage and determine my standard.',
    breathConfig: {
      techName: 'Fuelle de Fuego Solar (2-4-2)',
      techName_en: 'Solar Fire Bellows (2-4-2)',
      techDesc: 'Compresión térmica en el plexo solar para encender voluntad y quemar la vergüenza.',
      techDesc_en: 'Thermal solar-plexus compression to ignite willpower and burn shame.',
      cycles: 4,
      phases: [
        { type: 'inhale', duration: 2, scale: 1.35, label: '🔥 INHALA POTENTE AL PLEXO SOLAR (2s)...', label_en: '🔥 POWERFUL INHALE TO SOLAR PLEXUS (2s)...' },
        { type: 'hold', duration: 4, scale: 1.45, label: '⚡ COMPRIME EL CORE: ENCIENDE TU FUEGO (4s)...', label_en: '⚡ COMPRESS CORE: IGNITE YOUR FIRE (4s)...' },
        { type: 'exhale', duration: 2, scale: 0.8, label: '💥 EXHALA INCINERANDO EL PERFECCIONISMO (2s)...', label_en: '💥 EXHALE BURNING PERFECTIONISM (2s)...' }
      ]
    }
  },
  {
    id: 'dolor',
    name: 'Anahata',
    chakra: 'Corazón',
    chakra_en: 'Heart',
    color: '#22C55E',
    frequency: 639,
    blockage: 'Dolor / Burnout / Apatía',
    blockage_en: 'Pain / Burnout / Apathy',
    desc: 'Cansancio mental profundo, burnout emocional o falta de conexión con el propósito.',
    desc_en: 'Deep mental tiredness, emotional burnout, or lack of connection with purpose.',
    teaching: 'El cansancio y la apatía son alarmas de que te has desconectado de tu porqué sagrado. Siente el cansancio físico, pero no dejes que apague tu fuego espiritual. Respira y reconéctate con tu legado.',
    teaching_en: 'Tiredness and apathy are alarms that you have disconnected from your sacred why. Feel the physical tiredness, but do not let it put out your spiritual fire. Breathe and reconnect with your legacy.',
    affirmation: 'El amor que di y recibí me fortalece. Mi corazón está abierto y es invencible.',
    affirmation_en: 'The love I gave and received strengthens me. My heart is open and invincible.',
    decree: 'El dolor es combustible para mi resiliencia. Mi voluntad es inquebrantable y firme.',
    decree_en: 'Pain is fuel for my resilience. My will is unwavering and firm.',
    breathConfig: {
      techName: 'Suspiro Fisiológico Cardíaco (2-1-1-6)',
      techName_en: 'Cardiac Physiological Sigh (2-1-1-6)',
      techDesc: 'Doble inhalación alveolar y suspiro largo para descomprimir el pecho y el burnout.',
      techDesc_en: 'Double alveolar inhale and long sigh to decompress chest tightness and burnout.',
      cycles: 3,
      phases: [
        { type: 'inhale1', duration: 2, scale: 1.25, label: '💚 INHALA PROFUNDO ABRIENDO EL PECHO (1/2)...', label_en: '💚 DEEP INHALE OPENING CHEST (1/2)...' },
        { type: 'inhale2', duration: 1, scale: 1.45, label: '👃🏼 ¡SNIFF RÁPIDO EXTRA AL TOPE (2/2)!', label_en: '👃🏼 QUICK EXTRA SNIFF TO TOP (2/2)!' },
        { type: 'hold', duration: 1, scale: 1.45, label: '🫀 SIENTE EL LATIDO Y ABRE EL CORAZÓN...', label_en: '🫀 FEEL YOUR HEARTBEAT & OPEN CHEST...' },
        { type: 'exhale', duration: 6, scale: 0.8, label: '🕊️ EXHALA EN SUSPIRO LARGO SOLTANDO CARGA (6s)...', label_en: '🕊️ LONG SIGH EXHALE RELEASING BURNOUT (6s)...' }
      ]
    }
  },
  {
    id: 'mentiras',
    name: 'Vishuddha',
    chakra: 'Garganta',
    chakra_en: 'Throat',
    color: '#3B82F6',
    frequency: 741,
    blockage: 'Mentiras / Evasión / Excusas',
    blockage_en: 'Lies / Avoidance / Excuses',
    desc: 'Evitar el trabajo de alto valor haciendo micro-tareas fáciles (procrastinación activa).',
    desc_en: 'Avoiding high-value work by doing easy micro-tasks (active procrastination).',
    teaching: 'Las excusas que te das a ti mismo son mentiras cómodas que postergan tu grandeza. Hoy decides vivir en radical honestidad contigo mismo. Rompe las justificaciones. Tu palabra es tu imperio.',
    teaching_en: 'The excuses you give yourself are comfortable lies that postpone your greatness. Today you decide to live in radical honesty with yourself. Break the justifications. Your word is your empire.',
    affirmation: 'Mi verdad es mi poder. Hablo, actúo y vivo con integridad absoluta.',
    affirmation_en: 'My truth is my power. I speak, act, and live with absolute integrity.',
    decree: 'Vivo en radical honestidad. Rompo las excusas y mi palabra es ley.',
    decree_en: 'I live in radical honesty. I break excuses and my word is law.',
    breathConfig: {
      techName: 'Aliento Oceánico Ujjayi & Vibración HAM (4-4-8)',
      techName_en: 'Oceanic Ujjayi & HAM Vibration (4-4-8)',
      techDesc: 'Fricción suave en la glotis al exhalar 8s para estimular el nervio vago y romper excusas.',
      techDesc_en: 'Gentle glottic friction over an 8s exhale to stimulate vagal tone and shatter excuses.',
      cycles: 3,
      phases: [
        { type: 'inhale', duration: 4, scale: 1.3, label: '🔵 INHALA ABRIENDO LA GARGANTA (4s)...', label_en: '🔵 INHALE OPENING THROAT (4s)...' },
        { type: 'hold', duration: 4, scale: 1.38, label: '🔒 RETÉN ALINEANDO CUELLO Y VERDAD (4s)...', label_en: '🔒 HOLD ALIGNING NECK & TRUTH (4s)...' },
        { type: 'exhale', duration: 8, scale: 0.8, label: '🗣️ EXHALA UJJAYI VIBRANDO "HAM" (8s)...', label_en: '🗣️ EXHALE UJJAYI VIBRATING "HAM" (8s)...' }
      ]
    }
  },
  {
    id: 'ilusion',
    name: 'Ajna',
    chakra: 'Tercer Ojo',
    chakra_en: 'Third Eye',
    color: '#8B5CF6',
    frequency: 852,
    blockage: 'Ilusión / Confusión',
    blockage_en: 'Illusion / Confusion',
    desc: 'No saber por dónde empezar, paso siguiente ambiguo o sobrecarga mental.',
    desc_en: 'Not knowing where to start, ambiguous next step, or mental overload.',
    teaching: 'La confusión es una ilusión creada por el exceso de análisis. Simplifica. Divide el problema. Define el paso más pequeño y directo que puedas dar ahora mismo y pon tu foco láser exclusivamente en él.',
    teaching_en: 'Confusion is an illusion created by excess analysis. Simplify. Divide the problem. Define the smallest and most direct step you can take right now and put your laser focus exclusively on it.',
    affirmation: 'Todo está conectado. Mi intuición ve más allá de lo visible.',
    affirmation_en: 'Everything is connected. My intuition sees beyond the visible.',
    decree: 'La claridad inunda mi mente. Sé exactamente cuál es mi siguiente micro-paso.',
    decree_en: 'Clarity floods my mind. I know exactly what my next micro-step is.',
    breathConfig: {
      techName: 'Tríada Pineal Equilátera (5-5-5)',
      techName_en: 'Equilateral Pineal Triad (5-5-5)',
      techDesc: 'Simetría 5-5-5 en el entrecejo con zumbido craneal para despejar la niebla mental.',
      techDesc_en: '5-5-5 brow symmetry with cranial humming to clear brain fog.',
      cycles: 3,
      phases: [
        { type: 'inhale', duration: 5, scale: 1.35, label: '👁️ INHALA DIRIGIENDO EL FOCO AL ENTRECEJO (5s)...', label_en: '👁️ INHALE FOCUSING ON THIRD EYE (5s)...' },
        { type: 'hold', duration: 5, scale: 1.4, label: '🟣 RETÉN EN QUIETUD EN EL CENTRO PINEAL (5s)...', label_en: '🟣 HOLD IN STILLNESS AT PINEAL CENTER (5s)...' },
        { type: 'exhale', duration: 5, scale: 0.82, label: '🐝 EXHALA EN ZUMBIDO ("MMMM") DESPEJANDO NIEBLA (5s)...', label_en: '🐝 EXHALE HUMMING ("MMMM") CLEARING FOG (5s)...' }
      ]
    }
  },
  {
    id: 'apego',
    name: 'Sahasrara',
    chakra: 'Corona',
    chakra_en: 'Crown',
    color: '#D4A853',
    frequency: 963,
    blockage: 'Apego al Confort / Evasión (Marihuana / Dopamina barata)',
    blockage_en: 'Attachment to Comfort / Avoidance (Cheap Dopamine)',
    desc: 'Urgencia de escapar mediante sustancias, redes sociales o dopamina instantánea ante la incomodidad.',
    desc_en: 'Urge to escape through substances, social media, or instant dopamine when facing discomfort.',
    teaching: 'El impulso de evadir (marihuana, pantallas, placer rápido) es una reacción del sistema nervioso para anestesiar una incomodidad interna (ansiedad, vacío, aburrimiento). Al ceder, entregas tu soberanía mental. Sostiene la incomodidad por 60 segundos. La urgencia se disuelve, pero tu imperio es eterno.',
    teaching_en: 'The impulse to avoid (substances, screens, quick pleasure) is a reaction of the nervous system to numb an internal discomfort (anxiety, emptiness, boredom). By yielding, you hand over your mental sovereignty. Hold the discomfort for 60 seconds. The urge dissolves, but your empire is eternal.',
    affirmation: 'Soy dueño de mis impulsos. Encuentro la paz en la quietud y actúo con sobriedad absoluta.',
    affirmation_en: 'I own my impulses. I find peace in stillness and act with absolute sobriety.',
    decree: 'Transmuto la urgencia de escape en presencia inquebrantable. Elijo mi imperio sobre la anestesia temporal.',
    decree_en: 'I transmute the urge to escape into unwavering presence. I choose my empire over temporary anesthesia.',
    breathConfig: {
      techName: 'Expansión Coronaria & Vacío de Desapego (6-4-6-4)',
      techName_en: 'Crown Expansion & Detachment Hold (6-4-6-4)',
      techDesc: 'Eleva el aliento a la coronilla y entrena la apnea en vacío para disolver el apego al impulso.',
      techDesc_en: 'Raise breath to crown and hold empty to dissolve impulse attachment.',
      cycles: 3,
      phases: [
        { type: 'inhale', duration: 6, scale: 1.4, label: '👑 INHALA ELEVANDO ENERGÍA A LA CORONILLA (6s)...', label_en: '👑 INHALE RAISING ENERGY TO CROWN (6s)...' },
        { type: 'hold', duration: 4, scale: 1.45, label: '✨ RETÉN IRRADIANDO CLARIDAD SOBRIA (4s)...', label_en: '✨ HOLD RADIATING SOBER CLARITY (4s)...' },
        { type: 'exhale', duration: 6, scale: 0.82, label: '🌌 EXHALA SOLTANDO EL IMPULSO DE ESCAPE (6s)...', label_en: '🌌 EXHALE RELEASING THE ESCAPE URGE (6s)...' },
        { type: 'holdEmpty', duration: 4, scale: 0.78, label: '🕊️ VACÍO PURO: SOSTÉN SIN CEDER AL CONFORT (4s)...', label_en: '🕊️ PURE EMPTY: HOLD WITHOUT YIELDING (4s)...' }
      ]
    }
  }
];

export default function FriccionTab({ lang }) {
  const storeLang = useRTGStore(state => state.lang);
  const activeLang = lang || storeLang || 'es';
  const txt = t(activeLang, 'friccion');
  const blockLabels = activeLang.startsWith('en') ? BLOCK_LABELS_EN : BLOCK_LABELS_ES;
  const [activeSubTab, setActiveSubTab] = useState('tareas');
  const [showInfo, setShowInfo] = useState(false);

  const deepWorkRunning = useRTGStore(state => state.deepWorkRunning);
  const startDeepWork = useRTGStore(state => state.startDeepWork);

  // Estado unificado con Zustand
  const todos = useRTGStore(state => state.todos);
  const setTodos = useRTGStore(state => state.setTodos);
  const somaticTargetTaskId = useRTGStore(state => state.somaticTargetTaskId);
  const setSomaticTargetTaskId = useRTGStore(state => state.setSomaticTargetTaskId);
  const tasks = todos.filter(t => t.isFriction);
  const [history, setHistory] = useLocalStorage('friccion_history', []);

  // Inputs
  const [newTaskText, setNewTaskText] = useState('');
  
  // Timer State
  const TOTAL_SECONDS = 25 * 60;
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(TOTAL_SECONDS);
  const [timerCompleted, setTimerCompleted] = useState(false);
  const [activeTaskId, setActiveTaskId] = useState(null);
  
  // Somatic Transmutation Chamber States
  const [isSomaticOpen, setIsSomaticOpen] = useState(false);
  const [somaticStep, setSomaticStep] = useState(1); // 1: Choose, 1.5: IFS Parts, 2: Breathe (Huberman), 3: Decree
  const [selectedSomaticEmotion, setSelectedSomaticEmotion] = useState(null);
  const [somaticPartFear, setSomaticPartFear] = useState(''); // Opción seleccionada en IFS
  const [somaticBreathPhase, setSomaticBreathPhase] = useState('idle'); // idle, phase.type, complete
  const [somaticPhaseIndex, setSomaticPhaseIndex] = useState(0);
  const [somaticBreathTimer, setSomaticBreathTimer] = useState(0);
  const [somaticCycles, setSomaticCycles] = useState(0);
  const [taskCalibrated, setTaskCalibrated] = useState(null); // { taskId, emotionId }

  const timerIntervalRef = useRef(null);
  const audioRef = useRef(null);

  useEffect(() => {
    if (!showInfo) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setShowInfo(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showInfo]);

  useEffect(() => {
    if (somaticTargetTaskId) {
      setIsSomaticOpen(true);
      setActiveTaskId(somaticTargetTaskId);
      setSomaticStep(1);
    }
  }, [somaticTargetTaskId]);

  useEffect(() => {
    try {
      audioRef.current = new Audio('data:audio/wav;base64,UklGRl9vT19XQVZFZm10IBAAAA');
    } catch(e) {}

    return () => {
      stopSomaticFrequency();
    };
  }, []);

  // Timer logic
  useEffect(() => {
    if (timerRunning) {
      timerIntervalRef.current = setInterval(() => {
        setTimerSeconds(prev => {
          if (prev <= 1) {
            clearInterval(timerIntervalRef.current);
            setTimerRunning(false);
            setTimerCompleted(true);
            if (audioRef.current) audioRef.current.play().catch(()=>{});
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(timerIntervalRef.current);
    }
    return () => clearInterval(timerIntervalRef.current);
  }, [timerRunning]);

  const currentSomaticConfig = selectedSomaticEmotion?.breathConfig || null;
  const currentSomaticPhaseObj = currentSomaticConfig?.phases?.[somaticPhaseIndex] || null;
  const totalSomaticCycles = currentSomaticConfig?.cycles || 3;

  // Dynamic breathing engine tailored per Chakra/blockage
  useEffect(() => {
    if (somaticBreathPhase === 'idle' || somaticBreathPhase === 'complete' || !currentSomaticConfig) return;
    const phases = currentSomaticConfig.phases;

    const timer = setTimeout(() => {
      if (somaticBreathTimer > 1) {
        setSomaticBreathTimer(somaticBreathTimer - 1);
        return;
      }

      const nextIdx = somaticPhaseIndex + 1;
      if (nextIdx < phases.length) {
        setSomaticPhaseIndex(nextIdx);
        setSomaticBreathPhase(phases[nextIdx].type);
        setSomaticBreathTimer(phases[nextIdx].duration);
      } else {
        const nextCycle = somaticCycles + 1;
        if (nextCycle >= totalSomaticCycles) {
          setSomaticBreathPhase('complete');
          stopSomaticFrequency();
        } else {
          setSomaticCycles(nextCycle);
          setSomaticPhaseIndex(0);
          setSomaticBreathPhase(phases[0].type);
          setSomaticBreathTimer(phases[0].duration);
        }
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [somaticBreathPhase, somaticPhaseIndex, somaticBreathTimer, somaticCycles, currentSomaticConfig, totalSomaticCycles]);

  useEffect(() => {
    if (somaticBreathPhase !== 'idle' && somaticBreathPhase !== 'complete') {
      playBreathPhaseCue(somaticBreathPhase, true);
    }
  }, [somaticBreathPhase]);

  const startSomaticBreathing = () => {
    if (!currentSomaticConfig?.phases?.length) return;
    const firstPhase = currentSomaticConfig.phases[0];
    setSomaticPhaseIndex(0);
    setSomaticCycles(0);
    setSomaticBreathPhase(firstPhase.type);
    setSomaticBreathTimer(firstPhase.duration);
  };

  const startSomaticFrequency = (freq, emotionId) => {
    const isReleaseChakra = ['miedo', 'culpa', 'verguenza', 'dolor', 'apego'].includes(emotionId);
    startAcousticShield({
      baseFreq: freq,
      beatFreq: isReleaseChakra ? 6 : 10,
      brownNoise: true,
      binauralVolume: 0.035,
      noiseVolume: 0.012
    });
  };

  const stopSomaticFrequency = () => {
    stopAcousticShield();
  };

  const startTimer = () => {
    if (timerSeconds <= 0) setTimerSeconds(TOTAL_SECONDS);
    setTimerRunning(true);
    setTimerCompleted(false);
  };

  const pauseTimer = () => {
    setTimerRunning(false);
  };

  const resetTimer = () => {
    setTimerRunning(false);
    setTimerSeconds(TOTAL_SECONDS);
    setTimerCompleted(false);
  };

  const toggleTimer = () => {
    if (timerRunning) pauseTimer();
    else startTimer();
  };

  const addTask = () => {
    const text = newTaskText.trim();
    if (!text) return;
    setTodos(prev => [{
      id: Date.now(),
      text,
      completed: false,
      date: new Date().toISOString().split('T')[0],
      note: '',
      isFriction: true,
      created: new Date().toISOString()
    }, ...prev]);
    setNewTaskText('');
  };

  const deleteTask = (id) => {
    setTodos(prev => prev.filter(t => t.id !== id));
    if (activeTaskId === id) {
      setActiveTaskId(null);
      resetTimer();
    }
  };

  const markDone = (id) => {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const startTimerFor = (id) => {
    setActiveTaskId(id);
    resetTimer();
    setActiveSubTab('timer');
  };

  // Timer Display Logic
  const m = Math.floor(timerSeconds / 60);
  const s = timerSeconds % 60;
  const timeString = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  
  const timerProgress = timerSeconds / TOTAL_SECONDS;
  const circumference = 2 * Math.PI * 110;
  const strokeDashoffset = circumference * (1 - timerProgress);
  const ringColor = timerProgress < 0.2 ? 'var(--red-alert)' : 'var(--gold-mid)';
  
  const activeTask = tasks.find(t => t.id === activeTaskId);

  // Registro Modal State
  const [isRegistroOpen, setIsRegistroOpen] = useState(false);
  const [selectedTags, setSelectedTags] = useState([]);
  const [registroNota, setRegistroNota] = useState('');

  const openRegistro = () => {
    setSelectedTags([]);
    setRegistroNota('');
    setIsRegistroOpen(true);
  };

  const toggleTag = (val) => {
    setSelectedTags(prev => 
      prev.includes(val) ? prev.filter(v => v !== val) : [...prev, val]
    );
  };

  const saveRegistro = () => {
    const task = tasks.find(t => t.id === activeTaskId);
    const wasCalibrated = taskCalibrated && taskCalibrated.taskId === activeTaskId;
    const primaryEmotion = wasCalibrated ? taskCalibrated.emotionId : (selectedTags.length ? selectedTags[0] : null);

    const { showNudge, message } = saveMatrizEntry({
      taskId: activeTaskId,
      emocion: primaryEmotion,
      taskText: task ? task.text : 'Tarea sin nombre'
    });

    if (showNudge && message) {
      alert(message);
    }

    setHistory(prev => [{
      id: Date.now(),
      taskId: activeTaskId,
      taskText: task ? task.text : 'Tarea sin nombre',
      blocks: [...selectedTags],
      nota: registroNota,
      date: new Date().toISOString(),
      minutes: 25,
      somaticTransmutation: wasCalibrated ? taskCalibrated.emotionId : null
    }, ...prev]);

    if (task) {
      setTodos(prev => prev.map(t => t.id === activeTaskId ? { ...t, completed: true } : t));
    }
    
    setTaskCalibrated(null);
    setIsRegistroOpen(false);
    resetTimer();
    setActiveSubTab('tareas');
  };

  // Historial Filters
  const [historyFilter, setHistoryFilter] = useState('all');

  const filteredHistory = historyFilter === 'all' 
    ? history 
    : history.filter(e => e && Array.isArray(e.blocks) && e.blocks.includes(historyFilter));

  // Patrones Stats
  const totalSesiones = history.length;
  const totalMinutos = totalSesiones * 25;
  const tareasCompletadas = new Set(history.map(e => e.taskId)).size;
  
  const blockCounts = {};
  history.forEach(e => {
    if (e && Array.isArray(e.blocks)) {
      e.blocks.forEach(b => { blockCounts[b] = (blockCounts[b] || 0) + 1; });
    }
  });
  const sortedBlocks = Object.entries(blockCounts).sort((a, b) => b[1] - a[1]);
  const maxBlockCount = sortedBlocks.length ? sortedBlocks[0][1] : 1;

  // Somatic stats
  const totalSomaticTransmutations = history.filter(e => e.somaticTransmutation).length;
  const somaticCounts = {};
  history.forEach(e => {
    if (e.somaticTransmutation) {
      somaticCounts[e.somaticTransmutation] = (somaticCounts[e.somaticTransmutation] || 0) + 1;
    }
  });
  const sortedSomatic = Object.entries(somaticCounts).sort((a, b) => b[1] - a[1]);
  const dominantChakra = sortedSomatic.length > 0 ? SOMATIC_BLOCKAGES.find(s => s.id === sortedSomatic[0][0]) : null;

  // SubTabs config
  const subtabs = [
    { id: 'tareas', label: activeLang.startsWith('en') ? 'TASKS' : 'TAREAS' },
    { id: 'timer', label: activeLang?.startsWith('en') ? 'TIMER' : 'TEMPORIZADOR' },
    { id: 'historial', label: activeLang.startsWith('en') ? 'HISTORY' : 'HISTORIAL' },
    { id: 'patrones', label: activeLang.startsWith('en') ? 'PATTERNS' : 'PATRONES' },
  ];

  const handleLaunchSomatic = (emotion) => {
    setSelectedSomaticEmotion(emotion);
    setSomaticPartFear('');
    setSomaticStep(1.5); // Go to IFS dialogue first
  };

  const handleStartResonance = () => {
    setSomaticStep(2);
    setSomaticBreathPhase('idle');
    setSomaticPhaseIndex(0);
    setSomaticCycles(0);
    setSomaticBreathTimer(0);
    startSomaticFrequency(selectedSomaticEmotion.frequency, selectedSomaticEmotion.id);
  };

  const handleSomaticComplete = () => {
    stopSomaticFrequency();
    setTaskCalibrated({ taskId: activeTaskId, emotionId: selectedSomaticEmotion.id });
    
    if (somaticTargetTaskId) {
      setTodos(prev => prev.map(t => t.id === somaticTargetTaskId ? { ...t, completed: true } : t));
      setSomaticTargetTaskId(null);
    }
    
    setIsSomaticOpen(false);
    startTimer(); // auto-start the task timer
  };

  // Calcular patrones sostenidos (dolor o miedo >= 4 en 14 días)
  const showSupportWarning = React.useMemo(() => {
    const limitDate = new Date();
    limitDate.setDate(limitDate.getDate() - 14);
    const last14Days = history.filter(e => e && e.date && new Date(e.date) >= limitDate);
    
    let countDolor = 0;
    let countMiedo = 0;
    
    last14Days.forEach(e => {
      const hasDolor = e.somaticTransmutation === 'dolor' || (Array.isArray(e.blocks) && e.blocks.includes('dolor'));
      const hasMiedo = e.somaticTransmutation === 'miedo' || (Array.isArray(e.blocks) && e.blocks.includes('miedo'));
      if (hasDolor) countDolor++;
      if (hasMiedo) countMiedo++;
    });
    
    return countDolor >= 4 || countMiedo >= 4;
  }, [history]);

  return (
    <div className="tab-container" style={{ animation: 'fadeIn 0.3s ease' }}>
      
      {/* HEADER & SUBTABS */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '36px', gap: '14px' }}>
        <h3 
          className="display-lg" 
          onClick={() => setShowInfo(true)}
          style={{ color: 'var(--gold-light)', textAlign: 'center', margin: 0, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
          title={activeLang.startsWith('en') ? 'Click for info' : 'Clic para información'}
        >
          <Zap size={22} color="#F5D061" />
          <span>{(txt.title || 'Fricción').replace(/\s*⚡\s*/g, '')}</span>
        </h3>
        <p className="label" style={{ color: 'var(--white-dim)', textAlign: 'center', margin: '0 0 6px 0', letterSpacing: '0.1em', textTransform: 'uppercase' }}>{txt.subtitle || 'ATACA LO QUE ESTÁS EVITANDO. SIN NEGOCIAR.'}</p>

        {/* Quick Pre-Focus Kuji-in Anchor Button in Top Bar */}
        <button
          type="button"
          id="friccion-top-kuji-btn"
          onClick={() => useRTGStore.getState().openKujiPreFocus()}
          style={{
            background: 'linear-gradient(135deg, rgba(212, 175, 55, 0.16) 0%, rgba(245, 208, 97, 0.24) 100%)',
            border: '1px solid #D4AF37',
            borderRadius: '999px',
            padding: '7px 16px',
            color: 'var(--gold-light)',
            fontSize: '0.7rem',
            fontWeight: 800,
            letterSpacing: '0.06em',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '7px',
            boxShadow: '0 4px 16px rgba(212, 175, 55, 0.16)'
          }}
        >
          <Sparkles size={14} color="#F5D061" />
          <span>Anclaje 60s (Kuji-in)</span>
        </button>
        
        {showSupportWarning && (
          <div className="animate-fadeIn" style={{
            background: 'rgba(212, 168, 83, 0.02)',
            border: '1px solid rgba(212, 168, 83, 0.2)',
            borderRadius: 'var(--radius-md)',
            padding: '12px 16px',
            marginTop: '12px',
            marginBottom: '16px',
            textAlign: 'center',
            boxShadow: '0 0 10px rgba(0,0,0,0.2)',
            width: '100%',
            maxWidth: '480px'
          }}>
            <p style={{ fontSize: '0.72rem', color: 'var(--white-dim)', lineHeight: 1.45, margin: 0, fontStyle: 'italic' }}>
              {activeLang.startsWith('en') 
                ? "If you feel that this burden goes beyond productive friction, it is okay to seek support outside the system." 
                : "Si sientes que esta carga va más allá de la fricción productiva, está bien buscar apoyo fuera del sistema."}
            </p>
          </div>
        )}

        <div className="subtab-container">
          {subtabs.map(tab => (
            <button
              key={tab.id}
              className={`btn-tab ${activeSubTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveSubTab(tab.id)}
              style={{ flex: 'none', padding: '8px 16px', fontSize: '0.75rem' }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* SCREEN: TAREAS */}
      {activeSubTab === 'tareas' && (
        <div className="animate-fadeUp">
          <div style={{ display: 'flex', gap: '12px', marginBottom: '28px' }}>
            <input
              type="text"
              value={newTaskText}
              onChange={e => setNewTaskText(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addTask()}
              placeholder={txt.ph_new || "¿Qué tarea estás evitando?..."}
              className="input-luxury"
              style={{ flex: 1 }}
            />
            <button className="btn-gold" style={{ padding: '0 20px' }} onClick={addTask}>
              {txt.add || '+ Añadir'}
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {tasks.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--white-dim)' }}>
                <Zap size={32} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
                <p style={{ fontSize: '0.85rem' }}>{txt.empty || 'Sin tareas de fricción aún. Añade lo que estás evitando.'}</p>
              </div>
            ) : (
              tasks.map((t, i) => (
                <div key={t.id} className="card" style={{ 
                  padding: '16px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '12px',
                  opacity: t.completed ? 0.5 : 1,
                  borderLeft: `3px solid ${t.completed ? 'var(--black-border)' : 'var(--gold-mid)'}`
                }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.2rem', color: 'var(--black-border)', minWidth: '24px' }}>
                    {String(i + 1).padStart(2, '0')}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.95rem', color: 'var(--white-soft)', textDecoration: t.completed ? 'line-through' : 'none', marginBottom: '4px' }}>
                      {t.text}
                    </div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--white-dim)', fontFamily: 'var(--font-mono)' }}>
                      {new Date(t.created).toLocaleDateString('es-CO', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    {!t.completed && !deepWorkRunning && (
                      <button 
                        onClick={() => startDeepWork(t.text, 1500)} 
                        title={activeLang.startsWith('en') ? 'Start 25min focus block' : 'Iniciar bloque de enfoque 25min'} 
                        style={{ 
                          background: 'rgba(212,168,83,0.08)', 
                          border: '1px solid rgba(212,168,83,0.2)', 
                          borderRadius: 'var(--radius-sm)', 
                          cursor: 'pointer', 
                          padding: '4px 6px', 
                          color: 'var(--gold-mid)', 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '3px', 
                          fontSize: '0.5rem', 
                          fontWeight: 700, 
                          transition: 'all 0.2s' 
                        }}
                      >
                        <Timer size={13} /> 25m
                      </button>
                    )}
                    <button className="nav-icon-btn" style={{ border: '1px solid var(--black-border)', width: '32px', height: '32px' }} onClick={() => startTimerFor(t.id)}>
                      <Play size={14} color="var(--gold-mid)" />
                    </button>
                    <button className="nav-icon-btn" style={{ border: '1px solid var(--black-border)', width: '32px', height: '32px' }} onClick={() => markDone(t.id)}>
                      <Check size={14} color={t.completed ? 'var(--green-ok)' : 'var(--white-dim)'} />
                    </button>
                    <button className="nav-icon-btn" style={{ border: '1px solid var(--black-border)', width: '32px', height: '32px' }} onClick={() => deleteTask(t.id)}>
                      <X size={14} color="var(--red-alert)" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* SCREEN: TIMER */}
      {activeSubTab === 'timer' && (
        <div className="animate-fadeUp">
          <div className="card" style={{ marginBottom: '24px', padding: '16px' }}>
            <label className="label" style={{ color: 'var(--gold-mid)', display: 'block', marginBottom: '8px' }}>{txt.select_active || 'SELECCIONA TAREA ACTIVA'}</label>
            <select
              value={activeTaskId || ''}
              onChange={e => { setActiveTaskId(e.target.value ? parseInt(e.target.value) : null); resetTimer(); }}
              className="input-luxury"
              style={{ appearance: 'none', cursor: 'pointer' }}
            >
              <option value="">{txt.choose || '— Elige una tarea —'}</option>
              {tasks.filter(t => !t.completed || t.id === activeTaskId).map(t => (
                <option key={t.id} value={t.id}>{t.text.length > 50 ? t.text.slice(0, 50) + '…' : t.text}</option>
              ))}
            </select>
          </div>

          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div className="label" style={{ color: 'var(--white-dim)', marginBottom: '8px' }}>{txt.active_task || 'TAREA ACTIVA'}</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700, color: 'var(--white-soft)', marginBottom: '24px', minHeight: '30px', padding: '0 20px' }}>
              {activeTask ? activeTask.text : '—'}
            </div>

            {/* Prominent Kuji-in 60s Anchor right above Timer before starting */}
            {!timerRunning && !timerCompleted && (
              <div style={{ margin: '0 auto 18px', display: 'flex', justifyContent: 'center' }}>
                <button
                  type="button"
                  id="friccion-timer-kuji-btn"
                  onClick={() => useRTGStore.getState().openKujiPreFocus()}
                  style={{
                    background: 'linear-gradient(135deg, #D4AF37 0%, #F5D061 100%)',
                    color: '#0B0B0D',
                    border: 'none',
                    borderRadius: '10px',
                    padding: '10px 18px',
                    fontSize: '0.73rem',
                    fontWeight: 900,
                    letterSpacing: '0.06em',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '7px',
                    boxShadow: '0 4px 18px rgba(212, 175, 55, 0.25)'
                  }}
                >
                  <Sparkles size={15} color="#0B0B0D" />
                  <span>Anclaje 60s (Kuji-in)</span>
                </button>
              </div>
            )}

            {/* Somatic Calibrator Trigger Card */}
            {activeTask && !timerRunning && !timerCompleted && (
              <div className="card-glow" style={{
                background: 'rgba(212,168,83,0.02)',
                border: '1px solid rgba(212,168,83,0.15)',
                borderRadius: 'var(--radius-lg)',
                padding: '16px',
                margin: '0 auto 30px',
                maxWidth: '400px',
                textAlign: 'center'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '8px' }}>
                  <span style={{ fontSize: '1.2rem' }}>🌀</span>
                  <span style={{ fontSize: '0.68rem', fontWeight: 900, color: 'var(--gold-mid)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                    {activeLang.startsWith('en') ? 'Neuro-Somatic Tuning' : 'Sintonización Neuro-Somática'}
                  </span>
                </div>
                <p style={{ fontSize: '0.76rem', color: 'var(--white-dim)', lineHeight: 1.4, marginBottom: '12px' }}>
                  {activeLang.startsWith('en') ? 'Do you feel impostor syndrome, fatigue, or escape impulses? Clear your nervous system before starting.' : '¿Sientes síndrome del impostor, fatiga o impulsos de escape? Despeja tu sistema nervioso antes de iniciar.'}
                </p>
                <button
                  onClick={() => {
                    setSomaticStep(1);
                    setSelectedSomaticEmotion(null);
                    setIsSomaticOpen(true);
                  }}
                  className="btn-gold"
                  style={{
                    padding: '8px 16px',
                    fontSize: '0.72rem',
                    letterSpacing: '0.05em',
                    background: 'linear-gradient(135deg, rgba(212,168,83,0.12) 0%, rgba(212,168,83,0.22) 100%)',
                    border: '1px solid var(--gold-mid)',
                    color: 'var(--gold-light)'
                  }}
                >
                  {activeLang.startsWith('en') ? 'CALIBRATE MIND AND BODY' : 'CALIBRAR MENTE Y CUERPO'}
                </button>
              </div>
            )}

            {/* Timer visual circle */}
            <div style={{ position: 'relative', width: '220px', height: '220px', margin: '0 auto 40px' }}>
              <svg viewBox="0 0 240 240" style={{ transform: 'rotate(-90deg)', width: '100%', height: '100%' }}>
                <circle cx="120" cy="120" r="110" fill="none" stroke="var(--black-border)" strokeWidth="6" />
                <circle cx="120" cy="120" r="110" fill="none" stroke={ringColor} strokeWidth="6" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.5s' }} />
              </svg>
              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '3rem', letterSpacing: '-1px', color: 'var(--white-soft)', lineHeight: 1 }}>
                  {timeString}
                </div>
                <div className="label" style={{ color: 'var(--gold-mid)', marginTop: '8px' }}>
                  {timerCompleted ? (txt.timer_completed || '¡COMPLETO!') : timerRunning ? (txt.timer_running || 'CORRIENDO') : (txt.timer_ready || 'LISTO')}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button className="btn-ghost" style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', gap: '6px' }} onClick={resetTimer}>
                <RotateCcw size={16} /> {txt.reset || 'Reset'}
              </button>
              <button className="btn-gold" style={{ padding: '12px 28px', display: 'flex', alignItems: 'center', gap: '6px' }} onClick={toggleTimer}>
                {timerRunning ? <><X size={16}/> {txt.pause || 'Pausar'}</> : <><Play size={16}/> {txt.start || 'Iniciar'}</>}
              </button>
              <button className="btn-ghost" style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', gap: '6px' }} onClick={openRegistro}>
                <Edit3 size={16} /> {txt.register || 'Registrar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SCREEN: HISTORIAL */}
      {activeSubTab === 'historial' && (
        <div className="animate-fadeUp">
          <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
            {['all', 'no_se_como', 'miedo', 'conversacion'].map(filterVal => (
              <button 
                key={filterVal}
                className={`btn-ghost ${historyFilter === filterVal ? 'active' : ''}`}
                style={{ 
                  padding: '6px 14px', 
                  fontSize: '0.7rem',
                  borderColor: historyFilter === filterVal ? 'var(--gold-mid)' : 'var(--black-border)',
                  color: historyFilter === filterVal ? 'var(--gold-mid)' : 'var(--white-dim)'
                }}
                onClick={() => setHistoryFilter(filterVal)}
              >
                {filterVal === 'all' ? (txt.all || 'Todos') : blockLabels[filterVal]}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {filteredHistory.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--white-dim)' }}>
                <Calendar size={32} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
                <p style={{ fontSize: '0.85rem' }}>{txt.empty_history || 'Sin sesiones registradas aún.'}</p>
              </div>
            ) : (
              filteredHistory.map(e => (
                <div key={e.id} className="card" style={{ padding: '20px' }}>
                  <div className="label" style={{ color: 'var(--gold-mid)', marginBottom: '8px' }}>
                    {new Date(e.date).toLocaleDateString('es-CO', { day: '2-digit', month: '2-digit', year: 'numeric' })}{' · '}{new Date(e.date).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.05rem', color: 'var(--white-soft)', marginBottom: '12px' }}>
                    {e.taskText}
                  </div>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: e.somaticTransmutation || e.nota ? '12px' : '0' }}>
                    {(e.blocks || []).map(b => (
                      <span key={b} style={{ background: 'rgba(212,168,83,0.1)', border: '1px solid rgba(212,168,83,0.2)', padding: '4px 10px', borderRadius: 'var(--radius-xs)', fontSize: '0.65rem', color: 'var(--gold-mid)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        {blockLabels[b] || b}
                      </span>
                    ))}
                  </div>

                  {e.somaticTransmutation && (
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '6px', 
                      background: 'rgba(212, 168, 83, 0.04)',
                      border: '1px solid rgba(212, 168, 83, 0.15)',
                      padding: '6px 12px',
                      borderRadius: 'var(--radius-sm)',
                      marginTop: '8px',
                      marginBottom: e.nota ? '12px' : '0',
                      width: 'fit-content'
                    }}>
                      <span style={{ fontSize: '0.8rem' }}>🌀</span>
                      <span style={{ 
                        fontSize: '0.65rem', 
                        color: SOMATIC_BLOCKAGES.find(s => s.id === e.somaticTransmutation)?.color || 'var(--gold-mid)', 
                        fontWeight: 'bold', 
                        textTransform: 'uppercase', 
                        letterSpacing: '0.05em' 
                      }}>
                        {activeLang.startsWith('en') ? 'Transmutation: ' : 'Transmutación: '}{SOMATIC_BLOCKAGES.find(s => s.id === e.somaticTransmutation) ? (activeLang.startsWith('en') ? SOMATIC_BLOCKAGES.find(s => s.id === e.somaticTransmutation).blockage_en.split(' / ')[0] : SOMATIC_BLOCKAGES.find(s => s.id === e.somaticTransmutation).blockage.split(' / ')[0]) : e.somaticTransmutation}
                      </span>
                    </div>
                  )}

                  {e.nota && (
                    <div style={{ fontSize: '0.8rem', color: 'var(--white-dim)', lineHeight: 1.6, paddingTop: '12px', borderTop: '1px solid var(--black-border)', marginTop: '8px' }}>
                      {e.nota}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* SCREEN: PATRONES */}
      {activeSubTab === 'patrones' && (
        <div className="animate-fadeUp">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '16px' }}>
            <div className="card" style={{ padding: '16px 8px', textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.6rem', color: 'var(--gold-mid)', lineHeight: 1, marginBottom: '6px' }}>{totalSesiones}</div>
              <div className="label" style={{ color: 'var(--white-dim)', fontSize: '0.5' }}>{txt.sessions || 'SESIONES'}</div>
            </div>
            <div className="card" style={{ padding: '16px 8px', textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.6rem', color: 'var(--gold-mid)', lineHeight: 1, marginBottom: '6px' }}>{totalMinutos}</div>
              <div className="label" style={{ color: 'var(--white-dim)', fontSize: '0.5' }}>{txt.minutes_attacked || 'MINUTOS'}</div>
            </div>
            <div className="card" style={{ padding: '16px 8px', textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.6rem', color: 'var(--gold-mid)', lineHeight: 1, marginBottom: '6px' }}>{tareasCompletadas}</div>
              <div className="label" style={{ color: 'var(--white-dim)', fontSize: '0.5' }}>{txt.completed_tasks || 'TAREAS'}</div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px', marginBottom: '24px' }}>
            <div className="card" style={{ padding: '16px 8px', textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.6rem', color: 'var(--violet-elite)', lineHeight: 1, marginBottom: '6px' }}>{totalSomaticTransmutations}</div>
              <div className="label" style={{ color: 'var(--white-dim)', fontSize: '0.5rem' }}>{activeLang.startsWith('en') ? 'TRANSMUTATIONS' : 'TRANSMUTACIONES'}</div>
            </div>
            <div className="card" style={{ padding: '16px 8px', textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <div style={{ 
                fontFamily: 'var(--font-display)', 
                fontWeight: 800, 
                fontSize: '0.78rem', 
                color: dominantChakra ? dominantChakra.color : 'var(--gold-mid)', 
                lineHeight: 1.2, 
                marginBottom: '4px',
                textTransform: 'uppercase',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}>
                {dominantChakra ? (activeLang.startsWith('en') ? dominantChakra.blockage_en.split(' / ')[0] : dominantChakra.blockage.split(' / ')[0]) : (activeLang.startsWith('en') ? 'NONE' : 'NINGUNO')}
              </div>
              <div className="label" style={{ color: 'var(--white-dim)', fontSize: '0.5rem' }}>{activeLang.startsWith('en') ? 'DOMINANT BLOCKAGE' : 'BLOQUEO DOMINANTE'}</div>
            </div>
          </div>

          <div className="card" style={{ padding: '24px' }}>
            <div className="label" style={{ color: 'var(--gold-mid)', marginBottom: '20px' }}>{txt.block_distribution || 'DISTRIBUCIÓN DE BLOQUEOS'}</div>
            {sortedBlocks.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--white-dim)', fontSize: '0.85rem' }}>{txt.no_data || 'Sin datos aún. Completa sesiones primero.'}</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {sortedBlocks.map(([key, count]) => (
                  <div key={key} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '130px', fontSize: '0.7rem', color: 'var(--white-dim)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {blockLabels[key] || key}
                    </div>
                    <div style={{ flex: 1, height: '6px', background: 'var(--black-border)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${(count / maxBlockCount) * 100}%`, background: 'var(--gold-gradient)', borderRadius: '3px', transition: 'width 1s ease-out' }} />
                    </div>
                    <div style={{ width: '24px', textAlign: 'right', fontSize: '0.75rem', color: 'var(--white-soft)', fontWeight: 700 }}>
                      {count}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* REGISTRO MODAL */}
      {isRegistroOpen && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setIsRegistroOpen(false)}>
          <div className="modal-sheet animate-modalIn">
            <h3 className="display-md" style={{ color: 'var(--gold-mid)', marginBottom: '8px' }}>{txt.modal_title || 'Registrar Sesión'}</h3>
            <p style={{ color: 'var(--white-dim)', fontSize: '0.85rem', marginBottom: '24px' }}>
              {txt.modal_subtitle || (lang.startsWith('en') ? 'Why were you avoiding this task? Being honest here is the real work.' : '¿Por qué estabas evitando esta tarea? Ser honesto aquí es el trabajo real.')}
            </p>
            
            <div style={{ marginBottom: '24px' }}>
              <div className="label" style={{ color: 'var(--gold-mid)', marginBottom: '12px' }}>{txt.modal_block_type || 'TIPO DE BLOQUEO'}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {Object.entries(blockLabels).map(([key, label]) => {
                  const isSelected = selectedTags.includes(key);
                  return (
                    <button
                      key={key}
                      onClick={() => toggleTag(key)}
                      style={{
                        background: isSelected ? 'var(--gold-gradient)' : 'var(--black-card)',
                        color: isSelected ? 'var(--black-void)' : 'var(--white-dim)',
                        border: `1px solid ${isSelected ? 'transparent' : 'var(--black-border)'}`,
                        padding: '8px 14px',
                        borderRadius: 'var(--radius-xs)',
                        fontSize: '0.75rem',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        fontWeight: isSelected ? 700 : 400
                      }}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ marginBottom: '32px' }}>
              <div className="label" style={{ color: 'var(--gold-mid)', marginBottom: '12px' }}>{txt.modal_note || 'NOTA LIBRE (OPCIONAL)'}</div>
              <textarea
                value={registroNota}
                onChange={e => setRegistroNota(e.target.value)}
                placeholder={txt.modal_note_placeholder || "¿Qué descubriste durante la sesión?..."}
                className="input-luxury"
                rows={3}
                style={{ resize: 'vertical' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button className="btn-ghost" style={{ padding: '12px 24px' }} onClick={() => setIsRegistroOpen(false)}>{txt.cancel || 'Cancelar'}</button>
              <button className="btn-gold" style={{ padding: '12px 24px' }} onClick={saveRegistro}>{txt.save || 'Guardar →'}</button>
            </div>
          </div>
        </div>
      )}

      {/* SOMATIC TRANSMUTATION CHAMBER MODAL */}
      {isSomaticOpen && (
        <div className="modal-overlay" style={{ zIndex: 99995 }} onClick={(e) => {
          if (e.target === e.currentTarget && (somaticBreathPhase === 'idle' || somaticBreathPhase === 'complete')) {
            stopSomaticFrequency();
            setIsSomaticOpen(false);
          }
        }}>
          <div className="modal-sheet animate-modalIn" style={{ maxWidth: '500px', background: 'linear-gradient(135deg, #07070A 0%, #101015 100%)', borderColor: selectedSomaticEmotion ? selectedSomaticEmotion.color : 'rgba(212,168,83,0.3)', boxShadow: selectedSomaticEmotion ? `0 0 40px ${selectedSomaticEmotion.color}25` : '0 0 30px rgba(0,0,0,0.8)' }}>
            
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '1.2rem' }}>🌀</span>
                <span style={{ fontSize: '0.68rem', fontWeight: 900, color: 'var(--gold-mid)', letterSpacing: '0.15em', textTransform: 'uppercase' }}>
                  {activeLang.startsWith('en') ? 'Transmutation Chamber' : 'Cámara de Transmutación'}
                </span>
              </div>
              {(somaticBreathPhase === 'idle' || somaticBreathPhase === 'complete') && (
                <button 
                  onClick={() => {
                    stopSomaticFrequency();
                    setIsSomaticOpen(false);
                  }}
                  style={{ background: 'none', border: 'none', color: 'var(--white-dim)', cursor: 'pointer' }}
                >
                  <X size={20} />
                </button>
              )}
            </div>
            <div style={{ height: '1px', background: selectedSomaticEmotion ? selectedSomaticEmotion.color + '44' : 'var(--black-border)', marginBottom: '20px' }} />

            {/* Banner de Tarea Vinculada */}
            {todos.find(t => t.id === somaticTargetTaskId) && (
              <div style={{
                background: 'rgba(239,68,68,0.06)',
                border: '1px dashed rgba(239,68,68,0.25)',
                padding: '10px 14px',
                borderRadius: 'var(--radius-md)',
                marginBottom: '18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', textAlign: 'left' }}>
                  <Flame size={14} color="#F87171" style={{ animation: 'rtg-spin 3s linear infinite' }} />
                  <span style={{ fontSize: '0.68rem', color: '#FCA5A5', fontWeight: 700 }}>
                    {activeLang.startsWith('en') ? 'TRANSMUTING FRICION FOR:' : 'TRANSMUTANDO FRICCIÓN PARA:'} "{todos.find(t => t.id === somaticTargetTaskId).text}"
                  </span>
                </div>
                <button 
                  onClick={() => setSomaticTargetTaskId(null)}
                  style={{ background: 'none', border: 'none', color: '#FCA5A5', cursor: 'pointer', padding: '2px', display: 'flex' }}
                  title={activeLang.startsWith('en') ? 'Detach task' : 'Desvincular tarea'}
                >
                  <X size={14} />
                </button>
              </div>
            )}

            {/* STEP 1: CHOOSE BLOCKAGE */}
            {somaticStep === 1 && (
              <div className="animate-fadeIn">
                <p style={{ fontSize: '0.8rem', color: 'var(--white-dim)', lineHeight: 1.5, marginBottom: '20px' }}>
                  {lang.startsWith('en')
                    ? 'The mental obstacle dissolves in the body. Identify the emotional resistance you feel in this instant:'
                    : 'El obstáculo mental se disuelve en el cuerpo. Identifica la resistencia emocional que sientes en este instante:'}
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '50vh', overflowY: 'auto', paddingRight: '4px' }}>
                  {SOMATIC_BLOCKAGES.map(emotion => (
                    <button
                      key={emotion.id}
                      onClick={() => handleLaunchSomatic(emotion)}
                      style={{
                        background: 'rgba(255,255,255,0.01)',
                        border: '1px solid var(--black-border)',
                        borderRadius: 'var(--radius-md)',
                        padding: '14px',
                        textAlign: 'left',
                        cursor: 'pointer',
                        transition: 'all 0.25s ease',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        position: 'relative',
                        overflow: 'hidden'
                      }}
                      onMouseEnter={e => {
                        e.currentTarget.style.borderColor = emotion.color;
                        e.currentTarget.style.background = `${emotion.color}05`;
                        e.currentTarget.style.boxShadow = `0 0 15px ${emotion.color}15`;
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.borderColor = 'var(--black-border)';
                        e.currentTarget.style.background = 'rgba(255,255,255,0.01)';
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    >
                      {/* Left glowing dot */}
                      <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: emotion.color, boxShadow: `0 0 10px ${emotion.color}` }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--white-soft)' }}>{activeLang.startsWith('en') ? emotion.blockage_en.split(' / ')[0] : emotion.blockage.split(' / ')[0]}</span>
                          <span style={{ fontSize: '0.62rem', color: 'var(--white-dim)', letterSpacing: '0.05em' }}>{emotion.frequency}Hz ({activeLang.startsWith('en') ? emotion.chakra_en : emotion.chakra})</span>
                        </div>
                        <p style={{ fontSize: '0.72rem', color: 'var(--white-dim)', marginTop: '3px', lineHeight: 1.3 }}>{activeLang.startsWith('en') ? emotion.desc_en : emotion.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 1.5: IFS PARTS DIALOGUE */}
            {somaticStep === 1.5 && selectedSomaticEmotion && (
              <div className="animate-fadeIn">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                  <Shield size={16} color="var(--gold-mid)" />
                  <span style={{ fontSize: '0.65rem', fontWeight: 900, color: 'var(--gold-mid)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                    {activeLang.startsWith('en') ? 'Recognizing the Internal Protector (IFS)' : 'Reconociendo al Protector Interno (IFS)'}
                  </span>
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--white-soft)', lineHeight: 1.5, marginBottom: '16px' }}>
                  {activeLang.startsWith('en') ? 'Your sensation of ' : 'Tu sensación de '}<strong>{activeLang.startsWith('en') ? selectedSomaticEmotion.blockage_en.split(' / ')[0] : selectedSomaticEmotion.blockage.split(' / ')[0]}</strong>{activeLang.startsWith('en') ? ' is an unconscious protective part. Do not fight it. Understand it.' : ' es una parte protectora inconsciente. No la pelees. Entiéndela.'}
                </p>
                <div className="label" style={{ color: 'var(--gold-light)', marginBottom: '12px', fontSize: '0.6rem' }}>{activeLang.startsWith('en') ? 'What does this part fear will happen if you do the task now?' : '¿Qué teme esta parte que suceda si haces la tarea ahora?'}</div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' }}>
                  {[
                    { id: 'falla', text: activeLang.startsWith('en') ? 'Fears I will fail, make mistakes, or that it won\'t be perfect (Failure).' : 'Teme que falle, cometa errores o que no sea perfecto (Fracaso).' },
                    { id: 'aburrimiento', text: activeLang.startsWith('en') ? 'Fears discomfort or effort, and prefers I seek immediate pleasure (Escape).' : 'Teme a la incomodidad o esfuerzo, y prefiere que busque placer inmediato (Escape).' },
                    { id: 'critica', text: activeLang.startsWith('en') ? 'Fears exposure to others\' judgment, rejection, or criticism (Judgment).' : 'Teme que me exponga al juicio de otros, sea rechazado o criticado (Juicio).' }
                  ].map(opt => (
                    <button
                      key={opt.id}
                      onClick={() => setSomaticPartFear(opt.id)}
                      style={{
                        background: somaticPartFear === opt.id ? 'rgba(212,168,83,0.1)' : 'rgba(255,255,255,0.01)',
                        border: `1px solid ${somaticPartFear === opt.id ? 'var(--gold-mid)' : 'var(--black-border)'}`,
                        borderRadius: 'var(--radius-sm)',
                        padding: '12px',
                        color: somaticPartFear === opt.id ? 'var(--gold-light)' : 'var(--white-dim)',
                        fontSize: '0.74rem',
                        textAlign: 'left',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      {opt.text}
                    </button>
                  ))}
                </div>

                {somaticPartFear && (
                  <div className="animate-scaleIn" style={{
                    background: 'rgba(212,168,83,0.03)',
                    border: '1px solid rgba(212,168,83,0.2)',
                    borderRadius: 'var(--radius-md)',
                    padding: '16px',
                    marginBottom: '24px',
                    fontSize: '0.78rem',
                    lineHeight: 1.45,
                    color: 'var(--white-soft)',
                    textAlign: 'justify'
                  }}>
                    <span style={{ fontSize: '0.62rem', fontWeight: 900, color: 'var(--gold-mid)', display: 'block', marginBottom: '6px', letterSpacing: '0.05em' }}>{activeLang.startsWith('en') ? 'COGNITIVE REFRAME:' : 'REENCUADRE COGNITIVO:'}</span>
                    {somaticPartFear === 'falla' && (
                      <>{activeLang.startsWith('en') ? 'Tell your protector: ' : 'Dile a tu protector: '}<strong style={{ color: 'var(--gold-light)' }}>{activeLang.startsWith('en') ? '"Thank you for protecting me from failure. But today I choose to learn by acting imperfectly. I am safe to execute."' : '"Gracias por cuidarme del fracaso. Pero hoy decido aprender actuando de manera imperfecta. Estoy a salvo para ejecutar."'}</strong></>
                    )}
                    {somaticPartFear === 'aburrimiento' && (
                      <>{activeLang.startsWith('en') ? 'Tell your protector: ' : 'Dile a tu protector: '}<strong style={{ color: 'var(--gold-light)' }}>{activeLang.startsWith('en') ? '"Thank you for wanting to avoid discomfort, but I am strong and sovereign. I can hold this boredom and forge my empire."' : '"Gracias por querer evitarme la incomodidad, pero soy fuerte y soberano. Puedo sostener este aburrimiento y forjar mi imperio."'}</strong></>
                    )}
                    {somaticPartFear === 'critica' && (
                      <>{activeLang.startsWith('en') ? 'Tell your protector: ' : 'Dile a tu protector: '}<strong style={{ color: 'var(--gold-light)' }}>{activeLang.startsWith('en') ? '"Thank you for protecting me from judgment, but my value is intrinsic and does not depend on others\' opinion. My action is free."' : '"Gracias por protegereme del juicio, pero mi valor es intrínseco y no depende de la opinión ajena. Mi acción es libre."'}</strong></>
                    )}
                  </div>
                )}

                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                  <button className="btn-ghost" style={{ padding: '8px 16px', fontSize: '0.7rem' }} onClick={() => setSomaticStep(1)}>{activeLang.startsWith('en') ? 'Back' : 'Atrás'}</button>
                  <button 
                    className="btn-gold" 
                    style={{ padding: '10px 24px', fontSize: '0.72rem', opacity: somaticPartFear ? 1 : 0.5 }} 
                    disabled={!somaticPartFear}
                    onClick={handleStartResonance}
                  >
                    {activeLang.startsWith('en') ? 'Somatic Resonance →' : 'Resonancia Somática →'}
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: RESONANCE & BREATHING (Physiological Sigh) */}
            {somaticStep === 2 && selectedSomaticEmotion && (
              <div className="animate-fadeIn" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                <span style={{ fontSize: '0.62rem', color: 'var(--white-dim)', letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: '4px' }}>
                  {activeLang.startsWith('en') ? selectedSomaticEmotion.chakra_en : selectedSomaticEmotion.chakra} • {selectedSomaticEmotion.frequency}Hz
                </span>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 300, color: 'var(--white-soft)', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  {selectedSomaticEmotion.name}
                </h2>

                <div style={{ background: `${selectedSomaticEmotion.color}10`, border: `1px solid ${selectedSomaticEmotion.color}`, borderRadius: 'var(--radius-xs)', padding: '4px 12px', fontSize: '0.65rem', fontWeight: 'bold', color: selectedSomaticEmotion.color, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '20px' }}>
                  {activeLang.startsWith('en') ? 'Transmuting: ' : 'Transmutando: '}{activeLang.startsWith('en') ? selectedSomaticEmotion.blockage_en.split(' / ')[0] : selectedSomaticEmotion.blockage.split(' / ')[0]}
                </div>

                <p style={{ fontSize: '0.78rem', color: 'var(--white-dim)', lineHeight: 1.5, marginBottom: '24px', textAlign: 'justify', padding: '0 8px' }}>
                  {activeLang.startsWith('en') ? selectedSomaticEmotion.teaching_en : selectedSomaticEmotion.teaching}
                </p>

                {/* Breathing Orb */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', marginBottom: '24px' }}>
                  {currentSomaticConfig && (
                    <div style={{ marginBottom: '14px', textAlign: 'center', maxWidth: '380px' }}>
                      <span style={{ fontSize: '0.6rem', fontWeight: 900, color: selectedSomaticEmotion.color, letterSpacing: '0.08em', textTransform: 'uppercase', display: 'block', marginBottom: '3px' }}>
                        {activeLang.startsWith('en') ? currentSomaticConfig.techName_en : currentSomaticConfig.techName}
                      </span>
                      <p style={{ fontSize: '0.7rem', color: 'var(--white-dim)', margin: 0, lineHeight: 1.4 }}>
                        {activeLang.startsWith('en') ? currentSomaticConfig.techDesc_en : currentSomaticConfig.techDesc}
                      </p>
                    </div>
                  )}

                  {somaticBreathPhase === 'idle' ? (
                    <button
                      onClick={startSomaticBreathing}
                      className="btn-gold"
                      style={{
                        padding: '12px 28px',
                        fontSize: '0.78rem',
                        letterSpacing: '0.08em',
                        background: 'none',
                        border: `1px solid ${selectedSomaticEmotion.color}`,
                        color: selectedSomaticEmotion.color,
                        boxShadow: 'none'
                      }}
                      onMouseEnter={e => {
                        e.currentTarget.style.background = selectedSomaticEmotion.color;
                        e.currentTarget.style.color = '#000';
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.background = 'none';
                        e.currentTarget.style.color = selectedSomaticEmotion.color;
                      }}
                    >
                      {activeLang.startsWith('en') ? `💨 START BREATHWORK (${totalSomaticCycles} CYCLES)` : `💨 INICIAR RESPIRACIÓN (${totalSomaticCycles} CICLOS)`}
                    </button>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <div style={{
                        width: '120px',
                        height: '120px',
                        borderRadius: '50%',
                        background: `radial-gradient(circle, ${selectedSomaticEmotion.color}33 0%, transparent 70%)`,
                        border: `2.5px solid ${selectedSomaticEmotion.color}`,
                        boxShadow: `0 0 35px ${selectedSomaticEmotion.color}88, inset 0 0 25px ${selectedSomaticEmotion.color}33`,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: '20px',
                        transform: somaticBreathPhase === 'complete' ? 'scale(1)' : `scale(${currentSomaticPhaseObj?.scale || 1})`,
                        opacity: somaticBreathPhase === 'hold' || somaticBreathPhase === 'holdEmpty' ? 1 : 0.85,
                        transition: `transform ${Math.max(1, currentSomaticPhaseObj?.duration || 2)}s ease-in-out, opacity 0.4s ease`
                      }}>
                        <span style={{ fontSize: '2rem', fontWeight: 900, fontFamily: 'var(--font-mono)', color: 'var(--white-soft)' }}>
                          {somaticBreathPhase === 'complete' ? '✓' : somaticBreathTimer}
                        </span>
                        <span style={{ fontSize: '0.55rem', letterSpacing: '0.1em', color: 'var(--white-dim)', textTransform: 'uppercase', marginTop: '2px' }}>
                          {somaticBreathPhase === 'complete'
                            ? `${totalSomaticCycles}/${totalSomaticCycles}`
                            : `${activeLang.startsWith('en') ? 'Cycle' : 'Ciclo'} ${somaticCycles + 1}/${totalSomaticCycles}`}
                        </span>
                      </div>
                      
                      <div style={{
                        fontSize: '0.85rem',
                        fontWeight: 'bold',
                        color: selectedSomaticEmotion.color,
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                        marginBottom: '8px',
                        minHeight: '24px'
                      }}>
                        {somaticBreathPhase === 'complete'
                          ? (activeLang.startsWith('en') ? '✓ NERVOUS SYSTEM CALIBRATED' : '✓ SISTEMA NERVIOSO CALIBRADO')
                          : (activeLang.startsWith('en') ? currentSomaticPhaseObj?.label_en : currentSomaticPhaseObj?.label)}
                      </div>
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '12px', width: '100%', justifyContent: 'center' }}>
                  <button 
                    className="btn-ghost" 
                    style={{ padding: '8px 16px', fontSize: '0.7rem' }} 
                    onClick={() => {
                      stopSomaticFrequency();
                      setSomaticStep(3);
                    }}
                  >
                    {activeLang.startsWith('en') ? 'Skip and Go to Decree ›' : 'Omitir e Ir al Decreto ›'}
                  </button>
                  {somaticBreathPhase === 'complete' && (
                    <button 
                      className="btn-gold" 
                      style={{ padding: '8px 20px', fontSize: '0.72rem', background: selectedSomaticEmotion.color, color: '#000', boxShadow: 'none' }}
                      onClick={() => setSomaticStep(3)}
                    >
                      {activeLang.startsWith('en') ? 'Next →' : 'Siguiente →'}
                    </button>
                  )}
                </div>

                <div style={{ marginTop: '20px', fontSize: '0.55rem', color: 'var(--white-dim)', fontFamily: 'var(--font-mono)', letterSpacing: '0.05em', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div>{activeLang.startsWith('en') ? 'Binaural Resonance: ' : 'Resonancia Binaural: '}<strong>{selectedSomaticEmotion.frequency} Hz</strong> ({['miedo', 'culpa', 'verguenza', 'dolor', 'apego'].includes(selectedSomaticEmotion.id) ? (activeLang.startsWith('en') ? 'Theta Pulse 6Hz - Release' : 'Pulso Theta 6Hz - Liberación') : (activeLang.startsWith('en') ? 'Alpha Pulse 10Hz - Focus' : 'Pulso Alfa 10Hz - Foco')})</div>
                  <div>{activeLang.startsWith('en') ? 'Acoustic Layer: ' : 'Capa Acústica: '}<strong>{activeLang.startsWith('en') ? 'Deep Brown Noise (Ocean Filter)' : 'Ruido Marrón Profundo (Ocean Filter)'}</strong></div>
                </div>
              </div>
            )}

            {/* STEP 3: DECREE & COMMITMENT */}
            {somaticStep === 3 && selectedSomaticEmotion && (
              <div className="animate-fadeIn" style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '0.52rem', color: 'var(--gold-mid)', letterSpacing: '0.18em', textTransform: 'uppercase', display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                  {activeLang.startsWith('en') ? 'Transmutation Decree' : 'Decreto de Transmutación'}
                </span>

                <div style={{
                  border: '1px solid var(--gold-mid)',
                  background: 'rgba(212, 168, 83, 0.02)',
                  borderRadius: 'var(--radius-md)',
                  padding: '24px 20px',
                  marginBottom: '28px',
                  boxShadow: '0 4px 20px rgba(212, 168, 83, 0.04)'
                }}>
                  <p style={{
                    fontFamily: "var(--font-ui)",
                    fontWeight: 700,
                    fontSize: '1.1rem',
                    color: 'var(--gold-light)',
                    lineHeight: 1.4,
                    margin: 0
                  }}>
                    "{activeLang.startsWith('en') ? selectedSomaticEmotion.decree_en : selectedSomaticEmotion.decree}"
                  </p>
                </div>

                <p style={{ fontSize: '0.78rem', color: 'var(--white-dim)', lineHeight: 1.5, marginBottom: '28px' }}>
                  {lang.startsWith('en')
                    ? 'The internal protector has been heard and reframed. Your nervous system is balanced and your hemispheres synchronized. Dedicate yourself to your work with absolute focus.'
                    : 'El protector interno ha sido escuchado y reencuadrado. Tu sistema nervioso está en equilibrio y tus hemisferios sincronizados. Entrégate a tu labor con foco absoluto.'}
                </p>

                <button
                  onClick={handleSomaticComplete}
                  className="btn-gold card-glow"
                  style={{
                    width: '100%',
                    padding: '16px 20px',
                    fontSize: '0.8rem',
                    letterSpacing: '0.12em',
                    background: 'var(--gold-gradient)',
                    color: '#000',
                    fontWeight: 900
                  }}
                >
                  {lang.startsWith('en') ? '⚜️ SEAL SOVEREIGNTY & START TASK ⚜️' : '⚜️ SELLAR SOBERANÍA E INICIAR TAREA ⚜️'}
                </button>
              </div>
            )}

          </div>
        </div>
      )}

      {showInfo && createPortal(
        <div 
          onClick={(e) => e.target === e.currentTarget && setShowInfo(false)}
          style={{
            position: 'fixed', inset: 0, zIndex: 9999999,
            background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '20px', animation: 'fadeIn 0.25s', boxSizing: 'border-box'
          }}
        >
          <div style={{
            background: 'var(--black-card)', border: '1.5px solid var(--gold-mid)',
            borderRadius: 'var(--radius-lg)', padding: '20px', maxWidth: '340px', width: '100%',
            maxHeight: '85vh', overflowY: 'auto', boxSizing: 'border-box',
            textAlign: 'center', boxShadow: '0 10px 40px rgba(212,168,83,0.2)',
            display: 'flex', flexDirection: 'column', gap: '10px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2px' }}>
              <Zap size={30} color="#F5D061" />
            </div>
            <h4 style={{ margin: 0, color: 'var(--gold-light)', fontSize: '1.05rem', fontWeight: 800 }}>
              {activeLang.startsWith('en') ? 'Friction Zone' : 'Zona de Fricción'}
            </h4>
            <p style={{ fontSize: '0.68rem', color: 'var(--white-dim)', fontStyle: 'italic', margin: 0 }}>
              {activeLang.startsWith('en') 
                ? 'Your high-resistance arena to conquer avoidance.' 
                : 'Tu arena de alta resistencia para conquistar la evitación.'}
            </p>
            <div style={{ textAlign: 'left', fontSize: '0.72rem', color: 'var(--white-soft)', lineHeight: 1.45, margin: '6px 0', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <p style={{ margin: 0, display: 'flex', alignItems: 'flex-start', gap: '6px' }}><Zap size={13} color="#D4AF37" style={{ flexShrink: 0, marginTop: '3px' }} /> <span><strong>{activeLang.startsWith('en') ? 'Avoidance List:' : 'Lista de Evitación:'}</strong> {activeLang.startsWith('en') ? 'Declare the task you are dreading the most. Stare at the resistance and crush it.' : 'Declara la tarea que más pereza o resistencia te genera. Mírala de frente y destrúyela.'}</span></p>
              <p style={{ margin: 0, display: 'flex', alignItems: 'flex-start', gap: '6px' }}><Zap size={13} color="#D4AF37" style={{ flexShrink: 0, marginTop: '3px' }} /> <span><strong>{activeLang.startsWith('en') ? 'Somatic Chamber:' : 'Cámara Somática:'}</strong> {activeLang.startsWith('en') ? 'Breathe and transmute somatic fear, shame, or guilt into pure action.' : 'Respira y transmuta la parálisis somática (miedo, vergüenza, culpa) en pura acción.'}</span></p>
              <p style={{ margin: 0, display: 'flex', alignItems: 'flex-start', gap: '6px' }}><Zap size={13} color="#D4AF37" style={{ flexShrink: 0, marginTop: '3px' }} /> <span><strong>{activeLang.startsWith('en') ? 'Honesty Audit:' : 'Auditoría de Honestidad:'}</strong> {activeLang.startsWith('en') ? 'Log the mental blockages holding you back. Awareness is the first step.' : 'Registra tus tipos de bloqueo y audita tu avance con honestidad brutal.'}</span></p>
            </div>
            <button 
              onClick={() => setShowInfo(false)} 
              className="btn-gold card-glow"
              style={{
                width: '100%', padding: '10px', borderRadius: 'var(--radius-md)',
                background: 'var(--gold-gradient)', border: 'none', color: '#000',
                fontWeight: 900, fontSize: '0.72rem', letterSpacing: '0.1em', cursor: 'pointer'
              }}
            >
              {activeLang.startsWith('en') ? 'UNDERSTOOD' : 'ENTENDIDO'}
            </button>
          </div>
        </div>,
        document.body
      )}

    </div>
  );
}
