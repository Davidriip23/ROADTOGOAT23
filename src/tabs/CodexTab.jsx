import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useRTGStore } from '../store/useRTGStore.js';
import { readHistory } from '../hooks/useLocalStorage.js';
import { t } from '../data/translations.js';
import {
  BookOpen, Star, Sparkles, Heart, Brain, Library, Lock, Unlock, Calendar, Check, AlertTriangle, HelpCircle, Clock, Shield, ChevronDown, ChevronUp, Trash2
} from 'lucide-react';
import { tocaRevisionHoy, diasTranscurridos } from '../utils/spacedRepetition.js';
import { ApolloDionysusDecisionRitual } from '../components/ApolloDionysusModule.jsx';

const formatDateDDMMYYYY = (raw) => {
  if (!raw || typeof raw !== 'string') return '';
  const iso = raw.split('T')[0];
  const parts = iso.split('-');
  if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
  return iso;
};

const CURATED_STOIC_MAXIMS = [
  { quote: "No nos atrevemos a muchas cosas porque son difíciles, pero son difíciles porque no nos atrevemos.", author: "Séneca" },
  { quote: "La felicidad de tu vida depende de la calidad de tus pensamientos.", author: "Marco Aurelio" },
  { quote: "Si no está bien, no lo hagas; si no es verdad, no lo digas.", author: "Marco Aurelio" },
  { quote: "No es que tengamos poco tiempo, sino que perdemos mucho.", author: "Séneca" },
  { quote: "El hombre sabio se alegra con el presente y no depende del futuro.", author: "Séneca" },
  { quote: "Controla tus pasiones para que ellas no te controlen a ti.", author: "Epicteto" },
  { quote: "No esperes que los eventos sucedan como tú deseas; desea que sucedan como suceden y tu vida será serena.", author: "Epicteto" },
  { quote: "La riqueza no consiste en tener grandes posesiones, sino en tener pocas necesidades.", author: "Epicteto" },
  { quote: "Te conviertes en aquello a lo que prestas atención.", author: "Epicteto" },
  { quote: "El destino guía a los que están dispuestos y arrastra a los que no.", author: "Séneca" }
];

