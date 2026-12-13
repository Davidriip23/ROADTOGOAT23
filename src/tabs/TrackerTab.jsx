import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { optimizeIdentityDeclaration } from '../utils/gemini.js';
import { CheckCircle2, Target, Brain, Dumbbell, Trash2, ChevronDown, ChevronUp, Shield, Sparkles, BookOpen, Settings, PenLine, X, Compass, Scale, Landmark, Swords, Zap, Flame, Feather } from 'lucide-react';
import { phases, quotes } from '../data/phases.js';
import { readHistory, getTodayKey } from '../hooks/useLocalStorage.js';
import { habitCatalog } from '../data/habitCatalog.js';
import { t } from '../data/translations.js';

import { useRTGStore, selectCurrentPhaseHabits, selectProgress, selectExcellentDays, selectIsReadyForNextPhase } from '../store/useRTGStore.js';
import Celebration100 from '../components/Celebration100.jsx';
import { SpecGoalsTodayQuickCard } from '../components/SpecGoalsModule.jsx';
import {
  canActivateHabit,
  getMinimumVersion,
  countRestDaysInWeek,
  getWhiteElephantSuggestions,
  evaluateLowStreakMode,
  getVisibleTodayHabits
} from '../utils/abiTrackerEngine.js';

const HABIT_EXAMPLES_ES = {
  h0_gratitud: "El hombre que agradece al despertar gobierna su mente y atrae abundancia.",
  p_gratitud: "El hombre que agradece al despertar gobierna su mente y atrae abundancia.",
  h4: "El hombre que calibra su visión antes del caos lidera su propio destino.",
  p_calibracion: "El hombre que calibra su visión antes del caos lidera su propio destino.",
  p_lectura: "El hombre que devora páginas a diario forja sabiduría invencible.",
  p_journaling: "El hombre que audita sus pensamientos en papel domina sus impulsos.",
  p_nophone: "El hombre que no toca su teléfono en la primera hora preserva su soberanía.",
  h1: "El hombre que hidrata su templo desde el alba enciende su máxima claridad.",
  p_hidratacion: "El hombre que hidrata su templo desde el alba enciende su máxima claridad.",
  h2: "El hombre que domina su respiración somete la ansiedad y eleva su energía.",
  p_respiracion: "El hombre que domina su respiración somete la ansiedad y eleva su energía.",
  h9: "El hombre que entrena con rigor forja un cuerpo que no sabe rendirse.",
  p_fisico: "El hombre que entrena con rigor forja un cuerpo que no sabe rendirse.",
  p_coldshower: "El hombre que abraza el frío voluntario templa una voluntad de acero.",
  p_fuel: "El hombre que elimina el azúcar y la comida chatarra respeta su biología.",
  h3: "El hombre que rechaza la dopamina barata conserva el hambre de grandeza.",
  p_dopamina: "El hombre que rechaza la dopamina barata conserva el hambre de grandeza.",
  h5: "El hombre que ejecuta sin distracciones construye en 1 año lo que otros en 10.",
  p_deepwork: "El hombre que ejecuta sin distracciones construye en 1 año lo que otros en 10.",
  h6: "El hombre que vigila cada centavo edifica un imperio financiero libre.",
  p_finanzas: "El hombre que vigila cada centavo edifica un imperio financiero libre.",
  h0_5am: "El hombre que conquista el amanecer a las 5 AM ya va 3 horas adelante del mundo.",
  p_5am: "El hombre que conquista el amanecer a las 5 AM ya va 3 horas adelante del mundo.",
  h8: "El hombre que trabaja en su visión a diario trasciende y deja un legado.",
  p_imperio: "El hombre que trabaja en su visión a diario trasciende y deja un legado.",
  h10: "El hombre que opera bajo el estándar GOAT no negocia su excelencia."
};

const HABIT_EXAMPLES_EN = {
  h0_gratitud: "The man who gives thanks at dawn masters his mind and attracts abundance.",
  p_gratitud: "The man who gives thanks at dawn masters his mind and attracts abundance.",
  h4: "The man who calibrates his vision before chaos leads his own destiny.",
  p_calibracion: "The man who calibrates his vision before chaos leads his own destiny.",
  p_lectura: "The man who reads daily forges invincible wisdom.",
  p_journaling: "The man who audits his thoughts on paper masters his impulses.",
  p_nophone: "The man who avoids his screen in the first hour preserves his sovereignty.",
  h1: "The man who hydrates his temple from dawn ignites his peak clarity.",
  p_hidratacion: "The man who hydrates his temple from dawn ignites his peak clarity.",
  h2: "The man who governs his breath subdues anxiety and raises his energy.",
  p_respiracion: "The man who governs his breath subdues anxiety and raises his energy.",
  h9: "The man who trains with rigor forges a body that refuses to surrender.",
  p_fisico: "The man who trains with rigor forges a body that refuses to surrender.",
  p_coldshower: "The man who embraces voluntary cold tempers an iron will.",
  p_fuel: "The man who eliminates sugar and junk food honors his biology.",
  h3: "The man who rejects cheap dopamine preserves his hunger for greatness.",
  p_dopamina: "The man who rejects cheap dopamine preserves his hunger for greatness.",
  h5: "The man who executes without distractions builds in 1 year what others do in 10.",
  p_deepwork: "The man who executes without distractions builds in 1 year what others do in 10.",
  h6: "The man who manages every penny builds a sovereign financial empire.",
  p_finanzas: "The man who manages every penny builds a sovereign financial empire.",
  h0_5am: "The man who conquers the 5 AM dawn moves 3 hours ahead of the world.",
  p_5am: "The man who conquers the 5 AM dawn moves 3 hours ahead of the world.",
  h8: "The man who builds his vision daily leaves an everlasting legacy.",
  p_imperio: "The man who builds his vision daily leaves an everlasting legacy.",
  h10: "The man who operates at the elite GOAT standard never compromises."
};

