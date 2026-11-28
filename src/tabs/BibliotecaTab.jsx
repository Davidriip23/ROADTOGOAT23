import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { VOICE } from '../data/voice.js';
import { BookOpen, Plus, X, ChevronDown, ChevronUp, Star, Sparkles, Filter, Search } from 'lucide-react';
import { useRTGStore } from '../store/useRTGStore.js';

const CATEGORIES = [
  { id: 'todo', label: 'TODOS', emoji: '📚' },
  { id: 'mentalidad', label: 'MENTALIDAD', emoji: '🧠' },
  { id: 'negocios', label: 'NEGOCIOS', emoji: '💼' },
  { id: 'espiritualidad', label: 'ESPÍRITU', emoji: '✨' },
  { id: 'biohacking', label: 'BIOHACKING', emoji: '⚡' },
  { id: 'filosofia', label: 'FILOSOFÍA', emoji: '🏛️' },
];

const LIBROS_INICIALES = [
  {
    id: 'b1',
    titulo: 'Cant Hurt Me',
    autor: 'David Goggins',
    categoria: 'mentalidad',
    emoji: '💪🏼',
    fecha: '2024-03',
    rating: 5,
    ensenanzas: [
      'La mente siempre quiere rendirse al 40% de capacidad real. Empieza ahí el verdadero trabajo.',
      'Construye tu "accountability mirror": sé brutalmente honesto contigo mismo.',
      'El callus mental se forja eligiendo lo difícil cuando nadie te obliga.',
    ],
  },
  {
    id: 'b2',
    titulo: 'Los 4 Acuerdos',
    autor: 'Don Miguel Ruiz',
    categoria: 'espiritualidad',
    emoji: '🌀',
    fecha: '2024-01',
    rating: 5,
    ensenanzas: [
      'Sé impecable con tus palabras: tienen el poder de crear o destruir.',
      'No tomes nada personal. Lo que otros dicen y hacen es proyección de su propia realidad.',
      'No supongas: pregunta. La comunicación evita malentendidos que destruyen relaciones.',
      'Haz siempre tu mejor esfuerzo — y ese "mejor" cambia cada día.',
    ],
  },
];

function StarRating({ value, onChange }) {
  return (
    <div style={{ display: 'flex', gap: '4px' }}>
      {[1, 2, 3, 4, 5].map(s => (
        <button key={s} onClick={() => onChange && onChange(s)}
          style={{ background: 'none', border: 'none', cursor: onChange ? 'pointer' : 'default', padding: 0, fontSize: '1rem', opacity: s <= value ? 1 : 0.2, transition: 'opacity 0.2s' }}>
          ⭐
        </button>
      ))}
    </div>
  );
}

