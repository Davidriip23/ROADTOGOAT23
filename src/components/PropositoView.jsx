import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useRTGStore } from '../store/useRTGStore.js';
import { Sparkles, Edit2, Compass, Heart, Award, HelpCircle, Save, ChevronDown, ChevronUp, AlertCircle, BookOpen, Target } from 'lucide-react';
import { t } from '../data/translations.js';
import SpecGoalsModule from './SpecGoalsModule.jsx';

export default function PropositoView({ hideHeader = false } = {}) {
  const lang = useRTGStore(state => state.lang);
  const theme = useRTGStore(state => state.theme);
  const isLight = theme === 'light';
  const ikigaiMap = useRTGStore(state => state.ikigaiMap);
  const setIkigaiMap = useRTGStore(state => state.setIkigaiMap);
  const monthlyCompass = useRTGStore(state => state.monthlyCompass);
  const saveMonthlyCompass = useRTGStore(state => state.saveMonthlyCompass);

  const [activeTab, setActiveTab] = useState(() => {
    if (typeof window !== 'undefined' && window.sessionStorage.getItem('rtg_open_spec_tab') === '1') {
      window.sessionStorage.removeItem('rtg_open_spec_tab');
      return 'spec';
    }
    return 'ikigai';
  }); // 'ikigai' | 'spec' | 'compass'
  const [editingField, setEditingField] = useState(null); // 'amo' | 'bueno' | 'necesita' | 'pagan' | 'proposito'
  const [tempText, setTempText] = useState('');
  const [showInfo, setShowInfo] = useState(false);

  // Compass States
  const [compassMonth, setCompassMonth] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });
  const [compassAnswers, setCompassAnswers] = useState(['', '', '', '', '']);
  const [expandedCompassId, setExpandedCompassId] = useState(null);

  const isEs = lang.startsWith('es');
  const txt = t(lang, 'proposito');
  const COMPASS_QUESTIONS = txt.questions || [];

  const handleOpenEdit = (field) => {
    setEditingField(field);
    setTempText(ikigaiMap[field] || '');
  };

  const handleSaveIkigai = () => {
    if (!editingField) return;
    const nextMap = { ...ikigaiMap, [editingField]: tempText.trim() };
    setIkigaiMap(nextMap);
    setEditingField(null);
    alert(txt.ikigai_success || 'Ikigai Map updated successfully.');
  };

  const handleSaveCompass = (e) => {
    e.preventDefault();
    if (compassAnswers.some(a => !a.trim())) {
      alert(txt.compass_incomplete || 'Please answer all 5 questions before saving.');
      return;
    }
    saveMonthlyCompass(compassMonth, compassAnswers);
    setCompassAnswers(['', '', '', '', '']);
    alert(txt.compass_success || 'Monthly alignment saved successfully.');
  };

  const getMonthName = (monthStr) => {
    if (!monthStr) return '';
    const [year, month] = monthStr.split('-');
    const date = new Date(year, month - 1, 1);
    const locale = isEs ? 'es-ES' : 'en-US';
    return date.toLocaleString(locale, { month: 'long', year: 'numeric' }).toUpperCase();
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', paddingBottom: '30px' }} className="animate-fadeUp">
      
      {/* HEADER — mismo patrón que Círculo */}
      {!hideHeader && (
        <div style={{ textAlign: 'center', marginBottom: '22px' }}>
          <h3 
            className="display-lg" 
            onClick={() => setShowInfo(true)}
            style={{ color: 'var(--gold-light)', marginBottom: '4px', cursor: 'pointer' }}
            title={isEs ? 'Clic para info' : 'Click for info'}
          >
            {txt.title}
          </h3>
          <p style={{ fontSize: '0.68rem', color: 'var(--white-dim)', letterSpacing: '0.15em' }}>
            {txt.subtitle}
          </p>
        </div>
      )}


      {showInfo && createPortal(
        <div 
          onClick={(e) => e.target === e.currentTarget && setShowInfo(false)}
          style={{
            position: 'fixed', inset: 0, zIndex: 9999999,
            background: isLight ? 'rgba(245,239,235,0.92)' : 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '20px', animation: 'fadeIn 0.25s', boxSizing: 'border-box'
          }}
        >
          <div style={{
            background: isLight ? 'linear-gradient(135deg, #FFFFFF, #FAF6F0)' : 'var(--black-card)', border: '1px solid var(--gold-mid)',
            borderRadius: 'var(--radius-lg)', padding: '24px', maxWidth: '360px', width: '100%',
            maxHeight: '85vh', overflowY: 'auto', boxSizing: 'border-box',
            textAlign: 'center', boxShadow: '0 10px 40px rgba(212,168,83,0.2)',
            display: 'flex', flexDirection: 'column', gap: '12px'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '4px' }}>⚜️</div>
            <h4 style={{ margin: 0, color: 'var(--gold-light)', fontSize: '1.1rem', fontWeight: 800 }}>
              {isEs ? 'Propósito Soberano' : 'Sovereign Purpose'}
            </h4>
            <p style={{ fontSize: '0.72rem', color: 'var(--white-dim)', fontStyle: 'italic', margin: 0 }}>
              {isEs 
                ? 'Dimensión del alma — Tu dirección norte.' 
                : 'Soul dimension — Your north direction.'}
            </p>
            <div style={{ textAlign: 'left', fontSize: '0.75rem', color: 'var(--white-soft)', lineHeight: 1.5, margin: '8px 0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <p style={{ margin: 0 }}>⚡ <strong>{isEs ? 'Mapa de Ikigai:' : 'Ikigai Map:'}</strong> {isEs ? 'Define tus 4 fuerzas fundamentales: lo que amas, en lo que eres bueno, lo que el mundo necesita y por lo que te pagan.' : 'Define your 4 core forces: what you love, what you are good at, what the world needs, and what you are paid for.'}</p>
              <p style={{ margin: 0 }}>⚡ <strong>{isEs ? 'Brújula de Claridad:' : 'Clarity Compass:'}</strong> {isEs ? 'Alineación obligatoria mensual. Responde 5 preguntas de honestidad brutal para purgar la inercia.' : 'Mandatory monthly alignment. Answer 5 questions with brutal honesty to purge inertia.'}</p>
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
              {isEs ? 'ENTENDIDO' : 'UNDERSTOOD'}
            </button>
          </div>
        </div>,
        document.body
      )}

      {/* SUB-TABS INTERNAS (IKIGAI / METAS SPEC / BRÚJULA) */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '20px', background: isLight ? 'rgba(0,0,0,0.04)' : 'rgba(255,255,255,0.01)', border: isLight ? '1px solid rgba(212,168,83,0.25)' : '1px solid var(--black-border)', padding: '4px', borderRadius: 'var(--radius-md)' }}>
        <button 
          onClick={() => setActiveTab('ikigai')}
          style={{
            flex: 1,
            padding: '10px 6px',
            borderRadius: '8px',
            border: 'none',
            background: activeTab === 'ikigai' ? 'var(--gold-gradient)' : 'transparent',
            color: activeTab === 'ikigai' ? '#000' : 'var(--white-dim)',
            fontWeight: 700,
            fontSize: '0.68rem',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
        >
          {txt.tab_ikigai}
        </button>
        <button 
          onClick={() => setActiveTab('spec')}
          style={{
            flex: 1,
            padding: '10px 6px',
            borderRadius: '8px',
            border: 'none',
            background: activeTab === 'spec' ? 'var(--gold-gradient)' : 'transparent',
            color: activeTab === 'spec' ? '#000' : 'var(--white-dim)',
            fontWeight: 800,
            fontSize: '0.68rem',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
        >
          🎯 {isEs ? 'Metas SPEC' : 'SPEC Goals'}
        </button>
        <button 
          onClick={() => setActiveTab('compass')}
          style={{
            flex: 1,
            padding: '10px 6px',
            borderRadius: '8px',
            border: 'none',
            background: activeTab === 'compass' ? 'var(--gold-gradient)' : 'transparent',
            color: activeTab === 'compass' ? '#000' : 'var(--white-dim)',
            fontWeight: 700,
            fontSize: '0.68rem',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
        >
          {txt.tab_compass}
        </button>
      </div>

      {/* ─── PESTAÑA: METAS SPEC ─── */}
      {activeTab === 'spec' && <SpecGoalsModule />}

      {/* ─── PESTAÑA: IKIGAI MAP ─── */}
      {activeTab === 'ikigai' && (
        <div className="animate-fadeIn">
          <p style={{ fontSize: '0.75rem', color: 'var(--white-soft)', textAlign: 'center', lineHeight: 1.5, marginBottom: '24px' }}>
            {txt.ikigai_desc}
          </p>

          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            marginBottom: '28px', 
            background: isLight ? 'linear-gradient(135deg, #FFFFFF 0%, #FAF6F0 100%)' : '#040406', 
            border: isLight ? '1px solid rgba(212,168,83,0.35)' : '1px solid var(--black-border)', 
            borderRadius: 'var(--radius-lg)', 
            padding: '20px 10px',
            boxShadow: isLight ? '0 10px 35px rgba(0,0,0,0.06)' : 'inset 0 0 20px rgba(0,0,0,0.8)'
          }}>
            <svg viewBox="0 0 400 440" width="100%" style={{ maxWidth: '320px', overflow: 'visible' }}>
              <defs>
                <radialGradient id="goldGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="var(--gold-mid)" stopOpacity="0.15" />
                  <stop offset="100%" stopColor="var(--gold-deep)" stopOpacity="0" />
                </radialGradient>
              </defs>

              <circle cx="200" cy="220" r="120" fill="url(#goldGlow)" />

              <circle cx="200" cy="150" r="85" fill={isLight ? "rgba(212,168,83,0.1)" : "rgba(212,168,83,0.03)"} stroke="rgba(212,168,83,0.3)" strokeWidth="1.5" />
              <circle cx="145" cy="235" r="85" fill={isLight ? "rgba(167,139,250,0.1)" : "rgba(167,139,250,0.02)"} stroke="rgba(167,139,250,0.3)" strokeWidth="1.5" />
              <circle cx="255" cy="235" r="85" fill={isLight ? "rgba(251,113,133,0.1)" : "rgba(251,113,133,0.02)"} stroke="rgba(251,113,133,0.3)" strokeWidth="1.5" />
              <circle cx="200" cy="300" r="85" fill={isLight ? "rgba(52,211,153,0.1)" : "rgba(52,211,153,0.02)"} stroke="rgba(52,211,153,0.3)" strokeWidth="1.5" />

              <g cursor="pointer" onClick={() => handleOpenEdit('amo')}>
                <text x="200" y="90" textAnchor="middle" fill="var(--gold-mid)" fontSize="10" fontWeight="900" letterSpacing="0.05em">❤️ {txt.field_amo.toUpperCase()}</text>
                <text x="200" y="106" textAnchor="middle" fill="var(--white-dim)" fontSize="7" fontStyle="italic">{ikigaiMap.amo ? ikigaiMap.amo.substring(0, 25) + '...' : (isEs ? 'Haz clic para definir' : 'Click to define')}</text>
              </g>

              <g cursor="pointer" onClick={() => handleOpenEdit('bueno')}>
                <text x="95" y="230" textAnchor="middle" fill="#A78BFA" fontSize="10" fontWeight="900" letterSpacing="0.05em">🧠 {txt.field_bueno.toUpperCase()}</text>
                <text x="95" y="244" textAnchor="middle" fill="var(--white-dim)" fontSize="7" fontStyle="italic">{ikigaiMap.bueno ? ikigaiMap.bueno.substring(0, 20) + '...' : (isEs ? 'Definir' : 'Define')}</text>
              </g>

              <g cursor="pointer" onClick={() => handleOpenEdit('necesita')}>
                <text x="305" y="230" textAnchor="middle" fill="#FB7185" fontSize="10" fontWeight="900" letterSpacing="0.05em">🌍 {txt.field_necesita.toUpperCase()}</text>
                <text x="305" y="244" textAnchor="middle" fill="var(--white-dim)" fontSize="7" fontStyle="italic">{ikigaiMap.necesita ? ikigaiMap.necesita.substring(0, 20) + '...' : (isEs ? 'Definir' : 'Define')}</text>
              </g>

              <g cursor="pointer" onClick={() => handleOpenEdit('pagan')}>
                <text x="200" y="360" textAnchor="middle" fill="#34D399" fontSize="10" fontWeight="900" letterSpacing="0.05em">💰 {txt.field_pagan.toUpperCase()}</text>
                <text x="200" y="374" textAnchor="middle" fill="var(--white-dim)" fontSize="7" fontStyle="italic">{ikigaiMap.pagan ? ikigaiMap.pagan.substring(0, 25) + '...' : (isEs ? 'Definir' : 'Define')}</text>
              </g>

              {/* Intersections labels */}
              <text x="135" y="170" textAnchor="middle" fill="var(--white-dim)" fontSize="7.5" fontWeight="700">Pasión</text>
              <text x="265" y="170" textAnchor="middle" fill="var(--white-dim)" fontSize="7.5" fontWeight="700">Misión</text>
              <text x="132" y="300" textAnchor="middle" fill="var(--white-dim)" fontSize="7.5" fontWeight="700">Profesión</text>
              <text x="268" y="300" textAnchor="middle" fill="var(--white-dim)" fontSize="7.5" fontWeight="700">Vocación</text>

              {/* Center intersection: IKIGAI */}
              <g cursor="pointer" onClick={() => handleOpenEdit('proposito')}>
                {/* Center Core Circle */}
                <circle cx="200" cy="223" r="30" fill="var(--black-void)" stroke="var(--gold-mid)" strokeWidth="2" style={{ filter: 'drop-shadow(0 0 10px rgba(212,168,83,0.3))' }} />
                <text x="200" y="222" textAnchor="middle" fill="var(--gold-light)" fontSize="8.5" fontWeight="900" letterSpacing="0.1em">⚜️ IKIGAI</text>
                <text x="200" y="231" textAnchor="middle" fill="var(--gold-mid)" fontSize="5.5" fontWeight="700">{isEs ? 'PROPÓSITO' : 'PURPOSE'}</text>
              </g>
            </svg>
          </div>

          {/* EDITING FORM INLINE */}
          {editingField && (
            <div className="card animate-scaleIn" style={{ padding: '16px', marginBottom: '20px', border: '1px solid var(--gold-mid)' }}>
              <h4 style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--gold-light)', textTransform: 'uppercase', marginBottom: '10px' }}>
                ✏️ {isEs ? 'Modificar Fuerza:' : 'Edit Force:'} {txt[`field_${editingField}`]}
              </h4>
              <textarea
                value={tempText}
                onChange={e => setTempText(e.target.value)}
                placeholder={txt.placeholder_ikigai}
                className="input-luxury"
                rows={3}
                style={{ padding: '10px', resize: 'none', marginBottom: '12px' }}
                required
              />
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={handleSaveIkigai} className="btn-gold" style={{ flex: 1, padding: '10px', fontSize: '0.72rem' }}>
                  {txt.save}
                </button>
                <button onClick={() => setEditingField(null)} className="btn-ghost" style={{ padding: '10px 16px', fontSize: '0.72rem' }}>
                  {txt.cancel}
                </button>
              </div>
            </div>
          )}

          {/* ACCORDION/LIST OF ALL FIELDS FOR MANUAL CONTROL */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[
              { id: 'proposito', icon: '⚜️', label: txt.field_proposito, val: ikigaiMap.proposito, col: 'var(--gold-light)' },
              { id: 'amo', icon: '❤️', label: txt.field_amo, val: ikigaiMap.amo, col: 'var(--gold-mid)' },
              { id: 'bueno', icon: '🧠', label: txt.field_bueno, val: ikigaiMap.bueno, col: '#A78BFA' },
              { id: 'necesita', icon: '🌍', label: txt.field_necesita, val: ikigaiMap.necesita, col: '#FB7185' },
              { id: 'pagan', icon: '💰', label: txt.field_pagan, val: ikigaiMap.pagan, col: '#34D399' },
            ].map(field => (
              <div key={field.id} className="card" style={{ padding: '14px', borderLeft: `4px solid ${field.col}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <span style={{ fontSize: '0.68rem', fontWeight: 800, color: field.col, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                    {field.icon} {field.label}
                  </span>
                  <button 
                    onClick={() => handleOpenEdit(field.id)}
                    style={{ background: 'none', border: 'none', color: 'var(--white-dim)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.65rem' }}
                  >
                    <Edit2 size={12} /> {isEs ? 'Modificar' : 'Edit'}
                  </button>
                </div>
                <p style={{ 
                  fontSize: field.id === 'proposito' && field.val ? '0.95rem' : '0.82rem', 
                  fontFamily: 'var(--font-ui)',
                  fontWeight: field.id === 'proposito' && field.val ? 800 : (field.val ? 400 : 400),
                  color: field.id === 'proposito' && field.val ? 'transparent' : (field.val ? 'var(--white-soft)' : 'var(--white-dim)'),
                  background: field.id === 'proposito' && field.val ? 'linear-gradient(185deg, #FFE8A3 0%, #D4A853 45%, #9A7426 80%, #F5E5C0 100%)' : 'none',
                  WebkitBackgroundClip: field.id === 'proposito' && field.val ? 'text' : 'unset',
                  filter: field.id === 'proposito' && field.val ? 'drop-shadow(0 2px 4px rgba(0,0,0,0.45))' : 'none',
                  fontStyle: field.val ? 'normal' : 'italic', 
                  margin: 0, 
                  lineHeight: 1.5 
                }}>
                  {field.val || (isEs ? 'No establecido aún. Define esta fuerza.' : 'Not set yet. Define this force.')}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ─── PESTAÑA: CLARITY COMPASS ─── */}
      {activeTab === 'compass' && (
        <div className="animate-fadeIn">
          {/* TÉCNICA DE LAS 2 LISTAS (ENFOQUE RADICAL) */}
          <DosListasClarity />

          {/* Formulario mensual */}
          {(() => {
            const hasCompassThisMonth = monthlyCompass.find(c => c.monthId === compassMonth);
            const savedAnswers = hasCompassThisMonth ? hasCompassThisMonth.answers : compassAnswers;

            return (
              <div className="card" style={{ padding: '18px', marginBottom: '24px', border: '1px solid rgba(212,168,83,0.15)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                  <Compass size={18} color="var(--gold-mid)" />
                  <h4 style={{ margin: 0, fontSize: '0.85rem', color: 'var(--gold-light)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                    {isEs ? 'NUEVA ALINEACIÓN MENSUAL' : 'NEW MONTHLY ALIGNMENT'}
                  </h4>
                </div>

                <p style={{ fontSize: '0.72rem', color: 'var(--white-dim)', lineHeight: 1.45, marginBottom: '16px' }}>
                  {txt.compass_desc}
                </p>

                <form onSubmit={handleSaveCompass}>
                  {/* Select de mes */}
                  <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <label style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--white-dim)', textTransform: 'uppercase' }}>
                      {isEs ? 'Mes de evaluación:' : 'Evaluation Month:'}
                    </label>
                    <input 
                      type="month" 
                      value={compassMonth} 
                      onChange={e => setCompassMonth(e.target.value)}
                      className="input-luxury"
                      style={{ width: 'auto', padding: '6px 12px', background: 'var(--black-void)' }}
                      required
                    />
                  </div>

                  {/* Preguntas */}
                  {COMPASS_QUESTIONS.map((q, idx) => (
                    <div key={idx} style={{ marginBottom: '14px' }}>
                      <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: 'var(--white-soft)', marginBottom: '6px', lineHeight: 1.35 }}>
                        {idx + 1}. {q}
                      </label>
                      <textarea
                        value={savedAnswers[idx] || ''}
                        disabled={!!hasCompassThisMonth}
                        onChange={e => {
                          if (!hasCompassThisMonth) {
                            const next = [...compassAnswers];
                            next[idx] = e.target.value;
                            setCompassAnswers(next);
                          }
                        }}
                        placeholder={isEs ? 'Escribe tu respuesta reflexiva...' : 'Write your reflective response...'}
                        className="input-luxury"
                        rows={2}
                        style={{ 
                          padding: '8px 10px', 
                          resize: 'none',
                          opacity: hasCompassThisMonth ? 0.7 : 1
                        }}
                        required
                      />
                    </div>
                  ))}

                  {hasCompassThisMonth ? (
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px', padding: '14px', fontSize: '0.75rem', color: 'var(--gold-mid)', fontWeight: 700, textAlign: 'center', border: '1px solid rgba(212,168,83,0.2)', borderRadius: 'var(--radius-md)', background: 'rgba(212,168,83,0.02)', marginTop: '8px' }}>
                      🔒 {lang.startsWith('en') ? 'MONTHLY ALIGNMENT SEALED FOR THIS MONTH' : 'ALINEACIÓN MENSUAL SELLADA PARA ESTE MES'}
                    </div>
                  ) : (
                    <button 
                      type="submit" 
                      className="btn-gold" 
                      style={{ width: '100%', padding: '14px', fontSize: '0.8rem', fontWeight: 800, marginTop: '8px', cursor: 'pointer' }}
                    >
                      🛡️ {isEs ? 'SELLAR ALINEACIÓN MENSUAL' : 'SEAL MONTHLY ALIGNMENT'}
                    </button>
                  )}
                </form>
              </div>
            );
          })()}

          {/* Historial de alineaciones */}
          <div style={{ background: 'var(--black-card)', border: '1px solid var(--black-border)', borderRadius: 'var(--radius-lg)', padding: '18px' }}>
            <p style={{ fontSize: '0.58rem', fontWeight: 900, color: 'var(--gold-mid)', letterSpacing: '0.1em', marginBottom: '14px', textAlign: 'center', textTransform: 'uppercase' }}>
              📜 {isEs ? 'HISTORIAL DE ALINEACIONES' : 'ALIGNMENT HISTORY'}
            </p>

            {monthlyCompass.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '20px', color: 'var(--white-dim)' }}>
                <span style={{ fontSize: '1.5rem', opacity: 0.2 }}>🧭</span>
                <p style={{ fontSize: '0.72rem', margin: '6px 0 0' }}>
                  {isEs ? 'Aún no has realizado ninguna brújula de claridad mensual.' : 'You haven\'t completed any monthly clarity compass yet.'}
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {monthlyCompass.map(c => {
                  const isExp = expandedCompassId === c.id;
                  return (
                    <div key={c.id} style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--black-border)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                      <button 
                        type="button"
                        onClick={() => setExpandedCompassId(isExp ? null : c.id)}
                        style={{ width: '100%', padding: '12px 14px', background: 'none', border: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
                      >
                        <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--gold-mid)', letterSpacing: '0.05em' }}>
                          🧭 {getMonthName(c.monthId)}
                        </span>
                        <span style={{ color: 'var(--white-dim)', fontSize: '0.8rem' }}>{isExp ? '▲' : '▼'}</span>
                      </button>
                      
                      {isExp && (
                        <div className="animate-fadeIn" style={{ padding: '0 14px 14px', fontSize: '0.78rem', color: 'var(--white-dim)', lineHeight: 1.5, borderTop: '1px solid var(--black-border)', paddingTop: '10px' }}>
                          <p style={{ fontSize: '0.55rem', color: 'var(--white-dim)', fontStyle: 'italic', marginBottom: '10px' }}>
                            {isEs ? 'Evaluado el' : 'Evaluated on'} {new Date(c.date).toLocaleDateString(isEs ? 'es-CO' : 'en-US')}
                          </p>
                          {COMPASS_QUESTIONS.map((q, idx) => (
                            <div key={idx} style={{ marginBottom: '12px', background: 'rgba(255,255,255,0.015)', padding: '10px', borderRadius: '8px', borderLeft: '2px solid var(--gold-mid)' }}>
                              <p style={{ fontWeight: 700, color: 'var(--white-soft)', fontSize: '0.72rem', margin: '0 0 4px 0' }}>{idx + 1}. {q}</p>
                              <p style={{ fontStyle: 'italic', fontSize: '0.75rem', color: 'var(--white-dim)', margin: 0, paddingLeft: '6px' }}>
                                "{c.answers[idx]}"
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// DOS LISTAS (5 METAS REALES + LISTA DE DISTRACCIONES) — CLARITY COMPASS
// ═══════════════════════════════════════════════════════════════════════════════
function DosListasClarity() {
  const [metas, setMetas] = useState(() => {
    try {
      const saved = localStorage.getItem('rtg_metas_principales');
      const parsed = saved ? JSON.parse(saved) : [];
      const arr = Array.isArray(parsed) ? parsed.slice(0, 5) : [];
      while (arr.length < 5) arr.push('');
      return arr;
    } catch {
      return ['', '', '', '', ''];
    }
  });

  const [distracciones, setDistracciones] = useState(() => {
    try {
      const saved = localStorage.getItem('rtg_lista_distracciones');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [nuevaDistraccion, setNuevaDistraccion] = useState('');

  const handleMetaChange = (index, value) => {
    const next = [...metas];
    next[index] = value;
    setMetas(next);
    localStorage.setItem('rtg_metas_principales', JSON.stringify(next.filter(m => m.trim())));
  };

  const handleAddDistraccion = (e) => {
    e?.preventDefault();
    if (!nuevaDistraccion.trim()) return;
    const next = [...distracciones, nuevaDistraccion.trim()];
    setDistracciones(next);
    localStorage.setItem('rtg_lista_distracciones', JSON.stringify(next));
    setNuevaDistraccion('');
  };

  const handleRemoveDistraccion = (index) => {
    const next = distracciones.filter((_, i) => i !== index);
    setDistracciones(next);
    localStorage.setItem('rtg_lista_distracciones', JSON.stringify(next));
  };

  return (
    <div style={{
      background: '#0E0E12',
      border: '1px solid #1A1A22',
      borderRadius: 'var(--radius-lg)',
      padding: '20px',
      marginBottom: '24px',
      boxShadow: '0 8px 30px rgba(0,0,0,0.45)'
    }}>
      {/* Frase de contexto */}
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <p style={{
          fontFamily: "'Cinzel', serif",
          fontWeight: 900,
          fontSize: '1rem',
          color: '#F5E6C8',
          letterSpacing: '0.04em',
          margin: '0 0 6px 0',
          textTransform: 'uppercase'
        }}>
          "La claridad viene de saber eliminar."
        </p>
        <span style={{ fontSize: '0.6rem', color: '#7a7670', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          Enfoque Radical • 5 Metas Reales vs Lo que no se persigue
        </span>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '20px',
        alignItems: 'start'
      }}>
        {/* LISTA A: Mis 5 metas reales (PROTAGONISTA - GOLD) */}
        <div style={{
          background: 'rgba(212,168,83,0.04)',
          border: '1px solid rgba(212,168,83,0.3)',
          borderRadius: 'var(--radius-md)',
          padding: '16px',
          boxShadow: '0 4px 20px rgba(212,168,83,0.08)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
            <span style={{ fontSize: '1.1rem', color: '#D4A853' }}>🎯</span>
            <div>
              <h5 style={{
                fontFamily: "'Cinzel', serif",
                fontWeight: 900,
                fontSize: '0.85rem',
                color: '#D4A853',
                margin: 0,
                letterSpacing: '0.05em'
              }}>
                Lista A — Mis 5 metas reales
              </h5>
              <span style={{ fontSize: '0.55rem', color: '#F5E6C8', opacity: 0.8 }}>
                Prioridades absolutas (máximo 5)
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {[0, 1, 2, 3, 4].map(idx => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{
                  fontSize: '0.65rem',
                  fontWeight: 900,
                  color: '#D4A853',
                  fontFamily: "'Cinzel', serif",
                  minWidth: '16px'
                }}>
                  {idx + 1}.
                </span>
                <input
                  type="text"
                  value={metas[idx] || ''}
                  onChange={e => handleMetaChange(idx, e.target.value)}
                  placeholder={`Meta prioritaria ${idx + 1}...`}
                  className="input-luxury"
                  style={{
                    flex: 1,
                    fontSize: '0.75rem',
                    padding: '8px 12px',
                    borderColor: metas[idx]?.trim() ? 'rgba(212,168,83,0.45)' : '#1A1A22',
                    color: '#F5E6C8',
                    background: '#050507'
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* LISTA B: Lo que me tienta pero no es esto (SECUNDARIA - DIM) */}
        <div style={{
          background: 'rgba(122,118,112,0.04)',
          border: '1px solid rgba(122,118,112,0.25)',
          borderRadius: 'var(--radius-md)',
          padding: '16px',
          opacity: 0.85
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
            <span style={{ fontSize: '1.1rem', color: '#7a7670' }}>🚫</span>
            <div>
              <h5 style={{
                fontFamily: "'Cinzel', serif",
                fontWeight: 900,
                fontSize: '0.85rem',
                color: '#7a7670',
                margin: 0,
                letterSpacing: '0.05em'
              }}>
                Lista B — Lo que me tienta pero no es esto
              </h5>
              <span style={{ fontSize: '0.55rem', color: '#7a7670' }}>
                Tentaciones y distracciones a evitar a toda costa
              </span>
            </div>
          </div>

          {/* Form para añadir */}
          <form onSubmit={handleAddDistraccion} style={{ display: 'flex', gap: '6px', marginBottom: '12px' }}>
            <input
              type="text"
              value={nuevaDistraccion}
              onChange={e => setNuevaDistraccion(e.target.value)}
              placeholder="Nueva distracción o tentación..."
              className="input-luxury"
              style={{
                flex: 1,
                fontSize: '0.72rem',
                padding: '7px 10px',
                borderColor: '#1A1A22',
                color: '#7a7670',
                background: '#050507'
              }}
            />
            <button
              type="submit"
              style={{
                background: 'rgba(122,118,112,0.15)',
                border: '1px solid rgba(122,118,112,0.4)',
                borderRadius: 'var(--radius-sm)',
                color: '#7a7670',
                fontSize: '0.65rem',
                fontWeight: 800,
                padding: '0 12px',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.2s'
              }}
            >
              + Añadir
            </button>
          </form>

          {/* Lista de distracciones */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '180px', overflowY: 'auto' }}>
            {distracciones.length === 0 ? (
              <p style={{ fontSize: '0.65rem', color: '#7a7670', fontStyle: 'italic', margin: '8px 0', textAlign: 'center' }}>
                Sin distracciones registradas.
              </p>
            ) : (
              distracciones.map((dist, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                    padding: '6px 10px',
                    background: 'rgba(0,0,0,0.3)',
                    border: '1px solid rgba(122,118,112,0.15)',
                    borderRadius: 'var(--radius-xs)'
                  }}
                >
                  <span style={{ fontSize: '0.72rem', color: '#7a7670', wordBreak: 'break-word', textDecoration: 'line-through' }}>
                    {dist}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveDistraccion(idx)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'rgba(251,113,133,0.6)',
                      cursor: 'pointer',
                      padding: '2px',
                      fontSize: '1rem',
                      lineHeight: 1
                    }}
                    title="Eliminar"
                  >
                    ×
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
