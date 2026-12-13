import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import {
  Calendar as CalendarIcon, Target, Wind, BookOpen, ListChecks, X, Flame, Wallet, Settings as SettingsIcon, Bell, Cloud, AlertTriangle, Moon
} from 'lucide-react';
import { auth, getCloudData, syncLocalDataToCloud, collectLocalRTGData, resolveRedirectLogin } from './firebase.js';
import { onAuthStateChanged } from 'firebase/auth';

// Auto-retry helper for dynamic imports on new deployments
function lazyWithRetry(componentImport) {
  return lazy(async () => {
    const pageHasBeenForceRefreshed = JSON.parse(
      window.sessionStorage.getItem('rtg_retry_lazy_refresh') || 'false'
    );
    try {
      const component = await componentImport();
      window.sessionStorage.setItem('rtg_retry_lazy_refresh', 'false');
      return component;
    } catch (error) {
      if (!pageHasBeenForceRefreshed) {
        window.sessionStorage.setItem('rtg_retry_lazy_refresh', 'true');
        window.location.reload();
        return { default: () => null };
      }
      throw error;
    }
  });
}

// Carga perezosa (Lazy Loading) de las pestañas con auto-recuperación
const TrackerTab   = lazyWithRetry(() => import('./tabs/TrackerTab.jsx'));
const TodoTab      = lazyWithRetry(() => import('./tabs/TodoTab.jsx'));
const AlquimiaTab  = lazyWithRetry(() => import('./tabs/AlquimiaTab.jsx'));
const CalendarTab  = lazyWithRetry(() => import('./tabs/CalendarTab.jsx'));
const ConfigTab    = lazyWithRetry(() => import('./tabs/ConfigTab.jsx'));
const BalanzTab    = lazyWithRetry(() => import('./tabs/BalanzTab.jsx'));

// Lazy load del modal de Polo a Tierra (exportación nombrada de AlquimiaTab.jsx)
const PoloATierraModal = lazyWithRetry(() => import('./tabs/AlquimiaTab.jsx').then(m => ({ default: m.PoloATierraModal })));

import MorphicBackground from './components/MorphicBackground.jsx';
import GoldenDustBackground from './components/GoldenDustBackground.jsx';
import ShootingStar from './components/ShootingStar.jsx';
import { SparklesCore } from './components/Sparkles.jsx';
import Onboarding from './components/Onboarding.jsx';
import NightCheckin from './components/NightCheckin.jsx';
import MorningCelebration from './components/MorningCelebration.jsx';
import MorningRitual from './components/MorningRitual.jsx';
import FABPoloATierra from './components/FABPoloATierra.jsx';
import FABGenioHub from './components/FABGenioHub.jsx';
import SatsSessionModal from './components/SatsSessionModal.jsx';
import PrimingSessionModal from './components/PrimingSessionModal.jsx';
import Celebration100 from './components/Celebration100.jsx';
import AppTour from './components/AppTour.jsx';
import LexicoModal from './components/LexicoModal.jsx';
import ModuleLockScreen from './components/ModuleLockScreen.jsx';
import MentorAIChat from './components/MentorAIChat.jsx';
import SovereignAuthModal from './components/SovereignAuthModal.jsx';

import { useRTGStore, selectCurrentPhaseHabits, selectProgress, selectStreak, sanitizeSovereignName } from './store/useRTGStore.js';
import { saveDayClose, readHistory } from './hooks/useLocalStorage.js';
import { phases } from './data/phases.js';
import { t } from './data/translations.js';

// ─── RELOJ ────────────────────────────────────────────────────────────────────
function LuxuryClock({ clock24h = true, lang = 'es' }) {
  const [date, setDate] = useState(new Date());
  useEffect(() => { const t = setInterval(() => setDate(new Date()), 1000); return () => clearInterval(t); }, []);
  
  let time = "";
  if (clock24h) {
    const hrs = String(date.getHours()).padStart(2, '0');
    const mins = String(date.getMinutes()).padStart(2, '0');
    time = `${hrs}:${mins}`;
  } else {
    let hrs = date.getHours();
    const ampm = hrs >= 12 ? 'PM' : 'AM';
    hrs = hrs % 12;
    hrs = hrs ? hrs : 12;
    const mins = String(date.getMinutes()).padStart(2, '0');
    time = `${String(hrs).padStart(2, '0')}:${mins} ${ampm}`;
  }
  
  const day = date.toLocaleDateString(lang.startsWith('es') ? 'es-CO' : 'en-US', { 
    weekday: 'short', 
    day: 'numeric', 
    month: 'short' 
  }).toUpperCase().replace('.', '');

  return (
    <div style={{ textAlign: 'right', minWidth: '55px' }}>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.15rem', fontWeight: 700, color: 'var(--white-soft)', lineHeight: 1 }}>{time}</div>
      <div className="label" style={{ color: 'var(--gold-mid)', fontSize: '0.48rem', marginTop: '2px', whiteSpace: 'nowrap' }}>{day}</div>
    </div>
  );
}

