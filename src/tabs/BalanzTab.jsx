import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { VOICE } from '../data/voice.js';
import { Home, Heart, PiggyBank, Plus, Minus, Trash2, Lightbulb, ChevronLeft, ChevronRight, CheckCircle2, Bug, Bot, X, Sparkles, Target, Settings, TrendingUp, AlertTriangle, Calendar, Edit2, Shield, BarChart2, Info, ArrowUpRight, Award, ChevronUp, ChevronDown, RotateCcw, Clock, Landmark, Layers, Scale } from 'lucide-react';
import { useLocalStorage, readHistory } from '../hooks/useLocalStorage.js';
import { motion } from 'framer-motion';
import BabylonProjector from '../components/BabylonProjector.jsx';
import DecisionEVBoveda from '../components/DecisionEVBoveda.jsx';
import EmpirePhasesRoadmap from '../components/EmpirePhasesRoadmap.jsx';


const API_KEY = "AIzaSyBfdH-HOAYi0k9kCf6lHr8504QIl8BTdW4";
const TIPS = [
  { q: "No ahorres lo que sobra, gasta lo que sobra después de ahorrar.", a: "Warren Buffett" },
  { q: "Una décima parte de todo lo que ganes es tuyo para guardarlo.", a: "El Hombre Más Rico de Babilonia" },
  { q: "No es cuánto dinero ganas, sino cuánto conservas y por cuántas generaciones.", a: "Robert Kiyosaki" },
  { q: "El interés compuesto es la octava maravilla del mundo. Quien lo entiende, lo gana; quien no, lo paga.", a: "Albert Einstein" },
  { q: "El dinero es un subproducto de la entrega de valor masivo al mercado.", a: "Naval Ravikant" },
  { q: "El precio es lo que pagas. El valor es lo que recibes.", a: "Warren Buffett" },
  { q: "Los ricos compran activos. Los pobres solo tienen gastos. La clase media compra pasivos creyendo que son activos.", a: "Robert Kiyosaki" },
  { q: "El inversionista inteligente es un realista que vende a optimistas y compra a pesimistas.", a: "Benjamin Graham" },
  { q: "La riqueza no consiste en tener grandes posesiones, sino en tener pocas necesidades.", a: "Epicteto" },
  { q: "Tu mente es tu activo más poderoso. Invierte en ella y nunca serás pobre.", a: "Robert Kiyosaki" },
  { q: "La mejor inversión que puedes hacer es en ti mismo. Nadie puede quitarte tu conocimiento.", a: "Warren Buffett" },
  { q: "Aquel que controla sus gastos controla su destino. La austeridad es el escudo del soberano.", a: "Séneca" },
  { q: "El oro trabaja para los hombres sabios, pero esclaviza a los insensatos.", a: "El Hombre Más Rico de Babilonia" },
  { q: "La riqueza fluye hacia el hombre que sabe cómo retenerla y multiplicarla.", a: "El Hombre Más Rico de Babilonia" },
  { q: "Si compras cosas que no necesitas, pronto tendrás que vender cosas que sí necesitas.", a: "Warren Buffett" },
  { q: "No busques la riqueza mediante la suerte, sino mediante la construcción de sistemas e imperios.", a: "Naval Ravikant" },
  { q: "El capital no es para consumir; es para forjar libertad y autogobierno.", a: "Séneca" },
  { q: "La libertad financiera es la habilidad de vivir de los ingresos de tus activos.", a: "Robert Kiyosaki" },
  { q: "El oro huye del hombre que lo invierte en negocios que no le son familiares.", a: "El Hombre Más Rico de Babilonia" },
  { q: "La disciplina financiera no es privación, es el precio de tu libertad futura.", a: "Soberano RTG" },
  { q: "El mercado financiero es un mecanismo para transferir dinero de los impacientes a los pacientes.", a: "Warren Buffett" },
  { q: "Busca la libertad, no la comodidad. La comodidad te debilita; la libertad te hace invencible.", a: "Marco Aurelio" },
  { q: "El tesoro del soberano no se mide en monedas de oro, sino en los meses de paz absoluta que puede comprar.", a: "El Hombre Más Rico de Babilonia" }
];

const daysBetween = s => s ? Math.ceil((new Date(s + 'T12:00:00') - new Date()) / (864e5)) : null;

