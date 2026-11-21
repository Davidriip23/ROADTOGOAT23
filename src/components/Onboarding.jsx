import React, { useState, useEffect, useRef } from 'react';
import { Check, Plus, X, Pencil, ChevronRight, Sparkles, Shield, Key } from 'lucide-react';
import { t } from '../data/translations.js';
import { getStorageItem, setStorageItem } from '../hooks/useRTGStorage.js';
import { habitCatalog, categoriesMap } from '../data/habitCatalog.js';

const mapOnboardingIdToCatalogId = (id) => {
  if (id === 'p_gratitud') return 'h0_gratitud';
  if (id === 'p_5am') return 'h0_5am';
  if (id === 'p_hidratacion') return 'h1';
  if (id === 'p_respiracion') return 'h2';
  if (id === 'p_dopamina') return 'h3';
  if (id === 'p_calibracion') return 'h4';
  if (id === 'p_deepwork') return 'h5';
  if (id === 'p_finanzas') return 'h6';
  if (id === 'p_fuel') return 'p_fuel';
  if (id === 'p_imperio') return 'h8';
  if (id === 'p_fisico') return 'h9';
  if (id === 'p_goat') return 'h10';
  if (id === 'p_lectura') return 'p_lectura';
  if (id === 'p_journaling') return 'p_journaling';
  if (id === 'p_coldshower') return 'p_coldshower';
  if (id === 'p_nophone') return 'p_nophone';
  return id;
};

const PRESET_HABITS = [
  // 🧠 Mente & Espíritu (5)
  { id: 'p_gratitud',    icon: '🙏🏼', name: 'Gratitud Divina (AM/PM)',         cat: 'Mente & Espíritu', catKey: 'mind' },
  { id: 'p_calibracion', icon: '👁️', name: 'Calibración Mental & Visión',    cat: 'Mente & Espíritu', catKey: 'mind' },
  { id: 'p_lectura',     icon: '📖',  name: 'Lectura Diaria (30 min)',        cat: 'Mente & Espíritu', catKey: 'mind' },
  { id: 'p_journaling',  icon: '✍🏼',  name: 'Journaling / Auditoría Mental', cat: 'Mente & Espíritu', catKey: 'mind' },
  { id: 'p_nophone',     icon: '📵',  name: 'Sin Teléfono 1h al despertar',  cat: 'Mente & Espíritu', catKey: 'mind' },
  
  // 🏋️ Cuerpo & Fisiología (5)
  { id: 'p_hidratacion', icon: '🌊',  name: 'Hidratación Cognitiva (3L)',     cat: 'Cuerpo & Fisiología', catKey: 'body' },
  { id: 'p_respiracion', icon: '🌬️', name: 'Protocolo Respiratorio',         cat: 'Cuerpo & Fisiología', catKey: 'body' },
  { id: 'p_fisico',      icon: '🏋🏼', name: 'Físico Espartano / Fuerza',      cat: 'Cuerpo & Fisiología', catKey: 'body' },
  { id: 'p_coldshower',  icon: '🧊',  name: 'Ducha Fría / Exposición',       cat: 'Cuerpo & Fisiología', catKey: 'body' },
  { id: 'p_fuel',        icon: '🥗',  name: 'Nutrición Limpia (0 Azúcar)',   cat: 'Cuerpo & Fisiología', catKey: 'body' },
  
  // 👑 Imperio & Legado (5)
  { id: 'p_deepwork',    icon: '🔥',  name: 'Deep Work (2h sin distracción)', cat: 'Imperio & Legado', catKey: 'empire' },
  { id: 'p_5am',         icon: '⚡',  name: 'Club de las 5:00 AM',            cat: 'Imperio & Legado', catKey: 'empire' },
  { id: 'p_dopamina',    icon: '🛡️', name: 'Cero Dopamina Barata',          cat: 'Imperio & Legado', catKey: 'empire' },
  { id: 'p_finanzas',    icon: '💯',  name: 'Inteligencia Financiera (20m)',  cat: 'Imperio & Legado', catKey: 'empire' },
  { id: 'p_imperio',     icon: '✨',  name: 'Construcción de Imperio',        cat: 'Imperio & Legado', catKey: 'empire' },
];

const CORE_HABITS_IDS = [
  'p_gratitud', 'p_hidratacion', 'p_respiracion'
];

const PRESET_EXAMPLES = {
  p_gratitud: "El hombre que agradece al despertar gobierna su mente y atrae abundancia.",
  p_calibracion: "El hombre que calibra su visión antes del caos lidera su propio destino.",
  p_lectura: "El hombre que devora páginas a diario forja sabiduría invencible.",
  p_journaling: "El hombre que audita sus pensamientos en papel domina sus impulsos.",
  p_nophone: "El hombre que no toca su teléfono en la primera hora preserva su soberanía.",
  p_hidratacion: "El hombre que hidrata su templo desde el alba enciende su máxima claridad.",
  p_respiracion: "El hombre que domina su respiración somete la ansiedad y eleva su energía.",
  p_fisico: "El hombre que entrena con rigor forja un cuerpo que no sabe rendirse.",
  p_coldshower: "El hombre que abraza el frío voluntario templa una voluntad de acero.",
  p_fuel: "El hombre que elimina el azúcar y la comida chatarra respeta su biología.",
  p_deepwork: "El hombre que ejecuta sin distracciones construye en 1 año lo que otros en 10.",
  p_5am: "El hombre que conquista el amanecer a las 5 AM ya va 3 horas adelante del mundo.",
  p_dopamina: "El hombre que rechaza la dopamina barata conserva el hambre de grandeza.",
  p_finanzas: "El hombre que vigila cada centavo edifica un imperio financiero libre.",
  p_imperio: "El hombre que trabaja en su visión a diario trasciende y deja un legado."
};

const sanitizeName = (val) => {
  if (typeof val !== 'string') return '';
  // Limpiar etiquetas HTML y caracteres especiales de etiquetas
  let cleaned = val.replace(/<\/?[^>]+(>|$)/g, "").replace(/[<>]/g, "");
  while (cleaned.startsWith('"') && cleaned.endsWith('"')) {
    cleaned = cleaned.slice(1, -1);
  }
  cleaned = cleaned.replace(/\\+/g, '');
  while (cleaned.startsWith('"') && cleaned.endsWith('"')) {
    cleaned = cleaned.slice(1, -1);
  }
  return cleaned.trim();
};

