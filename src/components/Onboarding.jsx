import React, { useState, useEffect, useRef } from 'react';
import { Plus, Check, Sparkles } from 'lucide-react';
import { getStorageItem, setStorageItem } from '../hooks/useRTGStorage.js';
import { habitCatalog } from '../data/habitCatalog.js';
import { ABI_MAX_ACTIVE_LIMIT_MESSAGE_ES, ABI_MAX_ACTIVE_LIMIT_MESSAGE_EN } from '../utils/abiTrackerEngine.js';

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
  return id;
};

const PRESET_HABITS = [
  { id: 'p_gratitud',    icon: '🙏🏼', name: 'Gratitud Divina (AM/PM)',         cat: 'Mente & Espíritu', catKey: 'mind' },
  { id: 'p_hidratacion', icon: '🌊',  name: 'Hidratación Cognitiva (3L)',     cat: 'Cuerpo & Fisiología', catKey: 'body' },
  { id: 'p_respiracion', icon: '🌬️', name: 'Protocolo Respiratorio',         cat: 'Cuerpo & Fisiología', catKey: 'body' },
  { id: 'p_calibracion', icon: '👁️', name: 'Calibración Mental & Visión',    cat: 'Mente & Espíritu', catKey: 'mind' },
  { id: 'p_lectura',     icon: '📖',  name: 'Lectura Diaria (30 min)',        cat: 'Mente & Espíritu', catKey: 'mind' },
  { id: 'p_journaling',  icon: '✍🏼',  name: 'Journaling / Auditoría Mental', cat: 'Mente & Espíritu', catKey: 'mind' },
  { id: 'p_nophone',     icon: '📵',  name: 'Sin Teléfono 1h al despertar',  cat: 'Mente & Espíritu', catKey: 'mind' },
  { id: 'p_fisico',      icon: '🏋🏼', name: 'Físico Espartano / Fuerza',      cat: 'Cuerpo & Fisiología', catKey: 'body' },
  { id: 'p_coldshower',  icon: '🧊',  name: 'Ducha Fría / Exposición',       cat: 'Cuerpo & Fisiología', catKey: 'body' },
  { id: 'p_fuel',        icon: '🥗',  name: 'Nutrición Limpia (0 Azúcar)',   cat: 'Cuerpo & Fisiología', catKey: 'body' },
  { id: 'p_deepwork',    icon: '🔥',  name: 'Deep Work (2h sin distracción)', cat: 'Imperio & Legado', catKey: 'empire' },
  { id: 'p_5am',         icon: '⚡',  name: 'Club de las 5:00 AM',            cat: 'Imperio & Legado', catKey: 'empire' },
  { id: 'p_dopamina',    icon: '🛡️', name: 'Cero Dopamina Barata',          cat: 'Imperio & Legado', catKey: 'empire' },
  { id: 'p_finanzas',    icon: '💯',  name: 'Inteligencia Financiera (20m)',  cat: 'Imperio & Legado', catKey: 'empire' },
  { id: 'p_imperio',     icon: '✨',  name: 'Construcción de Imperio',        cat: 'Imperio & Legado', catKey: 'empire' },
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
  return val.replace(/<\/?[^>]+(>|$)/g, "").replace(/[<>\\"]/g, "").trim();
};

export default function Onboarding({ onComplete }) {
  const [currentScreen, setCurrentScreen] = useState(1); // 3 pasos ágiles (< 30 segundos)
  const [lang, setLang] = useState(() => getStorageItem('rtg_lang', 'es'));
  const [sovereignNameInput, setSovereignNameInput] = useState(() => sanitizeName(getStorageItem('rtg_sovereign_name', '')));
  const [currency, setCurrencyState] = useState(() => getStorageItem('rtg_pref_currency', 'COP'));
  const [selectedTheme, setSelectedTheme] = useState(() => getStorageItem('rtg_theme', 'dark'));
  const [clock12h, setClock12h] = useState(false);

  // Regla ABI 5/25: 3 hábitos activos iniciales por defecto (tope duro 5; el resto va a Lista B Fuera de foco)
  const [maxActive, setMaxActive] = useState(3);
  const [selectedHabits, setSelectedHabits] = useState(() =>
    PRESET_HABITS.slice(0, 3).map(h => ({ id: h.id, icon: h.icon, name: h.name, custom: false, catKey: h.catKey }))
  );
  const [backlogHabits, setBacklogHabits] = useState([]);
  const [customHabitText, setCustomHabitText] = useState('');
  const [limitToast, setLimitToast] = useState('');

  // Campos opcionales rápidos en Paso 3 (sin crear "+ " vacío)
  const [ikigaiProposito, setIkigaiProposito] = useState('');
  const [incomeInput, setIncomeInput] = useState('');
  const [expensesInput, setExpensesInput] = useState('');

  const canvasRef = useRef(null);
  const isEs = !lang.startsWith('en');
  const totalScreens = 3;
  const progressPct = ((currentScreen - 1) / (totalScreens - 1)) * 100;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W, H, particles = [], animId;
    const resize = () => {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
      particles = Array.from({ length: Math.min(35, Math.floor((W * H) / 18000)) }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        r: Math.random() * 1.4 + 0.3,
        dx: (Math.random() - 0.5) * 0.14, dy: (Math.random() - 0.5) * 0.14,
        opacity: Math.random() * 0.4 + 0.1
      }));
    };
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      particles.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(212,168,83,${p.opacity})`;
        ctx.fill();
        p.x = (p.x + p.dx + W) % W;
        p.y = (p.y + p.dy + H) % H;
      });
      animId = requestAnimationFrame(draw);
    };
    window.addEventListener('resize', resize);
    resize();
    draw();
    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animId);
    };
  }, []);

  const getHabitDisplayName = (preset) => {
    const catalogId = mapOnboardingIdToCatalogId(preset.id);
    const catalogItem = habitCatalog.find(item => item.id === catalogId);
    return catalogItem ? catalogItem.name : preset.name;
  };

  const togglePreset = (preset) => {
    const exists = selectedHabits.some(h => h.id === preset.id);
    if (exists) {
      if (selectedHabits.length <= 1) return; // Mantener al menos 1 hábito activo
      setSelectedHabits(prev => prev.filter(h => h.id !== preset.id));
      setLimitToast('');
      return;
    }
    if (selectedHabits.length >= maxActive) {
      setLimitToast(isEs ? ABI_MAX_ACTIVE_LIMIT_MESSAGE_ES : ABI_MAX_ACTIVE_LIMIT_MESSAGE_EN);
      return;
    }
    setLimitToast('');
    setSelectedHabits(prev => [...prev, { id: preset.id, icon: preset.icon, name: preset.name, custom: false, catKey: preset.catKey }]);
  };

  const addCustomOrBacklog = () => {
    const val = customHabitText.trim();
    if (val.length < 2 || selectedHabits.length + backlogHabits.length >= 25) return;
    const newId = 'p_custom_' + Date.now();
    const item = { id: newId, icon: '⚔️', name: val, custom: true, catKey: 'custom' };
    if (selectedHabits.length < maxActive) {
      setSelectedHabits(prev => [...prev, item]);
      setLimitToast('');
    } else {
      setBacklogHabits(prev => [...prev, item]);
      setLimitToast(isEs
        ? 'Guardado en Lista B (Fuera de foco). Para empezar este, suelta uno activo.'
        : 'Saved to List B (Out of focus). To start this one, let one active habit go.');
    }
    setCustomHabitText('');
  };

  const persistAllAndFinish = (nameOverride) => {
    const finalName = sanitizeName(nameOverride || sovereignNameInput) || 'Soberano';
    setStorageItem('rtg_sovereign_name', finalName);
    setStorageItem('rtg_lang', lang);
    setStorageItem('rtg_theme', selectedTheme);
    setStorageItem('rtg_pref_clock24h', !clock12h);
    setStorageItem('rtg_pref_currency', currency);
    setStorageItem('rtg_abi_settings', {
      max_active: maxActive,
      rest_days_per_week: 1,
      low_compliance_pct: 30,
      suggest_drop_weeks: 3,
      low_streak_days_trigger: 3,
      low_streak_mode: false,
      anchor_habit_id: null,
      low_streak_started_at: null
    });

    // Guardar hábitos activos + backlog Lista B (sin perder ninguno)
    const allChosen = [...selectedHabits, ...backlogHabits];
    localStorage.setItem('rtg_custom_habits', JSON.stringify(selectedHabits));

    if (backlogHabits.length > 0) {
      const existingCustoms = getStorageItem('rtg_custom_habits_list', []);
      const abiMeta = getStorageItem('rtg_abi_habit_meta', {});
      const mergedCustoms = [...existingCustoms];
      backlogHabits.forEach(b => {
        if (!mergedCustoms.some(x => x.id === b.id)) {
          mergedCustoms.push({ id: b.id, icon: '⚔️', name: b.name, custom: true });
        }
        abiMeta[b.id] = { ...(abiMeta[b.id] || {}), status: 'backlog' };
      });
      setStorageItem('rtg_custom_habits_list', mergedCustoms);
      setStorageItem('rtg_abi_habit_meta', abiMeta);
    }

    const finalIdentities = {};
    allChosen.forEach(h => {
      const catId = mapOnboardingIdToCatalogId(h.id);
      finalIdentities[catId] = PRESET_EXAMPLES[h.id] || (
        isEs
          ? `El hombre que practica "${h.name}" a diario forja su propia disciplina.`
          : `The man who practices "${h.name}" daily forges his sovereignty.`
      );
    });
    setStorageItem('rtg_identity_declarations', finalIdentities);

    // Guardar propósito limpio (CERO " + " si está vacío)
    const cleanPurpose = ikigaiProposito.trim();
    setStorageItem('rtg_ikigai_map', {
      amo: '',
      bueno: '',
      necesita: '',
      pagan: '',
      proposito: cleanPurpose
    });

    const inc = parseFloat(incomeInput) || 0;
    const exp = parseFloat(expensesInput) || 0;
    if (inc > 0) {
      setStorageItem('rtg_income_sources', [{ id: 1, name: 'Trabajo principal', amount: inc, type: 'Trabajo' }]);
    }
    if (exp > 0) {
      setStorageItem('rtg_balanz_fixed_items', [{ id: Date.now(), name: 'Gastos vitales', amount: exp, dueDay: 5 }]);
    }

    localStorage.setItem('rtg_onboarding_done', '1');
    onComplete({
      theme: selectedTheme,
      lang,
      clock: clock12h ? '12h' : '24h',
      firstHabit: selectedHabits[0]?.name || ''
    });
  };

  const incomePlaceholder = currency === 'COP' ? 'ej. 3500000' : currency === 'EUR' ? 'ej. 2500' : 'ej. 3000';
  const expensePlaceholder = currency === 'COP' ? 'ej. 1800000' : currency === 'EUR' ? 'ej. 1200' : 'ej. 1500';

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'var(--black-void)',
      color: 'var(--white-soft)',
      fontFamily: 'var(--font-ui)',
      overflowY: 'auto',
      zIndex: 99999
    }}>
      <canvas ref={canvasRef} style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, opacity: 0.3 }} />

      {/* Barra superior de progreso */}
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, height: '3px', background: 'var(--black-border)', zIndex: 10 }}>
        <div style={{
          height: '100%',
          background: 'var(--gold-gradient-h)',
          width: `${progressPct}%`,
          transition: 'width 0.25s ease'
        }} />
      </div>

      {/* Header con logo + botón Saltar siempre visible */}
      <div style={{
        position: 'sticky',
        top: 0,
        zIndex: 15,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '14px 20px',
        background: 'rgba(5,5,7,0.85)',
        backdropFilter: 'blur(10px)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <img src="/logo_pwa_ofc.webp" alt="RTG" style={{ width: '28px', height: '28px', borderRadius: '50%', border: '1px solid var(--gold-mid)' }} />
          <span style={{ fontSize: '0.65rem', color: 'var(--gold-mid)', fontWeight: 800, letterSpacing: '0.12em' }}>
            {isEs ? `PASO ${currentScreen} DE 3` : `STEP ${currentScreen} OF 3`}
          </span>
        </div>
        <button
          type="button"
          onClick={() => persistAllAndFinish(sovereignNameInput || 'Soberano')}
          style={{
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid var(--black-border)',
            borderRadius: '99px',
            padding: '6px 14px',
            color: 'var(--gold-light)',
            fontSize: '0.68rem',
            fontWeight: 800,
            letterSpacing: '0.08em',
            cursor: 'pointer'
          }}
        >
          {isEs ? 'SALTAR AL TRACKER →' : 'SKIP TO TRACKER →'}
        </button>
      </div>

      <div style={{
        minHeight: 'calc(100dvh - 64px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px 18px 40px',
        position: 'relative',
        zIndex: 5
      }}>
        <div style={{ width: '100%', maxWidth: '480px', textAlign: 'center' }}>

          {/* ═══ PASO 1: IDENTIDAD, IDIOMA Y DIVISA ═══ */}
          {currentScreen === 1 && (
            <div className="animate-scaleIn" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
              <img src="/OPEN_RTG1.webp" alt="RTG" style={{
                width: '78px', height: '78px', borderRadius: '50%',
                border: '2px solid var(--gold-mid)',
                boxShadow: '0 0 35px rgba(212,168,83,0.25)',
                objectFit: 'cover'
              }} />

              <div>
                <h1 className="display-lg gold-text" style={{ marginBottom: '4px', textTransform: 'uppercase' }}>
                  {isEs ? 'El Espejo del Soberano' : "The Sovereign's Mirror"}
                </h1>
                <p style={{ fontSize: '0.82rem', color: 'var(--white-dim)', margin: 0 }}>
                  {isEs ? 'Configura tu tablero en menos de 25 segundos.' : 'Set up your dashboard in under 25 seconds.'}
                </p>
              </div>

              <div style={{ width: '100%' }}>
                <label style={{ display: 'block', fontSize: '0.62rem', fontWeight: 800, color: 'var(--gold-mid)', letterSpacing: '0.1em', marginBottom: '6px', textAlign: 'left', textTransform: 'uppercase' }}>
                  {isEs ? 'Tu Nombre o Alias' : 'Your Name or Alias'}
                </label>
                <input
                  type="text"
                  value={sovereignNameInput}
                  onChange={e => setSovereignNameInput(e.target.value)}
                  placeholder={isEs ? 'ej. David' : 'e.g. David'}
                  maxLength={22}
                  className="input-luxury"
                  style={{ textAlign: 'center', fontSize: '1.1rem', padding: '12px' }}
                  autoFocus
                />
              </div>

              {/* Moneda + Idioma en una sola fila limpia */}
              <div style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div style={{ textAlign: 'left' }}>
                  <label style={{ display: 'block', fontSize: '0.58rem', fontWeight: 800, color: 'var(--white-dim)', marginBottom: '4px', textTransform: 'uppercase' }}>
                    {isEs ? 'Divisa Base' : 'Base Currency'}
                  </label>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    {['COP', 'USD', 'EUR'].map(curr => (
                      <button
                        key={curr}
                        type="button"
                        onClick={() => setCurrencyState(curr)}
                        style={{
                          flex: 1,
                          minHeight: '38px',
                          borderRadius: '8px',
                          border: currency === curr ? '1px solid var(--gold-mid)' : '1px solid var(--black-border)',
                          background: currency === curr ? 'var(--gold-gradient)' : 'var(--black-card)',
                          color: currency === curr ? '#0B0B0D' : 'var(--white-dim)',
                          fontSize: '0.68rem',
                          fontWeight: 800,
                          cursor: 'pointer'
                        }}
                      >
                        {curr}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ textAlign: 'left' }}>
                  <label style={{ display: 'block', fontSize: '0.58rem', fontWeight: 800, color: 'var(--white-dim)', marginBottom: '4px', textTransform: 'uppercase' }}>
                    {isEs ? 'Idioma' : 'Language'}
                  </label>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    {[
                      { id: 'es', label: '🇪🇸 ES' },
                      { id: 'en', label: '🇺🇸 EN' }
                    ].map(l => (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => setLang(l.id)}
                        style={{
                          flex: 1,
                          minHeight: '38px',
                          borderRadius: '8px',
                          border: lang.startsWith(l.id) ? '1px solid var(--gold-mid)' : '1px solid var(--black-border)',
                          background: lang.startsWith(l.id) ? 'var(--gold-gradient)' : 'var(--black-card)',
                          color: lang.startsWith(l.id) ? '#0B0B0D' : 'var(--white-dim)',
                          fontSize: '0.68rem',
                          fontWeight: 800,
                          cursor: 'pointer'
                        }}
                      >
                        {l.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="btn-gold"
                onClick={() => setCurrentScreen(2)}
                style={{ width: '100%', padding: '14px', marginTop: '4px' }}
              >
                {isEs ? 'SIGUIENTE: ELEGIR FOCO (ABI) →' : 'NEXT: CHOOSE FOCUS (ABI) →'}
              </button>

              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('rtg:open-auth'))}
                style={{
                  background: 'rgba(212,168,83,0.08)',
                  border: '1px solid rgba(212,168,83,0.3)',
                  borderRadius: '99px',
                  padding: '8px 16px',
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  color: 'var(--gold-light)',
                  cursor: 'pointer'
                }}
              >
                {isEs ? '☁️ ¿Ya tienes cuenta? Inicia sesión y restaura' : '☁️ Already have an account? Sign In & Restore'}
              </button>
            </div>
          )}

          {/* ═══ PASO 2: REGLA DE FOCO ABI (5/25 ADAPTADA) ═══ */}
          {currentScreen === 2 && (
            <div className="animate-fadeUp" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <h2 className="display-lg gold-text" style={{ marginBottom: '4px', textTransform: 'uppercase' }}>
                  {isEs ? 'Regla de Foco (Protocolo ABI)' : 'Focus Rule (ABI Protocol)'}
                </h2>
                <p style={{ fontSize: '0.76rem', color: 'var(--white-dim)', margin: 0, lineHeight: 1.45 }}>
                  {isEs
                    ? `Elige tus ${maxActive} hábitos prioritarios (Lista A). Los demás quedan en Fuera de foco (Lista B) sin perderse.`
                    : `Pick your top ${maxActive} priority habits (List A). Everything else waits safely in List B (Out of focus).`}
                </p>
              </div>

              {/* Selector de tope activo (3 por defecto, hasta 5) */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--black-card)', border: '1px solid var(--black-border)', borderRadius: '12px', padding: '8px 12px' }}>
                <span style={{ fontSize: '0.68rem', color: 'var(--white-soft)', fontWeight: 700 }}>
                  {isEs ? `Hábitos activos (${selectedHabits.length}/${maxActive}):` : `Active habits (${selectedHabits.length}/${maxActive}):`}
                </span>
                <div style={{ display: 'flex', gap: '4px' }}>
                  {[3, 4, 5].map(n => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => {
                        setMaxActive(n);
                        if (selectedHabits.length > n) {
                          setSelectedHabits(prev => prev.slice(0, n));
                        }
                        setLimitToast('');
                      }}
                      style={{
                        minWidth: '34px',
                        minHeight: '32px',
                        borderRadius: '6px',
                        border: maxActive === n ? '1px solid var(--gold-mid)' : '1px solid var(--black-border)',
                        background: maxActive === n ? 'var(--gold-gradient)' : 'transparent',
                        color: maxActive === n ? '#0B0B0D' : 'var(--white-dim)',
                        fontSize: '0.68rem',
                        fontWeight: 800,
                        cursor: 'pointer'
                      }}
                    >
                      Máx {n}
                    </button>
                  ))}
                </div>
              </div>

              {limitToast && (
                <div role="alert" style={{ background: 'rgba(251,191,36,0.1)', border: '1px solid rgba(251,191,36,0.4)', borderRadius: '10px', padding: '9px 12px', fontSize: '0.7rem', color: '#FDE68A', fontWeight: 700 }}>
                  {limitToast}
                </div>
              )}

              <div style={{ maxHeight: '260px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px', textAlign: 'left', paddingRight: '2px', maskImage: 'linear-gradient(to bottom, black 82%, transparent 100%)', WebkitMaskImage: 'linear-gradient(to bottom, black 82%, transparent 100%)' }}>
                {PRESET_HABITS.map(preset => {
                  const isSelected = selectedHabits.some(h => h.id === preset.id);
                  return (
                    <div
                      key={preset.id}
                      onClick={() => togglePreset(preset)}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '12px',
                        background: isSelected ? 'rgba(212,168,83,0.08)' : 'var(--black-card)',
                        border: isSelected ? '1px solid var(--gold-mid)' : '1px solid var(--black-border)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '10px',
                        cursor: 'pointer'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                        <span style={{ fontSize: '1.15rem' }}>{preset.icon}</span>
                        <div>
                          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--white-soft)' }}>
                            {getHabitDisplayName(preset)}
                          </div>
                          <div style={{ fontSize: '0.58rem', color: isSelected ? 'var(--gold-mid)' : 'var(--white-dim)' }}>
                            {isSelected ? (isEs ? 'Lista A · En foco' : 'List A · In focus') : (isEs ? 'Lista B · Fuera de foco' : 'List B · Out of focus')}
                          </div>
                        </div>
                      </div>
                      <span style={{
                        minWidth: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        background: isSelected ? 'var(--gold-gradient)' : 'transparent',
                        border: isSelected ? 'none' : '1px solid var(--black-border)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#0B0B0D'
                      }}>
                        {isSelected && <Check size={14} strokeWidth={3} />}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Captura rápida hasta 25 ideas */}
              <div style={{ display: 'flex', gap: '6px' }}>
                <input
                  type="text"
                  value={customHabitText}
                  onChange={e => setCustomHabitText(e.target.value)}
                  placeholder={isEs ? 'ej. Escribir 10 min o estirar espalda...' : 'e.g. Stretch for 5 min...'}
                  className="input-luxury"
                  style={{ padding: '10px 12px', fontSize: '0.78rem' }}
                />
                <button
                  type="button"
                  onClick={addCustomOrBacklog}
                  className="btn-gold"
                  style={{ padding: '0 14px', borderRadius: '12px' }}
                >
                  <Plus size={18} />
                </button>
              </div>

              <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                <button type="button" className="btn-ghost" onClick={() => setCurrentScreen(1)} style={{ flex: 1 }}>
                  {isEs ? '← Atrás' : '← Back'}
                </button>
                <button type="button" className="btn-gold" onClick={() => setCurrentScreen(3)} style={{ flex: 2 }}>
                  {isEs ? 'ÚLTIMO PASO →' : 'FINAL STEP →'}
                </button>
              </div>
            </div>
          )}

          {/* ═══ PASO 3: OPCIONALES RÁPIDOS + ENTRAR AL TRACKER ═══ */}
          {currentScreen === 3 && (
            <div className="animate-fadeUp" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <h2 className="display-lg gold-text" style={{ marginBottom: '4px', textTransform: 'uppercase' }}>
                  {isEs ? 'Listo para Forjar' : 'Ready to Forge'}
                </h2>
                <p style={{ fontSize: '0.76rem', color: 'var(--white-dim)', margin: 0 }}>
                  {isEs ? 'Opcional: define tu frase norte o base financiera (puedes hacerlo después en cada pestaña).' : 'Optional: set your north star or baseline finances now or later.'}
                </p>
              </div>

              <div className="card" style={{ padding: '14px', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.6rem', fontWeight: 800, color: 'var(--gold-mid)', marginBottom: '4px', textTransform: 'uppercase' }}>
                    ⚜️ {isEs ? 'Propósito Soberano (Opcional)' : 'Sovereign Purpose (Optional)'}
                  </label>
                  <textarea
                    rows={2}
                    value={ikigaiProposito}
                    onChange={e => setIkigaiProposito(e.target.value)}
                    placeholder={isEs ? 'ej. Construir libertad para mi familia creando software útil' : 'e.g. Build lasting freedom through meaningful craft'}
                    className="input-luxury"
                    style={{ padding: '8px 10px', resize: 'none', fontSize: '0.78rem' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.56rem', fontWeight: 700, color: 'var(--white-dim)', marginBottom: '3px', textTransform: 'uppercase' }}>
                      {isEs ? `Ingreso mensual (${currency})` : `Monthly income (${currency})`}
                    </label>
                    <input
                      type="number"
                      value={incomeInput}
                      onChange={e => setIncomeInput(e.target.value)}
                      placeholder={incomePlaceholder}
                      className="input-luxury"
                      style={{ padding: '8px 10px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.56rem', fontWeight: 700, color: 'var(--white-dim)', marginBottom: '3px', textTransform: 'uppercase' }}>
                      {isEs ? `Gastos fijos (${currency})` : `Fixed costs (${currency})`}
                    </label>
                    <input
                      type="number"
                      value={expensesInput}
                      onChange={e => setExpensesInput(e.target.value)}
                      placeholder={expensePlaceholder}
                      className="input-luxury"
                      style={{ padding: '8px 10px' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '6px', borderTop: '1px solid var(--black-border)' }}>
                  <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--white-soft)' }}>
                    {isEs ? 'Tema Visual' : 'Visual Theme'}
                  </span>
                  <select
                    value={selectedTheme}
                    onChange={e => setSelectedTheme(e.target.value)}
                    style={{ background: 'var(--black-void)', color: 'var(--white-soft)', border: '1px solid var(--black-border)', padding: '6px 10px', borderRadius: '8px', fontSize: '0.72rem' }}
                  >
                    <option value="dark">⚜️ Carbon & Gold</option>
                    <option value="light">☀️ {isEs ? 'Blanco Soberano' : 'Sovereign White'}</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="button" className="btn-ghost" onClick={() => setCurrentScreen(2)} style={{ flex: 1 }}>
                  {isEs ? '← Atrás' : '← Back'}
                </button>
                <button
                  type="button"
                  className="btn-gold card-glow"
                  onClick={() => persistAllAndFinish()}
                  style={{ flex: 2, padding: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                >
                  <Sparkles size={15} color="#0B0B0D" />
                  {isEs ? 'ENTRAR AL TRACKER →' : 'ENTER TRACKER →'}
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