function LibroCard({ libro, onDelete }) {
  const [expanded, setExpanded] = useState(false);
  const lang = useRTGStore(state => state.lang);
  const toggleInsightStar = useRTGStore(state => state.toggleInsightStar);
  const isEs = lang.startsWith('es');

  const catColors = {
    mentalidad: '#60A5FA',
    negocios: '#D4A853',
    espiritualidad: '#A78BFA',
    biohacking: '#34D399',
    filosofia: '#FB923C',
  };
  const color = catColors[libro.categoria] || 'var(--gold-mid)';

  return (
    <div style={{
      background: 'var(--black-card)', borderRadius: 'var(--radius-lg)',
      border: `1px solid ${color}33`, overflow: 'hidden',
      transition: 'all 0.25s', marginBottom: '12px',
    }}>
      {/* Top bar */}
      <div style={{ height: '3px', background: color }} />

      <div style={{ padding: '18px' }}>
        <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
          {/* Emoji */}
          <div style={{
            width: '52px', height: '52px', borderRadius: 'var(--radius-md)', flexShrink: 0,
            background: `${color}18`, border: `1px solid ${color}44`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.6rem',
          }}>
            {libro.emoji}
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' }}>
              <div>
                <h4 style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--white-soft)', margin: 0, lineHeight: 1.3 }}>{libro.titulo}</h4>
                <p style={{ fontSize: '0.72rem', color: 'var(--white-dim)', margin: '2px 0 6px' }}>{libro.autor}</p>
              </div>
              <button onClick={onDelete}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.2)', padding: '2px', flexShrink: 0 }}>
                <X size={14} />
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <StarRating value={libro.rating} />
              <span style={{
                fontSize: '0.55rem', fontWeight: 700, letterSpacing: '0.1em',
                background: `${color}18`, color: color, padding: '2px 8px', borderRadius: '99px',
              }}>
                {CATEGORIES.find(c => c.id === libro.categoria)?.label || libro.categoria}
              </span>
              {libro.fecha && (
                <span style={{ fontSize: '0.6rem', color: 'var(--white-dim)' }}>{libro.fecha}</span>
              )}
            </div>
          </div>
        </div>

        {/* Enseñanzas preview */}
        <button onClick={() => setExpanded(!expanded)}
          style={{
            marginTop: '14px', width: '100%', background: `${color}08`,
            border: `1px solid ${color}22`, borderRadius: 'var(--radius-sm)',
            padding: '10px 14px', cursor: 'pointer', textAlign: 'left',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
          <span style={{ fontSize: '0.68rem', fontWeight: 700, color: color, letterSpacing: '0.08em' }}>
            ✦ {libro.ensenanzas.length} ENSEÑANZA{libro.ensenanzas.length !== 1 ? 'S' : ''} REGISTRADA{libro.ensenanzas.length !== 1 ? 'S' : ''}
          </span>
          {expanded ? <ChevronUp size={14} color={color} /> : <ChevronDown size={14} color={color} />}
        </button>

        {expanded && (
          <div className="animate-fadeIn" style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {libro.ensenanzas.map((e, i) => {
              const isObj = typeof e === 'object';
              const text = isObj ? e.text : e;
              const isStarred = isObj ? !!e.starred : false;

              return (
                <div key={i} style={{
                  display: 'flex', gap: '10px', alignItems: 'center',
                  padding: '10px 12px', background: isStarred ? 'rgba(212,168,83,0.04)' : 'rgba(255,255,255,0.02)',
                  borderRadius: 'var(--radius-sm)', borderLeft: `3px solid ${isStarred ? 'var(--gold-mid)' : color}`,
                }}>
                  <span style={{
                    fontSize: '0.62rem', fontWeight: 700, color: isStarred ? 'var(--gold-mid)' : color,
                    minWidth: '18px',
                  }}>{i + 1}</span>
                  <p style={{ flex: 1, fontSize: '0.82rem', color: isStarred ? 'var(--gold-light)' : 'var(--white-soft)', lineHeight: 1.6, margin: 0 }}>
                    "{text}"
                  </p>
                  <button 
                    onClick={() => toggleInsightStar(libro.id, i)}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '1rem',
                      padding: '2px',
                      opacity: isStarred ? 1 : 0.2,
                      transition: 'opacity 0.2s'
                    }}
                    title={isStarred ? (isEs ? "Remover del Códice" : "Remove from Codex") : (isEs ? "Integrar al Códice" : "Integrate to Codex")}
                  >
                    ⭐
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function AgregarLibroModal({ onClose, onSave }) {
  const [form, setForm] = useState({
    titulo: '', autor: '', categoria: 'mentalidad', emoji: '📖', rating: 5, fecha: '', ensenanzas: [''],
  });

  const setField = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const addEnsenanza = () => setForm(p => ({ ...p, ensenanzas: [...p.ensenanzas, ''] }));
  const setEnsenanza = (i, v) => setForm(p => { const arr = [...p.ensenanzas]; arr[i] = v; return { ...p, ensenanzas: arr }; });
  const removeEnsenanza = (i) => setForm(p => ({ ...p, ensenanzas: p.ensenanzas.filter((_, j) => j !== i) }));

  const handleSave = () => {
    if (!form.titulo.trim()) return;
    onSave({
      ...form,
      id: 'b' + Date.now(),
      ensenanzas: form.ensenanzas.filter(e => e.trim()),
    });
  };

  const EMOJIS = ['📖', '🔥', '💡', '⚡', '🌀', '💪🏼', '👑', '🧠', '🌊', '✨', '🏛️', '💼', '🎯', '🦅', '🌱'];

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-sheet animate-modalIn" style={{ maxHeight: '90vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
          <h3 className="display-md" style={{ color: 'var(--gold-light)' }}>Agregar Libro</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--white-dim)', cursor: 'pointer' }}>
            <X size={22} />
          </button>
        </div>
        <div className="divider-gold" style={{ margin: '0 0 20px' }} />

        {/* Emoji picker */}
        <p className="label" style={{ color: 'var(--gold-mid)', marginBottom: '8px' }}>ÍCONO</p>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '16px' }}>
          {EMOJIS.map(em => (
            <button key={em} onClick={() => setField('emoji', em)}
              style={{
                width: '36px', height: '36px', borderRadius: 'var(--radius-sm)', background: form.emoji === em ? 'rgba(212,168,83,0.2)' : 'var(--black-card)',
                border: `1px solid ${form.emoji === em ? 'var(--gold-mid)' : 'var(--black-border)'}`, cursor: 'pointer', fontSize: '1.1rem',
              }}>
              {em}
            </button>
          ))}
        </div>

        <input value={form.titulo} onChange={e => setField('titulo', e.target.value)}
          placeholder={VOICE.ph_book_title} className="input-luxury" style={{ marginBottom: '10px' }} />
        <input value={form.autor} onChange={e => setField('autor', e.target.value)}
          placeholder={VOICE.ph_book_author} className="input-luxury" style={{ marginBottom: '10px' }} />
        <input value={form.fecha} onChange={e => setField('fecha', e.target.value)}
          placeholder={VOICE.ph_book_date} className="input-luxury" style={{ marginBottom: '10px' }} />

        <p className="label" style={{ color: 'var(--gold-mid)', marginBottom: '8px' }}>CATEGORÍA</p>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '16px' }}>
          {CATEGORIES.filter(c => c.id !== 'todo').map(cat => (
            <button key={cat.id} onClick={() => setField('categoria', cat.id)}
              style={{
                padding: '6px 12px', borderRadius: '99px', cursor: 'pointer', fontSize: '0.65rem', fontWeight: 700,
                background: form.categoria === cat.id ? 'rgba(212,168,83,0.15)' : 'var(--black-card)',
                border: `1px solid ${form.categoria === cat.id ? 'var(--gold-mid)' : 'var(--black-border)'}`,
                color: form.categoria === cat.id ? 'var(--gold-mid)' : 'var(--white-dim)',
              }}>
              {cat.emoji} {cat.label}
            </button>
          ))}
        </div>

        <p className="label" style={{ color: 'var(--gold-mid)', marginBottom: '4px' }}>RATING</p>
        <div style={{ marginBottom: '16px' }}>
          <StarRating value={form.rating} onChange={v => setField('rating', v)} />
        </div>

        <p className="label" style={{ color: 'var(--gold-mid)', marginBottom: '8px' }}>ENSEÑANZAS CLAVE</p>
        {form.ensenanzas.map((e, i) => (
          <div key={i} style={{ display: 'flex', gap: '8px', marginBottom: '8px', alignItems: 'flex-start' }}>
            <span style={{ paddingTop: '10px', fontSize: '0.7rem', color: 'var(--gold-mid)', minWidth: '16px', fontWeight: 700 }}>{i + 1}</span>
            <textarea value={e} onChange={ev => setEnsenanza(i, ev.target.value)}
              placeholder={VOICE.ph_book_teaching(i)} className="input-luxury" rows={2}
              style={{ flex: 1, resize: 'none', padding: '10px' }} />
            {form.ensenanzas.length > 1 && (
              <button onClick={() => removeEnsenanza(i)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.3)', paddingTop: '8px' }}>
                <X size={14} />
              </button>
            )}
          </div>
        ))}
        <button onClick={addEnsenanza}
          style={{ width: '100%', padding: '10px', background: 'transparent', border: '1px dashed rgba(212,168,83,0.3)', borderRadius: 'var(--radius-sm)', color: 'var(--gold-mid)', cursor: 'pointer', fontSize: '0.75rem', marginBottom: '20px' }}>
          + Agregar otra enseñanza
        </button>

        <button className="btn-gold" style={{ width: '100%', padding: '16px' }} onClick={handleSave}>
          GUARDAR EN BIBLIOTECA
        </button>
      </div>
    </div>
  );
}