export default function TrackerTab() {
  const habitsStatus = useRTGStore(state => state.habitsStatus);
  const toggleHabit = useRTGStore(state => state.toggleHabit);
  const currentPhase = useRTGStore(state => state.currentPhase);
  const setCurrentPhase = useRTGStore(state => state.setCurrentPhase);
  const commitmentInterval = useRTGStore(state => state.commitmentInterval);
  const setCommitmentInterval = useRTGStore(state => state.setCommitmentInterval);
  const activeHabitsIds = useRTGStore(state => state.activeHabitsIds);
  const setActiveHabitsIds = useRTGStore(state => state.setActiveHabitsIds);
  const customHabits = useRTGStore(state => state.customHabits);
  const addCustomHabit = useRTGStore(state => state.addCustomHabit);
  const removeCustomHabit = useRTGStore(state => state.removeCustomHabit);
  const lang = useRTGStore(state => state.lang);
  const [showInfo, setShowInfo] = useState(false);
  const theme = useRTGStore(state => state.theme);
  const geminiApiKey = useRTGStore(state => state.geminiApiKey);
  const haptic = useRTGStore(state => state.haptic);
  const ikigaiMap = useRTGStore(state => state.ikigaiMap);
  const identityDeclarations = useRTGStore(state => state.identityDeclarations);
  const setIdentityDeclaration = useRTGStore(state => state.setIdentityDeclaration);
  const setActiveTab = useRTGStore(state => state.setActiveTab);

  // Protocolo ABI store hooks
  const abiSettings = useRTGStore(state => state.abiSettings);
  const updateAbiSettings = useRTGStore(state => state.updateAbiSettings);
  const abiHabitMeta = useRTGStore(state => state.abiHabitMeta) || {};
  const updateAbiHabitMeta = useRTGStore(state => state.updateAbiHabitMeta);
  const abiCheckins = useRTGStore(state => state.abiCheckins) || {};
  const setHabitCheckinState = useRTGStore(state => state.setHabitCheckinState);
  const recordAbiReview = useRTGStore(state => state.recordAbiReview);
  const [abiLimitMsg, setAbiLimitMsg] = useState('');
  const [showElephantReview, setShowElephantReview] = useState(false);
  const [editingMinId, setEditingMinId] = useState(null);
  const [tempMinText, setTempMinText] = useState('');

  // Derived selectors
  const progress = useRTGStore(selectProgress);
  const excellentDays = useRTGStore(selectExcellentDays);
  const isReadyForNextPhase = useRTGStore(selectIsReadyForNextPhase);
  const currentPhaseHabits = useRTGStore(selectCurrentPhaseHabits);

  const today = new Date();
  const currentDay = today.getDate();

  // Obtener índice de cita basado en el día actual del año
  const start = new Date(today.getFullYear(), 0, 0);
  const diff = today - start;
  const oneDay = 1000 * 60 * 60 * 24;
  const quoteIndex = Math.floor(diff / oneDay);

  const handleToggleHabit = (id) => {
    if (haptic && typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([12]);
    }
    toggleHabit(id);
  };

  const handleOptimizeIdentity = async () => {
    if (!tempIdentity.trim()) return;
    try {
      const opt = await optimizeIdentityDeclaration(tempIdentity, geminiApiKey, lang || 'es');
      setTempIdentity(opt);
    } catch (err) {
      console.warn(err);
    }
  };

  const [sealedAnimationId, setSealedAnimationId] = useState(null);

  const handleSealIdentity = (habitId) => {
    if (!tempIdentity.trim()) return;
    setIdentityDeclaration(habitId, tempIdentity.trim());
    setSealedAnimationId(habitId);
    setTimeout(() => setSealedAnimationId(null), 2000);
  };
  const [expandedHabit, setExpandedHabit] = useState(null);
  const [tempIdentity, setTempIdentity] = useState('');
  const [newHabitText, setNewHabitText] = useState('');
  
  // Celebration for 100% completion
  const show100Celebration = useRTGStore(state => state.show100Celebration);
  const setShow100Celebration = useRTGStore(state => state.setShow100Celebration);
  const lastProgressRef = useRef(progress);

  useEffect(() => {
    if (progress === 100 && lastProgressRef.current < 100) {
      setShow100Celebration(true);
    }
    lastProgressRef.current = progress;
  }, [progress]);

  // Mission/Habit Notes
  const [editingNoteHabit, setEditingNoteHabit] = useState(null);
  const [noteText, setNoteText] = useState('');
  const todayDateStr = getTodayKey().replace('rtg_day_', '');
  const missionNotes = useRTGStore(state => state.missionNotes);
  const saveMissionNote = useRTGStore(state => state.saveMissionNote);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        if (showInfo) setShowInfo(false);
        else if (editingNoteHabit) setEditingNoteHabit(null);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [showInfo, editingNoteHabit]);
  
  // Control de panel de configuración del Arsenal
  const [arsenalExpanded, setArsenalExpanded] = useState(false);
  const [expandedArsenalCat, setExpandedArsenalCat] = useState(null);


  const txt = t(lang, 'tracker');

  const history = readHistory();

  const safeIndex = typeof quoteIndex === 'number' && !isNaN(quoteIndex) ? quoteIndex : 0;
  
  // Detección de Ciclo de Caída para inyectar cita estoica dura y resiliente
  const hasFallingCycle = () => {
    const closedDays = Object.keys(history)
      .map(key => ({ dateStr: key, ...history[key] }))
      .filter(d => d.closed)
      .sort((a, b) => b.dateStr.localeCompare(a.dateStr));
    if (closedDays.length < 2) return false;
    return closedDays[0].progress < 50 && closedDays[1].progress < 50;
  };

  const fallingQuotes = lang.startsWith('en') ? [
    { text: "What is it that dejects you? Pain is proof that you are alive. Fire tempers steel, difficulty forges the sovereign. Rise immediately.", author: "Marcus Aurelius" },
    { text: "Do not surrender. Accept your temporary weakness only to convert it into absolute strength. The fall does not define a man, but his reconstruction.", author: "Seneca" },
    { text: "You have faltered in your discipline. Your mental empire cracks. Seek no excuses, assume control right now.", author: "Epictetus" }
  ] : [
    { text: "¿Qué es entonces lo que te abate? El dolor es una prueba de que estás vivo. El fuego templa el acero, la dificultad forja al soberano. Levántate de inmediato.", author: "Marco Aurelio" },
    { text: "No te rindas. Acepta tu debilidad temporal solo para convertirla en fuerza absoluta. La caída no define al hombre, sino su reconstrucción.", author: "Séneca" },
    { text: "Has vacilado en la disciplina. Tu imperio mental se agrieta. No busques excusas, asume el control ahora mismo.", author: "Epicteto" }
  ];

  const q = hasFallingCycle()
    ? fallingQuotes[safeIndex % fallingQuotes.length]
    : (quotes[safeIndex % quotes.length] || quotes[0]);

  const intervals = [
    { days: 21, label: lang.startsWith('en') ? 'INITIATION' : 'INICIACIÓN', sub: '21D' },
    { days: 66, label: lang.startsWith('en') ? 'VETERAN' : 'VETERANO', sub: '66D' },
    { days: 90, label: lang.startsWith('en') ? 'GOAT' : 'GOAT', sub: '90D' },
  ];

  const compactRingR = 23;
  const ringCirc = 2 * Math.PI * compactRingR;
  const ringOffset = ringCirc * (1 - progress / 100);
  const ringColor = progress >= 80 ? '#6EE7B7' : progress >= 50 ? '#D4A853' : '#FB7185';



  // Categorías
  const categories = [
    { id: 'mind', label: lang.startsWith('en') ? "Mind & Spirit" : "Mente & Espíritu", icon: <Brain size={15} color="var(--violet-elite)" />, color: "var(--violet-elite)" },
    { id: 'body', label: lang.startsWith('en') ? "Body & Physiology" : "Cuerpo & Fisiología", icon: <Zap size={15} color="#10B981" />, color: "#10B981" },
    { id: 'empire', label: lang.startsWith('en') ? "Empire & Legacy" : "Imperio & Legado", icon: <Flame size={15} color="var(--gold-mid)" />, color: "var(--gold-mid)" },
    { id: 'custom', label: lang.startsWith('en') ? "My Custom Disciplines" : "Mis Custom Disciplinas", icon: <Shield size={15} color="var(--white-soft)" />, color: "var(--white-soft)" }
  ];

  // Regla de foco ABI (5/25 adaptada: ningún hábito forzado; tope duro configurable 1..5)
  const coreLockedIds = [];

  const toggleActiveHabit = (id) => {
    if (activeHabitsIds.includes(id)) {
      if (activeHabitsIds.length <= 1) return;
      setActiveHabitsIds(prev => prev.filter(x => x !== id));
      updateAbiHabitMeta(id, { status: 'backlog' });
      setAbiLimitMsg('');
      if (habitsStatus[id]) {
        setHabitCheckinState(id, null);
      }
    } else {
      const gate = canActivateHabit(activeHabitsIds, abiSettings, lang || 'es');
      if (!gate.allowed) {
        setAbiLimitMsg(gate.message);
        return;
      }
      setAbiLimitMsg('');
      updateAbiHabitMeta(id, { status: 'active' });
      setActiveHabitsIds(prev => [...prev, id]);
    }
  };

  // Filtrar hábitos visibles en Hoy bajo Protocolo ABI (oculta Lista B y reduce a 1 hábito ancla en Modo Mala Racha)
  const visibleTodayHabits = getVisibleTodayHabits(currentPhaseHabits, abiHabitMeta, abiSettings);
  const todayCheckinMap = abiCheckins[todayDateStr] || {};
  const restUsedThisWeek = countRestDaysInWeek(abiCheckins, null, todayDateStr);
  const elephantSuggestions = getWhiteElephantSuggestions({
    activeHabits: currentPhaseHabits,
    checkinsByDate: abiCheckins,
    abiMeta: abiHabitMeta,
    settings: abiSettings,
    todayDateStr
  });
  const lowStreakEval = evaluateLowStreakMode({
    checkinsByDate: abiCheckins,
    historyByDate: history,
    settings: abiSettings,
    todayDateStr
  });

  // Agrupar hábitos activos visibles por categoría para mostrarlos en el tracker
  const groupedActiveHabits = categories.reduce((acc, cat) => {
    acc[cat.id] = visibleTodayHabits.filter(h => {
      if (cat.id === 'custom') return h.isCustom;
      const original = habitCatalog.find(x => x.id === h.id);
      return original && original.cat === cat.id;
    });
    return acc;
  }, {});

  return (
    <div className="animate-fadeUp" style={{ padding: '0 20px 20px' }}>
      
      {/* 1. Cabecera Unificada Compacta */}
      <div id="tracker-header" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '12px', gap: '2px' }}>
        <h3 
          className="display-lg" 
          onClick={() => setShowInfo(true)}
          style={{ color: 'var(--gold-light)', textAlign: 'center', margin: 0, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
          title={lang.startsWith('en') ? 'Click for info' : 'Clic para info'}
        >
          <Target size={22} color="var(--gold-mid)" />
          <span>{lang.startsWith('en') ? 'Discipline Tracker' : 'Tracker de Disciplina'}</span>
        </h3>
        <p className="label" style={{ color: 'var(--white-dim)', textAlign: 'center', margin: 0 }}>
          {lang.startsWith('en') ? 'DAILY FORGE' : 'FORJA DIARIA'}
        </p>
      </div>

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
              <Target size={32} color="var(--gold-mid)" />
            </div>
            <h4 style={{ margin: 0, color: 'var(--gold-light)', fontSize: '1.05rem', fontWeight: 800 }}>
              {lang.startsWith('en') ? 'Discipline Tracker' : 'Tracker de Disciplina'}
            </h4>
            <p style={{ fontSize: '0.68rem', color: 'var(--white-dim)', fontStyle: 'italic', margin: 0 }}>
              {lang.startsWith('en') 
                ? 'Your daily forge to build sovereign consistency.' 
                : 'Tu yunque diario para construir consistencia soberana.'}
            </p>
            <div style={{ textAlign: 'left', fontSize: '0.72rem', color: 'var(--white-soft)', lineHeight: 1.45, margin: '6px 0', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <p style={{ margin: 0 }}>⚡ <strong>{lang.startsWith('en') ? 'Elite Day:' : 'Día de Élite:'}</strong> {lang.startsWith('en') ? 'Complete 80% or more of your active non-negotiable habits to register a victory.' : 'Completa el 80% o más de tus hábitos activos para calificar la jornada como Día Élite.'}</p>
              <p style={{ margin: 0 }}>⚡ <strong>{lang.startsWith('en') ? 'Streak Engine:' : 'Streak Engine:'}</strong> {lang.startsWith('en') ? 'Maintain your daily streak. Missing non-negotiable habits resets your streak to 0.' : 'Mantén tu racha. Fallar en tus hábitos no negociables reinicia tu racha a 0.'}</p>
              <p style={{ margin: 0 }}>⚡ <strong>{lang.startsWith('en') ? 'Custom Habits:' : 'Hábitos Personalizados:'}</strong> {lang.startsWith('en') ? 'Add your own dynamic habits to customize your alignment path.' : 'Agrega tus propios hábitos dinámicos para calibrar tu camino de alineación.'}</p>
            </div>
            <button 
              type="button"
              onClick={(e) => { e.stopPropagation(); setShowInfo(false); }} 
              className="btn-gold card-glow"
              style={{
                width: '100%', padding: '10px', borderRadius: 'var(--radius-md)',
                background: 'var(--gold-gradient)', border: 'none', color: '#0B0B0D',
                fontWeight: 900, fontSize: '0.72rem', letterSpacing: '0.1em', cursor: 'pointer',
                pointerEvents: 'auto', position: 'relative', zIndex: 2
              }}
            >
              {lang.startsWith('en') ? 'UNDERSTOOD' : 'ENTENDIDO'}
            </button>
          </div>
        </div>,
        document.body
      )}

      {/* 2. Barra Horizontal Compacta de Progreso (56x56 SVG ring + Fase + F1/F2/F3 + Ajustar Arsenal inline) */}
      <div
        id="tracker-progress"
        className="card"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '10px 14px',
          marginBottom: '14px',
          border: '1px solid rgba(212,168,83,0.22)',
          flexWrap: 'wrap'
        }}
      >
        {!abiSettings?.low_streak_mode && (
          <svg width="56" height="56" viewBox="0 0 56 56" style={{ flexShrink: 0 }}>
            <circle cx="28" cy="28" r={compactRingR} fill="none" stroke="var(--black-border)" strokeWidth="4.5" />
            <circle
              cx="28"
              cy="28"
              r={compactRingR}
              fill="none"
              stroke={ringColor}
              strokeWidth="4.5"
              strokeDasharray={ringCirc}
              strokeDashoffset={ringOffset}
              strokeLinecap="round"
              transform="rotate(-90 28 28)"
              style={{ transition: 'stroke-dashoffset 0.9s cubic-bezier(.22,1,.36,1), stroke 0.6s' }}
            />
            <text x="28" y="31" textAnchor="middle" fill={ringColor} fontSize="11.5" fontWeight="800" fontFamily="var(--font-mono)">
              {progress}%
            </text>
          </svg>
        )}
        <div style={{ flex: 1, minWidth: '140px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '4px' }}>
            <p style={{ margin: 0, fontSize: '0.84rem', fontWeight: 800, color: 'var(--white-soft)', lineHeight: 1.2 }}>
              {phases[currentPhase].title}
            </p>
            <span style={{ fontSize: '0.55rem', color: 'var(--white-dim)', fontFamily: 'var(--font-mono)' }}>
              {lang.startsWith('en') ? 'DAY' : 'DÍA'} {currentDay}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }}>
            {[1, 2, 3].map(p => (
              <button
                key={p}
                type="button"
                className={`btn-tab ${currentPhase === p ? 'active' : ''}`}
                onClick={() => setCurrentPhase(p)}
                style={{ padding: '4px 9px', fontSize: '0.6rem', flex: '0 0 auto', minWidth: 'auto' }}
              >
                F{p}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setArsenalExpanded(prev => {
                  const next = !prev;
                  if (next) {
                    setTimeout(() => document.getElementById('tracker-arsenal-panel')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 60);
                  }
                  return next;
                });
              }}
              style={{
                marginLeft: 'auto',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '4px 10px',
                borderRadius: '99px',
                border: arsenalExpanded ? '1px solid var(--gold-mid)' : '1px solid var(--black-border)',
                background: arsenalExpanded ? 'rgba(212,168,83,0.14)' : 'rgba(255,255,255,0.03)',
                color: 'var(--gold-light)',
                fontSize: '0.6rem',
                fontWeight: 800,
                cursor: 'pointer'
              }}
            >
              <Settings size={12} />
              <span>{lang.startsWith('en') ? 'Adjust Arsenal' : 'Ajustar Arsenal'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. BITÁCORA OPERATIVA INMEDIATAMENTE VISIBLE ABOVE THE FOLD */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <span className="label" style={{ color: 'var(--gold-mid)', fontSize: '0.62rem', letterSpacing: '0.1em', fontWeight: 800 }}>
          {txt.operational_log || 'BITÁCORA OPERATIVA'}
        </span>
        <span style={{ fontSize: '0.58rem', color: 'var(--white-dim)' }}>
          {visibleTodayHabits.filter(h => habitsStatus[h.id]).length}/{visibleTodayHabits.length} {lang.startsWith('en') ? 'completed' : 'activos hoy'}
        </span>
      </div>

      <div id="tracker-habits" style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
        {categories.map(cat => {
          const habits = groupedActiveHabits[cat.id] || [];
          if (habits.length === 0) return null;

          const glowStyles = {
            mind: {
              border: '1px solid rgba(167, 139, 250, 0.22)',
              boxShadow: '0 0 20px rgba(167, 139, 250, 0.04)',
              background: 'radial-gradient(circle at top right, rgba(167, 139, 250, 0.03), var(--black-card))'
            },
            discipline: {
              border: '1px solid rgba(239, 68, 68, 0.22)',
              boxShadow: '0 0 20px rgba(239, 68, 68, 0.04)',
              background: 'radial-gradient(circle at top right, rgba(239, 68, 68, 0.03), var(--black-card))'
            },
            health: {
              border: '1px solid rgba(16, 185, 129, 0.22)',
              boxShadow: '0 0 20px rgba(16, 185, 129, 0.04)',
              background: 'radial-gradient(circle at top right, rgba(16, 185, 129, 0.03), var(--black-card))'
            },
            empire: {
              border: '1px solid rgba(212, 168, 83, 0.22)',
              boxShadow: '0 0 20px rgba(212, 168, 83, 0.04)',
              background: 'radial-gradient(circle at top right, rgba(212, 168, 83, 0.03), var(--black-card))'
            },
            custom: {
              border: theme === 'light' ? '1px solid var(--black-border)' : '1px solid rgba(240, 237, 232, 0.15)',
              boxShadow: theme === 'light' ? 'none' : '0 0 20px rgba(240, 237, 232, 0.03)',
              background: 'radial-gradient(circle at top right, rgba(240, 237, 232, 0.02), var(--black-card))'
            }
          };

          const activeStyle = glowStyles[cat.id] || {
            background: 'rgba(255,255,255,0.01)', 
            border: '1px solid var(--black-border)'
          };

          return (
            <div 
              key={cat.id} 
              style={{ 
                ...activeStyle,
                borderRadius: 'var(--radius-lg)',
                padding: '14px 16px',
                boxSizing: 'border-box',
                transition: 'all 0.3s ease'
              }}
            >
              {/* Encabezado de la Categoría */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', borderBottom: theme === 'light' ? '1px solid var(--black-border)' : '1px solid rgba(255,255,255,0.03)', paddingBottom: '8px' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center' }}>{cat.icon}</span>
                <span style={{ fontSize: '0.76rem', fontWeight: 900, color: cat.color, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                  {cat.label}
                </span>
                <span style={{ fontSize: '0.62rem', color: 'var(--white-dim)', marginLeft: 'auto', background: theme === 'light' ? 'var(--black-rich)' : 'rgba(255,255,255,0.03)', padding: '2px 8px', borderRadius: 'var(--radius-md)' }}>
                  {habits.filter(h => habitsStatus[h.id]).length} / {habits.length}
                </span>
              </div>

              {/* Lista de Hábitos de la Categoría */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {habits.map(h => (
                  <div 
                    key={h.id} 
                    className={`habit-card ${habitsStatus[h.id] ? 'completed' : ''}`}
                    style={{
                      background: habitsStatus[h.id] ? 'rgba(212,168,83,0.03)' : 'var(--black-card)',
                      border: habitsStatus[h.id] ? '1px solid rgba(212,168,83,0.3)' : '1px solid var(--black-border)',
                      padding: '12px 14px',
                      borderRadius: 'var(--radius-md)',
                      boxSizing: 'border-box',
                      transition: 'all 0.3s'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifySelf: 'stretch', justifyContent: 'space-between', width: '100%' }}>
                      <div 
                        style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, cursor: 'pointer' }}
                        onClick={() => {
                          if (expandedHabit === h.id) {
                            setExpandedHabit(null);
                          } else {
                            setExpandedHabit(h.id);
                            setTempIdentity(identityDeclarations?.[h.id] || '');
                          }
                        }}
                      >
                        <span style={{ fontSize: '1.35rem', flexShrink: 0 }}>{h.icon}</span>
                        <div>
                          <p style={{ margin: 0, fontWeight: 700, fontSize: '0.88rem', color: habitsStatus[h.id] ? 'var(--gold-mid)' : 'var(--white-soft)' }}>
                            {h.name}
                          </p>
                          <p style={{ margin: '3px 0 0 0', fontSize: '0.68rem', color: '#6EE7B7', fontWeight: 600 }}>
                            ⚡ {lang.startsWith('en') ? '2-min minimum:' : 'Versión 2 min:'} {getMinimumVersion(h, abiHabitMeta, lang || 'es')}
                          </p>
                          {!abiSettings?.low_streak_mode && (
                            <p style={{ margin: '2px 0 0 0', fontSize: '0.7rem', color: 'var(--gold-mid)', fontStyle: 'italic', fontWeight: 300, opacity: identityDeclarations?.[h.id] ? 1 : 0.75 }}>
                              "{identityDeclarations?.[h.id] || (
                                (lang || 'es').startsWith('en') 
                                  ? HABIT_EXAMPLES_EN[h.id] || `The man who practices "${h.name}" daily forges his sovereignty.`
                                  : HABIT_EXAMPLES_ES[h.id] || `El hombre que practica "${h.name}" a diario forja su propia disciplina y destino.`
                              )}"
                            </p>
                          )}
                          <p style={{ margin: 0, fontSize: '0.62rem', color: 'var(--white-dim)', marginTop: '2px' }}>
                            {expandedHabit === h.id ? (txt.ver_menos || 'Ver menos ▲') : (txt.ver_protocolo || 'Ver protocolo ▼')}
                          </p>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                        {h.isCustom && removeCustomHabit && (
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              const confirmMsg = txt.confirm_delete_custom ? txt.confirm_delete_custom.replace('{name}', h.name) : `¿Seguro que deseas eliminar la disciplina "${h.name}"?`;
                              if (confirm(confirmMsg)) {
                                removeCustomHabit(h.id);
                              }
                            }} 
                            style={{ 
                              background: 'none', 
                              border: 'none', 
                              color: 'var(--red-alert)', 
                              cursor: 'pointer', 
                              opacity: 0.6, 
                              padding: '8px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              borderRadius: '50%',
                              transition: 'all 0.25s ease'
                            }}
                            onMouseEnter={e => e.currentTarget.style.opacity = 1}
                            onMouseLeave={e => e.currentTarget.style.opacity = 0.6}
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                        
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            const existingNote = missionNotes[`${h.id}_${todayDateStr}`] || '';
                            setNoteText(existingNote);
                            setEditingNoteHabit(h);
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: missionNotes[`${h.id}_${todayDateStr}`] ? 'var(--gold-mid)' : 'var(--white-dim)',
                            cursor: 'pointer',
                            opacity: missionNotes[`${h.id}_${todayDateStr}`] ? 1 : 0.6,
                            padding: '8px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            borderRadius: '50%',
                            transition: 'all 0.25s ease'
                          }}
                          title={lang.startsWith('en') ? 'Add reflection' : 'Añadir reflexión'}
                          onMouseEnter={e => e.currentTarget.style.opacity = 1}
                          onMouseLeave={e => e.currentTarget.style.opacity = missionNotes[`${h.id}_${todayDateStr}`] ? 1 : 0.6}
                        >
                          <PenLine size={15} />
                        </button>

                        <button 
                          onClick={() => handleToggleHabit(h.id)}
                          style={{
                            width: '40px', height: '40px', borderRadius: '50%',
                            background: habitsStatus[h.id] ? 'rgba(212,168,83,0.15)' : (theme === 'light' ? 'rgba(164, 120, 42, 0.05)' : 'rgba(255,255,255,0.03)'),
                            border: habitsStatus[h.id] ? '2px solid var(--gold-mid)' : (theme === 'light' ? '2px solid var(--black-border)' : '2px solid rgba(255,255,255,0.08)'),
                            cursor: 'pointer', transition: 'all 0.3s', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            boxShadow: habitsStatus[h.id] ? '0 0 10px rgba(212,168,83,0.15)' : 'none'
                          }}
                        >
                          <CheckCircle2 size={22} 
                            fill={habitsStatus[h.id] ? 'var(--gold-mid)' : 'transparent'} 
                            color={habitsStatus[h.id] ? '#1E1C18' : (theme === 'light' ? 'var(--white-dim)' : 'rgba(255,255,255,0.15)')} 
                          />
                        </button>
                      </div>
                    </div>

                    {/* Botonera rápida ABI: Hecho / Mínimo (2 min) / Descanso (sin romper racha) / Omitir */}
                    <div style={{ display: 'flex', gap: '6px', marginTop: '10px', flexWrap: 'wrap' }}>
                      {[
                        { st: 'done', label: lang.startsWith('en') ? '✓ Done' : '✓ Completo', col: '#34D399' },
                        { st: 'minimum', label: lang.startsWith('en') ? '⚡ 2-Min' : '⚡ Mínimo 2m', col: 'var(--gold-mid)' },
                        { st: 'rest', label: lang.startsWith('en') ? '🌙 Rest' : '🌙 Descanso', col: '#60A5FA' },
                        { st: 'skipped', label: lang.startsWith('en') ? 'Skip' : 'Saltar hoy', col: 'var(--white-dim)' }
                      ].map(opt => {
                        const curSt = todayCheckinMap[h.id] || (habitsStatus[h.id] ? 'done' : null);
                        const isSel = curSt === opt.st;
                        const restBlocked = opt.st === 'rest' && !isSel && restUsedThisWeek >= (abiSettings?.rest_days_per_week ?? 1);
                        return (
                          <button
                            key={opt.st}
                            type="button"
                            disabled={restBlocked}
                            onClick={() => setHabitCheckinState(h.id, isSel ? null : opt.st)}
                            style={{
                              minHeight: '32px',
                              padding: '4px 10px',
                              borderRadius: '99px',
                              border: isSel ? `1px solid ${opt.col}` : '1px solid var(--black-border)',
                              background: isSel ? 'rgba(212,168,83,0.14)' : 'transparent',
                              color: restBlocked ? '#555' : (isSel ? opt.col : 'var(--white-dim)'),
                              fontSize: '0.6rem',
                              fontWeight: isSel ? 800 : 600,
                              cursor: restBlocked ? 'not-allowed' : 'pointer'
                            }}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        onClick={() => {
                          setEditingMinId(editingMinId === h.id ? null : h.id);
                          setTempMinText(getMinimumVersion(h, abiHabitMeta, lang || 'es'));
                        }}
                        style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'var(--white-dim)', fontSize: '0.58rem', cursor: 'pointer', textDecoration: 'underline' }}
                      >
                        {lang.startsWith('en') ? 'Edit 2m' : 'Editar 2m'}
                      </button>
                    </div>

                    {editingMinId === h.id && (
                      <div style={{ display: 'flex', gap: '6px', marginTop: '8px' }}>
                        <input
                          type="text"
                          value={tempMinText}
                          onChange={e => setTempMinText(e.target.value)}
                          className="input-luxury"
                          style={{ flex: 1, padding: '6px 10px', fontSize: '0.72rem' }}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            updateAbiHabitMeta(h.id, { minimum_version: tempMinText.trim() });
                            setEditingMinId(null);
                          }}
                          className="btn-gold"
                          style={{ padding: '0 12px', fontSize: '0.65rem' }}
                        >
                          OK
                        </button>
                      </div>
                    )}

                    {/* Protocolo expandible */}
                    {expandedHabit === h.id && h.details && (
                      <div className="animate-fadeIn" style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px solid var(--black-border)' }}>
                        {/* Declaración de Identidad */}
                        <div style={{ marginBottom: '12px' }}>
                          <p className="label" style={{ color: 'var(--gold-mid)', marginBottom: '4px', fontSize: '0.58rem' }}>
                            {txt.identity_declaration || 'DECLARACIÓN DE IDENTIDAD'}
                          </p>

                          {identityDeclarations?.[h.id] ? (
                            <div 
                              className={sealedAnimationId === h.id ? "animate-glowPulse" : ""}
                              style={{
                                background: sealedAnimationId === h.id 
                                  ? 'linear-gradient(135deg, rgba(212,168,83,0.2) 0%, rgba(212,168,83,0.05) 100%)'
                                  : 'linear-gradient(135deg, rgba(212,168,83,0.05) 0%, rgba(212,168,83,0.01) 100%)',
                                border: sealedAnimationId === h.id ? '2px solid var(--gold-mid)' : '1px solid rgba(212,168,83,0.2)',
                                borderRadius: 'var(--radius-md)',
                                padding: '12px 14px',
                                textAlign: 'center',
                                boxSizing: 'border-box',
                                boxShadow: sealedAnimationId === h.id ? '0 0 25px rgba(212,168,83,0.4)' : 'none',
                                transition: 'all 0.3s ease'
                              }}
                            >
                              <span style={{ fontSize: '0.55rem', fontWeight: 900, color: 'var(--gold-mid)', letterSpacing: '0.12em', display: 'block', marginBottom: '4px' }}>
                                {sealedAnimationId === h.id ? '✨ ¡DECLARACIÓN SELLADA EN TU CÓDIGO SOBERANO! 🔒' : '🔒 COMPROMISO DE IDENTIDAD SELLADO'}
                              </span>
                              <p style={{ margin: 0, fontSize: '0.8rem', fontStyle: 'italic', color: 'var(--white-soft)', fontFamily: 'Georgia, serif', lineHeight: 1.4 }}>
                                "{identityDeclarations[h.id]}"
                              </p>
                            </div>
                          ) : (
                            <div>
                              <div style={{ display: 'flex', gap: '8px', marginBottom: '6px' }}>
                                <input
                                  type="text"
                                  value={tempIdentity}
                                  onChange={(e) => setTempIdentity(e.target.value.slice(0, 80))}
                                  placeholder={txt.identity_declaration_desc || ((lang || 'es').startsWith('en') ? 'The man who...' : 'El hombre que...')}
                                  className="input-luxury"
                                  style={{
                                    flex: 1,
                                    padding: '8px 12px',
                                    background: 'var(--black-void)',
                                    boxSizing: 'border-box'
                                  }}
                                />
                                <button
                                  onClick={() => handleSealIdentity(h.id)}
                                  className="btn-gold"
                                  style={{ padding: '0 12px', fontSize: '0.62rem', fontWeight: 900, whiteSpace: 'nowrap' }}
                                  disabled={!tempIdentity.trim()}
                                >
                                  SELLAR 🔒
                                </button>
                              </div>
                              
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                                <span 
                                  onClick={() => {
                                    const activeLang = lang || 'es';
                                    const examples = activeLang.startsWith('en') ? HABIT_EXAMPLES_EN : HABIT_EXAMPLES_ES;
                                    const exampleText = examples[h.id] || (activeLang.startsWith('en') 
                                      ? `The man who commits to ${h.name.charAt(0).toLowerCase() + h.name.slice(1)} daily forges his sovereignty.` 
                                      : `El hombre que se compromete a ${h.name.charAt(0).toLowerCase() + h.name.slice(1)} a diario forja su propia disciplina y destino.`);
                                    setTempIdentity(exampleText.slice(0, 80));
                                  }}
                                  style={{ fontSize: '0.58rem', color: 'var(--gold-mid)', cursor: 'pointer', textDecoration: 'underline', opacity: 0.95 }}
                                >
                                  ✨ { (lang || 'es').startsWith('en') ? 'Use Suggestion' : 'Usar sugerencia' }
                                </span>

                                <span 
                                  onClick={handleOptimizeIdentity}
                                  style={{ fontSize: '0.58rem', color: '#A78BFA', cursor: 'pointer', textDecoration: 'underline', opacity: 0.95 }}
                                >
                                  🪄 { (lang || 'es').startsWith('en') ? 'Optimize with AI' : 'Optimizar con IA' }
                                </span>
                              </div>
                            </div>
                          )}
                        </div>

                        <p style={{ fontSize: '0.78rem', color: 'var(--white-dim)', marginBottom: '10px', lineHeight: 1.5 }}>
                          <strong style={{ color: 'var(--gold-mid)' }}>{txt.purpose || 'PROPÓSITO:'}</strong> {h.details.purpose}
                        </p>
                        <p className="label" style={{ color: 'var(--gold-mid)', marginBottom: '4px', fontSize: '0.58rem' }}>{txt.execution_protocol || 'PROTOCOLO DE EJECUCIÓN'}</p>
                        <ul style={{ paddingLeft: '14px', marginBottom: '10px' }}>
                          {h.details.protocol.map((p, i) => (
                            <li key={i} style={{ fontSize: '0.78rem', color: 'var(--white-dim)', marginBottom: '4px', lineHeight: 1.4 }}>{p}</li>
                          ))}
                        </ul>
                        <p className="label" style={{ color: 'var(--red-alert)', marginBottom: '4px', fontSize: '0.58rem' }}>{txt.emergency_rescue || 'EMERGENCIA / RESCATE'}</p>
                        <ul style={{ paddingLeft: '14px', margin: 0 }}>
                          {h.details.rescue.map((r, i) => (
                            <li key={i} style={{ fontSize: '0.78rem', color: 'var(--white-soft)', fontStyle: 'italic', marginBottom: '4px', lineHeight: 1.4 }}>{r}</li>
                          ))}
                        </ul>
                        {missionNotes[`${h.id}_${todayDateStr}`] && (
                          <div style={{
                            marginTop: '12px',
                            padding: '10px 12px',
                            borderRadius: 'var(--radius-sm)',
                            border: '1.5px solid rgba(212,168,83,0.2)',
                            background: 'rgba(212,168,83,0.03)',
                            fontSize: '0.75rem',
                            color: 'var(--white-soft)',
                            lineHeight: 1.4
                          }}>
                            <strong style={{ color: 'var(--gold-mid)' }}>
                              {lang.startsWith('en') ? "TODAY'S NOTE: " : 'NOTA DE HOY: '}
                            </strong>
                            {missionNotes[`${h.id}_${todayDateStr}`]}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* 4. PROTOCOLO ABI: BARRA DE MODO MALA RACHA & REVISIÓN DEL ELEFANTE BLANCO */}
      <div className="card" style={{ padding: '14px 16px', marginBottom: '18px', border: abiSettings?.low_streak_mode ? '1.5px solid #6EE7B7' : '1px solid rgba(212,168,83,0.22)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ flex: '1 1 210px' }}>
            <span style={{ fontSize: '0.6rem', fontWeight: 900, color: abiSettings?.low_streak_mode ? '#6EE7B7' : 'var(--gold-mid)', letterSpacing: '0.1em', textTransform: 'uppercase', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <Scale size={13} color={abiSettings?.low_streak_mode ? '#6EE7B7' : 'var(--gold-mid)'} />
              {abiSettings?.low_streak_mode
                ? (lang.startsWith('en') ? 'LOW-STREAK MODE ACTIVE (1 ANCHOR HABIT)' : 'MODO MALA RACHA ACTIVO · "VÍSTETE PARA LA FIESTA"')
                : (lang.startsWith('en') ? `ABI FOCUS · ${activeHabitsIds.length}/${abiSettings?.max_active || 3} ACTIVE` : `PROTOCOLO ABI · FOCO ${activeHabitsIds.length}/${abiSettings?.max_active || 3} · DESCANSO ${restUsedThisWeek}/${abiSettings?.rest_days_per_week ?? 1} SEM`)}
            </span>
            <span style={{ fontSize: '0.68rem', color: 'var(--white-dim)', display: 'block', marginTop: '3px', lineHeight: 1.4 }}>
              {abiSettings?.low_streak_mode
                ? (lang.startsWith('en')
                    ? '1 anchor habit in 2-minute version. Zero pressure. One small step today is enough.'
                    : 'Un solo hábito ancla en versión de 2 minutos. Sin presión ni culpas: dar un paso hoy basta.')
                : (lang.startsWith('en')
                    ? 'Fewer priorities, 2-min minimum version, weekly rest without breaking streak, and periodic White Elephant cleanup.'
                    : 'Pocas prioridades, versión mínima de 2 min, descanso semanal sin romper racha y auditoría Elefante Blanco para soltar hábitos obsoletos.')}
            </span>
          </div>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setShowElephantReview(!showElephantReview)}
              title={lang.startsWith('en') ? 'Audit and release habits you would no longer choose today' : 'Audita y suelta hábitos que hoy ya no elegirías'}
              style={{
                minHeight: '34px',
                padding: '5px 10px',
                borderRadius: '8px',
                border: elephantSuggestions.length > 0 ? '1px solid #FBBF24' : '1px solid var(--black-border)',
                background: elephantSuggestions.length > 0 ? 'rgba(251,191,36,0.12)' : 'rgba(255,255,255,0.03)',
                color: elephantSuggestions.length > 0 ? '#FDE68A' : 'var(--white-soft)',
                fontSize: '0.62rem',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <Feather size={13} />
              <span>{lang.startsWith('en') ? 'White Elephant' : 'Elefante Blanco'} {elephantSuggestions.length > 0 ? `(${elephantSuggestions.length})` : ''}</span>
            </button>
            <button
              type="button"
              onClick={() => updateAbiSettings({
                low_streak_mode: !abiSettings?.low_streak_mode,
                anchor_habit_id: abiSettings?.anchor_habit_id || currentPhaseHabits[0]?.id || null,
                low_streak_started_at: !abiSettings?.low_streak_mode ? todayDateStr : null
              })}
              style={{
                minHeight: '34px',
                padding: '5px 10px',
                borderRadius: '8px',
                border: abiSettings?.low_streak_mode ? '1px solid #6EE7B7' : '1px solid var(--gold-mid)',
                background: abiSettings?.low_streak_mode ? 'rgba(110,231,183,0.15)' : 'rgba(212,168,83,0.1)',
                color: abiSettings?.low_streak_mode ? '#6EE7B7' : 'var(--gold-light)',
                fontSize: '0.62rem',
                fontWeight: 800,
                cursor: 'pointer'
              }}
            >
              {abiSettings?.low_streak_mode
                ? (lang.startsWith('en') ? 'Exit Low Mode' : 'Plan Normal')
                : (lang.startsWith('en') ? 'Low-Streak Mode' : 'Modo Mala Racha')}
            </button>
          </div>
        </div>

        {/* Sugerencia automática de entrada o salida de Mala Racha */}
        {!abiSettings?.low_streak_mode && lowStreakEval.shouldSuggestEnter && (
          <div style={{ marginTop: '10px', padding: '10px 12px', borderRadius: '10px', background: 'rgba(110,231,183,0.08)', border: '1px solid rgba(110,231,183,0.3)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.68rem', color: 'var(--white-soft)' }}>
              {lang.startsWith('en')
                ? 'Lately has been heavy. Want to switch to 1 single 2-minute anchor habit for a few days?'
                : 'Llevas varios días sin registrar. ¿Quieres activar Modo Mala Racha con 1 solo hábito de 2 minutos sin presión?'}
            </span>
            <button
              type="button"
              onClick={() => updateAbiSettings({ low_streak_mode: true, anchor_habit_id: currentPhaseHabits[0]?.id || null, low_streak_started_at: todayDateStr })}
              className="btn-gold"
              style={{ padding: '6px 12px', fontSize: '0.62rem', whiteSpace: 'nowrap' }}
            >
              {lang.startsWith('en') ? 'Activate' : 'Activar'}
            </button>
          </div>
        )}

        {abiSettings?.low_streak_mode && (
          <div style={{ marginTop: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '0.62rem', color: 'var(--white-dim)' }}>
                {lang.startsWith('en') ? 'Anchor habit:' : 'Hábito ancla:'}
              </span>
              <select
                value={abiSettings?.anchor_habit_id || currentPhaseHabits[0]?.id || ''}
                onChange={e => updateAbiSettings({ anchor_habit_id: e.target.value })}
                style={{ background: 'var(--black-void)', color: 'var(--white-soft)', border: '1px solid var(--black-border)', borderRadius: '6px', padding: '4px 8px', fontSize: '0.68rem' }}
              >
                {currentPhaseHabits.map(ch => (
                  <option key={ch.id} value={ch.id}>{ch.icon} {ch.name}</option>
                ))}
              </select>
            </div>
            {lowStreakEval.shouldSuggestExit && (
              <span style={{ fontSize: '0.64rem', color: '#6EE7B7', fontWeight: 700 }}>
                ✨ {lang.startsWith('en') ? '7 check-in days completed! Ready to return to your normal plan whenever you wish.' : '¡7 días cumplidos! Cuando quieras puedes volver al plan normal.'}
              </span>
            )}
          </div>
        )}

        {/* Panel desplegable: Revisión del Elefante Blanco */}
        {showElephantReview && (
          <div className="animate-fadeIn" style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--black-border)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <p style={{ margin: 0, fontSize: '0.74rem', fontWeight: 800, color: 'var(--gold-light)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Feather size={14} color="var(--gold-mid)" />
              <span>{lang.startsWith('en') ? '"If I didn\'t have this habit today, would I still choose it?"' : 'Pregunta central: "Si hoy no tuviera este hábito, ¿lo elegiría?"'}</span>
            </p>
            <p style={{ margin: 0, fontSize: '0.65rem', color: 'var(--white-dim)' }}>
              {lang.startsWith('en')
                ? 'Audit and release habits you would no longer choose today. Letting go is strategy, never failure.'
                : 'Audita y suelta hábitos que hoy ya no elegirías. Soltar un hábito que te pesa es estrategia, no fracaso.'}
            </p>
            {currentPhaseHabits.map(ch => {
              const sug = elephantSuggestions.find(s => s.habitId === ch.id);
              const isHeavy = Boolean(abiHabitMeta[ch.id]?.feels_heavy);
              return (
                <div key={ch.id} style={{ padding: '10px 12px', borderRadius: '10px', background: 'rgba(255,255,255,0.02)', border: sug ? '1px solid rgba(251,191,36,0.4)' : '1px solid var(--black-border)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--white-soft)' }}>
                      {ch.icon} {ch.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateAbiHabitMeta(ch.id, { feels_heavy: !isHeavy })}
                      style={{ background: isHeavy ? 'rgba(251,191,36,0.15)' : 'transparent', border: '1px solid var(--black-border)', borderRadius: '6px', padding: '2px 8px', fontSize: '0.58rem', color: isHeavy ? '#FDE68A' : 'var(--white-dim)', cursor: 'pointer' }}
                    >
                      {isHeavy ? '⚠️ Me pesa' : '¿Me pesa?'}
                    </button>
                  </div>
                  {sug && (
                    <span style={{ fontSize: '0.62rem', color: '#FDE68A' }}>
                      💡 {lang.startsWith('en') ? 'Suggested review: low recent traction or marked heavy.' : 'Sugerencia automática: baja tracción reciente o marcado como carga.'}
                    </span>
                  )}
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {[
                      { d: 'keep', label: lang.startsWith('en') ? 'Keep' : 'Mantener' },
                      { d: 'reduce', label: lang.startsWith('en') ? 'Reduce (2m)' : 'Reducir' },
                      { d: 'pause', label: lang.startsWith('en') ? 'Pause (List B)' : 'Pausar' },
                      { d: 'archive', label: lang.startsWith('en') ? 'Archive' : 'Archivar' }
                    ].map(btn => (
                      <button
                        key={btn.d}
                        type="button"
                        onClick={() => {
                          if (btn.d === 'reduce') {
                            const nextMin = window.prompt(
                              lang.startsWith('en') ? 'New 2-minute minimum version:' : 'Nueva versión mínima de 2 minutos:',
                              getMinimumVersion(ch, abiHabitMeta, lang || 'es')
                            );
                            if (nextMin !== null) {
                              recordAbiReview({ habitId: ch.id, period: 'weekly', decision: 'reduce', newMinimumVersion: nextMin });
                            }
                          } else {
                            recordAbiReview({ habitId: ch.id, period: 'weekly', decision: btn.d });
                          }
                        }}
                        style={{
                          minHeight: '32px',
                          padding: '4px 10px',
                          borderRadius: '6px',
                          border: '1px solid var(--black-border)',
                          background: 'var(--black-void)',
                          color: 'var(--white-soft)',
                          fontSize: '0.62rem',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 5. CONFIGURAR ARSENAL SOBERANO (Acordeón de selección de hábitos por categoría) */}
      <div 
        id="tracker-arsenal-panel"
        className="card-gold" 
        style={{ 
          padding: '14px 18px', 
          marginBottom: '18px', 
          background: 'radial-gradient(circle at top right, rgba(212,168,83,0.03), var(--black-card))',
          border: '1px solid rgba(212,168,83,0.2)'
        }}
      >
        <button
          onClick={() => setArsenalExpanded(!arsenalExpanded)}
          style={{
            width: '100%',
            background: 'none',
            border: 'none',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            cursor: 'pointer',
            padding: 0,
            color: 'var(--gold-mid)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Settings size={16} />
            <span className="label" style={{ color: 'var(--gold-mid)', fontSize: '0.65rem', letterSpacing: '0.12em' }}>{txt.adjust_ring_arsenal || txt.adjust_arsenal || 'AJUSTAR ARSENAL DE DISCIPLINAS'}</span>
          </div>
          {arsenalExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>

        {arsenalExpanded && (
          <div className="animate-fadeIn" style={{ marginTop: '16px', borderTop: '1px solid var(--black-border)', paddingTop: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--white-soft)', fontWeight: 700 }}>
                {lang.startsWith('en')
                  ? `Focus limit (List A): ${activeHabitsIds.length} / ${abiSettings?.max_active || 3}`
                  : `Límite de foco (Lista A): ${activeHabitsIds.length} / ${abiSettings?.max_active || 3} activos`}
              </span>
              <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                <span style={{ fontSize: '0.6rem', color: 'var(--white-dim)' }}>{lang.startsWith('en') ? 'Max:' : 'Tope:'}</span>
                {[1, 2, 3, 4, 5].map(n => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => {
                      updateAbiSettings({ max_active: n });
                      if (activeHabitsIds.length > n) {
                        setActiveHabitsIds(activeHabitsIds.slice(0, n));
                      }
                      setAbiLimitMsg('');
                    }}
                    style={{
                      minWidth: '28px',
                      minHeight: '28px',
                      borderRadius: '6px',
                      border: (abiSettings?.max_active || 3) === n ? '1px solid var(--gold-mid)' : '1px solid var(--black-border)',
                      background: (abiSettings?.max_active || 3) === n ? 'var(--gold-gradient)' : 'transparent',
                      color: (abiSettings?.max_active || 3) === n ? '#0B0B0D' : 'var(--white-dim)',
                      fontSize: '0.65rem',
                      fontWeight: 800,
                      cursor: 'pointer'
                    }}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            {abiLimitMsg && (
              <div role="alert" style={{ marginBottom: '12px', padding: '10px 12px', borderRadius: '10px', background: 'rgba(251,191,36,0.1)', border: '1px solid rgba(251,191,36,0.4)', color: '#FDE68A', fontSize: '0.72rem', fontWeight: 700 }}>
                {abiLimitMsg}
              </div>
            )}

            <p style={{ fontSize: '0.7rem', color: 'var(--white-dim)', marginBottom: '14px', lineHeight: 1.4 }}>
              {lang.startsWith('en')
                ? 'Active habits appear in Today (List A). Unchecked habits stay safely in Out of Focus (List B) until you release an active slot.'
                : 'Los marcados forman tu Lista A (Hoy). Los demás quedan guardados en Lista B (Fuera de foco) sin aparecer en Hoy hasta que sueltes uno.'}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {categories.map(cat => {
                const catHabits = cat.id === 'custom' 
                  ? customHabits 
                  : habitCatalog.filter(h => h.cat === cat.id);
                const isCatExpanded = expandedArsenalCat === cat.id;

                if (cat.id === 'custom' && catHabits.length === 0) return null;

                return (
                  <div key={cat.id} style={{ border: '1px solid var(--black-border)', borderRadius: 'var(--radius-md)', background: theme === 'light' ? 'rgba(164, 120, 42, 0.03)' : 'rgba(0,0,0,0.15)', overflow: 'hidden' }}>
                    <button
                      onClick={() => setExpandedArsenalCat(isCatExpanded ? null : cat.id)}
                      style={{
                        width: '100%',
                        background: 'none',
                        border: 'none',
                        padding: '12px 14px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        cursor: 'pointer',
                        color: 'var(--white-soft)'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', fontWeight: 700 }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center' }}>{cat.icon}</span>
                        <span>{cat.label}</span>
                      </div>
                      {isCatExpanded ? <ChevronUp size={14} color="var(--white-dim)" /> : <ChevronDown size={14} color="var(--white-dim)" />}
                    </button>

                    {isCatExpanded && (
                      <div style={{ padding: '4px 14px 14px', display: 'flex', flexDirection: 'column', gap: '6px', borderTop: '1px solid var(--black-border)' }}>
                        {catHabits.map(h => {
                          const isActive = activeHabitsIds.includes(h.id);
                          const isLocked = coreLockedIds.includes(h.id);

                          return (
                            <div 
                              key={h.id} 
                              onClick={() => !isLocked && toggleActiveHabit(h.id)}
                              style={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                justifySelf: 'stretch',
                                justifyContent: 'space-between', 
                                padding: '8px 10px', 
                                background: isActive ? 'rgba(212,168,83,0.02)' : 'transparent',
                                border: '1px solid rgba(255,255,255,0.02)',
                                borderRadius: 'var(--radius-sm)',
                                cursor: isLocked ? 'default' : 'pointer',
                                opacity: isLocked ? 0.8 : 1
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span style={{ fontSize: '1rem' }}>{h.icon}</span>
                                <span style={{ fontSize: '0.78rem', color: isActive ? 'var(--gold-light)' : 'var(--white-soft)', fontWeight: isActive ? 700 : 500 }}>{h.name}</span>
                              </div>
                              
                              {isLocked ? (
                                <span style={{ fontSize: '0.52rem', color: '#10B981', background: 'rgba(16,185,129,0.1)', padding: '2px 6px', borderRadius: '4px', fontWeight: 900 }}>{txt.locked_badge || 'OBLIGATORIO'}</span>
                              ) : (
                                <div style={{
                                  width: '18px',
                                  height: '18px',
                                  borderRadius: '4px',
                                  border: `1px solid ${isActive ? 'var(--gold-mid)' : 'var(--white-dim)'}`,
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  background: isActive ? 'var(--gold-mid)' : 'transparent'
                                }}>
                                  {isActive && <CheckCircle2 size={12} color="#000" fill="transparent" />}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {abiLimitMsg && (
              <div role="alert" style={{ marginTop: '12px', padding: '10px 12px', borderRadius: '10px', background: 'rgba(251,191,36,0.12)', border: '1px solid rgba(251,191,36,0.45)', color: theme === 'light' ? '#7A5410' : '#FDE68A', fontSize: '0.72rem', fontWeight: 700 }}>
                {abiLimitMsg}
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setArsenalExpanded(false);
                setAbiLimitMsg('');
                setTimeout(() => {
                  document.getElementById('tracker-habits')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 60);
              }}
              style={{
                width: '100%',
                marginTop: '14px',
                padding: '11px 14px',
                borderRadius: '10px',
                border: 'none',
                background: 'var(--gold-gradient)',
                color: '#0B0B0D',
                fontSize: '0.72rem',
                fontWeight: 900,
                letterSpacing: '0.06em',
                cursor: 'pointer'
              }}
            >
              {lang.startsWith('en')
                ? `DONE · VIEW MY ${activeHabitsIds.length} ACTIVE HABITS ABOVE`
                : `LISTO · VER MIS ${activeHabitsIds.length} DISCIPLINAS ARRIBA`}
            </button>
          </div>
        )}
      </div>

      {/* 6. FORJAR NUEVA DISCIPLINA */}
      {addCustomHabit && (
        <div className="card" style={{
          padding: '16px 20px',
          marginBottom: '18px',
          border: '1px dashed rgba(212, 168, 83, 0.3)',
          background: 'rgba(212, 168, 83, 0.02)',
          borderRadius: 'var(--radius-lg)',
          boxSizing: 'border-box'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <Swords size={16} color="var(--gold-mid)" />
            <span className="label" style={{ color: 'var(--gold-mid)', fontSize: '0.65rem', letterSpacing: '0.1em' }}>{txt.forge_new || 'FORJAR NUEVA DISCIPLINA'}</span>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              type="text"
              value={newHabitText}
              onChange={e => setNewHabitText(e.target.value)}
              placeholder={txt.forge_placeholder || "Añadir nueva disciplina diaria..."}
              className="input-luxury"
              style={{
                flex: 1,
                padding: '10px 14px',
                boxSizing: 'border-box',
                background: 'var(--black-void)'
              }}
            />
            <button
              onClick={() => {
                if (newHabitText.trim().length >= 2) {
                  addCustomHabit(newHabitText.trim());
                  setNewHabitText('');
                }
              }}
              className="btn-gold"
              style={{ padding: '0 16px', fontSize: '0.8rem', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              disabled={newHabitText.trim().length < 2}
            >
              {txt.forge_btn || 'FORJAR'}
            </button>
          </div>
        </div>
      )}

      {/* 7. METAS SPEC ACTIVAS — TARJETA RÁPIDA HOY */}
      <SpecGoalsTodayQuickCard
        onGoToFullSpec={() => {
          window.sessionStorage.setItem('rtg_open_spec_tab', '1');
          setActiveTab('breathing');
        }}
      />

      {/* 8. TARJETA DE PROPÓSITO SOBERANO (IKIGAI) */}
      <div 
        id="tracker-ikigai" 
        className="animate-scaleIn" 
        onClick={() => {
          if (!ikigaiMap?.proposito) {
            setActiveTab('breathing');
          }
        }}
        style={{
          background: 'rgba(212,168,83,0.02)',
          border: '1px dashed rgba(212,168,83,0.22)',
          borderRadius: 'var(--radius-lg)',
          padding: '18px 20px',
          marginBottom: '18px',
          textAlign: 'center',
          boxShadow: '0 0 15px rgba(212,168,83,0.04)',
          cursor: !ikigaiMap?.proposito ? 'pointer' : 'default',
          transition: 'all 0.2s'
        }}
      >
        <span style={{ fontSize: '0.58rem', fontWeight: 900, color: 'var(--gold-mid)', letterSpacing: '0.14em', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginBottom: '8px', textTransform: 'uppercase' }}>
          <Compass size={13} color="var(--gold-mid)" />
          <span>{lang.startsWith('en') ? 'MY SOVEREIGN PURPOSE (IKIGAI)' : 'MI PROPÓSITO SOBERANO (IKIGAI)'}</span>
        </span>
        <p style={{ 
          fontFamily: "'Cormorant Garamond', Georgia, serif",
          fontStyle: 'italic',
          fontSize: '1.55rem', 
          fontWeight: 600, 
          letterSpacing: '0.02em',
          margin: 0, 
          lineHeight: 1.28,
          background: theme === 'light'
            ? 'linear-gradient(135deg, #8B651A 0%, #B8860B 50%, #7A5410 100%)'
            : 'linear-gradient(185deg, #FFF3C4 0%, #E5C158 45%, #B8860B 85%, #F5E5C0 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          filter: theme === 'light'
            ? 'drop-shadow(0 1px 1px rgba(139, 101, 26, 0.14))'
            : 'drop-shadow(0 2px 6px rgba(0, 0, 0, 0.55))'
        }}>
          {(() => {
            const cleanProp = (ikigaiMap?.proposito || '').replace(/^\+\s*|\s*\+$/g, '').trim();
            return cleanProp && cleanProp !== '+'
              ? `"${cleanProp}"`
              : (lang.startsWith('en') ? 'Tap here to define your Sovereign Purpose in Alchemy > Purpose' : 'Toca aquí para definir tu Propósito Soberano en Alquimia > Propósito');
          })()}
        </p>
      </div>

      {/* 9. BANCO DE VOLUNTAD (CONSOLA DE CAPITAL COGNITIVO) */}
      {!abiSettings?.low_streak_mode && (() => {
        const totalActiveCount = visibleTodayHabits.length;
        const completedActiveCount = visibleTodayHabits.filter(h => {
          const st = todayCheckinMap[h.id] || (habitsStatus[h.id] ? 'done' : null);
          return st === 'done' || st === 'minimum';
        }).length;
        const accumulatedCapital = completedActiveCount * 100;
        const maxPotentialCapital = totalActiveCount * 100;
        const wpcPercentage = Math.round((accumulatedCapital / (maxPotentialCapital || 1)) * 100);

        let wpcStatus = txt.wpc_status_bankruptcy || "Bancarrota Temporal (¡Despierta Soberano!)";
        let statusColor = "var(--red-alert)";
        if (wpcPercentage >= 100) {
          wpcStatus = txt.wpc_status_goat || "✦ IMPERIO CONQUISTADO (ESTATUS GOAT) ✦";
          statusColor = "var(--gold-mid)";
        } else if (wpcPercentage >= 80) {
          wpcStatus = txt.wpc_status_elite || "Flujo de Alto Rendimiento (Élite)";
          statusColor = "#10B981";
        } else if (wpcPercentage >= 40) {
          wpcStatus = txt.wpc_status_sovereignty || "Soberanía en Flujo (Flujo Activo)";
          statusColor = "var(--violet-elite)";
        } else if (wpcPercentage > 0) {
          wpcStatus = txt.wpc_status_growing || "Capital Creciente (Foco Fuerte)";
          statusColor = "var(--white-soft)";
        }

        return (
          <div 
            id="tracker-deepwork"
            className="card-gold card-glow animate-fadeUp" 
            style={{ 
              padding: '18px 20px', 
              marginBottom: '18px', 
              background: 'linear-gradient(135deg, rgba(212,168,83,0.07) 0%, rgba(167,139,250,0.03) 100%)',
              border: '1px solid rgba(212,168,83,0.25)',
              borderRadius: 'var(--radius-lg)',
              position: 'relative',
              overflow: 'hidden',
              boxShadow: '0 0 25px rgba(212,168,83,0.05), 0 4px 20px rgba(0,0,0,0.4)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Landmark size={16} color="var(--gold-mid)" />
                <span className="label" style={{ color: 'var(--gold-mid)', fontSize: '0.62rem', letterSpacing: '0.12em' }}>
                  {txt.will_bank || 'BANCO DE VOLUNTAD'}
                </span>
              </div>
              <span 
                style={{ 
                  fontFamily: 'var(--font-mono)', 
                  fontSize: '0.8rem', 
                  fontWeight: 900, 
                  color: 'var(--gold-light)', 
                  background: 'rgba(212,168,83,0.1)', 
                  padding: '2px 8px', 
                  borderRadius: 'var(--radius-xs)' 
                }}
              >
                {accumulatedCapital} / {maxPotentialCapital} WPC
              </span>
            </div>

            <div 
              style={{ 
                height: '8px', 
                background: 'var(--black-void)', 
                borderRadius: '999px', 
                overflow: 'hidden', 
                marginBottom: '10px',
                border: '1px solid rgba(255,255,255,0.05)'
              }}
            >
              <div 
                style={{ 
                  width: `${wpcPercentage}%`, 
                  height: '100%', 
                  background: 'var(--gold-gradient)',
                  borderRadius: '999px',
                  transition: 'width 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
                  boxShadow: '0 0 10px rgba(212,168,83,0.4)'
                }}
              />
            </div>

            <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.65rem', color: 'var(--white-dim)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                {txt.focus_capital || 'Foco de Capital:'}
              </span>
              <span 
                style={{ 
                  fontSize: '0.72rem', 
                  fontWeight: 900, 
                  color: statusColor, 
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  textShadow: '0 0 8px rgba(255,255,255,0.05)'
                }}
              >
                {wpcStatus}
              </span>
            </div>
          </div>
        );
      })()}

      {/* 10. ANÁLISIS DEL SISTEMA */}
      {!abiSettings?.low_streak_mode && (
      <div className="card" style={{ padding: '18px 20px', marginBottom: '18px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <Brain size={15} color="var(--gold-mid)" />
          <span className="label" style={{ color: 'var(--gold-mid)' }}>{txt.system_analysis || 'ANÁLISIS DEL SISTEMA'}</span>
        </div>
        <div style={{ display: 'flex', gap: '6px', marginBottom: '14px' }}>
          {intervals.map(int => (
            <button key={int.days} className={`btn-tab ${commitmentInterval === int.days ? 'active' : ''}`}
              onClick={() => setCommitmentInterval(int.days)}>
              {int.label}<br /><span style={{ fontSize: '0.6rem' }}>{int.sub}</span>
            </button>
          ))}
        </div>
        <p style={{ fontSize: '0.82rem', color: 'var(--white-dim)', lineHeight: 1.6 }}>
          <span style={{ color: 'var(--gold-mid)', fontWeight: 600 }}>{txt.excelence || 'Excelencia (>80%):'}</span> {excellentDays} {lang.startsWith('en') ? 'days' : 'días'}
        </p>
        {isReadyForNextPhase && currentPhase < 3 && (
          <div style={{ marginTop: '10px', background: 'rgba(110,231,183,0.08)', borderLeft: '3px solid #6EE7B7', padding: '10px', borderRadius: '6px' }}>
            <span style={{ color: '#6EE7B7', fontSize: '0.82rem', fontWeight: 700 }}>{txt.phase_mastered || '✦ ¡FASE DOMINADA! Listo para avanzar.'}</span>
          </div>
        )}
        {currentPhase === 3 && isReadyForNextPhase && (
          <div style={{ marginTop: '10px', background: 'rgba(212,168,83,0.08)', borderLeft: '3px solid var(--gold-mid)', padding: '10px', borderRadius: '6px' }}>
            <span style={{ color: 'var(--gold-light)', fontSize: '0.82rem', fontWeight: 700 }}>{txt.goat_status || 'ESTATUS GOAT CONFIRMADO'}</span>
          </div>
        )}
        {!isReadyForNextPhase && (
          <div style={{ marginTop: '10px', background: 'rgba(212,168,83,0.06)', borderLeft: '3px solid var(--gold-mid)', padding: '10px', borderRadius: '6px' }}>
            <span style={{ color: 'var(--white-soft)', fontSize: '0.8rem' }}>
              {lang.startsWith('en') ? 'One step a day, rest when needed, repeat.' : 'Un paso al día, descansa cuando toque y repite con constancia.'}
            </span>
          </div>
        )}
      </div>
      )}

      {/* 11. CITA ESTOICA COMPACTA */}
      <div className="card-gold card-glow" style={{ padding: '16px 20px', marginBottom: '20px', position: 'relative', overflow: 'hidden' }}>
        <p style={{ fontFamily: 'var(--font-ui)', fontSize: '0.92rem', fontStyle: 'italic', fontWeight: 300, color: 'var(--white-soft)', lineHeight: 1.5, margin: '0 0 8px 0' }}>
          "{q.text}"
        </p>
        <span className="label" style={{ color: 'var(--gold-mid)', fontSize: '0.58rem' }}>— {q.author}</span>
      </div>

      {/* MODAL REFLEXIÓN DIARIA DE HÁBITO */}
      {editingNoteHabit && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 100, padding: '20px'
        }}>
          <div className="card-gold card-glow" style={{
            width: '100%', maxWidth: '400px', padding: '24px',
            background: 'var(--black-card)', border: '1.5px solid var(--gold-mid)',
            borderRadius: 'var(--radius-lg)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h4 style={{ margin: 0, color: 'var(--gold-light)', fontSize: '0.82rem', fontWeight: 800 }}>
                {lang.startsWith('en') ? 'REFLECTION:' : 'REFLEXIÓN:'} {editingNoteHabit.name.toUpperCase()}
              </h4>
              <button 
                onClick={() => setEditingNoteHabit(null)}
                style={{ background: 'none', border: 'none', color: 'var(--white-dim)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <X size={18} />
              </button>
            </div>
            <p style={{ fontSize: '0.72rem', color: 'var(--white-dim)', marginBottom: '14px', lineHeight: 1.4 }}>
              {lang.startsWith('en') ? 'Record tactical adjustments, lessons, or feelings about this discipline today.' : 'Registra ajustes tácticos, aprendizajes o sensaciones sobre esta disciplina hoy.'}
            </p>
            <textarea
              value={noteText}
              onChange={e => setNoteText(e.target.value.slice(0, 150))}
              placeholder={lang.startsWith('en') ? 'What happened today? How can you optimize tomorrow?...' : '¿Qué sucedió hoy? ¿Cómo puedes optimizar mañana?...'}
              className="input-luxury"
              rows={4}
              style={{ width: '100%', resize: 'none', padding: '12px', marginBottom: '10px' }}
              autoFocus
            />
            <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
              <span style={{ fontSize: '0.6rem', color: 'var(--white-dim)' }}>{noteText.length}/150</span>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button 
                  onClick={() => setEditingNoteHabit(null)} 
                  className="btn-ghost" 
                  style={{ padding: '8px 16px', fontSize: '0.72rem' }}
                >
                  {lang.startsWith('en') ? 'Cancel' : 'Cancelar'}
                </button>
                <button 
                  onClick={() => {
                    saveMissionNote(editingNoteHabit.id, todayDateStr, noteText);
                    setEditingNoteHabit(null);
                  }} 
                  className="btn-gold" 
                  style={{ padding: '8px 16px', fontSize: '0.72rem' }}
                >
                  {lang.startsWith('en') ? 'Save' : 'Guardar'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}


    </div>
  );
}