// ─── APP PRINCIPAL ────────────────────────────────────────────────────────────
export default function App() {
  const [showSplash, setShowSplash] = useState(() => window.sessionStorage.getItem('rtg_splash_seen') !== '1');
  const [splashQuote, setSplashQuote] = useState({
    latin: 'SEMPER FIDELIS',
    translation: 'Siempre fiel. Leal a tu visión y a tus principios sin importar la tormenta.'
  });
  const [isNightAmbient, setIsNightAmbient] = useState(false);
  const [showDailyDecree, setShowDailyDecree] = useState(false);
  const [genieChatOpen, setGenieChatOpen] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [firebaseUserState, setFirebaseUserState] = useState(null);
  
  // ─── ESTADOS GLOBALES DE ZUSTAND ───
  const sovereignName = useRTGStore(state => state.sovereignName);
  const setSovereignName = useRTGStore(state => state.setSovereignName);
  const activeTab = useRTGStore(state => state.activeTab);
  const setActiveTab = useRTGStore(state => state.setActiveTab);
  const showOnboarding = useRTGStore(state => state.showOnboarding);
  const setShowOnboarding = useRTGStore(state => state.setShowOnboarding);
  const showAppTour = useRTGStore(state => state.showAppTour);
  const setShowAppTour = useRTGStore(state => state.setShowAppTour);
  const isPremium = useRTGStore(state => state.isPremium);
  const showCelebration = useRTGStore(state => state.showCelebration);
  const setShowCelebration = useRTGStore(state => state.setShowCelebration);
  const showRitual = useRTGStore(state => state.showRitual);
  const setShowRitual = useRTGStore(state => state.setShowRitual);
  const showJournal = useRTGStore(state => state.showJournal);
  const setShowJournal = useRTGStore(state => state.setShowJournal);
  const isEmergencyOpen = useRTGStore(state => state.isEmergencyOpen);
  const setIsEmergencyOpen = useRTGStore(state => state.setIsEmergencyOpen);
  const showSatsSession = useRTGStore(state => state.showSatsSession);
  const showPrimingSession = useRTGStore(state => state.showPrimingSession);
  const show100Celebration = useRTGStore(state => state.show100Celebration);
  const setShow100Celebration = useRTGStore(state => state.setShow100Celebration);
  const commitContract = useRTGStore(state => state.commitContract);
  const setCommitContract = useRTGStore(state => state.setCommitContract);
  const lastContractWeek = useRTGStore(state => state.lastContractWeek);
  const setLastContractWeek = useRTGStore(state => state.setLastContractWeek);
  
  // Deep Work Engine
  const deepWorkRunning = useRTGStore(state => state.deepWorkRunning);
  const deepWorkSeconds = useRTGStore(state => state.deepWorkSeconds);
  const deepWorkTaskTitle = useRTGStore(state => state.deepWorkTaskTitle);
  const tickDeepWork = useRTGStore(state => state.tickDeepWork);
  const stopDeepWork = useRTGStore(state => state.stopDeepWork);
  
  const lang = useRTGStore(state => state.lang);
  const setLang = useRTGStore(state => state.setLang);
  const theme = useRTGStore(state => state.theme);
  const setTheme = useRTGStore(state => state.setTheme);
  const clock24h = useRTGStore(state => state.clock24h);
  const setClock24h = useRTGStore(state => state.setClock24h);
  const particlesEnabled = useRTGStore(state => state.particlesEnabled);
  
  const customHabits = useRTGStore(state => state.customHabits);
  const setCustomHabits = useRTGStore(state => state.setCustomHabits);
  const activeHabitsIds = useRTGStore(state => state.activeHabitsIds);
  const setActiveHabitsIds = useRTGStore(state => state.setActiveHabitsIds);
  
  const habitsStatus = useRTGStore(state => state.habitsStatus);
  const toggleHabit = useRTGStore(state => state.toggleHabit);

  // Derived selectors
  const progress = useRTGStore(selectProgress);
  const streak = useRTGStore(selectStreak);
  const currentPhaseHabits = useRTGStore(selectCurrentPhaseHabits);

  // ALERTAS PREDICTIVAS Y RESILIENCIA
  const history = readHistory();
  const todayKey = new Date().toISOString().split('T')[0];
  const closedDays = Object.values(history).filter(d => d && d.closed);
  const lateCloses = closedDays.filter(d => d.closedAt && new Date(d.closedAt).getHours() >= 18).length;
  const lateCloseRate = closedDays.length > 0 ? lateCloses / closedDays.length : 0;
  const todayClosed = history[todayKey] && history[todayKey].closed;
  
  const showLateCloseWarning = 
    new Date().getHours() >= 18 && 
    !todayClosed && 
    progress < 100 && 
    closedDays.length >= 1 && 
    lateCloseRate < 0.30;

  // ── CONTRATO SEMANAL AUTOMÁTICO ──
  const getISOWeek = (d) => {
    const date = new Date(d.getTime());
    if (date.getDay() === 0) {
      date.setDate(date.getDate() + 1);
    }
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() + 3 - (date.getDay() + 6) % 7);
    const week1 = new Date(date.getFullYear(), 0, 4);
    return date.getFullYear() + '-W' + String(1 + Math.round(((date - week1) / 86400000 - 3 + (week1.getDay() + 6) % 7) / 7)).padStart(2, '0');
  };

  const [showWeeklyContract, setShowWeeklyContract] = useState(() => {
    const initialSplash = sessionStorage.getItem('rtg_splash_seen') !== '1';
    const initialOnboarding = localStorage.getItem('rtg_onboarding_done') !== '1';
    if (initialSplash || initialOnboarding) return false;

    const commitContract = useRTGStore.getState().commitContract;
    const lastContractWeek = useRTGStore.getState().lastContractWeek;
    
    const getISOWeekLocal = (d) => {
      const date = new Date(d.getTime());
      if (date.getDay() === 0) date.setDate(date.getDate() + 1);
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() + 3 - (date.getDay() + 6) % 7);
      const week1 = new Date(date.getFullYear(), 0, 4);
      return date.getFullYear() + '-W' + String(1 + Math.round(((date - week1) / 86400000 - 3 + (week1.getDay() + 6) % 7) / 7)).padStart(2, '0');
    };

    const now = new Date();
    const dayOfWeek = now.getDay();
    const currentWeek = getISOWeekLocal(now);
    const needsContract = !commitContract || lastContractWeek !== currentWeek;
    return !!(needsContract && (dayOfWeek === 0 || dayOfWeek === 1));
  });

  const [weeklyContractInput, setWeeklyContractInput] = useState('');
  const [showLexicon, setShowLexicon] = useState(false);

  useEffect(() => {
    const isTourDone = localStorage.getItem('rtg_app_tour_done') === '1';
    const isJustOnboarded = window.sessionStorage.getItem('rtg_just_onboarded') === '1';
    if (showSplash || showOnboarding || showAppTour || showLexicon || !isTourDone || isJustOnboarded) return;
    const timer = setTimeout(() => {
      const now = new Date();
      const dayOfWeek = now.getDay(); // 0=Sun, 1=Mon
      const currentWeek = getISOWeek(now);
      const needsContract = !commitContract || lastContractWeek !== currentWeek;
      if (needsContract && (dayOfWeek === 0 || dayOfWeek === 1)) {
        setShowWeeklyContract(true);
      }
    }, 3500);
    return () => clearTimeout(timer);
  }, [showSplash, showOnboarding, showAppTour, showLexicon]);

  useEffect(() => {
    const isTourDone = localStorage.getItem('rtg_app_tour_done') === '1';
    const isJustOnboarded = window.sessionStorage.getItem('rtg_just_onboarded') === '1';
    if (showSplash || showOnboarding || showAppTour || showLexicon || !isTourDone || isJustOnboarded) return;
    const timer = setTimeout(() => {
      const isDisabled = localStorage.getItem('rtg_daily_decree_disabled') === 'true';
      if (isDisabled) return;
      
      const todayStr = new Date().toISOString().split('T')[0];
      const lastSeen = localStorage.getItem('rtg_daily_decree_seen');
      if (lastSeen !== todayStr) {
        setShowDailyDecree(true);
      }
    }, 3500);
    return () => clearTimeout(timer);
  }, [showSplash, showOnboarding, showAppTour, showLexicon]);



  // ── NIGHT CHECK-IN REMINDER ──
  const [showNightReminder, setShowNightReminder] = useState(false);
  const [showNightCheckWarningModal, setShowNightCheckWarningModal] = useState(false);
  const [appUsageSeconds, setAppUsageSeconds] = useState(0);

  // Active usage timer (starts counting only after Onboarding AND AppTour are 100% complete)
  useEffect(() => {
    const isTourDone = localStorage.getItem('rtg_app_tour_done') === '1';
    const isOnboardingDone = localStorage.getItem('rtg_onboarding_done') === '1';
    if (showSplash || showOnboarding || showAppTour || !isTourDone || !isOnboardingDone) return;

    const timer = setInterval(() => {
      setAppUsageSeconds(prev => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [showSplash, showOnboarding, showAppTour]);

  // Night check-in auto-modal & reminder (requires 10+ minutes = 600s of active usage)
  useEffect(() => {
    const isTourDone = localStorage.getItem('rtg_app_tour_done') === '1';
    const isOnboardingDone = localStorage.getItem('rtg_onboarding_done') === '1';
    if (showSplash || showOnboarding || showAppTour || !isTourDone || !isOnboardingDone) return;

    // Requiere mínimo 10 minutos (600 segundos) de uso activo de la app
    if (appUsageSeconds < 600) return;

    const checkNight = () => {
      const hrs = new Date().getHours();
      setShowNightReminder(hrs >= 21 && !todayClosed);
      
      // Trigger a strong modal if after 21:00 and they haven't closed yet + 10 mins of usage
      if (hrs >= 21 && !todayClosed && !sessionStorage.getItem('rtg_night_modal_shown')) {
        setShowNightCheckWarningModal(true);
        sessionStorage.setItem('rtg_night_modal_shown', '1');
      }
    };
    checkNight();
  }, [showSplash, showOnboarding, showAppTour, todayClosed, appUsageSeconds]);

  // ── BEFOREUNLOAD WARNING ──
  useEffect(() => {
    const handler = (e) => {
      const hrs = new Date().getHours();
      if (hrs >= 20 && !todayClosed) {
        e.preventDefault();
        e.returnValue = '';
        // Most browsers require this for a prompt.
      }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [todayClosed]);
  // ── LISTENER GLOBAL DE AUTH MODAL (SIEMPRE ACTIVO, INCLUSO EN ONBOARDING) ──
  useEffect(() => {
    const onOpenAuth = () => setShowAuthModal(true);
    window.addEventListener('rtg:open-auth', onOpenAuth);
    return () => window.removeEventListener('rtg:open-auth', onOpenAuth);
  }, []);

  // ── FIREBASE CLOUD AUTO-SYNC ENGINE (SILENT & CRASH-PROOF) ──
  useEffect(() => {
    resolveRedirectLogin().catch(() => {});
    if (!auth) return;
    let unsubscribeStore = null;
    let timeoutId = null;

    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser) => {
      setFirebaseUserState(firebaseUser || null);
      if (unsubscribeStore) {
        unsubscribeStore();
        unsubscribeStore = null;
      }
      clearTimeout(timeoutId);

      if (firebaseUser) {
        window.localStorage.setItem('rtg_active_user_uid', firebaseUser.uid);
        unsubscribeStore = useRTGStore.subscribe(() => {
          clearTimeout(timeoutId);
          timeoutId = setTimeout(() => {
            syncLocalDataToCloud(firebaseUser.uid, collectLocalRTGData(), { silent: true });
          }, 4000);
        });
      }
    });

    const onOpenAuth = () => setShowAuthModal(true);
    window.addEventListener('rtg:open-auth', onOpenAuth);

    return () => {
      unsubscribeAuth();
      if (unsubscribeStore) unsubscribeStore();
      clearTimeout(timeoutId);
      window.removeEventListener('rtg:open-auth', onOpenAuth);
    };
  }, []);
  // ── NUDGE ENGINE ──
  const [currentNudge, setCurrentNudge] = useState(null);
  useEffect(() => {
    if (showSplash || showOnboarding) return;
    const hrs = new Date().getHours();
    const completedCount = Object.values(habitsStatus).filter(Boolean).length;
    if (completedCount === 0 && hrs >= 12 && !todayClosed) {
      setCurrentNudge(lang.startsWith('en')
        ? '⚡ You haven\'t started your forge. The first habit breaks inertia.'
        : '⚡ No has iniciado tu forja. El primer hábito rompe la inercia.');
    } else if (progress < 30 && hrs >= 15 && !todayClosed) {
      setCurrentNudge(lang.startsWith('en')
        ? `⚠️ Your day is at ${progress}%. You still have time. Check a habit now.`
        : `⚠️ Tu día va al ${progress}%. Aún tienes tiempo. Marca un hábito ya.`);
    } else {
      setCurrentNudge(null);
    }
  }, [showSplash, showOnboarding, progress, habitsStatus, todayClosed, lang]);

  useEffect(() => {
    const handleStorageChange = () => {
      let raw = localStorage.getItem('rtg_sovereign_name') || 'Soberano';
      try {
        raw = JSON.parse(raw);
      } catch (e) {}
      const name = sanitizeSovereignName(raw);
      if (name !== sovereignName) {
        setSovereignName(name);
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [sovereignName, setSovereignName]);

  useEffect(() => {
    if (theme === 'light') {
      document.body.classList.add('theme-light');
    } else {
      document.body.classList.remove('theme-light');
    }
  }, [theme]);

  useEffect(() => {
    if (localStorage.getItem('rtg_trigger_sats_next') === '1') {
      localStorage.removeItem('rtg_trigger_sats_next');
      useRTGStore.getState().setShowSatsSession(true);
    }
  }, []);

  useEffect(() => {
    const checkNightMode = () => {
      const hrs = new Date().getHours();
      const isNight = hrs >= 22 || hrs < 6;
      setIsNightAmbient(isNight);
    };
    checkNightMode();
    const interval = setInterval(checkNightMode, 60000);
    return () => clearInterval(interval);
  }, []);

  // Deep Work tick interval
  useEffect(() => {
    if (!deepWorkRunning) return;
    const dw = setInterval(() => useRTGStore.getState().tickDeepWork(), 1000);
    return () => clearInterval(dw);
  }, [deepWorkRunning]);

  useEffect(() => {
    const isTourDone = localStorage.getItem('rtg_app_tour_done') === '1';
    const isJustOnboarded = window.sessionStorage.getItem('rtg_just_onboarded') === '1';
    if (!showSplash && !showOnboarding && !showAppTour && !showLexicon && isTourDone && !isJustOnboarded) {
      const timer = setTimeout(() => {
        const now = new Date();
        const hrs = now.getHours();
        const isMorningWindow = hrs >= 5 && hrs < 12;
        const todayStr = now.toISOString().split('T')[0];
        const lastCelebration = localStorage.getItem('rtg_last_celebration_date');
        const lastRitual = localStorage.getItem('rtg_last_ritual_date');

        if (isMorningWindow && lastCelebration !== todayStr) {
          useRTGStore.getState().setShowCelebration(true);
        } else if (isMorningWindow && lastRitual !== todayStr) {
          useRTGStore.getState().setShowRitual(true);
        }
      }, 2500);

      return () => clearTimeout(timer);
    }
  }, [showSplash, showOnboarding, showAppTour, showLexicon]);

  // ponytail: Prefetch all lazy tab chunks after first render to kill "CALIBRANDO ARSENAL..." spinner on tab switch
  useEffect(() => {
    const t = setTimeout(() => {
      import('./tabs/BalanzTab.jsx');
      import('./tabs/TodoTab.jsx');
      import('./tabs/AlquimiaTab.jsx');
      import('./tabs/CalendarTab.jsx');
      import('./tabs/ConfigTab.jsx');
    }, 300);
    return () => clearTimeout(t);
  }, []);

  // ponytail: Global Escape key handler to dismiss any open modal cleanly
  useEffect(() => {
    const handleGlobalEscape = (e) => {
      if (e.key !== 'Escape') return;
      if (showDailyDecree) {
        const todayStr = new Date().toISOString().split('T')[0];
        localStorage.setItem('rtg_daily_decree_seen', todayStr);
        setShowDailyDecree(false);
        return;
      }
      if (showWeeklyContract) { setShowWeeklyContract(false); return; }
      if (showNightCheckWarningModal) { setShowNightCheckWarningModal(false); return; }
      if (showLexicon) {
        localStorage.setItem('rtg_lexicon_seen', '1');
        setShowLexicon(false);
        return;
      }
      if (genieChatOpen) { setGenieChatOpen(false); return; }
      if (isEmergencyOpen) { setIsEmergencyOpen(false); return; }
      if (showJournal) { setShowJournal(false); return; }
      if (showRitual) { setShowRitual(false); return; }
      if (showCelebration) { setShowCelebration(false); return; }
      if (showAuthModal) { setShowAuthModal(false); return; }
      if (showSatsSession) { useRTGStore.getState().setShowSatsSession(false); return; }
      if (showPrimingSession) { useRTGStore.getState().setShowPrimingSession(false); return; }
      if (show100Celebration) { setShow100Celebration(false); return; }
    };
    window.addEventListener('keydown', handleGlobalEscape);
    return () => window.removeEventListener('keydown', handleGlobalEscape);
  }, [
    showDailyDecree, showWeeklyContract, showNightCheckWarningModal, showLexicon,
    genieChatOpen, isEmergencyOpen, showJournal, showRitual, showCelebration,
    showAuthModal, showSatsSession, showPrimingSession, show100Celebration
  ]);

  // ponytail: When AppTour activates (e.g. REPETIR TOUR from ConfigTab), dismiss blocking modals
  useEffect(() => {
    if (showAppTour) {
      setShowWeeklyContract(false);
      setShowDailyDecree(false);
    }
  }, [showAppTour]);

  // Sincronizar selección del onboarding si existe
  const syncOnboardingHabits = () => {
    try {
      const stored = localStorage.getItem('rtg_custom_habits');
      if (stored) {
        const onboardingHabits = JSON.parse(stored);
        if (onboardingHabits.length > 0) {
          // Mapear presets predefinidos
          const onboardingIds = onboardingHabits
            .filter(h => !h.custom)
            .map(h => {
              if (h.id === 'p_gratitud') return 'h0_gratitud';
              if (h.id === 'p_5am') return 'h0_5am';
              if (h.id === 'p_hidratacion') return 'h1';
              if (h.id === 'p_respiracion') return 'h2';
              if (h.id === 'p_dopamina') return 'h3';
              if (h.id === 'p_calibracion') return 'h4';
              if (h.id === 'p_deepwork') return 'h5';
              if (h.id === 'p_finanzas') return 'h6';
              if (h.id === 'p_fuel') return 'p_fuel';
              if (h.id === 'p_imperio') return 'h8';
              if (h.id === 'p_fisico') return 'h9';
              if (h.id === 'p_goat') return 'h10';
              if (h.id === 'p_lectura') return 'p_lectura';
              if (h.id === 'p_journaling') return 'p_journaling';
              if (h.id === 'p_coldshower') return 'p_coldshower';
              if (h.id === 'p_nophone') return 'p_nophone';
              return h.id;
            });

          // Extraer hábitos personalizados
          const customs = onboardingHabits
            .filter(h => h.custom === true)
            .map((h, i) => ({
              id: h.id || `p_custom_${Date.now()}_${i}`,
              icon: h.icon || '⚔️',
              name: h.name,
              custom: true
            }));

          if (customs.length > 0) {
            setCustomHabits(prev => {
              const merged = [...prev];
              customs.forEach(c => {
                if (!merged.some(m => m.name.toLowerCase().trim() === c.name.toLowerCase().trim())) {
                  merged.push(c);
                }
              });
              return merged;
            });

            // Activar todos en activeHabitsIds
            const customIds = customs.map(c => c.id);
            const merged = Array.from(new Set([...onboardingIds, ...customIds]));
            setActiveHabitsIds(merged);
          } else {
            const merged = Array.from(new Set(onboardingIds));
            setActiveHabitsIds(merged);
          }
        }
        // Limpiar para evitar múltiples ejecuciones
        localStorage.removeItem('rtg_custom_habits');
      }
    } catch (e) {
      console.error("Error al sincronizar onboarding:", e);
    }
  };

  useEffect(() => {
    syncOnboardingHabits();
  }, []);

  const handleOnboardingComplete = (detail) => {
    if (detail.theme) setTheme(detail.theme);
    if (detail.lang) setLang(detail.lang);
    if (detail.clock) setClock24h(detail.clock === '24h');
    window.sessionStorage.setItem('rtg_just_onboarded', '1');
    // Marcar tour inicial como opcional desde Ajustes para que el usuario nuevo aterrice directo al Tracker en <30s
    localStorage.setItem('rtg_app_tour_done', '1');
    const todayStr = new Date().toISOString().split('T')[0];
    localStorage.setItem('rtg_daily_decree_seen', todayStr);
    localStorage.setItem('rtg_last_celebration_date', todayStr);
    localStorage.setItem('rtg_last_ritual_date', todayStr);
    useRTGStore.getState().setShowAppTour(false);
    setShowOnboarding(false);
    // Sincronizar inmediatamente al completar onboarding
    syncOnboardingHabits();
    // Forzar actualización de todo el store desde localStorage
    useRTGStore.getState().syncStoreFromStorage();
  };

  // ── ESTADOS DEL SISTEMA GLOBAL DE ALARMA DE RECORDATORIOS ──
  const [activeAlarm, setActiveAlarm] = useState(null);
  const alarmIntervalRef = useRef(null);
  const alarmCtxRef = useRef(null);

  const startAlarmSound = () => {
    try {
      if (!alarmCtxRef.current) {
        alarmCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      const ctx = alarmCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      const playPulse = () => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        gain.gain.setValueAtTime(0.18, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.5);
      };

      playPulse();
      const interval = setInterval(playPulse, 900);
      alarmIntervalRef.current = interval;
    } catch (e) {
      console.warn("Alarm audio failed:", e);
    }
  };

  const stopAlarmSound = () => {
    if (alarmIntervalRef.current) {
      clearInterval(alarmIntervalRef.current);
      alarmIntervalRef.current = null;
    }
  };

  const handleDismissAlarm = () => {
    setActiveAlarm(null);
  };

  // Pre-cargar y activar el Audio Context de la alarma en la primera interacción del usuario (para Safari iOS / Chrome)
  useEffect(() => {
    const initAudio = () => {
      try {
        if (!alarmCtxRef.current) {
          alarmCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (alarmCtxRef.current.state === 'suspended') {
          alarmCtxRef.current.resume().catch(() => {});
        }
      } catch (err) {
        console.warn("Failed to pre-warm alarm AudioContext:", err);
      }
      // Remover los listeners tras la primera interacción
      window.removeEventListener('click', initAudio);
      window.removeEventListener('touchstart', initAudio);
    };
    window.addEventListener('click', initAudio);
    window.addEventListener('touchstart', initAudio, { passive: true });
    return () => {
      window.removeEventListener('click', initAudio);
      window.removeEventListener('touchstart', initAudio);
    };
  }, []);

  // Polling de alarmas cada 4 segundos
  useEffect(() => {
    const checkInterval = setInterval(() => {
      const activeUid = localStorage.getItem('rtg_active_user_uid') || 'local';
      
      let reminders = [];
      try {
        const item = localStorage.getItem(`rtg_calendar_reminders_${activeUid}`);
        reminders = item ? JSON.parse(item) : [];
      } catch (e) {
        try {
          const itemGlobal = localStorage.getItem(`rtg_calendar_reminders_global`);
          reminders = itemGlobal ? JSON.parse(itemGlobal) : [];
        } catch(err) { reminders = []; }
      }

      if (!Array.isArray(reminders) || reminders.length === 0) return;

      const now = new Date();
      let updated = false;

      reminders.forEach(rem => {
        if (!rem.triggered) {
          try {
            const [year, month, day] = rem.date.split('-').map(Number);
            const [hours, minutes] = rem.time.split(':').map(Number);
            const remDateTime = new Date(year, month - 1, day, hours, minutes, 0);

            if (!isNaN(remDateTime.getTime()) && remDateTime <= now && !activeAlarm) {
              setActiveAlarm(rem);
              rem.triggered = true;
              updated = true;
            }
          } catch (err) {
            console.error("Error al procesar fecha del recordatorio:", err);
          }
        }
      });

      if (updated) {
        localStorage.setItem(`rtg_calendar_reminders_${activeUid}`, JSON.stringify(reminders));
        localStorage.setItem(`rtg_calendar_reminders_global`, JSON.stringify(reminders));
        window.dispatchEvent(new CustomEvent('rtg:reminders-updated', { detail: reminders }));
      }
    }, 4000);

    return () => clearInterval(checkInterval);
  }, [activeAlarm]);

  useEffect(() => {
    if (activeAlarm) {
      startAlarmSound();
    } else {
      stopAlarmSound();
    }
    return () => stopAlarmSound();
  }, [activeAlarm]);

  const splashQuotes = [
    { latin: "Semper Fidelis", es: "Siempre fiel. Leal a tu visión y a tus principios sin importar la tormenta.", en: "Always faithful. Loyal to your vision and principles regardless of the storm." },
    { latin: "Memento Mori", es: "Recuerda que vas a morir. No malgastes tu tiempo en trivialidades; haz que cada segundo cuente.", en: "Remember that you must die. Do not waste your time on trivialities; make every second count." },
    { latin: "Carpe Diem", es: "Aprovecha el día. Conquista el presente; la acción inmediata es tu único activo.", en: "Seize the day. Conquer the present; immediate action is your only asset." },
    { latin: "Amor Fati", es: "Amor al destino. Ama tu camino, abraza cada dificultad como combustible para tu grandeza.", en: "Love of fate. Love your path, embrace every difficulty as fuel for your greatness." },
    { latin: "Ad Astra Per Aspera", es: "Hacia las estrellas a través de la dificultad. El sendero del GOAT exige templarse en el fuego.", en: "To the stars through hardship. The path of the GOAT requires tempering in the fire." },
    { latin: "Aut Viam Inveniam Aut Faciam", es: "Encontraré un camino o construiré uno propio. La soberanía mental absoluta ante el obstáculo.", en: "I will find a way or make one. Absolute mental sovereignty in the face of the obstacle." },
    { latin: "Veni, Vidi, Vici", es: "Vine, vi, vencí. La autoconquista es la victoria más grande de tu vida.", en: "I came, I saw, I conquered. Self-conquest is the greatest victory of your life." },
    { latin: "Acta Non Verba", es: "Acciones, no palabras. El valor real se mide en la ejecución, no en discursos o promesas.", en: "Actions, not words. Real value is measured in execution, not in speeches or promises." },
    { latin: "Fortes Fortuna Adiuvat", es: "La fortuna ayuda a los valientes. El universo premia la audacia y la acción decisiva.", en: "Fortune favors the brave. The universe rewards audacity and decisive action." },
    { latin: "Aude Sapere", es: "Atrévete a saber. Despierta tu intelecto y cuestiona los límites autoimpuestos.", en: "Dare to know. Awaken your intellect and question self-imposed limits." },
    { latin: "Gnosce Te Ipsum", es: "Conócete a ti mismo. El dominio sobre uno mismo es el origen de todo imperio.", en: "Know thyself. Self-mastery is the origin of all empire." },
    { latin: "In Labore Virtus", es: "En el trabajo está la virtud. La excelencia no es un acto aislado, sino el hábito de esforzarse.", en: "In labor is virtue. Excellence is not an isolated act, but the habit of striving." },
    { latin: "Non Ducor, Duco", es: "No soy dirigido, yo dirijo. Un soberano asume la responsabilidad total de su destino.", en: "I am not led, I lead. A sovereign assumes total responsibility for their destiny." },
    { latin: "Vince In Bono Malum", es: "Vence al mal con el bien. La nobleza y el carácter estoico ante la bajeza ajena.", en: "Conquer evil with good. Nobility and stoic character in the face of others' baseness." },
    { latin: "Perfer Et Obdura", es: "Soporta y mantente firme. El dolor de hoy es la fuerza templada de tu mañana.", en: "Endure and be firm. Today's pain is the tempered strength of your tomorrow." },
    { latin: "Nihil Difficile Amanti", es: "Nada es difícil para quien ama su propósito. La obsesión noble rompe cualquier barrera.", en: "Nothing is difficult for one who loves their purpose. Noble obsession breaks any barrier." },
    { latin: "Si Vis Pacem, Para Bellum", es: "Si quieres paz, prepárate para la guerra. La disciplina diaria es tu escudo espiritual.", en: "If you want peace, prepare for war. Daily discipline is your spiritual shield." },
    { latin: "Dum Spiro, Spero", es: "Mientras respire, tengo esperanza. La rendición no existe en el vocabulario del GOAT.", en: "While I breathe, I hope. Surrender does not exist in the GOAT's vocabulary." },
    { latin: "Sol Lucet Omnibus", es: "El sol brilla para todos. Tu potencial es universal; depende de ti salir de las sombras.", en: "The sun shines for everyone. Your potential is universal; it's up to you to step out of the shadows." },
    { latin: "Usus Magister Est Optimus", es: "La práctica es el mejor maestro. La teoría sin ejecución es pura alucinación.", en: "Practice is the best teacher. Theory without execution is pure hallucination." },
    { latin: "Sapere Aude", es: "Atrévete a pensar por ti mismo. La soberanía intelectual es la base del éxito.", en: "Dare to think for yourself. Intellectual sovereignty is the foundation of success." },
    { latin: "Scientia Potentia Est", es: "El conocimiento es poder. Invierte en tu mente y expandirás tus imperios.", en: "Knowledge is power. Invest in your mind and you will expand your empires." },
    { latin: "Perseverantia Vincit", es: "La perseverancia lo vence todo. La constancia inquebrantable desgasta la roca más dura.", en: "Perseverance conquers all. Unwavering constancy wears down the hardest rock." },
    
    // Máximas estoicas clásicas anexadas aleatoriamente
    { latin: "Lucius Annaeus Seneca", es: "No nos atrevemos a muchas cosas porque son difíciles, pero son difíciles porque no nos atrevemos.", en: "We dare not do many things because they are difficult, but they are difficult because we dare not." },
    { latin: "Marcus Aurelius", es: "La felicidad de tu vida depende de la calidad de tus pensamientos.", en: "The happiness of your life depends upon the quality of your thoughts." },
    { latin: "Marcus Aurelius", es: "Si no está bien, no lo hagas; si no es verdad, no lo digas.", en: "If it is not right do not do it; if it is not true do not say it." },
    { latin: "Lucius Annaeus Seneca", es: "No es que tengamos poco tiempo, sino que perdemos mucho.", en: "It is not that we have a short time to live, but that we waste a lot of it." },
    { latin: "Lucius Annaeus Seneca", es: "El hombre sabio se alegra con el presente y no depende del futuro.", en: "The wise man is happy with the present and does not depend on the future." },
    { latin: "Epictetus", es: "Controla tus pasiones para que ellas no te controlen a ti.", en: "Control your passions so they do not control you." },
    { latin: "Epictetus", es: "No esperes que los eventos sucedan como tú deseas; desea que sucedan como suceden y tu vida será serena.", en: "Do not seek for things to happen the way you want them to; rather, wish that what happens happens the way it happens." },
    { latin: "Epictetus", es: "La riqueza no consiste en tener grandes posesiones, sino en tener pocas necesidades.", en: "Wealth consists not in having great possessions, but in having few wants." },
    { latin: "Epictetus", es: "Te conviertes en aquello a lo que prestas atención.", en: "You become what you give your attention to." },
    { latin: "Lucius Annaeus Seneca", es: "El destino guía a los que están dispuestos y arrastra a los que no.", en: "Fate leads the willing and drags the unwilling." }
  ];

  useEffect(() => {
    const closedDaysList = Object.keys(history)
      .map(key => ({ dateStr: key, ...history[key] }))
      .filter(d => d.closed)
      .sort((a, b) => b.dateStr.localeCompare(a.dateStr));
    
    const isFalling = closedDaysList.length >= 2 && closedDaysList[0].progress < 50 && closedDaysList[1].progress < 50;
    
    if (isFalling) {
      const fallingSplashQuotes = lang.startsWith('en') ? [
        { latin: "PERFER ET OBDURA", text: "Endure and persist. This difficulty is but a stepping stone back to your sovereign self." },
        { latin: "AD ASTRA PER ASPERA", text: "To the stars through hardships. You have stumbled twice, but the path is still there. Stand up." }
      ] : [
        { latin: "PERFER ET OBDURA", text: "Soporta y persiste. Esta dificultad no es más que un peldaño de regreso a tu soberanía." },
        { latin: "AD ASTRA PER ASPERA", text: "A las estrellas a través de la dificultad. Has tropezado dos veces, pero el camino sigue ahí. Levántate." }
      ];
      const selected = fallingSplashQuotes[Math.floor(Math.random() * fallingSplashQuotes.length)];
      setSplashQuote({
        latin: selected.latin,
        translation: selected.text
      });
    } else {
      const randomIndex = Math.floor(Math.random() * splashQuotes.length);
      const selected = splashQuotes[randomIndex];
      setSplashQuote({
        latin: selected.latin,
        translation: lang.startsWith('es') ? selected.es : selected.en
      });
    }
    const t = setTimeout(() => {
      window.sessionStorage.setItem('rtg_splash_seen', '1');
      setShowSplash(false);
    }, 1800);
    return () => clearTimeout(t);
  }, [lang]);

  const today = new Date();
  const currentDay   = today.getDate();
  const currentMonth = today.getMonth();
  const currentYear  = today.getFullYear();

  const navItems = [
    { id: 'calendar',  Icon: CalendarIcon, label: lang.startsWith('es') ? 'Mes' : 'Month' },
    { id: 'todo',      Icon: ListChecks,   label: lang.startsWith('es') ? 'Misiones' : 'Missions' },
    { id: 'tracker',   Icon: Target,       label: 'Tracker', center: true },
    { id: 'breathing', Icon: Wind,         label: lang.startsWith('es') ? 'Alquimia' : 'Alchemy' },
    { id: 'balanz',    Icon: Wallet,       label: lang.startsWith('es') ? 'Capital' : 'Capital' },
  ];

  const tabRequirements = {
    todo: { req: 1, name: lang.startsWith('en') ? 'Missions' : 'Misiones' },
    calendar: { req: 2, name: lang.startsWith('en') ? 'Month/Weekly System' : 'Sistema Semanal/Mensual' },
    breathing: { req: 3, name: lang.startsWith('en') ? 'Alchemy' : 'Alquimia' },
    balanz: { req: 5, name: lang.startsWith('en') ? 'Capital' : 'Capital' }
  };

  // const isTabLocked = !isPremium && tabRequirements[activeTab] && streak < tabRequirements[activeTab].req;
  const isTabLocked = false; // ponytail: desactivado temporalmente a petición del usuario para facilitar el AppTour

  return (
    <div style={{ minHeight: '100dvh', background: 'transparent', position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'stretch', width: '100%', overflowX: 'hidden' }}>
      <div style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
        <MorphicBackground ballColor={theme === 'light' ? '#E5BA43' : '#ff5500'} blurAmount="45px" contrastAmount="20" />
        <ShootingStar />
      </div>
      {particlesEnabled && <GoldenDustBackground theme={theme} />}

      {showSplash && (
        <div style={{ 
          position: 'fixed', 
          top: 0, left: 0, right: 0, bottom: 0, 
          backgroundColor: '#0B0B0D',
          backgroundImage: 'radial-gradient(circle at 50% 42%, rgba(212, 168, 83, 0.10) 0%, #0B0B0D 65%)',
          zIndex: 1000200, 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          justifyContent: 'center', 
          gap: '24px',
          animation: 'fadeOut 0.45s cubic-bezier(0.16, 1, 0.3, 1) 1.35s forwards',
          padding: '28px 24px',
          boxSizing: 'border-box'
        }}>
          {/* GOAT en Círculo Dorado 8K Master */}
          <div className="animate-scaleIn" style={{
            width: 'clamp(180px, 26vw, 220px)',
            height: 'clamp(180px, 26vw, 220px)',
            flexShrink: 0,
            borderRadius: '50%',
            border: '3px solid rgba(212,168,83,0.75)',
            boxShadow: '0 25px 60px rgba(0,0,0,0.95), 0 0 50px rgba(212,168,83,0.35), 0 0 100px rgba(212,168,83,0.15), inset 0 0 25px rgba(212,168,83,0.2)',
            overflow: 'hidden',
            marginBottom: '6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'radial-gradient(circle, #18140d 0%, #0b0b0e 100%)',
            position: 'relative'
          }}>
            <img 
              src="/OPEN_RTG1@2x.webp" 
              alt="Road to GOAT Emblem" 
              decoding="sync"
              fetchpriority="high"
              style={{ 
                width: '100%', 
                height: '100%', 
                objectFit: 'cover',
                imageRendering: '-webkit-optimize-contrast',
                filter: 'contrast(1.04) brightness(1.02)'
              }} 
            />
          </div>

          {/* Version badge */}
          <div className="animate-fadeUp" style={{
            animationDelay: '0.2s',
            animationFillMode: 'both',
            marginTop: '4px',
            marginBottom: '6px',
            fontSize: '0.68rem',
            fontFamily: 'var(--font-mono)',
            fontWeight: 800,
            color: 'var(--gold-light)',
            letterSpacing: '0.2em',
            border: '1px solid rgba(212,168,83,0.45)',
            padding: '5px 14px',
            borderRadius: '99px',
            background: 'linear-gradient(135deg, rgba(212,168,83,0.12) 0%, rgba(212,168,83,0.02) 100%)',
            boxShadow: '0 0 15px rgba(212,168,83,0.18)'
          }}>
            V1.0
          </div>

          <div className="animate-fadeUp" style={{ animationDelay: '0.4s', animationFillMode: 'both', textAlign: 'center', padding: '0 20px', maxWidth: '460px' }}>
            {/* Frase en Latín Majestic */}
            <p style={{ 
              fontFamily: 'var(--font-ui)', 
              fontSize: 'clamp(1.45rem, 4.5vw, 1.75rem)', 
              fontWeight: 900, 
              background: 'linear-gradient(135deg, #FFF6D6 0%, #E3C274 40%, #D4A853 70%, #997328 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              letterSpacing: '0.18em', 
              textTransform: 'uppercase', 
              marginBottom: '10px',
              filter: 'drop-shadow(0 2px 14px rgba(212,168,83,0.35))'
            }}>
              {splashQuote.latin}
            </p>
            {/* Divisor Dorado */}
            <div style={{
              width: '80px',
              height: '2px',
              background: 'linear-gradient(90deg, transparent, rgba(212,168,83,0.85), transparent)',
              margin: '14px auto',
              boxShadow: '0 0 10px rgba(212,168,83,0.4)'
            }} />
            <p style={{ 
              fontFamily: 'var(--font-ui)', 
              fontSize: '0.85rem', 
              color: 'rgba(243, 232, 207, 0.92)', 
              fontStyle: 'italic', 
              letterSpacing: '0.04em', 
              lineHeight: 1.65, 
              textShadow: '0 1px 4px rgba(0,0,0,0.8)'
            }}>
              "{splashQuote.translation}"
            </p>
          </div>
          <style>{`
            @keyframes fadeOut { to { opacity: 0; pointer-events: none; visibility: hidden; } }
          `}</style>
        </div>
      )}

      {/* ── CONTENIDO PRINCIPAL / ONBOARDING INTEGRATION ── */}
      {!showSplash && showOnboarding ? (
        <Onboarding onComplete={handleOnboardingComplete} />
      ) : (
        <>
          {/* ── CONTENEDOR UNIFICADO PWA ── */}
          <div className={`pwa-container ${theme === 'light' ? 'theme-light' : ''} ${isNightAmbient ? 'night-ambient' : ''}`}>
            {/* ── HEADER ── */}
            <header style={{ 
              position: 'sticky', 
              top: 0, 
              zIndex: 50, 
              display: 'flex', 
              flexDirection: 'column', 
              background: theme === 'light' ? 'rgba(245, 239, 235, 0.92)' : 'rgba(5,5,7,0.92)', 
              backdropFilter: 'blur(20px)', 
              borderBottom: theme === 'light' ? '1px solid rgba(164, 120, 42, 0.2)' : '1px solid var(--black-border)' 
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', width: '100%', boxSizing: 'border-box' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <img
                    id="header-logo"
                    src="/logo_pwa_ofc.webp"
                    alt="RTG Logo"
                    onClick={() => setActiveTab('tracker')}
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      border: '1.5px solid var(--gold-mid)',
                      boxShadow: '0 0 8px rgba(212,168,83,0.2)',
                      cursor: 'pointer',
                      objectFit: 'cover',
                      transition: 'all 0.25s ease',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.transform = 'scale(1.05)';
                      e.currentTarget.style.boxShadow = '0 0 12px rgba(212,168,83,0.4)';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.transform = 'scale(1)';
                      e.currentTarget.style.boxShadow = '0 0 8px rgba(212,168,83,0.2)';
                    }}
                  />
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: '0.45rem', color: 'var(--gold-mid)', letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 'bold', lineHeight: 1.1 }}>
                      {(() => {
                        const hours = new Date().getHours();
                        const txtGlobal = t(lang, 'global');
                        if (hours >= 5 && hours < 12) return txtGlobal.morning_greeting || 'Buenos días';
                        if (hours >= 12 && hours < 18) return txtGlobal.afternoon_greeting || 'Buenas tardes';
                        if (hours >= 18 && hours < 21) return txtGlobal.night_greeting || 'Buenas noches';
                        return txtGlobal.vigilia_greeting || 'Vigilia';
                      })()}
                    </span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--white-soft)', fontWeight: 700, letterSpacing: '0.01em', textTransform: 'capitalize', lineHeight: 1.1 }}>
                      {sovereignName}
                    </span>
                  </div>
                  <div id="header-streak" style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'rgba(212,168,83,0.08)', border: '1px solid rgba(212,168,83,0.2)', borderRadius: '99px', padding: '4px 8px', opacity: streak > 0 ? 1 : 0.55 }}>
                    <Flame className="streak-flame" size={14} color="var(--gold-mid)" strokeWidth={2.2} />
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', fontWeight: 800, color: 'var(--gold-mid)' }}>{streak}d</span>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div id="header-clock">
                    <LuxuryClock clock24h={clock24h} lang={lang} />
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAuthModal(true)}
                    title={
                      firebaseUserState
                        ? `${lang.startsWith('es') ? 'Cuenta conectada' : 'Connected'}: ${firebaseUserState.email || 'Cloud'}`
                        : lang.startsWith('es') ? 'Iniciar Sesión / Sincronizar Nube' : 'Sign In / Cloud Sync'
                    }
                    style={{
                      background: firebaseUserState ? 'rgba(16,185,129,0.12)' : 'rgba(212,168,83,0.08)',
                      border: firebaseUserState ? '1px solid rgba(16,185,129,0.4)' : '1px solid rgba(212,168,83,0.28)',
                      borderRadius: '99px',
                      height: '32px',
                      padding: firebaseUserState ? '0 9px' : '0 10px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                      cursor: 'pointer',
                      color: firebaseUserState ? '#6EE7B7' : 'var(--gold-light)',
                      fontSize: '0.58rem',
                      fontWeight: 800,
                      letterSpacing: '0.06em',
                      transition: 'all 0.2s',
                    }}
                  >
                    <Cloud size={13} />
                    <span>{firebaseUserState ? 'SYNC' : (lang.startsWith('es') ? 'ENTRAR' : 'SIGN IN')}</span>
                  </button>
                  <button
                    id="header-config"
                    onClick={() => setActiveTab('config')}
                    title={lang.startsWith('es') ? "Ajustes y Códice" : "Settings and Codex"}
                    style={{ background: 'rgba(212,168,83,0.08)', border: '1px solid rgba(212,168,83,0.2)', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--gold-mid)', transition: 'all 0.2s' }}
                  >
                    <SettingsIcon size={15} />
                  </button>
                </div>
              </div>
              
              {showLateCloseWarning && (
                <div style={{
                  background: 'rgba(217, 119, 6, 0.12)',
                  borderTop: '1px solid rgba(217, 119, 6, 0.25)',
                  padding: '6px 22px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  fontSize: '0.62rem',
                  color: '#FBBF24',
                  animation: 'pulse-glow 2s infinite alternate',
                  textAlign: 'center'
                }}>
                  <AlertTriangle size={14} color="#FBBF24" style={{ flexShrink: 0 }} />
                  <span>
                    {lang.startsWith('en') 
                      ? 'WARNING: Night is approaching. Historically, your closure probability drops past this hour. Act now!' 
                      : 'ADVERTENCIA: La noche se acerca. Históricamente, tu probabilidad de cierre disminuye drásticamente a esta hora. ¡Actúa ya!'}
                  </span>
                </div>
              )}

              {/* NIGHT CHECK-IN REMINDER BANNER */}
              {showNightReminder && (
                <div onClick={() => setShowJournal(true)} style={{
                  background: 'rgba(99, 102, 241, 0.15)',
                  borderTop: '1px solid rgba(99, 102, 241, 0.3)',
                  padding: '8px 22px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                  fontSize: '0.65rem', color: '#A5B4FC', cursor: 'pointer',
                  animation: 'pulse-glow 2s infinite alternate'
                }}>
                  <Moon size={16} color="#A5B4FC" style={{ flexShrink: 0 }} />
                  <span>{lang.startsWith('en') ? 'Time to close your day. Tap here for your Night Check-in.' : 'Es hora de cerrar tu jornada. Toca aquí para tu Check-in Nocturno.'}</span>
                </div>
              )}

              {/* CONTEXTUAL NUDGE BAR */}
              {currentNudge && !showNightReminder && (
                <div style={{
                  background: 'rgba(212, 168, 83, 0.06)',
                  borderTop: '1px solid rgba(212, 168, 83, 0.15)',
                  padding: '6px 22px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.62rem', color: 'var(--gold-mid)', textAlign: 'center'
                }}>
                  {currentNudge}
                </div>
              )}
            </header>

            {/* ── DEEP WORK FLOATING BANNER ── */}
            {deepWorkRunning && (
              <div style={{
                position: 'sticky', top: '61px', zIndex: 49,
                background: 'rgba(5,5,7,0.95)', backdropFilter: 'blur(12px)',
                borderBottom: '1px solid var(--gold-mid)',
                padding: '8px 22px',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                animation: 'deepWorkPulse 2s ease-in-out infinite'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Flame size={16} color="var(--gold-mid)" style={{ flexShrink: 0 }} />
                  <div>
                    <p style={{ fontSize: '0.55rem', color: 'var(--gold-mid)', fontWeight: 900, letterSpacing: '0.1em', margin: 0 }}>DEEP WORK</p>
                    <p style={{ fontSize: '0.68rem', color: 'var(--white-soft)', margin: 0, fontWeight: 600 }}>{deepWorkTaskTitle}</p>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '1.1rem', fontWeight: 900, color: 'var(--gold-light)' }}>
                    {`${Math.floor(deepWorkSeconds / 60)}:${String(deepWorkSeconds % 60).padStart(2, '0')}`}
                  </span>
                  <button onClick={stopDeepWork} style={{
                    background: 'rgba(251,113,133,0.15)', border: '1px solid rgba(251,113,133,0.3)',
                    borderRadius: 'var(--radius-sm)', padding: '4px 10px', fontSize: '0.55rem', fontWeight: 700,
                    color: '#FB7185', cursor: 'pointer'
                  }}>{lang.startsWith('en') ? 'STOP' : 'DETENER'}</button>
                </div>
              </div>
            )}

            {/* ── CONTENIDO PRINCIPAL CON LAZY LOADING ── */}
            <main style={{ position: 'relative', zIndex: 10, paddingTop: '20px', paddingBottom: 'calc(200px + env(safe-area-inset-bottom, 0px))', flex: 1, overflowY: 'auto', WebkitOverflowScrolling: 'touch' }}>
              <Suspense fallback={
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '300px', gap: '20px' }}>
                  <div className="spinner-gold" style={{ width: '34px', height: '34px', borderRadius: '50%', border: '2px solid rgba(212,168,83,0.15)', borderTopColor: 'var(--gold-mid)', animation: 'spin 0.8s linear infinite' }} />
                  <span style={{ fontSize: '0.62rem', fontFamily: 'var(--font-mono)', color: 'var(--gold-mid)', letterSpacing: '0.15em', textTransform: 'uppercase' }}>
                    {lang.startsWith('es') ? 'CALIBRANDO ARSENAL...' : 'CALIBRATING ARSENAL...'}
                  </span>
                </div>
              }>
                <div style={{ 
                  position: 'relative', 
                  width: '100%', 
                  minHeight: '350px',
                  ...(isTabLocked ? { maxHeight: '60vh', overflow: 'hidden' } : {})
                }}>
                  {/* Contenido real de la pestaña siempre visible de fondo */}
                  {activeTab === 'tracker'   && <TrackerTab />}
                  {activeTab === 'todo'      && <TodoTab />}
                  {activeTab === 'breathing' && <AlquimiaTab lang={lang} tourPreview={showAppTour} />}
                  {activeTab === 'calendar'  && <CalendarTab />}
                  {activeTab === 'balanz'    && <BalanzTab />}
                  {activeTab === 'config'    && <ConfigTab />}

                  {/* Si está bloqueada, overlay con efecto Glassmorphism */}
                  {isTabLocked && (
                    <div style={{
                      position: 'absolute',
                      inset: 0,
                      background: theme === 'light' ? 'rgba(255, 255, 255, 0.65)' : 'rgba(5, 5, 5, 0.72)',
                      backdropFilter: 'blur(10px)',
                      WebkitBackdropFilter: 'blur(10px)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      zIndex: 80,
                      borderRadius: 'var(--radius-lg)',
                      boxSizing: 'border-box'
                    }}>
                      <ModuleLockScreen 
                        moduleName={tabRequirements[activeTab].name} 
                        requiredStreak={tabRequirements[activeTab].req} 
                        currentStreak={streak} 
                      />
                    </div>
                  )}
                </div>
              </Suspense>
            </main>

            {/* ── MÁSCARA DE DESVANECIMIENTO INFERIOR ── */}
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: '104px',
                background: theme === 'light'
                  ? 'linear-gradient(to top, #F5F5F7 38%, rgba(245,245,247,0) 100%)'
                  : 'linear-gradient(to top, #0B0B0D 38%, rgba(11,11,13,0) 100%)',
                pointerEvents: 'none',
                zIndex: 90
              }}
            />

            {/* ── NAV INFERIOR ── */}
            <nav id="nav-bar" style={{ 
              position: 'absolute', 
              bottom: 'max(20px, env(safe-area-inset-bottom, 20px))', 
              left: '50%', 
              transform: 'translateX(-50%)', 
              width: 'calc(100% - 32px)', 
              maxWidth: '500px', 
              height: '70px', 
              background: theme === 'light' ? 'rgba(234, 227, 218, 0.97)' : 'rgba(12,12,15,0.97)', 
              borderRadius: 'var(--radius-xl)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-around', 
              boxShadow: theme === 'light' ? '0 -4px 40px rgba(0,0,0,0.06), 0 0 0 1px rgba(164, 120, 42, 0.15)' : '0 -4px 40px rgba(0,0,0,0.6), 0 0 0 1px var(--black-border)', 
              border: theme === 'light' ? '1px solid rgba(164, 120, 42, 0.2)' : '1px solid var(--black-border)', 
              zIndex: 100 
            }}>
              {navItems.map(({ id, Icon, label, center }) => {
                const isActive = activeTab === id;
                const inactiveColor = theme === 'light' ? '#52525B' : '#9CA3AF';
                if (center) return (
                  <button
                    key={id}
                    type="button"
                    aria-label="Tracker"
                    onClick={() => setActiveTab(id)}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'flex-start',
                      gap: '3px',
                      background: 'transparent',
                      border: 'none',
                      padding: 0,
                      cursor: 'pointer',
                      transform: 'translateY(-12px)',
                      minWidth: '64px'
                    }}
                  >
                    <span style={{
                      width: '54px',
                      height: '54px',
                      borderRadius: '50%',
                      background: isActive ? 'var(--gold-gradient)' : (theme === 'light' ? 'rgba(212,168,83,0.16)' : 'rgba(212,168,83,0.12)'),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: isActive ? 'none' : '1px solid rgba(212,168,83,0.35)',
                      boxShadow: isActive ? '0 8px 24px rgba(212,168,83,0.4)' : '0 4px 12px rgba(0,0,0,0.35)',
                      transition: 'all 0.3s ease',
                      flexShrink: 0
                    }}>
                      <Icon size={25} color={isActive ? 'var(--black-void)' : 'var(--gold-mid)'} />
                    </span>
                    <span style={{
                      fontSize: '0.62rem',
                      fontWeight: 800,
                      letterSpacing: '0.05em',
                      color: isActive ? 'var(--gold-mid)' : inactiveColor,
                      textTransform: 'uppercase',
                      fontFamily: 'var(--font-ui)',
                      lineHeight: 1
                    }}>
                      TRACKER
                    </span>
                  </button>
                );
                return (
                  <button key={id} type="button" className="nav-icon-btn" onClick={() => setActiveTab(id)}
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px', minWidth: '48px', opacity: 1, background: 'transparent', border: 'none', cursor: 'pointer' }}>
                    <Icon size={20} color={isActive ? 'var(--gold-mid)' : inactiveColor} strokeWidth={isActive ? 2 : 1.65} />
                    <span style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.04em', color: isActive ? 'var(--gold-mid)' : inactiveColor, textTransform: 'uppercase', fontFamily: 'var(--font-ui)', lineHeight: 1.1 }}>{label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Botón Flotante del Genio (oculto en Alquimia, Ajustes o cuando hay un modal activo) */}
            {!showSplash && activeTab !== 'breathing' && activeTab !== 'config' && !genieChatOpen && !showJournal && !isEmergencyOpen && !showLexicon && !showWeeklyContract && !showDailyDecree && !showSatsSession && !showPrimingSession && !showCelebration && !showRitual && !show100Celebration && !showAuthModal && !showAppTour && (
              <FABGenioHub
                lang={lang}
                onOpenChat={() => setGenieChatOpen(true)}
                onOpenSOS={() => setIsEmergencyOpen(true)}
                onOpenRitual={() => setShowRitual(true)}
                onNavigateAlquimia={() => setActiveTab('breathing')}
                onOpenJournal={() => setShowJournal(true)}
              />
            )}
          </div>

          {/* Modal del Genio Mentor IA (Controlado por el FAB flotante) */}
          <MentorAIChat
            controlled={true}
            open={genieChatOpen}
            onClose={() => setGenieChatOpen(false)}
            onOpenSOS={() => setIsEmergencyOpen(true)}
            onOpenRitual={() => setShowRitual(true)}
            onOpenJournal={() => setShowJournal(true)}
          />

          {/* ── MODAL DE CIERRE (CHECK-IN NOCTURNO) ── */}
          {showJournal && (
            <NightCheckin
              lang={lang}
              progress={progress}
              habitsStatus={habitsStatus}
              toggleHabit={toggleHabit}
              currentPhaseHabits={currentPhaseHabits}
              onSeal={(data) => {
                saveDayClose(data);
                const activeUid = localStorage.getItem('rtg_active_user_uid') || 'local';
                // Trigger SATS on reload
                localStorage.setItem('rtg_trigger_sats_next', '1');
                // Incrementar racha y reiniciar tracker
                window.location.reload();
              }}
              onClose={() => setShowJournal(false)}
            />
          )}

          {/* ── MODAL DE EMERGENCIA GLOBAL (POLO A TIERRA) ── */}
          <Suspense fallback={null}>
            <PoloATierraModal
              lang={lang}
              isOpen={isEmergencyOpen}
              onClose={() => setIsEmergencyOpen(false)}
              streak={streak}
            />
          </Suspense>

          {/* ── TOUR DE LA APP (ROADMAP DE INICIACIÓN) ── */}
          {showAppTour && !showSplash && !showOnboarding && !showWeeklyContract && !showDailyDecree && (
            <AppTour onComplete={() => {
              setShowAppTour(false);
              setShowLexicon(true);
            }} />
          )}

          {/* ── MODAL EL LÉXICO DEL SOBERANO (TRAS EL TOUR) ── */}
          <LexicoModal isOpen={showLexicon} onClose={() => setShowLexicon(false)} />

          {/* ── MODAL CONTRATO SEMANAL AUTOMÁTICO ── */}
          {showWeeklyContract && (
            <div style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0, 0, 0, 0.85)',
              backdropFilter: 'blur(8px)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px',
              boxSizing: 'border-box'
            }}>
              <div className="card-gold card-glow" style={{
                background: 'var(--black-card)',
                border: '1px solid var(--gold-mid)',
                borderRadius: 'var(--radius-lg)',
                padding: '24px',
                maxWidth: '440px',
                width: '100%',
                textAlign: 'center',
                boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
              }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>📜</div>
                <h3 className="display-sm" style={{ color: 'var(--gold-light)', margin: '0 0 8px 0', textTransform: 'uppercase' }}>
                  {lang.startsWith('en') ? 'WEEKLY COMMIT CONTRACT' : 'CONTRATO DE COMPROMISO SEMANAL'}
                </h3>
                <p style={{ fontSize: '0.75rem', color: 'var(--white-dim)', lineHeight: 1.45, marginBottom: '20px' }}>
                  {lang.startsWith('en')
                    ? 'Every Sunday night or Monday, define your non-negotiable commitment for the week ahead. It remains locked as a pledge of honor.'
                    : 'Cada domingo en la noche o lunes, define tu compromiso no negociable para la semana entrante. Quedará sellado como compromiso de honor.'}
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <input
                    type="text"
                    value={weeklyContractInput}
                    onChange={e => setWeeklyContractInput(e.target.value.slice(0, 80))}
                    placeholder={lang.startsWith('en') ? 'I commit to completing my Deep Work sessions...' : 'Me comprometo a completar mis bloques de Deep Work...'}
                    className="input-luxury"
                    style={{ fontSize: '0.8rem', padding: '12px', boxSizing: 'border-box', width: '100%', color: 'var(--white-soft)', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--black-border)', borderRadius: 'var(--radius-md)' }}
                    autoFocus
                  />
                  <div style={{ fontSize: '0.55rem', color: 'var(--white-dim)', textAlign: 'right' }}>
                    {weeklyContractInput.length}/80
                  </div>
                  <button
                    onClick={() => {
                      if (weeklyContractInput.trim()) {
                        setCommitContract(weeklyContractInput.trim());
                        const now = new Date();
                        setLastContractWeek(getISOWeek(now));
                        setShowWeeklyContract(false);
                      }
                    }}
                    disabled={!weeklyContractInput.trim()}
                    className="btn-gold"
                    style={{
                      padding: '12px',
                      fontSize: '0.75rem',
                      fontWeight: 900,
                      border: 'none',
                      cursor: weeklyContractInput.trim() ? 'pointer' : 'not-allowed',
                      opacity: weeklyContractInput.trim() ? 1 : 0.5
                    }}
                  >
                    🔒 {lang.startsWith('en') ? 'LOCK CONTRACT' : 'SELLAR CONTRATO DE HONOR'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ── SATS SESSION MODAL ── */}
          {showSatsSession && (
            <SatsSessionModal
              lang={lang}
              isOpen={showSatsSession}
              onClose={() => useRTGStore.getState().setShowSatsSession(false)}
            />
          )}

          {/* ── PRIMING SESSION MODAL ── */}
          {showPrimingSession && (
            <PrimingSessionModal
              lang={lang}
              isOpen={showPrimingSession}
              onClose={() => useRTGStore.getState().setShowPrimingSession(false)}
            />
          )}

          {/* ── CELEBRACIÓN DIARIA Y RITUAL MATUTINO ── */}
          {showCelebration && (
            <MorningCelebration
              onComplete={() => {
                setShowCelebration(false);
                const now = new Date();
                const hrs = now.getHours();
                const todayStr = now.toISOString().split('T')[0];
                if (hrs >= 5 && hrs < 12 && localStorage.getItem('rtg_last_ritual_date') !== todayStr) {
                  setShowRitual(true);
                }
              }}
              sovereignName={sovereignName}
              streak={streak}
              quote={splashQuote}
            />
          )}

          {showRitual && (
            <MorningRitual
              onComplete={() => {
                const todayStr = new Date().toISOString().split('T')[0];
                localStorage.setItem('rtg_last_ritual_date', todayStr);
                setShowRitual(false);
              }}
              sovereignName={sovereignName}
            />
          )}
          {show100Celebration && (
            <Celebration100
              onClose={() => setShow100Celebration(false)}
            />
          )}
        </>
      )}

      {/* CSS para la animación del FAB, PWA Container, Spinner y rotación */}
      <style>{`
        @keyframes pulse-glow {
          0% { box-shadow: 0 0 0 0 rgba(212,168,83,0.5); }
          70% { box-shadow: 0 0 0 10px rgba(212,168,83,0); }
          100% { box-shadow: 0 0 0 0 rgba(212,168,83,0); }
        }
        
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        
        .pwa-container {
          width: 100%;
          max-width: 640px;
          margin: 0 auto;
          height: 100vh;
          height: 100dvh;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          position: relative;
          z-index: 10;
          background: rgba(8, 8, 11, 0.72);
          backdrop-filter: blur(10px);
          box-shadow: 0 0 60px rgba(0, 0, 0, 0.85);
          border-left: 1px solid rgba(212, 168, 83, 0.15);
          border-right: 1px solid rgba(212, 168, 83, 0.15);
          transition: background 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
        }
        
        .night-ambient {
          filter: brightness(0.85) contrast(1.05);
        }
        
        .night-ambient .btn-gold,
        .night-ambient .divider-gold,
        .night-ambient header img,
        .night-ambient svg,
        .night-ambient h1,
        .night-ambient h2,
        .night-ambient h3,
        .night-ambient h4 {
          opacity: 0.82;
          transition: opacity 0.3s ease;
        }
        
        .theme-light {
          --black-void: #F5EFEB;   /* Warm majestic cream background */
          --black-rich: #EAE3DA;   /* Soft slate cream */
          --black-card: #FFFFFF;   /* Pure white cards */
          --black-border: #D8CEBE; /* Subtle sand borders */
          --white-soft: #1E1C18;   /* Deep charcoal dark text */
          --white-dim: #57524A;    /* Crisp readable muted text */
          --gold-light: #7A5410;   /* Rich burnished gold for high-contrast text on light */
          --gold-mid: #9A6F18;     /* Burnished antique gold (readable on white & cream) */
          --gold-deep: #B8860B;    /* Deep gold accent */
          --green-ok: #047857;     /* Deep emerald for light surfaces */
          --red-alert: #BE123C;    /* Deep crimson for light surfaces */
          --violet-elite: #6D28D9; /* Deep violet for light surfaces */
          --gold-gradient: linear-gradient(135deg, #B8860B 0%, #9A6F18 50%, #7A5410 100%);
          --gold-gradient-h: linear-gradient(to right, #B8860B, #9A6F18, #7A5410);
        }

        .theme-light.pwa-container {
          background: rgba(245, 239, 235, 0.94);
          box-shadow: 0 0 60px rgba(0, 0, 0, 0.15);
          border-left: 1px solid rgba(164, 120, 42, 0.2);
          border-right: 1px solid rgba(164, 120, 42, 0.2);
        }

        .theme-light .nav-icon-btn:hover {
          background: rgba(164, 120, 42, 0.08);
        }

        .theme-light select, .theme-light input, .theme-light textarea, .theme-light .input-luxury {
          background: #FFFFFF !important;
          color: #1E1C18 !important;
          border-color: rgba(212,168,83,0.35) !important;
        }
        .theme-light input::placeholder, .theme-light textarea::placeholder, .theme-light .input-luxury::placeholder {
          color: #777777 !important;
        }

        @media (max-width: 768px) {
          .pwa-container {
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            border-left: none !important;
            border-right: none !important;
            box-shadow: none !important;
            background: rgba(8, 8, 11, 0.72) !important;
            backdrop-filter: blur(10px) !important;
          }
          .theme-light.pwa-container {
            background: rgba(245, 239, 235, 0.94) !important;
          }
        }
        
      `}</style>

      {/* ── ALERTA DE CHECK-IN NOCTURNO ── */}
      {showNightCheckWarningModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: theme === 'light' ? 'rgba(245, 239, 235, 0.96)' : 'rgba(5, 5, 7, 0.96)',
          backdropFilter: 'blur(20px)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          zIndex: 999999,
          animation: 'fadeIn 0.4s ease'
        }}>
          <div style={{
            width: '100%',
            maxWidth: '440px',
            background: theme === 'light' ? 'linear-gradient(135deg, #FFFFFF 0%, #FAF6F0 100%)' : 'linear-gradient(135deg, #0C0C0F 0%, #16161A 100%)',
            border: '2px solid #6366F1',
            borderRadius: 'var(--radius-xl)',
            padding: '30px 24px',
            textAlign: 'center',
            boxShadow: '0 0 50px rgba(99,102,241,0.2)',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <div className="alarm-bell-container" style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: 'rgba(99, 102, 241, 0.1)',
              border: '2px solid #6366F1',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 24px',
            }}>
              <span style={{ fontSize: '2.5rem' }}>🌙</span>
            </div>
            
            <h2 style={{
              fontSize: '1.5rem',
              fontWeight: 300,
              color: '#fff',
              letterSpacing: '0.05em',
              margin: '0 0 16px',
              lineHeight: 1.2
            }}>
              {lang.startsWith('es') ? 'La Noche se Acerca' : 'Night Approaches'}
            </h2>

            <p style={{ color: 'var(--white-dim)', fontSize: '0.8rem', marginBottom: '28px', lineHeight: 1.5 }}>
              {lang.startsWith('es') 
                ? 'No cierres tu jornada sin forjar el acero de tus hábitos. Históricamente, perder el Check-in Nocturno rompe tu racha.' 
                : 'Do not close your day without forging the steel of your habits. Historically, missing the Night Check-in breaks your streak.'}
            </p>

            <button
              onClick={() => {
                setShowNightCheckWarningModal(false);
                setShowJournal(true);
              }}
              className="btn-gold card-glow"
              style={{
                width: '100%',
                padding: '16px 20px',
                borderRadius: 'var(--radius-md)',
                background: 'linear-gradient(135deg, #818CF8 0%, #4F46E5 100%)',
                border: 'none',
                color: '#fff',
                fontWeight: 900,
                fontSize: '0.8rem',
                letterSpacing: '0.15em',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                textTransform: 'uppercase',
                marginBottom: '12px'
              }}
            >
              {lang.startsWith('es') ? 'HACER CHECK-IN 🌙' : 'NIGHT CHECK-IN 🌙'}
            </button>
            <button
              onClick={() => setShowNightCheckWarningModal(false)}
              style={{
                background: 'none', border: 'none', color: 'var(--white-dim)', cursor: 'pointer', fontSize: '0.7rem'
              }}
            >
              {lang.startsWith('es') ? 'Cerrar sin auditar (Romper Racha)' : 'Close without auditing (Break Streak)'}
            </button>
          </div>
        </div>
      )}

      {/* ── ALARMA RECORDATORIO SOBERANO ── */}
      {activeAlarm && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(5, 5, 7, 0.96)',
          backdropFilter: 'blur(20px)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          zIndex: 999999,
          animation: 'fadeIn 0.4s ease'
        }}>
          <div style={{
            width: '100%',
            maxWidth: '440px',
            background: 'linear-gradient(135deg, #0C0C0F 0%, #16161A 100%)',
            border: '2px solid var(--gold-mid)',
            borderRadius: 'var(--radius-xl)',
            padding: '30px 24px',
            textAlign: 'center',
            boxShadow: '0 0 50px rgba(212,168,83,0.3)',
            position: 'relative',
            overflow: 'hidden'
          }}>
            {/* Ecos de fondo */}
            <div style={{
              position: 'absolute',
              top: '-20px',
              left: '-20px',
              width: '100px',
              height: '100px',
              background: 'rgba(212, 168, 83, 0.05)',
              borderRadius: '50%',
              filter: 'blur(30px)'
            }} />

            {/* Icono de Campana con Pulso Dorado */}
            <div className="alarm-bell-container" style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: 'rgba(212, 168, 83, 0.1)',
              border: '2px solid var(--gold-mid)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 24px',
              animation: 'alarm-pulse 1s infinite alternate'
            }}>
              <Bell size={38} color="var(--gold-mid)" style={{ animation: 'bell-swing 0.5s infinite alternate' }} />
            </div>

            {/* Cabecera */}
            <span style={{
              fontSize: '0.65rem',
              fontWeight: 900,
              color: 'var(--gold-mid)',
              letterSpacing: '0.25em',
              textTransform: 'uppercase',
              display: 'block',
              marginBottom: '10px'
            }}>
              ⚖️ Alerta Soberana Activa
            </span>
            
            <h2 style={{
              fontSize: '1.5rem',
              fontWeight: 300,
              color: '#fff',
              letterSpacing: '0.05em',
              margin: '0 0 16px',
              lineHeight: 1.2
            }}>
              {activeAlarm.title}
            </h2>

            {/* Información de Tiempo */}
            <div style={{
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid var(--black-border)',
              borderRadius: 'var(--radius-md)',
              padding: '12px 16px',
              marginBottom: '28px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--white-dim)', fontFamily: 'var(--font-mono)' }}>
                Programado para: <strong>{typeof activeAlarm.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(activeAlarm.date) ? activeAlarm.date.split('-').reverse().join('/') : activeAlarm.date}</strong> a las <strong>{activeAlarm.time}</strong>
              </span>
            </div>

            {/* Botón de Descartar */}
            <button
              onClick={handleDismissAlarm}
              className="btn-gold card-glow"
              style={{
                width: '100%',
                padding: '16px 20px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--gold-gradient)',
                border: 'none',
                color: '#000',
                fontWeight: 900,
                fontSize: '0.8rem',
                letterSpacing: '0.15em',
                cursor: 'pointer',
                boxShadow: '0 6px 20px rgba(212, 168, 83, 0.4)',
                transition: 'all 0.2s ease',
                textTransform: 'uppercase'
              }}
            >
              ⚜️ DISCIPLINAR & ACEPTAR ⚜️
            </button>
          </div>

          <style>{`
            @keyframes alarm-pulse {
              0% { box-shadow: 0 0 0 0 rgba(212, 168, 83, 0.4); transform: scale(1); }
              100% { box-shadow: 0 0 0 20px rgba(212, 168, 83, 0); transform: scale(1.05); }
            }
            @keyframes bell-swing {
              0% { transform: rotate(-12deg); }
              100% { transform: rotate(12deg); }
            }
          `}</style>
        </div>
      )}

      {showDailyDecree && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: theme === 'light' ? 'rgba(245, 240, 235, 0.95)' : 'var(--black-void)',
          zIndex: 10000,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          boxSizing: 'border-box',
          overflowY: 'auto'
        }}>
          {/* Estrellas o partículas sutiles de fondo (SparklesCore) */}
          <div style={{ position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none' }}>
            <SparklesCore
              background="transparent"
              minSize={0.6}
              maxSize={1.5}
              particleDensity={40}
              className="w-full h-full"
              particleColor={theme === 'light' ? 'var(--gold-mid)' : 'var(--violet-elite)'}
              speed={0.5}
            />
          </div>

          {/* Logo difuminado de fondo */}
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '280px',
            height: '280px',
            backgroundImage: 'url("/OPEN_RTG1@2x.webp")',
            backgroundSize: 'contain',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            opacity: theme === 'light' ? 0.08 : 0.05,
            filter: 'blur(6px)',
            zIndex: 1,
            pointerEvents: 'none'
          }} />

          <div 
            className="animate-scaleIn card"
            style={{
              zIndex: 2,
              maxWidth: '480px',
              width: '100%',
              background: theme === 'light' 
                ? 'linear-gradient(135deg, #FFFFFF 0%, #F9F5F0 100%)' 
                : 'linear-gradient(135deg, #09090c 0%, #101015 100%)',
              border: theme === 'light' ? '1.5px solid var(--gold-mid)' : '1.5px solid var(--violet-elite)',
              boxShadow: theme === 'light' 
                ? '0 20px 50px rgba(212, 168, 83, 0.25)' 
                : '0 20px 50px rgba(167, 139, 250, 0.15)',
              borderRadius: '24px',
              padding: '28px',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
              textAlign: 'center',
              maxHeight: '90vh',
              overflowY: 'auto'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '4px' }}>
              <img 
                src="/OPEN_RTG1@2x.webp" 
                alt="RTG Goat" 
                style={{ 
                  width: '64px', 
                  height: '64px', 
                  borderRadius: '50%', 
                  objectFit: 'cover',
                  border: '1.5px solid var(--gold-mid)',
                  boxShadow: '0 0 20px rgba(212, 168, 83, 0.35)'
                }} 
              />
            </div>
            
            <h3 style={{ 
              fontFamily: 'var(--font-ui)', 
              fontSize: '1.1rem', 
              fontWeight: 900, 
              color: 'var(--gold-mid)', 
              letterSpacing: '0.08em', 
              textTransform: 'uppercase', 
              margin: 0 
            }}>
              {lang.startsWith('en') ? 'THE DESTINY OF THE EMPIRE' : 'EL DESTINO DEL IMPERIO'}
            </h3>

            <div
              className="decree-scroll"
              style={{ 
                fontFamily: 'var(--font-ui)', 
                fontSize: '0.78rem', 
                lineHeight: 1.6, 
                color: theme === 'light' ? '#1F1F24' : 'var(--white-soft)', 
                textAlign: 'justify',
                maxHeight: '56vh',
                overflowY: 'auto',
                paddingRight: '10px',
                borderBottom: '1px solid var(--black-border)',
                paddingBottom: '28px'
              }}
            >
              <p style={{ 
                margin: '0 0 14px 0', 
                fontFamily: "var(--font-ui)",
                fontSize: '1rem',
                fontWeight: 800,
                textAlign: 'center',
                background: 'linear-gradient(185deg, #FFE8A3 0%, #D4A853 45%, #9A7426 80%, #F5E5C0 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.4))'
              }}>
                {lang.startsWith('en') 
                  ? `Sovereign ${sovereignName || 'GOAT'}, your life purpose is inevitable.`
                  : `Soberano ${sovereignName || 'GOAT'}, tu propósito de vida es inevitable.`}
              </p>
              <p style={{ margin: '0 0 12px 0' }}>
                {lang.startsWith('en')
                  ? 'At this precise instant, the cosmos conspires in silence. There is no randomness in the order of the universe; there is alignment, and your sovereign path is sealed. Your transcendence is not a distant wish; it is the inevitable consequence of your temperance, your indomitable focus, and the fidelity to your own nature.'
                  : 'En este preciso instante, el cosmos conspira en silencio. No hay azar en el orden del universo; hay alineación, y tu camino soberano está sellado. Tu trascendencia no es un anhelo lejano; es la consecuencia inevitable de tu templanza, tu enfoque indomable y la fidelidad a tu propia naturaleza.'}
              </p>
              <p style={{ margin: '0 0 12px 0' }}>
                {lang.startsWith('en')
                  ? 'Feel this truth in the core of your being: every tactical decision, every second of stoic focus, and every transmuted resistance are aligning you with your supreme legacy. Clear and noble ideas flow to your mind with marble clarity, and the right path reveals itself before you with the force of a cosmic truth.'
                  : 'Siente esta verdad en el núcleo de tu ser: cada decisión táctica, cada segundo de enfoque estoico, y cada resistencia transmutada te están alineando con tu legado supremo. Las ideas claras y nobles fluyen a tu mente con claridad marmórea, y el camino correcto se revela ante ti con la fuerza de una verdad cósmica.'}
              </p>
              <p style={{ margin: '0 0 12px 0' }}>
                {lang.startsWith('en')
                  ? 'Steely minds do not wait for external circumstances to grant them meaning; they govern their destiny. You are the architect. You possess the rigor of the stoic, the discipline of the conqueror, and the vision of the sovereign to erect a legacy that will withstand the test of time.'
                  : 'Las mentes de acero no esperan a que las circunstancias externas les concedan significado; ellas gobiernan su destino. Tú eres el arquitecto. Posees el rigor del estoico, la disciplina del conquistador y la visión del soberano para erigir un legado que resistirá el paso del tiempo.'}
              </p>
              <p style={{ margin: '0 0 12px 0' }}>
                {lang.startsWith('en')
                  ? 'Banish hesitation and fear. The path of excellence has already been carved in stone and you walk it with a firm step, imperturbable by the noise of the world. Self-realization is not a distant dream; it is your inevitable destiny.'
                  : 'Destierra la vacilación y el miedo. El camino de la excelencia ya ha sido tallado en piedra y lo caminas con paso firme, imperturbable ante el ruido del mundo. La autorrealización no es un sueño lejano, es tu destino inevitable.'}
              </p>
              <p style={{ margin: '0 0 12px 0' }}>
                {lang.startsWith('en')
                  ? 'Visualize your sovereign life: total freedom of spirit, massive impact on those around you, the unwavering strength to protect your empire, and the capacity to serve the common good with greatness of soul. All that is already yours on the spiritual plane... now you only need to manifest it day by day in matter.'
                  : 'Visualiza tu vida soberana: libertad total de espíritu, impacto masivo en quienes te rodean, la fuerza inquebrantable para proteger tu imperio y la capacidad de servir al bien común con grandeza de alma. Todo eso ya te pertenece en el plano espiritual... ahora solo falta manifestarlo día tras día en la materia.'}
              </p>
              <p style={{ margin: 0, textAlign: 'center', color: 'var(--gold-mid)', fontWeight: 800 }}>
                {lang.startsWith('en') ? 'YOUR DESTINY IS EXCELLENCE AND SOWING SOBERANTY.' : 'TU DESTINO ES LA EXCELENCIA Y TU PROPÓSITO SOBERANO.'}
              </p>
            </div>

            <button
              onClick={() => {
                const todayStr = new Date().toISOString().split('T')[0];
                localStorage.setItem('rtg_daily_decree_seen', todayStr);
                setShowDailyDecree(false);
                const haptic = useRTGStore.getState().haptic;
                if (haptic && typeof navigator !== 'undefined' && navigator.vibrate) {
                  navigator.vibrate([80, 40, 120]);
                }
              }}
              className="btn-gold card-glow"
              style={{
                width: '100%',
                padding: '16px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--gold-gradient)',
                color: '#000',
                fontWeight: 900,
                fontSize: '0.78rem',
                letterSpacing: '0.12em',
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 4px 15px rgba(212, 168, 83, 0.3)'
              }}
            >
              {lang.startsWith('en') ? '⚜️ ASPIRE THE DESTINY & SEAL FOCUS ⚜️' : '⚜️ ASUMIR DESTINO & SELLAR ENFOQUE ⚜️'}
            </button>

            <div style={{ marginTop: '14px', display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'center' }}>
              <input 
                type="checkbox" 
                id="dontShowDecreeAgain" 
                onChange={(e) => {
                  if (e.target.checked) {
                    localStorage.setItem('rtg_daily_decree_disabled', 'true');
                  } else {
                    localStorage.removeItem('rtg_daily_decree_disabled');
                  }
                }}
                style={{ cursor: 'pointer', accentColor: 'var(--gold-mid)' }}
              />
              <label htmlFor="dontShowDecreeAgain" style={{ fontSize: '0.65rem', color: theme === 'light' ? '#666' : 'var(--white-dim)', cursor: 'pointer', userSelect: 'none' }}>
                {lang.startsWith('en') ? "Don't show daily message again" : "No volver a mostrar mensaje inicial motivador"}
              </label>
            </div>
          </div>
        </div>
      )}

      <SovereignAuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        currentUser={firebaseUserState}
        lang={lang}
        onAuthSuccess={(u) => setFirebaseUserState(u)}
      />
    </div>
  );
}
