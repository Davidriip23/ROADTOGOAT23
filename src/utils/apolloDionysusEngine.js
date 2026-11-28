// src/utils/apolloDionysusEngine.js — Motor puro para el equilibrio Apolíneo y Dionisíaco (Nietzsche práctico)
import { addDaysDateStr } from './abiTrackerEngine.js';

export const APOLLO_DIONYSUS_DIAGNOSTICS_ES = [
  {
    id: 'lack_apollo_procrastination',
    question: '¿Estoy postergando algo importante por pura comodidad emocional?',
    diagnosis: 'Falta de Apolo (estructura y contorno)',
    action: 'Aplica Apolo: define un bloque concreto de 15 minutos con límite claro y empieza sin negociar.'
  },
  {
    id: 'lack_dionysus_rigidity',
    question: '¿Estoy tan controlado y calculador que llevo días o semanas sin disfrutar nada?',
    diagnosis: 'Falta de Dioniso (vitalidad y presencia corporal)',
    action: 'Aplica Dioniso: música, baile, deporte, naturaleza o convivir sin pantallas ni exigencia de perfección.'
  },
  {
    id: 'anger_impulse',
    question: '¿Voy a responder un mensaje o tomar una acción enojado o por impulso?',
    diagnosis: 'Exceso Dionisíaco reactivo',
    action: 'Aplica Apolo: regla de enfriamiento de 24 horas antes de enviar o decidir.'
  },
  {
    id: 'overthinking_paralysis',
    question: '¿Estoy sobreanalizando si me atrevo a invitar a alguien o lanzar un proyecto?',
    diagnosis: 'Exceso Apolíneo (parálisis por cálculo)',
    action: 'Aplica Dioniso: sal de la cabeza, mueve el cuerpo y actúa hoy aunque no sea perfecto.'
  }
];

export const APOLLO_DIONYSUS_DIAGNOSTICS_EN = [
  {
    id: 'lack_apollo_procrastination',
    question: 'Am I putting something off purely for emotional comfort?',
    diagnosis: 'Lack of Apollo (form & clear boundaries)',
    action: 'Apply Apollo: define one concrete 15-minute block with clear edges and start.'
  },
  {
    id: 'lack_dionysus_rigidity',
    question: 'Have I been so rigid and calculated that I have not truly enjoyed anything in weeks?',
    diagnosis: 'Lack of Dionysus (raw vitality & presence)',
    action: 'Apply Dionysus: music, movement, nature, or screen-free time with people you love.'
  },
  {
    id: 'anger_impulse',
    question: 'Am I about to reply to a message in anger?',
    diagnosis: 'Unfiltered Dionysian impulse',
    action: 'Apply Apollo: wait 24 hours before responding.'
  },
  {
    id: 'overthinking_paralysis',
    question: 'Am I overanalyzing whether to start a project or reach out to someone?',
    diagnosis: 'Excess Apollo (calculation paralysis)',
    action: 'Apply Dionysus: trust your vital energy and act now.'
  }
];

/**
 * Analiza los registros diarios (1 momento Apolíneo + 1 momento Dionisíaco)
 * Si una columna queda vacía `thresholdDays` (defecto 3) días seguidos con registro, devuelve alerta de desequilibrio.
 */
export function evaluateApolloDionysusBalance(logs = [], todayDateStr, thresholdDays = 3) {
  const byDate = {};
  for (const item of logs) {
    if (item?.date) byDate[item.date] = item;
  }

  let emptyApolloStreak = 0;
  let emptyDionysusStreak = 0;

  for (let i = 0; i < 14; i++) {
    const dStr = addDaysDateStr(todayDateStr, -i);
    const entry = byDate[dStr];
    if (!entry) {
      if (i === 0) continue;
      break;
    }
    const hasA = Boolean(entry.apollonian && entry.apollonian.trim());
    const hasD = Boolean(entry.dionysian && entry.dionysian.trim());

    if (!hasA && hasD) {
      emptyApolloStreak++;
    } else if (hasA) {
      break;
    }
  }

  for (let i = 0; i < 14; i++) {
    const dStr = addDaysDateStr(todayDateStr, -i);
    const entry = byDate[dStr];
    if (!entry) {
      if (i === 0) continue;
      break;
    }
    const hasA = Boolean(entry.apollonian && entry.apollonian.trim());
    const hasD = Boolean(entry.dionysian && entry.dionysian.trim());

    if (!hasD && hasA) {
      emptyDionysusStreak++;
    } else if (hasD) {
      break;
    }
  }

  const last7 = [];
  for (let i = 0; i < 7; i++) {
    const dStr = addDaysDateStr(todayDateStr, -i);
    if (byDate[dStr]) last7.push(byDate[dStr]);
  }
  const apolloCount7 = last7.filter(e => e.apollonian?.trim()).length;
  const dionysusCount7 = last7.filter(e => e.dionysian?.trim()).length;

  let missingForce = null;
  if (emptyApolloStreak >= thresholdDays) missingForce = 'apollonian';
  else if (emptyDionysusStreak >= thresholdDays) missingForce = 'dionysian';

  return {
    emptyApolloStreak,
    emptyDionysusStreak,
    apolloCount7,
    dionysusCount7,
    missingForce
  };
}
