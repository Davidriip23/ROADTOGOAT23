import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X, Sparkles, CheckCircle2 } from 'lucide-react';
import { useRTGStore } from '../store/useRTGStore.js';

export default function AppTour({ onComplete }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [coords, setCoords] = useState(null);
  const popoverRef = useRef(null);

  const lang = useRTGStore(state => state.lang);
  const setActiveTab = useRTGStore(state => state.setActiveTab);
  const setAlquimiaSubTab = useRTGStore(state => state.setAlquimiaSubTab);
  const theme = useRTGStore(state => state.theme);
  const isLight = theme === 'light';
  const isEs = !lang || lang.startsWith('es');

  // 12 pasos ágiles de alto valor sincronizados con la arquitectura actual (6 capítulos)
  const steps = [
    // ── CAPÍTULO 1: TRACKER ──
    {
      elementId: null,
      chapter: isEs ? 'CAPÍTULO 1 • TRACKER' : 'CHAPTER 1 • TRACKER',
      title: isEs ? 'Centro de Comando RTG' : 'RTG Command Center',
      tab: 'tracker',
      desc: isEs
        ? 'Bienvenido a tu ecosistema de soberanía personal. En 12 pasos rápidos conocerás cada módulo clave de tu imperio.'
        : 'Welcome to your personal sovereignty ecosystem. In 12 quick steps you will master every core module.'
    },
    {
      elementId: 'tracker-habits',
      chapter: isEs ? 'CAPÍTULO 1 • TRACKER' : 'CHAPTER 1 • TRACKER',
      title: isEs ? 'Bitácora Operativa Diaria' : 'Daily Operational Log',
      tab: 'tracker',
      desc: isEs
        ? 'Tus disciplinas activas siempre arriba, listas para marcar sin hacer scroll. Ajusta tu arsenal o usa el Protocolo ABI debajo.'
        : 'Your active disciplines right at the top, ready to check off without scrolling.'
    },
    // ── CAPÍTULO 2: MES ──
    {
      elementId: 'calendar-grid-container',
      fallbackId: 'calendar-header',
      chapter: isEs ? 'CAPÍTULO 2 • MES' : 'CHAPTER 2 • MONTH',
      title: isEs ? 'Calendario & Streak Engine' : 'Calendar & Streak Engine',
      tab: 'calendar',
      desc: isEs
        ? 'Visualiza tu racha viva, tu anillo de dominio diario y tu historial mensual alineado de lunes a domingo, más Signos Vitales e Inteligencia.'
        : 'Track your live streak ring, monthly calendar (Mon–Sun), Vital Signs and Intelligence.'
    },
    // ── CAPÍTULO 3: MISIONES ──
    {
      elementId: 'todo-header',
      chapter: isEs ? 'CAPÍTULO 3 • MISIONES' : 'CHAPTER 3 • MISSIONS',
      title: isEs ? 'Orden de Batalla & Deep Work' : 'Order of Battle & Deep Work',
      tab: 'todo',
      desc: isEs
        ? 'Ejecuta misiones tácticas, vacía tu Bandeja de Entrada y ataca tareas difíciles en Fricción & Deep Work con acceso directo al Anclaje Kuji-in de 60s.'
        : 'Execute tactical missions, clear your Inbox and attack hard tasks in Friction & Deep Work.'
    },
    // ── CAPÍTULO 4: ALQUIMIA (4 PESTAÑAS + ARSENAL) ──
    {
      elementId: 'alquimia-subtab-bar',
      chapter: isEs ? 'CAPÍTULO 4 • ALQUIMIA' : 'CHAPTER 4 • ALCHEMY',
      title: isEs ? 'Ingeniería del Estado Interno' : 'Internal State Engineering',
      tab: 'breathing',
      alquimiaSub: 'vagal',
      desc: isEs
        ? '4 pestañas principales (Vagal, Qi > Shen, Kuji-in y Propósito) más acceso inmediato a Códice, Nutrición Táctica, Libros, Imperio Social, Sincronía, Subconsciente y Mente.'
        : '4 primary tabs (Vagal, Qi > Shen, Kuji-in, Purpose) plus direct pills for Codex, Nutrition, Books and Mind.'
    },
    {
      elementId: 'alquimia-subtab-neidan',
      chapter: isEs ? 'CAPÍTULO 4 • ALQUIMIA' : 'CHAPTER 4 • ALCHEMY',
      title: isEs ? 'Refinamiento Qi > Shen (Neidan)' : 'Qi > Shen Refinement (Neidan)',
      tab: 'breathing',
      alquimiaSub: 'neidan',
      desc: isEs
        ? 'Analogía de la Vela (San Bao), checklist postural interactivo y temporizador de 3 fases con cierre obligatorio en el Dan Tian Inferior.'
        : 'Candle Analogy (San Bao), interactive posture checklist and 3-phase timer with mandatory Lower Dan Tian close.'
    },
    {
      elementId: 'alquimia-subtab-kuji',
      chapter: isEs ? 'CAPÍTULO 4 • ALQUIMIA' : 'CHAPTER 4 • ALCHEMY',
      title: isEs ? 'Kuji-in • 9 Sellos de Enfoque' : 'Kuji-in • 9 Focus Seals',
      tab: 'breathing',
      alquimiaSub: 'kuji',
      desc: isEs
        ? 'Ritual Pre-Foco de 60s (Rin > Pyo > Retsu) y matriz de los 9 sellos para inducir calma y foco inmediato antes de ejecutar.'
        : '60s Pre-Focus Ritual (Rin > Pyo > Retsu) and 9-seal matrix for immediate focus under pressure.'
    },
    {
      elementId: 'alquimia-subtab-proposito',
      chapter: isEs ? 'CAPÍTULO 4 • ALQUIMIA' : 'CHAPTER 4 • ALCHEMY',
      title: isEs ? 'Propósito Soberano (Ikigai)' : 'Sovereign Purpose (Ikigai)',
      tab: 'breathing',
      alquimiaSub: 'proposito',
      desc: isEs
        ? 'Define tu Norte Inquebrantable y tus metas SPEC. Tu propósito se sincroniza automáticamente con la tarjeta elegante del Tracker.'
        : 'Define your North Star and SPEC goals. Syncs directly with your Tracker Ikigai card.'
    },
    // ── CAPÍTULO 5: CAPITAL ──
    {
      elementId: 'balanz-header',
      chapter: isEs ? 'CAPÍTULO 5 • CAPITAL' : 'CHAPTER 5 • CAPITAL',
      title: isEs ? 'Imperio Capital & Escalera' : 'Capital Empire & Ladder',
      tab: 'balanz',
      desc: isEs
        ? 'Soberanía financiera en tu divisa activa (COP): Presupuesto, Colchón de Paz > Motor de Ingresos > Activos Duros > Inmuebles, y Proyector Babilonia.'
        : 'Financial sovereignty: Budget, Wealth Ladder and Babylon Compounding Projector.'
    },
    {
      elementId: 'balanz-subtabs',
      fallbackId: 'balanz-header',
      chapter: isEs ? 'CAPÍTULO 5 • CAPITAL' : 'CHAPTER 5 • CAPITAL',
      title: isEs ? 'Bóveda de Decisiones & EV' : 'Decisions & EV Vault',
      tab: 'balanz',
      desc: isEs
        ? 'Calcula el Valor Esperado (EV) en 30 segundos antes de arriesgar capital, registra tus decisiones en el Diario y calibra tus parámetros.'
        : 'Calculate Expected Value (EV) in 30 seconds before risking capital and calibrate your decision journal.'
    },
    // ── CAPÍTULO 6: SISTEMA & EL GENIO ──
    {
      elementId: 'config-header',
      chapter: isEs ? 'CAPÍTULO 6 • SISTEMA' : 'CHAPTER 6 • SYSTEM',
      title: isEs ? 'Ajustes y Sincronización Nube' : 'Settings & Cloud Sync',
      tab: 'config',
      desc: isEs
        ? 'Personaliza tema claro/oscuro, divisa COP/USD, respaldos JSON y sincronización segura en la nube con tu cuenta.'
        : 'Customize light/dark theme, currency, JSON backups and secure cloud sync.'
    },
    {
      elementId: null,
      chapter: isEs ? 'CAPÍTULO 6 • SISTEMA' : 'CHAPTER 6 • SYSTEM',
      title: isEs ? 'El Genio • Mentor IA & SOS' : 'The Genie • AI Mentor & SOS',
      tab: 'tracker',
      desc: isEs
        ? 'Desde el botón flotante dorado en la esquina inferior derecha abres a El Genio (Mentor IA), Polo a Tierra (SOS), Anclaje Vagal y Cierre Nocturno. ¡A conquistar el día!'
        : 'Use the floating golden button at the bottom-right to open The Genie (AI Mentor), Grounding SOS, Vagal Anchor and Night Check-in.'
    }
  ];

  const step = steps[currentStep] || steps[0];

  const scrollAppToTop = useCallback(() => {
    try {
      const mainEl = document.querySelector('main');
      if (mainEl) mainEl.scrollTo({ top: 0, behavior: 'smooth' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (_) {}
  }, []);

  const closeTour = useCallback((markCompletedOnce = false) => {
    setActiveTab('tracker');
    localStorage.setItem('rtg_app_tour_done', '1');
    if (markCompletedOnce) {
      localStorage.setItem('rtg_app_tour_completed_once', '1');
    }
    setTimeout(scrollAppToTop, 60);
    onComplete();
  }, [setActiveTab, onComplete, scrollAppToTop]);

  const measureElement = useCallback((id, fallbackId) => {
    if (!id) {
      setCoords(null);
      return true;
    }
    const el = document.getElementById(id) || (fallbackId ? document.getElementById(fallbackId) : null);
    if (!el) return false;

    const rawRect = el.getBoundingClientRect();
    if (rawRect.width === 0 && rawRect.height === 0) return false;

    // Clamping estricto para que el spotlight nunca invada el header ni envuelva pantallas enteras
    const safeTop = 76;
    const maxSpotlightH = Math.min(rawRect.height + 12, window.innerHeight * 0.42);
    const clampedTop = Math.max(safeTop, Math.min(rawRect.top - 6, window.innerHeight - 160));
    const clampedLeft = Math.max(8, rawRect.left - 6);
    const clampedWidth = Math.min(rawRect.width + 12, window.innerWidth - clampedLeft - 8);

    setCoords({
      top: clampedTop,
      left: clampedLeft,
      width: Math.max(40, clampedWidth),
      height: Math.max(36, maxSpotlightH)
    });
    return true;
  }, []);

  useEffect(() => {
    let isMounted = true;
    let timerId = null;
    let rafId = null;

    if (step.tab) {
      setActiveTab(step.tab);
    }
    if (step.alquimiaSub && setAlquimiaSubTab) {
      setAlquimiaSubTab(step.alquimiaSub);
    }

    if (!step.elementId) {
      setCoords(null);
      return;
    }

    let attempts = 0;
    const tryLocate = () => {
      if (!isMounted) return;
      attempts += 1;
      const el = document.getElementById(step.elementId) || (step.fallbackId ? document.getElementById(step.fallbackId) : null);
      if (el) {
        try {
          el.scrollIntoView({ behavior: 'instant', block: 'center' });
        } catch (_) {}
        rafId = requestAnimationFrame(() => {
          if (isMounted) measureElement(step.elementId, step.fallbackId);
        });
      } else if (attempts < 25) {
        timerId = setTimeout(tryLocate, 45);
      } else {
        setCoords(null);
      }
    };

    timerId = setTimeout(tryLocate, 40);

    const handleResizeOrScroll = () => {
      if (step.elementId) measureElement(step.elementId, step.fallbackId);
    };

    window.addEventListener('resize', handleResizeOrScroll, { passive: true });
    window.addEventListener('scroll', handleResizeOrScroll, { passive: true, capture: true });

    return () => {
      isMounted = false;
      if (timerId) clearTimeout(timerId);
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResizeOrScroll);
      window.removeEventListener('scroll', handleResizeOrScroll, true);
    };
  }, [currentStep, step.tab, step.alquimiaSub, step.elementId, step.fallbackId, setActiveTab, setAlquimiaSubTab, measureElement]);

  const handleNext = useCallback(() => {
    if (navigator.vibrate) try { navigator.vibrate(8); } catch (_) {}
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      closeTour(true);
    }
  }, [currentStep, steps.length, closeTour]);

  const handlePrev = useCallback(() => {
    if (navigator.vibrate) try { navigator.vibrate(8); } catch (_) {}
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  }, [currentStep]);

  // Navegación por teclado (Escape siempre cierra)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeTour(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNext, handlePrev, closeTour]);

  // Posicionamiento con márgenes seguros estrictos (nunca toca header ni barra inferior #nav-bar)
  const getPopoverStyle = () => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const popoverWidth = Math.min(350, vw - 24);
    const popoverHeight = popoverRef.current?.offsetHeight || 205;
    const safeTop = 82;
    const safeBottom = 116; // Altura de #nav-bar + margen inferior seguro

    if (!step.elementId || !coords) {
      return {
        top: `${Math.max(safeTop, Math.min(vh - popoverHeight - safeBottom, (vh - popoverHeight) / 2))}px`,
        left: `${Math.max(12, (vw - popoverWidth) / 2)}px`,
        width: `${popoverWidth}px`
      };
    }

    const idealLeft = coords.left + coords.width / 2 - popoverWidth / 2;
    const clampedLeft = Math.max(12, Math.min(vw - popoverWidth - 12, idealLeft));

    const spaceBelow = vh - safeBottom - (coords.top + coords.height);
    const spaceAbove = coords.top - safeTop;

    let desiredTop;
    if (spaceBelow >= popoverHeight + 12) {
      desiredTop = coords.top + coords.height + 12;
    } else if (spaceAbove >= popoverHeight + 12) {
      desiredTop = coords.top - popoverHeight - 12;
    } else {
      desiredTop = vh - popoverHeight - safeBottom;
    }

    const maxTop = Math.max(safeTop, vh - popoverHeight - safeBottom);
    const clampedTop = Math.max(safeTop, Math.min(maxTop, desiredTop));

    return {
      top: `${clampedTop}px`,
      left: `${clampedLeft}px`,
      width: `${popoverWidth}px`
    };
  };

  const popoverStyle = getPopoverStyle();
  const isLast = currentStep === steps.length - 1;

  return createPortal(
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 999998,
        pointerEvents: 'auto',
        overflow: 'hidden',
        fontFamily: 'var(--font-ui), system-ui, -apple-system, sans-serif'
      }}
    >
      {/* Spotlight o fondo difuminado */}
      {step.elementId && coords ? (
        <div
          style={{
            position: 'fixed',
            top: `${coords.top}px`,
            left: `${coords.left}px`,
            width: `${coords.width}px`,
            height: `${coords.height}px`,
            borderRadius: '14px',
            boxShadow: isLight
              ? '0 0 0 9999px rgba(10, 10, 15, 0.50), 0 0 24px rgba(212, 168, 83, 0.55)'
              : '0 0 0 9999px rgba(0, 0, 0, 0.68), 0 0 28px rgba(212, 168, 83, 0.45)',
            border: '1.5px solid rgba(212, 168, 83, 0.9)',
            zIndex: 999998,
            pointerEvents: 'none',
            transition: 'top 0.22s ease, left 0.22s ease, width 0.22s ease, height 0.22s ease'
          }}
        />
      ) : (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: isLight ? 'rgba(10, 10, 15, 0.48)' : 'rgba(0, 0, 0, 0.72)',
            backdropFilter: 'blur(5px)',
            WebkitBackdropFilter: 'blur(5px)',
            zIndex: 999998,
            pointerEvents: 'none'
          }}
        />
      )}

      {/* Tarjeta del Tour (sin parpadeo vacío, con botón X / Omitir y contador Paso X de N) */}
      <div
        ref={popoverRef}
        role="dialog"
        aria-modal="true"
        aria-label={step.title}
        style={{
          position: 'fixed',
          ...popoverStyle,
          zIndex: 999999,
          background: isLight ? '#FFFFFF' : '#111116',
          border: '1.5px solid rgba(212, 168, 83, 0.75)',
          borderRadius: '18px',
          padding: '16px 18px',
          boxShadow: isLight
            ? '0 18px 45px rgba(0, 0, 0, 0.22)'
            : '0 20px 50px rgba(0, 0, 0, 0.82), 0 0 24px rgba(212, 168, 83, 0.16)',
          color: isLight ? '#1E1C18' : '#F5F5F7',
          transition: 'top 0.22s ease, left 0.22s ease'
        }}
      >
        {/* Cabecera: Capítulo + Contador + Botón X / Omitir */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <span
              style={{
                fontSize: '0.58rem',
                fontWeight: 800,
                letterSpacing: '0.1em',
                color: isLight ? '#7A5410' : '#F5D061',
                background: isLight ? 'rgba(154, 111, 24, 0.12)' : 'rgba(212, 168, 83, 0.14)',
                border: '1px solid rgba(212, 168, 83, 0.35)',
                padding: '3px 8px',
                borderRadius: '999px'
              }}
            >
              {step.chapter}
            </span>
            <span
              style={{
                fontSize: '0.62rem',
                fontWeight: 700,
                fontFamily: 'var(--font-mono), monospace',
                color: isLight ? '#57524A' : '#9CA3AF'
              }}
            >
              {isEs ? `Paso ${currentStep + 1} de ${steps.length}` : `Step ${currentStep + 1} of ${steps.length}`}
            </span>
          </div>

          <button
            type="button"
            onClick={() => closeTour(false)}
            aria-label={isEs ? 'Omitir tour' : 'Skip tour'}
            title={isEs ? 'Omitir tour (Esc)' : 'Skip tour (Esc)'}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              background: isLight ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(212, 168, 83, 0.3)',
              borderRadius: '999px',
              padding: '4px 8px',
              color: isLight ? '#57524A' : '#D1D5DB',
              fontSize: '0.62rem',
              fontWeight: 700,
              cursor: 'pointer',
              flexShrink: 0
            }}
          >
            <span>{isEs ? 'Omitir' : 'Skip'}</span>
            <X size={13} />
          </button>
        </div>

        {/* Título y descripción */}
        <h4
          style={{
            margin: '0 0 6px',
            fontSize: '0.98rem',
            fontWeight: 800,
            color: isLight ? '#1E1C18' : '#FFE8A3',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <Sparkles size={15} color={isLight ? '#9A6F18' : '#F5D061'} style={{ flexShrink: 0 }} />
          <span>{step.title}</span>
        </h4>

        <p
          style={{
            margin: '0 0 14px',
            fontSize: '0.78rem',
            lineHeight: 1.5,
            color: isLight ? '#44403C' : '#D1D5DB'
          }}
        >
          {step.desc}
        </p>

        {/* Barra de progreso */}
        <div
          style={{
            height: '3px',
            width: '100%',
            background: isLight ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.08)',
            borderRadius: '99px',
            overflow: 'hidden',
            marginBottom: '12px'
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${((currentStep + 1) / steps.length) * 100}%`,
              background: 'linear-gradient(90deg, #D4AF37 0%, #F5D061 100%)',
              transition: 'width 0.25s ease'
            }}
          />
        </div>

        {/* Controles Atrás / Siguiente */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
          <button
            type="button"
            onClick={handlePrev}
            disabled={currentStep === 0}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '8px 12px',
              borderRadius: '10px',
              border: '1px solid rgba(212, 168, 83, 0.3)',
              background: 'transparent',
              color: currentStep === 0 ? (isLight ? '#A8A29E' : '#52525B') : (isLight ? '#1E1C18' : '#F5F5F7'),
              fontSize: '0.7rem',
              fontWeight: 700,
              cursor: currentStep === 0 ? 'not-allowed' : 'pointer',
              opacity: currentStep === 0 ? 0.5 : 1
            }}
          >
            <ChevronLeft size={14} />
            <span>{isEs ? 'ATRÁS' : 'BACK'}</span>
          </button>

          <button
            type="button"
            onClick={handleNext}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '8px 16px',
              borderRadius: '10px',
              border: 'none',
              background: 'linear-gradient(135deg, #D4AF37 0%, #F5D061 100%)',
              color: '#0B0B0D',
              fontSize: '0.72rem',
              fontWeight: 900,
              letterSpacing: '0.05em',
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(212, 168, 83, 0.35)'
            }}
          >
            {isLast ? (
              <>
                <CheckCircle2 size={14} />
                <span>{isEs ? 'COMPLETAR TOUR' : 'FINISH TOUR'}</span>
              </>
            ) : (
              <>
                <span>{isEs ? 'SIGUIENTE' : 'NEXT'}</span>
                <ChevronRight size={14} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