export default function Onboarding({ onComplete }) {
  const [currentScreen, setCurrentScreen] = useState(1);
  const [lang, setLang] = useState(() => getStorageItem('rtg_lang', 'es'));
  const [sovereignNameInput, setSovereignNameInput] = useState(() => sanitizeName(getStorageItem('rtg_sovereign_name', '')));
  
  // Hábitos seleccionados
  const [selectedHabits, setSelectedHabits] = useState(() => {
    return PRESET_HABITS.filter(h => CORE_HABITS_IDS.includes(h.id))
      .map(h => ({ id: h.id, icon: h.icon, name: h.name, custom: false, catKey: h.catKey }));
  });
  
  // Declaraciones de identidad por hábito
  const [identityDeclarations, setIdentityDeclarations] = useState({});
  const [customHabitText, setCustomHabitText] = useState('');
  const [habitCatFilter, setHabitCatFilter] = useState('all');
  const [editingIdentityId, setEditingIdentityId] = useState(null);
  const [hasInitiatedHabits, setHasInitiatedHabits] = useState(false);
  
  // Variables financieras
  const [incomeInput, setIncomeInput] = useState('');
  const [expensesInput, setExpensesInput] = useState('');
  const [currency, setCurrencyState] = useState('COP');

  // Variables de Ikigai
  const [ikigaiAmo, setIkigaiAmo] = useState('');
  const [ikigaiBueno, setIkigaiBueno] = useState('');
  const [ikigaiNecesita, setIkigaiNecesita] = useState('');
  const [ikigaiPagan, setIkigaiPagan] = useState('');
  const [ikigaiProposito, setIkigaiProposito] = useState('');

  // Preferencias generales
  const [selectedTheme, setSelectedTheme] = useState('dark');
  const [clock12h, setClock12h] = useState(false);

  // Estados interactivos para Glosario y OS
  const [activeTerm, setActiveTerm] = useState(null);
  const [activeOSNode, setActiveOSNode] = useState(0);

  const canvasRef = useRef(null);

  const txt = (key) => t(lang, 'onboarding')[key] || '';
  const txtGlobal = (key) => t(lang, 'global')[key] || '';

  const getHabitDisplayName = (preset) => {
    const catalogId = mapOnboardingIdToCatalogId(preset.id);
    const catalogItem = habitCatalog.find(item => item.id === catalogId);
    return catalogItem ? catalogItem.name : preset.name;
  };

  const totalScreens = 6;
  const progressPct = ((currentScreen - 1) / (totalScreens - 1)) * 100;

  const nextScreen = () => {
    if (currentScreen === 1) {
      if (sovereignNameInput.trim().length < 2) return;
      setStorageItem('rtg_sovereign_name', sanitizeName(sovereignNameInput));
    }
    if (currentScreen === 3) { // Pantalla de hábitos
      // Guardar hábitos y declaraciones en localStorage transitoriamente con respaldo por defecto
      const finalIdentities = { ...identityDeclarations };
      selectedHabits.forEach(h => {
        if (!finalIdentities[h.id]) {
          finalIdentities[h.id] = PRESET_EXAMPLES[h.id] || (lang.startsWith('en') ? `The man who practices ${h.name} daily forges his sovereignty.` : `El hombre que practica "${h.name}" a diario forja su propia disciplina.`);
        }
      });
      localStorage.setItem('rtg_custom_habits', JSON.stringify(selectedHabits));
      setStorageItem('rtg_identity_declarations', finalIdentities);
    }
    if (currentScreen === 4) { // Pantalla de finanzas (antes era 5)
      // Guardar financiero
      const inc = parseFloat(incomeInput) || 0;
      const exp = parseFloat(expensesInput) || 0;
      setStorageItem('rtg_pref_currency', currency);
      setStorageItem('rtg_work_hours_per_month', 160);
      
      const initialSources = [{ id: 1, name: 'Trabajo principal', amount: inc, type: 'Trabajo' }];
      setStorageItem('rtg_income_sources', initialSources);
      
      const initialFixed = [{ id: Date.now(), name: 'Gastos vitales', amount: exp, dueDay: 5 }];
      setStorageItem('rtg_balanz_fixed_items', initialFixed);
    }
    if (currentScreen === 5) { // Pantalla de Ikigai (antes era 6)
      // Guardar Ikigai
      const mapObj = {
        amo: ikigaiAmo.trim(),
        bueno: ikigaiBueno.trim(),
        necesita: ikigaiNecesita.trim(),
        pagan: ikigaiPagan.trim(),
        proposito: ikigaiProposito.trim() || `${ikigaiAmo.trim()} + ${ikigaiBueno.trim()}`
      };
      setStorageItem('rtg_ikigai_map', mapObj);
    }
    if (currentScreen === totalScreens) {
      handleEnterApp();
      return;
    }
    setCurrentScreen(prev => prev + 1);
  };

  const prevScreen = () => {
    if (currentScreen === 3 && hasInitiatedHabits) {
      setHasInitiatedHabits(false);
      return;
    }
    if (currentScreen > 1) {
      setCurrentScreen(prev => prev - 1);
    }
  };

  const handleSkip = () => {
    localStorage.setItem('rtg_onboarding_done', '1');
    if (!getStorageItem('rtg_sovereign_name', '')) {
      setStorageItem('rtg_sovereign_name', 'Soberano');
    }
    onComplete({ theme: 'dark', lang: lang, clock: '24h', firstHabit: '' });
  };

  const togglePreset = (preset) => {
    const isCore = CORE_HABITS_IDS.includes(preset.id);
    if (isCore) return; 

    setSelectedHabits(prev => {
      const exists = prev.find(h => h.id === preset.id);
      if (exists) return prev.filter(h => h.id !== preset.id);
      return [...prev, { id: preset.id, icon: preset.icon, name: preset.name, custom: false, catKey: preset.catKey }];
    });
  };

  const addCustomHabit = () => {
    const val = customHabitText.trim();
    if (!val || val.length < 2) return;
    const newId = 'p_custom_' + Date.now();
    setSelectedHabits(prev => [...prev, { id: newId, icon: '⚔️', name: val, custom: true, catKey: 'custom' }]);
    
    // Auto-generar el principio soberano sugerido
    const formattedName = val.charAt(0).toLowerCase() + val.slice(1);
    setIdentityDeclarations(prev => ({
      ...prev,
      [newId]: lang.startsWith('en')
        ? `The man who commits to ${val} daily commands his own destiny.`
        : `El hombre que practica ${formattedName} a diario forja su propia disciplina y destino.`
    }));
    
    setCustomHabitText('');
  };

  const removeHabit = (id) => {
    const isCore = CORE_HABITS_IDS.includes(id);
    if (isCore) return;
    setSelectedHabits(prev => prev.filter(h => h.id !== id));
  };

  const handleEnterApp = () => {
    setStorageItem('rtg_lang', lang);
    setStorageItem('rtg_theme', selectedTheme);
    setStorageItem('rtg_pref_clock24h', !clock12h);
    setStorageItem('rtg_pref_currency', currency);
    localStorage.setItem('rtg_onboarding_done', '1');
    onComplete({
      theme: selectedTheme,
      lang: lang,
      clock: clock12h ? '12h' : '24h',
      firstHabit: selectedHabits.length > 0 ? selectedHabits[0].name : ''
    });
  };

  // Particle background
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W, H, particles = [], animId;
    const resize = () => { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; init(); };
    const init = () => {
      particles = [];
      const count = Math.floor((W * H) / 12000);
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * W, y: Math.random() * H,
          r: Math.random() * 1.6 + 0.3,
          dx: (Math.random() - 0.5) * 0.15, dy: (Math.random() - 0.5) * 0.15,
          opacity: Math.random() * 0.45 + 0.1
        });
      }
    };
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      particles.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(212,168,83,${p.opacity})`;
        ctx.fill();
        p.x += p.dx; p.y += p.dy;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
      });
      animId = requestAnimationFrame(draw);
    };
    window.addEventListener('resize', resize);
    resize(); draw();
    return () => { window.removeEventListener('resize', resize); cancelAnimationFrame(animId); };
  }, []);

  // Formateador de moneda en tiempo real para el onboarding
  const formatCurrency = (val) => {
    const formats = {
      COP: { locale: 'es-CO', currency: 'COP', digits: 0 },
      EUR: { locale: 'es-ES', currency: 'EUR', digits: 2 },
      USD: { locale: 'en-US', currency: 'USD', digits: 2 }
    };
    const cfg = formats[currency] || formats.USD;
    return new Intl.NumberFormat(cfg.locale, { style: 'currency', currency: cfg.currency, minimumFractionDigits: cfg.digits }).format(val || 0);
  };

  const hourValue = (parseFloat(incomeInput) || 0) / 160;
  const fireGoalVal = (parseFloat(expensesInput) || 0) * 300;

  const renderLexiconText = () => {
    const text = txt('lexicon_text');
    const terms = [
      { key: 'vagal', term: txt('glossary_vagal_term'), tooltip: txt('glossary_vagal_tooltip') },
      { key: 'somatic', term: txt('glossary_somatic_term'), tooltip: txt('glossary_somatic_tooltip') },
      { key: 'desire', term: txt('glossary_desire_term'), tooltip: txt('glossary_desire_tooltip') },
      { key: 'capital', term: txt('glossary_capital_term'), tooltip: txt('glossary_capital_tooltip') }
    ];

    let parts = [{ text: text, isTerm: false }];

    terms.forEach(tInfo => {
      if (!tInfo.term) return;
      const newParts = [];
      parts.forEach(part => {
        if (part.isTerm) {
          newParts.push(part);
        } else {
          const idx = part.text.toLowerCase().indexOf(tInfo.term.toLowerCase());
          if (idx !== -1) {
            const before = part.text.substring(0, idx);
            const match = part.text.substring(idx, idx + tInfo.term.length);
            const after = part.text.substring(idx + tInfo.term.length);
            if (before) newParts.push({ text: before, isTerm: false });
            newParts.push({ text: match, isTerm: true, key: tInfo.key, tooltip: tInfo.tooltip });
            if (after) newParts.push({ text: after, isTerm: false });
          } else {
            newParts.push(part);
          }
        }
      });
      parts = newParts;
    });

    return (
      <p style={{ lineHeight: 1.6, fontSize: '0.82rem', color: 'var(--white-soft)', textAlign: 'left', margin: '8px 0' }}>
        {parts.map((part, i) => {
          if (part.isTerm) {
            const isActive = activeTerm === part.key;
            return (
              <span
                key={i}
                onClick={() => setActiveTerm(isActive ? null : part.key)}
                style={{
                  color: 'var(--gold-mid)',
                  textDecoration: 'underline',
                  textDecorationStyle: 'dashed',
                  cursor: 'pointer',
                  fontWeight: 700,
                  padding: '1px 3px',
                  borderRadius: '4px',
                  background: isActive ? 'rgba(212,168,83,0.15)' : 'transparent',
                  transition: 'all 0.2s',
                  display: 'inline-block'
                }}
              >
                {part.text}
              </span>
            );
          }
          return <span key={i}>{part.text}</span>;
        })}
      </p>
    );
  };

  return (
    <div className="onboarding-outer">
      {/* Particles */}
      <canvas ref={canvasRef} style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, opacity: 0.3 }} />

      {/* Progress bar */}
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, height: '3px', background: 'var(--black-border)', zIndex: 10 }}>
        <div style={{
          height: '100%',
          background: 'var(--gold-gradient-h)',
          width: `${progressPct}%`,
          transition: 'width 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
          boxShadow: '0 0 12px rgba(212,168,83,0.5)'
        }} />
      </div>

      {/* Top logo */}
      <div className="onboarding-header-left">
        <img src="/logo_pwa_ofc.webp" alt="RTG" style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--gold-mid)' }} />
      </div>

      {/* Skip */}
      {currentScreen < totalScreens && (
        <button onClick={handleSkip} className="onboarding-header-right">
          {txt('skip_btn') || 'SALTAR →'}
        </button>
      )}

      {/* Centered card wrapper */}
      <div className="onboarding-inner">
        <div className="onboarding-card">

          {/* ══════════ PANTALLA 1: Identidad & Región ══════════ */}
          {currentScreen === 1 && (
            <div className="animate-scaleIn" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
              <img src="/OPEN_RTG1.webp" alt="RTG" style={{
                width: '80px', height: '80px', borderRadius: '50%', marginBottom: '1rem',
                border: '2px solid var(--gold-mid)',
                boxShadow: '0 0 40px rgba(212,168,83,0.25)',
                objectFit: 'cover',
                animation: 'breatheScale 3s ease-in-out infinite'
              }} />
              <h1 className="display-lg gold-text" style={{ marginBottom: '0.3rem', textTransform: 'uppercase' }}>
                {lang.startsWith('en') ? "The Sovereign's Mirror" : "El Espejo del Soberano"}
              </h1>
              
              <div className="card quote-card" style={{ padding: '1.4rem 1.6rem', marginBottom: '1.2rem', borderColor: 'rgba(212,168,83,0.15)', width: '100%' }}>
                <p className="quote-text" style={{ fontStyle: 'italic', fontSize: '1.15rem', color: 'var(--white-soft)', lineHeight: 1.5, margin: 0 }}>
                  {lang.startsWith('en') 
                    ? '"What version of yourself are you letting die each day you do not act?"'
                    : '"¿Qué versión de ti dejas morir cada día que decides no actuar?"'}
                </p>
              </div>



              {/* Entrada de Nombre */}
              <div style={{ width: '100%', maxWidth: '360px', marginBottom: '1.6rem' }}>
                <input
                  type="text"
                  value={sovereignNameInput}
                  onChange={e => setSovereignNameInput(e.target.value)}
                  placeholder={lang.startsWith('en') ? 'Your name...' : 'Introduce tu nombre o alias...'}
                  maxLength={18}
                  className="input-luxury"
                  style={{ textAlign: 'center', fontSize: '1.2rem', padding: '10px 14px' }}
                />
              </div>

              <button
                className="btn-gold"
                onClick={nextScreen}
                disabled={sovereignNameInput.trim().length < 2}
                style={{ width: '100%', maxWidth: '280px', opacity: sovereignNameInput.trim().length >= 2 ? 1 : 0.4 }}
              >
                {lang.startsWith('en') ? 'SEAL IDENTITY →' : 'SELLAR IDENTIDAD →'}
              </button>

              <div style={{ marginTop: '2.5rem', fontSize: '0.62rem', color: 'var(--white-dim)', opacity: 0.5, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                by Davidrip23
              </div>
            </div>
          )}

          {/* ══════════ PANTALLA 2: El Sistema Operativo ══════════ */}
          {currentScreen === 2 && (
            <div className="animate-fadeUp" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
              <span style={{ fontSize: '2rem', marginBottom: '0.4rem' }}>⚙️</span>
              <h1 className="display-lg gold-text" style={{ marginBottom: '0.2rem', textTransform: 'uppercase' }}>
                {txt('os_title') || 'El Sistema Operativo'}
              </h1>
              <p style={{ color: 'var(--white-dim)', fontSize: '0.75rem', fontStyle: 'italic', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'center' }}>
                {txt('os_subtitle') || '6 módulos. Un solo bucle de soberanía.'}
              </p>
              
              {/* Loop Hexagonal/Circular */}
              <div style={{ margin: '10px 0', position: 'relative', width: '180px', height: '180px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <img
                  src="/logo_pwa_ofc.webp"
                  alt="RTG Logo"
                  style={{
                    position: 'absolute',
                    width: '55px',
                    height: '55px',
                    objectFit: 'cover',
                    borderRadius: '50%',
                    border: '1.5px solid var(--gold-mid)',
                    boxShadow: '0 0 15px rgba(212,168,83,0.3)',
                    zIndex: 1,
                  }}
                />
                <svg viewBox="0 0 200 200" style={{ width: '100%', height: '100%', overflow: 'visible', zIndex: 2 }}>
                  {/* Hexagon connection path */}
                  <polygon
                    points="100,25 165,62.5 165,137.5 100,175 35,137.5 35,62.5"
                    fill="none"
                    stroke="var(--gold-mid)"
                    strokeWidth="1.5"
                    strokeDasharray="4,4"
                    style={{ opacity: 0.5 }}
                  />
                  {/* Nodes */}
                  {[
                    { x: 100, y: 25, icon: '🔮', label: txt('os_node_alchemy'), index: 0 },
                    { x: 165, y: 62.5, icon: '🎯', label: txt('os_node_tracker'), index: 1 },
                    { x: 165, y: 137.5, icon: '⚔️', label: txt('os_node_missions'), index: 2 },
                    { x: 100, y: 175, icon: '📊', label: txt('os_node_dominion'), index: 3 },
                    { x: 35, y: 137.5, icon: '💵', label: txt('os_node_capital'), index: 4 },
                    { x: 35, y: 62.5, icon: '✨', label: txt('os_node_grounding'), index: 5 }
                  ].map(node => {
                    const isSelected = activeOSNode === node.index;
                    return (
                      <g
                        key={node.index}
                        onClick={() => setActiveOSNode(node.index)}
                        style={{ cursor: 'pointer' }}
                      >
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r="18"
                          fill="var(--black-card)"
                          stroke={isSelected ? 'var(--gold-mid)' : 'var(--black-border)'}
                          strokeWidth={isSelected ? 2.5 : 1}
                          style={{
                            transition: 'all 0.25s ease',
                            filter: isSelected ? 'drop-shadow(0 0 8px rgba(212,168,83,0.4))' : 'none'
                          }}
                        />
                        <text
                          x={node.x}
                          y={node.y + 5}
                          textAnchor="middle"
                          fontSize="12"
                          style={{ userSelect: 'none' }}
                        >
                          {node.icon}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Central selected node details */}
              <div className="card" style={{ padding: '14px', width: '100%', minHeight: '80px', borderColor: 'rgba(212,168,83,0.2)', background: 'rgba(212,168,83,0.01)', borderRadius: 'var(--radius-md)', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span style={{ fontSize: '0.62rem', fontWeight: 900, color: 'var(--gold-mid)', letterSpacing: '0.08em', textTransform: 'uppercase', display: 'block' }}>
                  {[
                    txt('os_node_alchemy'),
                    txt('os_node_tracker'),
                    txt('os_node_missions'),
                    txt('os_node_dominion'),
                    txt('os_node_capital'),
                    txt('os_node_grounding')
                  ][activeOSNode]}
                </span>
                <p style={{ fontSize: '0.78rem', color: 'var(--white-soft)', margin: 0, lineHeight: 1.4 }}>
                  {[
                    lang.startsWith('en') ? 'Breathwork, Solfeggio sound stimulations & neuro-somatic shifts.' : 'Ejercicios de respiración guiada, solfeggio y transmutación de estados.',
                    lang.startsWith('en') ? 'Your core habit grid. Mark active discipline and check progress.' : 'Grilla principal de hábitos diarios. Registra tu autodisciplina y avanza.',
                    lang.startsWith('en') ? 'Tactical battle order, daily missions and friction work timer.' : 'Misiones tácticas diarias y temporizador para vencer la procastinación.',
                    lang.startsWith('en') ? 'Calendar, contribution heatmap, and historical performance charts.' : 'Calendario maestro de consistencia, racha soberana y gráficos de desempeño.',
                    lang.startsWith('en') ? 'Asset logs, fixed costs cover calculations, CDTs and compound calculator.' : 'Consola de deudas, gastos fijos y simulador de interés compuesto Babilonia.',
                    lang.startsWith('en') ? 'Emergency somato-sensory reset protocols to shield your streaks.' : 'Módulo de rescate ante impulsos para blindar tu consistencia con agua y respiración.'
                  ][activeOSNode]}
                </p>
              </div>

              <span style={{ fontSize: '0.62rem', color: 'var(--white-dim)', marginTop: '8px', fontStyle: 'italic' }}>
                {txt('os_footer') || 'Cada módulo alimenta al siguiente. No hay fin — solo ascenso.'}
              </span>

              <div style={{ display: 'flex', gap: '8px', width: '100%', marginTop: '1.2rem' }}>
                <button className="btn-ghost" onClick={prevScreen} style={{ flex: 1, padding: '12px' }}>
                  {lang.startsWith('en') ? '← Back' : '← Atrás'}
                </button>
                <button className="btn-gold" onClick={nextScreen} style={{ flex: 2, padding: '12px' }}>
                  {lang.startsWith('en') ? 'PROCEED TO HABITS →' : 'IR A MIS HÁBITOS →'}
                </button>
              </div>
            </div>
          )}

          {/* ══════════ PANTALLA 3 — FASE 1: RITUAL DEL PACTO SOBERANO (FONDO DE CABRA) ══════════ */}
          {currentScreen === 3 && !hasInitiatedHabits && (
            <div className="animate-fadeUp" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', position: 'relative' }}>
              
              {/* Tarjeta Sagrada con la Cabra de Fondo */}
              <div style={{
                position: 'relative',
                width: '100%',
                background: 'radial-gradient(circle at center, rgba(30,24,14,0.95) 0%, rgba(10,10,14,0.99) 100%)',
                border: '1.5px solid rgba(212,168,83,0.45)',
                borderRadius: 'var(--radius-lg)',
                padding: '28px 20px',
                marginBottom: '16px',
                boxShadow: '0 16px 50px rgba(0,0,0,0.85), 0 0 35px rgba(212,168,83,0.18)',
                textAlign: 'center',
                overflow: 'hidden'
              }}>
                {/* 🐐 IMAGEN DE LA CABRA EN EL FONDO (WATERMARK SOBERANO) */}
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  pointerEvents: 'none',
                  zIndex: 0,
                  opacity: 0.16,
                  filter: 'drop-shadow(0 0 35px rgba(212,168,83,0.6))',
                  transform: 'scale(1.2)',
                  transition: 'all 0.5s ease'
                }}>
                  <img 
                    src="/LOGO/logo_goat.png" 
                    alt="RTG GOAT" 
                    style={{ 
                      width: '280px', 
                      height: '280px', 
                      objectFit: 'contain'
                    }} 
                  />
                </div>

                {/* Resplandor Divino */}
                <div style={{
                  position: 'absolute',
                  top: '10%',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: '280px',
                  height: '140px',
                  background: 'radial-gradient(ellipse, rgba(212,168,83,0.25) 0%, transparent 70%)',
                  filter: 'blur(40px)',
                  pointerEvents: 'none',
                  zIndex: 0
                }} />

                {/* CONTENIDO SUPERPUESTO CON TIPOGRAFÍA DE REY */}
                <div style={{ position: 'relative', zIndex: 1 }}>
                  
                  {/* Llama Soberana */}
                  <div style={{ fontSize: '2.2rem', marginBottom: '4px', filter: 'drop-shadow(0 2px 10px rgba(212,168,83,0.6))' }}>
                    🔥
                  </div>

                  <span style={{
                    fontFamily: "var(--font-ui)",
                    fontSize: '0.65rem',
                    fontWeight: 800,
                    color: 'var(--gold-mid)',
                    letterSpacing: '0.18em',
                    textTransform: 'uppercase',
                    display: 'block',
                    marginBottom: '4px'
                  }}>
                    {lang.startsWith('en') ? 'RITUAL OF INITIATION • SOVEREIGN OATH' : 'RITUAL DE INICIACIÓN • EL PACTO SOBERANO'}
                  </span>

                  <h2 className="display-lg gold-text" style={{
                    fontFamily: "var(--font-ui)",
                    fontSize: '1.45rem',
                    fontWeight: 900,
                    margin: '0 0 14px',
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase'
                  }}>
                    {lang.startsWith('en') ? 'The Silent Forge' : 'La Forja Silenciosa'}
                  </h2>

                  {/* Relato en Tipografía Oficial DM Sans */}
                  <div style={{
                    fontFamily: "var(--font-ui)",
                    fontSize: '0.86rem',
                    color: '#FAF4EB',
                    lineHeight: 1.6,
                    textAlign: 'justify',
                    padding: '0 4px',
                    marginBottom: '16px',
                    textShadow: '0 1px 4px rgba(0,0,0,0.9)'
                  }}>
                    <p style={{ margin: '0 0 10px' }}>
                      {lang.startsWith('en') 
                        ? 'At 5:00 AM the world still sleeps. Nobody sees the man putting his phone away, drinking water, and taking a deep breath when his biology begs for comfort. Nobody watches him read 20 pages while the masses chase cheap dopamine.'
                        : 'A las 5:00 AM el mundo aún duerme. Nadie ve al hombre que aparta el teléfono, que bebe agua y respira hondo cuando su mente suplica comodidad. Nadie lo observa leer 20 páginas mientras la masa persigue dopamina barata.'}
                    </p>
                    <p style={{ margin: '0 0 10px' }}>
                      {lang.startsWith('en')
                        ? 'He was not born with superhuman luck or talent: he understood that empires are erected through a thousand quiet victories when no spotlight is on.'
                        : 'Ese hombre no nació con suerte ni talento sobrehumano: comprendió que los imperios se levantan en mil pequeñas victorias invisibles cuando nadie está mirando.'}
                    </p>
                    <p style={{ margin: '0' }}>
                      {lang.startsWith('en')
                        ? 'Years later, crowds will call his mastery "luck". Only he knows that his sole secret was the steel of the daily habits he forged in silence.'
                        : 'Años después, la multitud llamará a su maestría "suerte". Solo él sabe que su único secreto fueron los hábitos que forjó en silencio.'}
                    </p>
                  </div>

                  {/* Voto Sagrado */}
                  <div style={{
                    background: 'rgba(212,168,83,0.09)',
                    border: '1px solid rgba(212,168,83,0.35)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '10px 14px',
                    marginBottom: '12px'
                  }}>
                    <p style={{
                      fontFamily: "var(--font-ui)",
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      color: 'var(--gold-light)',
                      margin: 0,
                      letterSpacing: '0.04em',
                      textTransform: 'uppercase',
                      lineHeight: 1.4
                    }}>
                      {lang.startsWith('en')
                        ? '⚔️ "A habit is not a chore. It is a daily oath to your highest version."'
                        : '⚔️ "Un hábito no es una tarea. Es un juramento diario con tu versión más elevada."'}
                    </p>
                  </div>

                  <span style={{
                    fontFamily: "var(--font-ui)",
                    fontSize: '0.58rem',
                    color: 'var(--gold-mid)',
                    letterSpacing: '0.12em',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    display: 'block'
                  }}>
                    — Códice Imperial RTG —
                  </span>
                </div>
              </div>

              {/* Botones de Acción del Ritual */}
              <div style={{ display: 'flex', gap: '8px', width: '100%', marginBottom: '1.5rem' }}>
                <button className="btn-ghost" onClick={prevScreen} style={{ flex: 1, padding: '14px', fontSize: '0.72rem', fontFamily: 'var(--font-ui)', fontWeight: 700 }}>
                  {lang.startsWith('en') ? '← Back' : '← Atrás'}
                </button>
                <button 
                  className="btn-gold card-glow" 
                  onClick={() => setHasInitiatedHabits(true)} 
                  style={{ 
                    flex: 2.2, 
                    padding: '14px', 
                    fontSize: '0.72rem', 
                    fontWeight: 800,
                    letterSpacing: '0.05em',
                    fontFamily: "var(--font-ui)"
                  }}
                >
                  {lang.startsWith('en') ? '⚜️ SEAL PACT & CHOOSE HABITS →' : '⚜️ ASUMO EL PACTO & ELIJO MIS HÁBITOS →'}
                </button>
              </div>
            </div>
          )}

          {/* ══════════ PANTALLA 3 — FASE 2: SELECCIÓN CONSCIENTE DE HÁBITOS ══════════ */}
          {currentScreen === 3 && hasInitiatedHabits && (
            <div className="animate-fadeUp" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
              
              {/* Badge Superior de Pacto Activo */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                width: '100%',
                padding: '6px 14px',
                background: 'rgba(212,168,83,0.08)',
                border: '1px solid rgba(212,168,83,0.28)',
                borderRadius: '20px',
                marginBottom: '12px'
              }}>
                <span style={{ fontFamily: "var(--font-ui)", fontSize: '0.62rem', fontWeight: 800, color: 'var(--gold-light)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  ⚜️ {lang.startsWith('en') ? 'SOVEREIGN PACT ACTIVE' : 'PACTO SOBERANO ACTIVO'}
                </span>
                <button 
                  type="button" 
                  onClick={() => setHasInitiatedHabits(false)} 
                  style={{ background: 'none', border: 'none', color: 'var(--gold-mid)', fontSize: '0.58rem', fontWeight: 800, cursor: 'pointer', textDecoration: 'underline', fontFamily: 'var(--font-ui)' }}
                >
                  {lang.startsWith('en') ? '📜 Re-read Oath' : '📜 Releer Manifiesto'}
                </button>
              </div>

              <span style={{ fontSize: '2rem', marginBottom: '0.3rem' }}>⚔️</span>
              <h1 className="display-lg gold-text" style={{ marginBottom: '0.2rem', textTransform: 'uppercase', fontFamily: "var(--font-ui)" }}>
                {lang.startsWith('en') ? 'Arsenal & Identity' : 'Arsenal e Identidad'}
              </h1>
              <p style={{ color: 'var(--white-dim)', fontSize: '0.75rem', fontStyle: 'italic', marginBottom: '0.8rem', textAlign: 'center' }}>
                {lang.startsWith('en')
                  ? 'Consciously choose your daily disciplines and seal your identity.'
                  : 'Elige conscientemente tus disciplinas diarias y consagra tu identidad.'}
              </p>

              {/* 🏷️ FILTROS DE CATEGORÍA POR CHIPS */}
              <div style={{ display: 'flex', gap: '6px', width: '100%', overflowX: 'auto', paddingBottom: '4px', marginBottom: '8px', WebkitOverflowScrolling: 'touch' }}>
                {[
                  { key: 'all', label: lang.startsWith('en') ? '⚡ All' : '⚡ Todos' },
                  { key: 'mind', label: lang.startsWith('en') ? '🧠 Mind' : '🧠 Mente & Espíritu' },
                  { key: 'body', label: lang.startsWith('en') ? '🏋️ Body' : '🏋️ Cuerpo & Fisiología' },
                  { key: 'empire', label: lang.startsWith('en') ? '🔥 Empire' : '🔥 Imperio & Legado' },
                ].map(cat => (
                  <button
                    type="button"
                    key={cat.key}
                    onClick={() => setHabitCatFilter(cat.key)}
                    style={{
                      background: habitCatFilter === cat.key ? 'var(--gold-gradient)' : 'rgba(255,255,255,0.03)',
                      border: habitCatFilter === cat.key ? 'none' : '1px solid var(--black-border)',
                      color: habitCatFilter === cat.key ? '#000' : 'var(--white-dim)',
                      borderRadius: '20px',
                      padding: '3px 10px',
                      fontSize: '0.58rem',
                      fontWeight: 800,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      boxShadow: habitCatFilter === cat.key ? '0 2px 10px rgba(212,168,83,0.3)' : 'none',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* List of habits (Sleek & Dynamic) */}
              <div className="habit-list-scroll" style={{
                width: '100%', maxHeight: '250px', overflowY: 'auto',
                display: 'flex', flexDirection: 'column', gap: '6px',
                marginBottom: '0.8rem', paddingRight: '4px'
              }}>
                {PRESET_HABITS.filter(preset => habitCatFilter === 'all' || preset.catKey === habitCatFilter).map(preset => {
                  const isSelected = selectedHabits.some(h => h.id === preset.id);
                  const isCore = CORE_HABITS_IDS.includes(preset.id);
                  const isEditingThis = editingIdentityId === preset.id;
                  const currentDeclaration = identityDeclarations[preset.id] !== undefined ? identityDeclarations[preset.id] : PRESET_EXAMPLES[preset.id];

                  return (
                    <div key={preset.id} className="card" style={{
                      padding: '10px 12px',
                      background: isSelected ? 'rgba(212,168,83,0.03)' : 'var(--black-card)',
                      borderColor: isSelected ? 'var(--gold-mid)' : 'var(--black-border)',
                      display: 'flex', flexDirection: 'column', gap: '6px',
                      textAlign: 'left',
                      boxShadow: isSelected ? '0 0 12px rgba(212,168,83,0.08)' : 'none',
                      transition: 'all 0.2s ease'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '1.1rem' }}>{preset.icon}</span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--white-soft)', display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {getHabitDisplayName(preset)}
                          </span>
                          <span style={{ fontSize: '0.52rem', color: 'var(--white-dim)' }}>
                            {preset.cat}
                          </span>
                        </div>
                        {isCore ? (
                          <span style={{ fontSize: '0.52rem', fontWeight: 900, color: '#000', background: 'var(--gold-mid)', padding: '2px 6px', borderRadius: '4px', whiteSpace: 'nowrap' }}>
                            {txt('locked_badge') || '🔒 CORE'}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => togglePreset(preset)}
                            style={{
                              background: isSelected ? 'rgba(251,113,133,0.1)' : 'rgba(212,168,83,0.12)',
                              border: isSelected ? '1px solid rgba(251,113,133,0.3)' : '1px solid var(--gold-mid)',
                              borderRadius: '6px',
                              padding: '3px 8px', fontSize: '0.58rem', fontWeight: 800,
                              color: isSelected ? '#FB7185' : 'var(--gold-light)', cursor: 'pointer',
                              whiteSpace: 'nowrap'
                            }}
                          >
                            {isSelected ? (lang.startsWith('en') ? '✕ Remove' : '✕ Quitar') : (lang.startsWith('en') ? '+ Forge' : '+ Forjar')}
                          </button>
                        )}
                      </div>

                      {/* Declaración de Identidad Compacta y Dinámica */}
                      {isSelected && (
                        <div className="animate-fadeIn" style={{ borderTop: '1px dashed rgba(212,168,83,0.15)', paddingTop: '5px' }}>
                          {!isEditingThis ? (
                            <div 
                              onClick={() => setEditingIdentityId(preset.id)}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: '6px',
                                background: 'rgba(212,168,83,0.05)',
                                border: '1px solid rgba(212,168,83,0.2)',
                                borderRadius: '6px',
                                padding: '4px 8px',
                                cursor: 'pointer'
                              }}
                              title="Toca para editar este principio"
                            >
                              <span style={{ fontSize: '0.66rem', color: 'var(--gold-light)', fontStyle: 'normal', fontWeight: 500, lineHeight: 1.3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: 'var(--font-ui)' }}>
                                ✨ "{currentDeclaration}"
                              </span>
                              <span style={{ fontSize: '0.52rem', color: 'var(--gold-mid)', fontWeight: 800, opacity: 0.85, flexShrink: 0, fontFamily: 'var(--font-ui)' }}>
                                ✏️ EDITAR
                              </span>
                            </div>
                          ) : (
                            <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                              <input
                                type="text"
                                value={currentDeclaration}
                                onChange={(e) => {
                                  setIdentityDeclarations(prev => ({
                                    ...prev,
                                    [preset.id]: e.target.value
                                  }));
                                }}
                                className="input-luxury"
                                style={{ padding: '4px 8px', height: '24px', fontSize: '0.68rem', flex: 1, fontFamily: 'var(--font-ui)' }}
                                autoFocus
                              />
                              <button
                                type="button"
                                onClick={() => setEditingIdentityId(null)}
                                className="btn-gold"
                                style={{ padding: '2px 8px', fontSize: '0.55rem', fontWeight: 900, borderRadius: '4px', height: '24px', fontFamily: 'var(--font-ui)' }}
                              >
                                LISTO ✓
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Custom habits added by user */}
                {selectedHabits.filter(h => h.custom).map(customHabit => {
                  const isEditingThis = editingIdentityId === customHabit.id;
                  const currentDeclaration = identityDeclarations[customHabit.id] || (lang.startsWith('en') ? `The man who commits to ${customHabit.name} daily commands his destiny.` : `El hombre que practica ${customHabit.name} a diario forja su propia disciplina.`);

                  return (
                    <div key={customHabit.id} className="card" style={{
                      padding: '10px 12px',
                      background: 'rgba(212,168,83,0.03)',
                      borderColor: 'var(--gold-mid)',
                      display: 'flex', flexDirection: 'column', gap: '6px',
                      textAlign: 'left'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '1.1rem' }}>⚔️</span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--white-soft)', display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {customHabit.name}
                          </span>
                          <span style={{ fontSize: '0.52rem', color: 'var(--gold-mid)' }}>Personalizado</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeHabit(customHabit.id)}
                          style={{
                            background: 'rgba(251,113,133,0.1)',
                            border: '1px solid rgba(251,113,133,0.3)',
                            borderRadius: '6px',
                            padding: '3px 8px', fontSize: '0.58rem', fontWeight: 800,
                            color: '#FB7185', cursor: 'pointer'
                          }}
                        >
                          ✕ Quitar
                        </button>
                      </div>

                      {/* Identity Declaration input for custom habit */}
                      <div className="animate-fadeIn" style={{ borderTop: '1px dashed rgba(212,168,83,0.15)', paddingTop: '5px' }}>
                        {!isEditingThis ? (
                          <div 
                            onClick={() => setEditingIdentityId(customHabit.id)}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '6px',
                              background: 'rgba(212,168,83,0.05)',
                              border: '1px solid rgba(212,168,83,0.2)',
                              borderRadius: '6px',
                              padding: '4px 8px',
                              cursor: 'pointer'
                            }}
                            title="Toca para editar este principio"
                          >
                            <span style={{ fontSize: '0.66rem', color: 'var(--gold-light)', fontStyle: 'normal', fontWeight: 500, lineHeight: 1.3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: 'var(--font-ui)' }}>
                              ✨ "{currentDeclaration}"
                            </span>
                            <span style={{ fontSize: '0.52rem', color: 'var(--gold-mid)', fontWeight: 800, opacity: 0.85, flexShrink: 0, fontFamily: 'var(--font-ui)' }}>
                              ✏️ EDITAR
                            </span>
                          </div>
                        ) : (
                          <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                            <input
                              type="text"
                              value={currentDeclaration}
                              onChange={(e) => {
                                setIdentityDeclarations(prev => ({
                                  ...prev,
                                  [customHabit.id]: e.target.value
                                }));
                              }}
                              className="input-luxury"
                              style={{ padding: '4px 8px', height: '24px', fontSize: '0.68rem', flex: 1, fontFamily: 'var(--font-ui)' }}
                              autoFocus
                            />
                            <button
                              type="button"
                              onClick={() => setEditingIdentityId(null)}
                              className="btn-gold"
                              style={{ padding: '2px 8px', fontSize: '0.55rem', fontWeight: 900, borderRadius: '4px', height: '24px', fontFamily: 'var(--font-ui)' }}
                            >
                              LISTO ✓
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Add custom habits */}
              <div style={{ width: '100%', marginBottom: '0.8rem' }}>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <input
                    type="text"
                    value={customHabitText}
                    onChange={e => setCustomHabitText(e.target.value)}
                    placeholder={lang.startsWith('en') ? "Create custom habit..." : "Crear disciplina personalizada..."}
                    className="input-luxury"
                    style={{ height: '32px', padding: '6px 10px', fontSize: '0.72rem' }}
                  />
                  <button
                    type="button"
                    onClick={addCustomHabit}
                    disabled={customHabitText.trim().length < 2}
                    style={{
                      background: customHabitText.trim().length >= 2 ? 'var(--gold-mid)' : 'var(--black-border)',
                      border: 'none', borderRadius: 'var(--radius-md)', width: '32px', height: '32px',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer'
                    }}
                  >
                    <Plus size={16} color="#050507" />
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px', width: '100%', marginTop: '0.4rem' }}>
                <button className="btn-ghost" onClick={prevScreen} style={{ flex: 1, padding: '12px' }}>
                  {lang.startsWith('en') ? '← Back' : '← Atrás'}
                </button>
                <button className="btn-gold" onClick={nextScreen} style={{ flex: 2, padding: '12px' }}>
                  {lang.startsWith('en') ? 'SEAL ARSENAL →' : 'SELLAR ARSENAL →'}
                </button>
              </div>
            </div>
          )}

          {/* ══════════ PANTALLA 4: Imperio Capital ══════════ */}
          {currentScreen === 4 && (
            <div className="animate-fadeUp" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
              <span style={{ fontSize: '2rem', marginBottom: '0.4rem' }}>🏛️</span>
              <h1 className="display-lg gold-text" style={{ marginBottom: '0.2rem', textTransform: 'uppercase', fontFamily: 'var(--font-ui)' }}>
                {lang.startsWith('en') ? 'Capital Empire' : 'Imperio Capital'}
              </h1>
              <p style={{ color: 'var(--white-dim)', fontSize: '0.8rem', fontStyle: 'italic', marginBottom: '1.2rem', textAlign: 'center', fontFamily: 'var(--font-ui)' }}>
                {lang.startsWith('en')
                  ? 'Set your initial income and costs. We calculate your hour value (Life-Hour) offline.'
                  : 'Establece tus ingresos y costos iniciales. Calculamos el valor de tu hora de vida localmente.'}
              </p>

              {/* Currency Selector */}
              <div style={{ width: '100%', marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.62rem', fontWeight: 700, color: 'var(--white-dim)', letterSpacing: '0.08em', marginBottom: '6px', textTransform: 'uppercase', textAlign: 'left' }}>
                  {lang.startsWith('en') ? 'Base Currency' : 'Divisa Base'}
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
                  {['COP', 'EUR', 'USD'].map(curr => (
                    <button
                      key={curr}
                      type="button"
                      onClick={() => setCurrencyState(curr)}
                      style={{
                        padding: '8px 4px',
                        borderRadius: '8px',
                        border: currency === curr ? '1px solid var(--gold-mid)' : '1px solid var(--black-border)',
                        background: currency === curr ? 'rgba(212,168,83,0.1)' : 'var(--black-card)',
                        color: currency === curr ? 'var(--gold-mid)' : 'var(--white-dim)',
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      {curr}
                    </button>
                  ))}
                </div>
              </div>

              {/* Inputs */}
              <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '1.4rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.58rem', fontWeight: 700, color: 'var(--white-dim)', letterSpacing: '0.05em', marginBottom: '4px', textTransform: 'uppercase', textAlign: 'left' }}>
                    {lang.startsWith('en') ? 'Monthly Income' : 'Ingresos Mensuales'}
                  </label>
                  <input
                    type="number"
                    value={incomeInput}
                    onChange={e => setIncomeInput(e.target.value)}
                    placeholder="e.g. 3000"
                    className="input-luxury"
                    style={{ fontSize: '1rem', padding: '10px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.58rem', fontWeight: 700, color: 'var(--white-dim)', letterSpacing: '0.05em', marginBottom: '4px', textTransform: 'uppercase', textAlign: 'left' }}>
                    {lang.startsWith('en') ? 'Estimated Fixed Costs' : 'Gastos Fijos Estimados'}
                  </label>
                  <input
                    type="number"
                    value={expensesInput}
                    onChange={e => setExpensesInput(e.target.value)}
                    placeholder="e.g. 1500"
                    className="input-luxury"
                    style={{ fontSize: '1rem', padding: '10px' }}
                  />
                </div>
              </div>

              {/* Real-time calculated KPI cards */}
              {(parseFloat(incomeInput) > 0 || parseFloat(expensesInput) > 0) && (
                <div className="card animate-scaleIn" style={{ padding: '14px', width: '100%', marginBottom: '1.4rem', border: '1px solid rgba(212,168,83,0.2)' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', textAlign: 'center' }}>
                    {parseFloat(incomeInput) > 0 && (
                      <div>
                        <span style={{ fontSize: '0.52rem', color: 'var(--white-dim)', textTransform: 'uppercase' }}>
                          {lang.startsWith('en') ? 'Life-Hour Value' : 'Valor Hora de Vida'}
                        </span>
                        <p style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--gold-mid)', margin: '2px 0 0', fontFamily: 'var(--font-mono)' }}>
                          {formatCurrency(hourValue)}/h
                        </p>
                      </div>
                    )}
                    {parseFloat(expensesInput) > 0 && (
                      <div>
                        <span style={{ fontSize: '0.52rem', color: 'var(--white-dim)', textTransform: 'uppercase' }}>
                          {lang.startsWith('en') ? 'FIRE Freedom Target' : 'Meta de Libertad FIRE'}
                        </span>
                        <p style={{ fontSize: '1rem', fontWeight: 800, color: '#34D399', margin: '2px 0 0', fontFamily: 'var(--font-mono)' }}>
                          {formatCurrency(fireGoalVal)}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: '8px', width: '100%' }}>
                <button className="btn-ghost" onClick={prevScreen} style={{ flex: 1, padding: '12px' }}>
                  {lang.startsWith('en') ? '← Back' : '← Atrás'}
                </button>
                <button className="btn-gold" onClick={nextScreen} style={{ flex: 2, padding: '12px' }}>
                  {lang.startsWith('en') ? 'CONFIRM FINANCES →' : 'CONFIRMAR FINANZAS →'}
                </button>
              </div>
            </div>
          )}

          {/* ══════════ PANTALLA 5: Existencialismo (Ikigai) ══════════ */}
          {currentScreen === 5 && (
            <div className="animate-fadeUp" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
              <span style={{ fontSize: '2rem', marginBottom: '0.4rem' }}>⚜️</span>
              <h1 className="display-lg gold-text" style={{ marginBottom: '0.2rem', textTransform: 'uppercase' }}>
                {lang.startsWith('en') ? 'Existential Purpose' : 'Propósito Existencial'}
              </h1>
              <p style={{ color: 'var(--white-dim)', fontSize: '0.8rem', fontStyle: 'italic', marginBottom: '1rem', textAlign: 'center' }}>
                {lang.startsWith('en')
                  ? 'Answer these questions to anchor your habits to a higher purpose.'
                  : 'Responde a estas preguntas para anclar tus disciplinas a un fin mayor.'}
              </p>

              {/* 4 Quadrants inputs */}
              <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '1.2rem', maxHeight: '270px', overflowY: 'auto', paddingRight: '4px' }}>
                <div>
                  <span style={{ fontSize: '0.55rem', color: 'var(--gold-light)', fontWeight: 800, textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
                    ❤️ {lang.startsWith('en') ? 'What you love (Passion)' : 'Lo que amas (Tu Pasión)'}
                  </span>
                  <input
                    type="text"
                    value={ikigaiAmo}
                    onChange={e => setIkigaiAmo(e.target.value)}
                    placeholder={lang.startsWith('en') ? "e.g., Coding, reading, teaching..." : "ej. Programar, leer, enseñar..."}
                    className="input-luxury"
                    style={{ padding: '6px 10px', height: '28px' }}
                  />
                </div>
                <div>
                  <span style={{ fontSize: '0.55rem', color: 'var(--gold-light)', fontWeight: 800, textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
                    💪🏼 {lang.startsWith('en') ? 'What you are good at (Vocation)' : 'En qué eres bueno (Tu Vocación)'}
                  </span>
                  <input
                    type="text"
                    value={ikigaiBueno}
                    onChange={e => setIkigaiBueno(e.target.value)}
                    placeholder={lang.startsWith('en') ? "e.g., Problem solving, structure, writing..." : "ej. Resolver problemas, estructurar ideas..."}
                    className="input-luxury"
                    style={{ padding: '6px 10px', height: '28px' }}
                  />
                </div>
                <div>
                  <span style={{ fontSize: '0.55rem', color: 'var(--gold-light)', fontWeight: 800, textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
                    🌍 {lang.startsWith('en') ? 'What the world needs (Mission)' : 'Qué necesita el mundo (Tu Misión)'}
                  </span>
                  <input
                    type="text"
                    value={ikigaiNecesita}
                    onChange={e => setIkigaiNecesita(e.target.value)}
                    placeholder={lang.startsWith('en') ? "e.g., Decentralized local software, education..." : "ej. Software descentralizado, educación estoica..."}
                    className="input-luxury"
                    style={{ padding: '6px 10px', height: '28px' }}
                  />
                </div>
                <div>
                  <span style={{ fontSize: '0.55rem', color: 'var(--gold-light)', fontWeight: 800, textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
                    💸 {lang.startsWith('en') ? 'What you get paid for (Profession)' : 'Por qué te pagan (Tu Profesión)'}
                  </span>
                  <input
                    type="text"
                    value={ikigaiPagan}
                    onChange={e => setIkigaiPagan(e.target.value)}
                    placeholder={lang.startsWith('en') ? "e.g., Software engineering, mentoring..." : "ej. Ingeniería de software, consultoría..."}
                    className="input-luxury"
                    style={{ padding: '6px 10px', height: '28px' }}
                  />
                </div>
                <div>
                  <span style={{ fontSize: '0.55rem', color: 'var(--gold-mid)', fontWeight: 900, textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
                    🔥 {lang.startsWith('en') ? 'My Central Purpose (Declares your target)' : 'Declaración de Propósito Central'}
                  </span>
                  <textarea
                    value={ikigaiProposito}
                    onChange={e => setIkigaiProposito(e.target.value)}
                    placeholder={lang.startsWith('en') ? "Write a short sentence summarizing your purpose..." : "Escribe una frase corta que resuma tu propósito final..."}
                    className="input-luxury"
                    rows={2}
                    style={{ padding: '8px 10px', resize: 'none' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px', width: '100%' }}>
                <button className="btn-ghost" onClick={prevScreen} style={{ flex: 1, padding: '12px' }}>
                  {lang.startsWith('en') ? '← Back' : '← Atrás'}
                </button>
                <button className="btn-gold" onClick={nextScreen} style={{ flex: 2, padding: '12px' }}>
                  {lang.startsWith('en') ? 'CONFIRM PURPOSE →' : 'CONFIRMAR PROPÓSITO →'}
                </button>
              </div>
            </div>
          )}

          {/* ══════════ PANTALLA 6: Preferencias & Sello Final ══════════ */}
          {currentScreen === 6 && (
            <div className="animate-scaleIn" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
              <img className="final-logo" src="/OPEN_RTG1.webp" alt="RTG" style={{
                width: '80px', height: '80px', borderRadius: '50%', marginBottom: '1rem',
                border: '3px solid var(--gold-mid)',
                boxShadow: '0 0 50px rgba(212,168,83,0.3)',
                objectFit: 'cover',
                animation: 'breatheScale 2.5s ease-in-out infinite'
              }} />
              <h1 className="display-lg gold-text" style={{ marginBottom: '0.2rem', textTransform: 'uppercase' }}>
                {txt('final_seal_title') || 'El Soberano Despertó'}
              </h1>

              <div className="divider-gold" style={{ margin: '0.6rem auto' }} />
              <p className="final-poem" style={{
                fontFamily: "var(--font-ui)",
                fontWeight: 500, fontSize: '0.88rem',
                color: 'var(--white-dim)', maxWidth: '400px',
                lineHeight: 1.5, letterSpacing: '0.02em', margin: '0 auto'
              }}>
                {txt('final_seal_poem') || '"Tu Imperio comienza hoy. No mañana, no cuando estés listo — ahora."'}
              </p>
              <div className="divider-gold" style={{ margin: '0.6rem auto' }} />

              {/* Preferences Configuration directly on screen */}
              <div className="card" style={{ padding: '14px', width: '100%', marginBottom: '1.2rem', borderColor: 'rgba(212,168,83,0.12)', textAlign: 'left' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  
                  {/* Theme select */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--white-soft)', fontWeight: 600 }}>
                      {lang.startsWith('en') ? 'Aesthetic Theme' : 'Tema Visual'}
                    </span>
                    <select
                      value={selectedTheme}
                      onChange={e => setSelectedTheme(e.target.value)}
                      style={{ background: 'var(--black-void)', color: 'var(--white-soft)', border: '1px solid var(--black-border)', padding: '4px 6px', borderRadius: '6px', fontSize: '0.68rem', outline: 'none' }}
                    >
                      <option value="dark">⚜️ Carbon & Gold</option>
                      <option value="light">☀️ Sovereign White</option>
                    </select>
                  </div>

                  {/* Clock format select */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--white-soft)', fontWeight: 600 }}>
                      {lang.startsWith('en') ? 'Clock Format' : 'Formato del Reloj'}
                    </span>
                    <select
                      value={clock12h ? '12h' : '24h'}
                      onChange={e => setClock12h(e.target.value === '12h')}
                      style={{ background: 'var(--black-void)', color: 'var(--white-soft)', border: '1px solid var(--black-border)', padding: '4px 6px', borderRadius: '6px', fontSize: '0.68rem', outline: 'none' }}
                    >
                      <option value="24h">⏳ 24h</option>
                      <option value="12h">🕒 12h</option>
                    </select>
                  </div>

                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px', width: '100%' }}>
                <button className="btn-ghost" onClick={prevScreen} style={{ flex: 1, padding: '14px' }}>
                  {lang.startsWith('en') ? '← Back' : '← Atrás'}
                </button>
                <button className="btn-gold" onClick={nextScreen} style={{
                  flex: 2, padding: '14px',
                  background: 'var(--gold-gradient)',
                  boxShadow: '0 8px 30px rgba(212,168,83,0.35)',
                  animation: 'pulseBadge 2.5s infinite',
                  fontWeight: 800
                }}>
                  {txt('final_seal_btn') || 'ENTRAR AL SISTEMA →'}
                </button>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Step dots */}
      <div className="onboarding-footer-dots">
        {Array.from({ length: totalScreens }).map((_, idx) => {
          const isActive = idx + 1 === currentScreen;
          return (
            <div key={idx} style={{
              width: isActive ? '24px' : '6px',
              height: '6px',
              borderRadius: isActive ? '3px' : '50%',
              background: isActive ? 'var(--gold-mid)' : 'var(--black-border)',
              transition: 'all 0.3s',
              boxShadow: isActive ? '0 0 8px rgba(212,168,83,0.4)' : 'none'
            }} />
          );
        })}
      </div>

      {/* Embedded CSS styles */}
      <style>{`
        .onboarding-outer {
          position: fixed;
          inset: 0;
          background: var(--black-void);
          color: var(--white-soft);
          font-family: var(--font-ui);
          font-size: 16px;
          line-height: 1.5;
          overflow-y: auto;
          -webkit-overflow-scrolling: touch;
          z-index: 99999;
          display: block;
        }
        .onboarding-inner {
          min-height: 100vh;
          min-height: 100dvh;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 3.5rem 1.2rem 4.5rem;
          box-sizing: border-box;
          position: relative;
          z-index: 5;
        }
        .onboarding-card {
          width: 100%;
          max-width: 500px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-start;
          text-align: center;
          position: relative;
          z-index: 5;
          margin: auto 0;
          animation: onboardFadeSlide 0.6s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        @keyframes onboardFadeSlide {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes breatheScale {
          0%, 100% { transform: scale(1); box-shadow: 0 0 40px rgba(212,168,83,0.2); }
          50% { transform: scale(1.04); box-shadow: 0 0 55px rgba(212,168,83,0.35); }
        }
        .onboarding-header-left {
          position: fixed;
          top: 1.2rem;
          left: 1.4rem;
          display: flex;
          align-items: center;
          gap: 8px;
          z-index: 15;
        }
        .onboarding-header-right {
          position: fixed;
          top: 1.4rem;
          right: 1.4rem;
          background: none;
          border: none;
          color: var(--white-dim);
          font-family: var(--font-ui);
          font-size: 0.75rem;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          cursor: pointer;
          z-index: 15;
          transition: color 0.2s;
        }
        .onboarding-footer-dots {
          position: fixed;
          bottom: 1.8rem;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          gap: 8px;
          z-index: 10;
        }

        @media (max-height: 740px) {
          .onboarding-inner { padding: 3.5rem 1rem 4rem; }
          .onboarding-header-left { top: 0.6rem; left: 1rem; }
          .onboarding-header-right { top: 0.7rem; right: 1rem; font-size: 0.72rem; }
          .onboarding-footer-dots { bottom: 0.8rem; }
          .display-lg { font-size: 1.3rem !important; }
          .habit-list-scroll { max-height: 160px !important; }
          .quote-card { padding: 1.2rem 1rem !important; margin-bottom: 0.8rem !important; }
          .quote-text { font-size: 1.05rem !important; }
          .final-logo { width: 64px !important; height: 64px !important; }
        }
      `}</style>
    </div>
  );
}
