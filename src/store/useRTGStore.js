// useRTGStore.js — Zustand Global Store para Gestión de Estado de Élite
import { create } from 'zustand';
import { getStorageItem, setStorageItem } from '../hooks/useRTGStorage.js';
import { getTodayKey, getScopedKey, readHistory } from '../hooks/useLocalStorage.js';
import { habitCatalog } from '../data/habitCatalog.js';
import {
  DEFAULT_ABI_SETTINGS,
  clampAbiSettings,
  computeAbiDayProgress,
  computeAbiStreak,
  getVisibleTodayHabits
} from '../utils/abiTrackerEngine.js';
import {
  buildSpecGoalBundle,
  upsertExpectCheckin,
  closeOrArchiveSpecGoal
} from '../utils/specGoalsEngine.js';

// ponytail: sanitizeIkigaiMap — strips orphan " + " saved by old onboarding when fields were skipped.
function sanitizeIkigaiMap(raw) {
  const base = { amo: '', bueno: '', necesita: '', pagan: '', proposito: '' };
  if (!raw || typeof raw !== 'object') return base;
  const prop = typeof raw.proposito === 'string' ? raw.proposito.trim() : '';
  return {
    ...base,
    ...raw,
    proposito: prop === '+' || prop === '+ ' || prop === ' +' ? '' : prop.replace(/^\+\s*|\s*\+$/g, '').trim()
  };
}
export function sanitizeSovereignName(name) {
  if (typeof name !== 'string') return 'Soberano';
  const clean = name.replace(/<\/?[^>]+(>|$)/g, "").replace(/[<>]/g, "").replace(/\\+/g, '').replace(/^"+|"+$/g, '').trim();
  return clean || 'Soberano';
}

// Valores iniciales por defecto para Todos
const DEFAULT_TODOS = [
  { id: 1, text: 'Definir arquitectura de la agencia', completed: false, note: '' },
  { id: 2, text: 'Bloque Deep Work: 90 mins', completed: false, note: '' },
];

// Hábitos activos por defecto — solo 3 de mínima fricción para que el usuario añada los demás conscientemente
const DEFAULT_ACTIVE_HABITS = [
  'h0_gratitud',  // Gratitud diaria (solo escribir)
  'h1',           // Hidratación (tomar agua)
  'h2'            // Respiración consciente (1 min)
];

