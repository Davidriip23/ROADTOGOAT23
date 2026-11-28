import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { VOICE } from '../data/voice.js';
import { Plus, Trash2, ChevronDown, ChevronUp, Target, Flame, Settings, Heart, RotateCcw, BarChart3, TrendingUp, TrendingDown, Calendar } from 'lucide-react';
import { useLocalStorage, getScopedKey } from '../hooks/useLocalStorage.js';
import { useRTGStore } from '../store/useRTGStore.js';
import CircadianWindows from '../components/CircadianWindows.jsx';
import FrutaCircadiana from '../components/FrutaCircadiana.jsx';

// ── DATOS DE RECETAS POR DEFECTO ──────────────────────────────────────────────
const DEFAULT_RECIPES = {
  "Desayuno": [
    { id: 101, name: "Avena Nocturna (Banano)", cal: 450, prot: 15, recipe: "4 cdas avena, 3 cdas yogurt griego, leche, banano.", pathology: "Rendimiento" },
    { id: 102, name: "Wrap de Huevos y Aguacate", cal: 500, prot: 25, recipe: "2 huevos revueltos sin sal añadida, tortilla integral de trigo, 1/4 aguacate, queso bajo en grasa.", pathology: "Hipertensión (Bajo en Sodio)" },
    { id: 103, name: "Sandwich de Poder Integral", cal: 480, prot: 20, recipe: "Pan integral de centeno, huevo escalfado, aguacate, pechuga desmechada.", pathology: "Diabetes (Bajo índice glucémico)" },
    { id: 104, name: "Pancakes de Avena (Sin Gluten)", cal: 420, prot: 18, recipe: "Avena certificada libre de gluten, huevo, banano, stevia natural, miel pura de abejas.", pathology: "Celíaco (Sin Gluten)" },
    { id: 105, name: "Tostadas con Huevo Pochado", cal: 400, prot: 20, recipe: "2 tostadas integrales, 2 huevos pochados, especias finas hierbas (ajo en polvo, orégano, pimienta, sin sal).", pathology: "Hipertensión (Bajo en Sodio)" },
    { id: 106, name: "Bowl Tibio de Avena, Sésamo Negro & Nueces", cal: 460, prot: 16, recipe: "Avena integral tibia cocida en agua o bebida vegetal, 1 cda de sésamo negro molido, nueces de nogal, semillas de chía y bayas de goji (cultivo de Jing renal).", pathology: "Jing (Médula & Riñones)" },
  ],
  "Snack AM": [
    { id: 201, name: "Café Nootrópico de Foco", cal: 150, prot: 5, recipe: "Café negro filtrado, 1 cdta aceite MCT, leche de coco, extracto melena de león.", pathology: "Rendimiento" },
    { id: 202, name: "Semillas y Nueces sin Sal", cal: 300, prot: 10, recipe: "Puñado de nueces de nogal, almendras tostadas y semillas de calabaza sin sal añadida.", pathology: "Hipertensión (Bajo en Sodio)" },
    { id: 203, name: "Yogurt Griego con Stevia", cal: 250, prot: 15, recipe: "Yogurt griego natural sin azúcar añadido, stevia pura, puñado de arándanos frescos.", pathology: "Diabetes (Bajo en Azúcar)" },
    { id: 204, name: "Manzana con Mantequilla de Maní", cal: 280, prot: 6, recipe: "1 manzana verde mediana en rodajas, 1 cda de mantequilla de maní 100% natural libre de sal.", pathology: "Celíaco (Sin Gluten)" },
    { id: 205, name: "Batido de Proteína Express", cal: 300, prot: 25, recipe: "Scoop de proteína de suero aislada sin azúcar, agua pura.", pathology: "Diabetes (Bajo en Azúcar)" },
    { id: 206, name: "Infusión de Ginseng, Goji & Puñado Yang", cal: 260, prot: 9, recipe: "Té caliente de raíz de ginseng y bayas de goji (sin hielo ni cafeína) acompañado de nueces, almendras y semillas de linaza.", pathology: "Jing (Médula & Riñones)" },
  ],
  "Almuerzo": [
    { id: 301, name: "Carne Molida + Arroz de Hojas", cal: 750, prot: 35, recipe: "Carne de res magra salteada con cebolla y tomate sin sal añadida, arroz integral cocido, plátano maduro hervido.", pathology: "Hipertensión (Bajo en Sodio)" },
    { id: 302, name: "Pechuga Grillé + Papa al Horno", cal: 700, prot: 40, recipe: "Pechuga de pollo marinada con limón y ajo fresco, papa criolla cocida con cáscara, ensalada verde abundante.", pathology: "Diabetes (Alto en Fibra)" },
    { id: 303, name: "Trucha al Vapor + Puré Rústico", cal: 650, prot: 35, recipe: "Filete de trucha al vapor con finas hierbas, puré de papa pastusa sin mantequilla ni sal, ensalada.", pathology: "Hipertensión (Bajo en Sodio)" },
    { id: 304, name: "Bowl de Pollo y Quinoa", cal: 680, prot: 38, recipe: "Pechuga de pollo al grill, quinoa cocida sin sal, brócoli al vapor, zanahoria rallada, aceite de oliva.", pathology: "Celíaco (Sin Gluten)" },
    { id: 305, name: "Ensalada Pasta con Atún al Agua", cal: 620, prot: 32, recipe: "Pasta libre de gluten, atún en agua escurrido, maíz tierno, tomates cherry, espinaca picada.", pathology: "Celíaco (Sin Gluten)" },
    { id: 306, name: "Guiso Tónico de Caldo, Arroz Integral & Algas", cal: 640, prot: 34, recipe: "Caldo caliente concentrado (médula ósea o vegetal limpio), pechuga o tofu firme sellado sin sabores picantes fuertes, arroz integral, brócoli al vapor y láminas de alga wakame.", pathology: "Jing (Médula & Riñones)" },
  ],
  "Pre-Entreno": [
    { id: 401, name: "Bocadillo de Guayaba + Queso Fresco", cal: 300, prot: 8, recipe: "Bocadillo de guayaba tradicional, rebanada de queso cuajada bajo en sal.", pathology: "Hipertensión (Bajo en Sodio)" },
    { id: 402, name: "Banano Maduro con Miel de Abeja", cal: 200, prot: 2, recipe: "1 banano maduro grande cortado en rodajas, una cucharadita de miel de abejas pura.", pathology: "Rendimiento" },
    { id: 403, name: "Tostada de Arroz + Hummus", cal: 250, prot: 4, recipe: "2 tostadas de arroz integral soplado, hummus natural de garbanzos casero sin conservantes.", pathology: "Celíaco (Sin Gluten)" },
    { id: 404, name: "Barrita Energética de Avena", cal: 280, prot: 5, recipe: "Avena cocida aglutinada con miel y frutos secos molidos, horneada en casa.", pathology: "Rendimiento" },
    { id: 405, name: "Batido Frutal Oxidativo", cal: 220, prot: 3, recipe: "Zumo fresco de naranja exprimida, piña picada, una pizca de jengibre fresco.", pathology: "Rendimiento" },
    { id: 406, name: "Dátiles con Sésamo Negro & Semillas Yang", cal: 270, prot: 7, recipe: "4 dátiles rellenos de pasta de sésamo negro y nueces trituradas (energía cálida sin estimulantes artificiales).", pathology: "Jing (Médula & Riñones)" },
  ],
  "Cena": [
    { id: 501, name: "Pasta Libre de Gluten con Boloñesa", cal: 600, prot: 30, recipe: "Pasta de arroz cocida, carne molida magra de res con salsa de tomates naturales casera sin conservantes.", pathology: "Celíaco (Sin Gluten)" },
    { id: 502, name: "Lomito de Atún + Ensalada Nutritiva", cal: 550, prot: 30, recipe: "Atún al agua en lomitos, arroz integral al vapor sin sal, ensalada verde con espinaca y pepinos.", pathology: "Hipertensión (Bajo en Sodio)" },
    { id: 503, name: "Pechuga de Pollo en Cubos al Wok", cal: 550, prot: 35, recipe: "Pechuga de pollo salteada en wok con aceite de oliva, brócoli, pimentón dulce, cebolla.", pathology: "Diabetes (Bajo en Azúcar)" },
    { id: 504, name: "Omelette Verde de Claras", cal: 400, prot: 22, recipe: "3 claras de huevo, 1 huevo entero, espinacas frescas picadas, champiñones, tomate picado en cubos sin sal.", pathology: "Hipertensión (Bajo en Sodio)" },
    { id: 505, name: "Filete de Res Magro al Carbón", cal: 580, prot: 36, recipe: "Corte magro de res a la plancha con pimienta negra recién molida, espárragos salteados.", pathology: "Diabetes (Cero Carbohidratos)" },
    { id: 506, name: "Sopa Caliente de Raíces, Kale & Lentejas", cal: 520, prot: 28, recipe: "Sopa digestiva tibia de vegetales de raíz (zanahoria, nabo), kale y espinacas al vapor, lentejas suaves o huevo pochado y semillas de linaza (sin ajo ni cebolla fuertes para práctica meditativa).", pathology: "Jing (Médula & Riñones)" },
  ],
  "Snack PM": [
    { id: 601, name: "Shot Nocturno de Caseína", cal: 200, prot: 12, recipe: "Yogurt griego natural, stevia, fresas laminadas.", pathology: "Diabetes (Bajo en Azúcar)" },
    { id: 602, name: "Cacahuates Naturales Horneados", cal: 250, prot: 9, recipe: "Puñado de maní tostado horneado libre de sal añadida.", pathology: "Hipertensión (Bajo en Sodio)" },
    { id: 603, name: "Porción de Queso Pera Bajo en Sal", cal: 150, prot: 10, recipe: "Porción de queso campesino o tipo pera bajo en sodio.", pathology: "Hipertensión (Bajo en Sodio)" },
    { id: 604, name: "Batido Caseína Muscular", cal: 180, prot: 20, recipe: "Proteína de caseína micelar de liberación prolongada, agua.", pathology: "Rendimiento" },
    { id: 605, name: "Infusión Relajante con Galletas Arroz", cal: 120, prot: 2, recipe: "Té caliente de manzanilla o toronjil, 2 galletitas de arroz integral.", pathology: "Celíaco (Sin Gluten)" },
    { id: 606, name: "Taza Nocturna de Caldo Mineral o Sésamo Tibio", cal: 160, prot: 10, recipe: "Taza caliente de caldo de huesos o bebida tibia de almendra con sésamo negro molido y chía (protege el fuego digestivo antes de dormir).", pathology: "Jing (Médula & Riñones)" },
  ],
};

