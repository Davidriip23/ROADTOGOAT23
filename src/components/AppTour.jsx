import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, X, Sparkles, CheckCircle2 } from 'lucide-react';
import { useRTGStore } from '../store/useRTGStore.js';

export default function AppTour({ onComplete }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [coords, setCoords] = useState(null);
  const [isMeasuring, setIsMeasuring] = useState(false);
  const rafRef = useRef(null);

  const lang = useRTGStore(state => state.lang);
  const setActiveTab = useRTGStore(state => state.setActiveTab);
  const theme = useRTGStore(state => state.theme);
  const isLight = theme === 'light';
  const isEs = !lang || lang.startsWith('es');

  // Pasos exhaustivos del AppTour coordinados exactamente (1 al 28)
  const steps = [
    // ── CAPÍTULO 1: TRACKER DE HÁBITOS ──
    {
      elementId: null,
      placement: 'center',
      shape: 'rect',
      emoji: '🔥',
      chapter: isEs ? 'CAPÍTULO 1 • TRACKER' : 'CHAPTER 1 • TRACKER',
      title: isEs ? 'Centro de Comando RTG' : 'RTG Command Center',
      tab: 'tracker',
      desc: isEs 
        ? 'Bienvenido a tu ecosistema de soberanía personal. Vamos a realizar un recorrido guiado por cada módulo, sub-pestaña y herramienta de tu imperio.'
        : 'Welcome to your personal sovereignty ecosystem. Let’s take a guided tour through every module, sub-tab, and tool of your empire.'
    },
    {
      elementId: 'tracker-header',
      placement: 'bottom',
      shape: 'rect',
      emoji: '🎯',
      chapter: isEs ? 'CAPÍTULO 1 • TRACKER' : 'CHAPTER 1 • TRACKER',
      title: isEs ? 'Tracker de Disciplina y Guía' : 'Discipline Tracker & Guide',
      tab: 'tracker',
      desc: isEs 
        ? 'Tu yunque de constancia. Al presionar el título o emoji de cualquier pestaña de la app, abrirás la Guía del Módulo que te explica sus reglas y poder táctico.'
        : 'Your forge of consistency. Tapping the title or emoji on any tab opens the Module Guide explaining its tactical rules and power.'
    },
    {
      elementId: 'tracker-ikigai',
      placement: 'bottom',
      shape: 'rect',
      emoji: '⚜️',
      chapter: isEs ? 'CAPÍTULO 1 • TRACKER' : 'CHAPTER 1 • TRACKER',
      title: isEs ? 'Propósito Soberano (IKIGAI)' : 'Sovereign Purpose (IKIGAI)',
      tab: 'tracker',
      desc: isEs 
        ? 'Tu Norte Inquebrantable en tipografía dorada en relieve 3D. Representa la razón profunda por la que te levantas a luchar cada día.'
        : 'Your Unshakable North Star in 3D golden relief typography. Represents the deep reason why you wake up to fight every single day.'
    },
    {
      elementId: 'tracker-progress',
      placement: 'bottom',
      shape: 'rect',
      emoji: '⭕',
      chapter: isEs ? 'CAPÍTULO 1 • TRACKER' : 'CHAPTER 1 • TRACKER',
      title: isEs ? 'Anillo de Progreso y Fases' : 'Progress Ring & Phases',
      tab: 'tracker',
      desc: isEs 
        ? 'Mide el porcentaje de hábitos indispensables completados. Superar el 80% califica el día como victoria de élite y mantiene viva tu racha sagrada.'
        : 'Measures the percentage of non-negotiable habits completed. Reaching over 80% qualifies the day as an elite victory and keeps your streak alive.'
    },
    {
      elementId: 'tracker-habits',
      placement: 'top',
      shape: 'rect',
      emoji: '⚡',
      chapter: isEs ? 'CAPÍTULO 1 • TRACKER' : 'CHAPTER 1 • TRACKER',
      title: isEs ? 'Forja Diaria de Hábitos' : 'Daily Habit Forge',
      tab: 'tracker',
      desc: isEs 
        ? 'Cada casilla es un voto consciente por la identidad del soberano que construyes. Toca cualquier hábito para personalizar su afirmación en primera persona.'
        : 'Each checkbox is a conscious vote for your sovereign identity. Tap any habit to customize its first-person declaration.'
    },
    {
      elementId: 'tracker-deepwork',
      placement: 'top',
      shape: 'rect',
      emoji: '🏛️',
      chapter: isEs ? 'CAPÍTULO 1 • TRACKER' : 'CHAPTER 1 • TRACKER',
      title: isEs ? 'Banco de Voluntad (WPC)' : 'Willpower Bank (WPC)',
      tab: 'tracker',
      desc: isEs 
        ? 'Acumula Capital de Foco Cognitivo conforme cumples tus disciplinas. Mide matemáticamente la fuerza de tu músculo de atención sin distracciones.'
        : 'Accumulates Cognitive Focus Capital as you complete daily disciplines. Mathematically measures the strength of your attention muscle without distractions.'
    },

    // ── CAPÍTULO 2: MES (3 SUB-PESTAÑAS) ──
    {
      elementId: 'calendar-subtab-bar',
      placement: 'bottom',
      shape: 'rect',
      emoji: '📅',
      chapter: isEs ? 'CAPÍTULO 2 • MES' : 'CHAPTER 2 • MONTH',
      title: isEs ? 'Mes: Arquitectura Temporal' : 'Month: Temporal Architecture',
      tab: 'calendar',
      subtab: 'calendario',
      subtabType: 'calendar',
      desc: isEs 
        ? 'El módulo Mes se divide en 3 sub-pestañas estratégicas: Calendario 📅, Inteligencia 📊 y Revisiones ✍🏼.'
        : 'The Month module is split into 3 strategic sub-tabs: Calendar 📅, Intelligence 📊, and Reviews ✍🏼.'
    },
    {
      elementId: 'calendar-view-calendario',
      placement: 'top',
      shape: 'rect',
      emoji: '📆',
      chapter: isEs ? 'CAPÍTULO 2 • MES' : 'CHAPTER 2 • MONTH',
      title: isEs ? 'Grid Mensual y Bitácoras' : 'Monthly Grid & Daily Logs',
      tab: 'calendar',
      subtab: 'calendario',
      subtabType: 'calendar',
      desc: isEs 
        ? 'Visualiza todos los días del mes. Los días en dorado registran victorias de élite. Toca cualquier día para inspeccionar o editar tu bitácora personal.'
        : 'View all days of the month. Golden days mark elite victories. Tap any day to inspect or edit your personal journal.'
    },
    {
      elementId: 'calendar-view-inteligencia',
      placement: 'top',
      shape: 'rect',
      emoji: '📊',
      chapter: isEs ? 'CAPÍTULO 2 • MES' : 'CHAPTER 2 • MONTH',
      title: isEs ? 'Inteligencia, Cadena y Trofeos' : 'Intelligence, Chain & Trophies',
      tab: 'calendar',
      subtab: 'inteligencia',
      subtabType: 'calendar',
      desc: isEs 
        ? 'Visualiza la Cadena Dorada interactiva de tu racha, tus estadísticas de consistencia y desbloquea trofeos según avances en tus disciplinas.'
        : 'View the interactive Golden Chain of your streak, consistency stats, and unlock trophies as you advance through your disciplines.'
    },
    {
      elementId: 'calendar-view-revisiones',
      placement: 'top',
      shape: 'rect',
      emoji: '✍🏼',
      chapter: isEs ? 'CAPÍTULO 2 • MES' : 'CHAPTER 2 • MONTH',
      title: isEs ? 'Revisiones y Ritual de Cierre Semanal' : 'Reviews & Weekly Closing Ritual',
      tab: 'calendar',
      subtab: 'revisiones',
      subtabType: 'calendar',
      desc: isEs 
        ? 'Ritual de Cierre Semanal en 3 pasos: audita tu score de consistencia 5-5-5 de los últimos 7 días, celebra tu mayor victoria en 1 línea y define tu foco clave para la siguiente semana, sellando tu contrato.'
        : '3-Step Weekly Closing Ritual: audit your 7-day 5-5-5 matrix consistency score, celebrate your major win in 1 line, and define your primary focus for next week, sealing your contract.'
    },

    // ── CAPÍTULO 3: MISIONES ──
    {
      elementId: 'misiones-inbox-section',
      placement: 'top',
      shape: 'rect',
      emoji: '📥',
      chapter: isEs ? 'CAPÍTULO 3 • MISIONES' : 'CHAPTER 3 • MISSIONS',
      title: isEs ? 'Vaciado Mental Rápido (GTD Inbox)' : 'Quick Brain Dump (GTD Inbox)',
      tab: 'todo',
      desc: isEs 
        ? 'Vuelca cualquier pensamiento o pendiente en 1 segundo antes de olvidarlo. Aplica la Regla de los < 2 Minutos para resolverlo en el acto o conviértelo en misión táctica con un solo toque.'
        : 'Dump any thought or pending item in 1 second before it vanishes. Apply the < 2 Minute Rule to resolve it on the spot or convert it into a tactical mission with a single tap.'
    },
    {
      elementId: 'misiones-container',
      placement: 'top',
      shape: 'rect',
      emoji: '⚔️',
      chapter: isEs ? 'CAPÍTULO 3 • MISIONES' : 'CHAPTER 3 • MISSIONS',
      title: isEs ? 'Orden de Batalla & Matriz de Eisenhower' : 'Order of Battle & Eisenhower Matrix',
      tab: 'todo',
      desc: isEs 
        ? 'Consola táctica con Matriz de Eisenhower (4 cuadrantes: Hazlo ya, Prográmalo, Delégalo, Elimínalo) y Regla de los 2 Minutos (⚡ 2 MIN ordenadas primero). Prioriza con deadline y lanza bloques de Deep Work: ⚡ 25m Sprint, 🧠 90m Newport y 🔥 120m Maestro.'
        : 'Tactical console with Eisenhower Matrix (4 quadrants: Do it now, Schedule, Delegate, Delete) and 2-Minute Rule (⚡ 2 MIN sorted first). Prioritize with deadlines and launch Deep Work blocks: ⚡ 25m Sprint, 🧠 90m Newport, and 🔥 120m Master.'
    },
    {
      elementId: 'misiones-act-btn',
      placement: 'top',
      shape: 'rect',
      emoji: '⚡',
      chapter: isEs ? 'CAPÍTULO 3 • MISIONES' : 'CHAPTER 3 • MISSIONS',
      title: isEs ? 'Botón ⚡ ACTUAR (Cámara Somática)' : '⚡ ACT Button (Somatic Chamber)',
      tab: 'todo',
      desc: isEs 
        ? '¿Sientes duda o pereza para iniciar una misión? Presiona "⚡ ACTUAR" para vincularla a la Cámara Somática en Alquimia y transmutar la parálisis.'
        : 'Feeling hesitation starting a mission? Tap "⚡ ACT" to link it to the Somatic Chamber in Alchemy and transmute resistance.'
    },

    // ── CAPÍTULO 4: ALQUIMIA (9 SUB-MÓDULOS) ──
    {
      elementId: 'alquimia-subtab-bar',
      placement: 'bottom',
      shape: 'rect',
      emoji: '🔮',
      chapter: isEs ? 'CAPÍTULO 4 • ALQUIMIA' : 'CHAPTER 4 • ALCHEMY',
      title: isEs ? 'Laboratorio de Alquimia (9 Sub-módulos)' : 'Alchemy Lab (9 Sub-modules)',
      tab: 'breathing',
      subtab: 'alquimia',
      subtabType: 'alquimia',
      desc: isEs 
        ? 'El núcleo de biohacking somático de RTG contiene 9 sub-módulos especializados en la barra superior.'
        : 'The core somatic biohacking lab in RTG holds 9 specialized sub-modules in the top bar.'
    },
    {
      elementId: 'alquimia-view-alquimia',
      placement: 'top',
      shape: 'rect',
      emoji: '🌀',
      chapter: isEs ? 'CAPÍTULO 4 • ALQUIMIA' : 'CHAPTER 4 • ALCHEMY',
      title: isEs ? 'Cámara de Alquimia & 11 Motores' : 'Alchemy Chamber & 11 Breathing Engines',
      tab: 'breathing',
      subtab: 'alquimia',
      subtabType: 'alquimia',
      desc: isEs 
        ? 'Oráculo del Aliento y 11 motores respiratorios interactivos de biohacking: Calma Vagus, Wim Hof, Box Breathing, Fuego Bhastrika, Surya Bhedana, Ujjayi, Sitali, Bhramari y Respiración de 3 Partes.'
        : 'Breath Oracle and 11 interactive biohacking breathing engines: Vagus Calm, Wim Hof, Box Breathing, Bhastrika Fire, Surya Bhedana, Ujjayi, Sitali, Bhramari, and 3-Part Breath.'
    },
    {
      elementId: 'alquimia-pranayama-codex',
      placement: 'top',
      shape: 'rect',
      emoji: '📿',
      chapter: isEs ? 'CAPÍTULO 4 • ALQUIMIA' : 'CHAPTER 4 • ALCHEMY',
      title: isEs ? 'Códice de Pranayama & Kumbhaka' : 'Pranayama & Kumbhaka Codex',
      tab: 'breathing',
      subtab: 'alquimia',
      subtabType: 'alquimia',
      desc: isEs 
        ? 'La ciencia milenaria de la energía vital: Sahita Kumbhaka (retención con esfuerzo) hacia Kevala Kumbhaka (retención pura espontánea), los 3 canales Nadis, los 4 Bandhas, ratio sagrado 1:4:2 y precauciones vagales.'
        : 'The ancient science of vital energy: Sahita Kumbhaka (directed effort retention) towards Kevala Kumbhaka (pure spontaneous retention), 3 Nadis, 4 Bandhas, sacred 1:4:2 ratio, and vagal safety.'
    },
    {
      elementId: 'alquimia-view-codex',
      placement: 'top',
      shape: 'rect',
      emoji: '📜',
      chapter: isEs ? 'CAPÍTULO 4 • ALQUIMIA' : 'CHAPTER 4 • ALCHEMY',
      title: isEs ? 'Códice Dinámico & Repetición Espaciada' : 'Dynamic Codex & Spaced Repetition',
      tab: 'breathing',
      subtab: 'codex',
      subtabType: 'alquimia',
      desc: isEs 
        ? 'Leyes del soberano y Diario de Decisiones con Repetición Espaciada (1, 3, 7 y 14 días para auditar impactos y registrar seguimientos). Además: Biblioteca del Ser con Recuperación Activa y Técnica Feynman.'
        : 'Sovereign laws and Decisions Journal with Spaced Repetition (1, 3, 7, and 14 days to review outcomes and log follow-ups). Plus: Library of Being with Active Recall and Feynman Technique.'
    },
    {
      elementId: 'alquimia-view-nutricion',
      placement: 'top',
      shape: 'rect',
      emoji: '🥩',
      chapter: isEs ? 'CAPÍTULO 4 • ALQUIMIA' : 'CHAPTER 4 • ALCHEMY',
      title: isEs ? 'Nutrición de Alto Rendimiento' : 'High Performance Nutrition',
      tab: 'breathing',
      subtab: 'nutricion',
      subtabType: 'alquimia',
      desc: isEs 
        ? 'Combustible biológico del soberano: ventanas circadianas de alimentación, protocolo de densidad de nutrientes y supresión de inflamación.'
        : 'Sovereign biological fuel: circadian eating windows, nutrient density protocols, and inflammation suppression.'
    },
    {
      elementId: 'alquimia-view-libros',
      placement: 'top',
      shape: 'rect',
      emoji: '📚',
      chapter: isEs ? 'CAPÍTULO 4 • ALQUIMIA' : 'CHAPTER 4 • ALCHEMY',
      title: isEs ? 'Biblioteca del Guerrero' : 'Warrior Library',
      tab: 'breathing',
      subtab: 'libros',
      subtabType: 'alquimia',
      desc: isEs 
        ? 'Compendio de lecturas fundamentales en mentalidad, estrategia, finanzas y biología. Registra tus libros leídos y enseñanzas clave.'
        : 'Compendium of fundamental readings on mindset, strategy, finance, and biology. Log your read books and key teachings.'
    },
    {
      elementId: 'alquimia-view-proposito',
      placement: 'top',
      shape: 'rect',
      emoji: '⚜️',
      chapter: isEs ? 'CAPÍTULO 4 • ALQUIMIA' : 'CHAPTER 4 • ALCHEMY',
      title: isEs ? 'Propósito Soberano & Brújula de Claridad' : 'Sovereign Purpose & Clarity Compass',
      tab: 'breathing',
      subtab: 'proposito',
      subtabType: 'alquimia',
      desc: isEs 
        ? 'Auditoría profunda de IKIGAI y Brújula de Claridad con la técnica de las Dos Listas: "Mis 5 metas reales" (foco sagrado) vs "Lo que me tienta pero no es esto" (distracciones eliminadas).'
        : 'Deep IKIGAI audit and Clarity Compass with the Two Lists technique: "My 5 real goals" (sacred focus) vs "What tempts me but is not this" (eliminated distractions).'
    },
    {
      elementId: 'alquimia-view-relaciones',
      placement: 'top',
      shape: 'rect',
      emoji: '👥',
      chapter: isEs ? 'CAPÍTULO 4 • ALQUIMIA' : 'CHAPTER 4 • ALCHEMY',
      title: isEs ? 'Imperio Social (Círculo de Valor)' : 'Social Empire (Circle of Value)',
      tab: 'breathing',
      subtab: 'relaciones',
      subtabType: 'alquimia',
      desc: isEs 
        ? 'Audita tus relaciones. Clasifica las personas de tu vida por impacto emocional y estratégico: mentores, aliados, neutros o drenadores.'
        : 'Audit your relationships. Categorize people in your life by emotional and strategic impact: mentors, allies, neutral, or drainers.'
    },
    {
      elementId: 'alquimia-view-sincronia',
      placement: 'top',
      shape: 'rect',
      emoji: '✨',
      chapter: isEs ? 'CAPÍTULO 4 • ALQUIMIA' : 'CHAPTER 4 • ALCHEMY',
      title: isEs ? 'Sincronía y Alineación' : 'Synchronicity & Alignment',
      tab: 'breathing',
      subtab: 'sincronia',
      subtabType: 'alquimia',
      desc: isEs 
        ? 'Registro de sincronicidades, números angelicales y alineación energética para afinar tu intuición en momentos clave.'
        : 'Log synchronicities, angel numbers, and energetic alignment to tune your intuition at key moments.'
    },
    {
      elementId: 'alquimia-view-subconsciente',
      placement: 'top',
      shape: 'rect',
      emoji: '🌙',
      chapter: isEs ? 'CAPÍTULO 4 • ALQUIMIA' : 'CHAPTER 4 • ALCHEMY',
      title: isEs ? 'Subconsciente (Técnica SATS)' : 'Subconscious (SATS Technique)',
      tab: 'breathing',
      subtab: 'subconsciente',
      subtabType: 'alquimia',
      desc: isEs 
        ? 'Reprogramación en estado previo al sueño (SATS). Diseña tu escena de logro, visualiza con frecuencias theta/delta antes de dormir.'
        : 'Pre-sleep state reprogramming (SATS). Design your achievement scene, visualize with theta/delta frequencies before sleep.'
    },
    {
      elementId: 'alquimia-view-mentalidad',
      placement: 'top',
      shape: 'rect',
      emoji: '🧠',
      chapter: isEs ? 'CAPÍTULO 4 • ALQUIMIA' : 'CHAPTER 4 • ALCHEMY',
      title: isEs ? 'Mente y Resiliencia' : 'Mind & Resilience',
      tab: 'breathing',
      subtab: 'mentalidad',
      subtabType: 'alquimia',
      desc: isEs 
        ? 'Ejercicios de reencuadre cognitivo, premeditatio malorum y fortalezas mentales para construir una psicología inquebrantable.'
        : 'Cognitive reframing exercises, premeditatio malorum, and mental toughness practices for an unshakeable psychology.'
    },

    // ── CAPÍTULO 5: CAPITAL ──
    {
      elementId: 'capital-container',
      placement: 'top',
      shape: 'rect',
      emoji: '💰',
      chapter: isEs ? 'CAPÍTULO 5 • CAPITAL' : 'CHAPTER 5 • CAPITAL',
      title: isEs ? 'Imperio Capital (Finanzas)' : 'Capital Empire (Finance)',
      tab: 'balanz',
      desc: isEs 
        ? 'Inteligencia financiera de alto nivel. Dashboard de flujo de caja, gastos fijos, variables, detector de fugas y erradicación de gastos hormiga.'
        : 'High-level financial intelligence. Cash flow dashboard, fixed/variable expenses, leak detector, and impulse spending eradication.'
    },
    {
      elementId: 'capital-container',
      placement: 'top',
      shape: 'rect',
      emoji: '🏛️',
      chapter: isEs ? 'CAPÍTULO 5 • CAPITAL' : 'CHAPTER 5 • CAPITAL',
      title: isEs ? 'Ahorro Sagrado (10%) y FIRE' : 'Sacred Savings (10%) & FIRE',
      tab: 'balanz',
      desc: isEs 
        ? 'Aplica la regla inquebrantable: el 10% de tus ingresos va directamente al Ahorro Sagrado. Proyecta matemáticamente tu fecha FIRE de independencia financiera.'
        : 'Apply the unbreakable rule: 10% of income goes directly to Sacred Savings. Mathematically project your FIRE financial independence date.'
    },

    // ── CAPÍTULO 6: AJUSTES Y EL GENIO ──
    {
      elementId: 'buyout-container',
      placement: 'top',
      shape: 'rect',
      emoji: '⚙️',
      chapter: isEs ? 'CAPÍTULO 6 • SISTEMA' : 'CHAPTER 6 • SYSTEM',
      title: isEs ? 'Ajustes y Sincronización' : 'Settings & Cloud Sync',
      tab: 'config',
      desc: isEs 
        ? 'Ajusta tu configuración, vincula tu cuenta de Google, temas y activa el Buyout Premium para desbloquear módulos de inmediato si rompiste tu racha.'
        : 'Adjust settings, link Google account, change themes, and activate Premium Buyout to unlock modules immediately.'
    },
    {
      elementId: null,
      placement: 'center',
      shape: 'rect',
      emoji: '🧞‍♂️',
      chapter: isEs ? 'CAPÍTULO 6 • SISTEMA' : 'CHAPTER 6 • SYSTEM',
      title: isEs ? 'El Genio Hub — Tu Tutor Con IA' : 'Genie Hub — Your AI Tutor',
      tab: 'tracker',
      desc: isEs 
        ? 'En el botón flotante 🧞‍♂️ encontrarás a tu Genio Tutor con IA. Conoce todo sobre tu progreso y responde como un verdadero compañero. ¡Tu imperio te espera!'
        : 'In the floating 🧞‍♂️ button you’ll find your AI Genie Tutor. He knows everything about your progress and talks like a real friend. Your empire awaits!'
    }
  ];

  const step = steps[currentStep];

  // Medir coordenadas del elemento objetivo de forma fluida y sin saltos
  const updateTargetCoords = useCallback((targetElementId) => {
    if (!targetElementId) {
      setCoords(null);
      return;
    }

    const el = document.getElementById(targetElementId);
    if (el) {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const pad = 6;
        setCoords({
          top: Math.max(0, rect.top - pad),
          left: Math.max(0, rect.left - pad),
          width: Math.min(window.innerWidth, rect.width + pad * 2),
          height: Math.min(window.innerHeight, rect.height + pad * 2),
          windowWidth: window.innerWidth,
          windowHeight: window.innerHeight
        });
      }
    }
  }, []);

  // Transición suave de paso, cambio de tab y scroll fluido
  useEffect(() => {
    const currentTarget = steps[currentStep];
    setActiveTab(currentTarget.tab);

    // Activar sub-pestaña si corresponde
    if (currentTarget.subtab && currentTarget.subtabType) {
      setTimeout(() => {
        const subBtnId = currentTarget.subtabType === 'calendar' 
          ? `calendar-subtab-${currentTarget.subtab}`
          : `alquimia-subtab-${currentTarget.subtab}`;
        const subBtn = document.getElementById(subBtnId);
        if (subBtn) subBtn.click();
      }, 40);
    }

    let isMounted = true;
    let frameId;

    const findAndTrackElement = () => {
      if (!currentTarget.elementId) {
        if (isMounted) setCoords(null);
        return;
      }

      let attempts = 0;
      const maxAttempts = 35;
      let hasScrolled = false;

      const check = () => {
        if (!isMounted) return;
        attempts++;
        const el = document.getElementById(currentTarget.elementId);

        if (el) {
          if (!hasScrolled) {
            hasScrolled = true;
            try {
              el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
            } catch (_) {}
          }
          updateTargetCoords(currentTarget.elementId);
          if (attempts < 12) {
            frameId = requestAnimationFrame(check);
          }
        } else if (attempts < maxAttempts) {
          setTimeout(check, 40);
        }
      };

      check();
    };

    findAndTrackElement();

    const handleWindowChange = () => {
      if (currentTarget.elementId) {
        updateTargetCoords(currentTarget.elementId);
      }
    };

    window.addEventListener('resize', handleWindowChange, { passive: true });
    window.addEventListener('scroll', handleWindowChange, { passive: true, capture: true });

    return () => {
      isMounted = false;
      if (frameId) cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleWindowChange);
      window.removeEventListener('scroll', handleWindowChange, true);
    };
  }, [currentStep, updateTargetCoords]);

  // Soporte de navegación con teclado
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleSkip();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentStep]);

  const handleNext = () => {
    if (navigator.vibrate) try { navigator.vibrate(8); } catch (_) {}
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      setActiveTab('tracker');
      localStorage.setItem('rtg_app_tour_done', '1');
      onComplete();
    }
  };

  const handlePrev = () => {
    if (navigator.vibrate) try { navigator.vibrate(8); } catch (_) {}
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleSkip = () => {
    setActiveTab('tracker');
    localStorage.setItem('rtg_app_tour_done', '1');
    onComplete();
  };

  // Posicionamiento inteligente y flotante de la tarjeta optimizado para móvil
  const getPopoverCoordinates = () => {
    const isMobile = window.innerWidth <= 480;
    const popoverWidth = isMobile ? Math.min(340, window.innerWidth - 20) : Math.min(320, window.innerWidth - 28);
    const popoverHeight = isMobile ? 180 : 190;

    if (!step.elementId || !coords) {
      return {
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: `${popoverWidth}px`
      };
    }

    const idealLeft = coords.left + (coords.width / 2) - (popoverWidth / 2);
    const clampedLeft = Math.max(10, Math.min(window.innerWidth - popoverWidth - 10, idealLeft));

    const spaceBelow = window.innerHeight - (coords.top + coords.height);
    const spaceAbove = coords.top;
    let computedTop;

    if (spaceBelow >= popoverHeight + 16) {
      computedTop = coords.top + coords.height + 8;
    } else if (spaceAbove >= popoverHeight + 16) {
      computedTop = coords.top - popoverHeight - 8;
    } else {
      computedTop = window.innerHeight - popoverHeight - 75;
    }

    // Asegurar que no se solape con la barra superior ni la navegación inferior en móvil
    const minTop = 50;
    const maxTop = Math.max(minTop, window.innerHeight - popoverHeight - 65);
    computedTop = Math.max(minTop, Math.min(maxTop, computedTop));

    return {
      top: `${computedTop}px`,
      left: `${clampedLeft}px`,
      transform: 'none',
      width: `${popoverWidth}px`
    };
  };

  const popoverStyle = getPopoverCoordinates();

  return createPortal(
    <div style={{
      position: 'fixed', inset: 0, zIndex: 999998,
      pointerEvents: 'auto',
      overflow: 'hidden'
    }}>
      {/* ── Spotlight Suave con Viñeta Fluida ── */}
      {step.elementId && coords ? (
        <div
          style={{
            position: 'fixed',
            top: `${coords.top}px`,
            left: `${coords.left}px`,
            width: `${coords.width}px`,
            height: `${coords.height}px`,
            borderRadius: step.shape === 'circle' ? '50%' : '14px',
            boxShadow: isLight
              ? '0 0 0 9999px rgba(10, 10, 15, 0.48), 0 0 25px rgba(212, 168, 83, 0.55), inset 0 0 15px rgba(212, 168, 83, 0.2)'
              : '0 0 0 9999px rgba(0, 0, 0, 0.65), 0 0 30px rgba(212, 168, 83, 0.45), inset 0 0 15px rgba(212, 168, 83, 0.15)',
            border: '1.5px solid rgba(212, 168, 83, 0.85)',
            zIndex: 999998,
            pointerEvents: 'none',
            transition: 'top 0.4s cubic-bezier(0.16, 1, 0.3, 1), left 0.4s cubic-bezier(0.16, 1, 0.3, 1), width 0.4s cubic-bezier(0.16, 1, 0.3, 1), height 0.4s cubic-bezier(0.16, 1, 0.3, 1), border-radius 0.3s ease',
            animation: 'rtg-spotlight-breathe 3s ease-in-out infinite'
          }}
        />
      ) : (
        <div
          style={{
            position: 'fixed', inset: 0,
            background: isLight ? 'rgba(0, 0, 0, 0.45)' : 'rgba(0, 0, 0, 0.68)',
            backdropFilter: 'blur(6px)',
            WebkitBackdropFilter: 'blur(6px)',
            zIndex: 999998,
            pointerEvents: 'none',
            transition: 'opacity 0.4s ease'
          }}
        />
      )}

      {/* ── Tarjeta Flotante con Glassmorphism & Framer Motion ── */}
      <div
        style={{
          position: 'fixed',
          ...popoverStyle,
          zIndex: 999999,
          transition: 'top 0.4s cubic-bezier(0.16, 1, 0.3, 1), left 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
      >
        <div
          style={{
            background: isLight 
              ? 'rgba(255, 255, 255, 0.95)' 
              : 'rgba(14, 14, 18, 0.94)',
            backdropFilter: 'blur(24px) saturate(200%)',
            WebkitBackdropFilter: 'blur(24px) saturate(200%)',
            border: isLight 
              ? '1px solid rgba(212, 168, 83, 0.45)' 
              : '1px solid rgba(212, 168, 83, 0.35)',
            borderRadius: '16px',
            padding: '12px 14px 10px',
            display: 'flex', flexDirection: 'column',
            gap: '8px',
            boxShadow: isLight
              ? '0 12px 35px rgba(0, 0, 0, 0.12), 0 0 20px rgba(212, 168, 83, 0.25)'
              : '0 16px 45px rgba(0, 0, 0, 0.85), 0 0 25px rgba(212, 168, 83, 0.2)',
            boxSizing: 'border-box',
            maxHeight: '85vh',
            overflowY: 'auto'
          }}
        >
          {/* Header con Badge de Capítulo y Botón Cerrar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', borderBottom: '1px solid rgba(212, 168, 83, 0.15)', paddingBottom: '5px' }}>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: '5px',
              fontSize: '0.54rem', fontWeight: 900,
              color: 'var(--gold-mid)', letterSpacing: '0.08em', textTransform: 'uppercase',
              background: 'rgba(212, 168, 83, 0.08)',
              padding: '2px 8px', borderRadius: '20px',
              border: '1px solid rgba(212, 168, 83, 0.2)'
            }}>
              <Sparkles size={10} color="var(--gold-mid)" />
              <span>{step.chapter}</span>
            </span>

            <button 
              onClick={handleSkip} 
              style={{
                background: 'transparent', border: 'none',
                color: isLight ? '#666' : 'var(--white-dim)',
                cursor: 'pointer', display: 'flex', alignItems: 'center',
                padding: '3px', borderRadius: '50%',
                transition: 'color 0.2s, transform 0.2s'
              }}
              title={isEs ? 'Saltar Tour' : 'Skip Tour'}
            >
              <X size={14} />
            </button>
          </div>

          {/* Contenido Animado con AnimatePresence */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              style={{ textAlign: 'left', width: '100%' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                {currentStep === 0 ? (
                  <img 
                    src="/logo_pwa_ofc.webp" 
                    alt="RTG Goat" 
                    style={{ width: '22px', height: '22px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--gold-mid)' }} 
                  />
                ) : (
                  <span style={{ fontSize: '1.1rem', lineHeight: 1 }}>{step.emoji}</span>
                )}
                <h4 style={{
                  margin: 0, fontSize: '0.8rem', fontWeight: 900,
                  color: isLight ? '#1A1814' : 'var(--gold-light)',
                  letterSpacing: '0.02em', lineHeight: 1.25
                }}>
                  {step.title}
                </h4>
              </div>

              <p style={{
                margin: 0, fontSize: '0.66rem',
                color: isLight ? '#38352F' : 'var(--white-soft)',
                lineHeight: 1.45, fontWeight: 400
              }}>
                {step.desc}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* Barra de Progreso Fina y Suave */}
          <div style={{ width: '100%', height: '3px', background: 'rgba(212,168,83,0.12)', borderRadius: '3px', overflow: 'hidden' }}>
            <div style={{
              height: '100%',
              width: `${((currentStep + 1) / steps.length) * 100}%`,
              background: 'linear-gradient(90deg, var(--gold-mid), var(--gold-light))',
              borderRadius: '3px',
              transition: 'width 0.35s cubic-bezier(0.16, 1, 0.3, 1)'
            }} />
          </div>

          {/* Botones de Acción */}
          <div style={{ display: 'flex', gap: '8px', width: '100%', marginTop: '2px' }}>
            {currentStep > 0 && (
              <button 
                onClick={handlePrev}
                className="btn-ghost"
                style={{
                  flex: 1, minHeight: '38px', padding: '6px 10px',
                  fontSize: '0.64rem', fontWeight: 800,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px',
                  cursor: 'pointer', borderRadius: '8px',
                  border: '1px solid rgba(212, 168, 83, 0.25)',
                  transition: 'all 0.2s ease',
                  touchAction: 'manipulation'
                }}
              >
                <ChevronLeft size={13} />
                <span>{isEs ? 'ATRÁS' : 'BACK'}</span>
              </button>
            )}
            <button 
              onClick={handleNext}
              className="btn-gold card-glow"
              style={{
                flex: currentStep > 0 ? 1.6 : 1,
                minHeight: '38px', padding: '6px 14px',
                fontSize: '0.65rem', fontWeight: 900,
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px',
                cursor: 'pointer', borderRadius: '8px',
                background: 'linear-gradient(135deg, var(--gold-mid) 0%, var(--gold-light) 100%)',
                color: '#000',
                transition: 'all 0.2s ease',
                touchAction: 'manipulation'
              }}
            >
              <span>{currentStep === steps.length - 1 ? (isEs ? 'COMPLETAR TOUR ⚔️' : 'COMPLETE TOUR ⚔️') : (isEs ? 'SIGUIENTE' : 'NEXT')}</span>
              {currentStep < steps.length - 1 && <ChevronRight size={13} />}
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes rtg-spotlight-breathe {
          0%, 100% {
            border-color: rgba(212, 168, 83, 0.85);
          }
          50% {
            border-color: rgba(250, 225, 160, 1);
          }
        }
      `}</style>
    </div>,
    document.body
  );
}