export const useRTGStore = create((set, get) => ({
  // ── ESTADOS ──
  sovereignName: sanitizeSovereignName(getStorageItem('rtg_sovereign_name', 'Soberano')),
  activeTab: 'tracker',
  alquimiaSubTab: 'vagal',
  kujiPreFocusAutoStart: false,
  show100Celebration: false,
  currentPhase: getStorageItem('rtg_phase', 1),
  commitmentInterval: getStorageItem('rtg_interval', 21),
  habitsStatus: getStorageItem(getTodayKey() + '_habits', {}),
  customHabits: getStorageItem('rtg_custom_habits_list', []),
  todos: getStorageItem('rtg_todos', DEFAULT_TODOS),
  activeHabitsIds: getStorageItem('rtg_active_habits_ids', DEFAULT_ACTIVE_HABITS),
  lang: getStorageItem('rtg_lang', 'es'),
  theme: getStorageItem('rtg_theme', 'dark'),
  clock24h: getStorageItem('rtg_pref_clock24h', true),
  particlesEnabled: getStorageItem('rtg_pref_particles', true),
  haptic: getStorageItem('rtg_pref_haptic', true),
  breathSound: getStorageItem('rtg_pref_sound', false),
  showOnboarding: localStorage.getItem('rtg_onboarding_done') !== '1',
  showCelebration: false,
  showRitual: false,
  showJournal: false,
  isEmergencyOpen: false,
  satsScenes: getStorageItem('rtg_sats_scenes', {}),
  satsManifested: getStorageItem('rtg_sats_manifested', {}),
  primingAffirmations: getStorageItem('rtg_priming_affirmations', [
    'Soy el creador de mi destino.',
    'Mis decisiones forjan mi imperio.',
    'Mantengo la calma en la tormenta.'
  ]),
  visionBoard: getStorageItem('rtg_vision_board_images', []),
  showSatsSession: false,
  showPrimingSession: false,

  // PROFUNDIDAD MENTAL
  missionNotes: getStorageItem('rtg_mission_notes', {}),
  decisions: (getStorageItem('rtg_decisions', []) || []).filter(d => !d.title?.includes('de prueba') && !d.title?.includes('DecisiDecision')),
  antifragility: getStorageItem('rtg_antifragility', []),
  futureLetters: getStorageItem('rtg_future_letters', []),
  weeklyReviews: getStorageItem('rtg_weekly_reviews', []),
  premeditatio: getStorageItem('rtg_premeditatio', []),
  breathHoldLog: getStorageItem('rtg_breath_hold_log', []),
  coldShowerLog: getStorageItem('rtg_cold_shower_log', []),
  deepWorkRunning: false,
  deepWorkSeconds: 0,
  deepWorkInitialSeconds: 1500,
  deepWorkTaskTitle: '',
  deepWorkHistory: getStorageItem('rtg_deep_work_history', []),
  inboxTasks: getStorageItem('rtg_inbox_tasks', []),

  // INTELIGENCIA DE DATOS
  weeklyVitalSigns: getStorageItem('rtg_weekly_vital_signs', []),
  commitContract: getStorageItem('rtg_commit_contract', ''),
  lastContractWeek: getStorageItem('rtg_last_contract_week', ''),

  // PROPÓSITO E IMPERIO
  ikigaiMap: sanitizeIkigaiMap(getStorageItem('rtg_ikigai_map', { amo: '', bueno: '', necesita: '', pagan: '', proposito: '' })),
  monthlyCompass: getStorageItem('rtg_monthly_compass', []),
  incomeSources: getStorageItem('rtg_income_sources', [
    { id: 1, name: 'Trabajo principal', amount: 0, type: 'Trabajo' }
  ]),
  workHoursPerMonth: getStorageItem('rtg_work_hours_per_month', 160),
  circleEmpire: getStorageItem('rtg_circle_empire', []),
  booksRead: getStorageItem('rtg_biblioteca', [
    {
      id: 'b1',
      titulo: 'Cant Hurt Me',
      autor: 'David Goggins',
      categoria: 'mentalidad',
      emoji: '💪🏼',
      fecha: '2024-03',
      rating: 5,
      ensenanzas: [
        'La mente siempre quiere rendirse al 40% de capacidad real. Empieza ahí el verdadero trabajo.',
        'Construye tu "accountability mirror": sé brutalmente honesto contigo mismo.',
        'El callus mental se forja eligiendo lo difícil cuando nadie te obliga.',
      ],
    },
    {
      id: 'b2',
      titulo: 'Los 4 Acuerdos',
      autor: 'Don Miguel Ruiz',
      categoria: 'espiritualidad',
      emoji: '🌀',
      fecha: '2024-01',
      rating: 5,
      ensenanzas: [
        'Sé impecable con tus palabras: tienen el poder de crear o destruir.',
        'No tomes nada personal. Lo que otros dicen y hacen es proyección de su propia realidad.',
        'No supongas: pregunta. La comunicación evita malentendidos que destruyen relaciones.',
        'Haz siempre tu mejor esfuerzo — y ese "mejor" cambia cada día.',
      ],
    }
  ]),

  // LANZAMIENTO GLOBAL
  currency: getStorageItem('rtg_pref_currency', 'COP'),
  identityDeclarations: getStorageItem('rtg_identity_declarations', {}),
  referralCode: getStorageItem('rtg_referral_code', ''),
  isPremium: getStorageItem('rtg_is_premium', false),

  // ── SUITE CUÁDRUPLE: PROTOCOLO ABI, METAS SPEC, SUEÑO BIFÁSICO, APOLO & DIONISO ──
  abiSettings: clampAbiSettings(getStorageItem('rtg_abi_settings', DEFAULT_ABI_SETTINGS)),
  abiHabitMeta: getStorageItem('rtg_abi_habit_meta', {}),
  abiCheckins: getStorageItem('rtg_abi_checkins', {}),
  abiReviews: getStorageItem('rtg_abi_reviews', []),

  specGoals: getStorageItem('rtg_spec_goals', []),
  specHabits: getStorageItem('rtg_spec_habits', []),
  specLogs: getStorageItem('rtg_spec_logs', []),
  specCheckins: getStorageItem('rtg_spec_checkins', []),

  biphasicState: getStorageItem('rtg_biphasic_state', {
    active: false,
    phaseId: 'baseline',
    phase2Step: 0,
    startDate: new Date().toISOString().split('T')[0],
    pausedReason: null,
    logs: {}
  }),

  apolloDionysusLogs: getStorageItem('rtg_apollo_dionysus_logs', []),
  apolloDionysusDecisions: getStorageItem('rtg_apollo_dionysus_decisions', []),

  // ── ACCIONES ──
  setSovereignName: (name) => {
    const clean = sanitizeSovereignName(name);
    setStorageItem('rtg_sovereign_name', clean);
    set({ sovereignName: clean });
  },
  
  setActiveTab: (tab) => set({ activeTab: tab }),
  setAlquimiaSubTab: (sub, opts = {}) => set({
    alquimiaSubTab: sub,
    ...(typeof opts.autoStartKuji === 'boolean' ? { kujiPreFocusAutoStart: opts.autoStartKuji } : {})
  }),
  openKujiPreFocus: () => set({
    activeTab: 'breathing',
    alquimiaSubTab: 'kuji',
    kujiPreFocusAutoStart: true
  }),
  clearKujiPreFocusAutoStart: () => set({ kujiPreFocusAutoStart: false }),
  setShow100Celebration: (val) => set({ show100Celebration: val }),
  
  setCurrentPhase: (phase) => {
    setStorageItem('rtg_phase', phase);
    set({ currentPhase: phase });
  },
  
  setCommitmentInterval: (interval) => {
    setStorageItem('rtg_interval', interval);
    set({ commitmentInterval: interval });
  },
  
  setHabitsStatus: (updater) => {
    const current = get().habitsStatus;
    const next = typeof updater === 'function' ? updater(current) : updater;
    setStorageItem(getTodayKey() + '_habits', next);
    set({ habitsStatus: next });
  },
  
  setCustomHabits: (updater) => {
    const current = get().customHabits;
    const next = typeof updater === 'function' ? updater(current) : updater;
    setStorageItem('rtg_custom_habits_list', next);
    set({ customHabits: next });
  },
  
  setTodos: (updater) => {
    const current = get().todos;
    const next = typeof updater === 'function' ? updater(current) : updater;
    setStorageItem('rtg_todos', next);
    set({ todos: next });
  },
  
  setActiveHabitsIds: (updater) => {
    const current = get().activeHabitsIds;
    const next = typeof updater === 'function' ? updater(current) : updater;
    setStorageItem('rtg_active_habits_ids', next);
    set({ activeHabitsIds: next });
  },
  
  setLang: (lang) => {
    setStorageItem('rtg_lang', lang);
    set({ lang });
  },
  
  setTheme: (theme) => {
    setStorageItem('rtg_theme', theme);
    set({ theme });
  },
  
  setClock24h: (clock24h) => {
    setStorageItem('rtg_pref_clock24h', clock24h);
    set({ clock24h });
  },
  
  setParticlesEnabled: (particlesEnabled) => {
    setStorageItem('rtg_pref_particles', particlesEnabled);
    set({ particlesEnabled });
  },
  
  setHaptic: (haptic) => {
    setStorageItem('rtg_pref_haptic', haptic);
    set({ haptic });
  },

  setBreathSound: (sound) => {
    setStorageItem('rtg_pref_sound', sound);
    set({ breathSound: sound });
  },
  
  setShowOnboarding: (show) => {
    localStorage.setItem('rtg_onboarding_done', show ? '0' : '1');
    set({ showOnboarding: show });
  },
  
  setShowCelebration: (show) => set({ showCelebration: show }),
  setShowRitual: (show) => set({ showRitual: show }),
  setShowJournal: (show) => set({ showJournal: show }),
  setIsEmergencyOpen: (show) => set({ isEmergencyOpen: show }),
  
  saveSatsScene: (dateStr, text) => {
    const current = get().satsScenes;
    const next = { ...current, [dateStr]: text };
    setStorageItem('rtg_sats_scenes', next);
    set({ satsScenes: next });
  },
  
  toggleSatsManifested: (dateStr) => {
    const current = get().satsManifested;
    const next = { ...current, [dateStr]: !current[dateStr] };
    setStorageItem('rtg_sats_manifested', next);
    set({ satsManifested: next });
  },
  
  setPrimingAffirmations: (affirmations) => {
    setStorageItem('rtg_priming_affirmations', affirmations);
    set({ primingAffirmations: affirmations });
  },
  
  addToVisionBoard: (item) => {
    const current = get().visionBoard;
    const next = [...current, item];
    setStorageItem('rtg_vision_board_images', next);
    set({ visionBoard: next });
  },
  
  removeFromVisionBoard: (id) => {
    const current = get().visionBoard;
    const next = current.filter(i => i.id !== id);
    setStorageItem('rtg_vision_board_images', next);
    set({ visionBoard: next });
  },
  
  setShowSatsSession: (show) => set({ showSatsSession: show }),
  setShowPrimingSession: (show) => set({ showPrimingSession: show }),

  // ACCIONES DE PROFUNDIDAD MENTAL

  saveMissionNote: (habitId, dateStr, note) => {
    const current = get().missionNotes;
    const key = `${habitId}_${dateStr}`;
    const next = { ...current, [key]: note };
    setStorageItem('rtg_mission_notes', next);
    set({ missionNotes: next });
  },

  addDecision: (decision) => {
    const current = get().decisions;
    const id = decision.id || Date.now();
    const createdAt = decision.createdAt || new Date().toISOString();
    const fecha = decision.fecha || createdAt.split('T')[0];
    const newDec = {
      ...decision,
      id,
      texto: decision.texto || decision.reasoning || decision.title,
      fecha,
      createdAt,
      resolved: false,
      resolution: '',
      seguimiento: decision.seguimiento || []
    };
    const next = [newDec, ...current];
    setStorageItem('rtg_decisions', next);
    setStorageItem(`rtg_decision_${id}`, newDec);
    set({ decisions: next });
  },

  addSeguimientoDecision: (id, nota) => {
    const current = get().decisions;
    const next = current.map(d => {
      if (d.id === id) {
        const prevSeg = Array.isArray(d.seguimiento) ? d.seguimiento : [];
        const updated = {
          ...d,
          seguimiento: [...prevSeg, { fecha: new Date().toISOString().split('T')[0], nota: nota.trim() }]
        };
        setStorageItem(`rtg_decision_${id}`, updated);
        return updated;
      }
      return d;
    });
    setStorageItem('rtg_decisions', next);
    set({ decisions: next });
  },

  resolveDecision: (id, resolution) => {
    const current = get().decisions;
    const next = current.map(d => {
      if (d.id === id) {
        const updated = { ...d, resolved: true, resolution, resolvedAt: new Date().toISOString() };
        setStorageItem(`rtg_decision_${id}`, updated);
        return updated;
      }
      return d;
    });
    setStorageItem('rtg_decisions', next);
    set({ decisions: next });
  },

  deleteDecision: (id) => {
    const current = get().decisions;
    const next = current.filter(d => d.id !== id);
    setStorageItem('rtg_decisions', next);
    try { localStorage.removeItem(`rtg_decision_${id}`); } catch (_) {}
    set({ decisions: next });
  },

  addAntifragilityLog: (entry) => {
    const current = get().antifragility;
    const next = [{ ...entry, id: Date.now(), createdAt: new Date().toISOString() }, ...current];
    setStorageItem('rtg_antifragility', next);
    set({ antifragility: next });
  },

  saveFutureLetter: (letter) => {
    const current = get().futureLetters;
    const next = [{ ...letter, id: Date.now(), createdAt: new Date().toISOString(), opened: false }, ...current];
    setStorageItem('rtg_future_letters', next);
    set({ futureLetters: next });
  },

  openFutureLetter: (id) => {
    const current = get().futureLetters;
    const next = current.map(l => l.id === id ? { ...l, opened: true, openedAt: new Date().toISOString() } : l);
    setStorageItem('rtg_future_letters', next);
    set({ futureLetters: next });
  },

  saveWeeklyReview: (review) => {
    const current = get().weeklyReviews;
    const next = [{ ...review, id: Date.now(), createdAt: new Date().toISOString() }, ...current];
    setStorageItem('rtg_weekly_reviews', next);
    set({ weeklyReviews: next });
  },

  savePremeditatio: (entry) => {
    const current = get().premeditatio;
    const next = [{ ...entry, id: Date.now(), createdAt: new Date().toISOString() }, ...current];
    setStorageItem('rtg_premeditatio', next);
    set({ premeditatio: next });
  },

  addBreathHold: (seconds) => {
    const current = get().breathHoldLog;
    const next = [...current, { seconds, date: new Date().toISOString() }];
    setStorageItem('rtg_breath_hold_log', next);
    set({ breathHoldLog: next });
  },

  addColdShower: (entry) => {
    const current = get().coldShowerLog;
    const next = [...current, { ...entry, date: new Date().toISOString() }];
    setStorageItem('rtg_cold_shower_log', next);
    set({ coldShowerLog: next });
  },

  // Deep Work Engine (Ritmos Ultradianos: 25m, 90m, 120m)
  startDeepWork: (taskTitle, seconds = 1500) => {
    set({
      deepWorkRunning: true,
      deepWorkSeconds: seconds,
      deepWorkInitialSeconds: seconds,
      deepWorkTaskTitle: taskTitle
    });
  },

  tickDeepWork: () => {
    const s = get().deepWorkSeconds;
    if (s <= 1) {
      // Session complete
      const title = get().deepWorkTaskTitle;
      const initial = get().deepWorkInitialSeconds || 1500;
      const minutes = Math.round(initial / 60);
      const current = get().deepWorkHistory || [];
      const next = [...current, { title, minutes, date: new Date().toISOString() }];
      setStorageItem('rtg_deep_work_history', next);
      set({
        deepWorkRunning: false,
        deepWorkSeconds: 0,
        deepWorkInitialSeconds: 1500,
        deepWorkTaskTitle: '',
        deepWorkHistory: next
      });
    } else {
      set({ deepWorkSeconds: s - 1 });
    }
  },

  stopDeepWork: () => {
    const initial = get().deepWorkInitialSeconds || 1500;
    const elapsed = initial - get().deepWorkSeconds;
    const minutes = Math.round(elapsed / 60);
    if (minutes >= 1) {
      const title = get().deepWorkTaskTitle;
      const current = get().deepWorkHistory || [];
      const next = [...current, { title, minutes, date: new Date().toISOString() }];
      setStorageItem('rtg_deep_work_history', next);
      set({ deepWorkHistory: next });
    }
    set({ deepWorkRunning: false, deepWorkSeconds: 0, deepWorkInitialSeconds: 1500, deepWorkTaskTitle: '' });
  },

  // 📥 Vaciado Mental Rápido (GTD Inbox)
  addInboxTask: (text) => {
    if (!text || !text.trim()) return;
    const current = get().inboxTasks || [];
    const next = [{ id: Date.now(), text: text.trim(), createdAt: new Date().toISOString() }, ...current];
    setStorageItem('rtg_inbox_tasks', next);
    set({ inboxTasks: next });
  },

  resolveInboxTask: (id) => {
    const current = get().inboxTasks || [];
    const next = current.filter(t => t.id !== id);
    setStorageItem('rtg_inbox_tasks', next);
    set({ inboxTasks: next });
  },

  convertInboxToMission: (id, targetDate = new Date().toISOString().split('T')[0]) => {
    const current = get().inboxTasks || [];
    const item = current.find(t => t.id === id);
    if (!item) return;
    const remaining = current.filter(t => t.id !== id);
    setStorageItem('rtg_inbox_tasks', remaining);

    const todos = get().todos || [];
    const newMission = {
      id: Date.now(),
      text: item.text,
      date: targetDate,
      completed: false,
      isFriction: false,
      created: new Date().toISOString(),
      note: 'Convertido desde Vaciado Mental'
    };
    const nextTodos = [newMission, ...todos];
    setStorageItem('rtg_todos', nextTodos);
    set({ inboxTasks: remaining, todos: nextTodos });
  },

  removeInboxTask: (id) => {
    const current = get().inboxTasks || [];
    const next = current.filter(t => t.id !== id);
    setStorageItem('rtg_inbox_tasks', next);
    set({ inboxTasks: next });
  },

  addWeeklyVitalSigns: (record) => {
    const current = get().weeklyVitalSigns;
    const next = current.some(r => r.weekId === record.weekId)
      ? current.map(r => r.weekId === record.weekId ? record : r)
      : [...current, record];
    setStorageItem('rtg_weekly_vital_signs', next);
    set({ weeklyVitalSigns: next });
  },

  setCommitContract: (text) => {
    setStorageItem('rtg_commit_contract', text);
    set({ commitContract: text });
  },

  setLastContractWeek: (weekId) => {
    setStorageItem('rtg_last_contract_week', weekId);
    set({ lastContractWeek: weekId });
  },

  // ACCIONES DE PROPÓSITO E IMPERIO
  setIkigaiMap: (map) => {
    setStorageItem('rtg_ikigai_map', map);
    set({ ikigaiMap: map });
  },

  saveMonthlyCompass: (monthId, answers) => {
    const current = get().monthlyCompass;
    const existingIdx = current.findIndex(c => c.monthId === monthId);
    let next;
    if (existingIdx >= 0) {
      next = current.map((c, i) => i === existingIdx ? { ...c, answers, date: new Date().toISOString() } : c);
    } else {
      next = [{ id: Date.now(), monthId, answers, date: new Date().toISOString() }, ...current];
    }
    setStorageItem('rtg_monthly_compass', next);
    set({ monthlyCompass: next });
  },

  setIncomeSources: (updater) => {
    const current = get().incomeSources;
    const next = typeof updater === 'function' ? updater(current) : updater;
    setStorageItem('rtg_income_sources', next);
    set({ incomeSources: next });
  },

  setWorkHoursPerMonth: (hours) => {
    setStorageItem('rtg_work_hours_per_month', hours);
    set({ workHoursPerMonth: hours });
  },

  setCircleEmpire: (updater) => {
    const current = get().circleEmpire;
    const next = typeof updater === 'function' ? updater(current) : updater;
    setStorageItem('rtg_circle_empire', next);
    set({ circleEmpire: next });
  },

  setBooksRead: (updater) => {
    const current = get().booksRead;
    const next = typeof updater === 'function' ? updater(current) : updater;
    setStorageItem('rtg_biblioteca', next);
    set({ booksRead: next });
  },

  toggleInsightStar: (bookId, insightIndex) => {
    const current = get().booksRead;
    const next = current.map(b => {
      if (b.id === bookId) {
        const ensenanzas = b.ensenanzas.map((e, idx) => {
          if (idx === insightIndex) {
            if (typeof e === 'string') {
              return { text: e, starred: true };
            } else {
              return { ...e, starred: !e.starred };
            }
          }
          return e;
        });
        return { ...b, ensenanzas };
      }
      return b;
    });
    setStorageItem('rtg_biblioteca', next);
    set({ booksRead: next });
  },

  // ACCIONES DE LANZAMIENTO GLOBAL
  setCurrency: (curr) => {
    setStorageItem('rtg_pref_currency', curr);
    set({ currency: curr });
  },

  geminiApiKey: getStorageItem('rtg_gemini_api_key', import.meta.env.VITE_OPENROUTER_API_KEY || ''),
  somaticTargetTaskId: null,
  showAppTour: localStorage.getItem('rtg_app_tour_done') !== '1',

  setGeminiApiKey: (key) => {
    setStorageItem('rtg_gemini_api_key', key);
    set({ geminiApiKey: key });
  },

  setSomaticTargetTaskId: (taskId) => {
    set({ somaticTargetTaskId: taskId });
  },

  setShowAppTour: (show) => {
    localStorage.setItem('rtg_app_tour_done', show ? '0' : '1');
    set({ showAppTour: show });
  },

  setIdentityDeclaration: (habitId, text) => {
    const current = get().identityDeclarations || {};
    const lang = get().lang || 'es';
    let formattedText = text.trim();
    if (formattedText) {
      if (lang.startsWith('en')) {
        if (!formattedText.toLowerCase().startsWith('the man who') && !formattedText.toLowerCase().startsWith('i am someone who')) {
          formattedText = `The man who ${formattedText.charAt(0).toLowerCase()}${formattedText.slice(1)}`;
        }
      } else {
        if (!formattedText.toLowerCase().startsWith('el hombre que') && !formattedText.toLowerCase().startsWith('soy alguien que')) {
          formattedText = `El hombre que ${formattedText.charAt(0).toLowerCase()}${formattedText.slice(1)}`;
        }
      }
    }
    const next = { ...current, [habitId]: formattedText };
    setStorageItem('rtg_identity_declarations', next);
    set({ identityDeclarations: next });
  },

  generateReferralCode: () => {
    const current = get().referralCode;
    if (current) return current;
    const name = get().sovereignName || 'SOVEREIGN';
    const cleanName = name.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 4);
    const rand = Math.floor(1000 + Math.random() * 9000);
    const code = `RTG-${cleanName}-${rand}-GOLD`;
    setStorageItem('rtg_referral_code', code);
    set({ referralCode: code });
    return code;
  },

  activatePremium: (code) => {
    const clean = code.trim().toUpperCase();
    
    // Códigos secretos VIP para amigos (desbloqueo total gratuito)
    const isFriendVip = clean === 'GOATVIP2026' || clean === 'RTG-AMIGOS' || clean === 'SOVEREIGNDEV';
    
    // Licencias de pago (los demás usuarios pagan y reciben una licencia tipo RTG-LIC-XXXX-GOLD)
    const isPaidLicense = clean.startsWith('RTG-LIC-') && clean.endsWith('-GOLD') && clean.length === 17;
    
    if (isFriendVip || isPaidLicense) {
      setStorageItem('rtg_is_premium', true);
      set({ isPremium: true });
      return true;
    }
    return false;
  },

  // Cierre de habitos y actualizacion de progreso
  toggleHabit: (id) => {
    const todayDateStr = getTodayKey().replace('rtg_day_', '');
    const history = readHistory();
    if (history[todayDateStr]?.closed) return;

    const current = get().habitsStatus;
    const nextBool = !current[id];
    const next = { ...current, [id]: nextBool };

    const prevCheckins = get().abiCheckins || {};
    const prevToday = prevCheckins[todayDateStr] || {};
    const nextToday = { ...prevToday };
    if (nextBool) nextToday[id] = 'done';
    else delete nextToday[id];
    const nextCheckins = { ...prevCheckins, [todayDateStr]: nextToday };
    setStorageItem('rtg_abi_checkins', nextCheckins);

    // Obtener los habitos visibles bajo reglas ABI y calcular progreso
    const visibleHabits = getVisibleTodayHabits(
      selectCurrentPhaseHabits(get()),
      get().abiHabitMeta,
      get().abiSettings
    );
    const prog = computeAbiDayProgress(visibleHabits, nextToday, next);

    const key = getScopedKey(getTodayKey());
    const existing = JSON.parse(localStorage.getItem(key) || '{}');
    localStorage.setItem(key, JSON.stringify({ ...existing, progress: prog }));

    setStorageItem(getTodayKey() + '_habits', next);
    set({ habitsStatus: next, abiCheckins: nextCheckins });
  },

  // ── ACCIONES PROTOCOLO ABI ──
  updateAbiSettings: (patch) => {
    const next = clampAbiSettings({ ...get().abiSettings, ...patch });
    setStorageItem('rtg_abi_settings', next);
    set({ abiSettings: next });
  },

  updateAbiHabitMeta: (habitId, patch) => {
    const current = get().abiHabitMeta || {};
    const next = {
      ...current,
      [habitId]: { ...(current[habitId] || {}), ...patch }
    };
    setStorageItem('rtg_abi_habit_meta', next);
    set({ abiHabitMeta: next });
  },

  setHabitCheckinState: (habitId, status) => {
    const todayDateStr = getTodayKey().replace('rtg_day_', '');
    const history = readHistory();
    if (history[todayDateStr]?.closed) return;

    const prevCheckins = get().abiCheckins || {};
    const prevToday = { ...(prevCheckins[todayDateStr] || {}) };
    if (!status) delete prevToday[habitId];
    else prevToday[habitId] = status; // 'done' | 'minimum' | 'rest' | 'skipped'

    const nextCheckins = { ...prevCheckins, [todayDateStr]: prevToday };
    const nextBoolMap = {
      ...get().habitsStatus,
      [habitId]: status === 'done' || status === 'minimum'
    };

    const visibleHabits = getVisibleTodayHabits(
      selectCurrentPhaseHabits(get()),
      get().abiHabitMeta,
      get().abiSettings
    );
    const prog = computeAbiDayProgress(visibleHabits, prevToday, nextBoolMap);

    const key = getScopedKey(getTodayKey());
    const existing = JSON.parse(localStorage.getItem(key) || '{}');
    localStorage.setItem(key, JSON.stringify({ ...existing, progress: prog }));

    setStorageItem('rtg_abi_checkins', nextCheckins);
    setStorageItem(getTodayKey() + '_habits', nextBoolMap);
    set({ abiCheckins: nextCheckins, habitsStatus: nextBoolMap });
  },

  recordAbiReview: ({ habitId, period = 'weekly', decision, newMinimumVersion }) => {
    const todayDateStr = getTodayKey().replace('rtg_day_', '');
    const entry = {
      id: `rev_${Date.now()}`,
      habit_id: habitId,
      period,
      date: todayDateStr,
      decision // 'keep' | 'reduce' | 'pause' | 'archive'
    };
    const nextReviews = [entry, ...(get().abiReviews || [])];
    setStorageItem('rtg_abi_reviews', nextReviews);

    const meta = { ...(get().abiHabitMeta || {}) };
    const curMeta = { ...(meta[habitId] || {}), feels_heavy: false };
    let nextActiveIds = [...get().activeHabitsIds];

    if (decision === 'reduce' && newMinimumVersion?.trim()) {
      curMeta.minimum_version = newMinimumVersion.trim();
      curMeta.status = 'active';
    } else if (decision === 'pause') {
      curMeta.status = 'paused';
      nextActiveIds = nextActiveIds.filter(id => id !== habitId);
      setStorageItem('rtg_active_habits_ids', nextActiveIds);
    } else if (decision === 'archive') {
      curMeta.status = 'archived';
      nextActiveIds = nextActiveIds.filter(id => id !== habitId);
      setStorageItem('rtg_active_habits_ids', nextActiveIds);
    } else {
      curMeta.status = 'active';
    }

    meta[habitId] = curMeta;
    setStorageItem('rtg_abi_habit_meta', meta);
    set({ abiReviews: nextReviews, abiHabitMeta: meta, activeHabitsIds: nextActiveIds });
  },

  // ── ACCIONES METAS SPEC ──
  createSpecGoal: (payload) => {
    const { goal, habits } = buildSpecGoalBundle(payload);
    const nextGoals = [goal, ...(get().specGoals || [])];
    const nextHabits = [...(get().specHabits || []), ...habits];
    setStorageItem('rtg_spec_goals', nextGoals);
    setStorageItem('rtg_spec_habits', nextHabits);
    set({ specGoals: nextGoals, specHabits: nextHabits });
    return goal;
  },

  logSpecHabit: ({ habitId, fecha, cantidad = 1, nota = '' }) => {
    const dateStr = fecha || getTodayKey().replace('rtg_day_', '');
    const entry = {
      id: `slog_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      habitId,
      fecha: dateStr,
      cantidad: Number(cantidad) || 1,
      nota: nota.trim()
    };
    const nextLogs = [...(get().specLogs || []), entry];
    setStorageItem('rtg_spec_logs', nextLogs);
    set({ specLogs: nextLogs });
  },

  saveSpecExpectCheckin: ({ goalId, fecha, certeza }) => {
    const dateStr = fecha || getTodayKey().replace('rtg_day_', '');
    const nextCheckins = upsertExpectCheckin(get().specCheckins || [], { goalId, fecha: dateStr, certeza });
    setStorageItem('rtg_spec_checkins', nextCheckins);
    set({ specCheckins: nextCheckins });
  },

  finalizeSpecGoal: ({ goalId, nuevoEstado, notaCierre = '' }) => {
    const { goals, habits } = closeOrArchiveSpecGoal({
      goals: get().specGoals || [],
      habits: get().specHabits || [],
      goalId,
      nuevoEstado,
      notaCierre
    });
    setStorageItem('rtg_spec_goals', goals);
    setStorageItem('rtg_spec_habits', habits);
    set({ specGoals: goals, specHabits: habits });
  },

  // ── ACCIONES SUEÑO BIFÁSICO ──
  updateBiphasicState: (patch) => {
    const current = get().biphasicState || { active: false, phaseId: 'baseline', phase2Step: 0, logs: {} };
    const next = { ...current, ...patch };
    setStorageItem('rtg_biphasic_state', next);
    set({ biphasicState: next });
  },

  saveBiphasicDayLog: (dateStr, logData) => {
    const current = get().biphasicState || { active: true, phaseId: 'baseline', phase2Step: 0, logs: {} };
    const nextLogs = {
      ...(current.logs || {}),
      [dateStr]: { ...(current.logs?.[dateStr] || {}), ...logData }
    };
    const next = { ...current, logs: nextLogs };
    setStorageItem('rtg_biphasic_state', next);
    set({ biphasicState: next });
  },

  // ── ACCIONES APOLÍNEO & DIONISÍACO ──
  saveApolloDionysusLog: ({ date, apollonian = '', dionysian = '', dominantCheck = '' }) => {
    const dateStr = date || getTodayKey().replace('rtg_day_', '');
    const list = [...(get().apolloDionysusLogs || [])];
    const idx = list.findIndex(x => x.date === dateStr);
    const record = {
      date: dateStr,
      apollonian: apollonian.trim(),
      dionysian: dionysian.trim(),
      dominantCheck
    };
    if (idx >= 0) list[idx] = { ...list[idx], ...record };
    else list.unshift(record);
    setStorageItem('rtg_apollo_dionysus_logs', list);
    set({ apolloDionysusLogs: list });
  },

  addApolloDionysusDecision: ({ title, dionysianFeeling, apollonianEvidence, synthesis, wait24h = false }) => {
    const now = Date.now();
    const item = {
      id: `ad_dec_${now}`,
      date: getTodayKey().replace('rtg_day_', ''),
      title: title.trim(),
      dionysianFeeling: dionysianFeeling.trim(),
      apollonianEvidence: apollonianEvidence.trim(),
      synthesis: synthesis.trim(),
      wait24hUntil: wait24h ? new Date(now + 24 * 3600 * 1000).toISOString() : null
    };
    const next = [item, ...(get().apolloDionysusDecisions || [])];
    setStorageItem('rtg_apollo_dionysus_decisions', next);
    set({ apolloDionysusDecisions: next });
  },

  addCustomHabit: (name) => {
    if (!name.trim()) return;
    const storedName = name.trim();
    const newId = `p_custom_${Date.now()}`;

    const customs = get().customHabits;
    const alreadyExists = customs.some(h => h.name.toLowerCase().trim() === storedName.toLowerCase().trim());
    if (alreadyExists) {
      alert("Esta disciplina ya existe en tu arsenal.");
      return;
    }

    const activeIds = get().activeHabitsIds;
    const maxActive = clampAbiSettings(get().abiSettings).max_active;
    const canAutoActivate = activeIds.length < maxActive;

    if (canAutoActivate && !activeIds.includes(newId)) {
      get().setActiveHabitsIds([...activeIds, newId]);
    } else {
      get().updateAbiHabitMeta(newId, { status: 'backlog' });
    }

    get().setCustomHabits([...customs, {
      id: newId,
      icon: '⚔️',
      name: storedName,
      custom: true
    }]);
  },

  removeCustomHabit: (id) => {
    get().setCustomHabits(get().customHabits.filter(h => h.id !== id));
  },

  // Cargar/Sincronizar estado completo desde localStorage (para importación de backup)
  syncStoreFromStorage: () => {
    set({
      sovereignName: sanitizeSovereignName(getStorageItem('rtg_sovereign_name', 'Soberano')),
      currentPhase: getStorageItem('rtg_phase', 1),
      commitmentInterval: getStorageItem('rtg_interval', 21),
      habitsStatus: getStorageItem(getTodayKey() + '_habits', {}),
      customHabits: getStorageItem('rtg_custom_habits_list', []),
      todos: getStorageItem('rtg_todos', DEFAULT_TODOS),
      activeHabitsIds: getStorageItem('rtg_active_habits_ids', DEFAULT_ACTIVE_HABITS),
      lang: getStorageItem('rtg_lang', 'es'),
      theme: getStorageItem('rtg_theme', 'dark'),
      clock24h: getStorageItem('rtg_pref_clock24h', true),
      haptic: getStorageItem('rtg_pref_haptic', true),
      breathSound: getStorageItem('rtg_pref_sound', false),
      showOnboarding: localStorage.getItem('rtg_onboarding_done') !== '1',
      satsScenes: getStorageItem('rtg_sats_scenes', {}),
      satsManifested: getStorageItem('rtg_sats_manifested', {}),
      primingAffirmations: getStorageItem('rtg_priming_affirmations', [
        'Soy el creador de mi destino.',
        'Mis decisiones forjan mi imperio.',
        'Mantengo la calma en la tormenta.'
      ]),
      visionBoard: getStorageItem('rtg_vision_board_images', []),
      missionNotes: getStorageItem('rtg_mission_notes', {}),
      decisions: getStorageItem('rtg_decisions', []),
      antifragility: getStorageItem('rtg_antifragility', []),
      futureLetters: getStorageItem('rtg_future_letters', []),
      weeklyReviews: getStorageItem('rtg_weekly_reviews', []),
      premeditatio: getStorageItem('rtg_premeditatio', []),
      breathHoldLog: getStorageItem('rtg_breath_hold_log', []),
      coldShowerLog: getStorageItem('rtg_cold_shower_log', []),
      deepWorkHistory: getStorageItem('rtg_deep_work_history', []),
      inboxTasks: getStorageItem('rtg_inbox_tasks', []),
      weeklyVitalSigns: getStorageItem('rtg_weekly_vital_signs', []),
      commitContract: getStorageItem('rtg_commit_contract', ''),
      ikigaiMap: sanitizeIkigaiMap(getStorageItem('rtg_ikigai_map', { amo: '', bueno: '', necesita: '', pagan: '', proposito: '' })),
      monthlyCompass: getStorageItem('rtg_monthly_compass', []),
      incomeSources: getStorageItem('rtg_income_sources', [{ id: 1, name: 'Trabajo principal', amount: 0, type: 'Trabajo' }]),
      workHoursPerMonth: getStorageItem('rtg_work_hours_per_month', 160),
      circleEmpire: getStorageItem('rtg_circle_empire', []),
      booksRead: getStorageItem('rtg_biblioteca', []),
      currency: getStorageItem('rtg_pref_currency', 'COP'),
      identityDeclarations: getStorageItem('rtg_identity_declarations', {}),
      referralCode: getStorageItem('rtg_referral_code', ''),
      isPremium: getStorageItem('rtg_is_premium', false),
      geminiApiKey: getStorageItem('rtg_gemini_api_key', ''),
      showAppTour: localStorage.getItem('rtg_app_tour_done') !== '1',
      abiSettings: clampAbiSettings(getStorageItem('rtg_abi_settings', DEFAULT_ABI_SETTINGS)),
      abiHabitMeta: getStorageItem('rtg_abi_habit_meta', {}),
      abiCheckins: getStorageItem('rtg_abi_checkins', {}),
      abiReviews: getStorageItem('rtg_abi_reviews', []),
      specGoals: getStorageItem('rtg_spec_goals', []),
      specHabits: getStorageItem('rtg_spec_habits', []),
      specLogs: getStorageItem('rtg_spec_logs', []),
      specCheckins: getStorageItem('rtg_spec_checkins', []),
      biphasicState: getStorageItem('rtg_biphasic_state', { active: false, phaseId: 'baseline', phase2Step: 0, logs: {} }),
      apolloDionysusLogs: getStorageItem('rtg_apollo_dionysus_logs', []),
      apolloDionysusDecisions: getStorageItem('rtg_apollo_dionysus_decisions', []),
    });
  }
}));

// ── SELECTORES PARA ESTADO DERIVADO ──

let lastActiveHabitsIds = null;
let lastCustomHabits = null;
let cachedCurrentPhaseHabits = null;

export const selectCurrentPhaseHabits = (state) => {
  if (
    state.activeHabitsIds === lastActiveHabitsIds &&
    state.customHabits === lastCustomHabits &&
    cachedCurrentPhaseHabits
  ) {
    return cachedCurrentPhaseHabits;
  }

  const presets = habitCatalog.filter(h => state.activeHabitsIds.includes(h.id));
  const customs = state.customHabits
    .filter(h => state.activeHabitsIds.includes(h.id))
    .map((h, index) => ({
      id: h.id || `h_custom_${index}`,
      icon: h.icon || '⚔️',
      name: h.name,
      cat: 'custom',
      isCustom: true,
      details: {
        purpose: h.custom ? "Hábito personalizado forjado en tu Onboarding." : "Disciplina adicional incorporada a tu arsenal.",
        protocol: ["Ejecutar con total dedicación e intención."],
        rescue: ["Persiste en tu autoconquista. El fracaso es solo aprendizaje."]
      }
    }));

  lastActiveHabitsIds = state.activeHabitsIds;
  lastCustomHabits = state.customHabits;
  cachedCurrentPhaseHabits = [...presets, ...customs];
  return cachedCurrentPhaseHabits;
};

export const selectProgress = (state) => {
  const todayDateStr = getTodayKey().replace('rtg_day_', '');
  const visibleHabits = getVisibleTodayHabits(
    selectCurrentPhaseHabits(state),
    state.abiHabitMeta,
    state.abiSettings
  );
  const todayCheckins = state.abiCheckins?.[todayDateStr] || {};
  return computeAbiDayProgress(visibleHabits, todayCheckins, state.habitsStatus || {});
};

export const selectStreak = (state) => {
  const history = readHistory();
  const todayDateStr = getTodayKey().replace('rtg_day_', '');
  return computeAbiStreak({
    activeHabitIds: state.activeHabitsIds || [],
    checkinsByDate: state.abiCheckins || {},
    historyByDate: history,
    settings: state.abiSettings,
    todayDateStr
  });
};

export const selectExcellentDays = (state) => {
  const history = readHistory();
  return Object.values(history).filter(d => d?.progress >= 80).length;
};

export const selectIsReadyForNextPhase = (state) => {
  const excellentDays = selectExcellentDays(state);
  return excellentDays >= Math.floor(state.commitmentInterval * 0.7);
};

export const selectGlobalStreak = selectStreak;
