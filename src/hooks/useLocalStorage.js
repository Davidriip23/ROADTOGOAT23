// Hook de persistencia con localStorage y soporte multi-perfil (Google Drive UIDs)
import { useState, useEffect } from 'react';

// ponytail: canonical getScopedKey — single source of truth for profile scoping.
// Merged global keys from old useLocalStorage + useRTGStorage lists.
const GLOBAL_KEYS = [
  'rtg_google_user',
  'rtg_active_user_uid',
  'rtg_google_users_list',
  'rtg_google_client_id',
  'rtg_pref_haptic',
  'rtg_pref_sound',
  'rtg_pref_theme',
  'rtg_theme',
  'rtg_lang',
  'rtg_phase',
  'rtg_interval',
  'rtg_schema_version'
];

export function getScopedKey(key) {
  if (GLOBAL_KEYS.includes(key)) return key;
  const activeUid = window.localStorage.getItem('rtg_active_user_uid');
  if (activeUid && activeUid !== 'local') {
    if (key.startsWith('rtg_profile_')) return key;
    return `rtg_profile_${activeUid}_${key}`;
  }
  return key;
}

export function useLocalStorage(key, initialValue) {
  const scopedKey = getScopedKey(key);
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(scopedKey);
      if (item !== null && item !== "undefined" && item !== "null") {
        const parsed = JSON.parse(item);
        if (Array.isArray(initialValue) && !Array.isArray(parsed)) return initialValue;
        return parsed !== null && parsed !== undefined ? parsed : initialValue;
      }
      return initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = (value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(scopedKey, JSON.stringify(valueToStore));
    } catch (error) {
      console.error('localStorage error:', error);
    }
  };

  useEffect(() => {
    const handleStorageChange = () => {
      try {
        const item = window.localStorage.getItem(scopedKey);
        if (item !== null && item !== "undefined" && item !== "null") {
          const parsed = JSON.parse(item);
          if (Array.isArray(initialValue) && !Array.isArray(parsed)) return;
          if (parsed !== null && parsed !== undefined) {
            setStoredValue(parsed);
          }
        }
      } catch {}
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [scopedKey]);

  return [storedValue, setValue];
}

// Obtener clave del día actual
export function getTodayKey() {
  const d = new Date();
  return `rtg_day_${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

// Guardar cierre del día
export function saveDayClose(data) {
  const key = getTodayKey();
  const scopedKey = getScopedKey(key);
  const existing = JSON.parse(localStorage.getItem(scopedKey) || '{}');
  localStorage.setItem(scopedKey, JSON.stringify({ ...existing, ...data, closed: true }));
}

// Actualizar journal de un día específico
export function updateDayJournal(dateStr, journalArray) {
  const key = `rtg_day_${dateStr}`;
  const scopedKey = getScopedKey(key);
  const existing = JSON.parse(localStorage.getItem(scopedKey) || '{}');
  localStorage.setItem(scopedKey, JSON.stringify({ ...existing, journal: journalArray }));
}

// Leer historial de días pasados
export function readHistory() {
  const history = {};
  const activeUid = window.localStorage.getItem('rtg_active_user_uid');
  // ponytail: align scoping with getScopedKey ('local' uses unscoped rtg_day_YYYY-MM-DD) and filter out _habits keys
  const prefix = activeUid && activeUid !== 'local' ? `rtg_profile_${activeUid}_rtg_day_` : 'rtg_day_';
  
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith(prefix)) {
      const dateStr = k.slice(prefix.length);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) continue;
      try { history[dateStr] = JSON.parse(localStorage.getItem(k)); } catch {}
    }
  }
  return history;
}

// Calcular racha de días consecutivos
export function calcStreak(history) {
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    const day = history[key];
    if (day && day.progress >= 80) {
      streak++;
    } else if (i > 0) { // Permitir que hoy esté incompleto
      break;
    }
  }
  return streak;
}
