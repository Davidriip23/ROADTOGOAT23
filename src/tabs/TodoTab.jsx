import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Plus, Trash2, CheckCircle2, Timer, Inbox, Zap, ArrowRight, ChevronDown, ChevronUp, Check, Sparkles, Swords } from 'lucide-react';
import { VOICE } from '../data/voice.js';
import FriccionTab from './FriccionTab.jsx';
import { t } from '../data/translations.js';

import { useRTGStore } from '../store/useRTGStore.js';

const ALERT = "#FB7185";
const GOLD = "#D4A853";
const BLUE = "#60A5FA";
const DIM = "#7a7670";

const CUADRANTES = [
  { id: "hacer",     label: "Urgente + Importante", color: ALERT, accion: "Hazlo ya" },
  { id: "programar", label: "Importante, no urgente", color: GOLD,  accion: "Prográmalo" },
  { id: "delegar",   label: "Urgente, no importante", color: BLUE,  accion: "Delégalo" },
  { id: "eliminar",  label: "Ni urgente ni importante", color: DIM, accion: "Elimínalo" },
];

export default function TodoTab() {
  const todos = useRTGStore(state => state.todos);
  const setTodos = useRTGStore(state => state.setTodos);
  const lang = useRTGStore(state => state.lang);
  const deepWorkRunning = useRTGStore(state => state.deepWorkRunning);
  const startDeepWork = useRTGStore(state => state.startDeepWork);
  const setActiveTab = useRTGStore(state => state.setActiveTab);
  const setSomaticTargetTaskId = useRTGStore(state => state.setSomaticTargetTaskId);

  // GTD Inbox Store Hooks
  const inboxTasks = useRTGStore(state => state.inboxTasks) || [];
  const addInboxTask = useRTGStore(state => state.addInboxTask);
  const resolveInboxTask = useRTGStore(state => state.resolveInboxTask);
  const convertInboxToMission = useRTGStore(state => state.convertInboxToMission);
  const removeInboxTask = useRTGStore(state => state.removeInboxTask);

  const [inboxInput, setInboxInput] = useState('');
  const [showInbox, setShowInbox] = useState(true);
  const [activeDeepWorkTask, setActiveDeepWorkTask] = useState(null); // id of task showing preset selector

  const [newTodo, setNewTodo] = useState('');
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [isFriction, setIsFriction] = useState(false);
  const [isRapida, setIsRapida] = useState(false);
  const [selectedCuadrante, setSelectedCuadrante] = useState('hacer');
  const [filtroCuadrante, setFiltroCuadrante] = useState('todos');
  const [showInfo, setShowInfo] = useState(false);
  const pending = todos.filter(t => !t.completed).length;
  const txt = t(lang, 'todo');

  const [todoSub, setTodoSub] = useState('misiones');

  useEffect(() => {
    if (!showInfo) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setShowInfo(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showInfo]);

  const TODO_SUBTABS = [
    { id: 'misiones', Icon: Swords, label: lang.startsWith('en') ? 'BATTLE ORDER' : 'ORDEN DE BATALLA', count: pending },
    { id: 'inbox', Icon: Inbox, label: lang.startsWith('en') ? 'GTD INBOX' : 'BANDEJA GTD', count: inboxTasks.length },
    { id: 'friccion', Icon: Timer, label: lang.startsWith('en') ? 'FRICTION & DEEPWORK' : 'FRICCIÓN & DEEP WORK', count: null }
  ];

  const handleAddInbox = (e) => {
    e.preventDefault();
    if (!inboxInput.trim()) return;
    addInboxTask(inboxInput.trim());
    setInboxInput('');
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newTodo.trim()) return;
    setTodos(prev => [{
      id: Date.now(),
      text: newTodo.trim(),
      date: newDate,
      completed: false,
      isFriction: isFriction,
      rapida: isRapida,
      cuadrante: selectedCuadrante,
      created: new Date().toISOString(),
      note: ''
    }, ...prev]);
    setNewTodo('');
    setIsFriction(false); // Resetear toggle
    setIsRapida(false);
    setSelectedCuadrante('hacer');
  };

  const toggle = (id) => setTodos(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  const remove = (id) => setTodos(prev => prev.filter(t => t.id !== id));
  const updateNote = (id, note) => setTodos(prev => prev.map(t => t.id === id ? { ...t, note } : t));

  const fmtDate = (s) => {
    if (!s) return '';
    const d = new Date(s.includes('T') ? s : s + 'T12:00:00');
    if (Number.isNaN(d.getTime())) return s;
    return d.toLocaleDateString('es-CO', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  // Sort: Pending first, then rapida first, then by date (solo tareas normales)
  const normalTodos = todos.filter(t => !t.isFriction);
  const sortedTodos = [...normalTodos].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    if (!a.completed && !b.completed) {
      if (a.rapida && !b.rapida) return -1;
      if (!a.rapida && b.rapida) return 1;
    }
    return new Date(a.date) - new Date(b.date);
  });

  return (
    <div id="misiones-container" className="tab-container">
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '36px', gap: '14px' }}>
        <h3 
          className="display-lg" 
          onClick={() => setShowInfo(true)}
          style={{ color: 'var(--gold-light)', textAlign: 'center', margin: 0, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
          title={lang.startsWith('en') ? 'Click for info' : 'Clic para info'}
        >
          <Swords size={22} color="#F5D061" />
          <span>{(txt.title || 'Orden de Batalla').replace(/\s*⚔️\s*/g, '')}</span>
        </h3>
        <p className="label" style={{ color: 'var(--white-dim)', textAlign: 'center', margin: '0 0 10px 0', letterSpacing: '0.1em', textTransform: 'uppercase' }}>{txt.subtitle || 'DECLARA TU ACCIÓN TÁCTICA. SIN EXCUSAS.'}</p>
        {showInfo && createPortal(
          <div 
            onClick={(e) => e.target === e.currentTarget && setShowInfo(false)}
            style={{
              position: 'fixed', inset: 0, zIndex: 9999999,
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
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '4px' }}>
                <Swords size={34} color="#F5D061" />
              </div>
              <h4 style={{ margin: 0, color: 'var(--gold-light)', fontSize: '1.1rem', fontWeight: 800 }}>
                {lang.startsWith('en') ? 'Order of Battle' : 'Orden de Batalla'}
              </h4>
              <p style={{ fontSize: '0.72rem', color: 'var(--white-dim)', fontStyle: 'italic', margin: 0 }}>
                {lang.startsWith('en') 
                  ? 'Your tactical missions console.' 
                  : 'Tu consola de misiones tácticas diarias.'}
              </p>
              <div style={{ textAlign: 'left', fontSize: '0.75rem', color: 'var(--white-soft)', lineHeight: 1.5, margin: '8px 0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <p style={{ margin: 0, display: 'flex', alignItems: 'flex-start', gap: '6px' }}><Zap size={13} color="#D4AF37" style={{ flexShrink: 0, marginTop: '3px' }} /> <span><strong>{lang.startsWith('en') ? 'Missions Declaration:' : 'Declaración de Misiones:'}</strong> {lang.startsWith('en') ? 'Declare concrete, tactical actions. Avoid vague intentions.' : 'Declara acciones concretas y tácticas. Evita intenciones vagas.'}</span></p>
                <p style={{ margin: 0, display: 'flex', alignItems: 'flex-start', gap: '6px' }}><Zap size={13} color="#D4AF37" style={{ flexShrink: 0, marginTop: '3px' }} /> <span><strong>{lang.startsWith('en') ? 'Friction & Antifragility:' : 'Fricción y Antifragilidad:'}</strong> {lang.startsWith('en') ? 'Every task has a Notes/Friction field. Log real-time obstacles to feed the Antifragility Log in the Codex.' : 'Cada tarea tiene un campo de Fricción. Registra obstáculos para alimentar el Registro de Antifragilidad en el Códice.'}</span></p>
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
                {lang.startsWith('en') ? 'UNDERSTOOD' : 'ENTENDIDO'}
              </button>
            </div>
          </div>,
          document.body
        )}
        {pending > 0 && (
          <span className="label" style={{ background: 'var(--gold-mid)', color: 'var(--black-void)', padding: '4px 10px', borderRadius: '99px', fontSize: '0.55rem', marginTop: '-4px' }}>
            {pending} {txt.pending || 'PENDIENTES'}
          </span>
        )}
      </div>

      {/* ⚜️ SUBTAB BAR MODULAR (Estilo Alquimia) */}
      <div 
        id="todo-subtab-bar" 
        className="subtab-container" 
        style={{ 
          display: 'flex', 
          gap: '6px', 
          overflowX: 'auto', 
          paddingBottom: '8px', 
          marginBottom: '20px', 
          WebkitOverflowScrolling: 'touch' 
        }}
      >
        {TODO_SUBTABS.map(tItem => {
          const SubIcon = tItem.Icon;
          return (
          <button 
            key={tItem.id} 
            id={`todo-subtab-${tItem.id}`}
            onClick={() => setTodoSub(tItem.id)} 
            className={`btn-tab ${todoSub === tItem.id ? 'active' : ''}`}
            style={{ flex: '0 0 auto', minWidth: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
          >
            <SubIcon size={14} />
            <span>{tItem.label}</span>
            {tItem.count > 0 && (
              <span style={{
                background: todoSub === tItem.id ? '#000' : 'rgba(212,168,83,0.3)',
                color: todoSub === tItem.id ? 'var(--gold-light)' : '#fff',
                fontSize: '0.55rem',
                padding: '1px 6px',
                borderRadius: '10px',
                fontWeight: 800
              }}>
                {tItem.count}
              </span>
            )}
          </button>
        );
        })}
      </div>

      {/* ─── 1. SUBTAB: ORDEN DE BATALLA (MISIONES ACTIVAS) ─── */}
      {todoSub === 'misiones' && (
        <div id="todo-view-misiones" className="animate-fadeIn">
          <form onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '10px' }}>
          <input
            type="text" value={newTodo}
            onChange={e => setNewTodo(e.target.value)}
            placeholder={VOICE.ph_mission_new}
            className="input-luxury"
            style={{ flex: 1 }}
          />
          <button type="submit" className="btn-gold" style={{ padding: '0 18px', borderRadius: 'var(--radius-md)', fontSize: '1.2rem', minWidth: '52px' }}>
            <Plus size={22} />
          </button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <label className="label" style={{ color: 'var(--white-dim)', fontSize: '0.6rem' }}>{txt.deadline || 'FECHA LÍMITE:'}</label>
            <input
              type="date"
              lang="es-CO"
              value={newDate}
              onChange={e => setNewDate(e.target.value)}
              className="input-luxury"
              style={{ padding: '6px 12px', width: 'auto' }}
            />
            <span
              style={{
                fontSize: '0.58rem',
                fontWeight: 800,
                fontFamily: 'var(--font-mono)',
                color: '#F5D061',
                background: 'rgba(212, 175, 55, 0.1)',
                border: '1px solid rgba(212, 175, 55, 0.3)',
                borderRadius: '6px',
                padding: '3px 8px',
                letterSpacing: '0.04em'
              }}
              title="Formato DD/MM/AAAA"
            >
              {newDate ? fmtDate(newDate) : 'DD/MM/AAAA'} · DD/MM/AAAA
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }} onClick={() => setIsRapida(!isRapida)}>
              <input 
                type="checkbox" 
                checked={isRapida}
                onChange={(e) => setIsRapida(e.target.checked)}
                style={{ cursor: 'pointer', accentColor: '#D4A853' }}
              />
              <span style={{ fontSize: '0.65rem', color: isRapida ? '#F5E6C8' : 'var(--white-dim)', fontWeight: isRapida ? 700 : 500, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <Zap size={12} color="#D4AF37" /> Toma menos de 2 minutos
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }} onClick={() => setIsFriction(!isFriction)}>
              <input 
                type="checkbox" 
                checked={isFriction}
                onChange={(e) => setIsFriction(e.target.checked)}
                style={{ cursor: 'pointer', accentColor: 'var(--gold-mid)' }}
              />
              <span style={{ fontSize: '0.65rem', color: isFriction ? 'var(--gold-light)' : 'var(--white-dim)', fontWeight: isFriction ? 700 : 500, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <Zap size={12} color="#D4AF37" /> {lang.startsWith('en') ? 'Friction Task' : 'Misión de Fricción'}
              </span>
            </div>
          </div>
        </div>

        {/* ── MATRIZ DE EISENHOWER (SELECTOR DE 4 CUADRANTES) ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label className="label" style={{ color: 'var(--white-dim)', fontSize: '0.58rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            {lang.startsWith('en') ? 'EISENHOWER MATRIX (QUADRANT):' : 'MATRIZ DE EISENHOWER (CUADRANTE):'}
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '6px' }}>
            {CUADRANTES.map(q => {
              const isSel = selectedCuadrante === q.id;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setSelectedCuadrante(q.id)}
                  style={{
                    padding: '8px 10px',
                    borderRadius: 'var(--radius-sm)',
                    border: `1px solid ${isSel ? q.color : 'var(--black-border)'}`,
                    background: isSel ? `${q.color}22` : 'rgba(255,255,255,0.02)',
                    color: isSel ? q.color : 'var(--white-dim)',
                    cursor: 'pointer',
                    textAlign: 'left',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '2px',
                    transition: 'all 0.2s',
                    boxShadow: isSel ? `0 0 10px ${q.color}25` : 'none'
                  }}
                >
                  <span style={{ fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.04em' }}>
                    {q.accion}
                  </span>
                  <span style={{ fontSize: '0.52rem', opacity: 0.85 }}>
                    {q.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </form>

      {/* ── FILTRO RÁPIDO POR CUADRANTE ── */}
      <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '6px', marginBottom: '10px' }}>
        <button
          type="button"
          onClick={() => setFiltroCuadrante('todos')}
          style={{
            padding: '4px 10px',
            borderRadius: '99px',
            border: `1px solid ${filtroCuadrante === 'todos' ? 'var(--gold-mid)' : 'var(--black-border)'}`,
            background: filtroCuadrante === 'todos' ? 'rgba(212,168,83,0.15)' : 'transparent',
            color: filtroCuadrante === 'todos' ? 'var(--gold-light)' : 'var(--white-dim)',
            fontSize: '0.58rem',
            fontWeight: 700,
            cursor: 'pointer',
            whiteSpace: 'nowrap'
          }}
        >
          {lang.startsWith('en') ? 'All Quadrants' : 'Todos los Cuadrantes'}
        </button>
        {CUADRANTES.map(q => (
          <button
            key={q.id}
            type="button"
            onClick={() => setFiltroCuadrante(filtroCuadrante === q.id ? 'todos' : q.id)}
            style={{
              padding: '5px 10px',
              borderRadius: '99px',
              border: `1px solid ${filtroCuadrante === q.id ? q.color : 'var(--black-border)'}`,
              background: filtroCuadrante === q.id ? `${q.color}22` : 'transparent',
              color: filtroCuadrante === q.id ? q.color : 'var(--white-dim)',
              fontSize: '0.6rem',
              fontWeight: 700,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              flexShrink: 0
            }}
          >
            {q.accion}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {sortedTodos.filter(t => filtroCuadrante === 'todos' || (t.cuadrante || 'hacer') === filtroCuadrante).length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--white-dim)' }}>
            <p className="display-sm" style={{ marginBottom: '8px' }}>{VOICE.empty_missions}</p>
            <p style={{ fontSize: '0.8rem' }}>{txt.empty_subtitle || 'Añade tu primera misión del día'}</p>
          </div>
        )}
        {sortedTodos
          .filter(t => filtroCuadrante === 'todos' || (t.cuadrante || 'hacer') === filtroCuadrante)
          .map(todo => {
            const quad = CUADRANTES.find(c => c.id === (todo.cuadrante || 'hacer')) || CUADRANTES[0];
            const isEliminar = (todo.cuadrante || 'hacer') === 'eliminar';
            return (
              <div key={todo.id} className="card animate-scaleIn" style={{ 
                padding: '16px 18px', 
                transition: 'all 0.3s ease', 
                borderLeft: todo.completed ? '4px solid #10B981' : `4px solid ${quad.color}`,
                background: todo.completed ? 'rgba(16,185,129,0.02)' : `${quad.color}05`,
                borderColor: todo.completed ? 'rgba(16,185,129,0.15)' : `${quad.color}30`,
                opacity: isEliminar && !todo.completed ? 0.5 : (todo.completed ? 0.75 : 1)
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <button className="check-btn" onClick={() => toggle(todo.id)} style={{ cursor: 'pointer' }}>
                    <CheckCircle2 size={22} fill={todo.completed ? '#10B981' : 'transparent'} color={todo.completed ? 'var(--black-void)' : quad.color} />
                  </button>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '0.9rem', fontWeight: todo.completed ? 400 : 600, textDecoration: todo.completed ? 'line-through' : 'none', color: 'var(--white-soft)' }}>
                        {todo.text}
                      </span>
                      {todo.rapida && (
                        <span style={{
                          fontSize: '0.52rem',
                          fontWeight: 800,
                          color: '#D4A853',
                          background: 'rgba(212,168,83,0.12)',
                          border: '1px solid rgba(212,168,83,0.3)',
                          borderRadius: '4px',
                          padding: '1px 6px',
                          letterSpacing: '0.04em',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '2px'
                        }}>
                          <Zap size={10} /> 2 MIN
                        </span>
                      )}
                      {quad && (
                        <span
                          title={`${quad.label}: ${quad.accion}`}
                          style={{
                            fontSize: '0.52rem',
                            fontWeight: 800,
                            color: quad.color,
                            background: `${quad.color}15`,
                            border: `1px solid ${quad.color}40`,
                            borderRadius: '4px',
                            padding: '1px 6px',
                            letterSpacing: '0.03em',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '3px'
                          }}
                        >
                          <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: quad.color }} />
                          {quad.accion}
                        </span>
                      )}
                    </div>
                {todo.date && (
                  <span style={{ fontSize: '0.65rem', color: !todo.completed && new Date(todo.date) < new Date().setHours(0,0,0,0) ? 'var(--red-alert)' : 'var(--gold-mid)', fontWeight: 700 }}>
                    {fmtDate(todo.date).toUpperCase()}
                  </span>
                )}
              </div>
              <button onClick={() => remove(todo.id)} style={{ background: 'none', border: 'none', color: 'var(--red-alert)', cursor: 'pointer', opacity: 0.6, padding: '4px' }}>
                <Trash2 size={16} />
              </button>
              {!todo.completed && (
                <div style={{ display: 'flex', gap: '4px' }}>
                  <button 
                    id="misiones-act-btn"
                    onClick={() => {
                      setSomaticTargetTaskId(todo.id);
                      setActiveTab('breathing');
                    }}
                    title={lang.startsWith('en') ? 'Act in Somatic Chamber' : 'Actuar en Cámara Somática'}
                    style={{ 
                      background: 'rgba(239,68,68,0.1)', 
                      border: '1.5px solid rgba(239,68,68,0.3)', 
                      borderRadius: 'var(--radius-sm)', 
                      cursor: 'pointer', 
                      padding: '4px 6px', 
                      color: '#FCA5A5', 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '3px', 
                      fontSize: '0.52rem', 
                      fontWeight: 900, 
                      transition: 'all 0.2s',
                      boxShadow: '0 0 10px rgba(239,68,68,0.15)'
                    }}
                  >
                    <Zap size={11} /> {lang.startsWith('en') ? 'ACT' : 'ACTUAR'}
                  </button>

                  {!deepWorkRunning && (
                    <div style={{ position: 'relative' }}>
                      <button 
                        onClick={() => setActiveDeepWorkTask(activeDeepWorkTask === todo.id ? null : todo.id)} 
                        title={lang.startsWith('en') ? 'Deep Work Presets' : 'Presets de Deep Work'} 
                        style={{ 
                          background: activeDeepWorkTask === todo.id ? 'rgba(212,168,83,0.2)' : 'rgba(212,168,83,0.08)', 
                          border: `1px solid ${activeDeepWorkTask === todo.id ? 'var(--gold-mid)' : 'rgba(212,168,83,0.2)'}`, 
                          borderRadius: 'var(--radius-sm)', 
                          cursor: 'pointer', 
                          padding: '4px 6px', 
                          color: 'var(--gold-mid)', 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '3px', 
                          fontSize: '0.5rem', 
                          fontWeight: 700, 
                          transition: 'all 0.2s' 
                        }}
                      >
                        <Timer size={13} /> {lang.startsWith('en') ? 'DEEP WORK' : 'DEEP WORK'}
                      </button>

                      {activeDeepWorkTask === todo.id && (
                        <div style={{
                          position: 'absolute',
                          right: 0,
                          top: '100%',
                          marginTop: '6px',
                          zIndex: 50,
                          background: 'rgba(10,10,12,0.96)',
                          backdropFilter: 'blur(12px)',
                          border: '1px solid var(--gold-mid)',
                          borderRadius: 'var(--radius-md)',
                          padding: '6px',
                          boxShadow: '0 8px 30px rgba(0,0,0,0.65)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '4px',
                          minWidth: '190px'
                        }}>
                          <span style={{ fontSize: '0.48rem', fontWeight: 900, color: 'var(--gold-light)', letterSpacing: '0.08em', padding: '2px 4px', textTransform: 'uppercase' }}>
                            {lang.startsWith('en') ? 'Ultradean Rhythms' : 'Ritmos Ultradianos'}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              startDeepWork(todo.text, 1500); // 25 min
                              setActiveDeepWorkTask(null);
                            }}
                            style={{
                              background: 'rgba(255,255,255,0.02)',
                              border: '1px solid var(--black-border)',
                              borderRadius: 'var(--radius-sm)',
                              padding: '6px 8px',
                              textAlign: 'left',
                              color: 'var(--white-soft)',
                              cursor: 'pointer',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              fontSize: '0.62rem'
                            }}
                          >
                            <span>⚡ {lang.startsWith('en') ? 'Sprint Pomodoro' : 'Sprint Pomodoro'}</span>
                            <strong style={{ color: 'var(--gold-mid)' }}>25m</strong>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              startDeepWork(todo.text, 5400); // 90 min
                              setActiveDeepWorkTask(null);
                            }}
                            style={{
                              background: 'rgba(255,255,255,0.02)',
                              border: '1px solid var(--black-border)',
                              borderRadius: 'var(--radius-sm)',
                              padding: '6px 8px',
                              textAlign: 'left',
                              color: 'var(--white-soft)',
                              cursor: 'pointer',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              fontSize: '0.62rem'
                            }}
                          >
                            <span>🧠 {lang.startsWith('en') ? 'Huberman / Newport' : 'Newport / Huberman'}</span>
                            <strong style={{ color: 'var(--gold-mid)' }}>90m</strong>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              startDeepWork(todo.text, 7200); // 120 min
                              setActiveDeepWorkTask(null);
                            }}
                            style={{
                              background: 'rgba(255,255,255,0.02)',
                              border: '1px solid var(--black-border)',
                              borderRadius: 'var(--radius-sm)',
                              padding: '6px 8px',
                              textAlign: 'left',
                              color: 'var(--white-soft)',
                              cursor: 'pointer',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              fontSize: '0.62rem'
                            }}
                          >
                            <span>🔥 {lang.startsWith('en') ? 'GOAT Master Block' : 'Bloque Maestro GOAT'}</span>
                            <strong style={{ color: '#EF4444' }}>120m</strong>
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
            <div style={{ paddingLeft: '34px', marginTop: '8px' }}>
              <textarea
                value={todo.note}
                onChange={e => updateNote(todo.id, e.target.value)}
                placeholder={VOICE.ph_mission_notes}
                className="note-area"
                rows={1}
                onInput={e => { e.target.style.height = 'auto'; e.target.style.height = e.target.scrollHeight + 'px'; }}
              />
            </div>
          </div>
        )})}
      </div>
        </div>
      )}

      {/* ─── 2. SUBTAB: BANDEJA GTD (INBOX VACIADO MENTAL) ─── */}
      {todoSub === 'inbox' && (
        <div id="todo-view-inbox" className="animate-fadeIn">
          {/* ── 📥 BUZÓN DE VACIADO MENTAL (GTD QUICK INBOX) ── */}
      <div 
        id="misiones-inbox-section"
        style={{
          background: 'var(--black-card)',
          border: '1px solid rgba(212,168,83,0.25)',
          borderRadius: 'var(--radius-md)',
          padding: '16px',
          marginBottom: '20px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.35)'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Inbox size={16} color="var(--gold-mid)" />
            <span style={{ fontSize: '0.62rem', fontWeight: 900, color: 'var(--gold-light)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              {lang.startsWith('en') ? 'Quick Brain Dump (GTD Inbox)' : 'Vaciado Mental Rápido (Inbox GTD)'}
            </span>
            {inboxTasks.length > 0 && (
              <span style={{
                background: 'rgba(212,168,83,0.15)',
                border: '1px solid rgba(212,168,83,0.4)',
                color: 'var(--gold-light)',
                borderRadius: '99px',
                padding: '1px 7px',
                fontSize: '0.55rem',
                fontWeight: 900
              }}>
                {inboxTasks.length}
              </span>
            )}
          </div>
          <button 
            type="button"
            onClick={() => setShowInbox(!showInbox)}
            style={{ background: 'none', border: 'none', color: 'var(--white-dim)', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '2px 4px' }}
          >
            {showInbox ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>

        <form onSubmit={handleAddInbox} style={{ display: 'flex', gap: '8px' }}>
          <input
            type="text"
            value={inboxInput}
            onChange={e => setInboxInput(e.target.value)}
            placeholder={lang.startsWith('en') ? 'Capture idea or task...' : 'Anota tu idea o pendiente...'}
            className="input-luxury"
            style={{ flex: 1, fontSize: '0.75rem', padding: '8px 12px', height: '38px' }}
          />
          <button
            type="submit"
            className="btn-gold"
            title={lang.startsWith('en') ? 'Quick capture' : 'Capturar al instante'}
            style={{ padding: '0 14px', borderRadius: 'var(--radius-md)', fontSize: '0.68rem', fontWeight: 800, height: '36px', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
          >
            <Zap size={13} /> {lang.startsWith('en') ? 'DUMP' : 'VOLCAR'}
          </button>
        </form>

        {showInbox && inboxTasks.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '14px', paddingTop: '12px', borderTop: '1px dashed var(--black-border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.52rem', color: 'var(--white-dim)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              <span>{lang.startsWith('en') ? 'Captured Thoughts' : 'Pensamientos Volcados'}</span>
              <span>{lang.startsWith('en') ? 'Clarify (< 2 Min Rule)' : 'Clarificar (Regla < 2 Min)'}</span>
            </div>
            {inboxTasks.map(item => (
              <div 
                key={item.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid var(--black-border)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '8px 12px'
                }}
              >
                <span style={{ fontSize: '0.78rem', color: 'var(--white-soft)', flex: 1, wordBreak: 'break-word' }}>
                  {item.text}
                </span>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <button
                    type="button"
                    onClick={() => resolveInboxTask(item.id)}
                    title={lang.startsWith('en') ? '< 2 Min Rule: Done immediately!' : 'Regla < 2 min: ¡Resuelto en el acto!'}
                    style={{
                      background: 'rgba(16,185,129,0.12)',
                      border: '1px solid rgba(16,185,129,0.3)',
                      color: '#10B981',
                      borderRadius: 'var(--radius-sm)',
                      padding: '4px 7px',
                      fontSize: '0.52rem',
                      fontWeight: 800,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '3px'
                    }}
                  >
                    <Check size={11} />
                    {lang.startsWith('en') ? '<2 MIN' : '<2 MIN'}
                  </button>

                  <button
                    type="button"
                    onClick={() => convertInboxToMission(item.id)}
                    title={lang.startsWith('en') ? 'Convert to tactical mission' : 'Convertir a misión táctica'}
                    style={{
                      background: 'rgba(212,168,83,0.1)',
                      border: '1px solid rgba(212,168,83,0.3)',
                      color: 'var(--gold-mid)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '4px 7px',
                      fontSize: '0.52rem',
                      fontWeight: 800,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '3px'
                    }}
                  >
                    <ArrowRight size={11} />
                    {lang.startsWith('en') ? 'MISSION' : 'MISIÓN'}
                  </button>

                  <button
                    type="button"
                    onClick={() => removeInboxTask(item.id)}
                    style={{ background: 'none', border: 'none', color: 'var(--red-alert)', opacity: 0.6, cursor: 'pointer', padding: '3px' }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
        </div>
      )}

      {/* ─── 3. SUBTAB: MOTOR DE FRICCIÓN & DEEP WORK ─── */}
      {todoSub === 'friccion' && (
        <div id="todo-view-friccion" className="animate-fadeIn" style={{ margin: '0 -16px' }}>
          <FriccionTab lang={lang} />
        </div>
      )}
    </div>
  );
}