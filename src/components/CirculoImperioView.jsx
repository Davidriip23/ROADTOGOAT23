import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useRTGStore } from '../store/useRTGStore.js';
import { UserCheck, Users, Shield, Award, Edit2, CheckCircle2, Circle, AlertCircle } from 'lucide-react';
import { t } from '../data/translations.js';

// Función para obtener el identificador de la semana actual
function getWeekId(date = new Date()) {
  const tempDate = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  // Set to nearest Thursday: current date + 4 - current day number
  // UTC day number: 0 - 6, Sunday is 0, we want Monday to be 1, Sunday to be 7
  const day = tempDate.getUTCDay() || 7;
  tempDate.setUTCDate(tempDate.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(tempDate.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((tempDate - yearStart) / 86400000) + 1) / 7);
  return `${tempDate.getUTCFullYear()}-W${weekNo}`;
}

// Obtener los nombres amigables de semanas previas
function getPastWeekIds(count = 3) {
  const list = [];
  const today = new Date();
  for (let i = 0; i < count; i++) {
    const d = new Date();
    d.setDate(today.getDate() - (i * 7));
    list.push(getWeekId(d));
  }
  return list;
}

export default function CirculoImperioView({ hideHeader = false } = {}) {
  const circleEmpire = useRTGStore(state => state.circleEmpire) || [];
  const setCircleEmpire = useRTGStore(state => state.setCircleEmpire);
  const lang = useRTGStore(state => state.lang);

  const [editingId, setEditingId] = useState(null);
  const [tempName, setTempName] = useState('');
  const [editingCategory, setEditingCategory] = useState('');
  const [showInfo, setShowInfo] = useState(false);

  const tDict = t(lang, 'circulo');
  const currentWeek = getWeekId();
  const pastWeeks = getPastWeekIds(4); // Actual + 3 previas

  const CATEGORIES = [
    { key: 'mentor', label: tDict.categories?.mentor?.label || 'Mentor', desc: tDict.categories?.mentor?.desc || '', icon: '🧠' },
    { key: 'par', label: tDict.categories?.par?.label || 'Par', desc: tDict.categories?.par?.desc || '', icon: '⚔️' },
    { key: 'protegido', label: tDict.categories?.protegido?.label || 'Protegido', desc: tDict.categories?.protegido?.desc || '', icon: '🛡️' },
    { key: 'pareja', label: tDict.categories?.pareja?.label || 'Pareja', desc: tDict.categories?.pareja?.desc || '', icon: '❤️' },
    { key: 'familia', label: tDict.categories?.familia?.label || 'Familia', desc: tDict.categories?.familia?.desc || '', icon: '🏡' }
  ];

  // Normalizar círculo de relaciones para asegurar que las 5 categorías existan
  const normalizedCircle = CATEGORIES.map(cat => {
    const existing = circleEmpire.find(item => item.category === cat.key);
    return existing || {
      id: `rel_${cat.key}`,
      name: '',
      category: cat.key,
      weekCheckins: {}
    };
  });

  const handleOpenEdit = (item) => {
    setEditingId(item.id);
    setTempName(item.name || '');
    setEditingCategory(item.category);
  };

  const handleSaveRelation = () => {
    if (!tempName.trim()) {
      alert(tDict.name_required || 'Please enter a valid name.');
      return;
    }

    const updated = [...circleEmpire];
    const idx = updated.findIndex(item => item.category === editingCategory);

    if (idx >= 0) {
      updated[idx] = { ...updated[idx], name: tempName.trim() };
    } else {
      updated.push({
        id: `rel_${editingCategory}_${Date.now()}`,
        name: tempName.trim(),
        category: editingCategory,
        weekCheckins: {}
      });
    }

    setCircleEmpire(updated);
    setEditingId(null);
    setTempName('');
  };

  const handleToggleCheckin = (category, weekId) => {
    const updated = [...circleEmpire];
    const idx = updated.findIndex(item => item.category === category);

    if (idx >= 0) {
      const item = updated[idx];
      const checkins = { ...item.weekCheckins };
      checkins[weekId] = !checkins[weekId];
      updated[idx] = { ...item, weekCheckins: checkins };
      setCircleEmpire(updated);
    } else {
      // Si no tiene nombre configurado, no permitir checkin
      alert(tDict.name_missing || 'Set the name of this person first.');
    }
  };

  // Calcular métricas
  const configuredCount = circleEmpire.filter(item => item.name).length;
  const currentWeekCheckins = circleEmpire.filter(item => item.weekCheckins && item.weekCheckins[currentWeek]).length;
  const progressPct = configuredCount > 0 ? (currentWeekCheckins / configuredCount) * 100 : 0;

  return (
    <div className="animate-fadeIn" style={{ width: '100%' }}>
      {/* Header */}
      {!hideHeader && (
        <div style={{ textAlign: 'center', marginBottom: '22px' }}>
          <h3 
            className="display-lg" 
            onClick={() => setShowInfo(true)}
            style={{ color: 'var(--gold-light)', marginBottom: '4px', cursor: 'pointer' }}
            title={lang.startsWith('en') ? 'Click for info' : 'Clic para info'}
          >
            {tDict.title}
          </h3>
          <p style={{ fontSize: '0.68rem', color: 'var(--white-dim)', letterSpacing: '0.15em' }}>
            {tDict.subtitle}
          </p>
        </div>
      )}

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
            <div style={{ fontSize: '3rem', marginBottom: '4px' }}>👥</div>
            <h4 style={{ margin: 0, color: 'var(--gold-light)', fontSize: '1.1rem', fontWeight: 800 }}>
              {lang.startsWith('en') ? 'Circle of the Empire' : 'Círculo del Imperio'}
            </h4>
            <p style={{ fontSize: '0.72rem', color: 'var(--white-dim)', fontStyle: 'italic', margin: 0 }}>
              {lang.startsWith('en') 
                ? 'Your circle shapes your destiny — Nurture your elite relationships.' 
                : 'Tu círculo influye en tu destino — Cuida tus relaciones de élite.'}
            </p>
            <div style={{ textAlign: 'left', fontSize: '0.75rem', color: 'var(--white-soft)', lineHeight: 1.5, margin: '8px 0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <p style={{ margin: 0 }}>⚡ <strong>{lang.startsWith('en') ? 'Mentor (🧠):' : 'Mentor (🧠):'}</strong> {lang.startsWith('en') ? 'Someone who has walked the path and guides your expansion.' : 'Alguien que ya recorrió el camino y guía tu expansión.'}</p>
              <p style={{ margin: 0 }}>⚡ <strong>{lang.startsWith('en') ? 'Peer (⚔️):' : 'Par (⚔️):'}</strong> {lang.startsWith('en') ? 'An ally on your level to compete, challenge, and grow with.' : 'Un aliado a tu nivel con quien competir, desafiarte y crecer.'}</p>
              <p style={{ margin: 0 }}>⚡ <strong>{lang.startsWith('en') ? 'Protégé (🛡️):' : 'Protegido (🛡️):'}</strong> {lang.startsWith('en') ? 'Someone you guide, solidifying your own lessons by teaching.' : 'Alguien a quien guías, consolidando tus aprendizajes al enseñar.'}</p>
              <p style={{ margin: 0 }}>⚡ <strong>{lang.startsWith('en') ? 'Partner (❤️):' : 'Pareja (❤️):'}</strong> {lang.startsWith('en') ? 'Your ultimate life partner. Nurture the connection.' : 'Tu compañero/a definitivo/a de vida. Cultiva la conexión.'}</p>
              <p style={{ margin: 0 }}>⚡ <strong>{lang.startsWith('en') ? 'Family (🏡):' : 'Familia (🏡):'}</strong> {lang.startsWith('en') ? 'Your roots and legacy. Quality interactions.' : 'Tus raíces y legado. Interacciones de calidad.'}</p>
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

      {/* Introducción */}
      <div className="card" style={{ padding: '16px', marginBottom: '20px', background: 'rgba(212,168,83,0.02)', borderColor: 'rgba(212,168,83,0.15)' }}>
        <p style={{ fontSize: '0.75rem', color: 'var(--white-soft)', lineHeight: 1.5, margin: 0, textAlign: 'center' }}>
          {tDict.intro}
        </p>
      </div>

      {/* Panel de Progreso Semanal */}
      <div className="card" style={{ padding: '18px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', width: '100%' }}>
          <div>
            <p className="label" style={{ color: 'var(--white-dim)', marginBottom: '4px' }}>
              {tDict.coherence}
            </p>
            <p style={{ fontSize: '0.72rem', color: 'var(--gold-mid)', fontWeight: 600, margin: 0 }}>
              {tDict.investments ? tDict.investments.replace('{current}', currentWeekCheckins).replace('{total}', configuredCount) : ''}
            </p>
          </div>
          <Users size={20} color="var(--gold-mid)" />
        </div>

        {configuredCount > 0 && (
          <div style={{ marginBottom: '6px' }}>
            <div style={{ height: '6px', borderRadius: '99px', background: 'rgba(255,255,255,0.06)', overflow: 'hidden', marginBottom: '6px' }}>
              <div 
                style={{ 
                  height: '100%', 
                  borderRadius: '99px', 
                  background: 'linear-gradient(90deg, var(--gold-mid), var(--gold-light))',
                  width: `${progressPct}%`,
                  transition: 'width 0.5s ease-out'
                }} 
              />
            </div>
            <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', fontSize: '0.62rem', color: 'var(--white-dim)', width: '100%' }}>
              <span>{progressPct.toFixed(0)}% {tDict.completed}</span>
              <span>{tDict.week} {currentWeek}</span>
            </div>
          </div>
        )}

        {configuredCount === 0 && (
          <div style={{ textAlign: 'center', padding: '10px 0', fontSize: '0.72rem', color: 'var(--white-dim)' }}>
            <AlertCircle size={16} color="var(--gold-mid)" style={{ display: 'inline', marginRight: '6px', verticalAlign: 'middle' }} />
            {tDict.inactive_alert}
          </div>
        )}
      </div>

      {/* Editor rápido flotante/inline */}
      {editingId && (
        <div className="card animate-scaleIn" style={{ padding: '16px', marginBottom: '20px', border: '1px solid var(--gold-mid)' }}>
          <h4 style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--gold-light)', textTransform: 'uppercase', marginBottom: '12px' }}>
            {tDict.edit_title} {CATEGORIES.find(c => c.key === editingCategory)?.label}
          </h4>
          <input
            type="text"
            value={tempName}
            onChange={e => setTempName(e.target.value)}
            placeholder={tDict.placeholder_name}
            className="input-luxury"
            style={{ padding: '10px', marginBottom: '12px' }}
            autoFocus
            required
          />
          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={handleSaveRelation} className="btn-gold" style={{ flex: 1, padding: '10px', fontSize: '0.72rem' }}>
              {tDict.save_btn}
            </button>
            <button onClick={() => setEditingId(null)} className="btn-ghost" style={{ padding: '10px 16px', fontSize: '0.72rem' }}>
              {tDict.cancel_btn}
            </button>
          </div>
        </div>
      )}

      {/* Grid de las 5 Relaciones */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {normalizedCircle.map(item => {
          const cat = CATEGORIES.find(c => c.key === item.category);
          const isConfigured = !!item.name;

          return (
            <div key={item.id} className="card" style={{ padding: '16px', borderColor: isConfigured ? 'rgba(255,255,255,0.08)' : 'rgba(212,168,83,0.15)' }}>
              
              {/* Fila principal */}
              <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px', width: '100%' }}>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <span style={{ fontSize: '1.4rem' }}>{cat?.icon}</span>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: 900, color: 'var(--gold-mid)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                        {cat?.label}
                      </span>
                      <span style={{ fontSize: '0.6rem', color: 'var(--white-dim)' }}>
                        ({cat?.desc})
                      </span>
                    </div>
                    <p style={{ fontSize: '0.9rem', color: isConfigured ? 'var(--white-soft)' : 'var(--white-dim)', fontWeight: 700, margin: '2px 0 0', fontStyle: isConfigured ? 'normal' : 'italic' }}>
                      {item.name || tDict.undefined}
                    </p>
                  </div>
                </div>

                <button 
                  onClick={() => handleOpenEdit(item)}
                  style={{ background: 'none', border: 'none', color: 'var(--white-dim)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.65rem' }}
                >
                  <Edit2 size={12} /> {tDict.edit_action}
                </button>
              </div>

              {/* Sección de Check-in (Solo si está configurada) */}
              {isConfigured && (
                <div style={{ borderTop: '1px solid var(--black-border)', paddingTop: '10px', marginTop: '6px' }}>
                  <p style={{ fontSize: '0.62rem', fontWeight: 700, color: 'var(--white-dim)', textTransform: 'uppercase', marginBottom: '8px' }}>
                    {tDict.log_title}
                  </p>
                  
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {pastWeeks.map(weekId => {
                      const isChecked = !!item.weekCheckins?.[weekId];
                      const isCurrent = weekId === currentWeek;
                      
                      return (
                        <button
                          key={weekId}
                          onClick={() => handleToggleCheckin(item.category, weekId)}
                          style={{
                              flex: 1,
                              minWidth: '70px',
                              padding: '8px 6px',
                              borderRadius: 'var(--radius-sm)',
                              border: `1px solid ${isChecked ? 'var(--gold-mid)' : 'var(--black-border)'}`,
                              background: isChecked ? 'rgba(212,168,83,0.08)' : 'var(--black-void)',
                              color: isChecked ? 'var(--gold-light)' : 'var(--white-dim)',
                              cursor: 'pointer',
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              gap: '4px',
                              transition: 'all 0.2s'
                          }}
                        >
                          <span style={{ fontSize: '0.52rem', fontWeight: 800 }}>
                            {isCurrent ? tDict.this_week : weekId.split('-')[1]}
                          </span>
                          {isChecked ? (
                            <CheckCircle2 size={14} color="var(--gold-mid)" />
                          ) : (
                            <Circle size={14} color="rgba(255,255,255,0.15)" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

            </div>
          );
        })}
      </div>
    </div>
  );
}
