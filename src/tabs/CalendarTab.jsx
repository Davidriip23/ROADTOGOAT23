import React, { useState, useEffect, useRef, useMemo } from 'react';
import { readHistory, updateDayJournal, getScopedKey, calcStreak, getTodayKey } from '../hooks/useLocalStorage.js';
import { VOICE } from '../data/voice.js';
import { t } from '../data/translations.js';
import { journalQuestions } from '../data/phases.js';
import { Edit2, Check, X, Clock, Trash2, Calendar as CalendarIcon, BarChart3, ClipboardCheck, Shield, Swords, Flame, Crown, Bell, Sparkles, Award, ShieldAlert, Brain, Lock } from 'lucide-react';
import TrophyWidget from '../components/TrophyWidget.jsx';
import { useRTGStore, selectProgress, selectCurrentPhaseHabits, selectStreak } from '../store/useRTGStore.js';

const formatDateDDMMYYYY = (raw) => {
  if (!raw || typeof raw !== 'string') return '';
  const iso = raw.split('T')[0];
  const parts = iso.split('-');
  if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
  return iso;
};

export default function CalendarTab() {
  const [selectedDay, setSelectedDay] = useState(null);
  const [editingDay, setEditingDay] = useState(null);
  const [editJournal, setEditJournal] = useState(['', '', '']);
  const [subtab, setSubtab] = useState('calendario');
  const [showInfo, setShowInfo] = useState(false);

  // Zustand Store Hooks
  const lang = useRTGStore(state => state.lang);
  const theme = useRTGStore(state => state.theme);
  const progress = useRTGStore(selectProgress);
  const liveStreak = useRTGStore(selectStreak);
  const habitsStatus = useRTGStore(state => state.habitsStatus);
  const abiCheckins = useRTGStore(state => state.abiCheckins);
  const weeklyVitalSigns = useRTGStore(state => state.weeklyVitalSigns) || [];
  const weeklyReviews = useRTGStore(state => state.weeklyReviews) || [];
  const addWeeklyVitalSigns = useRTGStore(state => state.addWeeklyVitalSigns);
  const commitContract = useRTGStore(state => state.commitContract);
  const setCommitContract = useRTGStore(state => state.setCommitContract);
  const setLastContractWeek = useRTGStore(state => state.setLastContractWeek);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        if (showInfo) setShowInfo(false);
        else if (showRupture) setShowRupture(false);
        else if (editingDay !== null) setEditingDay(null);
        else if (selectedDay !== null) setSelectedDay(null);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [showInfo, showRupture, editingDay, selectedDay]);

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

  // Weekly review and contract inputs
  const [mainTriumph, setMainTriumph] = useState('');
  const [nextFocus, setNextFocus] = useState('');
  const [vic1, setVic1] = useState('');
  const [vic2, setVic2] = useState('');
  const [vic3, setVic3] = useState('');
  const [lesson, setLesson] = useState('');
  const [impactAction, setImpactAction] = useState('');

  const calcWeekly555Score = () => {
    let totalProgress = 0;
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const k = d.toISOString().split('T')[0];
      const entry = history[k];
      if (entry && typeof entry.progress === 'number') {
        totalProgress += entry.progress;
      }
    }
    return Math.round(totalProgress / 7);
  };

  const txt = t(lang, 'calendar');

  const today = new Date();
  const currentDay = today.getDate();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  // Subtabs configuration
  const SUBTABS = [
    { id: 'calendario', icon: <CalendarIcon size={14} />, label: lang.startsWith('en') ? 'CALENDAR' : 'CALENDARIO' },
    { id: 'inteligencia', icon: <BarChart3 size={14} />, label: lang.startsWith('en') ? 'INTELLIGENCE' : 'INTELIGENCIA' },
    { id: 'revisiones', icon: <ClipboardCheck size={14} />, label: lang.startsWith('en') ? 'REVIEWS' : 'REVISIONES' }
  ];

  // ── ESTADOS Y REFS DEL STREAK ENGINE INTEGRADO ──
  const canvasRef = useRef(null);
  const fireworkCanvasRef = useRef(null);
  const todayDateStr = getTodayKey().replace('rtg_day_', '');
  const history = useMemo(() => readHistory(), [progress, habitsStatus, abiCheckins, editingDay]);
  const currentStreak = Math.max(liveStreak || 0, calcStreak(history));
  const [storedMaxStreak, setStoredMaxStreak] = useState(() => {
    try {
      const scoped = getScopedKey('rtg_max_streak');
      return parseInt(localStorage.getItem(scoped) || '0');
    } catch { return 0; }
  });
  const maxStreak = Math.max(storedMaxStreak, currentStreak);
  const [showRupture, setShowRupture] = useState(false);
  const [selectedMilestone, setSelectedMilestone] = useState(null);
  const [isPlayingFireworks, setIsPlayingFireworks] = useState(false);

  const rtgPrevStreakKey = getScopedKey('rtg_prev_streak');

  // Sincronizar racha máxima histórica y ruptura al cambiar la racha reactiva
  useEffect(() => {
    if (currentStreak > storedMaxStreak) {
      setStoredMaxStreak(currentStreak);
      localStorage.setItem(getScopedKey('rtg_max_streak'), String(currentStreak));
    }

    const prev = parseInt(localStorage.getItem(rtgPrevStreakKey) || '0');
    if (prev > 0 && currentStreak === 0) {
      setShowRupture(true);
    }
    localStorage.setItem(rtgPrevStreakKey, String(currentStreak));
  }, [currentStreak, storedMaxStreak, rtgPrevStreakKey]);

  // Dibujar cadena dorada en Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    // Configurar retina / HD
    const dpr = window.devicePixelRatio || 1;
    const width = 450;
    const height = 90;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, width, height);

    const count = Math.max(currentStreak, 1);
    const linkWidth = 36;
    const linkHeight = 22;
    const spacing = 22;
    const startX = Math.max(20, (width - (count * spacing + linkWidth - spacing)) / 2);
    const y = height / 2;

    for (let i = 0; i < count; i++) {
      const cx = startX + i * spacing + linkWidth / 2;
      const cy = y;
      const isLast = i === count - 1;
      const progressFactor = currentStreak > 0 ? (i + 1) / currentStreak : 0.5;
      
      ctx.save();
      ctx.shadowColor = `rgba(212, 168, 83, ${isLast ? 0.8 : 0.3 * progressFactor})`;
      ctx.shadowBlur = isLast ? 14 : 4 * progressFactor;

      const grad = ctx.createLinearGradient(cx - linkWidth/2, cy - linkHeight/2, cx + linkWidth/2, cy + linkHeight/2);
      if (currentStreak === 0) {
        grad.addColorStop(0, '#555555');
        grad.addColorStop(0.5, '#888888');
        grad.addColorStop(1, '#333333');
      } else {
        grad.addColorStop(0, '#FFF3D1');
        grad.addColorStop(0.3, '#D4A853');
        grad.addColorStop(0.7, '#A87B2F');
        grad.addColorStop(1, '#FFF3D1');
      }

      ctx.beginPath();
      ctx.ellipse(cx, cy, linkWidth / 2, linkHeight / 2, 0, 0, 2 * Math.PI);
      ctx.lineWidth = 5;
      ctx.strokeStyle = grad;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(cx - 2, cy - 2, (linkWidth / 2) - 3, (linkHeight / 2) - 3, 0, 0, 2 * Math.PI);
      ctx.lineWidth = 1;
      ctx.strokeStyle = currentStreak === 0 ? 'rgba(255,255,255,0.1)' : 'rgba(255, 255, 255, 0.4)';
      ctx.stroke();

      if (isLast && currentStreak > 0) {
        ctx.fillStyle = '#FFF';
        ctx.shadowColor = '#D4A853';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        const sx = cx + linkWidth / 3;
        const sy = cy - linkHeight / 3;
        ctx.moveTo(sx, sy - 6);
        ctx.lineTo(sx + 2, sy - 2);
        ctx.lineTo(sx + 6, sy);
        ctx.lineTo(sx + 2, sy + 2);
        ctx.moveTo(sx, sy + 6);
        ctx.lineTo(sx - 2, sy + 2);
        ctx.lineTo(sx - 6, sy);
        ctx.lineTo(sx - 2, sy - 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }, [currentStreak, subtab]); // redraw on subtab changes too

  // Fuegos artificiales para ceremonias
  const triggerFireworks = (milestone) => {
    setSelectedMilestone(milestone);
    setIsPlayingFireworks(true);
    const canvas = fireworkCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const dpr = window.devicePixelRatio || 1;
    const w = canvas.offsetWidth;
    const h = canvas.offsetHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);

    const particles = [];
    const colors = ['#D4A853', '#FFF', '#F59E0B', '#EF4444', '#10B981', '#3B82F6'];

    for (let i = 0; i < 6; i++) {
      const originX = w / 2 + (Math.random() - 0.5) * 150;
      const originY = h / 2 + (Math.random() - 0.5) * 100;
      const color = colors[Math.floor(Math.random() * colors.length)];
      for (let p = 0; p < 40; p++) {
        const angle = Math.random() * 2 * Math.PI;
        const speed = 1 + Math.random() * 5;
        particles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          color,
          size: 1.5 + Math.random() * 2
        });
      }
    }

    let frame = 0;
    const animate = () => {
      if (frame > 120) {
        setIsPlayingFireworks(false);
        setSelectedMilestone(null);
        return;
      }
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.fillRect(0, 0, w, h);

      particles.forEach((p, idx) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.05;
        p.alpha -= 0.008;

        if (p.alpha > 0) {
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, 2 * Math.PI);
          ctx.fill();
          ctx.restore();
        }
      });

      frame++;
      requestAnimationFrame(animate);
    };

    animate();
  };

  useEffect(() => {
    if ([7, 21, 40, 90].includes(currentStreak)) {
      triggerFireworks(currentStreak);
    }
  }, [currentStreak]);

  const hitos = [
    { target: 7, name: lang.startsWith('en') ? "INITIATE" : "INICIADO", icon: <Shield size={18} color="var(--gold-mid)" /> },
    { target: 21, name: lang.startsWith('en') ? "VETERAN" : "VETERANO", icon: <Swords size={18} color="var(--gold-mid)" /> },
    { target: 40, name: lang.startsWith('en') ? "WARRIOR" : "GUERRERO", icon: <Crown size={18} color="var(--gold-mid)" /> },
    { target: 90, name: lang.startsWith('en') ? "SUPER GOAT" : "SUPER GOAT", icon: <Flame size={18} color="var(--gold-mid)" /> },
  ];

  const resurrectionQuotes = lang.startsWith('en') ? [
    "The fall is an event, weakness is a decision. Tomorrow you forge the first link again.",
    "Gold is tested in fire; man is tested in adversity. Rise with more stoic fury.",
    "A broken streak is just a clean slate. Your value is not measured in continuous days but in the capacity to start again.",
    "Failure is temporary, surrender is permanent. The Empire is rebuilt brick by brick.",
    "To fall is human, to rise is divine. Forge your crown once more."
  ] : [
    "La caída es un evento, la debilidad es una decisión. Mañana vuelves a forjar el primer eslabón.",
    "El oro se prueba en el fuego; el hombre se prueba en la adversidad. Levántate con más furia estoica.",
    "Una racha rota es solo un borrón y cuenta nueva. Tu valor no se mide en días continuos sino en la capacidad de empezar de nuevo.",
    "El fracaso es temporal, la rendición es permanente. El Imperio se reconstruye ladrillo a ladrillo.",
    "Caer es de humanos, levantarse es de dioses. Forja de nuevo tu corona."
  ];
  const [resQuote, setResQuote] = useState(() => resurrectionQuotes[Math.floor(Math.random() * resurrectionQuotes.length)]);

  // ── ESTADOS DEL SISTEMA DE RECORDATORIOS Y ALARMAS ──
  const [reminders, setReminders] = useState(() => {
    try {
      const activeUid = localStorage.getItem('rtg_active_user_uid') || 'local';
      return JSON.parse(localStorage.getItem(`rtg_calendar_reminders_${activeUid}`) || '[]');
    } catch(e) { return []; }
  });

  // Sincronizar recordatorios
  useEffect(() => {
    const handleSync = (e) => {
      if (e.detail) {
        setReminders(e.detail);
      } else {
        try {
          const activeUid = localStorage.getItem('rtg_active_user_uid') || 'local';
          setReminders(JSON.parse(localStorage.getItem(`rtg_calendar_reminders_${activeUid}`) || '[]'));
        } catch {}
      }
    };
    window.addEventListener('rtg:reminders-updated', handleSync);
    return () => window.removeEventListener('rtg:reminders-updated', handleSync);
  }, []);

  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [newTime, setNewTime] = useState('08:00');

  const saveReminders = (list) => {
    setReminders(list);
    const activeUid = localStorage.getItem('rtg_active_user_uid') || 'local';
    localStorage.setItem(`rtg_calendar_reminders_${activeUid}`, JSON.stringify(list));
    localStorage.setItem(`rtg_calendar_reminders_global`, JSON.stringify(list));
  };

  const handleAddReminder = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newRem = {
      id: Date.now(),
      title: newTitle.trim(),
      date: newDate,
      time: newTime,
      triggered: false
    };

    const list = [newRem, ...reminders];
    saveReminders(list);
    setNewTitle('');
    alert(VOICE.success_reminder_saved);
  };

  const handleDeleteReminder = (id) => {
    const list = reminders.filter(r => r.id !== id);
    saveReminders(list);
  };

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const startOffset = (new Date(currentYear, currentMonth, 1).getDay() + 6) % 7;
  const monthName = new Date(currentYear, currentMonth, 1).toLocaleDateString(lang.startsWith('en') ? 'en-US' : 'es-CO', { month: 'long' }).toUpperCase();

  const getDayData = (dayNum) => {
    if (dayNum > currentDay) return null;
    if (dayNum === currentDay) {
      const todayKey = `${currentYear}-${String(currentMonth+1).padStart(2,'0')}-${String(dayNum).padStart(2,'0')}`;
      return { ...history[todayKey], progress, current: true };
    }
    const key = `${currentYear}-${String(currentMonth+1).padStart(2,'0')}-${String(dayNum).padStart(2,'0')}`;
    return history[key] || { progress: 0 };
  };

  const sel = selectedDay ? getDayData(selectedDay) : null;
  const selDateStr = selectedDay ? `${currentYear}-${String(currentMonth+1).padStart(2,'0')}-${String(selectedDay).padStart(2,'0')}` : '';

  const handleEdit = () => {
    setEditingDay(selectedDay);
    setEditJournal(sel?.journal || ['', '', '']);
  };

  const handleSaveEdit = () => {
    updateDayJournal(selDateStr, editJournal);
    setEditingDay(null);
  };

  const handleCancelEdit = () => {
    setEditingDay(null);
  };

  // Cómputo de KPIs generales (reactivo: incluye hoy si hay progreso o checkins activos)
  const todayHasPositiveAbi = Object.values(abiCheckins?.[todayDateStr] || {}).some(v => v === 'done' || v === 'minimum' || v === 'rest');
  const todayIsActive = progress > 0 || todayHasPositiveAbi;
  const pastClosedDays = Object.entries(history).filter(([k, d]) => k !== todayDateStr && d?.closed);
  const todayRecordClosed = Boolean(history[todayDateStr]?.closed);
  const totalDays = pastClosedDays.length + (todayIsActive || todayRecordClosed ? 1 : 0);
  const todayEffectiveProgress = Math.max(progress, history[todayDateStr]?.progress || 0);
  const excellentDays = pastClosedDays.filter(([, d]) => (d?.progress || 0) >= 80).length + ((todayIsActive || todayRecordClosed) && todayEffectiveProgress >= 80 ? 1 : 0);
  const winRate = totalDays > 0
    ? (excellentDays > 0 ? Math.round((excellentDays / totalDays) * 100) : (todayIsActive ? todayEffectiveProgress : 0))
    : 0;

  // INTEGRACIONES DE MÁXIMO RENDIMIENTO (INTELIGENCIA)
  const [period, setPeriod] = useState(7);

  const getSundayDateStr = (date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day; // ajustar a Domingo
    const sunday = new Date(d.setDate(diff));
    return `${sunday.getFullYear()}-${String(sunday.getMonth()+1).padStart(2,'0')}-${String(sunday.getDate()).padStart(2,'0')}`;
  };

  const currentWeekId = getSundayDateStr(new Date());
  const existingSigns = weeklyVitalSigns.find(s => s.weekId === currentWeekId);

  const [sleepVal, setSleepVal] = useState(existingSigns?.sleep || 7);
  const [energyVal, setEnergyVal] = useState(existingSigns?.energy || 7);
  const [strengthVal, setStrengthVal] = useState(existingSigns?.strength || 7);
  const [digestionVal, setDigestionVal] = useState(existingSigns?.digestion || 7);

  useEffect(() => {
    if (existingSigns) {
      setSleepVal(existingSigns.sleep);
      setEnergyVal(existingSigns.energy);
      setStrengthVal(existingSigns.strength);
      setDigestionVal(existingSigns.digestion);
    }
  }, [existingSigns]);

  const [contractInput, setContractInput] = useState(commitContract || '');
  useEffect(() => {
    setContractInput(commitContract || '');
  }, [commitContract]);

  // Cómputo de datos del periodo
  const getPeriodData = (daysCount) => {
    const dataList = [];
    const today = new Date();
    for (let i = daysCount - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
      const dayRecord = history[key];
      const progVal = (key === getTodayKey().replace('rtg_day_', '')) ? progress : (dayRecord?.progress || 0);
      dataList.push({
        dateStr: key,
        dayNum: d.getDate(),
        progress: progVal,
        closed: !!dayRecord?.closed || (key === getTodayKey().replace('rtg_day_', ''))
      });
    }
    return dataList;
  };

  // Cómputo del Heatmap (90 días)
  const getHeatmapDays = () => {
    const days = [];
    const today = new Date();
    const dayOfWeek = today.getDay();
    const totalDays = 13 * 7 + dayOfWeek; // 13 semanas completas + días de semana actual
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - totalDays);

    for (let i = 0; i <= totalDays; i++) {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + i);
      const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
      const dayRecord = history[key];
      const progVal = (key === getTodayKey().replace('rtg_day_', '')) ? progress : (dayRecord?.progress || 0);
      days.push({
        key,
        date: d,
        progress: progVal,
        closed: !!dayRecord?.closed || (key === getTodayKey().replace('rtg_day_', ''))
      });
    }
    return days;
  };

  // Cómputo de Día de Máximo Rendimiento
  const getBestDayOfWeek = () => {
    const sums = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
    const counts = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
    Object.keys(history).forEach(key => {
      const dayRecord = history[key];
      if (dayRecord && dayRecord.closed) {
        const dateObj = new Date(key + 'T12:00:00');
        const dayOfWeek = dateObj.getDay();
        sums[dayOfWeek] += dayRecord.progress || 0;
        counts[dayOfWeek]++;
      }
    });

    let bestDay = -1;
    let highestAvg = -1;
    for (let i = 0; i < 7; i++) {
      if (counts[i] > 0) {
        const avg = sums[i] / counts[i];
        if (avg > highestAvg) {
          highestAvg = avg;
          bestDay = i;
        }
      }
    }

    const dayNamesEs = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
    const dayNamesEn = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    if (bestDay === -1) return null;
    return {
      name: lang.startsWith('en') ? dayNamesEn[bestDay] : dayNamesEs[bestDay],
      avg: Math.round(highestAvg)
    };
  };

  // Cómputo de Correlaciones de Hábitos
  const getBestHabitCorrelation = () => {
    const activeCatalog = selectCurrentPhaseHabits(useRTGStore.getState());
    const habitSuccessCounts = {};
    let excellentDaysCount = 0;

    Object.keys(history).forEach(key => {
      const dayRecord = history[key];
      if (dayRecord && dayRecord.closed && dayRecord.progress >= 80) {
        excellentDaysCount++;
        const habitsKey = `rtg_day_${key}_habits`;
        try {
          const habitsStatus = JSON.parse(localStorage.getItem(habitsKey) || '{}');
          Object.keys(habitsStatus).forEach(habitId => {
            if (habitsStatus[habitId]) {
              habitSuccessCounts[habitId] = (habitSuccessCounts[habitId] || 0) + 1;
            }
          });
        } catch (e) {}
      }
    });

    if (excellentDaysCount === 0) return null;

    let bestHabitId = null;
    let highestMatches = -1;
    Object.keys(habitSuccessCounts).forEach(hId => {
      if (habitSuccessCounts[hId] > highestMatches) {
        highestMatches = habitSuccessCounts[hId];
        bestHabitId = hId;
      }
    });

    if (!bestHabitId) return null;

    const matchedHabit = activeCatalog.find(h => h.id === bestHabitId);
    if (!matchedHabit) return null;

    return {
      name: matchedHabit.name,
      icon: matchedHabit.icon,
      pct: Math.round((highestMatches / excellentDaysCount) * 100)
    };
  };

  // Cómputo del cumplimiento semanal
  const getWeekCompliance = (sundayStr) => {
    const sunday = new Date(sundayStr + 'T12:00:00');
    let totalProg = 0;
    let count = 0;
    for (let i = 0; i < 7; i++) {
      const d = new Date(sunday);
      d.setDate(sunday.getDate() + i);
      const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
      const dayRecord = history[key];
      if (dayRecord && dayRecord.closed) {
        totalProg += dayRecord.progress || 0;
        count++;
      }
    }
    return count > 0 ? Math.round(totalProg / count) : null;
  };

  const getVitalCorrelation = () => {
    const eliteWeeks = [];
    const weakWeeks = [];
    weeklyVitalSigns.forEach(s => {
      const compliance = getWeekCompliance(s.weekId);
      if (compliance !== null) {
        const avgVital = (s.sleep + s.energy + s.strength + s.digestion) / 4;
        if (compliance >= 80) eliteWeeks.push(avgVital);
        else if (compliance < 50) weakWeeks.push(avgVital);
      }
    });
    const avgElite = eliteWeeks.length > 0 ? (eliteWeeks.reduce((a,b)=>a+b,0)/eliteWeeks.length).toFixed(1) : null;
    const avgWeak = weakWeeks.length > 0 ? (weakWeeks.reduce((a,b)=>a+b,0)/weakWeeks.length).toFixed(1) : null;
    return { avgElite, avgWeak };
  };

  const bestDayData = getBestDayOfWeek();
  const bestHabitData = getBestHabitCorrelation();

  const getFinanceCoherence = () => {
    let closedDaysCount = 0;
    let financialLoggedDaysCount = 0;
    Object.keys(history).forEach(key => {
      const dayRecord = history[key];
      if (dayRecord && dayRecord.closed) {
        closedDaysCount++;
        if (dayRecord.progress >= 80) {
          financialLoggedDaysCount++;
        }
      }
    });
    if (closedDaysCount === 0) return 0;
    return Math.round((financialLoggedDaysCount / closedDaysCount) * 100);
  };

  const hasDeclineCycle = () => {
    const closedDays = Object.keys(history)
      .map(key => ({ dateStr: key, ...history[key] }))
      .filter(d => d.closed)
      .sort((a, b) => b.dateStr.localeCompare(a.dateStr));
    if (closedDays.length < 2) return false;
    return (closedDays[0].progress || 0) < 50 && (closedDays[1].progress || 0) < 50;
  };

  const vitalCorr = getVitalCorrelation();
  const periodData = getPeriodData(period);
  const heatmapWeeks = [];
  const allHeatmapDays = getHeatmapDays();
  for (let i = 0; i < allHeatmapDays.length; i += 7) {
    heatmapWeeks.push(allHeatmapDays.slice(i, i + 7));
  }

  return (
    <div id="calendario-container" className="animate-fadeUp" style={{ padding: '0 20px 20px', position: 'relative' }}>
      
      {/* Fuegos artificiales overlay */}
      {isPlayingFireworks && (
        <canvas
          ref={fireworkCanvasRef}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            zIndex: 999,
            pointerEvents: 'none',
            background: 'transparent'
          }}
        />
      )}

      {/* Overlay de ruptura de cadena con animación de shake */}
      {showRupture && (
        <div
          className="modal-overlay animate-fadeIn"
          style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(5, 5, 7, 0.96)',
            zIndex: 9999,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '24px',
            boxSizing: 'border-box',
            textAlign: 'center'
          }}
        >
          <div className="animate-shake" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'rgba(251, 113, 133, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px', border: '2px solid var(--red-alert)' }}>
              <ShieldAlert size={28} color="var(--red-alert)" />
            </div>
            <h3 style={{ color: 'var(--red-alert)', fontWeight: 900, fontSize: '1.25rem', letterSpacing: '0.04em', margin: '0 0 8px' }}>{txt.chain_broken}</h3>
            <p className="label" style={{ color: 'var(--white-dim)', marginBottom: '16px', fontSize: '0.6rem' }}>{txt.streak_reset}</p>
            
            <div style={{ background: 'var(--black-card)', border: '1px solid var(--black-border)', padding: '16px 20px', borderRadius: 'var(--radius-md)', maxWidth: '320px', marginBottom: '24px' }}>
              <p style={{ fontStyle: 'italic', fontSize: '0.8rem', color: 'var(--white-soft)', lineHeight: 1.5, margin: 0 }}>
                "{resQuote}"
              </p>
            </div>

            <button
              onClick={() => {
                setShowRupture(false);
                setResQuote(resurrectionQuotes[Math.floor(Math.random() * resurrectionQuotes.length)]);
              }}
              className="btn-gold"
              style={{
                padding: '10px 24px',
                fontSize: '0.78rem',
                fontWeight: 900
              }}
            >
              {txt.rebuild_empire_btn}
            </button>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '18px', gap: '4px' }}>
        <h3 
          className="display-lg" 
          onClick={() => setShowInfo(true)}
          style={{ color: 'var(--gold-light)', textAlign: 'center', margin: 0, cursor: 'pointer' }}
          title={lang.startsWith('en') ? 'Click for info' : 'Clic para info'}
        >
          {txt.report_title}
        </h3>
        <p className="label" style={{ color: 'var(--white-dim)', textAlign: 'center', margin: 0 }}>{monthName} {currentYear}</p>
      </div>

      {showInfo && (
        <div 
          onClick={(e) => e.target === e.currentTarget && setShowInfo(false)}
          style={{
            position: 'fixed', inset: 0, zIndex: 9999,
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
              <BarChart3 size={32} color="var(--gold-mid)" />
            </div>
            <h4 style={{ margin: 0, color: 'var(--gold-light)', fontSize: '1.05rem', fontWeight: 800 }}>
              {lang.startsWith('en') ? 'Domain Report' : 'Reporte de Dominio'}
            </h4>
            <p style={{ fontSize: '0.68rem', color: 'var(--white-dim)', fontStyle: 'italic', margin: 0 }}>
              {lang.startsWith('en') 
                ? 'Your monthly consistency, streak records, and weekly reviews.' 
                : 'Tu consistencia mensual, registros de rachas e inspecciones semanales.'}
            </p>
            <div style={{ textAlign: 'left', fontSize: '0.72rem', color: 'var(--white-soft)', lineHeight: 1.45, margin: '6px 0', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <p style={{ margin: 0 }}>⚡ <strong>{lang.startsWith('en') ? 'Monthly Log:' : 'Bitácora Mensual:'}</strong> {lang.startsWith('en') ? 'A visual grid of your performance. Days are color-coded: Elite Days (Gold, ≥80%), Consistent Days (Green, 50-79%), and Weak Days (Red, <50%).' : 'Una cuadrícula visual de tu rendimiento. Días codificados por color: Días Élite (Dorado, ≥80%), Consistente (Verde, 50-79%) y Débil (Rojo, <50%).'}</p>
              <p style={{ margin: 0 }}>⚡ <strong>{lang.startsWith('en') ? 'Day Detail:' : 'Detalle del Día:'}</strong> {lang.startsWith('en') ? 'Click any cell in the calendar to review notes or add reflective journals for that specific day.' : 'Haz clic en cualquier celda para revisar notas o agregar bitácoras reflexivas de ese día.'}</p>
              <p style={{ margin: 0 }}>⚡ <strong>{lang.startsWith('en') ? 'Sovereign Review:' : 'Inspección Semanal:'}</strong> {lang.startsWith('en') ? 'Perform your mandatory weekly review and commit to a new focus contract.' : 'Realiza tu revisión semanal obligatoria y firma tu próximo contrato de enfoque.'}</p>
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
              {lang.startsWith('en') ? 'UNDERSTOOD' : 'ENTENDIDO'}
            </button>
          </div>
        </div>
      )}

      {/* Subtab Selector */}
      <div id="calendar-subtab-bar" className="subtab-container" style={{ marginBottom: '20px' }}>
        {SUBTABS.map(tab => (
          <button
            key={tab.id}
            id={`calendar-subtab-${tab.id}`}
            className={`btn-tab ${subtab === tab.id ? 'active' : ''}`}
            onClick={() => setSubtab(tab.id)}
            style={{ flex: '0 0 auto', minWidth: '120px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center' }}>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* ── SUBTAB: CALENDARIO ── */}
      {subtab === 'calendario' && (
        <div id="calendar-view-calendario" className="animate-fadeIn">


          {/* ⚡ STREAK ENGINE INTEGRADO */}
          <div 
            className="card-gold card-glow animate-fadeUp" 
            style={{ 
              padding: '20px', 
              marginBottom: '20px', 
              position: 'relative', 
              overflow: 'hidden',
              background: theme === 'light' ? 'var(--black-card)' : 'linear-gradient(135deg, rgba(212,168,83,0.05) 0%, rgba(12,12,15,1) 100%)',
              border: theme === 'light' ? '1px solid rgba(212, 168, 83, 0.35)' : '1.5px solid rgba(212,168,83,0.22)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sparkles size={16} color="var(--gold-mid)" />
                <span className="label" style={{ color: 'var(--gold-mid)', letterSpacing: '0.12em', fontSize: '0.62rem' }}>{txt.streak_title}</span>
              </div>
              {currentStreak > 0 && (
                <span style={{ fontSize: '0.72rem', color: 'var(--gold-light)', background: 'rgba(212,168,83,0.1)', padding: '3px 8px', borderRadius: '20px', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Flame size={13} color="var(--gold-mid)" />
                  {txt.streak_count ? txt.streak_count.replace('{streak}', currentStreak) : `Racha de ${currentStreak} Días`}
                </span>
              )}
            </div>

            {/* Anillo SVG Carbon & Gold + Cadena Dorada Canvas */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              marginBottom: '18px',
              flexWrap: 'wrap'
            }}>
              {(() => {
                const ringR = 38;
                const ringC = 2 * Math.PI * ringR;
                const nextTarget = hitos.find(h => h.target > currentStreak)?.target || 90;
                const ringRatio = progress > 0 ? Math.min(1, Math.max(progress / 100, currentStreak / nextTarget)) : Math.min(1, currentStreak / nextTarget);
                const ringOff = ringC * (1 - ringRatio);
                return (
                  <div style={{
                    position: 'relative',
                    width: '92px',
                    height: '92px',
                    flexShrink: 0,
                    margin: '0 auto',
                    background: 'radial-gradient(circle, rgba(212,168,83,0.08) 0%, rgba(11,11,13,0.95) 75%)',
                    borderRadius: '50%',
                    border: '1px solid rgba(212,168,83,0.28)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 0 18px rgba(212,168,83,0.12)'
                  }}>
                    <svg width="92" height="92" viewBox="0 0 92 92">
                      <circle cx="46" cy="46" r={ringR} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="6" />
                      <circle
                        cx="46"
                        cy="46"
                        r={ringR}
                        fill="none"
                        stroke="#D4A853"
                        strokeWidth="6"
                        strokeDasharray={ringC}
                        strokeDashoffset={ringOff}
                        strokeLinecap="round"
                        transform="rotate(-90 46 46)"
                        style={{ transition: 'stroke-dashoffset 0.6s ease' }}
                      />
                    </svg>
                    <div style={{
                      position: 'absolute',
                      inset: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      pointerEvents: 'none',
                      textAlign: 'center'
                    }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '1.15rem', fontWeight: 900, color: 'var(--gold-light)', lineHeight: 1.05 }}>
                        {currentStreak}d
                      </span>
                      <span style={{ fontSize: '0.48rem', fontWeight: 800, color: progress >= 80 ? '#6EE7B7' : 'var(--gold-mid)', letterSpacing: '0.06em', marginTop: '2px' }}>
                        {progress}% {lang.startsWith('en') ? 'TODAY' : 'HOY'}
                      </span>
                    </div>
                  </div>
                );
              })()}

              <div style={{ 
                flex: '1 1 220px',
                minWidth: 0,
                background: theme === 'light' ? 'rgba(164, 120, 42, 0.05)' : 'rgba(0,0,0,0.3)', 
                borderRadius: '14px', 
                border: '1px solid var(--black-border)', 
                padding: '8px 0', 
                display: 'flex', 
                justifyContent: 'center', 
                alignItems: 'center', 
                overflowX: 'auto' 
              }}>
                <canvas ref={canvasRef} />
              </div>
            </div>

            {/* Insignias de Hitos de Racha */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '4px' }}>
              {hitos.map((h, i) => {
                const isUnlocked = currentStreak >= h.target;
                return (
                  <button
                    key={i}
                    onClick={() => isUnlocked && triggerFireworks(h.target)}
                    style={{
                      background: isUnlocked ? 'rgba(212,168,83,0.06)' : 'var(--black-card)',
                      border: isUnlocked ? '1px solid var(--gold-mid)' : '1px solid var(--black-border)',
                      borderRadius: 'var(--radius-md)',
                      padding: '8px 4px',
                      textAlign: 'center',
                      cursor: isUnlocked ? 'pointer' : 'default',
                      transition: 'all 0.3s',
                      opacity: isUnlocked ? 1 : 0.4,
                      position: 'relative'
                    }}
                  >
                    {isUnlocked && (
                      <div style={{ position: 'absolute', top: -3, right: -3, width: '12px', height: '12px', borderRadius: '50%', background: '#10B981', display: 'flex', alignItems: 'center', justifyItems: 'center', fontSize: '0.5rem', color: '#000', fontWeight: 900 }}>
                        <Check size={8} style={{ margin: 'auto' }} />
                      </div>
                    )}
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '4px' }}>{h.icon}</div>
                    <div style={{ fontSize: '0.52rem', fontWeight: 700, color: isUnlocked ? 'var(--gold-mid)' : 'var(--white-dim)', textTransform: 'uppercase' }}>{h.name}</div>
                    <div style={{ fontSize: '0.62rem', fontFamily: 'var(--font-mono)', color: 'var(--white-soft)', fontWeight: 700, marginTop: '2px' }}>{h.target}D</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tarjetas de KPIs */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '24px' }}>
            <div style={{ background: 'var(--black-card)', border: '1px solid var(--black-border)', borderRadius: '14px', padding: '12px', textAlign: 'center' }}>
              <span style={{ fontSize: '0.55rem', color: 'var(--white-dim)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>{txt.stat_max_streak || 'Racha Máxima'}</span>
              <span style={{ fontSize: '1.1rem', fontWeight: 900, fontFamily: 'var(--font-mono)', color: 'var(--gold-mid)' }}>{maxStreak}d</span>
            </div>
            <div style={{ background: 'var(--black-card)', border: '1px solid var(--black-border)', borderRadius: '14px', padding: '12px', textAlign: 'center' }}>
              <span style={{ fontSize: '0.55rem', color: 'var(--white-dim)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>{txt.stat_total_days || 'Días Totales'}</span>
              <span style={{ fontSize: '1.1rem', fontWeight: 900, fontFamily: 'var(--font-mono)', color: 'var(--white-soft)' }}>{totalDays}d</span>
            </div>
            <div style={{ background: 'var(--black-card)', border: '1px solid var(--black-border)', borderRadius: '14px', padding: '12px', textAlign: 'center' }}>
              <span style={{ fontSize: '0.55rem', color: 'var(--white-dim)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>{txt.stat_win_rate || 'Victoria'}</span>
              <span style={{ fontSize: '1.1rem', fontWeight: 900, fontFamily: 'var(--font-mono)', color: winRate >= 80 ? '#6EE7B7' : winRate >= 50 ? 'var(--gold-mid)' : '#FB7185' }}>{winRate}%</span>
            </div>
          </div>

          {/* Calendario Grid */}
          <div className="card-gold card-glow calendar-container-card" style={{ padding: '20px', borderRadius: 'var(--radius-lg)' }}>
            <div className="calendar-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px', textAlign: 'center' }}>
              {(lang.startsWith('en') ? ['M','T','W','T','F','S','S'] : ['L','M','X','J','V','S','D']).map((d, index) => (
                <div key={index} className="label" style={{ color: 'var(--gold-mid)', paddingBottom: '10px', fontSize: '0.65rem' }}>{d}</div>
              ))}
              {Array.from({ length: startOffset }, (_, idx) => (
                <div key={`empty-${idx}`} aria-hidden="true" />
              ))}
              {Array.from({ length: daysInMonth }, (_, i) => {
                const dayNum = i + 1;
                const data = getDayData(dayNum);
                const isFuture = data === null;
                const isCurrent = data?.current;
                const isSelected = selectedDay === dayNum;
                const p = data?.progress || 0;

                let bg = theme === 'light' ? 'var(--black-rich)' : '#0d0d10';
                let color = theme === 'light' ? 'var(--white-dim)' : '#8E95A5';
                let border = isSelected ? '1.5px solid var(--gold-light)' : '1px solid transparent';
                let shadow = isSelected ? '0 0 14px rgba(212,168,83,0.35)' : 'none';

                if (isCurrent) {
                  bg = 'linear-gradient(135deg, #F5E6C8, #D4A853)';
                  color = '#000';
                  shadow = isSelected ? '0 0 20px rgba(212,168,83,0.6)' : '0 0 14px rgba(212,168,83,0.3)';
                } else if (!isFuture && p >= 80) {
                  bg = theme === 'light' ? 'rgba(4,120,87,0.08)' : 'rgba(110,231,183,0.15)';
                  color = theme === 'light' ? '#047857' : '#6EE7B7';
                  border = isSelected 
                    ? (theme === 'light' ? '1.5px solid #047857' : '1.5px solid #6EE7B7') 
                    : (theme === 'light' ? '1px solid rgba(4,120,87,0.2)' : '1px solid rgba(110,231,183,0.3)');
                } else if (!isFuture && p >= 50) {
                  bg = 'rgba(212,168,83,0.1)'; 
                  color = 'var(--gold-mid)'; 
                  border = isSelected ? '1.5px solid var(--gold-mid)' : '1px solid rgba(212,168,83,0.2)';
                }

                return (
                  <div key={dayNum}
                    className={`cal-day ${isFuture ? 'future' : ''} ${isCurrent ? 'today' : !isFuture ? 'past' : ''} ${isSelected ? 'selected' : ''}`}
                    style={{ background: bg, border, boxShadow: shadow, opacity: 1, padding: '6px 2px', boxSizing: 'border-box', cursor: isFuture ? 'default' : 'pointer' }}
                    onClick={() => !isFuture && setSelectedDay(dayNum === selectedDay ? null : dayNum)}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 700, color: isFuture ? (theme === 'light' ? '#52525B' : '#A1A1AA') : color, lineHeight: 1 }}>{dayNum}</span>
                    {!isFuture && !isCurrent && <span style={{ fontSize: '0.5rem', color, marginTop: '2px', fontFamily: 'var(--font-mono)' }}>{p}%</span>}
                    {isCurrent && <span style={{ fontSize: '0.45rem', color: '#000', fontWeight: 900, marginTop: '1px' }}>HOY</span>}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Leyenda */}
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', marginTop: '14px', marginBottom: '6px' }}>
            {[
              { col: '#6EE7B7', label: txt.legend_elite || '≥80% Elite Day' },
              { col: 'var(--gold-mid)', label: txt.legend_solid || '50-79% Consistency' },
              { col: '#444', label: txt.legend_weak || '<50% Weak Zone' }
            ].map(l => (
              <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: l.col }} />
                <span style={{ fontSize: '0.65rem', color: 'var(--white-dim)' }}>{l.label}</span>
              </div>
            ))}
          </div>

          {/* Detalle del día */}
          {selectedDay && sel && (
            <div className="card-gold animate-scaleIn" style={{ marginTop: '16px', padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <h4 className="display-sm" style={{ color: 'var(--gold-light)' }}>
                  {sel.current ? (txt.day_detail_today || 'Hoy') : (txt.day_detail_title ? txt.day_detail_title.replace('{day}', selectedDay) : `Día ${selectedDay}`)}
                </h4>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  {sel.journal && editingDay !== selectedDay && (
                    <button onClick={handleEdit} style={{ background: 'none', border: 'none', color: 'var(--gold-mid)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                      <Edit2 size={16} />
                    </button>
                  )}
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '1.4rem', fontWeight: 700, color: sel.progress >= 80 ? '#6EE7B7' : sel.progress >= 50 ? 'var(--gold-mid)' : 'var(--red-alert)' }}>
                    {sel.progress}%
                  </span>
                </div>
              </div>

              {editingDay === selectedDay ? (
                <div>
                  {journalQuestions.map((q, i) => (
                    <div key={i} style={{ marginBottom: '12px' }}>
                      <label className="label" style={{ color: 'var(--gold-mid)', fontSize: '0.62rem', display: 'block', marginBottom: '8px' }}>{q}</label>
                      <textarea
                        value={editJournal[i]}
                        onChange={e => setEditJournal(prev => { const n=[...prev]; n[i]=e.target.value; return n; })}
                        placeholder={VOICE.ph_journal_general}
                        className="input-luxury"
                        rows={2}
                        style={{ resize: 'none', padding: '12px', width: '100%', marginBottom: '4px' }}
                      />
                    </div>
                  ))}
                  <div style={{ display: 'flex', gap: '10px', marginTop: '14px' }}>
                    <button className="btn-gold" style={{ flex: 1, padding: '10px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px', border: 'none', cursor: 'pointer' }} onClick={handleSaveEdit}>
                      <Check size={16} /> {txt.save_btn || 'Guardar'}
                    </button>
                    <button style={{ flex: 1, padding: '10px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.05)', color: 'var(--white-soft)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 'var(--radius-md)', cursor: 'pointer' }} onClick={handleCancelEdit}>
                      <X size={16} /> {txt.cancel_btn || 'Cancelar'}
                    </button>
                  </div>
                </div>
              ) : sel.journal ? (
                <div>
                  {journalQuestions.map((q, i) => sel.journal[i] && (
                    <div key={i} style={{ marginBottom: '12px' }}>
                      <p className="label" style={{ color: 'var(--gold-mid)', marginBottom: '4px', fontSize: '0.6rem' }}>{q}</p>
                      <p style={{ fontSize: '0.82rem', color: 'var(--white-soft)', lineHeight: 1.6 }}>{sel.journal[i]}</p>
                    </div>
                  ))}
                  {/* 🥗 RESUMEN DE NUTRICIÓN Y ALIMENTACIÓN REGISTRADA */}
                  {(() => {
                    try {
                      const dayNutrition = JSON.parse(localStorage.getItem('rtg_nutricion_' + selDateStr) || '[]');
                      if (!dayNutrition || dayNutrition.length === 0) return null;
                      const totalCal = dayNutrition.reduce((s, m) => s + Number(m.cal || 0), 0);
                      const totalProt = dayNutrition.reduce((s, m) => s + Number(m.prot || 0), 0);
                      return (
                        <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px solid var(--black-border)' }}>
                          <p className="label" style={{ color: 'var(--gold-mid)', marginBottom: '8px', fontSize: '0.62rem', fontWeight: 900, letterSpacing: '0.08em' }}>
                            🥗 {lang.startsWith('en') ? 'DAILY NUTRITION & FUEL RECORD' : 'REGISTRO DE NUTRICIÓN Y ALIMENTACIÓN'}
                          </p>
                          <div style={{ display: 'flex', gap: '12px', marginBottom: '10px' }}>
                            <div style={{ flex: 1, background: 'rgba(212,168,83,0.06)', border: '1px solid rgba(212,168,83,0.15)', borderRadius: '8px', padding: '8px', textAlign: 'center' }}>
                              <span style={{ fontSize: '0.55rem', color: 'var(--white-dim)', display: 'block' }}>🔥 {lang.startsWith('en') ? 'CALORIES' : 'CALORÍAS'}</span>
                              <span style={{ fontSize: '0.9rem', fontWeight: 900, color: 'var(--gold-light)' }}>{totalCal} kcal</span>
                            </div>
                            <div style={{ flex: 1, background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.15)', borderRadius: '8px', padding: '8px', textAlign: 'center' }}>
                              <span style={{ fontSize: '0.55rem', color: 'var(--white-dim)', display: 'block' }}>🥩 {lang.startsWith('en') ? 'PROTEIN' : 'PROTEÍNA'}</span>
                              <span style={{ fontSize: '0.9rem', fontWeight: 900, color: '#10B981' }}>{totalProt} g</span>
                            </div>
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            {dayNutrition.map((item, idx) => (
                              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--white-soft)', padding: '4px 8px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px' }}>
                                <span>{item.cat ? `${item.cat}: ` : ''}{item.name}</span>
                                <span style={{ color: 'var(--gold-mid)', fontWeight: 700 }}>{item.cal} kcal • {item.prot}g prot</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    } catch (e) { return null; }
                  })()}
                </div>
              ) : (
                <p style={{ color: 'var(--white-dim)', fontSize: '0.82rem' }}>
                  {sel.current ? (txt.empty_journal_prompt || 'Cierra el día con el botón ✦ para registrar tu journal.') : VOICE.empty_calendar_journal}
                </p>
              )}
            </div>
          )}

          {/* ─── CÁMARA DE TROFEOS GENERAL ─── */}
          <TrophyWidget lang={lang} />
        </div>
      )}

      {/* ── SUBTAB: INTELIGENCIA DE DATOS ── */}
      {subtab === 'inteligencia' && (
        <div id="calendar-view-inteligencia" className="animate-fadeIn">

          {/* ⚠️ ALERTA DE CICLO DE DECLIVE ESTOICO */}
          {hasDeclineCycle() && (
            <div 
              className="card-gold animate-shake" 
              style={{ 
                padding: '16px 20px', 
                marginBottom: '20px', 
                border: '1.5px solid var(--red-alert)', 
                background: 'rgba(239, 68, 68, 0.04)',
                borderRadius: 'var(--radius-lg)',
                boxShadow: '0 0 15px rgba(239, 68, 68, 0.1)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                <span style={{ fontSize: '1.2rem' }}>⚠️</span>
                <span className="label" style={{ color: 'var(--red-alert)', fontSize: '0.65rem', fontWeight: 900, letterSpacing: '0.12em' }}>
                  {lang.startsWith('en') ? 'RESILIENCE CHALLENGE: DECLINE DETECTED' : 'DESAFÍO DE RESILIENCIA: DECLIVE DETECTADO'}
                </span>
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--white-soft)', lineHeight: 1.5, margin: '0 0 10px 0' }}>
                {lang.startsWith('en')
                  ? 'You have recorded 2 consecutive days of low discipline (progress < 50%). Your mental fortress is wavering. Break the inertia right now.'
                  : 'Has registrado 2 días consecutivos de baja disciplina (progreso < 50%). Tu fortaleza mental está flaqueando. Rompe la inercia ahora mismo.'}
              </p>
              <div style={{ background: 'var(--black-card)', border: '1px solid var(--black-border)', padding: '10px 14px', borderRadius: 'var(--radius-md)' }}>
                <p style={{ fontStyle: 'italic', fontSize: '0.72rem', color: 'var(--white-soft)', margin: 0, lineHeight: 1.4 }}>
                  {lang.startsWith('en')
                    ? '"The impediment to action advances action. What stands in the way becomes the way." — Marcus Aurelius'
                    : '"El impedimento a la acción avanza la acción. Lo que se interpone en el camino se convierte en el camino." — Marco Aurelio'}
                </p>
              </div>
            </div>
          )}
          
          {/* Nota: El Contrato de Compromiso Semanal vive unificado en la subpestaña Revisiones */}
          {commitContract && (
            <div className="card-gold" style={{ padding: '12px 16px', marginBottom: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '0.72rem', color: 'var(--white-soft)', fontStyle: 'italic' }}>
                📜 "{commitContract}"
              </span>
              <button
                type="button"
                onClick={() => setSubtab('revisiones')}
                style={{ background: 'none', border: 'none', color: 'var(--gold-mid)', fontSize: '0.62rem', fontWeight: 800, cursor: 'pointer', whiteSpace: 'nowrap' }}
              >
                {lang.startsWith('en') ? 'Reviews →' : 'Revisiones →'}
              </button>
            </div>
          )}

          {/* 📊 MATRIZ NEURONAL RETROSPECTIVA */}
          <div className="card" style={{ padding: '20px', marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Brain size={16} color="var(--gold-mid)" />
                <span className="label" style={{ color: 'var(--gold-mid)', fontSize: '0.62rem', letterSpacing: '0.12em' }}>
                  {lang.startsWith('en') ? 'RETROSPECTIVE NEURAL MATRIX' : 'MATRIZ NEURONAL RETROSPECTIVA'}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '4px' }}>
                {[7, 30, 90].map(d => (
                  <button 
                    key={d} 
                    onClick={() => setPeriod(d)} 
                    className={`btn-tab ${period === d ? 'active' : ''}`}
                    style={{ 
                      padding: '4px 10px', 
                      fontSize: '0.6rem', 
                      cursor: 'pointer',
                      ...(period !== d ? { background: 'transparent', border: '1px solid var(--black-border)' } : {})
                    }}
                  >
                    {d}D
                  </button>
                ))}
              </div>
            </div>

            {/* SVG Chart */}
            <div style={{ display: 'flex', justifyContent: 'center', padding: '10px 0', background: theme === 'light' ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.15)', borderRadius: 'var(--radius-md)', border: theme === 'light' ? '1px solid rgba(212,168,83,0.3)' : '1px solid var(--black-border)' }}>
              <svg width="400" height="120" viewBox="0 0 400 120">
                {/* Horizontal grid lines */}
                {[0, 50, 80, 100].map(val => {
                  const y = 100 - (val / 100) * 80;
                  return (
                    <g key={val}>
                      <line x1="30" y1={y} x2="390" y2={y} stroke={theme === 'light' ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.04)'} strokeDasharray="3,3" />
                      <text x="5" y={y + 3} fill="var(--white-dim)" fontSize="7" fontFamily="var(--font-mono)" textAnchor="start">{val}%</text>
                    </g>
                  );
                })}
                {/* Draw bars */}
                {periodData.map((item, idx) => {
                  const barWidth = period === 7 ? 35 : period === 30 ? 8 : 2.4;
                  const barGap = period === 7 ? 12 : period === 30 ? 3.5 : 1.3;
                  const x = 30 + idx * (barWidth + barGap);
                  const h = (item.progress / 100) * 80;
                  const y = 100 - h;
                  let color = theme === 'light' ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.05)';
                  if (item.closed) {
                    color = item.progress >= 80 ? '#6EE7B7' : item.progress >= 50 ? 'var(--gold-mid)' : '#FB7185';
                  }
                  return (
                    <rect 
                      key={idx}
                      x={x} 
                      y={y} 
                      width={barWidth} 
                      height={Math.max(h, 2)} 
                      fill={color} 
                      rx={period === 7 ? 4 : period === 30 ? 2 : 0.5}
                      style={{ transition: 'all 0.3s' }}
                    />
                  );
                })}
              </svg>
            </div>
          </div>

          {/* 📅 MAPA DE CALOR DORADO (90 DÍAS) */}
          <div className="card" style={{ padding: '20px', marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <Sparkles size={15} color="var(--gold-mid)" />
              <span className="label" style={{ color: 'var(--gold-mid)', fontSize: '0.62rem', letterSpacing: '0.12em' }}>
                {lang.startsWith('en') ? 'GOLD COGNITIVE HEATMAP (90D)' : 'MAPA DE CALOR COGNITIVO DORADO (90D)'}
              </span>
            </div>

            {/* Heatmap Grid */}
            <div style={{ 
              display: 'flex', 
              justifyContent: 'center',
              padding: '14px', 
              background: theme === 'light' ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.2)', 
              border: theme === 'light' ? '1px solid rgba(212,168,83,0.3)' : '1px solid var(--black-border)', 
              borderRadius: '14px',
              overflowX: 'auto'
            }}>
              <svg width="240" height="90" viewBox="0 0 240 90">
                {heatmapWeeks.map((week, wIdx) => {
                  const x = wIdx * 15 + 10;
                  return (
                    <g key={wIdx}>
                      {week.map((day, dIdx) => {
                        const y = dIdx * 11 + 6;
                        let color = theme === 'light' ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.03)';
                        if (day.closed) {
                          if (day.progress >= 80) color = 'var(--gold-mid)';
                          else if (day.progress >= 50) color = 'rgba(212,168,83,0.5)';
                          else color = 'rgba(212,168,83,0.18)';
                        }
                        return (
                          <rect
                            key={dIdx}
                            x={x}
                            y={y}
                            width="9.5"
                            height="9.5"
                            rx="2"
                            fill={color}
                            style={{ transition: 'all 0.3s' }}
                          >
                            <title>{`${day.key}: ${day.progress}%`}</title>
                          </rect>
                        );
                      })}
                    </g>
                  );
                })}
              </svg>
            </div>
            
            {/* Legend Heatmap */}
            <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
              {[
                { col: 'rgba(255,255,255,0.03)', label: '0%' },
                { col: 'rgba(212,168,83,0.18)', label: '<50%' },
                { col: 'rgba(212,168,83,0.5)', label: '50-79%' },
                { col: 'var(--gold-mid)', label: '≥80%' },
              ].map(l => (
                <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '1px', background: l.col }} />
                  <span style={{ fontSize: '0.55rem', color: 'var(--white-dim)' }}>{l.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 🧠 MOTOR DE CORRELACIONES COGNITIVAS */}
          <div className="card-gold" style={{ padding: '20px', marginBottom: '24px', background: 'radial-gradient(circle at top right, rgba(212,168,83,0.04), var(--black-card))', border: '1px solid rgba(212,168,83,0.2)', borderRadius: 'var(--radius-lg)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
              <Brain size={15} color="var(--gold-mid)" />
              <span className="label" style={{ color: 'var(--gold-mid)', fontSize: '0.62rem', letterSpacing: '0.12em' }}>
                {lang.startsWith('en') ? 'COGNITIVE CORRELATION INSIGHTS' : 'MOTOR DE CORRELACIONES COGNITIVAS'}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {/* Insight 1: Mejor día */}
              {bestDayData ? (
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '0.78rem', lineHeight: 1.4 }}>
                  <span style={{ fontSize: '1.1rem' }}>📅</span>
                  <p style={{ margin: 0, color: 'var(--white-soft)' }}>
                    {lang.startsWith('en') 
                      ? `Your peak performance day is ` 
                      : `Tu día de máximo rendimiento histórico es el `}
                    <strong style={{ color: 'var(--gold-mid)' }}>{bestDayData.name}</strong>
                    {lang.startsWith('en') ? ` with a discipline average of ` : ` con un promedio de disciplina de `}
                    <strong style={{ color: 'var(--gold-light)' }}>{bestDayData.avg}%</strong>.
                  </p>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.72rem', color: 'var(--white-dim)' }}>
                  <span>📅</span>
                  <span>{lang.startsWith('en') ? 'Awaiting historical data to calculate weekday peaks...' : 'Esperando datos históricos para calcular picos semanales...'}</span>
                </div>
              )}

              {/* Insight 2: Hábito Clave */}
              {bestHabitData ? (
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '0.78rem', lineHeight: 1.4 }}>
                  <span style={{ fontSize: '1.1rem' }}>🔑</span>
                  <p style={{ margin: 0, color: 'var(--white-soft)' }}>
                    {lang.startsWith('en') ? 'The completion of ' : 'La finalización de la disciplina '}
                    <strong style={{ color: 'var(--gold-mid)' }}>{bestHabitData.icon} {bestHabitData.name}</strong>
                    {lang.startsWith('en') ? ' has a ' : ' tiene una coincidencia del '}
                    <strong style={{ color: 'var(--gold-light)' }}>{bestHabitData.pct}%</strong>
                    {lang.startsWith('en') ? ' correlation with your Elite Days (≥80%).' : ' con tus Días de Élite (≥80%).'}
                  </p>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.72rem', color: 'var(--white-dim)' }}>
                  <span>🔑</span>
                  <span>{lang.startsWith('en') ? 'Scan habits to find key catalysts of your discipline...' : 'Escaneando hábitos para hallar catalizadores de tu disciplina...'}</span>
                </div>
              )}

              {/* Insight 3: Coherencia Financiera */}
              {totalDays > 0 ? (
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '0.78rem', lineHeight: 1.4 }}>
                  <span style={{ fontSize: '1.1rem' }}>🏛️</span>
                  <p style={{ margin: 0, color: 'var(--white-soft)' }}>
                    {lang.startsWith('en') ? 'Financial consistency matches habit discipline at ' : 'Tu coherencia de disciplina financiera y mental coincide al '}
                    <strong style={{ color: 'var(--gold-mid)' }}>{getFinanceCoherence()}%</strong>.
                    {lang.startsWith('en') ? ' Fulfilling habits reinforces focus.' : ' Tus hábitos e imperio financiero se potencian mutuamente.'}
                  </p>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.72rem', color: 'var(--white-dim)' }}>
                  <span>🏛️</span>
                  <span>{lang.startsWith('en') ? 'Accumulate closes to align with financial goals...' : 'Sigue cerrando jornadas para evaluar tu foco financiero...'}</span>
                </div>
              )}
            </div>
          </div>

          {/* 🛌🏼 VITAL SIGNS SEMANAL */}
          <div className="card" style={{ padding: '20px', marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <span style={{ fontSize: '1.2rem' }}>🛌🏼</span>
              <span className="label" style={{ color: 'var(--gold-mid)', fontSize: '0.62rem', letterSpacing: '0.12em' }}>
                {lang.startsWith('en') ? 'WEEKLY VITAL SIGNS (SUNDAY)' : 'REGISTRO SEMANAL DE SIGNOS VITALES'}
              </span>
            </div>

            {(() => {
              const hasVitalThisWeek = weeklyVitalSigns.find(v => v.weekId === currentWeekId);
              const currentSleep = hasVitalThisWeek ? hasVitalThisWeek.sleep : sleepVal;
              const currentEnergy = hasVitalThisWeek ? hasVitalThisWeek.energy : energyVal;
              const currentStrength = hasVitalThisWeek ? hasVitalThisWeek.strength : strengthVal;
              const currentDigestion = hasVitalThisWeek ? hasVitalThisWeek.digestion : digestionVal;

              return (
                <>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
                    {[
                      { id: 'sleep', name: lang.startsWith('en') ? 'Sleep Quality' : 'Calidad de Sueño', val: currentSleep, set: setSleepVal, emoji: '🛌🏼' },
                      { id: 'energy', name: lang.startsWith('en') ? 'Energy Level' : 'Nivel de Energía', val: currentEnergy, set: setEnergyVal, emoji: '⚡' },
                      { id: 'strength', name: lang.startsWith('en') ? 'Physical Strength' : 'Fuerza / Rendimiento', val: currentStrength, set: setStrengthVal, emoji: '💪🏼' },
                      { id: 'digestion', name: lang.startsWith('en') ? 'Digestion & Nutrition' : 'Digestión / Alimentación', val: currentDigestion, set: setDigestionVal, emoji: '🥩' },
                    ].map(s => (
                      <div key={s.id}>
                        <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '6px' }}>
                          <span style={{ color: 'var(--white-soft)', fontWeight: 600 }}>{s.emoji} {s.name}</span>
                          <span style={{ color: 'var(--gold-mid)', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>{s.val}/10</span>
                        </div>
                        <input
                          type="range" min="1" max="10"
                          value={s.val}
                          disabled={!!hasVitalThisWeek}
                          onChange={e => {
                            if (s.id === 'sleep') setSleepVal(parseInt(e.target.value));
                            if (s.id === 'energy') setEnergyVal(parseInt(e.target.value));
                            if (s.id === 'strength') setStrengthVal(parseInt(e.target.value));
                            if (s.id === 'digestion') setDigestionVal(parseInt(e.target.value));
                          }}
                          style={{
                            width: '100%',
                            accentColor: 'var(--gold-mid)',
                            background: 'var(--black-void)',
                            height: '6px',
                            borderRadius: '4px',
                            outline: 'none',
                            cursor: hasVitalThisWeek ? 'default' : 'pointer',
                            opacity: hasVitalThisWeek ? 0.6 : 1
                          }}
                        />
                      </div>
                    ))}
                  </div>

                  {hasVitalThisWeek ? (
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px', padding: '12px', fontSize: '0.72rem', color: 'var(--gold-mid)', fontWeight: 700, textAlign: 'center', border: '1px solid rgba(212,168,83,0.2)', borderRadius: 'var(--radius-md)', background: 'rgba(212,168,83,0.02)' }}>
                      🔒 {lang.startsWith('en') ? 'VITAL SIGNS RECORD SEALED FOR THIS WEEK' : 'REGISTRO DE SIGNOS VITALES SELLADO PARA ESTA SEMANA'}
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        addWeeklyVitalSigns({ weekId: currentWeekId, sleep: sleepVal, energy: energyVal, strength: strengthVal, digestion: digestionVal, date: new Date().toISOString() });
                        alert(lang.startsWith('en') ? 'Vital Signs saved for this week.' : 'Signos vitales registrados para esta semana.');
                      }}
                      className="btn-gold"
                      style={{ width: '100%', padding: '12px', fontSize: '0.78rem', fontWeight: 900, border: 'none', cursor: 'pointer' }}
                    >
                      {lang.startsWith('en') ? 'SAVE WEEKLY RECORD' : 'GUARDAR REGISTRO SEMANAL'}
                    </button>
                  )}
                </>
              );
            })()}

            {/* Correlación de Vital Signs */}
            {(vitalCorr.avgElite || vitalCorr.avgWeak) && (
              <div style={{ 
                marginTop: '16px', 
                padding: '10px 12px', 
                borderRadius: '8px', 
                border: '1.5px solid rgba(255,255,255,0.06)',
                background: 'rgba(255,255,255,0.02)',
                fontSize: '0.72rem',
                color: 'var(--white-dim)',
                lineHeight: 1.4
              }}>
                <span style={{ color: 'var(--gold-mid)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                  {lang.startsWith('en') ? 'VITALITY ANALYSIS' : 'ANÁLISIS DE VITALIDAD'}
                </span>
                {vitalCorr.avgElite && (
                  <p style={{ margin: '2px 0' }}>
                    {lang.startsWith('en') ? 'Elite Weeks (≥80% habits): ' : 'Semanas de Élite (≥80% hábitos): '}
                    <strong style={{ color: '#6EE7B7' }}>{vitalCorr.avgElite}/10</strong> promedio.
                  </p>
                )}
                {vitalCorr.avgWeak && (
                  <p style={{ margin: '2px 0' }}>
                    {lang.startsWith('en') ? 'Weak Weeks (<50% habits): ' : 'Semanas de Complacencia (<50% hábitos): '}
                    <strong style={{ color: '#FB7185' }}>{vitalCorr.avgWeak}/10</strong> promedio.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── SUBTAB: REVISIONES SEMANALES ── */}
      {subtab === 'revisiones' && (
        <div id="calendar-view-revisiones" className="animate-fadeIn" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {/* 1. Commit Contract (Compromiso Semanal) */}
          <div className="card-gold" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldAlert size={18} color="var(--gold-mid)" />
              <span style={{ fontSize: '0.62rem', fontWeight: 900, color: 'var(--gold-mid)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                {lang.startsWith('en') ? 'Weekly Commit Contract' : 'Contrato de Compromiso Semanal'}
              </span>
            </div>
            
            {commitContract ? (
              <div style={{ padding: '10px', background: 'rgba(212,168,83,0.02)', border: '1px solid rgba(212,168,83,0.2)', borderRadius: 'var(--radius-md)' }}>
                <p style={{ fontSize: '0.82rem', fontStyle: 'italic', margin: 0, color: 'var(--white-soft)', lineHeight: 1.4 }}>
                  "{commitContract}"
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '8px', fontSize: '0.58rem', color: 'var(--gold-mid)' }}>
                  <Lock size={10} />
                  <span>{lang.startsWith('en') ? 'Locked until Sunday. Settle weekly review to unlock.' : 'Bloqueado hasta el domingo. Completa la revisión semanal para liberar.'}</span>
                </div>
              </div>
            ) : (
              <div>
                <p style={{ fontSize: '0.72rem', color: 'var(--white-dim)', margin: '0 0 10px 0' }}>
                  {lang.startsWith('en') 
                    ? 'Declare your non-negotiable contract for this week. This is locked until Sunday.' 
                    : 'Declara tu compromiso no negociable para esta semana. Quedará sellado hasta el domingo.'}
                </p>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    value={contractInput}
                    onChange={e => setContractInput(e.target.value)}
                    placeholder={lang.startsWith('en') ? "This week I commit to..." : "Esta semana me comprometo de honor a..."}
                    className="input-luxury"
                    style={{ fontSize: '0.75rem', height: '34px', padding: '0 12px' }}
                  />
                  <button
                    onClick={() => {
                      if (!contractInput.trim()) return;
                      setCommitContract(contractInput.trim());
                      setLastContractWeek(getISOWeek(new Date()));
                      setContractInput('');
                    }}
                    className="btn-gold"
                    style={{ height: '34px', padding: '0 16px', fontSize: '0.7rem', fontWeight: 800, border: 'none', borderRadius: 'var(--radius-md)' }}
                  >
                    {lang.startsWith('en') ? 'SEAL' : 'SELLAR'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 2. Ritual de Cierre / Revisión Semanal (3 Pasos) */}
          {(() => {
            const weeklyScore = calcWeekly555Score();
            const scoreColor = weeklyScore >= 80 ? '#10B981' : weeklyScore >= 50 ? 'var(--gold-mid)' : '#FB7185';
            const scoreLabel = weeklyScore >= 80 
              ? (lang.startsWith('en') ? '🔥 ELITE SOVEREIGNTY' : '🔥 SOBERANÍA TOTAL (ÉLITE)')
              : weeklyScore >= 50 
              ? (lang.startsWith('en') ? '⚡ RISING MOMENTUM' : '⚡ RITMO EN ASCENSO')
              : (lang.startsWith('en') ? '⚠️ CALIBRATION NEEDED' : '⚠️ CALIBRACIÓN URGENTE');

            return (
              <div className="card" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px', border: '1px solid rgba(212,168,83,0.3)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.62rem', fontWeight: 900, color: 'var(--gold-light)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                    {lang.startsWith('en') ? 'Weekly Closing Ritual (3 Steps)' : 'Ritual de Cierre Semanal (3 Pasos)'}
                  </span>
                  <span style={{ fontSize: '0.5rem', fontWeight: 700, color: 'var(--white-dim)', background: 'rgba(255,255,255,0.04)', padding: '2px 8px', borderRadius: '99px' }}>
                    {new Date().getDay() === 0 ? '✨ DOMINGO DE BALANCE' : '7 DÍAS'}
                  </span>
                </div>

                {/* PASO 1: SCORE DE LA SEMANA */}
                <div style={{ background: 'rgba(255,255,255,0.015)', border: '1px solid var(--black-border)', borderRadius: 'var(--radius-md)', padding: '14px', textAlign: 'center' }}>
                  <p style={{ fontSize: '0.52rem', fontWeight: 900, letterSpacing: '0.12em', color: 'var(--white-dim)', textTransform: 'uppercase', margin: '0 0 6px 0' }}>
                    {lang.startsWith('en') ? 'STEP 1: 5-5-5 MATRIX 7-DAY SCORE' : 'PASO 1: SCORE SEMANAL MATRIZ 5-5-5'}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '8px' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '2.2rem', fontWeight: 900, color: scoreColor }}>
                      {weeklyScore}%
                    </span>
                    <span style={{ fontSize: '0.55rem', fontWeight: 900, color: scoreColor, background: `${scoreColor}15`, border: `1px solid ${scoreColor}40`, padding: '3px 8px', borderRadius: '4px', letterSpacing: '0.05em' }}>
                      {scoreLabel}
                    </span>
                  </div>
                  <div style={{ width: '100%', height: '5px', background: 'rgba(255,255,255,0.06)', borderRadius: '99px', overflow: 'hidden', marginBottom: '6px' }}>
                    <div style={{ width: `${weeklyScore}%`, height: '100%', background: scoreColor, transition: 'width 0.5s ease' }} />
                  </div>
                  <p style={{ fontSize: '0.62rem', color: 'var(--white-dim)', margin: 0 }}>
                    {lang.startsWith('en') 
                      ? 'Consolidated average consistency across Health, Wealth & Mind.' 
                      : 'Promedio consolidado de consistencia en Salud, Riqueza y Mente.'}
                  </p>
                </div>

                {/* PASO 2: TRIUNFO PRINCIPAL */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.55rem', fontWeight: 900, color: 'var(--gold-mid)', letterSpacing: '0.08em', marginBottom: '6px', textTransform: 'uppercase' }}>
                    {lang.startsWith('en') ? 'STEP 2: MAJOR TRIUMPH OF THE WEEK (1 LINE)' : 'PASO 2: TRIUNFO PRINCIPAL DE LA SEMANA (1 LÍNEA)'}
                  </label>
                  <input
                    type="text"
                    value={mainTriumph}
                    onChange={e => setMainTriumph(e.target.value)}
                    placeholder={lang.startsWith('en') ? "Celebrate your single biggest advance or tactical win..." : "Celebra tu mayor avance táctico, conquista o victoria de honor..."}
                    className="input-luxury"
                    style={{ fontSize: '0.75rem', height: '34px', padding: '0 12px' }}
                  />
                </div>

                {/* PASO 3: AJUSTE / FOCO PRÓXIMA SEMANA */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.55rem', fontWeight: 900, color: 'var(--gold-mid)', letterSpacing: '0.08em', marginBottom: '6px', textTransform: 'uppercase' }}>
                    {lang.startsWith('en') ? 'STEP 3: NEXT WEEK PRIMARY FOCUS (1 LINE)' : 'PASO 3: FOCO PRINCIPAL PRÓXIMA SEMANA (1 LÍNEA)'}
                  </label>
                  <input
                    type="text"
                    value={nextFocus}
                    onChange={e => setNextFocus(e.target.value)}
                    placeholder={lang.startsWith('en') ? "What single non-negotiable needle-mover will dominate?..." : "¿Qué palanca no negociable moverá más la aguja la siguiente semana?..."}
                    className="input-luxury"
                    style={{ fontSize: '0.75rem', height: '34px', padding: '0 12px' }}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (!mainTriumph.trim() || !nextFocus.trim()) return;
                    useRTGStore.getState().saveWeeklyReview({
                      score555: weeklyScore,
                      triumph: mainTriumph.trim(),
                      nextWeekFocus: nextFocus.trim(),
                      victories: [mainTriumph.trim()],
                      action: nextFocus.trim(),
                      lesson: ''
                    });
                    setCommitContract('');
                    setMainTriumph('');
                    setNextFocus('');
                    alert(lang.startsWith('en') ? "Weekly closing ritual sealed! Commitment contract cleared." : "¡Ritual de cierre sellado! Contrato de compromiso liberado con honor.");
                  }}
                  disabled={!mainTriumph.trim() || !nextFocus.trim()}
                  className="btn-gold"
                  style={{
                    width: '100%',
                    padding: '12px',
                    fontSize: '0.75rem',
                    fontWeight: 900,
                    letterSpacing: '0.08em',
                    opacity: (mainTriumph.trim() && nextFocus.trim()) ? 1 : 0.4,
                    cursor: (mainTriumph.trim() && nextFocus.trim()) ? 'pointer' : 'not-allowed',
                    boxShadow: '0 4px 15px rgba(212,168,83,0.2)',
                    border: 'none',
                    borderRadius: 'var(--radius-md)'
                  }}
                >
                  {lang.startsWith('en') ? 'SEAL CLOSING RITUAL & UNLOCK CONTRACT' : 'SELLAR RITUAL DE CIERRE & LIBERAR CONTRATO'}
                </button>
              </div>
            );
          })()}

          {/* 3. Past Weekly Reviews */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <span style={{ fontSize: '0.62rem', fontWeight: 900, color: 'var(--white-dim)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              {lang.startsWith('en') ? 'Past Weekly Reviews' : 'Historial de Revisiones Semanales'}
            </span>
            
            {weeklyReviews.length === 0 ? (
              <div className="card" style={{ padding: '20px', textAlign: 'center', color: 'var(--white-dim)' }}>
                <p style={{ fontSize: '0.75rem', margin: 0 }}>
                  {lang.startsWith('en') ? 'No weekly reviews logged yet.' : 'Aún no tienes revisiones semanales registradas.'}
                </p>
              </div>
            ) : (
              weeklyReviews.map((rev) => (
                <div key={rev.id} className="card-gold" style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.52rem', color: 'var(--gold-mid)', fontWeight: 900 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>✨ {lang.startsWith('en') ? 'WEEKLY BALANCE' : 'BALANCE SEMANAL'}</span>
                      {typeof rev.score555 === 'number' && (
                        <span style={{ background: 'rgba(212,168,83,0.15)', border: '1px solid rgba(212,168,83,0.3)', color: 'var(--gold-light)', padding: '1px 6px', borderRadius: '4px', fontFamily: 'var(--font-mono)' }}>
                          5-5-5: {rev.score555}%
                        </span>
                      )}
                    </div>
                    <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--white-dim)' }}>{formatDateDDMMYYYY(rev.createdAt)}</span>
                  </div>
                  
                  <div>
                    <span style={{ fontSize: '0.52rem', color: 'var(--white-dim)', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
                      {lang.startsWith('en') ? 'Major Triumph' : 'Triunfo Principal'}
                    </span>
                    <p style={{ margin: 0, fontSize: '0.76rem', color: 'var(--white-soft)', fontWeight: 600, lineHeight: 1.3 }}>
                      🏆 {rev.triumph || rev.victories?.[0] || 'Conquista semanal'}
                    </p>
                  </div>

                  <div style={{ borderTop: '1px dashed var(--black-border)', paddingTop: '6px' }}>
                    <span style={{ fontSize: '0.52rem', color: 'var(--gold-mid)', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
                      {lang.startsWith('en') ? 'Next Week Focus' : 'Foco Próxima Semana'}
                    </span>
                    <p style={{ fontSize: '0.74rem', color: '#34D399', margin: 0, fontWeight: 700, lineHeight: 1.3 }}>
                      🎯 {rev.nextWeekFocus || rev.action || 'Foco táctico'}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>

        </div>
      )}
    </div>
  );
}