export default function BibliotecaTab({ hideHeader = false } = {}) {
  const lang = useRTGStore(state => state.lang) || 'es';
  const isEs = lang.startsWith('es');
  const libros = useRTGStore(state => state.booksRead) || [];
  const setLibros = useRTGStore(state => state.setBooksRead);
  const [showModal, setShowModal] = useState(false);
  const [filtro, setFiltro] = useState('todo');
  const [search, setSearch] = useState('');
  const [showInfo, setShowInfo] = useState(false);

  const handleSave = (libro) => {
    setLibros(prev => [libro, ...prev]);
    setShowModal(false);
  };

  const handleDelete = (id) => {
    setLibros(prev => prev.filter(l => l.id !== id));
  };

  const totalEnsenanzas = libros.reduce((acc, l) => acc + l.ensenanzas.length, 0);

  const filtered = libros.filter(l => {
    const matchCat = filtro === 'todo' || l.categoria === filtro;
    const matchSearch = !search || l.titulo.toLowerCase().includes(search.toLowerCase()) || l.autor.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="tab-container">
      {/* Header */}
      {!hideHeader && (
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <h3 
            className="display-lg" 
            onClick={() => setShowInfo(true)}
            style={{ color: 'var(--gold-light)', marginBottom: '4px', cursor: 'pointer' }}
            title={isEs ? 'Clic para info' : 'Click for info'}
          >
            {isEs ? 'Biblioteca del Ser 📚' : 'Library of the Soul 📚'}
          </h3>
          <p style={{ fontSize: '0.68rem', color: 'var(--white-dim)', letterSpacing: '0.1em' }}>
            {isEs ? 'ALIMENTO DEL ALMA — SABIDURÍA ACUMULADA' : 'SOUL NOURISHMENT — ACCUMULATED WISDOM'}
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
            <div style={{ fontSize: '3rem', marginBottom: '4px' }}>📚</div>
            <h4 style={{ margin: 0, color: 'var(--gold-light)', fontSize: '1.1rem', fontWeight: 800 }}>
              {isEs ? 'Biblioteca del Ser' : 'Library of the Soul'}
            </h4>
            <p style={{ fontSize: '0.72rem', color: 'var(--white-dim)', fontStyle: 'italic', margin: 0 }}>
              {isEs 
                ? 'Alimento intelectual y compendio de sabidurías de poder.' 
                : 'Intellectual nourishment and power wisdom compendium.'}
            </p>
            <div style={{ textAlign: 'left', fontSize: '0.75rem', color: 'var(--white-soft)', lineHeight: 1.5, margin: '8px 0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <p style={{ margin: 0 }}>⚡ <strong>{isEs ? 'Libros y Enfo:' : 'Books & Focus:'}</strong> {isEs ? 'Registra libros, califica su impacto y organízalos por categoría (Filosofía, Mentalidad, Espíritu, Biohacking).' : 'Register books, rate their impact, and categorize them (Philosophy, Mindset, Spirit, Biohacking).'}</p>
              <p style={{ margin: 0 }}>⚡ <strong>{isEs ? 'Enseñanzas de Poder:' : 'Teachings of Power:'}</strong> {isEs ? 'Extracta enseñanzas breves y contundentes. Las enseñanzas marcadas como favoritas se inyectan en tu Códice Dinámico.' : 'Extract short and powerful teachings. Teachings starred as favorites are injected into your Dynamic Codex.'}</p>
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

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '20px' }}>
        <div style={{ background: 'var(--black-card)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(212,168,83,0.2)', padding: '16px', textAlign: 'center' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '2.2rem', fontWeight: 700, color: 'var(--gold-mid)', lineHeight: 1 }}>{libros.length}</div>
          <p style={{ fontSize: '0.6rem', color: 'var(--white-dim)', marginTop: '4px', letterSpacing: '0.1em' }}>LIBROS LEÍDOS</p>
        </div>
        <div style={{ background: 'var(--black-card)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(167,139,250,0.3)', padding: '16px', textAlign: 'center' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '2.2rem', fontWeight: 700, color: '#A78BFA', lineHeight: 1 }}>{totalEnsenanzas}</div>
          <p style={{ fontSize: '0.6rem', color: 'var(--white-dim)', marginTop: '4px', letterSpacing: '0.1em' }}>ENSEÑANZAS GUARDADAS</p>
        </div>
      </div>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: '14px' }}>
        <Search size={14} color="var(--white-dim)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder={VOICE.ph_book_search}
          className="input-luxury"
          style={{ paddingLeft: '34px', paddingRight: '12px' }}
        />
      </div>

      {/* Category filters */}
      <div className="subtab-container" style={{ marginBottom: '20px' }}>
        {CATEGORIES.map(cat => (
          <button key={cat.id} onClick={() => setFiltro(cat.id)}
            style={{
              flexShrink: 0, padding: '7px 12px', borderRadius: '99px', cursor: 'pointer',
              fontSize: '0.6rem', fontWeight: 700, letterSpacing: '0.06em',
              background: filtro === cat.id ? 'rgba(212,168,83,0.15)' : 'var(--black-card)',
              border: `1px solid ${filtro === cat.id ? 'var(--gold-mid)' : 'var(--black-border)'}`,
              color: filtro === cat.id ? 'var(--gold-mid)' : 'var(--white-dim)',
              transition: 'all 0.2s',
            }}>
            {cat.emoji} {cat.label}
          </button>
        ))}
      </div>

      {/* Add button */}
      <button
        onClick={() => setShowModal(true)}
        className="btn-gold"
        style={{ width: '100%', padding: '14px', marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
        <Plus size={18} /> AGREGAR LIBRO
      </button>

      {/* Books list */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--white-dim)' }}>
          <BookOpen size={40} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
          <p style={{ fontSize: '0.85rem' }}>{VOICE.empty_books_category}</p>
        </div>
      ) : (
        <div>
          {filtered.map(libro => (
            <LibroCard key={libro.id} libro={libro} onDelete={() => handleDelete(libro.id)} />
          ))}
        </div>
      )}

      {showModal && (
        <AgregarLibroModal
          onClose={() => setShowModal(false)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