const BackBtn = ({ onBack, label = 'Volver' }) => (
  <button onClick={onBack} style={{ background: 'none', border: 'none', color: 'var(--white-dim)', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', marginBottom: '20px', fontSize: '0.8rem' }}>
    <ChevronLeft size={16} />{label}
  </button>
);

const formatDateDDMMYYYY = (raw) => {
  if (!raw || typeof raw !== 'string') return '';
  const iso = raw.split('T')[0];
  const parts = iso.split('-');
  if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
  return iso;
};

const Inp = ({ label, badge, st = {}, ...p }) => (
  <div style={{ marginBottom: '14px' }}>
    {(label || badge) && (
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
        {label && <label style={{ display: 'block', fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.08em', color: 'var(--white-dim)', textTransform: 'uppercase' }}>{label}</label>}
        {badge && (
          <span style={{ fontSize: '0.58rem', fontFamily: 'var(--font-mono)', color: 'var(--gold-light)', background: 'rgba(212,168,83,0.12)', border: '1px solid rgba(212,168,83,0.28)', borderRadius: '6px', padding: '1px 6px' }}>
            {badge}
          </span>
        )}
      </div>
    )}
    <input className="input-luxury" style={st} {...p} />
  </div>
);

import { useRTGStore } from '../store/useRTGStore.js';

export default function BalanzTab() {
  const sovereignName = useRTGStore(state => state.sovereignName);
  const lang = useRTGStore(state => state.lang);
  const globalCurrency = useRTGStore(state => state.currency || 'COP');
  const theme = useRTGStore(state => state.theme);
  const isLight = theme === 'light';

  const coherenceScore = useMemo(() => {
    try {
      const history = readHistory();
      const closedDays = Object.values(history).filter(d => d && d.closed);
      const eliteDays = closedDays.filter(d => d.progress >= 80);
      if (closedDays.length === 0) return 0;
      return Math.round((eliteDays.length / closedDays.length) * 100);
    } catch {
      return 0;
    }
  }, []);

  const fc = useMemo(() => {
    return (v) => {
      const formats = {
        COP: { locale: 'es-CO', currency: 'COP', digits: 0 },
        EUR: { locale: 'es-ES', currency: 'EUR', digits: 2 },
        USD: { locale: 'en-US', currency: 'USD', digits: 2 }
      };
      const cfg = formats[globalCurrency] || formats.USD;
      const formatted = new Intl.NumberFormat(cfg.locale, {
        style: 'currency',
        currency: cfg.currency,
        minimumFractionDigits: cfg.digits,
        maximumFractionDigits: cfg.digits
      }).format(v || 0);
      return globalCurrency === 'COP' ? `${formatted} COP` : formatted;
    };
  }, [globalCurrency]);

  const fshort = useMemo(() => {
    return (v) => {
      const symbol = { COP: '$', EUR: '€', USD: '$' }[globalCurrency] || '$';
      if (Math.abs(v) >= 1e6) {
        return (globalCurrency === 'EUR' ? '' : symbol) + (v / 1e6).toFixed(1) + 'M' + (globalCurrency === 'EUR' ? ' ' + symbol : '');
      }
      if (Math.abs(v) >= 1e3) {
        return (globalCurrency === 'EUR' ? '' : symbol) + (v / 1e3).toFixed(0) + 'K' + (globalCurrency === 'EUR' ? ' ' + symbol : '');
      }
      return fc(v);
    };
  }, [globalCurrency, fc]);
  const incomeSources = useRTGStore(state => state.incomeSources) || [];
  const setIncomeSources = useRTGStore(state => state.setIncomeSources);
  const workHoursPerMonth = useRTGStore(state => state.workHoursPerMonth) ?? 160;
  const setWorkHoursPerMonth = useRTGStore(state => state.setWorkHoursPerMonth);
  const en = lang.startsWith('en');
  const isEs = lang.startsWith('es');
  const txt = {
    title: en ? 'Capital Empire' : 'Imperio Capital',
    method: en ? 'BABYLON 10% METHOD' : 'MÉTODO BABILONIA 10%',
    guide: en ? 'System Guide' : 'Guía del Sistema',
    back: en ? 'Back' : 'Volver',
    income: en ? 'INCOME' : 'INGRESO',
    expense: en ? 'EXPENSE' : 'GASTO',
    currency: en ? 'CURRENCY:' : 'DIVISA:',
    month_income: en ? 'Monthly Amount' : 'Monto mensual',
    debt_remaining: en ? 'Remaining' : 'Restante',
    fixed_covered: en ? 'Covered this month' : 'CUBIERTO ESTE MES',
    fixed_overdue: en ? 'OVERDUE ON DAY ' : 'VENCIDO EL DÍA ',
    fixed_soon: en ? 'PAY BEFORE DAY ' : 'PAGAR ANTES DEL DÍA ',
    fixed_day: en ? 'PAYMENT DAY: ' : 'DÍA DE PAGO: ',
    fixed_total: en ? 'TOTAL REQUIRED / MONTH' : 'TOTAL REQUERIDO AL MES',
    covered_count: (c, t, a, tot) => en ? `Covered: ${c} of ${t} (${a} of ${tot})` : `Cubiertos: ${c} de ${t} (${a} de ${tot})`,
    auto_persist: en ? 'Automatic Persistence:' : 'Persistencia Automática:',
    auto_persist_desc: en ? 'Your monthly fixed expenses are saved automatically. When you change month, they uncheck themselves so you can pay them again without rewriting. Absolute control without friction!' : '¡Tus gastos fijos mensuales se guardan automáticamente. Al cambiar de mes se desmarcan solos para que los vuelvas a pagar sin tener que reescribirlos. Control absoluto sin fricción!',
    pct_covered: (p) => en ? `${p}% COVERED` : `${p}% CUBIERTO`,
    pct_pending: (a) => en ? `PENDING: ${a}` : `PENDIENTE: ${a}`,
    badge_100: en ? '🔥 FIXED EXPENSES 100% COVERED — Peace of Mind' : '🔥 GASTOS FIJOS 100% CUBIERTOS — Mente en Paz',
    manage: en ? '+ MANAGE' : '+ GESTIONAR',
    fixed_title: en ? 'MONTHLY FIXED EXPENSES' : 'GASTOS FIJOS MENSUALES',
    debts_title: en ? 'ACTIVE DEBTS (SNOWBALL)' : 'DEUDAS ACTIVAS (SNOWBALL)',
    overdue_ago: (d) => en ? `Overdue ${d}d ago` : `Vencida hace ${d}d`,
    days_left: (d) => en ? `${d}d remaining` : `${d}d restantes`,
    pct_paid: (p) => en ? `${p}% paid` : `${p}% pagado`,
    peace_fund: en ? 'Peace Fund Goal:' : 'Meta Establecida:',
    no_goal: en ? "You haven't set a goal for your Peace Fund." : 'No has definido una meta para tu Fondo de Paz.',
    set_goal: en ? 'Set Goal' : 'Establecer Meta',
    completed_pct: (p) => en ? `${p}% COMPLETED` : `${p}% COMPLETADO`,
    available: (a) => en ? `AVAILABLE: ${a}` : `DISPONIBLE: ${a}`,
    recent_mvmts: en ? 'RECENT MOVEMENTS' : 'MOVIMIENTOS RECIENTES',
    no_desc: en ? 'Tribute to the Empire' : 'Tributo al Imperio',
    ant_label: en ? '- Ant' : '- Hormiga',
    income_label: en ? 'INCOME' : 'INGRESO',
    babylon_flow: en ? 'BABYLON PLAN FLOW' : 'FLUJO PLAN BABILONIA',
    how: en ? 'HOW DOES IT WORK?' : '¿CÓMO FUNCIONA?',
    sacred_note: en ? 'First. Always. Untouchable.' : 'Primero. Siempre. Intocable.',
    fx_note: (n) => en ? `${n} items configured` : `${n} items configurados`,
    debt_note: (m) => m > 0 ? (en ? `Freedom in ${m} months` : `Libertad en ${m} meses`) : (en ? 'No active debts' : 'Sin deudas activas'),
    pool_note: en ? '10% sacred + 70% of remaining free money' : '10% sagrado + 70% de dinero libre sobrante',
    step_labels: en ? ['Sacred Savings (10%)', 'Fixed Expenses', 'Debt Payment (Snowball)', 'Savings / Investment Pool'] : ['Ahorro Sagrado (10%)', 'Gastos Fijos', 'Pago Deudas (Snowball)', 'Pool de Ahorro / Inversión'],
    kpi_labels: en ? ['INCOME', 'SACRED SAVINGS 10%', 'FIXED EXPENSES', 'TOTAL DEBT'] : ['Ingresos', 'Ahorro Sagrado 10%', 'Gastos Fijos', 'Deuda Total'],
    alert_critical: en ? 'Income does not cover fixed expenses. Urgent action required.' : 'Ingresos no cubren gastos fijos. Acción urgente requerida.',
    edit_item: en ? 'EDIT ITEM' : 'EDITAR ITEM',
    add_item: en ? 'ADD ITEM' : 'AGREGAR ITEM',
    item_name: en ? 'Name' : 'Nombre',
    pay_day: en ? 'Payment Day' : 'Día de pago',
    update: en ? 'UPDATE' : 'ACTUALIZAR',
    add: en ? 'ADD' : 'AGREGAR',
    cancel: en ? 'CANCEL' : 'CANCELAR',
    fixed_mgmt: en ? 'Fixed Expenses' : 'Gastos Fijos',
    debt_mgmt: en ? 'Debts' : 'Deudas',
    register_income: en ? 'Register Income' : 'Registrar Ingreso',
    register_expense: en ? 'Register Expense' : 'Registrar Gasto',
    amount: en ? 'Amount' : 'Monto',
    description: en ? 'Description' : 'Descripción',
    date: en ? 'Date' : 'Fecha',
    category: en ? 'Category' : 'Categoría',
    save_record: en ? 'SAVE RECORD' : 'GUARDAR REGISTRO',
    ant_expense: en ? 'Ant Expense' : 'Gasto Hormiga',
    wants: en ? 'Desires' : 'Deseos',
    needs: en ? 'Needs' : 'Necesidades',
    savings_cat: en ? 'Investment' : 'Inversión',
    debt_name: en ? 'Name' : 'Nombre',
    debt_total_label: en ? 'Total debt' : 'Deuda Total',
    debt_rem_label: en ? 'Remaining' : 'Restante',
    debt_due: en ? 'Due Date' : 'Fecha Vencimiento',
    save_debt: en ? 'SAVE DEBT' : 'GUARDAR DEUDA',
    mark_paid: en ? 'Mark Paid' : 'Marcar Pagada',
    del_tx: en ? 'Delete transaction?' : 'Eliminar transacción?',
    del_debt: en ? 'Delete debt?' : 'Eliminar deuda?',
    zenbot_prompt: en ? 'Analyzing your empire...' : 'Analizando tu imperio...',
    zenbot_label: en ? '🤖 ZEN ADVISOR' : '🤖 ASESOR ZEN',
    zenbot_btn: en ? 'CONSULT ADVISOR' : 'CONSULTAR ASESOR',
    savings_goal_label: en ? 'Savings Goal' : 'Meta de Ahorro',
    empire_proj: en ? 'EMPIRE PROJECTION (5 YEARS)' : 'PROYECCIÓN IMPERIAL (5 AÑOS)',
    interest_rate_label: en ? 'Annual return rate (%)' : 'Tasa de retorno anual (%)',
    savings_rate_label: en ? 'Savings rate (%)' : 'Tasa de ahorro (%)',
    manual_income: en ? 'Monthly income (optional)' : 'Ingreso mensual (opcional)',
    cfg_title: en ? 'Settings' : 'Configuración',
    peace_fund_name: en ? 'Peace Fund Name' : 'Nombre Fondo de Paz',
    peace_fund_target: en ? 'Goal Amount' : 'Meta de Ahorro',
    save_cfg: en ? 'SAVE SETTINGS' : 'GUARDAR CONFIGURACIÓN',
    income_sources_title: en ? 'MONTHLY INCOME SOURCES' : 'FUENTES DE INGRESOS MENSUALES',
    manage_income: en ? 'Manage Income' : 'Gestionar Ingresos',
    life_hour_value: en ? 'Life Hour Value:' : 'Valor de Hora de Vida:',
    life_hour_desc: (h, cost) => en ? `Costs ${h} life hours (${cost} per hour)` : `Cuesta ${h} horas de vida (${cost} por hora)`,
    fire_title: en ? 'FINANCIAL FREEDOM PATH (FIRE)' : 'RUTA HACIA TU LIBERTAD (FIRE)',
    fire_desc: en ? 'Your independence target is 300x your monthly fixed expenses. When you reach this, investments can self-sustain you.' : 'Tu meta de Libertad (FIRE) es 300 veces tus gastos fijos mensuales. Al alcanzar esta cifra, tu capital invertido puede auto-sostener tus costos vitales.',
    fire_goal: en ? 'FIRE Target:' : 'Meta FIRE:',
    accumulated_savings: en ? 'Accumulated Savings:' : 'Ahorro Acumulado:',
    hours_worked_label: en ? 'Working hours per month' : 'Horas de trabajo al mes',
    add_income_source: en ? 'Add Income Source' : 'Agregar Fuente de Ingreso',
    income_source_name: en ? 'Source Name' : 'Nombre de la Fuente',
    income_source_amount: en ? 'Monthly Amount' : 'Monto Mensual',
    income_source_type: en ? 'Type' : 'Tipo',
    type_work: en ? 'Job' : 'Trabajo',
    type_freelance: en ? 'Freelance' : 'Freelance',
    type_investment: en ? 'Investment' : 'Inversión',
    type_content: en ? 'Content' : 'Contenido',
  };
  const [rawTxs, setTxs] = useLocalStorage('rtg_balanz_transactions', []);
  const [rawSg, setSg] = useLocalStorage('rtg_balanz_savings', { name: 'Fondo de Paz', target: 0 });
  const [rawFx, setFx] = useLocalStorage('rtg_balanz_fixed_items', []);
  const [rawDebts, setDebts] = useLocalStorage('rtg_balanz_debts', []);
  const [rawAnnualInterestRate, setAnnualInterestRate] = useLocalStorage('rtg_capital_interest_rate', 5);

  // ── ESTADOS DE PRESUPUESTO MENSUAL & DÍA 1 DE CADA MES ──
  const [budgetConfig, setBudgetConfig] = useLocalStorage('rtg_budget_config', { wantsPct: 30, customCap: 0, useCustomCap: false });
  const [alignedMonths, setAlignedMonths] = useLocalStorage('rtg_budget_aligned_months', {});
  const [showDayOneModal, setShowDayOneModal] = useState(false);
  const [tempWantsPct, setTempWantsPct] = useState(budgetConfig?.wantsPct || 30);
  const [tempCustomCap, setTempCustomCap] = useState(budgetConfig?.customCap ? String(budgetConfig.customCap) : '');
  const [tempUseCustomCap, setTempUseCustomCap] = useState(!!budgetConfig?.useCustomCap);

  const realToday = new Date();
  const isDayOne = realToday.getDate() === 1;
  const currentRealMonthKey = `${realToday.getFullYear()}-${String(realToday.getMonth() + 1).padStart(2, '0')}`;
  const isAlignedThisMonth = !!alignedMonths[currentRealMonthKey];
  const needsDayOneAlert = !isAlignedThisMonth;

  const handleSaveBudgetConfig = (sealMonth = true) => {
    const capVal = tempCustomCap ? parseFloat(tempCustomCap) : 0;
    const newCfg = {
      wantsPct: Number(tempWantsPct) || 30,
      customCap: capVal,
      useCustomCap: tempUseCustomCap && capVal > 0
    };
    setBudgetConfig(newCfg);
    if (sealMonth) {
      setAlignedMonths({ ...alignedMonths, [currentRealMonthKey]: true });
    }
    setShowDayOneModal(false);
  };

  // Saneamiento de tipos defensivo (Safe Fallbacks)
  const txs = Array.isArray(rawTxs) ? rawTxs : [];
  const sg = rawSg && typeof rawSg === 'object' ? rawSg : { name: 'Fondo de Paz', target: 0 };
  const fx = Array.isArray(rawFx) ? rawFx : [];
  const debts = Array.isArray(rawDebts) ? rawDebts : [];
  const annualInterestRate = typeof rawAnnualInterestRate === 'number' && !isNaN(rawAnnualInterestRate) ? rawAnnualInterestRate : 5;

  const [empireProjExpanded, setEmpireProjExpanded] = useState(false);
  const [empireSavingsRate, setEmpireSavingsRate] = useState(10);
  const [empireReturnRate, setEmpireReturnRate] = useState(6);
  const [empireIncomeInput, setEmpireIncomeInput] = useState('');
  const [monthD, setMonthD] = useState(new Date());
  const [activeTip, setActiveTip] = useState(() => TIPS[Math.floor(Math.random() * TIPS.length)]);
  const handleRotateTip = () => {
    let nextTip = activeTip;
    let attempts = 0;
    while ((nextTip.q === activeTip.q || attempts < 5) && attempts < 20) {
      const idx = Math.floor(Math.random() * TIPS.length);
      nextTip = TIPS[idx];
      attempts++;
    }
    setActiveTip(nextTip);
  };
  const [amt, setAmt] = useState('');
  const [desc, setDesc] = useState('');
  const [dat, setDat] = useState(new Date().toISOString().split('T')[0]);
  const [cat, setCat] = useState('wants');
  const [isAnt, setIsAnt] = useState(false);
  const [fxName, setFxName] = useState('');
  const [fxAmt, setFxAmt] = useState('');
  const [fxDay, setFxDay] = useState('');
  const [incName, setIncName] = useState('');
  const [incAmt, setIncAmt] = useState('');
  const [incType, setIncType] = useState('Trabajo');
  const [incEditId, setIncEditId] = useState(null);
  const [fxEdit, setFxEdit] = useState(null);
  const [dName, setDName] = useState('');
  const [dTotal, setDTotal] = useState('');
  const [dRem, setDRem] = useState('');
  const [dDue, setDDue] = useState('');
  const [dEdit, setDEdit] = useState(null);
  const [zbOpen, setZbOpen] = useState(false);
  const [zbTxt, setZbTxt] = useState('');
  const [zbLoad, setZbLoad] = useState(false);
  const [inputCurrency, setInputCurrency] = useState('COP');
  const [trm, setTrm] = useState(4000);

  // ─── NUEVO: ESTADO DE GASTOS FIJOS CUBIERTOS CON REINICIO MENSUAL ───
  const [rawFxPaid, setFxPaid] = useLocalStorage('rtg_balanz_fx_paid', {});
  const fxPaid = rawFxPaid && typeof rawFxPaid === 'object' && !Array.isArray(rawFxPaid) ? rawFxPaid : {};

  const [infoOpen, setInfoOpen] = useState(false);
  const [showCoherenceModal, setShowCoherenceModal] = useState(false);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        if (infoOpen) setInfoOpen(false);
        else if (showCoherenceModal) setShowCoherenceModal(false);
        else if (showDayOneModal) setShowDayOneModal(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [infoOpen, showCoherenceModal, showDayOneModal]);

  const formatSpecific = (val, curr) => {
    const formats = {
      COP: { locale: 'es-CO', currency: 'COP', digits: 0 },
      EUR: { locale: 'es-ES', currency: 'EUR', digits: 2 },
      USD: { locale: 'en-US', currency: 'USD', digits: 2 }
    };
    const cfg = formats[curr] || formats.USD;
    return new Intl.NumberFormat(cfg.locale, {
      style: 'currency',
      currency: cfg.currency,
      minimumFractionDigits: cfg.digits,
      maximumFractionDigits: cfg.digits
    }).format(val || 0);
  };

  const [view, setView] = useState('dash');
  const [balanzSub, setBalanzSub] = useState('resumen');

  const BALANZ_SUBTABS = [
    { id: 'resumen', icon: <Landmark size={14} />, label: isEs ? 'RESUMEN' : 'SUMMARY' },
    { id: 'defensa', icon: <Shield size={14} />, label: isEs ? 'FUGAS' : 'LEAKS' },
    { id: 'babilonia', icon: <TrendingUp size={14} />, label: isEs ? 'BABILONIA' : 'BABYLON' },
    { id: 'escalera', icon: <Layers size={14} />, label: isEs ? 'ESCALERA' : 'LADDER' },
    { id: 'boveda_ev', icon: <Scale size={14} />, label: isEs ? 'BÓVEDA EV' : 'EV VAULT' }
  ];

  useEffect(() => {
    fetch('https://open.er-api.com/v6/latest/USD').then(r => r.json()).then(d => { if (d?.rates?.COP) setTrm(d.rates.COP); }).catch(() => { });
  }, []);

  const monthKey = `${monthD.getFullYear()}-${String(monthD.getMonth() + 1).padStart(2, '0')}`;

  const toggleFxPaid = (id) => {
    const currentMonthPaid = fxPaid[monthKey] || [];
    let nextMonthPaid;
    if (currentMonthPaid.includes(id)) {
      nextMonthPaid = currentMonthPaid.filter(x => x !== id);
    } else {
      nextMonthPaid = [...currentMonthPaid, id];
    }
    setFxPaid({ ...fxPaid, [monthKey]: nextMonthPaid });
  };

  const saveIncomeSource = () => {
    if (!incName || !incAmt) return;
    const amountVal = calcAmt(incAmt);
    const updated = [...incomeSources];
    if (incEditId) {
      const idx = updated.findIndex(i => i.id === incEditId);
      if (idx >= 0) {
        updated[idx] = { ...updated[idx], name: incName, amount: amountVal, type: incType };
      }
    } else {
      updated.push({
        id: Date.now(),
        name: incName,
        amount: amountVal,
        type: incType
      });
    }
    setIncomeSources(updated);
    setIncName('');
    setIncAmt('');
    setIncType('Trabajo');
    setIncEditId(null);
    setInputCurrency('COP');
  };

  const deleteIncomeSource = (id) => {
    const updated = incomeSources.filter(i => i.id !== id);
    setIncomeSources(updated);
  };

  const editIncomeSource = (source) => {
    setIncEditId(source.id);
    setIncName(source.name);
    setIncAmt(String(source.amount));
    setIncType(source.type);
    setInputCurrency('COP');
  };

  const calcAmt = (v) => inputCurrency === 'USD' ? parseFloat(v) * trm : parseFloat(v);
  const curNote = (v) => inputCurrency === 'USD' ? ` (USD ${v})` : '';

  const CurToggle = () => (
    <div style={{ display: 'flex', gap: '8px', marginBottom: '14px', alignItems: 'center' }}>
      <label style={{ fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.08em', color: 'var(--white-dim)', textTransform: 'uppercase', width: '60px' }}>DIVISA:</label>
      <button type="button" onClick={() => setInputCurrency('COP')} style={{ flex: 1, padding: '8px', borderRadius: 'var(--radius-sm)', border: inputCurrency === 'COP' ? '1px solid var(--gold-mid)' : '1px solid var(--black-border)', background: inputCurrency === 'COP' ? 'rgba(212,168,83,0.1)' : 'var(--black-card)', color: inputCurrency === 'COP' ? 'var(--gold-mid)' : 'var(--white-dim)', fontSize: '0.7rem', fontWeight: 700, cursor: 'pointer' }}>COP</button>
      <button type="button" onClick={() => setInputCurrency('USD')} style={{ flex: 1, padding: '8px', borderRadius: 'var(--radius-sm)', border: inputCurrency === 'USD' ? '1px solid #34D399' : '1px solid var(--black-border)', background: inputCurrency === 'USD' ? 'rgba(52,211,153,0.1)' : 'var(--black-card)', color: inputCurrency === 'USD' ? '#34D399' : 'var(--white-dim)', fontSize: '0.7rem', fontWeight: 700, cursor: 'pointer' }}>USD</button>
      {inputCurrency === 'USD' && <span style={{ fontSize: '0.6rem', color: '#34D399', minWidth: '65px', textAlign: 'right' }}>TRM: {Math.round(trm)}</span>}
    </div>
  );

  const navM = d => { const n = new Date(monthD); n.setMonth(n.getMonth() + d); setMonthD(n); };
  const mTitle = d => { const locale = lang.startsWith('en') ? 'en-US' : 'es-ES'; const m = d.toLocaleString(locale, { month: 'long' }); return m[0].toUpperCase() + m.slice(1) + ' ' + d.getFullYear(); };
  const fmtD = s => { if (!s) return ''; const d = new Date(s + 'T12:00:00'); return d.toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }); };

  const monthly = useMemo(() => txs.filter(t => {
    const d = new Date(t.date + 'T12:00:00');
    return d.getMonth() === monthD.getMonth() && d.getFullYear() === monthD.getFullYear();
  }), [txs, monthD]);

  const fin = useMemo(() => {
    // 1. Ingresos del mes: si hay transacciones de ingresos registradas este mes, sumarlas. Si no, usar las fuentes fijas por defecto.
    const monthlyIncomes = monthly.filter(t => t.type === 'income');
    const inc = monthlyIncomes.length > 0 
      ? monthlyIncomes.reduce((s, t) => s + (parseFloat(t.amount) || 0), 0)
      : incomeSources.reduce((s, src) => s + (parseFloat(src.amount) || 0), 0);

    // 2. Gastos fijos
    const fxTot = fx.reduce((s, i) => s + (parseFloat(i.amount) || 0), 0);
    const currentMonthPaid = fxPaid[monthKey] || [];
    const paidFxTotal = fx.filter(f => currentMonthPaid.includes(f.id)).reduce((s, f) => s + (parseFloat(f.amount) || 0), 0);

    // 3. Gastos transaccionales (gastos variables, hormiga, etc. registrados este mes)
    const transactionalExpenses = monthly.filter(t => t.type === 'expense');
    const transExpTotal = transactionalExpenses.reduce((s, t) => s + (parseFloat(t.amount) || 0), 0);

    // 4. Ahorro Sagrado (10% del ingreso de este mes)
    const sacred = inc * 0.10;

    // 5. Gastos hormiga del mes
    const ant = monthly.filter(t => t.isAnt).reduce((s, t) => s + (parseFloat(t.amount) || 0), 0);

    // 6. Restante disponible tras Ahorro Sagrado y Gastos Fijos totales
    const afterNon = inc - sacred - fxTot;

    // 7. Deudas
    const aDebts = debts.filter(d => !d.isPaid);
    const debtTot = aDebts.reduce((s, d) => s + (parseFloat(d.remaining) || 0), 0);
    const debtPay = aDebts.length > 0 ? Math.min(Math.max(afterNon * 0.40, 0), debtTot) : 0;

    // 8. Libertad y Pools
    const freedom = Math.max(afterNon - debtPay, 0);
    const wantsBudget = freedom * 0.30;
    const extraInv = freedom * 0.70;
    const savPool = sacred + extraInv;

    // Gasto total real del mes actual = gastos fijos pagados + transacciones de gastos
    const totalExp = transExpTotal + paidFxTotal;

    const mFree = debtPay > 0 ? Math.ceil(debtTot / debtPay) : 0;
    const critical = afterNon < 0 || (inc > 0 && fxTot > inc * 0.8);

    return { inc, ant, sacred, fxTot, paidFxTotal, transExpTotal, afterNon, debtTot, debtPay, freedom, wantsBudget, extraInv, sacredAndExtra: savPool, totalExp, mFree, critical, aDebts };
  }, [monthly, fx, debts, incomeSources, fxPaid, monthKey]);

  const valorHoraVida = fin.inc / (workHoursPerMonth || 1);
  const fireGoal = fin.fxTot * 300;

  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);

  const budgetStats = useMemo(() => {
    // ponytail: Uses 30-day average daily budget calculation from 30% discretionary allocation or custom monthly cap; upgrade path is dynamic calendar day breakdown.
    const todayTxs = monthly.filter(t => t.type === 'expense' && t.date === todayStr);
    const todaySpent = todayTxs.reduce((s, t) => s + (parseFloat(t.amount) || 0), 0);
    const todayAntSpent = todayTxs.filter(t => t.isAnt).reduce((s, t) => s + (parseFloat(t.amount) || 0), 0);

    const wantsPct = budgetConfig?.wantsPct || 30;
    const monthlyWantsCap = (budgetConfig?.useCustomCap && Number(budgetConfig?.customCap) > 0)
      ? Number(budgetConfig.customCap)
      : (fin.wantsBudget > 0 ? (fin.wantsBudget * (wantsPct / 30)) : Math.max((fin.afterNon || 0) * (wantsPct / 100), 0));

    const dailyCap = monthlyWantsCap > 0 ? (monthlyWantsCap / 30) : 0;
    
    const monthlyWantsSpent = monthly.filter(t => t.type === 'expense' && (t.category === 'wants' || t.isAnt)).reduce((s, t) => s + (parseFloat(t.amount) || 0), 0);
    const monthlyWantsPct = monthlyWantsCap > 0 ? Math.min((monthlyWantsSpent / monthlyWantsCap) * 100, 100) : 0;

    const isDailyOver = dailyCap > 0 && todaySpent > dailyCap;
    const isMonthlyOver = monthlyWantsCap > 0 && monthlyWantsSpent > monthlyWantsCap;
    const hoursLost = valorHoraVida > 0 ? (monthlyWantsSpent / valorHoraVida) : 0;

    return {
      todaySpent,
      todayAntSpent,
      monthlyWantsCap,
      dailyCap,
      monthlyWantsSpent,
      monthlyWantsPct,
      isDailyOver,
      isMonthlyOver,
      hoursLost,
      wantsPct
    };
  }, [monthly, todayStr, fin.wantsBudget, fin.afterNon, valorHoraVida, budgetConfig]);

  const incomeBreakdown = useMemo(() => {
    const totals = { Trabajo: 0, Freelance: 0, Inversión: 0, Contenido: 0 };
    incomeSources.forEach(src => {
      const type = src.type || 'Trabajo';
      totals[type] = (totals[type] || 0) + (parseFloat(src.amount) || 0);
    });
    const total = Object.values(totals).reduce((sum, v) => sum + v, 0) || 1;
    return Object.entries(totals).map(([type, amount]) => ({
      type,
      amount,
      pct: (amount / total) * 100
    })).filter(item => item.amount > 0);
  }, [incomeSources]);

  // ── MÓDULO A: DETECTOR DE FUGAS DE GASTOS ──
  const leakAnalysis = useMemo(() => {
    const expenses = monthly.filter(t => t.type === 'expense');
    const totalExp = expenses.reduce((s, t) => s + (parseFloat(t.amount) || 0), 0);

    // Desglose por categoría real vs ideal 50/30/20
    const byCat = { needs: 0, wants: 0, savings: 0 };
    expenses.forEach(t => { byCat[t.category || 'wants'] = (byCat[t.category || 'wants'] || 0) + (parseFloat(t.amount) || 0); });
    const catBreakdown = Object.entries(byCat).map(([cat, amt]) => ({
      cat,
      amount: amt,
      pctReal: fin.inc > 0 ? (amt / fin.inc) * 100 : 0,
      pctIdeal: cat === 'needs' ? 50 : cat === 'wants' ? 30 : 20,
    }));

    // Top fugas hormiga
    const antExpenses = expenses.filter(t => t.isAnt).sort((a, b) => (parseFloat(b.amount) || 0) - (parseFloat(a.amount) || 0));
    const antTotal = antExpenses.reduce((s, t) => s + (parseFloat(t.amount) || 0), 0);
    const antHours = valorHoraVida > 0 ? antTotal / valorHoraVida : 0;

    // Gastos repetitivos: agrupa por descripción normalizada
    const freqMap = {};
    expenses.forEach(t => {
      const key = (t.description || '').toLowerCase().trim();
      if (!key) return;
      if (!freqMap[key]) freqMap[key] = { desc: t.description, count: 0, total: 0 };
      freqMap[key].count++;
      freqMap[key].total += parseFloat(t.amount) || 0;
    });
    const repetitive = Object.values(freqMap)
      .filter(r => r.count >= 2)
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);

    // Semáforo de salud financiera
    const spendRatio = fin.inc > 0 ? (totalExp / fin.inc) * 100 : 0;
    const healthLevel = spendRatio > 95 ? 'red' : spendRatio > 80 ? 'yellow' : 'green';
    const healthEmoji = healthLevel === 'red' ? '🔴' : healthLevel === 'yellow' ? '🟡' : '🟢';
    const healthLabel = isEs
      ? (healthLevel === 'red' ? 'Zona Crítica' : healthLevel === 'yellow' ? 'Zona de Alerta' : 'Zona Saludable')
      : (healthLevel === 'red' ? 'Critical Zone' : healthLevel === 'yellow' ? 'Alert Zone' : 'Healthy Zone');

    return { catBreakdown, antExpenses: antExpenses.slice(0, 5), antTotal, antHours, repetitive, spendRatio, healthLevel, healthEmoji, healthLabel, totalExp };
  }, [monthly, fin.inc, valorHoraVida, isEs]);


  // Cómputo específico de gastos fijos cubiertos
  const fxStats = useMemo(() => {
    const currentMonthPaid = fxPaid[monthKey] || [];
    const coveredAmt = fx.filter(f => currentMonthPaid.includes(f.id)).reduce((s, f) => s + (parseFloat(f.amount) || 0), 0);
    const coveredCount = fx.filter(f => currentMonthPaid.includes(f.id)).length;
    const totalCount = fx.length;
    const pct = totalCount > 0 && fin.fxTot > 0 ? (coveredAmt / fin.fxTot) * 100 : 0;
    return { coveredAmt, coveredCount, totalCount, pct: isNaN(pct) ? 0 : pct };
  }, [fx, fxPaid, monthKey, fin.fxTot]);

  const totalAhorrado = useMemo(() => {
    // Ahorro sagrado de todos los ingresos de la historia
    const historicalIncomes = txs.filter(t => t.type === 'income');
    const totalSacred = historicalIncomes.reduce((sum, t) => sum + (parseFloat(t.amount) * 0.1), 0);
    
    // Inversiones/ahorros explícitos (gastos de categoría 'savings')
    const totalSavingsTxs = txs.filter(t => t.type === 'expense' && t.category === 'savings').reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);
    
    return totalSacred + totalSavingsTxs;
  }, [txs]);

  // ── MÓDULO B: FONDO DE EMERGENCIA (FORTALEZA) ──
  const emergencyFund = useMemo(() => {
    const monthsOfSurvival = fin.fxTot > 0 ? totalAhorrado / fin.fxTot : 0;
    let tier, tierEmoji, tierColor;
    if (monthsOfSurvival >= 6) { tier = isEs ? 'Fortaleza' : 'Fortress'; tierEmoji = '💎'; tierColor = '#A78BFA'; }
    else if (monthsOfSurvival >= 3) { tier = isEs ? 'Estable' : 'Stable'; tierEmoji = '🟢'; tierColor = '#34D399'; }
    else if (monthsOfSurvival >= 1) { tier = isEs ? 'En Construcción' : 'Building'; tierEmoji = '🟡'; tierColor = '#FBBF24'; }
    else { tier = isEs ? 'Vulnerable' : 'Vulnerable'; tierEmoji = '🔴'; tierColor = '#EF4444'; }

    const emergencyTarget = fin.fxTot * 6;
    const emergencyPct = emergencyTarget > 0 ? Math.min((totalAhorrado / emergencyTarget) * 100, 100) : 0;

    return { monthsOfSurvival, tier, tierEmoji, tierColor, emergencyTarget, emergencyPct };
  }, [fin.fxTot, totalAhorrado, isEs]);

  // ── MÓDULO C: RESUMEN DEL MES ANTERIOR (para modal Día 1) ──
  const lastMonthSummary = useMemo(() => {
    const prev = new Date();
    prev.setMonth(prev.getMonth() - 1);
    const prevM = prev.getMonth();
    const prevY = prev.getFullYear();
    const prevTxs = txs.filter(t => {
      const d = new Date(t.date + 'T12:00:00');
      return d.getMonth() === prevM && d.getFullYear() === prevY;
    });
    const prevInc = prevTxs.filter(t => t.type === 'income').reduce((s, t) => s + (parseFloat(t.amount) || 0), 0)
      || incomeSources.reduce((s, src) => s + (parseFloat(src.amount) || 0), 0);
    const prevExp = prevTxs.filter(t => t.type === 'expense').reduce((s, t) => s + (parseFloat(t.amount) || 0), 0);
    const prevAnt = prevTxs.filter(t => t.isAnt).reduce((s, t) => s + (parseFloat(t.amount) || 0), 0);
    const savedReal = prevInc - prevExp;
    const savingsRate = prevInc > 0 ? (savedReal / prevInc) * 100 : 0;
    const antPct = prevInc > 0 ? (prevAnt / prevInc) * 100 : 0;
    const score = Math.max(0, Math.min(100, Math.round(savingsRate * 2 - antPct)));
    const topLeaks = prevTxs
      .filter(t => t.type === 'expense' && t.isAnt)
      .sort((a, b) => (parseFloat(b.amount) || 0) - (parseFloat(a.amount) || 0))
      .slice(0, 3);
    const monthName = prev.toLocaleString(isEs ? 'es-ES' : 'en-US', { month: 'long' });
    return { prevInc, prevExp, prevAnt, savedReal, savingsRate, antPct, score, topLeaks, monthName, hasTxs: prevTxs.length > 0 };
  }, [txs, incomeSources, isEs]);

  const peaceFundConverted = useMemo(() => {
    const total = totalAhorrado; // In globalCurrency
    let usd = 0;
    let cop = 0;
    let eur = 0;

    if (globalCurrency === 'USD') {
      usd = total;
      cop = total * trm;
      eur = total * 0.92;
    } else if (globalCurrency === 'COP') {
      cop = total;
      usd = total / (trm || 4000);
      eur = usd * 0.92;
    } else if (globalCurrency === 'EUR') {
      eur = total;
      usd = total / 0.92;
      cop = usd * trm;
    } else {
      usd = total;
      cop = total * 4000;
      eur = total * 0.92;
    }

    return {
      USD: formatSpecific(usd, 'USD'),
      COP: formatSpecific(cop, 'COP'),
      EUR: formatSpecific(eur, 'EUR')
    };
  }, [totalAhorrado, globalCurrency, trm]);

  const firePct = fireGoal > 0 ? (totalAhorrado / fireGoal) * 100 : 0;

  const proj = useMemo(() => {
    let acc = 0, dr = fin.debtTot;
    const ms = [];
    const safeRate = typeof annualInterestRate === 'number' && !isNaN(annualInterestRate) ? annualInterestRate : 5;
    const monthlyRate = (safeRate / 100) / 12;
    for (let i = 1; i <= 12; i++) {
      const pd = Math.min(fin.debtPay, dr);
      dr = Math.max(dr - pd, 0);
      acc += fin.sacredAndExtra + (dr === 0 && fin.debtPay > 0 ? fin.debtPay : 0);
      acc *= (1 + monthlyRate);
      ms.push({ m: i, acc: isNaN(acc) ? 0 : acc, dr: isNaN(dr) ? 0 : dr, free: dr === 0 });
    }
    return ms;
  }, [fin, annualInterestRate]);

  const empireProjData = useMemo(() => {
    const list = [];
    let balance = 0;
    const safeReturn = typeof empireReturnRate === 'number' && !isNaN(empireReturnRate) ? empireReturnRate : 6;
    const safeSavings = typeof empireSavingsRate === 'number' && !isNaN(empireSavingsRate) ? empireSavingsRate : 10;
    const monthlyRate = (safeReturn / 100) / 12;
    const rawIncome = empireIncomeInput !== '' ? parseFloat(empireIncomeInput) : fin.inc;
    const incomeVal = typeof rawIncome === 'number' && !isNaN(rawIncome) ? rawIncome : 0;
    const monthlyContribution = incomeVal * (safeSavings / 100);

    for (let month = 0; month <= 60; month++) {
      if (month > 0) {
        balance = (balance + monthlyContribution) * (1 + monthlyRate);
      }
      list.push({ month, balance: isNaN(balance) ? 0 : Math.round(balance) });
    }
    return list;
  }, [fin.inc, empireIncomeInput, empireSavingsRate, empireReturnRate]);

  const saveTx = e => {
    e.preventDefault();
    if (!amt) return;
    const finalAmt = calcAmt(amt);
    setTxs([{ id: Date.now(), type: view === 'add-inc' ? 'income' : 'expense', amount: finalAmt, description: desc + curNote(amt), date: dat, category: view === 'add-inc' ? undefined : cat, isAnt }, ...txs]);
    setAmt(''); setDesc(''); setDat(new Date().toISOString().split('T')[0]); setIsAnt(false); setView('dash');
    setInputCurrency('COP');
  };
  const delTx = id => { if (confirm('Eliminar transacción?')) setTxs(txs.filter(t => t.id !== id)); };

  const saveFx = () => {
    if (!fxName || !fxAmt) return;
    const finalAmt = calcAmt(fxAmt);
    const dayVal = fxDay ? parseInt(fxDay) : null;
    if (fxEdit) setFx(fx.map(i => i.id === fxEdit ? { ...i, name: fxName, amount: finalAmt, dueDay: dayVal } : i));
    else setFx([...fx, { id: Date.now(), name: fxName + curNote(fxAmt), amount: finalAmt, dueDay: dayVal }]);
    setFxName(''); setFxAmt(''); setFxDay(''); setFxEdit(null); setInputCurrency('COP');
  };
  const delFx = id => setFx(fx.filter(i => i.id !== id));
  const editFx = i => { setFxEdit(i.id); setFxName(i.name.split(' (USD')[0]); setFxAmt(String(i.amount)); setFxDay(i.dueDay ? String(i.dueDay) : ''); setInputCurrency('COP'); };

  const saveDebt = () => {
    if (!dName || !dTotal) return;
    const fTotal = calcAmt(dTotal);
    const fRem = dRem ? calcAmt(dRem) : fTotal;
    const p = { id: dEdit || Date.now(), name: dName + (dEdit ? '' : curNote(dTotal)), total: fTotal, remaining: fRem, dueDate: dDue, isPaid: false };
    if (dEdit) setDebts(debts.map(d => d.id === dEdit ? { ...d, ...p, name: dName } : d));
    else setDebts([...debts, p]);
    setDName(''); setDTotal(''); setDRem(''); setDDue(''); setDEdit(null); setInputCurrency('COP');
  };
  const delDebt = id => { if (confirm('Eliminar deuda?')) setDebts(debts.filter(d => d.id !== id)); };
  const editDebt = d => { setDEdit(d.id); setDName(d.name.split(' (USD')[0]); setDTotal(String(d.total)); setDRem(String(d.remaining)); setDDue(d.dueDate || ''); setInputCurrency('COP'); };
  const payDebt = id => setDebts(debts.map(d => d.id === id ? { ...d, isPaid: true, remaining: 0 } : d));

  const askZenBot = async () => {
    setZbLoad(true); setZbTxt('');
    const fxList = fx.map(f => f.name + ':' + fc(f.amount)).join(', ');
    const dList = debts.filter(d => !d.isPaid).map(d => d.name + ':' + fc(d.remaining)).join(', ');
    const prompt = 'Eres un asesor financiero élite. Analiza: Ingresos:' + fc(fin.inc) + ', Ahorro sagrado 10%:' + fc(fin.sacred) + ', Gastos fijos:' + fc(fin.fxTot) + '(' + (fxList || 'sin datos') + ')' + ', Deudas:' + (dList || 'sin deudas') + ', Meses libertad:' + fin.mFree + ', Pool inversión:' + fc(fin.sacredAndExtra) + ', Hormigas:' + fc(fin.ant) + '. Dame 3 consejos concretos basados en El Hombre Más Rico de Babilonia y Padre Rico. Sin emojis. Max 4 oraciones.';
    try {
      const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=' + API_KEY, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }) });
      const d = await r.json();
      setZbTxt(d.candidates?.[0]?.content?.parts?.[0]?.text || 'Mantén el enfoque. Capital primero.');
    } catch { setZbTxt(VOICE.error_generic); }
    setZbLoad(false);
  };

  const cats = { wants: { label: txt.wants, color: '#FB7185' }, needs: { label: txt.needs, color: '#60A5FA' }, savings: { label: txt.savings_cat, color: '#34D399' } };

  return (
    <div id="capital-container" className="tab-container" style={{ paddingBottom: '40px' }}>
      
      {/* Cabecera Principal */}
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '20px', width: '100%' }}>
        <h3 
          className="display-lg" 
          onClick={() => setInfoOpen(true)}
          style={{ color: 'var(--gold-light)', textAlign: 'center', margin: 0, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
          title={lang.startsWith('en') ? 'Click for info' : 'Clic para info'}
        >
          <Landmark size={22} color="var(--gold-mid)" />
          <span>{txt.title}</span>
        </h3>
        <p className="label" style={{ color: 'var(--white-dim)', textAlign: 'center', marginTop: '4px', margin: 0 }}>{txt.method}</p>
      </div>

      {view === 'dash' && (
        <div className="animate-fadeIn" style={{
          borderRadius: 'var(--radius-lg)',
          border: theme === 'light' ? '1px solid rgba(212,168,83,0.25)' : '1px solid var(--black-border)',
          padding: '16px',
          background: theme === 'light' ? 'rgba(255, 255, 255, 0.75)' : 'linear-gradient(180deg, rgba(20,20,25,0.4) 0%, rgba(10,10,12,0.6) 100%)',
          boxShadow: theme === 'light' ? '0 10px 30px rgba(0,0,0,0.04)' : 'inset 0 0 20px rgba(0,0,0,0.8)',
          boxSizing: 'border-box'
        }}>

          {/* ⚜️ SUBTAB BAR MODULAR (Estilo Alquimia) */}
          <div 
            id="balanz-subtab-bar" 
            className="subtab-container" 
            style={{ 
              display: 'flex', 
              gap: '6px', 
              overflowX: 'auto', 
              paddingBottom: '8px', 
              marginBottom: '16px', 
              WebkitOverflowScrolling: 'touch' 
            }}
          >
            {BALANZ_SUBTABS.map(t => (
              <button 
                key={t.id} 
                id={`balanz-subtab-${t.id}`}
                onClick={() => setBalanzSub(t.id)} 
                className={`btn-tab ${balanzSub === t.id ? 'active' : ''}`}
                style={{ flex: '0 0 auto', minWidth: '95px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center' }}>{t.icon}</span>
                <span>{t.label}</span>
              </button>
            ))}
          </div>

          {/* ─── 1. SUBTAB: RESUMEN & FLUJO ─── */}
          {balanzSub === 'resumen' && (
            <div id="balanz-view-resumen" className="animate-fadeIn">
              {/* Selector de Meses */}
          <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', marginBottom: '20px' }}>
            <button onClick={() => navM(-1)} style={{ background: 'none', border: 'none', color: 'var(--gold-mid)', cursor: 'pointer' }}><ChevronLeft size={20} /></button>
            <span style={{ fontFamily: 'var(--font-ui)', fontWeight: 600, color: 'var(--gold-light)', fontSize: '1.1rem' }}>{mTitle(monthD)}</span>
            <button onClick={() => navM(1)} style={{ background: 'none', border: 'none', color: 'var(--gold-mid)', cursor: 'pointer' }}><ChevronRight size={20} /></button>
          </div>

          {/* Grid de Métricas Principales */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
            {[
              { label: txt.kpi_labels[0], val: fshort(fin.inc), color: 'var(--violet-elite)', icon: <TrendingUp size={14} /> },
              { label: txt.kpi_labels[1], val: fshort(fin.sacred), color: '#D4A853', icon: <Shield size={14} /> },
              { label: txt.kpi_labels[2], val: fshort(fin.fxTot), color: '#60A5FA', icon: <Home size={14} /> },
              { label: txt.kpi_labels[3], val: fshort(fin.debtTot), color: fin.debtTot > 0 ? '#FB7185' : '#34D399', icon: <AlertTriangle size={14} /> },
            ].map((k, i) => (
              <div key={i} className="card" style={{ padding: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: k.color, marginBottom: '6px' }}>{k.icon}<span style={{ fontSize: '0.6rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase' }}>{k.label}</span></div>
                <p style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '1rem', color: k.color }}>{k.val}</p>
              </div>
            ))}
          </div>

          {fin.critical && (
            <div className="card" style={{ padding: '14px', marginBottom: '16px', background: 'rgba(251,113,133,0.1)', borderColor: 'var(--red-alert)', display: 'flex', gap: '10px', alignItems: 'center' }}>
              <AlertTriangle size={18} color="var(--red-alert)" />
              <p style={{ fontSize: '0.8rem', color: 'var(--red-alert)', fontWeight: 600 }}>{txt.alert_critical}</p>
            </div>
          )}

          {/* Botones de Registro rápido */}
          <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
            <button className="btn-gold" onClick={() => setView('add-inc')} style={{ flex: 1, padding: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: 'pointer' }}><Plus size={16} />{txt.income}</button>
            <button className="btn-ghost" onClick={() => setView('add-exp')} style={{ flex: 1, padding: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: 'pointer' }}><Minus size={16} />{txt.expense}</button>
          </div>

              {/* 💼 FUENTES DE INGRESOS MENSUALES */}
          <div className="card animate-fadeUp" style={{ padding: '18px', marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', width: '100%' }}>
              <div>
                <p className="label" style={{ color: 'var(--white-dim)', marginBottom: '4px' }}>{txt.income_sources_title}</p>
                <p style={{ fontSize: '0.72rem', color: 'var(--gold-mid)', fontWeight: 600, margin: 0 }}>
                  {isEs ? `Ingreso mensual total: ${fc(fin.inc)}` : `Total monthly income: ${fc(fin.inc)}`}
                </p>
              </div>
              <button onClick={() => setView('cfg-income')} style={{ background: 'none', border: '1px solid rgba(212,168,83,0.3)', borderRadius: 'var(--radius-sm)', padding: '4px 10px', color: 'var(--gold-mid)', cursor: 'pointer', fontSize: '0.65rem', fontWeight: 700 }}>
                {txt.manage}
              </button>
            </div>

            {incomeBreakdown.length > 0 ? (
              <div style={{ marginBottom: '12px' }}>
                <svg viewBox="0 0 100 6" width="100%" height="8px" style={{ display: 'block', borderRadius: '3px', overflow: 'hidden', marginBottom: '10px' }}>
                  {(() => {
                    let accumulatedWidth = 0;
                    const colors = {
                      Trabajo: 'var(--violet-elite)',
                      Freelance: '#A78BFA',
                      Inversión: '#34D399',
                      Contenido: 'var(--gold-mid)'
                    };
                    return incomeBreakdown.map((item, idx) => {
                      const x = accumulatedWidth;
                      accumulatedWidth += item.pct;
                      return (
                        <rect 
                          key={idx} 
                          x={x} 
                          y="0" 
                          width={item.pct} 
                          height="6" 
                          fill={colors[item.type] || 'gray'} 
                        />
                      );
                    });
                  })()}
                </svg>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', fontSize: '0.65rem', color: 'var(--white-dim)' }}>
                  {incomeBreakdown.map((item, idx) => {
                    const colors = {
                      Trabajo: 'var(--violet-elite)',
                      Freelance: '#A78BFA',
                      Inversión: '#34D399',
                      Contenido: 'var(--gold-mid)'
                    };
                    return (
                      <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <div style={{ width: '8px', height: '8px', background: colors[item.type], borderRadius: '50%' }} />
                        <span>{item.type}: <strong>{item.pct.toFixed(0)}%</strong> ({fshort(item.amount)})</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <p style={{ fontSize: '0.75rem', color: 'var(--white-dim)', textAlign: 'center', padding: '10px 0', margin: '0 0 12px 0' }}>
                {isEs ? 'No has configurado ninguna fuente de ingresos.' : 'No income sources configured.'}
              </p>
            )}
            
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px', display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
              <span style={{ fontSize: '0.68rem', color: 'var(--white-dim)', fontWeight: 600 }}>⏳ {txt.life_hour_value}</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', fontWeight: 700, color: 'var(--gold-light)' }}>
                {fc(valorHoraVida)}/h
              </span>
            </div>
          </div>

              {/* Plan Babilonia Detallado */}
          <div className="card" style={{ padding: '18px', marginBottom: '16px', background: 'rgba(212,168,83,0.03)', borderColor: 'rgba(212,168,83,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <p className="label" style={{ color: 'var(--gold-mid)' }}>{txt.babylon_flow}</p>
              <button onClick={() => setInfoOpen(true)} style={{ background: 'none', border: 'none', color: 'var(--gold-mid)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.62rem', fontWeight: 700 }}>
                {txt.how} <Info size={12} />
              </button>
            </div>
            {[
              { step: '1', label: txt.step_labels[0], val: fc(fin.sacred), color: '#D4A853', note: txt.sacred_note },
              { step: '2', label: txt.step_labels[1], val: fc(fin.fxTot), color: '#60A5FA', note: txt.fx_note(fx.length) },
              { step: '3', label: txt.step_labels[2], val: fc(fin.debtPay), color: '#FB7185', note: txt.debt_note(fin.mFree) },
              { step: '4', label: txt.step_labels[3], val: fc(fin.sacredAndExtra), color: '#34D399', note: txt.pool_note },
            ].map((s, i) => (
              <div key={i} style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: i < 3 ? '1px solid var(--black-border)' : 'none', width: '100%' }}>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <span style={{ width: '22px', height: '22px', borderRadius: '50%', background: s.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6rem', fontWeight: 700, color: '#000', flexShrink: 0 }}>{s.step}</span>
                  <div>
                    <p style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--white-soft)', margin: 0 }}>{s.label}</p>
                    <p style={{ fontSize: '0.65rem', color: 'var(--white-dim)', margin: 0 }}>{s.note}</p>
                  </div>
                </div>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '0.85rem', color: s.color, whiteSpace: 'nowrap' }}>{s.val}</span>
              </div>
            ))}
          </div>

              {/* Movimientos Recientes */}
          <div className="card" style={{ padding: '18px', marginBottom: '20px' }}>
            <p className="label" style={{ color: 'var(--white-dim)', marginBottom: '14px' }}>{txt.recent_mvmts}</p>
            {monthly.length === 0 ? (
              <p style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--white-dim)', padding: '16px 0' }}>{VOICE.empty_transactions}</p>
            ) : monthly.slice(0, 6).map(t => (
              <div key={t.id} style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '12px', marginBottom: '12px', borderBottom: '1px solid var(--black-border)', width: '100%' }}>
                <div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--white-soft)', margin: 0 }}>{t.description || txt.no_desc}</p>
                  <p style={{ fontSize: '0.6rem', color: 'var(--white-dim)', marginTop: '3px', margin: '3px 0 0' }}>{fmtD(t.date)}{t.isAnt ? ` ${txt.ant_label}` : ''} - {t.type === 'income' ? txt.income_label : (cats[t.category]?.label || txt.expense).toUpperCase()}{t.type === 'expense' && ` • ⏳ ${(t.amount / (valorHoraVida || 1)).toFixed(1)}h de vida`}</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', fontWeight: 700, color: t.type === 'income' ? 'var(--violet-elite)' : 'var(--white-soft)' }}>{t.type === 'income' ? '+' : '-'}{fc(t.amount)}</span>
                  <button onClick={() => delTx(t.id)} style={{ background: 'none', border: 'none', color: 'var(--white-dim)', cursor: 'pointer' }}><Trash2 size={13} /></button>
                </div>
              </div>
            ))}
          </div>

              {/* Frase / Tip */}
          <div className="card" style={{ padding: '16px 36px 16px 16px', marginBottom: '20px', background: theme === 'light' ? 'rgba(255, 255, 255, 0.9)' : 'rgba(212,168,83,0.03)', borderColor: 'rgba(212,168,83,0.18)', position: 'relative', overflow: 'hidden' }}>
            {/* Botón de recarga rotativo */}
            <button 
              onClick={handleRotateTip}
              style={{
                position: 'absolute',
                top: '12px',
                right: '12px',
                background: 'none',
                border: 'none',
                color: 'var(--gold-mid)',
                opacity: 0.4,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s',
                padding: '4px',
                zIndex: 10
              }}
              onMouseEnter={e => e.currentTarget.style.opacity = 1}
              onMouseLeave={e => e.currentTarget.style.opacity = 0.4}
              title="Siguiente máxima financiera"
            >
              <RotateCcw size={12} />
            </button>
            <div style={{ display: 'flex', gap: '10px' }}>
              <Lightbulb size={18} color="var(--gold-mid)" style={{ flexShrink: 0 }} />
              <div>
                <p style={{ fontStyle: 'italic', fontSize: '0.82rem', color: 'var(--white-soft)', marginBottom: '6px', margin: 0 }}>"{activeTip.q}"</p>
                <p className="label" style={{ color: 'var(--gold-deep)', textAlign: 'right', margin: 0 }}>— {activeTip.a}</p>
              </div>
            </div>
          </div>
            </div>
          )}

          {/* ─── 2. SUBTAB: DEFENSA & FUGAS ─── */}
          {balanzSub === 'defensa' && (
            <div id="balanz-view-defensa" className="animate-fadeIn">
              {/* 🎯 ALERTA Y GESTIÓN DÍA 1 DE CADA MES */}
          {needsDayOneAlert && (
            <div 
              className="card-gold animate-shake" 
              style={{ 
                padding: '14px 18px', 
                marginBottom: '20px', 
                border: '1.5px solid var(--gold-mid)', 
                background: theme === 'light' ? 'linear-gradient(135deg, rgba(212,168,83,0.15), rgba(255,255,255,0.9))' : 'linear-gradient(135deg, rgba(212,168,83,0.15), rgba(12,12,16,0.95))',
                borderRadius: 'var(--radius-lg)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                boxShadow: '0 0 20px rgba(212,168,83,0.2)'
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                  <span style={{ fontSize: '1.1rem' }}>📅</span>
                  <span className="label" style={{ color: 'var(--gold-mid)', fontSize: '0.65rem', fontWeight: 900, letterSpacing: '0.12em' }}>
                    {isEs ? 'ALINEACIÓN DÍA 1: PRESUPUESTO MENSUAL' : 'DAY 1 ALIGNMENT: MONTHLY BUDGET'}
                  </span>
                </div>
                <p style={{ fontSize: '0.72rem', color: 'var(--white-soft)', margin: 0, lineHeight: 1.4 }}>
                  {isEs 
                    ? 'Es momento de ajustar y sellar tus reglas de presupuesto y límite diario para este ciclo.'
                    : 'Time to set and seal your budget rules and daily cap for this cycle.'}
                </p>
              </div>
              <button 
                onClick={() => {
                  setTempWantsPct(budgetConfig?.wantsPct || 30);
                  setTempCustomCap(budgetConfig?.customCap ? String(budgetConfig.customCap) : '');
                  setTempUseCustomCap(!!budgetConfig?.useCustomCap);
                  setShowDayOneModal(true);
                }}
                className="btn-gold card-glow"
                style={{ padding: '8px 12px', fontSize: '0.65rem', fontWeight: 900, whiteSpace: 'nowrap', cursor: 'pointer' }}
              >
                {isEs ? 'CONFIGURAR ⚙️' : 'SETUP ⚙️'}
              </button>
            </div>
          )}

          {/* 🛡️ TÉCNICA DE CONTROL DE PRESUPUESTO & LÍMITE DIARIO (REGLA 50/30/20) */}
          <div className="card animate-fadeUp" style={{ padding: '18px', marginBottom: '16px', borderLeft: '4px solid #FB7185' }}>
            <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <PiggyBank size={18} color="#FB7185" />
                <span className="label" style={{ color: 'var(--gold-mid)', letterSpacing: '0.1em', fontSize: '0.65rem', fontWeight: 800 }}>
                  {isEs ? 'CONTROL DE PRESUPUESTO & LÍMITE DIARIO (50/30/20)' : 'BUDGET CONTROL & DAILY LIMIT (50/30/20)'}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '0.6rem', color: 'var(--white-dim)', background: 'rgba(251,113,133,0.1)', padding: '2px 8px', borderRadius: '6px', fontWeight: 700 }}>
                  {isEs ? 'Antigasto' : 'Anti-Overspend'}
                </span>
                <button 
                  onClick={() => {
                    setTempWantsPct(budgetConfig?.wantsPct || 30);
                    setTempCustomCap(budgetConfig?.customCap ? String(budgetConfig.customCap) : '');
                    setTempUseCustomCap(!!budgetConfig?.useCustomCap);
                    setShowDayOneModal(true);
                  }}
                  style={{ background: 'none', border: '1px solid rgba(212,168,83,0.35)', borderRadius: '6px', padding: '3px 8px', color: 'var(--gold-mid)', fontSize: '0.6rem', fontWeight: 800, cursor: 'pointer', transition: 'all 0.2s' }}
                >
                  {isEs ? '⚙️ REGLAS DÍA 1' : '⚙️ DAY 1 RULES'}
                </button>
              </div>
            </div>

            <p style={{ fontSize: '0.72rem', color: 'var(--white-dim)', lineHeight: 1.45, marginBottom: '14px', margin: '0 0 14px' }}>
              {isEs 
                ? 'La regla 50/30/20 asigna el 30% a deseos o gastos libres. Controla tu límite diario para frenar gastos impulsivos u hormiga en tiempo real:'
                : 'The 50/30/20 rule caps discretionary spending at 30%. Control your daily free spending budget in real-time to prevent impulse drain:'}
            </p>

            {/* Tarjeta de Límite Diario Hoy */}
            <div style={{ 
              background: budgetStats.isDailyOver 
                ? 'rgba(239,68,68,0.08)' 
                : (theme === 'light' ? 'rgba(52,211,153,0.06)' : 'rgba(255,255,255,0.02)'),
              border: budgetStats.isDailyOver 
                ? '1px solid var(--red-alert)' 
                : (theme === 'light' ? '1px solid rgba(52,211,153,0.2)' : '1px solid var(--black-border)'),
              borderRadius: 'var(--radius-md)',
              padding: '14px',
              marginBottom: '14px'
            }}>
              <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', width: '100%' }}>
                <span style={{ fontSize: '0.65rem', fontWeight: 900, color: budgetStats.isDailyOver ? 'var(--red-alert)' : '#34D399', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {budgetStats.isDailyOver 
                    ? (isEs ? '🔴 ¡ALERTA SOBREGASTO HOY!' : '🔴 OVERSPENDING ALERT TODAY!') 
                    : (isEs ? '🟢 LÍMITE DIARIO DE GASTO LIBRE' : '🟢 DAILY FREE SPENDING CAP')}
                </span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', fontWeight: 900, color: 'var(--gold-light)' }}>
                  {isEs ? 'Máx:' : 'Cap:'} {fc(budgetStats.dailyCap)}/{isEs ? 'día' : 'day'}
                </span>
              </div>

              <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '6px', width: '100%' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--white-soft)' }}>
                  {isEs ? 'Gastado hoy en caprichos/hormiga:' : 'Spent today on wants/ant:'} <strong>{fc(budgetStats.todaySpent)}</strong>
                </span>
                <span style={{ fontSize: '0.68rem', fontWeight: 700, color: budgetStats.isDailyOver ? 'var(--red-alert)' : 'var(--white-dim)' }}>
                  {budgetStats.isDailyOver 
                    ? (isEs ? `Excedido por +${fc(budgetStats.todaySpent - budgetStats.dailyCap)}` : `Over by +${fc(budgetStats.todaySpent - budgetStats.dailyCap)}`)
                    : (isEs ? `Disponible hoy: ${fc(Math.max(budgetStats.dailyCap - budgetStats.todaySpent, 0))}` : `Remaining today: ${fc(Math.max(budgetStats.dailyCap - budgetStats.todaySpent, 0))}`)}
                </span>
              </div>

              {/* Barra de progreso del día */}
              <div style={{ height: '5px', borderRadius: '3px', background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                <div style={{ 
                  height: '100%', 
                  width: `${budgetStats.dailyCap > 0 ? Math.min((budgetStats.todaySpent / budgetStats.dailyCap) * 100, 100) : 0}%`, 
                  background: budgetStats.isDailyOver ? 'var(--red-alert)' : '#34D399',
                  transition: 'width 0.3s'
                }} />
              </div>
            </div>

            {/* Resumen Mensual de Caprichos / Deseos (30%) */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
              <div style={{ background: 'rgba(255,255,255,0.015)', border: '1px solid var(--black-border)', borderRadius: '8px', padding: '10px' }}>
                <span style={{ fontSize: '0.55rem', color: 'var(--white-dim)', display: 'block', marginBottom: '2px', textTransform: 'uppercase' }}>
                  {isEs ? 'Techo Mensual Deseos (30%)' : 'Monthly Wants Cap (30%)'}
                </span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', fontWeight: 700, color: 'var(--gold-mid)' }}>
                  {fc(budgetStats.monthlyWantsCap)}
                </span>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.015)', border: '1px solid var(--black-border)', borderRadius: '8px', padding: '10px' }}>
                <span style={{ fontSize: '0.55rem', color: 'var(--white-dim)', display: 'block', marginBottom: '2px', textTransform: 'uppercase' }}>
                  {isEs ? 'Acumulado Deseos/Hormiga' : 'Monthly Wants Spent'}
                </span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', fontWeight: 700, color: budgetStats.isMonthlyOver ? 'var(--red-alert)' : '#FB7185' }}>
                  {fc(budgetStats.monthlyWantsSpent)}
                </span>
              </div>
            </div>

            {/* Horas de vida perdidas en impulsos */}
            {budgetStats.hoursLost > 0 && (
              <div style={{ background: 'rgba(212,168,83,0.04)', border: '1px solid rgba(212,168,83,0.15)', borderRadius: '8px', padding: '10px', fontSize: '0.7rem', color: 'var(--gold-light)', lineHeight: 1.4, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Clock size={16} color="var(--gold-mid)" style={{ flexShrink: 0 }} />
                <span>
                  {isEs 
                    ? `Tus gastos impulsivos / hormiga te han costado ${budgetStats.hoursLost.toFixed(1)} horas de vida trabajadas este mes.` 
                    : `Impulsive / ant spending has cost you ${budgetStats.hoursLost.toFixed(1)} working life hours this month.`}
                </span>
              </div>
            )}
          </div>

              {/* ─── UPGRADE: GASTOS FIJOS INTERACTIVOS CON CHECKMENSUAL ─── */}
          <div className="card" style={{ padding: '18px', marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div>
                <p className="label" style={{ color: 'var(--white-dim)', marginBottom: '4px' }}>{txt.fixed_title}</p>
                <p style={{ fontSize: '0.72rem', color: 'var(--gold-mid)', fontWeight: 600, margin: 0 }}>
                  {txt.covered_count(fxStats.coveredCount, fxStats.totalCount, fc(fxStats.coveredAmt), fc(fin.fxTot))}
                </p>
              </div>
              <button onClick={() => setView('cfg-fx')} style={{ background: 'none', border: '1px solid rgba(96,165,250,0.3)', borderRadius: 'var(--radius-sm)', padding: '4px 10px', color: '#60A5FA', cursor: 'pointer', fontSize: '0.65rem', fontWeight: 700 }}>{txt.manage}</button>
            </div>

            {/* Banner de dopamina / información sobre persistencia mensual */}
            <div style={{ 
              display: 'flex', 
              gap: '10px', 
              background: 'rgba(212,168,83,0.03)', 
              border: '1px dashed rgba(212,168,83,0.2)', 
              borderRadius: 'var(--radius-sm)', 
              padding: '10px 12px', 
              marginBottom: '14px', 
              alignItems: 'flex-start' 
            }}>
              <Info size={14} style={{ color: 'var(--gold-mid)', flexShrink: 0, marginTop: '2px' }} />
              <p style={{ fontSize: '0.65rem', color: 'var(--white-soft)', lineHeight: 1.45, margin: 0 }}>
                <strong style={{ color: 'var(--gold-light)' }}>{txt.auto_persist}</strong> {txt.auto_persist_desc}
              </p>
            </div>

            {/* Progress bar de gastos cubiertos */}
            {fxStats.totalCount > 0 && (
              <div style={{ marginBottom: '16px' }}>
                <div style={{ height: '5px', borderRadius: '99px', background: 'rgba(255,255,255,0.06)', overflow: 'hidden', marginBottom: '6px' }}>
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: fxStats.pct + '%' }}
                    transition={{ type: "spring", stiffness: 60, damping: 15 }}
                    style={{ height: '100%', borderRadius: '99px', background: 'linear-gradient(90deg, #60A5FA, #34D399)' }} 
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.6rem', color: 'var(--white-dim)' }}>
                  <span>{txt.pct_covered(fxStats.pct.toFixed(0))}</span>
                  <span>{txt.pct_pending(fc(fin.fxTot - fxStats.coveredAmt))}</span>
                </div>
              </div>
            )}

            {/* Badges de éxito */}
            {fxStats.pct === 100 && fxStats.totalCount > 0 && (
              <div className="animate-scaleIn" style={{ display: 'flex', gap: '8px', alignItems: 'center', background: 'rgba(52,211,153,0.1)', border: '1px solid #34D399', borderRadius: 'var(--radius-sm)', padding: '10px', marginBottom: '16px', justifyContent: 'center' }}>
                <Award size={16} color="#34D399" />
                <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#34D399', letterSpacing: '0.05em' }}>{txt.badge_100}</span>
              </div>
            )}

            {/* Listado de items con check interactivo */}
            {fx.length === 0 ? (
              <p style={{ fontSize: '0.75rem', color: 'var(--white-dim)', textAlign: 'center', padding: '10px 0' }}>{VOICE.empty_fixed_expenses}</p>
            ) : (
              [...fx].sort((a, b) => (a.dueDay || 99) - (b.dueDay || 99)).map(f => {
                const paidList = fxPaid[monthKey] || [];
                const isPaid = paidList.includes(f.id);
                const today = new Date().getDate();
                const isOverdue = f.dueDay && f.dueDay < today && !isPaid;
                const isClose = f.dueDay && f.dueDay >= today && f.dueDay <= today + 5 && !isPaid;

                return (
                  <div key={f.id} style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--black-border)', opacity: isPaid ? 0.45 : 1, transition: 'all 0.25s', width: '100%' }}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      
                      {/* Checkbox Interactivo */}
                      <button 
                        onClick={() => toggleFxPaid(f.id)} 
                        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, marginRight: '12px', display: 'flex', alignItems: 'center' }}
                      >
                        <CheckCircle2 
                          size={20} 
                          fill={isPaid ? '#34D399' : 'transparent'} 
                          color={isPaid ? 'var(--black-void)' : 'rgba(255,255,255,0.18)'} 
                        />
                      </button>

                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontSize: '0.85rem', color: 'var(--white-soft)', fontWeight: 600, textDecoration: isPaid ? 'line-through' : 'none' }}>{f.name} • ⏳ {(f.amount / (valorHoraVida || 1)).toFixed(1)}h de vida</span>
                        {f.dueDay && (
                          <span style={{ fontSize: '0.58rem', color: isPaid ? 'var(--white-dim)' : isOverdue ? 'var(--red-alert)' : isClose ? '#FBBF24' : 'var(--white-dim)', fontWeight: 700 }}>
                            {isPaid ? txt.fixed_covered : isOverdue ? txt.fixed_overdue : isClose ? txt.fixed_soon : txt.fixed_day} {f.dueDay}
                          </span>
                        )}
                      </div>
                    </div>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', fontWeight: 700, color: '#60A5FA' }}>{fc(f.amount)}</span>
                  </div>
                );
              })
            )}
            
            {fx.length > 0 && (
              <div style={{ marginTop: '12px', display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.05)', width: '100%' }}>
                <span style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--white-dim)' }}>{txt.fixed_total}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#60A5FA' }}>{fc(fin.fxTot)}</span>
              </div>
            )}
          </div>

              {/* 🔍 DETECTOR DE FUGAS DE GASTOS */}
          <div className="card animate-fadeUp" style={{ padding: '18px', marginBottom: '16px', borderLeft: '4px solid #F59E0B' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertTriangle size={18} color="#F59E0B" />
                <span className="label" style={{ color: 'var(--gold-mid)', letterSpacing: '0.1em', fontSize: '0.65rem', fontWeight: 800 }}>
                  {isEs ? 'DETECTOR DE FUGAS DE GASTOS' : 'EXPENSE LEAK DETECTOR'}
                </span>
              </div>
              <div style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                background: leakAnalysis.healthLevel === 'red' ? 'rgba(239,68,68,0.1)' : leakAnalysis.healthLevel === 'yellow' ? 'rgba(251,191,36,0.1)' : 'rgba(52,211,153,0.1)',
                border: `1px solid ${leakAnalysis.healthLevel === 'red' ? '#EF4444' : leakAnalysis.healthLevel === 'yellow' ? '#FBBF24' : '#34D399'}`,
                borderRadius: '20px', padding: '3px 10px'
              }}>
                <span style={{ fontSize: '0.65rem' }}>{leakAnalysis.healthEmoji}</span>
                <span style={{ fontSize: '0.58rem', fontWeight: 800, color: leakAnalysis.healthLevel === 'red' ? '#EF4444' : leakAnalysis.healthLevel === 'yellow' ? '#FBBF24' : '#34D399' }}>
                  {leakAnalysis.healthLabel}
                </span>
              </div>
            </div>

            {/* Radiografía: Real vs Ideal 50/30/20 */}
            <p style={{ fontSize: '0.62rem', fontWeight: 800, color: 'var(--white-dim)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '8px', margin: '0 0 8px' }}>
              {isEs ? 'RADIOGRAFÍA DE GASTO VS REGLA 50/30/20' : 'SPENDING X-RAY VS 50/30/20 RULE'}
            </p>
            {leakAnalysis.catBreakdown.map((c, i) => {
              const label = c.cat === 'needs' ? (isEs ? 'Necesidades' : 'Needs') : c.cat === 'wants' ? (isEs ? 'Deseos' : 'Wants') : (isEs ? 'Inversión' : 'Savings');
              const color = c.cat === 'needs' ? '#60A5FA' : c.cat === 'wants' ? '#FB7185' : '#34D399';
              const isOver = c.pctReal > c.pctIdeal;
              return (
                <div key={i} style={{ marginBottom: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', marginBottom: '3px' }}>
                    <span style={{ color: 'var(--white-soft)', fontWeight: 600 }}>{label}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', color: isOver ? '#EF4444' : color, fontWeight: 700 }}>
                      {c.pctReal.toFixed(0)}% {isOver ? `↑` : '✓'} <span style={{ color: 'var(--white-dim)', fontWeight: 400 }}>({isEs ? 'ideal' : 'ideal'}: {c.pctIdeal}%)</span>
                    </span>
                  </div>
                  <div style={{ height: '4px', borderRadius: '2px', background: 'rgba(255,255,255,0.06)', position: 'relative' }}>
                    {/* Barra ideal (fondo sutil) */}
                    <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', width: `${c.pctIdeal}%`, background: `${color}22`, borderRadius: '2px' }} />
                    {/* Barra real */}
                    <div style={{ position: 'relative', height: '100%', width: `${Math.min(c.pctReal, 100)}%`, background: isOver ? '#EF4444' : color, borderRadius: '2px', transition: 'width 0.3s' }} />
                  </div>
                </div>
              );
            })}

            {/* Gasto total vs ingreso */}
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              background: 'rgba(255,255,255,0.02)', border: '1px solid var(--black-border)',
              borderRadius: '8px', padding: '10px', marginBottom: '14px', marginTop: '4px'
            }}>
              <span style={{ fontSize: '0.65rem', color: 'var(--white-dim)' }}>
                {isEs ? 'Ratio gasto/ingreso:' : 'Spend/income ratio:'}
              </span>
              <span style={{
                fontFamily: 'var(--font-mono)', fontSize: '0.82rem', fontWeight: 900,
                color: leakAnalysis.spendRatio > 95 ? '#EF4444' : leakAnalysis.spendRatio > 80 ? '#FBBF24' : '#34D399'
              }}>
                {leakAnalysis.spendRatio.toFixed(0)}%
              </span>
            </div>

            {/* Top Fugas Hormiga */}
            {leakAnalysis.antExpenses.length > 0 && (
              <div style={{ marginBottom: '14px' }}>
                <p style={{ fontSize: '0.62rem', fontWeight: 800, color: '#FB7185', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '8px', margin: '0 0 8px' }}>
                  🐜 {isEs ? `TOP FUGAS HORMIGA DEL MES (${fc(leakAnalysis.antTotal)} = ${leakAnalysis.antHours.toFixed(1)}h de vida)` : `TOP ANT LEAKS THIS MONTH (${fc(leakAnalysis.antTotal)} = ${leakAnalysis.antHours.toFixed(1)}h of life)`}
                </p>
                {leakAnalysis.antExpenses.map((t, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: i < leakAnalysis.antExpenses.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--white-soft)' }}>
                      <span style={{ color: '#FB7185', fontWeight: 700 }}>#{i + 1}</span> {t.description || (isEs ? 'Sin descripción' : 'No description')}
                    </span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', fontWeight: 700, color: '#FB7185' }}>-{fc(t.amount)}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Gastos Repetitivos */}
            {leakAnalysis.repetitive.length > 0 && (
              <div>
                <p style={{ fontSize: '0.62rem', fontWeight: 800, color: '#F59E0B', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '8px', margin: '0 0 8px' }}>
                  🔄 {isEs ? 'GASTOS REPETITIVOS DETECTADOS' : 'REPETITIVE EXPENSES DETECTED'}
                </p>
                {leakAnalysis.repetitive.map((r, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: i < leakAnalysis.repetitive.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--white-soft)' }}>
                      "{r.desc}" <span style={{ color: 'var(--white-dim)', fontSize: '0.6rem' }}>×{r.count}</span>
                    </span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', fontWeight: 700, color: '#F59E0B' }}>{fc(r.total)}</span>
                  </div>
                ))}
              </div>
            )}

            {leakAnalysis.antExpenses.length === 0 && leakAnalysis.repetitive.length === 0 && (
              <p style={{ fontSize: '0.72rem', color: 'var(--white-dim)', textAlign: 'center', padding: '8px 0', margin: 0 }}>
                {isEs ? 'Sin fugas detectadas este mes. Registra gastos para activar el análisis.' : 'No leaks detected. Log expenses to activate analysis.'}
              </p>
            )}
          </div>



          {/* 🏛️ COHERENCIA DEL IMPERIO COMPACTO */}
          <div 
            onClick={() => setShowCoherenceModal(true)}
            className="card-gold card-glow" 
            style={{ 
              padding: '14px 20px', 
              marginBottom: '20px', 
              background: theme === 'light' ? 'linear-gradient(135deg, #FFFFFF 0%, #FAF6F0 100%)' : 'radial-gradient(circle at top right, rgba(212,168,83,0.08), var(--black-card))',
              border: '1px solid rgba(212,168,83,0.3)',
              borderRadius: 'var(--radius-lg)',
              cursor: 'pointer',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              boxShadow: '0 4px 20px rgba(212,168,83,0.1)',
              transition: 'all 0.3s ease'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                background: 'rgba(212,168,83,0.1)', width: '36px', height: '36px', borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: '1px solid rgba(212,168,83,0.3)'
              }}>
                <Award size={18} color="var(--gold-mid)" />
              </div>
              <div>
                <span className="label" style={{ color: 'var(--gold-mid)', fontSize: '0.65rem', letterSpacing: '0.12em', fontWeight: 800, display: 'block', marginBottom: '2px' }}>
                  {lang.startsWith('en') ? 'FINANCIAL COHERENCE SCORE' : 'SCORE DE COHERENCIA FINANCIERA'}
                </span>
                <span style={{ fontSize: '0.55rem', color: 'var(--white-dim)' }}>
                  {lang.startsWith('en') ? 'Tap to view details' : 'Toca para ver el análisis'}
                </span>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ 
                fontFamily: 'var(--font-mono)', fontSize: '1.4rem', fontWeight: 900, 
                color: coherenceScore >= 80 ? '#6EE7B7' : coherenceScore >= 50 ? 'var(--gold-mid)' : '#FB7185',
                textShadow: coherenceScore >= 80 ? '0 0 10px rgba(110, 231, 183, 0.4)' : 'none'
              }}>
                {coherenceScore}%
              </span>
              <ChevronRight size={18} color="var(--white-dim)" />
            </div>
          </div>

              {/* Deudas Activas */}
          <div className="card" style={{ padding: '18px', marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', width: '100%' }}>
              <p className="label" style={{ color: 'var(--white-dim)' }}>{txt.debts_title}</p>
              <button onClick={() => setView('cfg-debt')} style={{ background: 'none', border: '1px solid rgba(251,113,133,0.3)', borderRadius: 'var(--radius-sm)', padding: '4px 10px', color: '#FB7185', cursor: 'pointer', fontSize: '0.65rem', fontWeight: 700 }}>{txt.manage}</button>
            </div>
            {fin.aDebts.length === 0 ? (
              <p style={{ fontSize: '0.75rem', color: '#34D399', textAlign: 'center', padding: '10px 0' }}>{VOICE.empty_debts}</p>
            ) : fin.aDebts.map(d => {
              const days = daysBetween(d.dueDate);
              const pct = d.total > 0 ? Math.max(0, (1 - (d.remaining / d.total))) * 100 : 0;
              return (
                <div key={d.id} style={{ padding: '12px', borderRadius: 'var(--radius-sm)', background: 'rgba(251,113,133,0.03)', border: '1px solid rgba(251,113,133,0.12)', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px', width: '100%' }}>
                    <div>
                      <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--white-soft)', margin: 0 }}>{d.name}</p>
                      <p style={{ fontSize: '0.65rem', color: 'var(--white-dim)', margin: 0 }}>Total: {fc(d.total)}</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#FB7185', margin: 0 }}>{fc(d.remaining)}</p>
                      {days !== null && <p style={{ fontSize: '0.6rem', color: days <= 7 ? 'var(--red-alert)' : days <= 30 ? '#FBBF24' : 'var(--white-dim)', margin: 0 }}>{days < 0 ? 'Vencida hace ' + Math.abs(days) + 'd' : days + 'd restantes'}</p>}
                    </div>
                  </div>
                  <div style={{ height: '4px', borderRadius: '99px', background: 'rgba(255,255,255,0.08)' }}>
                    <div style={{ height: '100%', borderRadius: '99px', background: 'linear-gradient(90deg,#FB7185,#F43F5E)', width: pct + '%', transition: 'width 0.5s' }} />
                  </div>
                  <p style={{ fontSize: '0.6rem', color: 'var(--white-dim)', marginTop: '4px', margin: 0 }}>{txt.pct_paid(pct.toFixed(0))}</p>
                </div>
              );
            })}
          </div>

          {/* 🛡️ ESCALERA DE LIBERTAD FINANCIERA (FONDO DE PAZ ➔ INDEPENDENCIA FIRE) */}
          <div className="card animate-fadeUp" style={{ padding: '18px', marginBottom: '16px', borderLeft: '4px solid var(--gold-mid)' }}>
            <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', width: '100%' }}>
              <div>
                <p className="label" style={{ color: 'var(--gold-mid)', letterSpacing: '0.1em', fontSize: '0.65rem', fontWeight: 800, margin: 0, textTransform: 'uppercase' }}>
                  {isEs ? '🛡️ RUTA HACIA TU LIBERTAD FINANCIERA' : '🛡️ ROAD TO FINANCIAL FREEDOM'}
                </p>
                <p style={{ fontSize: '0.75rem', color: 'var(--white-soft)', fontWeight: 600, marginTop: '2px' }}>
                  {isEs ? 'Fondo de Paz (6 meses) ➔ Retiro Soberano FIRE (25 años)' : 'Peace Fund (6 months) ➔ Sovereign FIRE (25 years)'}
                </p>
              </div>
              <Shield size={20} color="var(--gold-mid)" />
            </div>

            {/* Total Acumulado */}
            <div style={{
              background: 'rgba(212,168,83,0.04)',
              border: '1px solid rgba(212,168,83,0.2)',
              borderRadius: '10px',
              padding: '12px',
              marginBottom: '14px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <span style={{ fontSize: '0.55rem', color: 'var(--white-dim)', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
                  {isEs ? 'Capital Total Acumulado' : 'Total Capital Accumulated'}
                </span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '1.25rem', fontWeight: 900, color: 'var(--gold-light)' }}>
                  {fc(totalAhorrado)}
                </span>
              </div>
              <div style={{ textAlign: 'right', fontSize: '0.58rem', color: 'var(--gold-mid)' }}>
                <div>USD: <strong>{peaceFundConverted.USD}</strong></div>
                <div>COP: <strong>{peaceFundConverted.COP}</strong></div>
                <div>EUR: <strong>{peaceFundConverted.EUR}</strong></div>
              </div>
            </div>

            {/* ── HITO 1: FONDO DE PAZ (FORTALEZA 6 MESES) ── */}
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--black-border)', borderRadius: '10px', padding: '12px', marginBottom: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '0.9rem' }}>🏰</span>
                  <span style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--white-soft)' }}>
                    {isEs ? 'Fase 1: Fondo de Paz (Blindaje 6 Meses)' : 'Phase 1: Peace Fund (6 Months Shield)'}
                  </span>
                </div>
                {emergencyFund && (
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: '4px',
                    background: `${emergencyFund.tierColor}15`,
                    border: `1px solid ${emergencyFund.tierColor}`,
                    borderRadius: '14px', padding: '2px 8px'
                  }}>
                    <span style={{ fontSize: '0.58rem' }}>{emergencyFund.tierEmoji}</span>
                    <span style={{ fontSize: '0.55rem', fontWeight: 900, color: emergencyFund.tierColor }}>
                      {emergencyFund.tier}
                    </span>
                  </div>
                )}
              </div>

              {fin.fxTot > 0 ? (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
                    <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '6px', padding: '6px 8px' }}>
                      <span style={{ fontSize: '0.52rem', color: 'var(--white-dim)', display: 'block' }}>
                        {isEs ? 'Meses de Supervivencia' : 'Months of Survival'}
                      </span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.95rem', fontWeight: 900, color: emergencyFund.tierColor }}>
                        {emergencyFund.monthsOfSurvival.toFixed(1)} / 6.0 m
                      </span>
                    </div>
                    <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '6px', padding: '6px 8px' }}>
                      <span style={{ fontSize: '0.52rem', color: 'var(--white-dim)', display: 'block' }}>
                        {isEs ? 'Meta de Paz (6 meses)' : 'Peace Goal (6 months)'}
                      </span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', fontWeight: 700, color: 'var(--gold-mid)' }}>
                        {fshort(emergencyFund.emergencyTarget)}
                      </span>
                    </div>
                  </div>

                  <div style={{ height: '6px', borderRadius: '99px', background: 'rgba(255,255,255,0.06)', overflow: 'hidden', marginBottom: '4px' }}>
                    <div style={{
                      height: '100%',
                      width: `${Math.min(100, emergencyFund.emergencyPct)}%`,
                      background: `linear-gradient(90deg, ${emergencyFund.tierColor}, var(--gold-mid))`,
                      borderRadius: '99px', transition: 'width 0.5s ease'
                    }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.58rem', color: 'var(--white-dim)' }}>
                    <span>{emergencyFund.emergencyPct.toFixed(0)}% completado</span>
                    <span>{emergencyFund.emergencyPct >= 100 ? (isEs ? '✅ Blindaje Completado' : '✅ Shielded') : (isEs ? 'En construcción' : 'In progress')}</span>
                  </div>
                </>
              ) : (
                <p style={{ fontSize: '0.68rem', color: 'var(--white-dim)', margin: '4px 0' }}>
                  {isEs ? 'Registra tus gastos fijos para calcular tu blindaje de 6 meses.' : 'Log fixed expenses to calculate 6-month shield.'}
                </p>
              )}
            </div>

            {/* ── HITO 2: RETIRO SOBERANO FIRE (25 AÑOS / REGLA DEL 4%) ── */}
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--black-border)', borderRadius: '10px', padding: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '0.9rem' }}>🎯</span>
                  <span style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--gold-light)' }}>
                    {isEs ? 'Fase 2: Libertad Absoluta FIRE (300 Meses / 25 Años)' : 'Phase 2: Total FIRE Freedom (300 Months / 25 Years)'}
                  </span>
                </div>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', fontWeight: 800, color: '#34D399' }}>
                  {firePct.toFixed(1)}%
                </span>
              </div>

              {fireGoal > 0 ? (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', fontSize: '0.65rem' }}>
                    <span style={{ color: 'var(--white-dim)' }}>
                      {isEs ? 'Meta Libertad Total (Regla 4%):' : 'Total Freedom Goal (4% Rule):'}
                    </span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, color: 'var(--gold-mid)' }}>
                      {fc(fireGoal)}
                    </span>
                  </div>
                  <div style={{ height: '6px', borderRadius: '99px', background: 'rgba(255,255,255,0.06)', overflow: 'hidden', marginBottom: '4px' }}>
                    <div style={{
                      height: '100%',
                      width: `${Math.min(100, firePct)}%`,
                      background: 'linear-gradient(90deg, #34D399, var(--gold-mid))',
                      borderRadius: '99px', transition: 'width 0.5s ease'
                    }} />
                  </div>
                  <p style={{ fontSize: '0.58rem', color: 'var(--white-dim)', margin: '4px 0 0', lineHeight: 1.35 }}>
                    {isEs 
                      ? 'Al alcanzar esta meta, el 4% de rendimiento anual pagará el 100% de tus gastos fijos de por vida.' 
                      : 'At this goal, a 4% annual return covers 100% of your fixed expenses forever.'}
                  </p>
                </>
              ) : (
                <p style={{ fontSize: '0.68rem', color: 'var(--white-dim)', margin: '4px 0' }}>
                  {isEs ? 'Configura tus gastos fijos para proyectar tu número FIRE.' : 'Configure fixed costs to calculate your FIRE number.'}
                </p>
              )}
            </div>
          </div>
            </div>
          )}

          {/* ─── 3. SUBTAB: BABILONIA & PROYECCIÓN ─── */}
          {balanzSub === 'babilonia' && (
            <div id="balanz-view-babilonia" className="animate-fadeIn">
              {/* 📈 BABYLON PROJECTOR — La Calculadora del Imperio */}
              <BabylonProjector />

              {/* 📈 PROYECCIÓN IMPERIAL A 5 AÑOS */}
          <div className="card animate-fadeUp" style={{ padding: '18px', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
              <TrendingUp size={16} color="var(--gold-mid)" />
              <span className="label" style={{ color: 'var(--gold-mid)', letterSpacing: '0.12em', fontSize: '0.65rem' }}>{txt.empire_proj}</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
              <div>
                <label style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', fontSize: '0.58rem', fontWeight: 700, color: 'var(--white-dim)', letterSpacing: '0.08em', marginBottom: '6px', textTransform: 'uppercase', width: '100%' }}>
                  <span>{txt.interest_rate_label}</span>
                  <span style={{ color: 'var(--gold-mid)' }}>{empireReturnRate}%</span>
                </label>
                
                {/* PRESETS FOR COUNTRY RATES */}
                <div style={{ display: 'flex', gap: '4px', overflowX: 'auto', marginBottom: '8px', paddingBottom: '4px', WebkitOverflowScrolling: 'touch' }}>
                  {[
                    { label: 'CO CDT (~11%)', val: 11 },
                    { label: 'ES (~7.5%)', val: 7.5 },
                    { label: 'US (~5%)', val: 5 },
                    { label: 'Custom', val: null }
                  ].map((p, idx) => {
                    const isSelected = p.val === null 
                      ? (empireReturnRate !== 11 && empireReturnRate !== 7.5 && empireReturnRate !== 5)
                      : empireReturnRate === p.val;
                    return (
                      <button
                        type="button"
                        key={idx}
                        onClick={() => p.val !== null && setEmpireReturnRate(p.val)}
                        style={{
                          background: isSelected ? 'rgba(212,168,83,0.1)' : 'transparent',
                          border: isSelected ? '1px solid var(--gold-mid)' : '1px solid var(--black-border)',
                          color: isSelected ? 'var(--gold-light)' : 'var(--white-dim)',
                          padding: '2px 6px',
                          borderRadius: '6px',
                          fontSize: '0.52rem',
                          fontWeight: 700,
                          cursor: p.val === null ? 'default' : 'pointer',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>

                <input
                  type="range"
                  min="1"
                  max="25"
                  step="0.5"
                  value={empireReturnRate}
                  onChange={e => setEmpireReturnRate(parseFloat(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--gold-mid)' }}
                />
              </div>
              <div>
                <label style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', fontSize: '0.58rem', fontWeight: 700, color: 'var(--white-dim)', letterSpacing: '0.08em', marginBottom: '6px', textTransform: 'uppercase', width: '100%' }}>
                  <span>{txt.savings_rate_label}</span>
                  <span style={{ color: 'var(--gold-mid)' }}>{empireSavingsRate}%</span>
                </label>
                <input
                  type="range"
                  min="5"
                  max="70"
                  step="5"
                  value={empireSavingsRate}
                  onChange={e => setEmpireSavingsRate(parseInt(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--gold-mid)' }}
                />
              </div>
            </div>

            <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--black-border)', borderRadius: 'var(--radius-md)', padding: '10px 0', marginBottom: '10px' }}>
              {(() => {
                const maxVal = Math.max(...empireProjData.map(d => d.balance)) * 1.05 || 1000;
                const points = empireProjData.filter((_, idx) => idx % 12 === 0).map((d, idx) => {
                  const x = 30 + (idx * (240 / 5));
                  const y = 80 - (d.balance / maxVal) * 65;
                  return { x, y, year: idx, balance: d.balance };
                });
                const pathD = points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

                return (
                  <svg viewBox="0 0 300 100" width="100%" style={{ overflow: 'visible' }}>
                    <line x1="30" y1="15" x2="270" y2="15" stroke="rgba(255,255,255,0.03)" />
                    <line x1="30" y1="47.5" x2="270" y2="47.5" stroke="rgba(255,255,255,0.03)" />
                    <line x1="30" y1="80" x2="270" y2="80" stroke="rgba(255,255,255,0.03)" />

                    <path d={pathD} fill="none" stroke="var(--gold-mid)" strokeWidth="2.5" />
                    
                    {points.map((p, idx) => (
                      <g key={idx}>
                        <circle cx={p.x} cy={p.y} r="3" fill="var(--gold-light)" stroke="var(--black-void)" strokeWidth="1" />
                        <text x={p.x} y="92" textAnchor="middle" fill="var(--white-dim)" fontSize="7" fontFamily="var(--font-mono)">
                          A{p.year}
                        </text>
                        <text x={p.x} y={p.y - 6} textAnchor="middle" fill="var(--white-soft)" fontSize="6" fontFamily="var(--font-mono)" fontWeight="700">
                          {fshort(p.balance)}
                        </text>
                      </g>
                    ))}
                  </svg>
                );
              })()}
            </div>

            <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--white-soft)', width: '100%' }}>
              <span>{isEs ? 'Capital Proyectado a 5 Años:' : 'Projected Capital at 5 Years:'}</span>
              <strong style={{ color: 'var(--gold-light)' }}>
                {fc(empireProjData[60]?.balance)}
              </strong>
            </div>
          </div>
            </div>
          )}

          {/* ─── 4. SUBTAB: ESCALERA DEL IMPERIO ─── */}
          {balanzSub === 'escalera' && (
            <div id="balanz-view-escalera" className="animate-fadeIn">
              {/* 🏰 ESCALERA DEL IMPERIO — Get Rich, Stay Rich */}
              <EmpirePhasesRoadmap />
            </div>
          )}

          {/* ─── 5. SUBTAB: BÓVEDA EV ─── */}
          {balanzSub === 'boveda_ev' && (
            <div id="balanz-view-boveda_ev" className="animate-fadeIn">
              {/* ⚖️ BÓVEDA DE DECISIONES & EV — Bill Benter */}
              <DecisionEVBoveda />
            </div>
          )}

        </div>
      )}

      {/* Vistas Secundarias (Formularios y Gestiones) */}
      {(view === 'add-inc' || view === 'add-exp') && (
        <div className="animate-fadeUp">
          <BackBtn onBack={() => setView('dash')} />
          <h3 className="display-sm" style={{ color: 'var(--gold-light)', marginBottom: '20px' }}>{view === 'add-inc' ? txt.register_income : txt.register_expense}</h3>
          <form onSubmit={saveTx} style={{ display: 'flex', flexDirection: 'column' }}>
            <CurToggle />
            <Inp label="Monto" type="number" value={amt} onChange={e => setAmt(e.target.value)} placeholder={VOICE.ph_transaction_amount} autoFocus st={{ fontSize: '1.4rem', fontFamily: 'var(--font-mono)', fontWeight: 700 }} />
            <Inp label="Descripción" type="text" value={desc} onChange={e => setDesc(e.target.value)} placeholder={VOICE.ph_transaction_desc} />
            <Inp label="Fecha" type="date" lang="es-CO" badge={dat ? formatDateDDMMYYYY(dat) : null} value={dat} onChange={e => setDat(e.target.value)} />
            {view === 'add-exp' && (
              <>
                <label style={{ display: 'block', fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.08em', color: 'var(--white-dim)', marginBottom: '8px', textTransform: 'uppercase' }}>{txt.category}</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '14px' }}>
                  {Object.entries(cats).map(([k, c]) => (
                    <div key={k} onClick={() => setCat(k)} className="card" style={{ padding: '12px', cursor: 'pointer', border: cat === k ? '1px solid ' + c.color : '1px solid var(--black-border)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: cat === k ? c.color : 'var(--black-border)' }} />
                      <span style={{ fontSize: '0.85rem', color: cat === k ? c.color : 'var(--white-dim)' }}>{c.label}</span>
                    </div>
                  ))}
                </div>
                <div onClick={() => setIsAnt(!isAnt)} className="card" style={{ marginBottom: '14px', padding: '12px', cursor: 'pointer', display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', alignItems: 'center', border: isAnt ? '1px solid var(--red-alert)' : '1px solid var(--black-border)', width: '100%' }}>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <Bug size={16} color={isAnt ? 'var(--red-alert)' : 'var(--white-dim)'} />
                    <span style={{ fontSize: '0.85rem', color: isAnt ? 'var(--red-alert)' : 'var(--white-soft)' }}>{txt.ant_expense}</span>
                  </div>
                  <div style={{ width: '34px', height: '18px', borderRadius: '99px', background: isAnt ? 'var(--red-alert)' : 'var(--black-border)', position: 'relative', transition: 'all 0.3s' }}>
                    <div style={{ width: '14px', height: '14px', background: '#fff', borderRadius: '50%', position: 'absolute', top: '2px', left: isAnt ? '18px' : '2px', transition: 'all 0.3s' }} />
                  </div>
                </div>
                {amt && (
                  <p style={{ fontSize: '0.72rem', color: 'var(--gold-mid)', fontWeight: 600, marginBottom: '14px', fontStyle: 'italic', textAlign: 'center' }}>
                    ⏳ Esto equivale a {(parseFloat(amt) / (valorHoraVida || 1)).toFixed(1)} horas de vida.
                  </p>
                )}
              </>
            )}
            <button type="submit" className="btn-gold" style={{ marginTop: '10px', padding: '16px' }}>{txt.save_record}</button>
          </form>
        </div>
      )}

      {view === 'cfg-income' && (
        <div className="animate-fadeUp">
          <BackBtn onBack={() => setView('dash')} />
          <h3 className="display-sm" style={{ color: 'var(--gold-light)', marginBottom: '20px' }}>{txt.income_sources_title}</h3>
          
          <div className="card" style={{ padding: '18px', marginBottom: '16px' }}>
            <p className="label" style={{ color: 'var(--white-dim)', marginBottom: '12px' }}>{incEditId ? 'EDITAR FUENTE' : 'NUEVA FUENTE'}</p>
            <CurToggle />
            <Inp label={txt.income_source_name} type="text" value={incName} onChange={e => setIncName(e.target.value)} placeholder="Ej. Salario principal" />
            <Inp label={txt.income_source_amount} type="number" value={incAmt} onChange={e => setIncAmt(e.target.value)} placeholder="0" />
            
            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.08em', color: 'var(--white-dim)', marginBottom: '6px', textTransform: 'uppercase' }}>{txt.income_source_type}</label>
              <select 
                value={incType} 
                onChange={e => setIncType(e.target.value)}
                className="input-luxury"
                style={{ padding: '10px', background: 'var(--black-void)', color: 'var(--white-soft)', border: '1px solid var(--black-border)', outline: 'none' }}
              >
                <option value="Trabajo">{txt.type_work}</option>
                <option value="Freelance">{txt.type_freelance}</option>
                <option value="Inversión">{txt.type_investment}</option>
                <option value="Contenido">{txt.type_content}</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={saveIncomeSource} className="btn-gold" style={{ flex: 1, padding: '12px' }}>{incEditId ? 'ACTUALIZAR' : 'AGREGAR'}</button>
              {incEditId && <button onClick={() => { setIncEditId(null); setIncName(''); setIncAmt(''); }} className="btn-ghost" style={{ padding: '12px 16px' }}>CANCELAR</button>}
            </div>
          </div>

          {incomeSources.map(src => (
            <div key={src.id} className="card" style={{ padding: '14px', marginBottom: '8px', display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
              <div>
                <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--white-soft)', margin: 0 }}>
                  {src.type === 'Trabajo' ? '💼' : src.type === 'Freelance' ? '💻' : src.type === 'Inversión' ? '📈' : '🎙️'} {src.name}
                </p>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', color: '#60A5FA', margin: 0 }}>{fc(src.amount)} <span style={{ fontSize: '0.65rem', color: 'var(--white-dim)' }}>({src.type})</span></p>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={() => editIncomeSource(src)} style={{ background: 'none', border: 'none', color: 'var(--gold-mid)', cursor: 'pointer' }}><Edit2 size={15} /></button>
                <button onClick={() => deleteIncomeSource(src.id)} style={{ background: 'none', border: 'none', color: 'var(--red-alert)', cursor: 'pointer' }}><Trash2 size={15} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {view === 'cfg-fx' && (
        <div className="animate-fadeUp">
          <BackBtn onBack={() => setView('dash')} />
          <h3 className="display-sm" style={{ color: 'var(--gold-light)', marginBottom: '20px' }}>Gastos Fijos</h3>
          <div className="card" style={{ padding: '18px', marginBottom: '16px' }}>
            <p className="label" style={{ color: 'var(--white-dim)', marginBottom: '12px' }}>{fxEdit ? 'EDITAR ITEM' : 'AGREGAR ITEM'}</p>
            <CurToggle />
            <Inp label="Nombre" type="text" value={fxName} onChange={e => setFxName(e.target.value)} placeholder={VOICE.ph_fixed_name} />
            <div style={{ display: 'flex', gap: '10px' }}>
              <div style={{ flex: 2 }}><Inp label="Monto mensual" type="number" value={fxAmt} onChange={e => setFxAmt(e.target.value)} placeholder={VOICE.ph_fixed_amount} /></div>
              <div style={{ flex: 1 }}><Inp label="Día de pago" type="number" value={fxDay} onChange={e => setFxDay(e.target.value)} placeholder={VOICE.ph_fixed_day} /></div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={saveFx} className="btn-gold" style={{ flex: 1, padding: '12px' }}>{fxEdit ? 'ACTUALIZAR' : 'AGREGAR'}</button>
              {fxEdit && <button onClick={() => { setFxEdit(null); setFxName(''); setFxAmt(''); }} className="btn-ghost" style={{ padding: '12px 16px' }}>CANCELAR</button>}
            </div>
          </div>
          {fx.map(f => (
            <div key={f.id} className="card" style={{ padding: '14px', marginBottom: '8px', display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
              <div>
                <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--white-soft)', margin: 0 }}>{f.name}</p>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', color: '#60A5FA', margin: 0 }}>{fc(f.amount)}</p>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={() => editFx(f)} style={{ background: 'none', border: 'none', color: 'var(--gold-mid)', cursor: 'pointer' }}><Edit2 size={15} /></button>
                <button onClick={() => delFx(f.id)} style={{ background: 'none', border: 'none', color: 'var(--red-alert)', cursor: 'pointer' }}><Trash2 size={15} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {view === 'cfg-debt' && (
        <div className="animate-fadeUp">
          <BackBtn onBack={() => setView('dash')} />
          <h3 className="display-sm" style={{ color: 'var(--gold-light)', marginBottom: '20px' }}>Mis Deudas</h3>
          <div className="card" style={{ padding: '18px', marginBottom: '16px' }}>
            <p className="label" style={{ color: 'var(--white-dim)', marginBottom: '12px' }}>{dEdit ? 'EDITAR DEUDA' : 'NUEVA DEUDA'}</p>
            <CurToggle />
            <Inp label="Nombre" type="text" value={dName} onChange={e => setDName(e.target.value)} placeholder={VOICE.ph_debt_name} />
            <Inp label="Deuda total original" type="number" value={dTotal} onChange={e => setDTotal(e.target.value)} placeholder={VOICE.ph_debt_total} />
            <Inp label="Saldo actual pendiente" type="number" value={dRem} onChange={e => setDRem(e.target.value)} placeholder={VOICE.ph_debt_remaining} />
            <Inp label="Fecha limite de pago" type="date" lang="es-CO" badge={dDue ? formatDateDDMMYYYY(dDue) : null} value={dDue} onChange={e => setDDue(e.target.value)} />
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={saveDebt} className="btn-gold" style={{ flex: 1, padding: '12px' }}>{dEdit ? 'ACTUALIZAR' : 'AGREGAR'}</button>
              {dEdit && <button onClick={() => { setDEdit(null); setDName(''); setDTotal(''); setDRem(''); setDDue(''); }} className="btn-ghost" style={{ padding: '12px 16px' }}>CANCELAR</button>}
            </div>
          </div>
          {debts.map(d => {
            const days = daysBetween(d.dueDate);
            return (
              <div key={d.id} className="card" style={{ padding: '14px', marginBottom: '8px', opacity: d.isPaid ? 0.5 : 1 }}>
                <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px', width: '100%' }}>
                  <div>
                    <p style={{ fontSize: '0.85rem', fontWeight: 600, color: d.isPaid ? '#34D399' : 'var(--white-soft)', margin: 0 }}>{d.name} {d.isPaid && '✓'}</p>
                    {!d.isPaid && days !== null && <p style={{ fontSize: '0.62rem', color: days <= 7 ? 'var(--red-alert)' : days <= 30 ? '#FBBF24' : 'var(--white-dim)', margin: 0 }}>{days < 0 ? 'Vencida hace ' + Math.abs(days) + 'd' : days + 'd restantes'}</p>}
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: d.isPaid ? '#34D399' : '#FB7185', margin: 0 }}>{fc(d.remaining)}</p>
                    <p style={{ fontSize: '0.6rem', color: 'var(--white-dim)', margin: 0 }}>/{fc(d.total)}</p>
                  </div>
                </div>
                {!d.isPaid && (
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button onClick={() => editDebt(d)} style={{ background: 'none', border: '1px solid rgba(212,168,83,0.3)', borderRadius: 'var(--radius-xs)', padding: '5px 10px', color: 'var(--gold-mid)', cursor: 'pointer', fontSize: '0.65rem' }}>EDITAR</button>
                    <button onClick={() => payDebt(d.id)} style={{ background: 'none', border: '1px solid rgba(52,211,153,0.3)', borderRadius: 'var(--radius-xs)', padding: '5px 10px', color: '#34D399', cursor: 'pointer', fontSize: '0.65rem' }}>PAGADA</button>
                    <button onClick={() => delDebt(d.id)} style={{ background: 'none', border: 'none', color: 'var(--red-alert)', cursor: 'pointer', marginLeft: 'auto' }}><Trash2 size={14} /></button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {view === 'cfg' && (
        <div className="animate-fadeUp">
          <BackBtn onBack={() => setView('dash')} />
          <h3 className="display-sm" style={{ color: 'var(--gold-light)', marginBottom: '20px' }}>Configuración</h3>
          <div className="card" style={{ padding: '18px', marginBottom: '16px' }}>
            <p className="label" style={{ color: 'var(--white-dim)', marginBottom: '12px' }}>FONDO DE AHORRO / INVERSIÓN</p>
            <Inp label="Nombre del fondo" type="text" value={sg.name} onChange={e => setSg({ ...sg, name: e.target.value })} placeholder={VOICE.ph_savings_name} />
            <Inp label="Meta del fondo" type="number" value={sg.target === 0 ? '' : sg.target} onChange={e => setSg({ ...sg, target: e.target.value === '' ? 0 : parseFloat(e.target.value) })} placeholder={VOICE.ph_savings_target} />
          </div>

          <div className="card" style={{ padding: '18px', marginBottom: '16px' }}>
            <p className="label" style={{ color: 'var(--white-dim)', marginBottom: '12px' }}>{isEs ? 'HORAS DE TRABAJO MENSUALES' : 'MONTHLY WORK HOURS'}</p>
            <Inp label={txt.hours_worked_label} type="number" value={workHoursPerMonth} onChange={e => setWorkHoursPerMonth(e.target.value === '' ? 160 : parseInt(e.target.value))} placeholder="160" />
          </div>

          <button onClick={() => setView('dash')} className="btn-gold" style={{ width: '100%', padding: '16px' }}>GUARDAR CAMBIOS</button>
        </div>
      )}

      {/* ─── MODAL EDUCATIVO: GUÍA PLAN BABILONIA ─── */}
      {infoOpen && createPortal(
        <div 
          onClick={(e) => e.target === e.currentTarget && setInfoOpen(false)}
          style={{
            position: 'fixed', inset: 0, zIndex: 9999999,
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
              <Landmark size={32} color="var(--gold-mid)" />
            </div>
            <h4 style={{ margin: 0, color: 'var(--gold-light)', fontSize: '1.05rem', fontWeight: 800 }}>
              {lang.startsWith('en') ? 'Capital Empire' : 'Imperio Capital'}
            </h4>
            <p style={{ fontSize: '0.68rem', color: 'var(--white-dim)', fontStyle: 'italic', margin: 0 }}>
              {lang.startsWith('en') 
                ? 'Stoic financial intelligence and wealth accumulation.' 
                : 'Inteligencia financiera estoica y acumulación de riqueza.'}
            </p>
            <div style={{ textAlign: 'left', fontSize: '0.72rem', color: 'var(--white-soft)', lineHeight: 1.45, margin: '6px 0', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <p style={{ margin: 0 }}>⚡ <strong>{lang.startsWith('en') ? 'Sacred Savings (10%):' : 'Ahorro Sagrado (10%):'}</strong> {lang.startsWith('en') ? 'Pay yourself first. 10% of all income is automatically moved to your untouchable fund.' : 'Págate a ti primero. El 10% de cada ingreso se añade automáticamente a tu fondo intocable.'}</p>
              <p style={{ margin: 0 }}>⚡ <strong>{lang.startsWith('en') ? 'Fixed Expenses:' : 'Gastos Fijos:'}</strong> {lang.startsWith('en') ? 'Track essential recurring costs. Auto-resets clean each month.' : 'Controla costos obligatorios mensuales. Se reinicia automáticamente cada mes.'}</p>
              <p style={{ margin: 0 }}>⚡ <strong>{lang.startsWith('en') ? 'Snowball Debt Payoff:' : 'Bola de Nieve:'}</strong> {lang.startsWith('en') ? 'Accelerate debt freedom by targeting smallest balances first.' : 'Elimina pasivos rápidamente amortizando saldos menores de forma estratégica.'}</p>
              <p style={{ margin: 0 }}>⚡ <strong>{lang.startsWith('en') ? 'FIRE Pathway:' : 'Proyección FIRE:'}</strong> {lang.startsWith('en') ? 'Project your compound wealth growth across 5+ years.' : 'Visualiza la multiplicación matemática de tu capital a 5+ años.'}</p>
            </div>
            <button 
              onClick={() => setInfoOpen(false)} 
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
        </div>,
        document.body
      )}

      {/* ── MODAL SCORE DE COHERENCIA ── */}
      {showCoherenceModal && (
        <div style={{
          position: 'fixed', inset: 0,
          background: isLight ? 'rgba(240, 235, 228, 0.96)' : 'rgba(5, 5, 7, 0.96)', backdropFilter: 'blur(20px)',
          zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '24px', boxSizing: 'border-box', animation: 'fadeIn 0.4s ease'
        }}>
          <div className="card-gold card-glow" style={{
            background: isLight ? 'linear-gradient(135deg, #FFFFFF 0%, #F9F5F0 100%)' : 'linear-gradient(135deg, #0C0C0F 0%, #16161A 100%)',
            border: '2px solid var(--gold-mid)', borderRadius: 'var(--radius-xl)',
            padding: '30px 24px', maxWidth: '440px', width: '100%',
            textAlign: 'center', boxShadow: '0 0 50px rgba(212,168,83,0.3)',
            position: 'relative', overflow: 'hidden'
          }}>
            <div style={{ position: 'absolute', top: '-20px', left: '-20px', width: '100px', height: '100px', background: 'rgba(212, 168, 83, 0.05)', borderRadius: '50%', filter: 'blur(30px)' }} />
            
            <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>🏆</div>
            <h3 className="display-sm" style={{ color: 'var(--gold-light)', margin: '0 0 16px 0', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {lang.startsWith('en') ? 'FINANCIAL COHERENCE' : 'COHERENCIA FINANCIERA'}
            </h3>
            
            <div style={{ fontSize: '3.5rem', fontWeight: 900, fontFamily: 'var(--font-mono)', color: coherenceScore >= 80 ? '#6EE7B7' : coherenceScore >= 50 ? 'var(--gold-mid)' : '#FB7185', marginBottom: '16px', textShadow: '0 0 20px rgba(212,168,83,0.2)' }}>
              {coherenceScore}%
            </div>

            <div style={{ height: '6px', width: '100%', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden', marginBottom: '24px', border: '1px solid rgba(255,255,255,0.1)' }}>
              <div style={{ 
                height: '100%', 
                width: `${coherenceScore}%`, 
                background: coherenceScore >= 80 ? 'linear-gradient(90deg, #34D399, #6EE7B7)' : coherenceScore >= 50 ? 'var(--gold-gradient)' : 'linear-gradient(90deg, #E11D48, #FB7185)',
                borderRadius: '3px',
                transition: 'width 0.8s ease-out'
              }} />
            </div>

            <p style={{ fontSize: '0.85rem', color: 'var(--white-soft)', lineHeight: 1.5, marginBottom: '20px' }}>
              {(() => {
                if (coherenceScore >= 80) {
                  return lang.startsWith('en')
                    ? 'Your daily discipline (elite habits) is in perfect alignment with your wealth generation. Sovereign focus is high.'
                    : 'Tu disciplina diaria (hábitos de élite) está en perfecta alineación con la forja de tu riqueza. El Soberano es consistente.';
                } else if (coherenceScore >= 50) {
                  return lang.startsWith('en')
                    ? 'You maintain a steady pace, but there are leaks in discipline. Adjust daily habits to accelerate capital accumulation.'
                    : 'Mantienes un ritmo constante, pero hay fugas de disciplina. Ajusta tus hábitos diarios para acelerar la acumulación de capital.';
                } else {
                  return lang.startsWith('en')
                    ? 'Low discipline coherence. Your financial empire will falter if daily habits do not support your ambition. Build the foundation.'
                    : 'Baja consistencia en tus hábitos de élite. Tu imperio financiero sufrirá si tus hábitos diarios no sostienen tu ambición. Forja los cimientos.';
                }
              })()}
            </p>

            <div style={{
              background: 'rgba(255,255,255,0.02)', border: '1px solid var(--black-border)',
              borderRadius: 'var(--radius-md)', padding: '12px', fontSize: '0.7rem',
              color: 'var(--white-dim)', lineHeight: 1.45, marginBottom: '24px'
            }}>
              {lang.startsWith('en')
                ? "Calculated by dividing days with elite habits ≥ 80% completed by the total closed days."
                : "Calculado dividiendo tus días con hábitos de élite ≥ 80% completados entre el total de días cerrados."}
            </div>

            <button
              onClick={() => setShowCoherenceModal(false)}
              className="btn-gold card-glow"
              style={{
                width: '100%', padding: '16px 20px', borderRadius: 'var(--radius-md)',
                background: 'var(--gold-gradient)', border: 'none', color: '#000',
                fontWeight: 900, fontSize: '0.8rem', letterSpacing: '0.15em', cursor: 'pointer',
                boxShadow: '0 6px 20px rgba(212, 168, 83, 0.4)', textTransform: 'uppercase'
              }}
            >
              {lang.startsWith('en') ? 'ACKNOWLEDGE' : 'ENTENDIDO'}
            </button>
          </div>
        </div>
      )}

      {/* ── MODAL DE GESTIÓN DE PRESUPUESTO DEL DÍA 1 ── */}
      {showDayOneModal && createPortal(
        <div 
          onClick={(e) => e.target === e.currentTarget && setShowDayOneModal(false)}
          style={{
            position: 'fixed', inset: 0, zIndex: 9999999,
            background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '20px', animation: 'fadeIn 0.25s', boxSizing: 'border-box'
          }}
        >
          <div style={{
            background: theme === 'light' ? 'linear-gradient(135deg, #FFFFFF, #FAF6F0)' : 'var(--black-card)', 
            border: '2px solid var(--gold-mid)',
            borderRadius: 'var(--radius-xl)', padding: '24px', maxWidth: '380px', width: '100%',
            maxHeight: '90vh', overflowY: 'auto', boxSizing: 'border-box',
            boxShadow: '0 10px 40px rgba(212,168,83,0.25)', position: 'relative'
          }}>
            <button 
              onClick={() => setShowDayOneModal(false)} 
              style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: 'var(--white-dim)', cursor: 'pointer' }}
            >
              <X size={16} />
            </button>

            <div style={{ textAlign: 'center', marginBottom: '16px' }}>
              <span style={{ fontSize: '2rem' }}>📅</span>
              <h3 style={{ margin: '4px 0 2px 0', color: 'var(--gold-light)', fontSize: '1.1rem', fontWeight: 900, textTransform: 'uppercase' }}>
                {isEs ? 'Presupuesto Día 1 del Mes' : 'Day 1 Monthly Budget'}
              </h3>
              <p style={{ fontSize: '0.7rem', color: 'var(--white-dim)', margin: 0 }}>
                {isEs ? 'Establece tus reglas de asignación y límite diario de gasto libre' : 'Set your allocation rules and daily free spending cap'}
              </p>
            </div>

            {/* 📊 RESUMEN DEL MES ANTERIOR — Módulo C */}
            {lastMonthSummary.hasTxs && (
              <div style={{
                background: theme === 'light' ? 'rgba(212,168,83,0.06)' : 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(212,168,83,0.25)',
                borderRadius: 'var(--radius-md)', padding: '14px', marginBottom: '16px'
              }}>
                <p style={{ fontSize: '0.62rem', fontWeight: 800, color: 'var(--gold-mid)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '10px', margin: '0 0 10px' }}>
                  📊 {isEs ? `RESUMEN DE ${lastMonthSummary.monthName.toUpperCase()}` : `${lastMonthSummary.monthName.toUpperCase()} SUMMARY`}
                </p>

                {/* Score del mes */}
                <div style={{ textAlign: 'center', marginBottom: '12px' }}>
                  <span style={{
                    fontFamily: 'var(--font-mono)', fontSize: '1.6rem', fontWeight: 900,
                    color: lastMonthSummary.score >= 60 ? '#34D399' : lastMonthSummary.score >= 30 ? '#FBBF24' : '#EF4444'
                  }}>
                    {lastMonthSummary.score}
                  </span>
                  <span style={{ fontSize: '0.65rem', color: 'var(--white-dim)', display: 'block' }}>
                    {isEs ? 'SCORE FINANCIERO' : 'FINANCIAL SCORE'}
                  </span>
                </div>

                {/* Grid de métricas */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginBottom: '10px' }}>
                  <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '6px', padding: '8px', textAlign: 'center' }}>
                    <span style={{ fontSize: '0.5rem', color: 'var(--white-dim)', display: 'block', textTransform: 'uppercase' }}>{isEs ? 'Ingresó' : 'Income'}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', fontWeight: 700, color: 'var(--gold-light)' }}>{fshort(lastMonthSummary.prevInc)}</span>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '6px', padding: '8px', textAlign: 'center' }}>
                    <span style={{ fontSize: '0.5rem', color: 'var(--white-dim)', display: 'block', textTransform: 'uppercase' }}>{isEs ? 'Gastó' : 'Spent'}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', fontWeight: 700, color: '#FB7185' }}>{fshort(lastMonthSummary.prevExp)}</span>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '6px', padding: '8px', textAlign: 'center' }}>
                    <span style={{ fontSize: '0.5rem', color: 'var(--white-dim)', display: 'block', textTransform: 'uppercase' }}>{isEs ? 'Ahorro Real' : 'Real Savings'}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', fontWeight: 700, color: lastMonthSummary.savedReal >= 0 ? '#34D399' : '#EF4444' }}>{fshort(lastMonthSummary.savedReal)}</span>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '6px', padding: '8px', textAlign: 'center' }}>
                    <span style={{ fontSize: '0.5rem', color: 'var(--white-dim)', display: 'block', textTransform: 'uppercase' }}>{isEs ? 'Hormiga' : 'Ant Exp.'}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', fontWeight: 700, color: '#F59E0B' }}>{fshort(lastMonthSummary.prevAnt)} ({lastMonthSummary.antPct.toFixed(0)}%)</span>
                  </div>
                </div>

                {/* Top 3 fugas del mes pasado */}
                {lastMonthSummary.topLeaks.length > 0 && (
                  <div>
                    <p style={{ fontSize: '0.55rem', fontWeight: 800, color: '#FB7185', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '4px', margin: '0 0 4px' }}>
                      🐜 {isEs ? 'FUGAS A CORTAR ESTE MES:' : 'LEAKS TO CUT THIS MONTH:'}
                    </p>
                    {lastMonthSummary.topLeaks.map((t, i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', padding: '3px 0', color: 'var(--white-soft)' }}>
                        <span>• {t.description || (isEs ? 'Sin desc.' : 'No desc.')}</span>
                        <span style={{ fontFamily: 'var(--font-mono)', color: '#FB7185', fontWeight: 700 }}>-{fc(t.amount)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Resumen Actual de Ingresos y Gastos Fijos */}
            <div style={{ background: 'rgba(212,168,83,0.05)', border: '1px solid rgba(212,168,83,0.18)', borderRadius: 'var(--radius-md)', padding: '12px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--white-soft)', marginBottom: '4px' }}>
                <span>{isEs ? 'Ingreso Mensual Total:' : 'Total Monthly Income:'}</span>
                <strong style={{ color: 'var(--gold-light)' }}>{fc(fin.inc)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--white-soft)', marginBottom: '4px' }}>
                <span>{isEs ? 'Ahorro Sagrado (10%):' : 'Sacred Savings (10%):'}</span>
                <strong style={{ color: '#D4A853' }}>{fc(fin.sacred)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--white-soft)' }}>
                <span>{isEs ? 'Gastos Fijos Configurados:' : 'Fixed Expenses:'}</span>
                <strong style={{ color: '#60A5FA' }}>{fc(fin.fxTot)}</strong>
              </div>
            </div>

            {/* Selector de Método de Presupuesto */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.65rem', fontWeight: 800, color: 'var(--gold-mid)', letterSpacing: '0.08em', marginBottom: '8px', textTransform: 'uppercase' }}>
                {isEs ? 'Regla de Asignación de Deseos / Gasto Libre:' : 'Discretionary Allocation Rule:'}
              </label>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px' }}>
                <button
                  type="button"
                  onClick={() => setTempUseCustomCap(false)}
                  style={{
                    padding: '8px',
                    borderRadius: 'var(--radius-sm)',
                    border: !tempUseCustomCap ? '1.5px solid var(--gold-mid)' : '1px solid var(--black-border)',
                    background: !tempUseCustomCap ? 'rgba(212,168,83,0.1)' : 'transparent',
                    color: !tempUseCustomCap ? 'var(--gold-light)' : 'var(--white-dim)',
                    fontSize: '0.68rem', fontWeight: 700, cursor: 'pointer'
                  }}
                >
                  {isEs ? 'Porcentaje (50/30/20)' : 'Percentage (50/30/20)'}
                </button>

                <button
                  type="button"
                  onClick={() => setTempUseCustomCap(true)}
                  style={{
                    padding: '8px',
                    borderRadius: 'var(--radius-sm)',
                    border: tempUseCustomCap ? '1.5px solid #FB7185' : '1px solid var(--black-border)',
                    background: tempUseCustomCap ? 'rgba(251,113,133,0.1)' : 'transparent',
                    color: tempUseCustomCap ? '#FB7185' : 'var(--white-dim)',
                    fontSize: '0.68rem', fontWeight: 700, cursor: 'pointer'
                  }}
                >
                  {isEs ? 'Monto Fijo Mensual' : 'Custom Monthly Cap'}
                </button>
              </div>

              {!tempUseCustomCap ? (
                <div>
                  <span style={{ fontSize: '0.62rem', color: 'var(--white-dim)', display: 'block', marginBottom: '6px' }}>
                    {isEs ? 'Selecciona qué % de tu disponible libre destinar a caprichos/gastos libres:' : 'Select % of free money to allocate to wants/discretionary:'}
                  </span>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {[10, 20, 30, 40].map(pct => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => setTempWantsPct(pct)}
                        style={{
                          flex: 1, padding: '8px', borderRadius: '6px',
                          border: tempWantsPct === pct ? '1.5px solid var(--gold-mid)' : '1px solid var(--black-border)',
                          background: tempWantsPct === pct ? 'rgba(212,168,83,0.15)' : 'rgba(255,255,255,0.02)',
                          color: tempWantsPct === pct ? 'var(--gold-light)' : 'var(--white-soft)',
                          fontSize: '0.72rem', fontWeight: 800, cursor: 'pointer'
                        }}
                      >
                        {pct}% {pct === 30 && '⭐'}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div>
                  <Inp 
                    label={isEs ? "Techo Máximo de Gasto Libre al Mes" : "Maximum Monthly Discretionary Cap"} 
                    type="number" 
                    value={tempCustomCap} 
                    onChange={e => setTempCustomCap(e.target.value)} 
                    placeholder="Ej: 300000" 
                  />
                </div>
              )}
            </div>

            {/* Vista Previa del Límite Diario */}
            <div style={{ background: 'rgba(52,211,153,0.06)', border: '1px solid rgba(52,211,153,0.2)', borderRadius: 'var(--radius-md)', padding: '12px', marginBottom: '18px', textAlign: 'center' }}>
              <span style={{ fontSize: '0.6rem', color: 'var(--white-dim)', display: 'block', marginBottom: '2px', textTransform: 'uppercase' }}>
                {isEs ? 'LÍMITE DIARIO ANTIGASTO RESULTANTE' : 'RESULTING DAILY ANTI-OVERSPEND CAP'}
              </span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '1.2rem', fontWeight: 900, color: '#34D399' }}>
                {fc(
                  tempUseCustomCap && tempCustomCap 
                    ? (parseFloat(tempCustomCap) / 30) 
                    : ((fin.wantsBudget > 0 ? (fin.wantsBudget * (tempWantsPct / 30)) : Math.max((fin.afterNon || 0) * (tempWantsPct / 100), 0)) / 30)
                )} / {isEs ? 'día' : 'day'}
              </span>
            </div>

            {/* Botón de Sello */}
            <button 
              onClick={() => handleSaveBudgetConfig(true)}
              className="btn-gold card-glow"
              style={{
                width: '100%', padding: '14px', borderRadius: 'var(--radius-md)',
                background: 'var(--gold-gradient)', border: 'none', color: '#000',
                fontWeight: 900, fontSize: '0.75rem', letterSpacing: '0.1em', cursor: 'pointer',
                boxShadow: '0 6px 20px rgba(212, 168, 83, 0.4)'
              }}
            >
              🔒 {isEs ? 'SELLAR PRESUPUESTO DEL MES' : 'SEAL MONTHLY BUDGET'}
            </button>
          </div>
        </div>,
        document.body
      )}

    </div>
  );
}

