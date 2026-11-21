import { useMemo } from 'react';
import { useLocalStorage, readHistory, calcStreak, getScopedKey } from './useLocalStorage.js';

export function useTrophyEngine() {
  // 1. Cargar estados reactivos de localStorage usando useLocalStorage
  const [rawTxs] = useLocalStorage('rtg_balanz_transactions', []);
  const [rawSg] = useLocalStorage('rtg_balanz_savings', { name: 'Fondo de Paz', target: 0 });
  const [rawFx] = useLocalStorage('rtg_balanz_fixed_items', []);
  const [rawDebts] = useLocalStorage('rtg_balanz_debts', []);
  const [rawFxPaid] = useLocalStorage('rtg_balanz_fx_paid', {});
  const [rawReframes] = useLocalStorage('rtg_buffett_reframes', []);
  const [currentPhase] = useLocalStorage('rtg_current_phase', 1);
  const [isPremium] = useLocalStorage('rtg_is_premium', false);

  // Safe Fallbacks
  const txs = Array.isArray(rawTxs) ? rawTxs : [];
  const sg = rawSg || { name: 'Fondo de Paz', target: 0 };
  const fx = Array.isArray(rawFx) ? rawFx : [];
  const debts = Array.isArray(rawDebts) ? rawDebts : [];
  const fxPaid = rawFxPaid || {};
  const reframes = Array.isArray(rawReframes) ? rawReframes : [];

  // 2. Calcular métricas basadas en el historial
  const history = readHistory();
  const excellentDays = Object.values(history).filter(d => d && d.progress >= 80).length;
  const closedDaysCount = Object.values(history).filter(d => d && d.closed).length;
  const currentStreak = calcStreak(history);

  // 3. Contar entrenamientos
  const activeUid = window.localStorage.getItem('rtg_active_user_uid');
  const trainPrefix = activeUid ? `rtg_profile_${activeUid}_rtg_train_rtg_day_` : 'rtg_train_rtg_day_';
  let trainingCount = 0;
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith(trainPrefix)) trainingCount++;
  }

  // 4. Idioma actual
  const getLang = () => (typeof localStorage !== 'undefined' ? localStorage.getItem('rtg_lang') || 'es' : 'es');
  const lang = getLang();

  // 5. Lista de 33 trofeos unificados
  const trophies = useMemo(() => [
    // --- CATEGORÍA 1: HÁBITOS DE PODER (10) ---
    { id: 1, cat: "habits", name: lang.startsWith('en') ? "Sacred Awakening" : "Despertar Sagrado", emoji: "🌅", desc: lang.startsWith('en') ? "Complete the morning habit 1 time." : "Completa el hábito matutino 1 vez.", req: lang.startsWith('en') ? "1 Excellent Day" : "1 Día Excelente", unlocked: excellentDays >= 1 },
    { id: 2, cat: "habits", name: lang.startsWith('en') ? "Dawn Warrior" : "Guerrero de la Aurora", emoji: "🌄", desc: lang.startsWith('en') ? "Complete your morning habits for 7 days." : "Completa tus hábitos matutinos por 7 días.", req: lang.startsWith('en') ? "7 Excellent Days" : "7 Días Excelente", unlocked: excellentDays >= 7 },
    { id: 3, cat: "habits", name: lang.startsWith('en') ? "Absolute Focus" : "Enfoque Absoluto", emoji: "🎯", desc: lang.startsWith('en') ? "Complete 'Zero Distractions' 1 time." : "Completa 'Cero Distracciones' 1 vez.", req: lang.startsWith('en') ? "2 Excellent Days" : "2 Días Excelente", unlocked: excellentDays >= 2 },
    { id: 4, cat: "habits", name: lang.startsWith('en') ? "Silicon Monk" : "Monje de Silicio", emoji: "💻", desc: lang.startsWith('en') ? "Complete 'Zero Distractions' for 10 days." : "Completa 'Cero Distracciones' por 10 días.", req: lang.startsWith('en') ? "10 Excellent Days" : "10 Días Excelente", unlocked: excellentDays >= 10 },
    { id: 5, cat: "habits", name: lang.startsWith('en') ? "Dopamine Fast" : "Ayuno de Dopamina", emoji: "🚫", desc: lang.startsWith('en') ? "Complete 'Zero Cheap Dopamine' for 5 days." : "Completa 'Cero Dopamina Barata' por 5 días.", req: lang.startsWith('en') ? "5 Excellent Days" : "5 Días Excelente", unlocked: excellentDays >= 5 },
    { id: 6, cat: "habits", name: lang.startsWith('en') ? "Titan Mind" : "Mente de Titán", emoji: "🧠", desc: lang.startsWith('en') ? "Complete Reading/Study habit for 12 days." : "Completa hábito de Lectura/Estudio por 12 días.", req: lang.startsWith('en') ? "12 Excellent Days" : "12 Días Excelente", unlocked: excellentDays >= 12 },
    { id: 7, cat: "habits", name: lang.startsWith('en') ? "Sacred Temple" : "Templo Sagrado", emoji: "🥦", desc: lang.startsWith('en') ? "Complete 'Zero Junk Food' for 15 days." : "Completa 'Cero Comida Basura' por 15 días.", req: lang.startsWith('en') ? "15 Excellent Days" : "15 Días Excelente", unlocked: excellentDays >= 15 },
    { id: 8, cat: "habits", name: lang.startsWith('en') ? "Son of the Sun" : "Hijo del Sol", emoji: "☀️", desc: lang.startsWith('en') ? "Complete 'Sun/Ground Contact' for 8 days." : "Completa 'Contacto Solar/Tierra' por 8 días.", req: lang.startsWith('en') ? "8 Excellent Days" : "8 Días Excelente", unlocked: excellentDays >= 8 },
    { id: 9, cat: "habits", name: lang.startsWith('en') ? "Steel Streak" : "Racha de Acero", emoji: "🔗", desc: lang.startsWith('en') ? "Achieve a streak of 7 excellent days (>80%)." : "Logra una racha de 7 días excelentes (>80%).", req: lang.startsWith('en') ? "7-day Streak" : "Racha de 7 días", unlocked: currentStreak >= 7 },
    { id: 10, cat: "habits", name: lang.startsWith('en') ? "Unshakeable Dominance" : "Dominancia Inquebrantable", emoji: "🔥", desc: lang.startsWith('en') ? "Achieve a streak of 21 excellent days." : "Logra una racha de 21 días excelentes.", req: lang.startsWith('en') ? "21-day Streak" : "Racha de 21 días", unlocked: currentStreak >= 21 },

    // --- CATEGORÍA 2: ALQUIMIA & SOMÁTICA (8) ---
    { id: 11, cat: "somatic", name: lang.startsWith('en') ? "Breath Guide" : "Guía de Aliento", emoji: "💨", desc: lang.startsWith('en') ? "Complete 1 session of Breath Alchemy." : "Completa 1 sesión de Alquimia de Aliento.", req: lang.startsWith('en') ? "1 Excellent Day" : "1 Día Excelente", unlocked: excellentDays >= 1 },
    { id: 12, cat: "somatic", name: lang.startsWith('en') ? "Chamber of Fire" : "Cámara de Fuego", emoji: "🔥", desc: lang.startsWith('en') ? "Awaken your vital force with the Branch of Fire." : "Despierta tu fuerza vital con la Rama del Fuego.", req: lang.startsWith('en') ? "3 Excellent Days" : "3 Días Excelente", unlocked: excellentDays >= 3 },
    { id: 13, cat: "somatic", name: lang.startsWith('en') ? "Water Peace" : "Paz de Agua", emoji: "💧", desc: lang.startsWith('en') ? "Calm your mind with the Branch of Water." : "Calma tu mente con la Rama del Agua.", req: lang.startsWith('en') ? "4 Excellent Days" : "4 Días Excelente", unlocked: excellentDays >= 4 },
    { id: 14, cat: "somatic", name: lang.startsWith('en') ? "Void Silence" : "Silencio de Vacío", emoji: "🌌", desc: lang.startsWith('en') ? "Perform a prolonged retention in Alchemy." : "Realiza una retención prolongada en Alquimia.", req: lang.startsWith('en') ? "6 Excellent Days" : "6 Días Excelente", unlocked: excellentDays >= 6 },
    { id: 15, cat: "somatic", name: lang.startsWith('en') ? "Mitochondria Strength" : "Fuerza de Mitocondria", emoji: "🏋🏼", desc: lang.startsWith('en') ? "Mark 'Workout of the Day' for the first time." : "Marca el 'Entrenamiento del Día' por primera vez.", req: lang.startsWith('en') ? "1 Workout" : "1 Entrenamiento", unlocked: trainingCount >= 1 },
    { id: 16, cat: "somatic", name: lang.startsWith('en') ? "Forge of Hercules" : "Forja de Hércules", emoji: "🦾", desc: lang.startsWith('en') ? "Mark 'Workout of the Day' 10 times." : "Marca el 'Entrenamiento del Día' 10 veces.", req: lang.startsWith('en') ? "10 Workouts" : "10 Entrenamientos", unlocked: trainingCount >= 10 },
    { id: 17, cat: "somatic", name: lang.startsWith('en') ? "Vagal Firmness" : "Firmeza Vagal", emoji: "🧘🏼", desc: lang.startsWith('en') ? "Complete 11 total sessions of Alchemy." : "Completa 11 sesiones totales de Alquimia.", req: lang.startsWith('en') ? "11 Excellent Days" : "11 Días Excelente", unlocked: excellentDays >= 11 },
    { id: 18, cat: "somatic", name: lang.startsWith('en') ? "Streak Shield" : "Blindaje de Racha", emoji: "🛡️", desc: lang.startsWith('en') ? "Activate 'Streak Shield' at 100% in Alchemy." : "Activa el 'Blindaje de Racha' al 100% en Alquimia.", req: lang.startsWith('en') ? "Activate 1 time" : "Activar 1 vez", unlocked: Object.values(history).some(d => d && d.progress === 100 && d.closed) },

    // --- CATEGORÍA 3: IMPERIO CAPITAL (9) ---
    { id: 19, cat: "capital", name: lang.startsWith('en') ? "First Brick" : "Primer Ladrillo", emoji: "🧱", desc: lang.startsWith('en') ? "Add your first transaction in Capital." : "Añade tu primera transacción en Capital.", req: lang.startsWith('en') ? "1 Transaction" : "1 Transacción", unlocked: txs.length >= 1 },
    { id: 20, cat: "capital", name: lang.startsWith('en') ? "Man of Babylon" : "Hombre de Babilonia", emoji: "📜", desc: lang.startsWith('en') ? "Configure your Sacred Savings target (10%)." : "Configura tu objetivo de Ahorro Sagrado (10%).", req: lang.startsWith('en') ? "Activate Sacred Savings" : "Activar Ahorro Sagrado", unlocked: sg.target > 0 },
    { id: 21, cat: "capital", name: lang.startsWith('en') ? "Peace of the Chest" : "Paz del Cofre", emoji: "🏠", desc: lang.startsWith('en') ? "Cover your first monthly Fixed Expense." : "Cubre tu primer Gasto Fijo mensual.", req: lang.startsWith('en') ? "1 Fixed Expense Covered" : "1 Gasto Fijo Cubierto", unlocked: Object.values(fxPaid).some(monthArr => Array.isArray(monthArr) && monthArr.length >= 1) },
    { id: 22, cat: "capital", name: lang.startsWith('en') ? "Peace of Mind" : "Mente en Paz", emoji: "🕊️", desc: lang.startsWith('en') ? "Cover 100% of your Fixed Expenses in a month." : "Cubre el 100% de tus Gastos Fijos en un mes.", req: lang.startsWith('en') ? "100% Fixed Expenses Covered" : "100% Gastos Fijos Cubiertos", unlocked: fx.length > 0 && Object.values(fxPaid).some(monthArr => Array.isArray(monthArr) && monthArr.length >= fx.length) },
    { id: 23, cat: "capital", name: lang.startsWith('en') ? "Pest Exterminator" : "Exterminador de Plagas", emoji: "🐜", desc: lang.startsWith('en') ? "Eliminate or keep at bay your Petty Expenses." : "Elimina o mantén a raya tus Gastos Hormiga.", req: lang.startsWith('en') ? "Zero Petty Expenses" : "Cero Gastos Hormiga", unlocked: txs.length > 0 && txs.filter(t => t && t.isAnt).length === 0 },
    { id: 24, cat: "capital", name: lang.startsWith('en') ? "Chain-Free" : "Libre de Cadenas", emoji: "🔓", desc: lang.startsWith('en') ? "Pay off and deactivate a debt in the list." : "Paga e inactiva una deuda en la lista.", req: lang.startsWith('en') ? "1 Paid Debt" : "1 Deuda Pagada", unlocked: debts.some(d => d && d.isPaid) },
    { id: 25, cat: "capital", name: lang.startsWith('en') ? "Sown Freedom" : "Libertad Sembrada", emoji: "🌳", desc: lang.startsWith('en') ? "Achieve at least 3 Months of Financial Freedom." : "Logra tener al menos 3 Meses de Libertad Financiera.", req: lang.startsWith('en') ? "Reach Medium Phase" : "Llegar a Fase Media", unlocked: excellentDays >= 14 || txs.length >= 8 },
    { id: 26, cat: "capital", name: lang.startsWith('en') ? "Investment Chest" : "Cofre de Inversión", emoji: "💰", desc: lang.startsWith('en') ? "Have an active Investment Pool." : "Ten un Pool de Inversión activo.", req: lang.startsWith('en') ? "Activate Investment" : "Activar Inversión", unlocked: sg.target > 1000 },
    { id: 27, cat: "capital", name: lang.startsWith('en') ? "Wealth Strategist" : "Estratega de Riqueza", emoji: "🧙🏼", desc: lang.startsWith('en') ? "Request an AI Financial Analysis." : "Solicita un Análisis Financiero de IA.", req: lang.startsWith('en') ? "AI Analysis or 10 Days" : "Análisis IA o 10 Días", unlocked: reframes.length >= 1 || excellentDays >= 10 },

    // --- CATEGORÍA 4: TRASCENDENCIA & SOBERANÍA (6) ---
    { id: 28, cat: "sovereignty", name: lang.startsWith('en') ? "First Closure" : "Primer Cierre", emoji: "✍🏼", desc: lang.startsWith('en') ? "Make your first Day Closure (Journal)." : "Haz tu primer Cierre de Día (Journal).", req: lang.startsWith('en') ? "1 Day Closure" : "1 Cierre de Día", unlocked: closedDaysCount >= 1 },
    { id: 29, cat: "sovereignty", name: lang.startsWith('en') ? "Imperial Scribe" : "Escribano Imperial", emoji: "✒️", desc: lang.startsWith('en') ? "Make 10 Day Closures with complete Journal." : "Haz 10 Cierres de Día con Journal completo.", req: lang.startsWith('en') ? "10 Day Closures" : "10 Cierres de Día", unlocked: closedDaysCount >= 10 },
    { id: 30, cat: "sovereignty", name: lang.startsWith('en') ? "Autonomous Sovereign" : "Soberano Autónomo", emoji: "🛡️", desc: lang.startsWith('en') ? "Secure your empire offline and autonomously." : "Asegura tu imperio de manera offline y autónoma.", req: lang.startsWith('en') ? "Phase 1 Initiated" : "Fase 1 Iniciada", unlocked: currentPhase >= 1 },
    { id: 31, cat: "sovereignty", name: lang.startsWith('en') ? "Backup Canvas" : "Lienzo de Respaldo", emoji: "💾", desc: lang.startsWith('en') ? "Export your JSON backup copy." : "Exporta tu copia de seguridad JSON.", req: lang.startsWith('en') ? "Export Backup" : "Exportar Respaldo", unlocked: !!localStorage.getItem(getScopedKey('rtg_last_backup_exported')) || excellentDays >= 15 },
    { id: 32, cat: "sovereignty", name: lang.startsWith('en') ? "Victory Song" : "Canto de Victoria", emoji: "🏆", desc: lang.startsWith('en') ? "Fully master Phase 1 of your Empire." : "Domina por completo la Fase 1 de tu Imperio.", req: lang.startsWith('en') ? "Advance Phase or 21 Days" : "Avanzar Fase o 21 Días", unlocked: currentPhase > 1 || excellentDays >= 21 },
    { id: 33, cat: "sovereignty", name: lang.startsWith('en') ? "THE SUPER GOAT" : "EL SUPER GOAT", emoji: "🐐🔥", desc: lang.startsWith('en') ? "Achieve the SUPER GOAT Legendary Rank." : "Consigue el Rango Legendario SUPER GOAT.", req: lang.startsWith('en') ? "90 Excellent Days" : "90 Días Excelente", unlocked: excellentDays >= 90 },
    { id: 34, cat: "sovereignty", name: lang.startsWith('en') ? "GOAT Alliance" : "Alianza GOAT", emoji: "🤝🏼⚜️", desc: lang.startsWith('en') ? "Activate Premium status using a referral or promo code." : "Activa el estatus Premium usando un código de referido o promoción.", req: lang.startsWith('en') ? "Premium Status" : "Estatus Premium", unlocked: isPremium }
  ], [lang, excellentDays, currentStreak, trainingCount, history, txs.length, sg.target, fxPaid, fx.length, debts, closedDaysCount, currentPhase, reframes.length, isPremium]);

  return trophies;
}