export default function CodexTab({ hideHeader = false } = {}) {
  const lang = useRTGStore(state => state.lang);
  const booksRead = useRTGStore(state => state.booksRead) || [];
  
  // Zustand store states & actions
  const decisions = useRTGStore(state => state.decisions) || [];
  const addDecision = useRTGStore(state => state.addDecision);
  const resolveDecision = useRTGStore(state => state.resolveDecision);
  const addSeguimientoDecision = useRTGStore(state => state.addSeguimientoDecision);
  const deleteDecision = useRTGStore(state => state.deleteDecision);
  const [showInfo, setShowInfo] = useState(false);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape' && showInfo) setShowInfo(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [showInfo]);

  const antifragility = useRTGStore(state => state.antifragility) || [];
  const addAntifragilityLog = useRTGStore(state => state.addAntifragilityLog);

  const futureLetters = useRTGStore(state => state.futureLetters) || [];
  const saveFutureLetter = useRTGStore(state => state.saveFutureLetter);
  const openFutureLetter = useRTGStore(state => state.openFutureLetter);

  const premeditatio = useRTGStore(state => state.premeditatio) || [];
  const savePremeditatio = useRTGStore(state => state.savePremeditatio);

  const [activeSubTab, setActiveSubTab] = useState('decisions'); 

  // Form states
  // 1. Decisions
  const [decTitle, setDecTitle] = useState('');
  const [decReasoning, setDecReasoning] = useState('');
  const [decDate, setDecDate] = useState('');
  const [resolutions, setResolutions] = useState({}); // { [id]: text }
  const [seguimientoInputs, setSeguimientoInputs] = useState({}); // { [id]: text }

  // 2. Antifragility
  const [antiEvent, setAntiEvent] = useState('');
  const [antiRevelation, setAntiRevelation] = useState('');
  const [antiCapacity, setAntiCapacity] = useState('');

  // 3. Future Letters
  const [letterText, setLetterText] = useState('');
  const [letterDays, setLetterDays] = useState('90');

  // 4. Premeditatio
  const [premedFear, setPremedFear] = useState('');
  const [premedFailure, setPremedFailure] = useState('');
  const [premedPlanB, setPremedPlanB] = useState('');

  const isEs = lang.startsWith('es');
  const tDict = t(lang, 'codex');

  // Parse gratitude entries
  const parseGratitude = (note) => {
    if (!note) return [];
    const items = [];
    const regex = /\[(\d+)\]\s*([^\[]+)/g;
    let match;
    while ((match = regex.exec(note)) !== null) {
      const text = match[2].trim();
      if (text) items.push(text);
    }
    if (items.length === 0 && note.trim()) {
      items.push(note.trim());
    }
    return items;
  };

  // Memoized historical user quotes
  const userPhilosophy = useMemo(() => {
    const history = readHistory();
    const grats = [];
    const socs = [];

    Object.keys(history).forEach(dateKey => {
      const day = history[dateKey];
      if (day) {
        if (day.journalNote) {
          const items = parseGratitude(day.journalNote);
          items.forEach(item => {
            if (item.length > 5) grats.push({ text: item, date: dateKey, type: 'gratitude' });
          });
        }
        if (day.socraticAnswer && day.socraticAnswer.length > 5) {
          socs.push({ text: day.socraticAnswer, date: dateKey, type: 'socratic' });
        }
      }
    });

    return [...socs, ...grats].sort((a, b) => b.date.localeCompare(a.date));
  }, []);

  // 5. Biblioteca del Ser (Feynman & Recuperación Activa)
  const [feynmanInsights, setFeynmanInsights] = useState(() => {
    try {
      const saved = localStorage.getItem('rtg_biblioteca_insights');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [insightBook, setInsightBook] = useState('');
  const [recuerdoLibre, setRecuerdoLibre] = useState('');
  const [explicacionSimple, setExplicacionSimple] = useState('');
  const [expandedRecuerdos, setExpandedRecuerdos] = useState({});

  const handleAddFeynmanInsight = (e) => {
    e.preventDefault();
    if (!insightBook.trim() || !explicacionSimple.trim()) return;

    const newInsight = {
      id: Date.now(),
      libro: insightBook.trim(),
      recuerdoLibre: recuerdoLibre.trim(),
      explicacionSimple: explicacionSimple.trim(),
      fecha: new Date().toISOString().split('T')[0]
    };

    const next = [newInsight, ...feynmanInsights];
    setFeynmanInsights(next);
    localStorage.setItem('rtg_biblioteca_insights', JSON.stringify(next));

    setInsightBook('');
    setRecuerdoLibre('');
    setExplicacionSimple('');
  };

  const handleRemoveFeynmanInsight = (id) => {
    const next = feynmanInsights.filter(i => i.id !== id);
    setFeynmanInsights(next);
    localStorage.setItem('rtg_biblioteca_insights', JSON.stringify(next));
  };

  // Memoized starred book insights combined with Feynman insights
  const starredInsights = useMemo(() => {
    const list = [...feynmanInsights];
    booksRead.forEach(book => {
      if (book.ensenanzas) {
        book.ensenanzas.forEach((e, i) => {
          if (typeof e === 'object' && e.starred) {
            list.push({
              id: `${book.id}_${i}`,
              text: e.text || e.explicacionSimple,
              explicacionSimple: e.explicacionSimple || e.text,
              recuerdoLibre: e.recuerdoLibre || '',
              libro: book.titulo,
              author: book.autor,
              category: book.categoria,
              fecha: book.fecha || ''
            });
          }
        });
      }
    });
    return list;
  }, [booksRead, feynmanInsights]);

  // Decisions that are due for spaced review today (1, 3, 7, 14 days)
  const enRevisionHoy = useMemo(() => {
    return decisions.filter(d => {
      const fechaBase = d.createdAt || d.fecha;
      return tocaRevisionHoy(fechaBase);
    });
  }, [decisions]);

  // Handlers
  const handleAddDecision = (e) => {
    e.preventDefault();
    if (!decTitle.trim() || !decReasoning.trim()) return;
    const deadlineDate = decDate || new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const id = Date.now();
    const fecha = new Date().toISOString().split('T')[0];
    addDecision({
      id,
      title: decTitle.trim(),
      reasoning: decReasoning.trim(),
      texto: decReasoning.trim(),
      deadline: deadlineDate,
      fecha,
      seguimiento: []
    });
    setDecTitle('');
    setDecReasoning('');
    setDecDate('');
  };

  const handleResolveDecision = (id) => {
    const resText = resolutions[id] || '';
    if (!resText.trim()) return;
    resolveDecision(id, resText.trim());
    setResolutions(prev => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  };

  const handleAddAntifragility = (e) => {
    e.preventDefault();
    if (!antiEvent.trim() || !antiRevelation.trim() || !antiCapacity.trim()) return;
    addAntifragilityLog({
      event: antiEvent.trim(),
      revelation: antiRevelation.trim(),
      capacity: antiCapacity.trim()
    });
    setAntiEvent('');
    setAntiRevelation('');
    setAntiCapacity('');
  };

  const handleSaveLetter = (e) => {
    e.preventDefault();
    if (!letterText.trim()) return;
    const daysNum = parseInt(letterDays) || 90;
    const unlockDate = new Date(Date.now() + daysNum * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    saveFutureLetter({
      text: letterText.trim(),
      unlockDate
    });
    setLetterText('');
  };

  const handleAddPremeditatio = (e) => {
    e.preventDefault();
    if (!premedFear.trim() || !premedFailure.trim() || !premedPlanB.trim()) return;
    savePremeditatio({
      fear: premedFear.trim(),
      failureScenario: premedFailure.trim(),
      planB: premedPlanB.trim()
    });
    setPremedFear('');
    setPremedFailure('');
    setPremedPlanB('');
  };

  return (
    <div className="animate-fadeUp" style={{ padding: '0 20px 20px', boxSizing: 'border-box' }}>
      
      {!hideHeader && (
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <h3 
            className="display-lg" 
            onClick={() => setShowInfo(true)}
            style={{ color: 'var(--gold-light)', marginBottom: '4px', cursor: 'pointer' }}
            title={lang.startsWith('en') ? 'Click for info' : 'Clic para info'}
          >
            {tDict.title}
          </h3>
          <p style={{ fontSize: '0.68rem', color: 'var(--white-dim)', letterSpacing: '0.1em' }}>
            {tDict.subtitle}
          </p>
        </div>
      )}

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
            <div style={{ fontSize: '3rem', marginBottom: '4px' }}>📜</div>
            <h4 style={{ margin: 0, color: 'var(--gold-light)', fontSize: '1.1rem', fontWeight: 800 }}>
              {lang.startsWith('en') ? 'Sovereign Codex' : 'Códice Soberano'}
            </h4>
            <p style={{ fontSize: '0.72rem', color: 'var(--white-dim)', fontStyle: 'italic', margin: 0 }}>
              {lang.startsWith('en') 
                ? 'Your life philosophy, dynamic rules, and decision log.' 
                : 'Tu filosofía de vida, reglas dinámicas y registro de decisiones.'}
            </p>
            <div style={{ textAlign: 'left', fontSize: '0.75rem', color: 'var(--white-soft)', lineHeight: 1.5, margin: '8px 0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <p style={{ margin: 0 }}>⚡ <strong>{lang.startsWith('en') ? 'Sovereign Philosophy:' : 'Máximas de Poder:'}</strong> {lang.startsWith('en') ? 'Review your core guidelines and daily life rules to stay grounded.' : 'Consulta y edita tus máximas de vida y mandamientos personales.'}</p>
              <p style={{ margin: 0 }}>⚡ <strong>{lang.startsWith('en') ? 'Audit Decisions:' : 'Auditoría de Decisiones:'}</strong> {lang.startsWith('en') ? 'Write down critical choices with objective parameters and set future review alerts.' : 'Loguea decisiones de alto impacto y evalúa si tus predicciones racionales se cumplieron.'}</p>
              <p style={{ margin: 0 }}>⚡ <strong>{lang.startsWith('en') ? 'Antifragility Log:' : 'Diario de Antifragilidad:'}</strong> {lang.startsWith('en') ? 'Document friction and transform errors into solid lessons of wisdom.' : 'Registra fricciones de la vida real y transfórmalas en lecciones de resiliencia.'}</p>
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

      {/* Sub-tabs de navegación del Codex */}
      <div className="subtab-container" style={{ marginBottom: '20px' }}>
        {[
          { id: 'decisions', emoji: '⚖️', label: tDict.tab_decisions },
          { id: 'apollo_dionysus', emoji: '🏛️', label: lang.startsWith('en') ? 'APOLLO · DIONYSUS' : 'APOLO · DIONISO' },
          { id: 'antifragility', emoji: '🛡️', label: tDict.tab_resilience },
          { id: 'futureLetters', emoji: '✉️', label: tDict.tab_future_self },
          { id: 'premeditatio', emoji: '🌪️', label: 'PREMEDITATIO' },
          { id: 'self', emoji: '✍🏼', label: tDict.tab_philosophy },
          { id: 'mandamientos', emoji: '⚜️', label: lang.startsWith('en') ? 'COMMANDMENTS' : 'MANDAMIENTOS' },
          { id: 'starred', emoji: '⭐', label: tDict.tab_library }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id)}
            style={{
              flexShrink: 0,
              padding: '8px 12px',
              borderRadius: '99px',
              border: activeSubTab === tab.id ? '1px solid var(--gold-mid)' : '1px solid var(--black-border)',
              background: activeSubTab === tab.id ? 'rgba(212,168,83,0.1)' : 'var(--black-card)',
              color: activeSubTab === tab.id ? 'var(--gold-light)' : 'var(--white-dim)',
              fontSize: '0.62rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.2s'
            }}
          >
            <span>{tab.emoji}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* RENDER ACTIVE TAB */}
      {activeSubTab === 'apollo_dionysus' && (
        <ApolloDionysusDecisionRitual lang={lang} />
      )}
      


      {/* 2. DIARIO DE DECISIONES */}
      {activeSubTab === 'decisions' && (
        <div className="animate-fadeIn" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {/* SECCIÓN: PARA REVISAR HOY (REPETICIÓN ESPACIADA) */}
          {enRevisionHoy.length > 0 && (
            <div style={{
              background: '#0E0E12',
              border: '1px solid #D4A853',
              borderRadius: 'var(--radius-md)',
              padding: '18px',
              boxShadow: '0 8px 30px rgba(212,168,83,0.15)',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Clock size={16} color="#D4A853" />
                  <span style={{ fontFamily: "'Cinzel', serif", fontWeight: 900, color: '#D4A853', fontSize: '0.85rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                    Para revisar hoy
                  </span>
                </div>
                <span style={{
                  background: 'rgba(212,168,83,0.15)',
                  border: '1px solid rgba(212,168,83,0.4)',
                  color: '#F5E6C8',
                  borderRadius: '99px',
                  padding: '2px 8px',
                  fontSize: '0.55rem',
                  fontWeight: 900
                }}>
                  {enRevisionHoy.length} {enRevisionHoy.length === 1 ? 'DECISIÓN' : 'DECISIONES'}
                </span>
              </div>

              <p style={{ fontSize: '0.65rem', color: '#7a7670', margin: 0, lineHeight: 1.4 }}>
                Intervalos de revisión estratégica (1, 3, 7 y 14 días) para evaluar resultados y reducir sesgos.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {enRevisionHoy.map(d => {
                  const dias = diasTranscurridos(d.createdAt || d.fecha);
                  const segNotas = Array.isArray(d.seguimiento) ? d.seguimiento : [];

                  return (
                    <div key={`rev_${d.id}`} style={{
                      background: 'rgba(255,255,255,0.02)',
                      border: '1px solid #1A1A22',
                      borderRadius: 'var(--radius-sm)',
                      padding: '14px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#F5E6C8' }}>
                          {d.title || d.texto}
                        </span>
                        <span style={{
                          fontSize: '0.52rem',
                          fontWeight: 900,
                          color: '#D4A853',
                          background: 'rgba(212,168,83,0.1)',
                          border: '1px solid rgba(212,168,83,0.3)',
                          padding: '2px 6px',
                          borderRadius: '4px',
                          whiteSpace: 'nowrap'
                        }}>
                          Hace {dias} {dias === 1 ? 'día' : 'días'}
                        </span>
                      </div>

                      <p style={{ fontSize: '0.75rem', color: 'var(--white-dim)', margin: 0, lineHeight: 1.45 }}>
                        {d.reasoning || d.texto}
                      </p>

                      {/* Prompt de Seguimiento */}
                      <div style={{
                        marginTop: '6px',
                        padding: '10px 12px',
                        borderRadius: 'var(--radius-xs)',
                        background: 'rgba(212,168,83,0.04)',
                        border: '1px dashed rgba(212,168,83,0.3)'
                      }}>
                        <label style={{ display: 'block', fontSize: '0.65rem', fontWeight: 700, color: '#D4A853', marginBottom: '6px' }}>
                          ¿Qué pasó con esta decisión? ¿Se cumplió lo que esperabas?
                        </label>
                        
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <input
                            type="text"
                            value={seguimientoInputs[d.id] || ''}
                            onChange={e => setSeguimientoInputs(prev => ({ ...prev, [d.id]: e.target.value }))}
                            placeholder="Escribe tu nota de seguimiento..."
                            className="input-luxury"
                            style={{ flex: 1, padding: '6px 10px', fontSize: '0.72rem', height: '32px', background: '#050507' }}
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const nota = seguimientoInputs[d.id];
                              if (!nota || !nota.trim()) return;
                              addSeguimientoDecision(d.id, nota.trim());
                              setSeguimientoInputs(prev => ({ ...prev, [d.id]: '' }));
                            }}
                            className="btn-gold"
                            style={{ height: '32px', padding: '0 12px', fontSize: '0.65rem', fontWeight: 800, whiteSpace: 'nowrap' }}
                          >
                            Guardar
                          </button>
                        </div>

                        {/* Historial de notas de revisión */}
                        {segNotas.length > 0 && (
                          <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <span style={{ fontSize: '0.5rem', fontWeight: 800, color: '#7a7670', textTransform: 'uppercase' }}>
                              Seguimientos registrados:
                            </span>
                            {segNotas.map((s, idx) => (
                              <div key={idx} style={{ fontSize: '0.68rem', color: '#F5E6C8', background: 'rgba(0,0,0,0.4)', padding: '5px 8px', borderRadius: '4px', display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                                <span style={{ wordBreak: 'break-word' }}>"{s.nota || s}"</span>
                                <span style={{ fontSize: '0.52rem', color: '#7a7670', fontFamily: 'var(--font-mono)', whiteSpace: 'nowrap' }}>{formatDateDDMMYYYY(s.fecha)}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleAddDecision} className="card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <span style={{ fontSize: '0.62rem', fontWeight: 900, color: 'var(--gold-mid)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              {tDict.dec_log_title}
            </span>
            <div>
              <input
                type="text"
                value={decTitle}
                onChange={e => setDecTitle(e.target.value)}
                placeholder={tDict.dec_ph_title}
                className="input-luxury"
                style={{ padding: '8px 12px' }}
                required
              />
            </div>
            <div>
              <textarea
                value={decReasoning}
                onChange={e => setDecReasoning(e.target.value)}
                placeholder={tDict.dec_ph_reason}
                className="input-luxury"
                rows={3}
                style={{ padding: '8px 12px', resize: 'none' }}
                required
              />
            </div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <label style={{ display: 'block', fontSize: '0.52rem', color: 'var(--white-dim)', textTransform: 'uppercase' }}>
                    {tDict.dec_review_date}
                  </label>
                  {decDate && (
                    <span style={{ fontSize: '0.55rem', fontFamily: 'var(--font-mono)', color: 'var(--gold-light)', background: 'rgba(212,168,83,0.12)', border: '1px solid rgba(212,168,83,0.28)', borderRadius: '6px', padding: '1px 6px' }}>
                      {formatDateDDMMYYYY(decDate)}
                    </span>
                  )}
                </div>
                <input
                  type="date"
                  lang="es-CO"
                  value={decDate}
                  onChange={e => setDecDate(e.target.value)}
                  className="input-luxury"
                  style={{ padding: '6px' }}
                />
              </div>
              <button type="submit" className="btn-gold" style={{ alignSelf: 'flex-end', height: '34px', padding: '0 16px', fontSize: '0.7rem' }}>
                {tDict.dec_btn}
              </button>
            </div>
          </form>

          {/* List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {decisions.length === 0 ? (
              <div className="card" style={{ padding: '24px', textAlign: 'center', color: 'var(--white-dim)' }}>
                <HelpCircle size={30} style={{ opacity: 0.2, margin: '0 auto 10px' }} />
                <p style={{ fontSize: '0.78rem', margin: 0 }}>
                  {tDict.dec_empty}
                </p>
              </div>
            ) : (
              decisions.map(d => {
                const isDeadlinePassed = new Date(d.deadline) <= new Date();
                return (
                  <div key={d.id} className="card-gold" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px', opacity: d.resolved ? 0.75 : 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--white-soft)' }}>{d.title}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{
                          fontSize: '0.55rem',
                          fontWeight: 900,
                          padding: '2px 6px',
                          borderRadius: '4px',
                          background: d.resolved ? 'rgba(16,185,129,0.15)' : 'rgba(245,158,11,0.15)',
                          color: d.resolved ? '#10B981' : '#F59E0B'
                        }}>
                          {d.resolved ? tDict.dec_resolved : tDict.dec_open}
                        </span>
                        <button
                          onClick={() => deleteDecision(d.id)}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--white-dim)',
                            cursor: 'pointer',
                            padding: '2px',
                            display: 'flex',
                            alignItems: 'center',
                            opacity: 0.6,
                            transition: 'opacity 0.2s, color 0.2s'
                          }}
                          title="Eliminar decisión"
                          onMouseEnter={e => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.color = '#FB7185'; }}
                          onMouseLeave={e => { e.currentTarget.style.opacity = '0.6'; e.currentTarget.style.color = 'var(--white-dim)'; }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                    <p style={{ fontSize: '0.78rem', color: 'var(--white-dim)', margin: 0, lineHeight: 1.45 }}>
                      <strong>{tDict.dec_reason}</strong>{d.reasoning || d.texto}
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.62rem', color: 'var(--white-dim)', borderTop: '1px dashed var(--black-border)', paddingTop: '6px', marginTop: '4px' }}>
                      <span>{tDict.dec_created}<strong>{formatDateDDMMYYYY(d.createdAt || d.fecha)}</strong></span>
                      <span>{tDict.dec_review}<strong>{formatDateDDMMYYYY(d.deadline)}</strong></span>
                    </div>

                    {/* Notas de seguimiento previas */}
                    {Array.isArray(d.seguimiento) && d.seguimiento.length > 0 && (
                      <div style={{ marginTop: '6px', background: 'rgba(212,168,83,0.03)', border: '1px solid rgba(212,168,83,0.15)', padding: '8px 10px', borderRadius: '6px' }}>
                        <span style={{ fontSize: '0.5rem', fontWeight: 800, color: 'var(--gold-mid)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                          Notas de seguimiento ({d.seguimiento.length}):
                        </span>
                        {d.seguimiento.map((s, sIdx) => (
                          <div key={sIdx} style={{ fontSize: '0.68rem', color: '#F5E6C8', fontStyle: 'italic', marginBottom: '2px' }}>
                            • "{s.nota || s}" {s.fecha ? <span style={{ fontSize: '0.52rem', color: 'var(--white-dim)' }}>({formatDateDDMMYYYY(s.fecha)})</span> : null}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Resolution logic */}
                    {!d.resolved ? (
                      <div style={{ marginTop: '8px', background: 'rgba(255,255,255,0.01)', padding: '10px', borderRadius: '8px', border: '1px solid var(--black-border)' }}>
                        <span style={{ display: 'block', fontSize: '0.55rem', fontWeight: 900, color: isDeadlinePassed ? '#F59E0B' : 'var(--gold-mid)', marginBottom: '6px', textTransform: 'uppercase' }}>
                          {isDeadlinePassed ? tDict.dec_review_warning : tDict.dec_review_outcome}
                        </span>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <input
                            type="text"
                            value={resolutions[d.id] || ''}
                            onChange={e => setResolutions(prev => ({ ...prev, [d.id]: e.target.value }))}
                            placeholder={tDict.dec_outcome_placeholder}
                            className="input-luxury"
                            style={{ height: '28px', padding: '4px 8px' }}
                          />
                          <button
                            onClick={() => handleResolveDecision(d.id)}
                            disabled={!(resolutions[d.id] || '').trim()}
                            className="btn-gold"
                            style={{ height: '28px', padding: '0 10px', fontSize: '0.65rem', opacity: (resolutions[d.id] || '').trim() ? 1 : 0.4 }}
                          >
                            <Check size={12} />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div style={{ marginTop: '4px', background: 'rgba(16,185,129,0.03)', padding: '8px 10px', borderRadius: '8px', border: '1px solid rgba(16,185,129,0.2)' }}>
                        <p style={{ fontSize: '0.75rem', color: '#6EE7B7', margin: 0 }}>
                          <strong>{tDict.dec_resolution}</strong>{d.resolution}
                        </p>
                        <span style={{ fontSize: '0.55rem', color: 'rgba(110,231,183,0.7)', display: 'block', marginTop: '2px', textAlign: 'right' }}>
                          {tDict.dec_resolved_on}{formatDateDDMMYYYY(d.resolvedAt)}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* 3. ANTIFRAGILIDAD LOG */}
      {activeSubTab === 'antifragility' && (
        <div className="animate-fadeIn" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Form */}
          <form onSubmit={handleAddAntifragility} className="card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <span style={{ fontSize: '0.62rem', fontWeight: 900, color: 'var(--gold-mid)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              {tDict.anti_title}
            </span>
            <div>
              <input
                type="text"
                value={antiEvent}
                onChange={e => setAntiEvent(e.target.value)}
                placeholder={tDict.anti_ph_event}
                className="input-luxury"
                style={{ padding: '8px 12px' }}
                required
              />
            </div>
            <div>
              <textarea
                value={antiRevelation}
                onChange={e => setAntiRevelation(e.target.value)}
                placeholder={tDict.anti_ph_weakness}
                className="input-luxury"
                rows={2}
                style={{ padding: '8px 12px', resize: 'none' }}
                required
              />
            </div>
            <div>
              <textarea
                value={antiCapacity}
                onChange={e => setAntiCapacity(e.target.value)}
                placeholder={tDict.anti_ph_capacity}
                className="input-luxury"
                rows={2}
                style={{ fontSize: '0.78rem', padding: '8px 12px', resize: 'none' }}
                required
              />
            </div>
            <button type="submit" className="btn-gold" style={{ padding: '10px', fontSize: '0.75rem', fontWeight: 800 }}>
              {tDict.anti_btn}
            </button>
          </form>

          {/* List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {antifragility.length === 0 ? (
              <div className="card" style={{ padding: '24px', textAlign: 'center', color: 'var(--white-dim)' }}>
                <Shield size={30} style={{ opacity: 0.2, margin: '0 auto 10px' }} />
                <p style={{ fontSize: '0.78rem', margin: 0 }}>
                  {tDict.anti_empty}
                </p>
              </div>
            ) : (
              antifragility.map(item => (
                <div key={item.id} className="card-gold" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.55rem', color: 'var(--gold-mid)', fontWeight: 900 }}>
                    <span>⚔️ {tDict.anti_event_label}</span>
                    <span style={{ fontFamily: 'var(--font-mono)' }}>{item.createdAt?.split('T')[0] || ''}</span>
                  </div>
                  <h4 style={{ fontSize: '0.85rem', color: 'var(--white-soft)', margin: '4px 0 6px 0', fontWeight: 800 }}>{item.event}</h4>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', borderTop: '1px dashed var(--black-border)', paddingTop: '8px', marginTop: '2px' }}>
                    <div>
                      <span style={{ fontSize: '0.52rem', color: 'var(--white-dim)', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
                        {tDict.anti_weakness_label}
                      </span>
                      <p style={{ fontSize: '0.75rem', color: '#F87171', margin: 0, fontStyle: 'italic', lineHeight: 1.3 }}>
                        "{item.revelation}"
                      </p>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.52rem', color: 'var(--gold-mid)', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
                        {tDict.anti_capacity_label}
                      </span>
                      <p style={{ fontSize: '0.75rem', color: '#34D399', margin: 0, fontWeight: 700, lineHeight: 1.3 }}>
                        ✓ {item.capacity}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 4. CARTA AL YO FUTURO */}
      {activeSubTab === 'futureLetters' && (
        <div className="animate-fadeIn" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Form */}
          <form onSubmit={handleSaveLetter} className="card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <span style={{ fontSize: '0.62rem', fontWeight: 900, color: 'var(--gold-mid)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              {tDict.future_title}
            </span>
            <div>
              <textarea
                value={letterText}
                onChange={e => setLetterText(e.target.value)}
                placeholder={tDict.future_ph}
                className="input-luxury"
                rows={4}
                style={{ padding: '8px 12px', resize: 'none' }}
                required
              />
            </div>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: '0.52rem', color: 'var(--white-dim)', marginBottom: '4px', textTransform: 'uppercase' }}>
                  {tDict.future_unlock}
                </label>
                <select
                  value={letterDays}
                  onChange={e => setLetterDays(e.target.value)}
                  style={{ background: 'var(--black-void)', color: 'var(--white-soft)', border: '1px solid var(--black-border)', padding: '6px', borderRadius: '8px', width: '100%', outline: 'none' }}
                >
                  <option value="30">⏳ {tDict.future_days_30}</option>
                  <option value="60">⏳ {tDict.future_days_60}</option>
                  <option value="90">⏳ {tDict.future_days_90}</option>
                  <option value="180">⏳ {tDict.future_days_180}</option>
                </select>
              </div>
              <button type="submit" className="btn-gold" style={{ alignSelf: 'flex-end', height: '34px', padding: '0 16px', fontSize: '0.7rem' }}>
                {tDict.future_btn}
              </button>
            </div>
          </form>

          {/* List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {futureLetters.length === 0 ? (
              <div className="card" style={{ padding: '24px', textAlign: 'center', color: 'var(--white-dim)' }}>
                <Clock size={30} style={{ opacity: 0.2, margin: '0 auto 10px' }} />
                <p style={{ fontSize: '0.78rem', margin: 0 }}>
                  {tDict.future_empty}
                </p>
              </div>
            ) : (
              futureLetters.map(l => {
                const isUnlocked = new Date(l.unlockDate) <= new Date();
                return (
                  <div key={l.id} className="card-gold" style={{
                    padding: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                    background: l.opened ? 'rgba(212,168,83,0.02)' : 'var(--black-card)'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.55rem', color: 'var(--gold-mid)', fontWeight: 900 }}>
                        {tDict.future_badge}
                      </span>
                      <span style={{ fontSize: '0.55rem', color: 'var(--white-dim)', fontFamily: 'var(--font-mono)' }}>
                        {tDict.future_sealed}{l.createdAt?.split('T')[0] || ''}
                      </span>
                    </div>

                    {!isUnlocked ? (
                      <div style={{ padding: '20px 10px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                        <Lock size={20} color="var(--gold-mid)" style={{ opacity: 0.6 }} />
                        <span style={{ fontSize: '0.78rem', color: 'var(--white-dim)', fontStyle: 'italic' }}>
                          {tDict.future_locked_msg ? tDict.future_locked_msg.replace('{date}', l.unlockDate) : ''}
                        </span>
                      </div>
                    ) : (
                      <div>
                        {!l.opened ? (
                          <div style={{ padding: '16px 10px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                            <Unlock size={20} color="#34D399" />
                            <span style={{ fontSize: '0.78rem', color: '#6EE7B7', fontWeight: 700 }}>
                              {tDict.future_unlocked_msg}
                            </span>
                            <button
                              onClick={() => openFutureLetter(l.id)}
                              className="btn-gold"
                              style={{ padding: '6px 14px', fontSize: '0.68rem', marginTop: '6px' }}
                            >
                              {tDict.future_open_btn}
                            </button>
                          </div>
                        ) : (
                          <div style={{ marginTop: '6px', padding: '12px', borderLeft: '3px solid var(--gold-mid)', background: 'rgba(212,168,83,0.01)', borderRadius: '0 8px 8px 0' }}>
                            <p style={{ fontSize: '0.8rem', color: 'var(--white-soft)', fontStyle: 'italic', margin: '0 0 8px 0', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
                              "{l.text}"
                            </p>
                            <span style={{ display: 'block', textAlign: 'right', fontSize: '0.52rem', color: 'var(--white-dim)' }}>
                              {tDict.future_opened_on}{l.openedAt?.split('T')[0] || ''}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* 5. PREMEDITATIO MALORUM */}
      {activeSubTab === 'premeditatio' && (
        <div className="animate-fadeIn" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Form */}
          <form onSubmit={handleAddPremeditatio} className="card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <span style={{ fontSize: '0.62rem', fontWeight: 900, color: 'var(--gold-mid)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              {tDict.premed_title}
            </span>
            <div>
              <input
                type="text"
                value={premedFear}
                onChange={e => setPremedFear(e.target.value)}
                placeholder={tDict.premed_ph_fear}
                className="input-luxury"
                style={{ padding: '8px 12px' }}
                required
              />
            </div>
            <div>
              <textarea
                value={premedFailure}
                onChange={e => setPremedFailure(e.target.value)}
                placeholder={tDict.premed_ph_worst}
                className="input-luxury"
                rows={2}
                style={{ padding: '8px 12px', resize: 'none' }}
                required
              />
            </div>
            <div>
              <textarea
                value={premedPlanB}
                onChange={e => setPremedPlanB(e.target.value)}
                placeholder={tDict.premed_ph_planb}
                className="input-luxury"
                rows={2}
                style={{ padding: '8px 12px', resize: 'none' }}
                required
              />
            </div>
            <button type="submit" className="btn-gold" style={{ padding: '10px', fontSize: '0.75rem', fontWeight: 800 }}>
              {tDict.premed_btn}
            </button>
          </form>

          {/* List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {premeditatio.length === 0 ? (
              <div className="card" style={{ padding: '24px', textAlign: 'center', color: 'var(--white-dim)' }}>
                <AlertTriangle size={30} style={{ opacity: 0.2, margin: '0 auto 10px' }} />
                <p style={{ fontSize: '0.78rem', margin: 0 }}>
                  {tDict.premed_empty}
                </p>
              </div>
            ) : (
              premeditatio.map(item => (
                <div key={item.id} className="card-gold" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.55rem', color: 'var(--gold-mid)', fontWeight: 900 }}>
                    <span>🌪️ PREMEDITATIO MALORUM</span>
                    <span style={{ fontFamily: 'var(--font-mono)' }}>{item.createdAt?.split('T')[0] || ''}</span>
                  </div>
                  <h4 style={{ fontSize: '0.85rem', color: 'var(--white-soft)', margin: '4px 0 6px 0', fontWeight: 800 }}>
                    {tDict.premed_fear_label ? `${tDict.premed_fear_label}: ` : 'Fear: '}{item.fear}
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', borderTop: '1px dashed var(--black-border)', paddingTop: '8px' }}>
                    <p style={{ fontSize: '0.75rem', color: 'var(--white-dim)', margin: 0, lineHeight: 1.4 }}>
                      <strong>{tDict.premed_worst_label ? `${tDict.premed_worst_label}: ` : 'Worst Case: '}</strong>{item.failureScenario}
                    </p>
                    <p style={{ fontSize: '0.75rem', color: '#6EE7B7', margin: '4px 0 0 0', fontWeight: 700, lineHeight: 1.4 }}>
                      🛡️ <strong>{tDict.premed_planb_label ? `${tDict.premed_planb_label}: ` : 'Plan B: '}</strong>{item.planB}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 6. MI FILOSOFÍA (JOURNAL NOTES & SOCRATIC ANSWERS) */}
      {activeSubTab === 'self' && (
        <div className="animate-fadeIn" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {userPhilosophy.length === 0 ? (
            <div className="card" style={{ padding: '24px', textAlign: 'center', color: 'var(--white-dim)' }}>
              <Sparkles size={30} style={{ opacity: 0.2, margin: '0 auto 10px' }} />
              <p style={{ fontSize: '0.78rem', margin: 0 }}>
                {tDict.philosophy_empty}
              </p>
            </div>
          ) : (
            userPhilosophy.map((item, idx) => (
              <div key={idx} className="card" style={{ padding: '16px', borderLeft: `3px solid ${item.type === 'socratic' ? 'var(--gold-mid)' : 'rgba(212,168,83,0.4)'}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <span style={{ fontSize: '0.52rem', fontWeight: 900, color: item.type === 'socratic' ? 'var(--gold-mid)' : 'rgba(212,168,83,0.6)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                    {item.type === 'socratic' ? tDict.socratic_exam : tDict.gratitude_spark}
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.58rem', color: 'var(--white-dim)' }}>
                    {item.date}
                  </span>
                </div>
                <p style={{ fontSize: '0.82rem', fontStyle: 'italic', color: 'var(--white-soft)', margin: 0, lineHeight: 1.45 }}>
                  "{item.text}"
                </p>
              </div>
            ))
          )}
        </div>
      )}

      {/* 7. BIBLIOTECA DEL SER (STARRED INSIGHTS FROM BOOKS) */}
      {activeSubTab === 'starred' && (
        <div className="animate-fadeIn" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          
          {/* Formulario Secuencial de Recuperación Activa + Feynman */}
          <form onSubmit={handleAddFeynmanInsight} className="card" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px', border: '1px solid rgba(212,168,83,0.25)', background: '#0E0E12' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontFamily: "'Cinzel', serif", fontWeight: 900, fontSize: '0.82rem', color: '#D4A853', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                📖 Añadir Insight a la Biblioteca del Ser
              </span>
              <span style={{ fontSize: '0.52rem', color: '#7a7670', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                Recuperación Activa + Feynman
              </span>
            </div>

            {/* Selector o Input de Libro */}
            <div>
              <label style={{ display: 'block', fontSize: '0.55rem', fontWeight: 800, color: 'var(--white-dim)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Libro / Fuente:
              </label>
              <input
                type="text"
                list="books-datalist"
                value={insightBook}
                onChange={e => setInsightBook(e.target.value)}
                placeholder="Ej. Meditaciones, Cant Hurt Me, Hábitos Atómicos..."
                className="input-luxury"
                style={{ padding: '8px 12px', fontSize: '0.78rem' }}
                required
              />
              <datalist id="books-datalist">
                {booksRead.map(b => (
                  <option key={b.id} value={b.titulo}>{b.autor ? `${b.titulo} (${b.autor})` : b.titulo}</option>
                ))}
              </datalist>
            </div>

            {/* Campo 1: Recuperación Activa */}
            <div>
              <label style={{ display: 'block', fontSize: '0.62rem', fontWeight: 700, color: '#F5E6C8', marginBottom: '4px', lineHeight: 1.35 }}>
                Campo 1: "Antes de escribir el insight, ¿qué recuerdas sin mirar el libro?"
              </label>
              <span style={{ display: 'block', fontSize: '0.5rem', color: '#7a7670', marginBottom: '6px' }}>
                (Recuperación activa: fuerza a tu cerebro a reconstruir el recuerdo de memoria pura)
              </span>
              <textarea
                value={recuerdoLibre}
                onChange={e => setRecuerdoLibre(e.target.value)}
                placeholder="Escribe lo que recuerdas sin mirar el texto ni tus notas..."
                className="input-luxury"
                rows={2}
                style={{ padding: '8px 12px', resize: 'none', fontSize: '0.75rem', background: '#050507' }}
              />
            </div>

            {/* Campo 2: Técnica Feynman */}
            <div>
              <label style={{ display: 'block', fontSize: '0.62rem', fontWeight: 700, color: '#F5E6C8', marginBottom: '4px', lineHeight: 1.35 }}>
                Campo 2: "Ahora explícalo como si tuviera 12 años"
              </label>
              <span style={{ display: 'block', fontSize: '0.5rem', color: '#7a7670', marginBottom: '6px' }}>
                (Técnica Feynman: elimina jerga técnica innecesaria; usa metáforas y lógica cristalina)
              </span>
              <textarea
                value={explicacionSimple}
                onChange={e => setExplicacionSimple(e.target.value)}
                placeholder="Explica la idea central en palabras tan sencillas que un niño de 12 años la entienda..."
                className="input-luxury"
                rows={3}
                style={{ padding: '8px 12px', resize: 'none', fontSize: '0.75rem', background: '#050507' }}
                required
              />
            </div>

            <button type="submit" className="btn-gold" style={{ height: '36px', padding: '0 16px', fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.06em' }}>
              ✦ INTEGRAR A LA BIBLIOTECA DEL SER
            </button>
          </form>

          {/* Listado de Insights */}
          {starredInsights.length === 0 ? (
            <div className="card" style={{ padding: '24px', textAlign: 'center', color: 'var(--white-dim)' }}>
              <BookOpen size={30} style={{ opacity: 0.2, margin: '0 auto 10px' }} />
              <p style={{ fontSize: '0.78rem', margin: 0 }}>
                {tDict.library_empty}
              </p>
            </div>
          ) : (
            starredInsights.map((item, idx) => {
              const catColors = {
                mentalidad: '#60A5FA',
                negocios: '#D4A853',
                espiritualidad: '#A78BFA',
                biohacking: '#34D399',
                filosofia: '#FB923C',
              };
              const color = catColors[item.category] || 'var(--gold-mid)';
              const keyId = item.id || `insight_${idx}`;
              const isRecuerdoOpen = !!expandedRecuerdos[keyId];

              return (
                <div key={keyId} className="card-gold" style={{ padding: '16px', borderLeft: `4px solid ${color}`, position: 'relative', overflow: 'hidden' }}>
                  <div style={{ position: 'absolute', top: -10, left: -10, fontSize: '32px', opacity: 0.02, color: color }}>⭐</div>
                  
                  {/* Insight pulido (explicación simple) */}
                  <p style={{ fontSize: '0.85rem', fontStyle: 'italic', color: 'var(--white-soft)', margin: '0 0 8px 0', lineHeight: 1.5, fontFamily: "'DM Sans', sans-serif" }}>
                    "{item.explicacionSimple || item.text}"
                  </p>

                  {/* Toggle para ver primer recuerdo (recuperación activa) */}
                  {item.recuerdoLibre && (
                    <div style={{ margin: '8px 0' }}>
                      <button
                        type="button"
                        onClick={() => setExpandedRecuerdos(prev => ({ ...prev, [keyId]: !prev[keyId] }))}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#D4A853',
                          cursor: 'pointer',
                          padding: 0,
                          fontSize: '0.62rem',
                          fontWeight: 700,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        {isRecuerdoOpen ? '← Ocultar mi primer recuerdo' : 'Ver mi primer recuerdo →'}
                      </button>

                      {isRecuerdoOpen && (
                        <div style={{
                          marginTop: '6px',
                          padding: '10px 12px',
                          borderRadius: 'var(--radius-sm)',
                          background: 'rgba(255,255,255,0.02)',
                          borderLeft: '2px solid #D4A853',
                          fontSize: '0.75rem',
                          color: 'var(--white-dim)',
                          fontStyle: 'italic',
                          lineHeight: 1.45
                        }}>
                          <span style={{ display: 'block', fontSize: '0.52rem', fontStyle: 'normal', fontWeight: 800, color: 'var(--gold-light)', textTransform: 'uppercase', marginBottom: '3px' }}>
                            🧠 Primer recuerdo (Recuperación Activa):
                          </span>
                          "{item.recuerdoLibre}"
                        </div>
                      )}
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px dashed var(--black-border)', paddingTop: '6px', marginTop: '6px' }}>
                    <span style={{ fontSize: '0.62rem', color: 'var(--white-dim)' }}>
                      {tDict.from_book} <strong style={{ color: 'var(--white-soft)' }}>{item.libro || item.title}</strong> {item.author ? `(${item.author})` : ''}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {item.fecha && (
                        <span style={{ fontSize: '0.55rem', color: 'var(--white-dim)', fontFamily: 'var(--font-mono)' }}>
                          {item.fecha}
                        </span>
                      )}
                      {typeof item.id === 'number' && (
                        <button
                          type="button"
                          onClick={() => handleRemoveFeynmanInsight(item.id)}
                          style={{ background: 'none', border: 'none', color: 'rgba(251,113,133,0.5)', cursor: 'pointer', padding: '2px', fontSize: '0.8rem' }}
                          title="Eliminar insight"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
      {activeSubTab === 'mandamientos' && (
        <MandamientosSoberanos lang={lang} />
      )}

    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// 13 MANDAMIENTOS SOBERANOS PARA NAVEGAR LA MODERNIDAD
// ═══════════════════════════════════════════════════════════════════════════════
function MandamientosSoberanos({ lang }) {
  const [open, setOpen] = useState(null);
  const isEn = lang.startsWith('en');

  const MANDAMIENTOS = isEn ? [
    { n: 'I', title: 'Thou shalt not worship algorithms', text: 'The algorithm is the modern idol. It decides what you see, what you desire, and what you fear. A sovereign programs their own Reticular Activation System (SARA) — not an external feed. Curate your inputs or someone else will program your reality.' },
    { n: 'II', title: 'Thou shalt protect thy attention as thy most sacred asset', text: 'Attention is the currency of the 21st century. Every notification, scroll, and distraction is an extraction of your life force. Guard it like a dragon guards gold. What you attend to, you become.' },
    { n: 'III', title: 'Thou shalt not covet thy neighbor\'s curated life', text: 'Comparison is the thief of sovereignty. What you see online is a highlight reel — a mask over real struggle. Run your own race. Your only competition is the version of you that went to sleep last night.' },
    { n: 'IV', title: 'Thou shalt honor thy body as a temple of discipline', text: 'Your body is the vehicle of your empire. Feed it real food, forge it with movement, recover it with sleep. A neglected body produces a weak mind. The sovereign trains not for vanity, but for war-readiness.' },
    { n: 'V', title: 'Thou shalt not bear false witness against thyself', text: 'Self-deception is the most dangerous lie. Stop telling yourself you\'ll start tomorrow. Stop pretending comfort is happiness. Radical honesty with yourself is the foundation of all transformation.' },
    { n: 'VI', title: 'Remember the silence and keep it holy', text: 'In a world of infinite noise, silence is revolutionary. Meditate, breathe, disconnect. The soul does not speak in notifications — it speaks in stillness. Schedule silence like you schedule meetings.' },
    { n: 'VII', title: 'Thou shalt not kill thy creative impulse', text: 'Every time you consume instead of creating, you murder a future version of yourself. Build, write, design, code, compose. Creation is the highest form of human expression and the fastest path to meaning.' },
    { n: 'VIII', title: 'Thou shalt not commit financial ignorance', text: 'Money is not evil — financial ignorance is. Learn the laws of capital: pay yourself first, understand compounding, distinguish assets from liabilities. The sovereign does not work for money; money works for the sovereign.' },
    { n: 'IX', title: 'Honor thy word as thy bond', text: 'Your word is your identity. When you say you\'ll do something, you create a contract with yourself. Every broken promise erodes your self-trust. Speak less. Promise less. Deliver more.' },
    { n: 'X', title: 'Thou shalt not let comfort become thy master', text: 'Comfort is a silent assassin. The hot shower, the snooze button, the easy path — each small surrender trains your brain for weakness. Seek voluntary discomfort daily: cold exposure, hard training, difficult conversations.' },
    { n: 'XI', title: 'Thou shalt build systems, not depend on motivation', text: 'Motivation is weather — it comes and goes. Systems are climate — they persist. Build habits, routines, and environments that make excellence automatic. The sovereign does not wait to feel inspired; the system executes regardless.' },
    { n: 'XII', title: 'Thou shalt choose thy circle as thou choosest thy armor', text: 'You are the average of the five people you spend the most time with. Audit your circle ruthlessly. Proximity to mediocrity is contagious. Surround yourself with people who challenge, inspire, and hold you accountable.' },
    { n: 'XIII', title: 'Thou shalt leave a legacy, not just a lifestyle', text: 'The modern trap is optimizing for comfort instead of contribution. A lifestyle dies with you. A legacy outlives you. Ask daily: "What am I building that matters beyond my own pleasure?" The sovereign builds for generations.' },
  ] : [
    { n: 'I', title: 'No adorarás algoritmos', text: 'El algoritmo es el ídolo de la modernidad. Decide qué ves, qué deseas y qué temes. Un soberano programa su propio Sistema de Activación Reticular (SARA) — no un feed externo. Cura tus inputs o alguien más programará tu realidad.' },
    { n: 'II', title: 'Protegerás tu atención como tu activo más sagrado', text: 'La atención es la moneda del siglo XXI. Cada notificación, scroll y distracción es una extracción de tu fuerza vital. Guárdala como un dragón cuida su oro. Aquello a lo que atiendes, te conviertes.' },
    { n: 'III', title: 'No codiciarás la vida curada de tu prójimo', text: 'La comparación es el ladrón de la soberanía. Lo que ves en línea es un highlight reel — una máscara sobre la lucha real. Corre tu propia carrera. Tu única competencia es la versión de ti que se fue a dormir anoche.' },
    { n: 'IV', title: 'Honrarás tu cuerpo como templo de disciplina', text: 'Tu cuerpo es el vehículo de tu imperio. Aliméntalo con comida real, fórjalo con movimiento, recupéralo con sueño. Un cuerpo descuidado produce una mente débil. El soberano entrena no por vanidad, sino por preparación para la guerra.' },
    { n: 'V', title: 'No levantarás falso testimonio contra ti mismo', text: 'El autoengaño es la mentira más peligrosa. Deja de decirte que empezarás mañana. Deja de pretender que la comodidad es felicidad. La honestidad radical contigo mismo es el cimiento de toda transformación.' },
    { n: 'VI', title: 'Santificarás el silencio', text: 'En un mundo de ruido infinito, el silencio es revolucionario. Medita, respira, desconéctate. El alma no habla en notificaciones — habla en la quietud. Agenda el silencio como agendas tus reuniones.' },
    { n: 'VII', title: 'No matarás tu impulso creativo', text: 'Cada vez que consumes en vez de crear, asesinas una versión futura de ti mismo. Construye, escribe, diseña, programa, compone. La creación es la forma más elevada de expresión humana y el camino más rápido hacia el significado.' },
    { n: 'VIII', title: 'No cometerás ignorancia financiera', text: 'El dinero no es malo — la ignorancia financiera sí. Aprende las leyes del capital: págate primero, entiende el interés compuesto, distingue activos de pasivos. El soberano no trabaja por dinero; el dinero trabaja para el soberano.' },
    { n: 'IX', title: 'Honrarás tu palabra como tu pacto', text: 'Tu palabra es tu identidad. Cuando dices que harás algo, creas un contrato contigo mismo. Cada promesa rota erosiona tu autoconfianza. Habla menos. Promete menos. Entrega más.' },
    { n: 'X', title: 'No dejarás que la comodidad sea tu amo', text: 'La comodidad es un asesino silencioso. La ducha caliente, el botón de snooze, el camino fácil — cada pequeña rendición entrena tu cerebro para la debilidad. Busca incomodidad voluntaria diaria: exposición al frío, entrenamiento duro, conversaciones difíciles.' },
    { n: 'XI', title: 'Construirás sistemas, no dependerás de la motivación', text: 'La motivación es clima — va y viene. Los sistemas son infraestructura — persisten. Construye hábitos, rutinas y ambientes que hagan la excelencia automática. El soberano no espera sentirse inspirado; el sistema ejecuta sin importar.' },
    { n: 'XII', title: 'Elegirás tu círculo como eliges tu armadura', text: 'Eres el promedio de las cinco personas con las que más tiempo pasas. Audita tu círculo sin piedad. La proximidad a la mediocridad es contagiosa. Rodéate de personas que te desafíen, inspiren y te hagan rendir cuentas.' },
    { n: 'XIII', title: 'Dejarás un legado, no solo un estilo de vida', text: 'La trampa moderna es optimizar la comodidad en vez de la contribución. Un estilo de vida muere contigo. Un legado te sobrevive. Pregunta diario: "¿Qué estoy construyendo que importa más allá de mi propio placer?" El soberano construye para generaciones.' },
  ];

  return (
    <div className="animate-fadeIn" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>

      {/* Header */}
      <div style={{
        background: 'rgba(212,168,83,0.04)',
        border: '1px solid rgba(212,168,83,0.15)',
        borderRadius: '14px',
        padding: '16px',
        textAlign: 'center'
      }}>
        <p style={{ fontSize: '1.2rem', margin: '0 0 6px' }}>⚜️</p>
        <h4 style={{ margin: '0 0 6px', color: 'var(--gold-light)', fontSize: '0.85rem', fontWeight: 800, letterSpacing: '0.05em' }}>
          {isEn ? '13 SOVEREIGN COMMANDMENTS' : '13 MANDAMIENTOS SOBERANOS'}
        </h4>
        <p style={{ fontSize: '0.6rem', color: 'var(--white-dim)', lineHeight: 1.5, margin: 0, fontStyle: 'italic' }}>
          {isEn ? 'Principles for navigating the modern age with sovereignty' : 'Principios para navegar la era moderna con soberanía'}
        </p>
      </div>

      {/* Commandments */}
      {MANDAMIENTOS.map((m, i) => (
        <div key={i} style={{
          background: 'var(--black-card)',
          border: `1px solid ${open === i ? 'rgba(212,168,83,0.35)' : 'var(--black-border)'}`,
          borderRadius: '12px',
          overflow: 'hidden',
          transition: 'border-color 0.2s'
        }}>
          <button
            onClick={() => setOpen(open === i ? null : i)}
            style={{
              width: '100%', padding: '12px 14px', background: 'none', border: 'none',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, minWidth: 0 }}>
              <span style={{
                fontSize: '0.6rem', fontWeight: 900, color: 'var(--gold-mid)',
                background: 'rgba(212,168,83,0.1)', borderRadius: '6px',
                padding: '3px 7px', flexShrink: 0, letterSpacing: '0.05em'
              }}>
                {m.n}
              </span>
              <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--white-soft)', margin: 0, textAlign: 'left', lineHeight: 1.3 }}>
                {m.title}
              </p>
            </div>
            {open === i ? <ChevronUp size={14} color="var(--gold-mid)" /> : <ChevronDown size={14} color="var(--gold-mid)" />}
          </button>

          {open === i && (
            <div className="animate-fadeIn" style={{
              padding: '0 14px 14px',
              borderTop: '1px solid var(--black-border)'
            }}>
              <p style={{
                fontSize: '0.65rem', color: 'var(--white-soft)', lineHeight: 1.6, margin: '10px 0 0',
                paddingLeft: '10px', borderLeft: '2px solid rgba(212,168,83,0.3)'
              }}>
                {m.text}
              </p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
