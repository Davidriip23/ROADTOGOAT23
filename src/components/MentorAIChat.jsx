import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, Send, Trash2, ShieldAlert, Sparkles } from 'lucide-react';
import { useRTGStore, selectProgress, selectStreak, selectCurrentPhaseHabits } from '../store/useRTGStore.js';
import { queryGeminiMultiTurn, MENTOR_SYSTEM_INSTRUCTION, buildDynamicContext, getSmartFallback } from '../utils/gemini.js';

export default function MentorAIChat({ controlled = false, open = false, onClose, onOpenSOS, onOpenRitual, onOpenJournal } = {}) {
  const [isOpen, setIsOpen] = useState(false);
  const actuallyOpen = controlled ? open : isOpen;
  const handleClose = () => { if (controlled) { onClose?.(); } else { setIsOpen(false); } };
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [conversationHistory, setConversationHistory] = useState([]);

  const lang = useRTGStore(state => state.lang);
  const geminiApiKey = useRTGStore(state => state.geminiApiKey);
  const sovereignName = useRTGStore(state => state.sovereignName);
  const activeTab = useRTGStore(state => state.activeTab);
  const currentPhase = useRTGStore(state => state.currentPhase);
  const ikigaiMap = useRTGStore(state => state.ikigaiMap);
  const habitsStatus = useRTGStore(state => state.habitsStatus);
  const activeHabitsIds = useRTGStore(state => state.activeHabitsIds);
  const theme = useRTGStore(state => state.theme);
  const isLight = theme === 'light';
  const progress = useRTGStore(selectProgress);
  const streak = useRTGStore(selectStreak);
  const phaseHabits = useRTGStore(selectCurrentPhaseHabits);

  const messagesEndRef = useRef(null);
  const isEs = !lang || lang.startsWith('es');

  // Build store snapshot for context
  const phaseNames = { 1: 'Espartano (Días 1-6)', 2: 'Legionario (Días 7-20)', 3: 'Centurión (Días 21-65)', 4: 'Emperador (Días 66+)' };
  const completedCount = phaseHabits ? phaseHabits.filter(h => habitsStatus && habitsStatus[h.id]).length : 0;
  
  const storeSnapshot = {
    sovereignName: sovereignName || 'Soberano',
    streak: streak || 0,
    maxStreak: streak || 0,
    progress: progress || 0,
    activeTab: activeTab || 'tracker',
    phase: phaseNames[currentPhase] || 'Espartano',
    completedHabitsCount: completedCount,
    totalHabitsCount: phaseHabits ? phaseHabits.length : 0,
    ikigai: ikigaiMap?.proposito || '',
    lang: lang || 'es',
  };

  // Welcome message
  useEffect(() => {
    if (messages.length === 0) {
      const hour = new Date().getHours();
      const greeting = isEs 
        ? (hour < 12 ? '¡Buen día' : hour < 18 ? '¡Buenas tardes' : '¡Buenas noches')
        : (hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening');
      
      setMessages([{
        id: 'welcome',
        sender: 'mentor',
        text: isEs 
          ? `${greeting}, ${storeSnapshot.sovereignName}! Soy tu Genio. Aquí estoy contigo al 100% para lo que necesites: hábitos, misiones, finanzas o si necesitas despejar la mente. ${storeSnapshot.streak > 0 ? `Por cierto, ¡llevas ${storeSnapshot.streak} días de racha imparable!` : '¿En qué batalla nos enfocamos hoy?'}`
          : `${greeting}, ${storeSnapshot.sovereignName}! I'm your Genie. I'm right here with you: habits, missions, finances, or whenever you need clarity. ${storeSnapshot.streak > 0 ? `By the way, ${storeSnapshot.streak}-day streak, keep crushing it!` : 'What battle do we focus on today?'}`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    }
  }, [sovereignName]);

  useEffect(() => {
    if (!actuallyOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [actuallyOpen, controlled, onClose]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, actuallyOpen]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;

    const userMsgText = inputText.trim();
    setInputText('');

    const userMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: userMsgText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // Build multi-turn conversation for Gemini
      const dynamicContext = buildDynamicContext(storeSnapshot);
      const fullSystemPrompt = MENTOR_SYSTEM_INSTRUCTION + '\n' + dynamicContext;

      // Append user message to conversation history
      const newHistory = [
        ...conversationHistory,
        { role: 'user', parts: [{ text: userMsgText }] }
      ];

      // Keep last 20 turns to avoid token overflow
      const trimmedHistory = newHistory.slice(-20);

      let aiReply = '';
      try {
        aiReply = await queryGeminiMultiTurn(trimmedHistory, geminiApiKey, fullSystemPrompt);
      } catch (apiErr) {
        console.warn("Gemini API fallback to smart heuristic:", apiErr);
        aiReply = getSmartFallback(userMsgText, storeSnapshot, lang);
      }

      // Append model response to history
      const updatedHistory = [
        ...trimmedHistory,
        { role: 'model', parts: [{ text: aiReply }] }
      ];
      setConversationHistory(updatedHistory);

      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        sender: 'mentor',
        text: aiReply,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);

    } catch (err) {
      const fallbackReply = getSmartFallback(userMsgText, storeSnapshot, lang);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        sender: 'mentor',
        text: fallbackReply,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    if (confirm(isEs ? '¿Limpiar conversación con el Genio?' : 'Clear conversation with Genie?')) {
      setConversationHistory([]);
      setMessages([{
        id: 'welcome',
        sender: 'mentor',
        text: isEs 
          ? `Mente en blanco y listo para la siguiente batalla. ¿Qué lideramos hoy, ${storeSnapshot.sovereignName}?`
          : `Clean slate and ready for the next battle. What are we leading today, ${storeSnapshot.sovereignName}?`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    }
  };

  // Quick action chips hiper-conversacionales
  const quickActions = isEs ? [
    { label: '🔥 ¿Cómo me ves hoy?', msg: 'Hermano, ¿cómo ves mi progreso y racha hoy? Dame tu lectura honesta.' },
    { label: '⚡ Tengo pereza / resistencia', msg: 'Siento pereza para arrancar mis misiones hoy, ¿cómo rompo este bloqueo ya?' },
    { label: '💸 Mis finanzas', msg: 'Quiero revisar mis finanzas y cortar gastos hormiga, ¿por dónde arranco?' },
    { label: '🌊 Despejar la mente', msg: 'Tengo la cabeza llena de ruido y estrés, ¿qué respiración o anclaje me recomiendas ahora?' },
  ] : [
    { label: '🔥 How do I look today?', msg: 'Brother, how is my streak and progress today? Give me your honest take.' },
    { label: '⚡ Feeling friction / lazy', msg: 'I am feeling friction starting my missions today, how do I break this block right now?' },
    { label: '💸 My finances', msg: 'I want to audit my finances and kill impulse leaks, where should I start?' },
    { label: '🌊 Clear my mind', msg: 'My head is full of noise and stress, what breathing or grounding technique do you recommend right now?' },
  ];

  return (
    <>
      {/* FAB button — hidden in controlled mode */}
      {!controlled && (
        <button
          onClick={() => setIsOpen(true)}
          style={{
            background: 'rgba(212, 168, 83, 0.08)',
            border: '1px solid rgba(212, 168, 83, 0.2)',
            color: 'var(--gold-mid)',
            width: '32px', height: '32px',
            borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer',
            WebkitTapHighlightColor: 'transparent'
          }}
        >
          <Sparkles size={15} color="var(--gold-mid)" />
        </button>
      )}

      {/* Chat Panel */}
      {actuallyOpen && createPortal(
        <div style={{
          position: 'fixed', inset: 0, zIndex: 99999,
          background: 'rgba(0, 0, 0, 0.65)',
          backdropFilter: 'blur(8px)',
          display: 'flex', justifyContent: 'flex-end',
          animation: 'rtg-fade-in 0.2s ease-out'
        }} onClick={(e) => e.target === e.currentTarget && handleClose()}>
          
          <div style={{
            width: '100%', maxWidth: '420px', height: '100%',
            background: isLight ? '#FAFAF8' : '#07070A',
            borderLeft: `1px solid ${isLight ? '#E5E0D8' : 'var(--black-border)'}`,
            display: 'flex', flexDirection: 'column',
            boxShadow: '-10px 0 40px rgba(0,0,0,0.8)',
            animation: 'rtg-slide-left 0.3s cubic-bezier(0.32, 0.72, 0, 1)'
          }}>
            
            {/* Header */}
            <div style={{
              padding: '16px 20px',
              borderBottom: `1px solid ${isLight ? '#E5E0D8' : 'var(--black-border)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              background: isLight ? 'rgba(212, 168, 83, 0.04)' : 'rgba(212, 168, 83, 0.02)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{
                  width: '36px', height: '36px', borderRadius: '50%',
                  background: 'radial-gradient(circle, rgba(212,168,83,0.2) 0%, rgba(212,168,83,0.05) 100%)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  border: '1.5px solid rgba(212, 168, 83, 0.3)',
                  boxShadow: '0 0 12px rgba(212, 168, 83, 0.15)'
                }}>
                  <Sparkles size={18} color="var(--gold-light)" />
                </div>
                <div>
                  <h4 style={{ margin: 0, fontSize: '0.78rem', color: 'var(--gold-light)', fontWeight: 800, letterSpacing: '0.05em' }}>
                    EL GENIO
                  </h4>
                  <span style={{ fontSize: '0.52rem', color: '#10B981', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 700 }}>
                    <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#10B981', display: 'inline-block', boxShadow: '0 0 6px #10B981' }} />
                    {isEs ? 'IA ACTIVA • GEMINI' : 'AI ACTIVE • GEMINI'}
                  </span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={handleClearChat} style={{ background: 'none', border: 'none', color: isLight ? '#666' : 'var(--white-dim)', cursor: 'pointer', opacity: 0.6, padding: '4px' }} title={isEs ? 'Limpiar chat' : 'Clear chat'}>
                  <Trash2 size={16} />
                </button>
                <button onClick={handleClose} style={{ background: 'none', border: 'none', color: isLight ? '#666' : 'var(--white-dim)', cursor: 'pointer', opacity: 0.8, padding: '4px' }}>
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Quick Action Chips */}
            {messages.length <= 1 && (
              <div style={{
                padding: '10px 16px',
                display: 'flex', gap: '6px', flexWrap: 'wrap',
                borderBottom: `1px solid ${isLight ? '#E5E0D8' : 'var(--black-border)'}`
              }}>
                {quickActions.map(qa => (
                  <button
                    key={qa.label}
                    onClick={() => {
                      setInputText(qa.msg);
                      // Auto-submit after brief delay
                      setTimeout(() => {
                        const form = document.getElementById('genio-chat-form');
                        if (form) form.requestSubmit();
                      }, 100);
                    }}
                    style={{
                      padding: '5px 10px',
                      fontSize: '0.6rem', fontWeight: 700,
                      background: isLight ? 'rgba(212,168,83,0.08)' : 'rgba(212,168,83,0.06)',
                      border: '1px solid rgba(212,168,83,0.2)',
                      borderRadius: '20px',
                      color: 'var(--gold-mid)',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      transition: 'all 0.15s'
                    }}
                  >
                    {qa.label}
                  </button>
                ))}
              </div>
            )}

            {/* Messages */}
            <div style={{
              flex: 1, overflowY: 'auto', padding: '16px',
              display: 'flex', flexDirection: 'column', gap: '14px',
              background: isLight ? '#FAFAF8' : '#040406'
            }}>
              {messages.map(m => {
                const isMentor = m.sender === 'mentor';
                return (
                  <div 
                    key={m.id} 
                    style={{
                      alignSelf: isMentor ? 'flex-start' : 'flex-end',
                      maxWidth: '88%',
                      display: 'flex', flexDirection: 'column',
                      alignItems: isMentor ? 'flex-start' : 'flex-end',
                      animation: 'rtg-msg-in 0.25s ease-out'
                    }}
                  >
                    <div style={{
                      background: isMentor 
                        ? (isLight ? '#FFFFFF' : 'var(--black-card)') 
                        : (isLight ? 'rgba(212,168,83,0.12)' : 'rgba(212,168,83,0.08)'),
                      border: isMentor 
                        ? `1px solid ${isLight ? '#E5E0D8' : 'var(--black-border)'}` 
                        : '1px solid rgba(212,168,83,0.25)',
                      borderRadius: isMentor ? '2px 16px 16px 16px' : '16px 16px 2px 16px',
                      padding: '12px 14px',
                      color: isLight ? '#1F1F24' : (isMentor ? 'var(--white-soft)' : '#fff'),
                      fontSize: '0.78rem',
                      lineHeight: 1.55,
                      boxShadow: isMentor ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
                      whiteSpace: 'pre-wrap'
                    }}>
                      {m.text}
                    </div>
                    <span style={{ fontSize: '0.5rem', color: isLight ? '#999' : 'var(--white-dim)', marginTop: '3px', opacity: 0.5 }}>
                      {m.time}
                    </span>
                  </div>
                );
              })}
              {isLoading && (
                <div style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', background: isLight ? '#fff' : 'var(--black-card)', border: `1px solid ${isLight ? '#E5E0D8' : 'var(--black-border)'}`, borderRadius: '2px 14px 14px 14px' }}>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    {[0, 1, 2].map(i => (
                      <div key={i} style={{
                        width: '6px', height: '6px', borderRadius: '50%',
                        background: 'var(--gold-mid)',
                        animation: `rtg-dot-pulse 1.2s ease-in-out ${i * 0.2}s infinite`
                      }} />
                    ))}
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form 
              id="genio-chat-form"
              onSubmit={handleSendMessage}
              style={{
                padding: '12px 16px',
                borderTop: `1px solid ${isLight ? '#E5E0D8' : 'var(--black-border)'}`,
                background: isLight ? '#FFFFFF' : 'var(--black-card)',
                display: 'flex', gap: '8px', alignItems: 'center'
              }}
            >
              <input
                type="text"
                value={inputText}
                onChange={e => setInputText(e.target.value)}
                placeholder={isEs ? 'Pregúntale algo al Genio...' : 'Ask the Genie anything...'}
                className="input-luxury"
                style={{
                  flex: 1, padding: '10px 14px',
                  fontSize: '0.78rem', height: '40px',
                  background: isLight ? '#F5F3EE' : 'var(--black-void)',
                  color: isLight ? '#1F1F24' : 'var(--white-soft)'
                }}
                disabled={isLoading}
              />
              <button
                type="submit"
                className="btn-gold"
                style={{
                  width: '40px', height: '40px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', padding: 0,
                  opacity: isLoading || !inputText.trim() ? 0.5 : 1
                }}
                disabled={isLoading || !inputText.trim()}
              >
                <Send size={16} />
              </button>
            </form>
          </div>

          <style>{`
            @keyframes rtg-slide-left {
              from { transform: translateX(100%); }
              to { transform: translateX(0); }
            }
            @keyframes rtg-fade-in {
              from { opacity: 0; }
              to { opacity: 1; }
            }
            @keyframes rtg-msg-in {
              from { opacity: 0; transform: translateY(8px); }
              to { opacity: 1; transform: translateY(0); }
            }
            @keyframes rtg-dot-pulse {
              0%, 80%, 100% { opacity: 0.3; transform: scale(0.8); }
              40% { opacity: 1; transform: scale(1.2); }
            }
          `}</style>
        </div>,
        document.body
      )}
    </>
  );
}
