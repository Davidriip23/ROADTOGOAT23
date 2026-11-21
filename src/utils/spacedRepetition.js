/**
 * Spaced Repetition Utility for Decision Journal
 * Intervals: 1, 3, 7, 14 days
 */

export function diasTranscurridos(fechaISO) {
  if (!fechaISO) return -1;
  const dias = (Date.now() - new Date(fechaISO).getTime()) / (1000 * 60 * 60 * 24);
  return Math.floor(dias);
}

export const INTERVALOS_REVISION = [1, 3, 7, 14];

export function tocaRevisionHoy(fechaCreacion) {
  const dias = diasTranscurridos(fechaCreacion);
  return INTERVALOS_REVISION.includes(dias);
}