const CAT_EMOJIS = {
  "Desayuno": "🌅",
  "Snack AM": "☕",
  "Almuerzo": "🍖",
  "Pre-Entreno": "⚡",
  "Cena": "🌙",
  "Snack PM": "🥛",
};

const DEFAULT_METAS = { calorias: 3200, proteina: 160 };

const HEALTH_CONDITIONS = [
  { id: "Todos", label: "🌍 Todos" },
  { id: "Hipertensión", label: "🩺 Hipertensión" },
  { id: "Diabetes", label: "🩸 Diabetes" },
  { id: "Celíaco", label: "🌾 Sin Gluten" },
  { id: "Rendimiento", label: "⚡ Alto Rendimiento" },
  { id: "Jing", label: "🦴 Jing & Médula" }
];

function getTodayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

export default function NutricionView({ hideHeader = false } = {}) {
  const todayStr = getTodayStr();
  const [showInfo, setShowInfo] = useState(false);
  const theme = useRTGStore(state => state.theme);
  const isLight = theme === 'light';
  const lang = useRTGStore(state => state.language) || 'es';
  
  // ── ESTADOS PERSISTENTES ──
  const [recipes, setRecipes] = useLocalStorage('rtg_recipes', DEFAULT_RECIPES);
  const [foodData, setFoodData] = useLocalStorage('rtg_nutricion_' + todayStr, []);
  const [metas, setMetas] = useLocalStorage('rtg_nutricion_metas', DEFAULT_METAS);

  // Auto-sembrar recetas Jing en usuarios con rtg_recipes previo en localStorage
  useEffect(() => {
    try {
      const seedKey = getScopedKey('rtg_jing_recipes_seeded_v1');
      if (localStorage.getItem(seedKey)) return;
      setRecipes(prev => {
        const next = { ...prev };
        Object.keys(DEFAULT_RECIPES).forEach(cat => {
          const existing = Array.isArray(next[cat]) ? next[cat] : [];
          const existingIds = new Set(existing.map(r => r.id));
          const missingJing = DEFAULT_RECIPES[cat].filter(
            r => r.pathology?.includes('Jing') && !existingIds.has(r.id)
          );
          if (missingJing.length > 0) {
            next[cat] = [...existing, ...missingJing];
          }
        });
        return next;
      });
      localStorage.setItem(seedKey, '1');
    } catch { /* ignore storage errors */ }
  }, []);

  // ── ESTADOS DE INTERFAZ ──
  const [selectedCat, setSelectedCat] = useState("Desayuno");
  const [healthFilter, setHealthFilter] = useState("Todos");
  const [expanded, setExpanded] = useState(null);
  const [showConfig, setShowConfig] = useState(false);
  const [tempMetas, setTempMetas] = useState(metas);

  // ── ESTADOS DE LA CALCULADORA GOAT FUEL ──
  const [showCalculator, setShowCalculator] = useState(false);
  const [peso, setPeso] = useState(70);
  const [altura, setAltura] = useState(175);
  const [edad, setEdad] = useState(25);
  const [genero, setGenero] = useState('m');
  const [actividad, setActividad] = useState('activo');
  const [objetivo, setObjetivo] = useState('volumen');

  const handleCalculateGoatFuel = (e) => {
    e.preventDefault();
    let tmb = 0;
    if (genero === 'm') {
      tmb = 10 * peso + 6.25 * altura - 5 * edad + 5;
    } else {
      tmb = 10 * peso + 6.25 * altura - 5 * edad - 161;
    }

    let factor = 1.2;
    if (actividad === 'moderado') factor = 1.4;
    else if (actividad === 'activo') factor = 1.6;
    else if (actividad === 'elite') factor = 1.85;

    const tdee = tmb * factor;

    let calsTarget = tdee;
    if (objetivo === 'definicion') {
      calsTarget = tdee - 500;
    } else if (objetivo === 'volumen') {
      calsTarget = tdee + 500;
    }

    const finalCalories = Math.round(calsTarget / 50) * 50;
    const finalProtein = Math.round((peso * 2.2) / 5) * 5;

    const calculatedMetas = { calorias: finalCalories, proteina: finalProtein };
    setMetas(calculatedMetas);
    setTempMetas(calculatedMetas);
    setShowCalculator(false);
    setShowConfig(false);

    alert(VOICE.success_fuel_applied(Math.round(tmb), Math.round(tdee), finalProtein));
  };

  // ── ESTADOS DE CREACIÓN / EDICIÓN DE RECETAS ──
  const [showManager, setShowManager] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [targetRecipeId, setTargetRecipeId] = useState(null);
  const [mealName, setMealName] = useState("");
  const [mealCal, setMealCal] = useState("");
  const [mealProt, setMealProt] = useState("");
  const [mealRecipe, setMealRecipe] = useState("");
  const [mealPathology, setMealPathology] = useState("Todos");

  // ── Registrar ingesta diaria ──
  const handleRegister = (item) => {
    const now = new Date();
    const timestamp = now.toLocaleTimeString('es-CO', { timeZone: 'America/Bogota', hour: '2-digit', minute: '2-digit', hour12: true });
    setFoodData(prev => [{ ...item, category: selectedCat, timestamp, id: Date.now() }, ...prev]);
  };

  const handleDeleteIngesta = (id) => setFoodData(prev => prev.filter(i => i.id !== id));

  // ── LÓGICA DE AGREGAR / EDITAR RECETARIOS ──
  const handleOpenCreator = () => {
    setIsEditing(false);
    setTargetRecipeId(null);
    setMealName("");
    setMealCal("");
    setMealProt("");
    setMealRecipe("");
    setMealPathology("Todos");
    setShowManager(true);
  };

  const handleOpenEditor = (item) => {
    setIsEditing(true);
    setTargetRecipeId(item.id);
    setMealName(item.name);
    setMealCal(item.cal);
    setMealProt(item.prot);
    setMealRecipe(item.recipe);
    // Extrae tag principal de patología
    const match = HEALTH_CONDITIONS.find(c => item.pathology?.toLowerCase().includes(c.id.toLowerCase()));
    setMealPathology(match ? match.id : "Todos");
    setShowManager(true);
  };

  const handleSaveRecipe = (e) => {
    e.preventDefault();
    if (!mealName || !mealCal || !mealProt) {
      alert(VOICE.validate_food_fields);
      return;
    }

    const tagText = mealPathology === "Todos" ? "Equilibrado" : 
                    mealPathology === "Hipertensión" ? "Hipertensión (Bajo en Sodio)" :
                    mealPathology === "Diabetes" ? "Diabetes (Bajo Índice Glucémico)" :
                    mealPathology === "Celíaco" ? "Celíaco (Sin Gluten)" :
                    mealPathology === "Jing" ? "Jing (Médula & Riñones)" : "Rendimiento (Energético)";

    const newObj = {
      id: isEditing ? targetRecipeId : Date.now(),
      name: mealName,
      cal: parseInt(mealCal) || 0,
      prot: parseInt(mealProt) || 0,
      recipe: mealRecipe || "Preparación tradicional y balanceada.",
      pathology: tagText
    };

    setRecipes(prev => {
      const next = { ...prev };
      const currentList = next[selectedCat] || [];
      if (isEditing) {
        next[selectedCat] = currentList.map(r => r.id === targetRecipeId ? newObj : r);
      } else {
        next[selectedCat] = [newObj, ...currentList];
      }
      return next;
    });

    setShowManager(false);
    alert(VOICE.success_food_saved(isEditing));
  };

  const handleDeleteRecipe = (id) => {
    if (!window.confirm(VOICE.confirm_delete_food)) return;
    setRecipes(prev => {
      const next = { ...prev };
      next[selectedCat] = (next[selectedCat] || []).filter(r => r.id !== id);
      return next;
    });
    if (showManager && targetRecipeId === id) setShowManager(false);
  };

  const handleResetDefaults = () => {
    if (window.confirm(VOICE.confirm_reset_cookbook)) {
      setRecipes(DEFAULT_RECIPES);
      alert(VOICE.success_cookbook_reset);
    }
  };

  // ── CÁLCULO DE KPIs ──
  const totalCals = foodData.reduce((acc, c) => acc + c.cal, 0);
  const totalProt = foodData.reduce((acc, c) => acc + c.prot, 0);
  const calPct = Math.min((totalCals / metas.calorias) * 100, 100);
  const protPct = Math.min((totalProt / metas.proteina) * 100, 100);

  // ── DASHBOARD SEMANAL: leer últimos 7 días de localStorage ──
  const [showDashboard, setShowDashboard] = useState(false);
  const weeklyData = useMemo(() => {
    const days = [];
    const DAY_NAMES_ES = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    const DAY_NAMES_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const isEn = (typeof lang !== 'undefined' && lang?.startsWith?.('en'));
    const dayNames = isEn ? DAY_NAMES_EN : DAY_NAMES_ES;
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = `rtg_nutricion_${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
      let entries = [];
      try {
        const raw = localStorage.getItem(key);
        if (raw) entries = JSON.parse(raw);
      } catch { /* corrupt entry, skip */ }
      const cals = entries.reduce((s, e) => s + (e.cal || 0), 0);
      const prot = entries.reduce((s, e) => s + (e.prot || 0), 0);
      days.push({
        label: dayNames[d.getDay()],
        date: `${d.getDate()}/${d.getMonth()+1}`,
        cals,
        prot,
        count: entries.length,
        isToday: i === 0,
      });
    }
    return days;
  // ponytail: re-compute only when foodData changes (today's entries) or dashboard toggles
  }, [foodData, showDashboard]);

  const weeklyStats = useMemo(() => {
    const tracked = weeklyData.filter(d => d.count > 0);
    const avgCals = tracked.length ? Math.round(tracked.reduce((s, d) => s + d.cals, 0) / tracked.length) : 0;
    const avgProt = tracked.length ? Math.round(tracked.reduce((s, d) => s + d.prot, 0) / tracked.length) : 0;
    const totalWeekCals = weeklyData.reduce((s, d) => s + d.cals, 0);
    // streak: consecutive days tracked backwards from today
    let streak = 0;
    for (let i = weeklyData.length - 1; i >= 0; i--) {
      if (weeklyData[i].count > 0) streak++;
      else break;
    }
    // trend: compare last 3 days avg vs first 4 days avg
    const recent = weeklyData.slice(4).filter(d => d.count > 0);
    const earlier = weeklyData.slice(0, 4).filter(d => d.count > 0);
    const recentAvg = recent.length ? recent.reduce((s, d) => s + d.cals, 0) / recent.length : 0;
    const earlierAvg = earlier.length ? earlier.reduce((s, d) => s + d.cals, 0) / earlier.length : 0;
    const trend = recentAvg > earlierAvg ? 'up' : recentAvg < earlierAvg ? 'down' : 'flat';
    return { avgCals, avgProt, totalWeekCals, streak, daysTracked: tracked.length, trend };
  }, [weeklyData]);

  // ── Filtrar las recetas según categoría y patología ──
  const currentCategoryRecipes = recipes[selectedCat] || [];
  const filteredRecipes = currentCategoryRecipes.filter(r => {
    if (healthFilter === "Todos") return true;
    return r.pathology?.toLowerCase().includes(healthFilter.toLowerCase());
  });

  // ── Datos para gráfico de carga calórica ──
  const chartData = Object.keys(recipes).map(cat => ({
    name: cat,
    emoji: CAT_EMOJIS[cat],
    cals: foodData.filter(f => f.category === cat).reduce((sum, f) => sum + f.cal, 0),
  }));
  const maxChartCal = Math.max(...chartData.map(d => d.cals), 500);

  const saveMetas = () => { setMetas(tempMetas); setShowConfig(false); };

  return (
    <div style={{ width: '100%' }}>
      
      {/* ── ALERTA MÉDICA PARA HIPERTENSOS / DIABÉTICOS ── */}
      {healthFilter === "Hipertensión" && (
        <div className="animate-fadeIn" style={{ margin: '0 0 16px', padding: '12px 14px', background: 'rgba(251,113,133,0.06)', borderLeft: '4px solid #FB7185', borderRadius: 'var(--radius-sm)', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
          <Heart size={16} color="#FB7185" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <h4 style={{ fontSize: '0.72rem', fontWeight: 900, color: '#FB7185', margin: '0 0 2px' }}>GUÍA TÁCTICA PARA HIPERTENSIÓN</h4>
            <p style={{ fontSize: '0.65rem', color: isLight ? '#444' : 'var(--white-dim)', lineHeight: 1.4 }}>
              Evita el sodio añadido. Prioriza ajo en polvo, limón y especias aromáticas para aderezar. Limita embutidos y quesos curados.
            </p>
          </div>
        </div>
      )}
      {healthFilter === "Diabetes" && (
        <div className="animate-fadeIn" style={{ margin: '0 0 16px', padding: '12px 14px', background: 'rgba(212,168,83,0.06)', borderLeft: '4px solid var(--gold-mid)', borderRadius: 'var(--radius-sm)', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
          <Heart size={16} color="var(--gold-mid)" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <h4 style={{ fontSize: '0.72rem', fontWeight: 900, color: 'var(--gold-mid)', margin: '0 0 2px' }}>GUÍA TÁCTICA PARA DIABETES</h4>
            <p style={{ fontSize: '0.65rem', color: isLight ? '#444' : 'var(--white-dim)', lineHeight: 1.4 }}>
              Mantén el índice glucémico bajo. Elige fuentes carbohidratos complejas ricas en fibra (avena integral, quinoa, vegetales verdes). Evita mieles industriales o azúcares refinados.
            </p>
          </div>
        </div>
      )}
      {healthFilter === "Jing" && (
        <div className="animate-fadeIn" style={{ margin: '0 0 16px', padding: '12px 14px', background: 'rgba(243,217,164,0.07)', borderLeft: '4px solid #F3D9A4', borderRadius: 'var(--radius-sm)', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
          <Flame size={16} color="#F3D9A4" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <h4 style={{ fontSize: '0.72rem', fontWeight: 900, color: '#F3D9A4', margin: '0 0 2px' }}>CÁPSULA: CULTIVO DE JING & MÉDULA (GU SUI XI)</h4>
            <p style={{ fontSize: '0.65rem', color: isLight ? '#444' : 'var(--white-dim)', lineHeight: 1.45, margin: 0 }}>
              <strong>Adaptado a Alto Rendimiento RTG:</strong> Nutre riñones y médula ósea sin perder tu aporte proteico. Prioriza <strong>sésamo negro, nueces, chía/linaza, algas, ginseng, goji, cereales integrales, sopas/caldos calientes y vegetales al vapor</strong>. Evita bebidas heladas o hielo (protege el fuego digestivo), exceso de azúcar/lácteos, alcohol y estimulantes que agotan las suprarrenales. <em>(En descarga meditativa profunda, modera carnes pesadas, ajo y cebolla).</em>
            </p>
          </div>
        </div>
      )}

      {/* ── HEADER ── */}
      {!hideHeader && (
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <h3 
            className="display-lg" 
            onClick={() => setShowInfo(true)}
            style={{ color: isLight ? '#7A570C' : 'var(--gold-light)', marginBottom: '4px', fontWeight: 800, cursor: 'pointer' }}
            title="Clic para info / Click for info"
          >
            Fuel 🥩
          </h3>
          <p style={{ fontSize: '0.68rem', color: isLight ? '#665544' : 'var(--white-dim)', letterSpacing: '0.1em' }}>BIOENERGÍA ESTRATÉGICA & COMBUSTIBLE DE LEYENDA</p>
        </div>
      )}

      {/* ⏰ VENTANAS CIRCADIANAS + 🍎 FRUTA CIRCADIANA */}
      <CircadianWindows />
      <FrutaCircadiana />

      {showInfo && createPortal(
        <div 
          onClick={(e) => e.target === e.currentTarget && setShowInfo(false)}
          style={{
            position: 'fixed', inset: 0, zIndex: 99999,
            background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '20px', animation: 'fadeIn 0.25s', boxSizing: 'border-box'
          }}
        >
          <div style={{
            background: 'var(--black-card)', border: '1px solid var(--gold-mid)',
            borderRadius: 'var(--radius-lg)', padding: '24px', maxWidth: '360px', width: '100%',
            maxHeight: '85vh', overflowY: 'auto', boxSizing: 'border-box',
            textAlign: 'center', boxShadow: '0 10px 40px rgba(212,168,83,0.2)',
            display: 'flex', flexDirection: 'column', gap: '12px'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '4px' }}>🥩</div>
            <h4 style={{ margin: 0, color: 'var(--gold-light)', fontSize: '1.1rem', fontWeight: 800 }}>
              Cámara de Nutrición (Fuel)
            </h4>
            <p style={{ fontSize: '0.72rem', color: 'var(--white-dim)', fontStyle: 'italic', margin: 0 }}>
              Bioenergía estratégica y combustible limpio para tu organismo.
            </p>
            <div style={{ textAlign: 'left', fontSize: '0.75rem', color: 'var(--white-soft)', lineHeight: 1.5, margin: '8px 0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <p style={{ margin: 0 }}>⚡ <strong>Filtro Patológico:</strong> Selecciona condiciones específicas (Hipertensión, Diabetes, Celíaco, etc.) para auto-filtrar recetas optimizadas libres de antinutrientes perjudiciales.</p>
              <p style={{ margin: 0 }}>⚡ <strong>Calculadora GOAT Fuel:</strong> Determina tu Tasa Metabólica Basal (TMB), Gasto Diario Total (TDEE) y requerimiento de proteína militarizada en base a tus métricas corporales.</p>
              <p style={{ margin: 0 }}>⚡ <strong>Bitácora de Carga:</strong> Registra las comidas consumidas en el día para monitorear el balance calórico y proteico en tiempo real.</p>
            </div>
            <button 
              onClick={() => setShowInfo(false)} 
              className="btn-gold card-glow"
              style={{
                width: '100%', padding: '12px', borderRadius: 'var(--radius-md)',
                background: 'var(--gold-gradient)', border: 'none', color: '#000',
                fontWeight: 900, fontSize: '0.72rem', letterSpacing: '0.1em', cursor: 'pointer'
              }}
            >
              ENTENDIDO
            </button>
          </div>
        </div>,
        document.body
      )}

      {/* ── FILTRO DE SALUD / CONDICIONES FÍSICAS ── */}
      <div style={{ background: isLight ? 'rgba(0,0,0,0.02)' : 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--black-border)', padding: '12px', marginBottom: '16px' }}>
        <p style={{ fontSize: '0.55rem', fontWeight: 900, color: isLight ? '#7A570C' : 'var(--gold-mid)', letterSpacing: '0.1em', marginBottom: '8px', textAlign: 'center' }}>🩺 FILTRAR POR CONDICIÓN FÍSICA O PATOLOGÍA</p>
        <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '2px', WebkitOverflowScrolling: 'touch' }}>
          {HEALTH_CONDITIONS.map(c => (
            <button
              key={c.id}
              onClick={() => setHealthFilter(c.id)}
              style={{
                flexShrink: 0,
                padding: '6px 12px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.58rem',
                fontWeight: 700,
                cursor: 'pointer',
                background: healthFilter === c.id ? 'var(--gold-gradient)' : 'rgba(255,255,255,0.03)',
                border: healthFilter === c.id ? 'none' : '1px solid var(--black-border)',
                color: healthFilter === c.id ? '#000' : 'var(--white-dim)',
                boxShadow: healthFilter === c.id ? '0 4px 12px rgba(212,168,83,0.3)' : 'none',
                transition: 'all 0.2s ease'
              }}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── META CALÓRICA DIARIA EN RELIEVE (GOAT FUEL TARGET) ── */}
      <div id="fuel-caloric-relief" className="animate-scaleIn card-glow" style={{
        background: isLight 
          ? 'linear-gradient(135deg, #FFFFFF 0%, #FAF6F0 50%, #F5EDE0 100%)' 
          : 'radial-gradient(circle at center, rgba(212,168,83,0.06) 0%, rgba(10,10,14,0.95) 100%)',
        border: isLight 
          ? '1.5px solid rgba(164, 120, 42, 0.35)' 
          : '1.5px solid rgba(212,168,83,0.35)',
        borderRadius: 'var(--radius-lg)',
        padding: '16px 18px',
        marginBottom: '18px',
        textAlign: 'center',
        boxShadow: isLight 
          ? '0 8px 30px rgba(164, 120, 42, 0.12), 0 2px 8px rgba(0,0,0,0.04)' 
          : '0 8px 32px rgba(0, 0, 0, 0.4), 0 0 20px rgba(212,168,83,0.1)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Glow de fondo */}
        <div style={{
          position: 'absolute',
          top: '-30%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '220px',
          height: '60px',
          background: isLight ? 'rgba(212,168,83,0.25)' : 'rgba(212,168,83,0.15)',
          filter: 'blur(30px)',
          borderRadius: '50%',
          pointerEvents: 'none'
        }} />

        {/* Encabezado con Botón Rápido de Configurar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <span style={{
            fontSize: '0.6rem',
            fontWeight: 900,
            color: isLight ? '#8C6616' : 'var(--gold-mid)',
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            🥩 META CALÓRICA DIARIA
          </span>
          <button 
            onClick={() => {
              setShowConfig(true);
              setShowCalculator(true);
              setTimeout(() => {
                document.getElementById('config-metas-panel')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }, 60);
            }}
            style={{
              background: isLight ? 'rgba(212,168,83,0.15)' : 'rgba(212,168,83,0.1)',
              border: isLight ? '1px solid rgba(164, 120, 42, 0.4)' : '1px solid rgba(212,168,83,0.3)',
              borderRadius: '20px',
              padding: '3px 10px',
              color: isLight ? '#664906' : 'var(--gold-light)',
              fontSize: '0.55rem',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              transition: 'all 0.2s ease'
            }}
          >
            <Flame size={11} color={isLight ? '#8C6616' : 'var(--gold-mid)'} />
            <span>CALCULADORA GOAT</span>
          </button>
        </div>

        {/* Texto en Relieve Dorado */}
        <p style={{
          fontFamily: "var(--font-ui)",
          fontSize: '1.75rem',
          fontWeight: 900,
          margin: '2px 0 6px',
          lineHeight: 1.15,
          background: isLight 
            ? 'linear-gradient(185deg, #7A570C 0%, #B8860B 45%, #593E03 80%, #946B12 100%)' 
            : 'linear-gradient(185deg, #FFE8A3 0%, #D4A853 45%, #9A7426 80%, #F5E5C0 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          filter: isLight ? 'drop-shadow(0 1px 2px rgba(164, 120, 42, 0.3))' : 'drop-shadow(0 2px 5px rgba(0, 0, 0, 0.6))',
          letterSpacing: '0.04em'
        }}>
          {totalCals.toLocaleString('es-CO')} <span style={{ fontSize: '1.1rem', fontWeight: 600, opacity: 0.85 }}>/ {metas.calorias.toLocaleString('es-CO')} kcal</span>
        </p>

        {/* Resumen de Estado */}
        <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '10px', fontSize: '0.68rem', color: isLight ? '#665544' : 'var(--white-dim)', marginBottom: '12px' }}>
          <span>Restantes: <strong style={{ color: totalCals > metas.calorias ? 'var(--red-alert)' : isLight ? '#7A570C' : 'var(--gold-light)' }}>{Math.max(metas.calorias - totalCals, 0)} kcal</strong></span>
          <span>•</span>
          <span>Proteína: <strong style={{ color: isLight ? '#6D28D9' : '#A78BFA' }}>{totalProt}g / {metas.proteina}g</strong></span>
          <span>•</span>
          <span>Carga: <strong style={{ color: calPct >= 100 ? (isLight ? '#059669' : '#6EE7B7') : (isLight ? '#8C6616' : 'var(--gold-mid)') }}>{calPct.toFixed(0)}%</strong></span>
        </div>

        {/* Gran Barra de Progreso Dinámica con Relieve */}
        <div style={{
          height: '11px',
          borderRadius: '99px',
          background: isLight ? 'rgba(0, 0, 0, 0.06)' : 'rgba(255, 255, 255, 0.05)',
          border: isLight ? '1px solid rgba(164, 120, 42, 0.3)' : '1px solid rgba(212,168,83,0.2)',
          padding: '2px',
          boxSizing: 'border-box',
          overflow: 'hidden',
          boxShadow: isLight ? 'inset 0 1px 3px rgba(0,0,0,0.1)' : 'inset 0 2px 6px rgba(0,0,0,0.6)'
        }}>
          <div style={{
            height: '100%',
            borderRadius: '99px',
            background: calPct >= 100
              ? 'linear-gradient(90deg, #10B981 0%, #34D399 50%, #6EE7B7 100%)'
              : isLight 
                ? 'linear-gradient(90deg, #B8860B 0%, #D4A853 50%, #F5C564 100%)' 
                : 'linear-gradient(90deg, #9A7426 0%, #D4A853 50%, #FFE8A3 100%)',
            width: `${calPct}%`,
            boxShadow: calPct >= 100 ? '0 0 12px rgba(110,231,183,0.6)' : '0 0 10px rgba(212,168,83,0.4)',
            transition: 'width 0.6s cubic-bezier(0.22, 1, 0.36, 1)'
          }} />
        </div>
      </div>

      {/* ── BOTONES DE PANEL DE CONFIGURACIÓN Y EDICIÓN ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '14px', gap: '8px' }}>
        <button onClick={handleResetDefaults}
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 'var(--radius-sm)', padding: '6px 10px', color: 'var(--white-dim)', cursor: 'pointer', fontSize: '0.6rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
          <RotateCcw size={12} /> RESTAURAR DEFECTOS
        </button>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => { setTempMetas(metas); setShowCalculator(false); setShowConfig(!showConfig); }}
            style={{ background: 'none', border: '1px solid rgba(212,168,83,0.2)', borderRadius: 'var(--radius-sm)', padding: '6px 12px', color: 'var(--gold-mid)', cursor: 'pointer', fontSize: '0.6rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Settings size={12} /> METAS
          </button>
          <button onClick={handleOpenCreator}
            style={{ background: 'rgba(212,168,83,0.12)', border: '1px solid var(--gold-mid)', borderRadius: 'var(--radius-sm)', padding: '6px 12px', color: 'var(--gold-light)', cursor: 'pointer', fontSize: '0.6rem', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Plus size={12} color="var(--gold-mid)" /> AGREGAR COMIDA
          </button>
        </div>
      </div>

      {/* ── MODAL / PANEL DE CREACIÓN & EDICIÓN DE COMIDA (MANAGER) ── */}
      {showManager && (
        <form onSubmit={handleSaveRecipe} className="animate-fadeIn" style={{ background: 'var(--black-card)', borderRadius: 'var(--radius-lg)', border: '2px solid var(--gold-mid)', padding: '18px', marginBottom: '18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.65rem', fontWeight: 900, letterSpacing: '0.1em', color: 'var(--gold-mid)' }}>
              {isEditing ? "⚙️ MODIFICAR RECETARIO" : "📝 NUEVO ALQUIMIA FUEL"}
            </span>
            <button type="button" onClick={() => setShowManager(false)} style={{ background: 'none', border: 'none', color: 'var(--white-dim)', cursor: 'pointer', fontSize: '0.75rem' }}>CERRAR</button>
          </div>

          <div style={{ marginBottom: '12px' }}>
            <label style={{ fontSize: '0.55rem', color: 'var(--white-dim)', display: 'block', marginBottom: '4px' }}>NOMBRE DEL ALIMENTO</label>
            <input type="text" value={mealName} onChange={e => setMealName(e.target.value)}
              className="input-luxury" placeholder={VOICE.ph_food_name} required />
          </div>

          <div style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: '0.55rem', color: 'var(--white-dim)', display: 'block', marginBottom: '4px' }}>CALORÍAS (kcal)</label>
              <input type="number" value={mealCal} onChange={e => setMealCal(e.target.value)}
                className="input-luxury" placeholder={VOICE.ph_food_calories} required />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: '0.55rem', color: 'var(--white-dim)', display: 'block', marginBottom: '4px' }}>PROTEÍNAS (g)</label>
              <input type="number" value={mealProt} onChange={e => setMealProt(e.target.value)}
                className="input-luxury" placeholder={VOICE.ph_food_protein} required />
            </div>
          </div>

          <div style={{ marginBottom: '12px' }}>
            <label style={{ fontSize: '0.55rem', color: 'var(--white-dim)', display: 'block', marginBottom: '4px' }}>CONDICIÓN CLÍNICA / CATEGORÍA FÍSICA</label>
            <select value={mealPathology} onChange={e => setMealPathology(e.target.value)}
              className="input-luxury" style={{ padding: '10px', height: '40px', background: 'var(--black-void)', color: '#fff' }}>
              <option value="Todos">⚖️ Equilibrado (Cualquier perfil)</option>
              <option value="Hipertensión">🩺 Hipertensión (Bajo en Sodio / Sin Sal)</option>
              <option value="Diabetes">🩸 Diabetes (Bajo Índice Glucémico / Sin Azúcar)</option>
              <option value="Celíaco">🌾 Celíacos (Sin Gluten)</option>
              <option value="Rendimiento">⚡ Rendimiento (Superávit Calórico / Proteico)</option>
              <option value="Jing">🦴 Jing & Médula (Cultivo Taoísta / Limpieza)</option>
            </select>
          </div>

          <div style={{ marginBottom: '14px' }}>
            <label style={{ fontSize: '0.55rem', color: 'var(--white-dim)', display: 'block', marginBottom: '4px' }}>PREPARACIÓN / DETALLES DE SALUD</label>
            <textarea value={mealRecipe} onChange={e => setMealRecipe(e.target.value)}
              className="input-luxury" rows={2} placeholder={VOICE.ph_food_recipe} style={{ resize: 'none', padding: '10px' }} />
          </div>

          <button type="submit" className="btn-gold" style={{ width: '100%', padding: '12px', fontSize: '0.78rem' }}>
            {isEditing ? "GUARDAR CAMBIOS" : "AGREGAR A LA BIBLIOTECA"}
          </button>
        </form>
      )}

      {/* ── MODAL AJUSTE DE METAS ── */}
      {showConfig && (
        <div id="config-metas-panel" className="animate-fadeIn" style={{ background: 'var(--black-card)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(212,168,83,0.25)', padding: '18px', marginBottom: '16px' }}>
          {!showCalculator ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <span style={{ fontSize: '0.6rem', fontWeight: 900, letterSpacing: '0.1em', color: 'var(--gold-mid)' }}>CONFIGURAR METAS DIARIAS</span>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <button 
                    type="button" 
                    onClick={() => setShowCalculator(true)}
                    style={{ background: 'rgba(212,168,83,0.1)', border: '1px solid var(--gold-mid)', borderRadius: 'var(--radius-xs)', padding: '4px 8px', fontSize: '0.55rem', fontWeight: 800, color: 'var(--gold-light)', cursor: 'pointer' }}
                  >
                    ⚜️ USAR CALCULADORA GOAT
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setShowConfig(false)}
                    style={{ background: 'none', border: 'none', color: 'var(--white-dim)', cursor: 'pointer', fontSize: '0.75rem', padding: '0 4px' }}
                    title="Cerrar"
                  >
                    ✕
                  </button>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '10px', marginBottom: '14px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.55rem', color: 'var(--white-dim)', display: 'block', marginBottom: '4px' }}>CALORIAS (kcal)</label>
                  <input type="number" value={tempMetas.calorias} onChange={e => setTempMetas(p => ({ ...p, calorias: parseInt(e.target.value) || 0 }))}
                    className="input-luxury" style={{ padding: '10px', fontFamily: 'var(--font-mono)' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.55rem', color: 'var(--white-dim)', display: 'block', marginBottom: '4px' }}>PROTEINA (g)</label>
                  <input type="number" value={tempMetas.proteina} onChange={e => setTempMetas(p => ({ ...p, proteina: parseInt(e.target.value) || 0 }))}
                    className="input-luxury" style={{ padding: '10px', fontFamily: 'var(--font-mono)' }} />
                </div>
              </div>
              <button onClick={saveMetas} className="btn-gold" style={{ width: '100%', padding: '10px', fontSize: '0.75rem' }}>GUARDAR METAS</button>
            </div>
          ) : (
            <form onSubmit={handleCalculateGoatFuel}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <span style={{ fontSize: '0.6rem', fontWeight: 900, letterSpacing: '0.1em', color: 'var(--gold-mid)' }}>⚜️ CALCULADORA DE COMBUSTIBLE GOAT</span>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <button 
                    type="button" 
                    onClick={() => setShowCalculator(false)}
                    style={{ background: 'none', border: 'none', color: 'var(--white-dim)', cursor: 'pointer', fontSize: '0.58rem', textDecoration: 'underline' }}
                  >
                    Volver a Manual
                  </button>
                  <button 
                    type="button" 
                    onClick={() => { setShowConfig(false); setShowCalculator(false); }}
                    style={{ background: 'none', border: 'none', color: 'var(--white-dim)', cursor: 'pointer', fontSize: '0.75rem', padding: '0 4px' }}
                    title="Cerrar"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* Fila 1: Peso, Altura, Edad */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginBottom: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.5rem', color: 'var(--white-dim)', display: 'block', marginBottom: '4px' }}>PESO (kg)</label>
                  <input type="number" value={peso} onChange={e => setPeso(parseFloat(e.target.value) || 0)}
                    className="input-luxury" style={{ padding: '8px', fontFamily: 'var(--font-mono)' }} required />
                </div>
                <div>
                  <label style={{ fontSize: '0.5rem', color: 'var(--white-dim)', display: 'block', marginBottom: '4px' }}>ALTURA (cm)</label>
                  <input type="number" value={altura} onChange={e => setAltura(parseInt(e.target.value) || 0)}
                    className="input-luxury" style={{ padding: '8px', fontFamily: 'var(--font-mono)' }} required />
                </div>
                <div>
                  <label style={{ fontSize: '0.5rem', color: 'var(--white-dim)', display: 'block', marginBottom: '4px' }}>EDAD (años)</label>
                  <input type="number" value={edad} onChange={e => setEdad(parseInt(e.target.value) || 0)}
                    className="input-luxury" style={{ padding: '8px', fontFamily: 'var(--font-mono)' }} required />
                </div>
              </div>

              {/* Fila 2: Género y Actividad */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.5rem', color: 'var(--white-dim)', display: 'block', marginBottom: '4px' }}>GÉNERO DE PERFIL</label>
                  <select value={genero} onChange={e => setGenero(e.target.value)}
                    className="input-luxury" style={{ padding: '8px', background: 'var(--black-void)', color: '#fff', height: '34px' }}>
                    <option value="m">👨🏼 Masculino</option>
                    <option value="f">👩🏼 Femenino</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.5rem', color: 'var(--white-dim)', display: 'block', marginBottom: '4px' }}>ACTIVIDAD FÍSICA</label>
                  <select value={actividad} onChange={e => setActividad(e.target.value)}
                    className="input-luxury" style={{ padding: '8px', background: 'var(--black-void)', color: '#fff', height: '34px' }}>
                    <option value="sedentario">🛌🏼 Sedentario (Oficina)</option>
                    <option value="moderado">🏋🏼 Moderado (3-5 d/sem)</option>
                    <option value="activo">🚴🏼 Activo (6-7 d/sem)</option>
                    <option value="elite">⚡ Militar / Élite (Atleta)</option>
                  </select>
                </div>
              </div>

              {/* Fila 3: Objetivo */}
              <div style={{ marginBottom: '16px' }}>
                <label style={{ fontSize: '0.5rem', color: 'var(--white-dim)', display: 'block', marginBottom: '4px' }}>OBJETIVO DE SOBERANÍA</label>
                <select value={objetivo} onChange={e => setObjetivo(e.target.value)}
                  className="input-luxury" style={{ padding: '8px', background: 'var(--black-void)', color: '#fff', height: '34px' }}>
                  <option value="definicion">📉 Definición Estoica (Déficit -500 kcal)</option>
                  <option value="mantenimiento">⚖️ Mantenimiento Soberano</option>
                  <option value="volumen">📈 Volumen Limpio (Superávit +500 kcal)</option>
                </select>
              </div>

              {/* Botón de envío */}
              <button type="submit" className="btn-gold" style={{ width: '100%', padding: '12px', fontSize: '0.72rem', fontWeight: 900 }}>
                📊 CALCULAR Y APLICAR COMBUSTIBLE GOAT
              </button>
            </form>
          )}
        </div>
      )}

      {/* ── SELECTOR DE CATEGORÍA DE COMIDA (DESAYUNO, ALMUERZO...) ── */}
      <div className="subtab-container" style={{ marginBottom: '16px' }}>
        {Object.keys(recipes).map(cat => (
          <button key={cat} onClick={() => setSelectedCat(cat)}
            style={{
              flexShrink: 0, padding: '8px 12px', borderRadius: 'var(--radius-sm)', cursor: 'pointer',
              fontSize: '0.58rem', fontWeight: 700, letterSpacing: '0.04em', whiteSpace: 'nowrap',
              background: selectedCat === cat ? 'rgba(212,168,83,0.12)' : 'var(--black-card)',
              border: `1px solid ${selectedCat === cat ? 'var(--gold-mid)' : 'var(--black-border)'}`,
              color: selectedCat === cat ? 'var(--gold-mid)' : 'var(--white-dim)',
              transition: 'all 0.2s',
            }}>
            {CAT_EMOJIS[cat]} {cat}
          </button>
        ))}
      </div>

      {/* ── MOSTRAR RECETAS DISPONIBLES EN TIEMPO REAL ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' }}>
        {filteredRecipes.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '20px', background: 'var(--black-card)', border: '1px solid var(--black-border)', borderRadius: 'var(--radius-md)', color: 'var(--white-dim)' }}>
            <Heart size={20} style={{ margin: '0 auto 8px', opacity: 0.2 }} />
            <p style={{ fontSize: '0.72rem' }}>{VOICE.empty_foods_filter}</p>
          </div>
        ) : (
          filteredRecipes.map((item) => (
            <div key={item.id} style={{
              background: 'var(--black-card)', borderRadius: 'var(--radius-md)',
              border: '1px solid var(--black-border)', padding: '14px',
              transition: 'border-color 0.2s',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                    <p style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--white-soft)' }}>{item.name}</p>
                    
                    {/* Badge de Patología/Condición Física */}
                    {item.pathology && (() => {
                      const pStyle =
                        item.pathology.includes("Hipertensión") ? { bg: 'rgba(251,113,133,0.1)', border: '#FB718555', color: '#FB7185', icon: '🩺 ' } :
                        item.pathology.includes("Diabetes") ? { bg: 'rgba(212,168,83,0.12)', border: '#D4A85355', color: 'var(--gold-mid)', icon: '🩸 ' } :
                        item.pathology.includes("Celíaco") ? { bg: 'rgba(16,185,129,0.1)', border: '#10B98155', color: '#10B981', icon: '🌾 ' } :
                        item.pathology.includes("Jing") ? { bg: 'rgba(243,217,164,0.12)', border: '#F3D9A455', color: '#F3D9A4', icon: '🦴 ' } :
                        { bg: 'rgba(56,189,248,0.1)', border: '#38BDF855', color: '#38BDF8', icon: '⚡ ' };
                      return (
                        <span style={{
                          fontSize: '0.52rem',
                          fontWeight: 900,
                          background: pStyle.bg,
                          border: `1px solid ${pStyle.border}`,
                          color: pStyle.color,
                          padding: '1px 6px',
                          borderRadius: '99px'
                        }}>
                          {pStyle.icon}{item.pathology.split(" (")[0]}
                        </span>
                      );
                    })()}
                  </div>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.65rem', fontFamily: 'var(--font-mono)', color: 'var(--gold-mid)', fontWeight: 600 }}>{item.cal} kcal</span>
                    <span style={{ fontSize: '0.5rem', color: 'var(--white-dim)' }}>•</span>
                    <span style={{ fontSize: '0.65rem', fontFamily: 'var(--font-mono)', color: '#A78BFA', fontWeight: 600 }}>{item.prot}g prot</span>
                  </div>
                </div>
                
                <div style={{ display: 'flex', gap: '6px' }}>
                  {/* Botón de Editar */}
                  <button onClick={() => handleOpenEditor(item)}
                    style={{
                      width: '32px', height: '32px', borderRadius: 'var(--radius-sm)',
                      background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)',
                      color: 'var(--white-dim)', cursor: 'pointer', display: 'flex',
                      alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s',
                    }}>
                    ⚙️
                  </button>
                  {/* Botón de Eliminar */}
                  <button onClick={() => handleDeleteRecipe(item.id)}
                    style={{
                      width: '32px', height: '32px', borderRadius: 'var(--radius-sm)',
                      background: 'rgba(251,113,133,0.05)', border: '1px solid rgba(251,113,133,0.15)',
                      color: '#FB7185', cursor: 'pointer', display: 'flex',
                      alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s',
                    }}>
                    <Trash2 size={12} />
                  </button>
                  {/* Botón de Registrar Ingesta */}
                  <button onClick={() => handleRegister(item)}
                    style={{
                      width: '38px', height: '32px', borderRadius: 'var(--radius-sm)',
                      background: 'var(--gold-gradient)', border: 'none',
                      color: '#000', cursor: 'pointer', display: 'flex',
                      alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s',
                    }}>
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              {/* Preparación Expandible */}
              <button onClick={() => setExpanded(expanded === item.id ? null : item.id)}
                style={{
                  marginTop: '10px', background: 'none', border: 'none', cursor: 'pointer',
                  color: 'var(--gold-deep)', fontSize: '0.6rem', fontWeight: 700, letterSpacing: '0.06em',
                  display: 'flex', alignItems: 'center', gap: '4px', padding: 0,
                }}>
                {expanded === item.id ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                {expanded === item.id ? 'OCULTAR DETALLE' : 'VER RECETA Y RECOMENDACIÓN'}
              </button>
              {expanded === item.id && (
                <div className="animate-fadeIn" style={{
                  marginTop: '8px', padding: '10px 12px', background: 'rgba(212,168,83,0.04)',
                  borderRadius: 'var(--radius-sm)', borderLeft: '3px solid var(--gold-deep)',
                }}>
                  <p style={{ fontSize: '0.78rem', color: 'var(--white-soft)', lineHeight: 1.6, marginBottom: '6px' }}>{item.recipe}</p>
                  <p style={{ fontSize: '0.65rem', color: 'var(--gold-mid)', fontWeight: 500 }}>
                    💡 <em>Recomendación de RTG: Masticar lentamente e hidratarse adecuadamente 20 minutos después.</em>
                  </p>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* ── GRÁFICO DE BARRAS DE CARGA CALÓRICA DIARIA ── */}
      <div style={{ background: 'var(--black-card)', borderRadius: 'var(--radius-md)', border: '1px solid var(--black-border)', padding: '16px', marginBottom: '18px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <Flame size={14} color="var(--gold-mid)" />
          <span style={{ fontSize: '0.6rem', fontWeight: 900, letterSpacing: '0.1em', color: 'var(--gold-mid)' }}>CARGA CALÓRICA DEL DÍA</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height: '110px', gap: '4px' }}>
          {chartData.map((data, idx) => {
            const barH = Math.max((data.cals / maxChartCal) * 100, 4);
            const hasData = data.cals > 0;
            return (
              <div key={idx} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                {hasData && <span style={{ fontSize: '0.5rem', fontFamily: 'var(--font-mono)', color: 'var(--gold-mid)', fontWeight: 600 }}>{data.cals}</span>}
                <div style={{
                  width: '100%', height: '60px', background: 'rgba(255,255,255,0.03)',
                  borderRadius: 'var(--radius-xs) var(--radius-xs) 0 0', position: 'relative', overflow: 'hidden',
                }}>
                  <div style={{
                    position: 'absolute', bottom: 0, left: 0, right: 0,
                    height: barH + '%',
                    background: hasData ? 'linear-gradient(to top, var(--gold-deep), var(--gold-mid))' : 'rgba(255,255,255,0.04)',
                    borderRadius: 'var(--radius-xs) var(--radius-xs) 0 0', transition: 'height 0.5s ease',
                  }} />
                </div>
                <span style={{ fontSize: '0.85rem' }}>{data.emoji}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── DASHBOARD SEMANAL DE NUTRICIÓN ── */}
      <div style={{ background: isLight ? 'rgba(255,255,255,0.7)' : 'var(--black-card)', borderRadius: 'var(--radius-md)', border: isLight ? '1px solid rgba(164,120,42,0.2)' : '1px solid var(--black-border)', padding: '16px', marginBottom: '18px' }}>
        <button
          onClick={() => setShowDashboard(!showDashboard)}
          style={{
            display: 'flex', width: '100%', justifyContent: 'space-between', alignItems: 'center',
            background: 'none', border: 'none', cursor: 'pointer', padding: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <BarChart3 size={14} color={isLight ? '#8C6616' : 'var(--gold-mid)'} />
            <span style={{ fontSize: '0.6rem', fontWeight: 900, letterSpacing: '0.1em', color: isLight ? '#8C6616' : 'var(--gold-mid)' }}>DASHBOARD SEMANAL</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.55rem', fontFamily: 'var(--font-mono)', color: isLight ? '#665544' : 'var(--white-dim)' }}>
              {weeklyStats.daysTracked}/7 días
            </span>
            {showDashboard ? <ChevronUp size={14} color={isLight ? '#8C6616' : 'var(--gold-mid)'} /> : <ChevronDown size={14} color={isLight ? '#8C6616' : 'var(--gold-mid)'} />}
          </div>
        </button>

        {showDashboard && (
          <div className="animate-fadeIn" style={{ marginTop: '16px' }}>
            {/* KPI Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginBottom: '16px' }}>
              <div style={{
                background: isLight ? 'rgba(212,168,83,0.08)' : 'rgba(212,168,83,0.06)',
                borderRadius: 'var(--radius-sm)', padding: '12px 10px', textAlign: 'center',
                border: isLight ? '1px solid rgba(164,120,42,0.2)' : '1px solid rgba(212,168,83,0.15)',
              }}>
                <p style={{ fontSize: '0.48rem', fontWeight: 800, letterSpacing: '0.08em', color: isLight ? '#8C6616' : 'var(--gold-mid)', marginBottom: '4px' }}>AVG KCAL</p>
                <p style={{ fontSize: '1.1rem', fontWeight: 900, fontFamily: 'var(--font-mono)', color: isLight ? '#7A570C' : 'var(--gold-light)', margin: 0 }}>{weeklyStats.avgCals.toLocaleString()}</p>
              </div>
              <div style={{
                background: isLight ? 'rgba(167,139,250,0.06)' : 'rgba(167,139,250,0.06)',
                borderRadius: 'var(--radius-sm)', padding: '12px 10px', textAlign: 'center',
                border: isLight ? '1px solid rgba(167,139,250,0.2)' : '1px solid rgba(167,139,250,0.15)',
              }}>
                <p style={{ fontSize: '0.48rem', fontWeight: 800, letterSpacing: '0.08em', color: '#A78BFA', marginBottom: '4px' }}>AVG PROT</p>
                <p style={{ fontSize: '1.1rem', fontWeight: 900, fontFamily: 'var(--font-mono)', color: '#A78BFA', margin: 0 }}>{weeklyStats.avgProt}g</p>
              </div>
              <div style={{
                background: isLight ? 'rgba(16,185,129,0.06)' : 'rgba(16,185,129,0.06)',
                borderRadius: 'var(--radius-sm)', padding: '12px 10px', textAlign: 'center',
                border: isLight ? '1px solid rgba(16,185,129,0.2)' : '1px solid rgba(16,185,129,0.15)',
              }}>
                <p style={{ fontSize: '0.48rem', fontWeight: 800, letterSpacing: '0.08em', color: '#10B981', marginBottom: '4px' }}>RACHA</p>
                <p style={{ fontSize: '1.1rem', fontWeight: 900, fontFamily: 'var(--font-mono)', color: '#10B981', margin: 0 }}>
                  {weeklyStats.streak}🔥
                </p>
              </div>
            </div>

            {/* Weekly Bar Chart */}
            <div style={{ marginBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
                <Calendar size={12} color={isLight ? '#665544' : 'var(--white-dim)'} />
                <span style={{ fontSize: '0.52rem', fontWeight: 700, color: isLight ? '#665544' : 'var(--white-dim)', letterSpacing: '0.06em' }}>ÚLTIMOS 7 DÍAS — CALORÍAS</span>
                {weeklyStats.trend === 'up' && <TrendingUp size={12} color="#10B981" />}
                {weeklyStats.trend === 'down' && <TrendingDown size={12} color="#FB7185" />}
              </div>
              {(() => {
                const maxWeekCal = Math.max(...weeklyData.map(d => d.cals), metas.calorias, 1);
                return (
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: '4px', height: '90px' }}>
                    {weeklyData.map((day, idx) => {
                      const barH = day.cals > 0 ? Math.max((day.cals / maxWeekCal) * 100, 5) : 3;
                      const metaLineH = (metas.calorias / maxWeekCal) * 100;
                      const overMeta = day.cals > metas.calorias;
                      const atMeta = day.cals >= metas.calorias * 0.9 && day.cals <= metas.calorias;
                      return (
                        <div key={idx} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', position: 'relative' }}>
                          {day.cals > 0 && (
                            <span style={{ fontSize: '0.42rem', fontFamily: 'var(--font-mono)', color: isLight ? '#665544' : 'var(--white-dim)', fontWeight: 600 }}>
                              {day.cals >= 1000 ? `${(day.cals/1000).toFixed(1)}k` : day.cals}
                            </span>
                          )}
                          <div style={{ width: '100%', height: '60px', position: 'relative', borderRadius: 'var(--radius-xs)', overflow: 'hidden', background: isLight ? 'rgba(0,0,0,0.03)' : 'rgba(255,255,255,0.03)' }}>
                            {/* Meta line */}
                            <div style={{
                              position: 'absolute', bottom: `${metaLineH}%`, left: 0, right: 0,
                              height: '1px', borderTop: `1px dashed ${isLight ? 'rgba(164,120,42,0.3)' : 'rgba(212,168,83,0.25)'}`, zIndex: 1,
                            }} />
                            {/* Bar */}
                            <div style={{
                              position: 'absolute', bottom: 0, left: '15%', right: '15%',
                              height: `${barH}%`,
                              background: day.cals === 0 ? (isLight ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.04)')
                                : overMeta ? 'linear-gradient(to top, #FB7185, #FDA4AF)'
                                : atMeta ? 'linear-gradient(to top, #10B981, #6EE7B7)'
                                : isLight ? 'linear-gradient(to top, #B8860B, #D4A853)'
                                : 'linear-gradient(to top, #9A7426, #D4A853)',
                              borderRadius: 'var(--radius-xs) var(--radius-xs) 0 0',
                              transition: 'height 0.5s ease',
                              boxShadow: day.isToday && day.cals > 0 ? `0 0 8px ${overMeta ? 'rgba(251,113,133,0.4)' : atMeta ? 'rgba(16,185,129,0.4)' : 'rgba(212,168,83,0.3)'}` : 'none',
                            }} />
                          </div>
                          <span style={{
                            fontSize: '0.48rem', fontWeight: day.isToday ? 900 : 600,
                            color: day.isToday ? (isLight ? '#7A570C' : 'var(--gold-light)') : (isLight ? '#665544' : 'var(--white-dim)'),
                          }}>
                            {day.label}
                          </span>
                          <span style={{ fontSize: '0.4rem', color: isLight ? '#999' : 'rgba(255,255,255,0.3)' }}>{day.date}</span>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '8px', justifyContent: 'center' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.45rem', color: isLight ? '#665544' : 'var(--white-dim)' }}>
                  <span style={{ width: '8px', height: '3px', borderRadius: '1px', background: isLight ? '#B8860B' : '#D4A853', display: 'inline-block' }} /> Bajo meta
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.45rem', color: isLight ? '#665544' : 'var(--white-dim)' }}>
                  <span style={{ width: '8px', height: '3px', borderRadius: '1px', background: '#10B981', display: 'inline-block' }} /> En meta
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.45rem', color: isLight ? '#665544' : 'var(--white-dim)' }}>
                  <span style={{ width: '8px', height: '3px', borderRadius: '1px', background: '#FB7185', display: 'inline-block' }} /> Sobre meta
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.45rem', color: isLight ? '#665544' : 'var(--white-dim)' }}>
                  <span style={{ width: '8px', height: '1px', borderTop: '1px dashed', display: 'inline-block' }} /> Meta
                </span>
              </div>
            </div>

            {/* Protein weekly mini-bars */}
            <div style={{
              background: isLight ? 'rgba(167,139,250,0.04)' : 'rgba(167,139,250,0.04)',
              borderRadius: 'var(--radius-sm)', padding: '12px', marginBottom: '8px',
              border: isLight ? '1px solid rgba(167,139,250,0.15)' : '1px solid rgba(167,139,250,0.1)',
            }}>
              <span style={{ fontSize: '0.5rem', fontWeight: 800, letterSpacing: '0.08em', color: '#A78BFA', marginBottom: '8px', display: 'block' }}>PROTEÍNA SEMANAL (g)</span>
              <div style={{ display: 'flex', gap: '4px', alignItems: 'flex-end', height: '40px' }}>
                {(() => {
                  const maxProt = Math.max(...weeklyData.map(d => d.prot), metas.proteina, 1);
                  return weeklyData.map((day, idx) => {
                    const barH = day.prot > 0 ? Math.max((day.prot / maxProt) * 100, 5) : 3;
                    return (
                      <div key={idx} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
                        {day.prot > 0 && <span style={{ fontSize: '0.4rem', fontFamily: 'var(--font-mono)', color: '#A78BFA' }}>{day.prot}</span>}
                        <div style={{
                          width: '70%', height: `${barH}%`, minHeight: '2px',
                          background: day.prot === 0 ? (isLight ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.04)')
                            : day.prot >= metas.proteina ? 'linear-gradient(to top, #7C3AED, #A78BFA)'
                            : 'linear-gradient(to top, #A78BFA55, #A78BFA)',
                          borderRadius: '2px 2px 0 0', transition: 'height 0.5s ease',
                        }} />
                      </div>
                    );
                  });
                })()}
              </div>
            </div>

            {/* Weekly total */}
            <div style={{ textAlign: 'center', padding: '8px 0', fontSize: '0.55rem', color: isLight ? '#665544' : 'var(--white-dim)' }}>
              Total semanal: <strong style={{ color: isLight ? '#7A570C' : 'var(--gold-light)', fontFamily: 'var(--font-mono)' }}>{weeklyStats.totalWeekCals.toLocaleString()}</strong> kcal
            </div>
          </div>
        )}
      </div>

      {/* ── REGISTRO DIARIO / HISTORIAL DE INGESTA DE HOY ── */}
      <div style={{ background: 'var(--black-card)', borderRadius: 'var(--radius-md)', border: '1px solid var(--black-border)', padding: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Target size={14} color="var(--gold-mid)" />
            <span style={{ fontSize: '0.6rem', fontWeight: 700, letterSpacing: '0.1em', color: 'var(--gold-mid)' }}>REGISTRO DE INGESTA DE HOY</span>
          </div>
          <span style={{ fontSize: '0.6rem', fontFamily: 'var(--font-mono)', color: 'var(--white-dim)' }}>{foodData.length} consumidos</span>
        </div>

        {foodData.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--white-dim)' }}>
            <Flame size={28} style={{ margin: '0 auto 8px', opacity: 0.2 }} />
            <p style={{ fontSize: '0.78rem' }}>{VOICE.empty_fuel_today}</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '280px', overflowY: 'auto' }}>
            {foodData.map(f => (
              <div key={f.id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '10px 12px', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-sm)',
                borderLeft: '3px solid var(--gold-deep)',
              }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--white-soft)', marginBottom: '2px' }}>{f.name}</p>
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.58rem', fontFamily: 'var(--font-mono)', color: 'var(--gold-mid)' }}>{f.cal} kcal</span>
                    <span style={{ fontSize: '0.58rem', fontFamily: 'var(--font-mono)', color: '#A78BFA' }}>{f.prot}g</span>
                    <span style={{ fontSize: '0.5rem', color: 'var(--white-dim)', background: 'rgba(255,255,255,0.05)', padding: '1px 6px', borderRadius: '99px' }}>{f.category}</span>
                    <span style={{ fontSize: '0.5rem', color: 'var(--white-dim)' }}>{f.timestamp}</span>
                  </div>
                </div>
                <button onClick={() => handleDeleteIngesta(f.id)}
                  style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.2)', cursor: 'pointer', padding: '4px', flexShrink: 0 }}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
