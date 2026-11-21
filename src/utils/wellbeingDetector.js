export const WELLBEING_MESSAGE = "Parece que has estado experimentando algo de fricción últimamente. Tómate un momento para respirar y recalibrar. Estamos en el camino.";

export function saveMatrizEntry(entry) {
  const key = "rtg_matriz_entradas";
  let entradas = [];
  try {
    entradas = JSON.parse(localStorage.getItem(key)) || [];
  } catch (e) {}
  
  entry.date = new Date().toISOString();
  entradas.push(entry);
  localStorage.setItem(key, JSON.stringify(entradas));

  let showNudge = false;
  let message = null;

  const miedoCount = entradas.filter(e => e.emocion === "miedo" || e.emocion === "dolor" || e.emocion === "pereza").length;
  if (miedoCount >= 5) {
    const lastNudge = localStorage.getItem("rtg_last_wellbeing_nudge");
    const now = Date.now();
    if (!lastNudge || now - parseInt(lastNudge) > 7 * 24 * 60 * 60 * 1000) {
      showNudge = true;
      message = WELLBEING_MESSAGE;
      localStorage.setItem("rtg_last_wellbeing_nudge", now.toString());
    }
  }

  return { showNudge, message };
}
