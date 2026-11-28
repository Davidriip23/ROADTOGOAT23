import { useState, useRef, useEffect } from "react";
import { useRTGStore } from "../store/useRTGStore.js";

export default function HealthManifest({ onAccept, onCancel }) {
  const theme = useRTGStore(state => state.theme);
  const lang = useRTGStore(state => state.lang);
  const isEs = !lang || lang.startsWith('es');
  const isLight = theme === 'light';

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && onCancel) {
        e.preventDefault();
        document.activeElement?.blur?.();
        document.querySelectorAll('#nav-bar button').forEach((b) => b.blur?.());
        useRTGStore.getState().setActiveTab('tracker');
        onCancel();
        setTimeout(() => {
          document.activeElement?.blur?.();
          document.querySelectorAll('#nav-bar button').forEach((b) => b.blur?.());
        }, 0);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onCancel]);

  // Paleta de colores responsiva al tema
  const colors = {
    void:   isLight ? "#F5EFE9" : "#050507",
    card:   isLight ? "#EAE3DA" : "#0E0E12",
    border: isLight ? "rgba(164, 120, 42, 0.2)" : "#1A1A22",
    gold:   "#D4A853",
    goldL:  isLight ? "#8A6421" : "#F5E6C8",
    goldD:  "#A87B2F",
    alert:  isLight ? "#E11D48" : "#FB7185",
    green:  isLight ? "#059669" : "#6EE7B7",
    dim:    isLight ? "#6B655B" : "#7a7670",
    white:  isLight ? "#111116" : "#F0EDE8",
    whiteSoft: isLight ? "rgba(17, 17, 22, 0.72)" : "rgba(240,237,232,0.6)"
  };

  const clauses = [
    {
      icon: "⚕️",
      color: colors.alert,
      title: isEs ? "Este sistema es para cuerpos sanos" : "This system is for healthy bodies",
      body: isEs
        ? "Los protocolos de Alquimia Interna — respiración intensa, tensión isométrica, retención de aliento y exposición al frío — están diseñados para sistemas biológicos sin condiciones médicas activas. No son adecuados para personas con afecciones cardíacas severas, enfermedades autoinmunes activas, trastornos de ansiedad clínica diagnosticada, embarazo o cualquier condición que requiera supervisión médica constante."
        : "Internal Alchemy protocols — intense breathing, isometric tension, breath retention, and cold exposure — are designed for biological systems with no active medical conditions. They are not suitable for individuals with severe cardiac conditions, active autoimmune diseases, diagnosed clinical anxiety disorders, pregnancy, or any condition requiring constant medical supervision."
    },
    {
      icon: "🧠",
      color: colors.gold,
      title: isEs ? "Tú eres el arquitecto de tu biología" : "You are the architect of your biology",
      body: isEs
        ? "RTG no es un médico ni un terapeuta. Es un sistema de herramientas filosóficas, somáticas y cognitivas para personas que ya conocen su cuerpo y toman decisiones informadas. Consulta a un profesional de salud antes de implementar cualquier protocolo si tienes dudas sobre tu condición física actual."
        : "RTG is not a doctor or therapist. It is a system of philosophical, somatic, and cognitive tools for individuals who know their bodies and make informed choices. Consult a healthcare professional before implementing any protocol if you have doubts about your current physical condition."
    },
    {
      icon: "⚡",
      color: colors.green,
      title: isEs ? "El orden importa — primero la base, luego la optimización" : "Order matters — base first, then optimization",
      body: isEs
        ? "No se trata de empujar el sistema al límite desde el día uno. Si sientes mareo, presión en el pecho, hormigueo intenso o cualquier incomodidad aguda durante un protocolo, detente inmediatamente. Tu cuerpo siempre tiene razón. El sistema se adapta a ti, nunca al revés."
        : "It is not about pushing your system to the limit from day one. If you feel dizziness, chest tightness, intense tingling, or any acute discomfort during a protocol, stop immediately. Your body is always right. The system adapts to you, never the other way around."
    },
    {
      icon: "🔒",
      color: colors.gold,
      title: isEs ? "Responsabilidad soberana" : "Sovereign responsibility",
      body: isEs
        ? "Al continuar, reconoces que el uso de estos protocolos es una decisión completamente tuya. RTG y su creador no asumen responsabilidad por el uso indebido de las herramientas aquí presentadas. La precisión biológica exige que quien la usa sepa lo que está haciendo."
        : "By continuing, you acknowledge that using these protocols is entirely your decision. RTG and its creator assume no liability for the misuse of the tools presented here. Biological precision demands that the user knows what they are doing."
    }
  ];

  const [scrolled, setScrolled] = useState(false);
  const [checked, setChecked] = useState(false);
  const scrollRef = useRef(null);

  // Check if content is short enough to not need scrolling
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (el.scrollHeight <= el.clientHeight + 10) {
      setScrolled(true);
    }
  }, []);

  function handleScroll() {
    const el = scrollRef.current;
    if (!el) return;
    const atBottom = el.scrollHeight - el.scrollTop <= el.clientHeight + 60;
    if (atBottom) setScrolled(true);
  }

  const canConfirm = scrolled;
  const canAccept  = scrolled && checked;

  const btnLabel = !scrolled
    ? (isEs ? "↓  Lee el manifiesto completo primero" : "↓ Read the full manifest first")
    : !checked
    ? (isEs ? "Confirma tu responsabilidad soberana" : "Confirm your sovereign responsibility")
    : (isEs ? "⚔️  Acceder a los Protocolos Avanzados" : "⚔️ Access Advanced Protocols");

  return (
    <div style={{
      position: "fixed", inset: 0,
      background: colors.void,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "'DM Sans', system-ui, sans-serif",
      color: colors.white,
      padding: "24px 20px",
      zIndex: 9000,
      overflow: "hidden",
    }}>

      {/* ── HEADER ── */}
      <div style={{ maxWidth: 520, width: "100%", marginBottom: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <div style={{
            fontSize: 9, letterSpacing: "0.35em",
            color: `${colors.alert}bb`, textTransform: "uppercase",
            fontFamily: "var(--font-mono)",
          }}>
            {isEs ? "PROTOCOLO AVANZADO — LECTURA OBLIGATORIA" : "ADVANCED PROTOCOL — REQUIRED READING"}
          </div>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              aria-label={isEs ? "Volver al Tracker" : "Back to Tracker"}
              style={{
                background: "rgba(255,255,255,0.06)",
                border: `1px solid ${colors.border}`,
                borderRadius: 99,
                padding: "6px 12px",
                color: colors.white,
                fontSize: 11,
                fontWeight: 800,
                cursor: "pointer",
                minHeight: 34,
              }}
            >
              {isEs ? "← Volver" : "← Back"}
            </button>
          )}
        </div>
        <h2 style={{
          fontFamily: "var(--font-ui)",
          fontSize: "1.35rem", fontWeight: 800,
          color: colors.goldL, margin: "0 0 6px",
          letterSpacing: "0.03em",
          textTransform: "uppercase"
        }}>
          {isEs ? "Manifiesto de Salud" : "Health Manifest"}
        </h2>
        <p style={{ fontSize: 12, color: colors.dim, lineHeight: 1.65, margin: 0, fontFamily: "var(--font-ui)" }}>
          {isEs 
            ? "Antes de acceder a los protocolos somáticos avanzados, lee esto completo. No es un trámite legal — es una declaración de respeto hacia tu biología."
            : "Before accessing advanced somatic protocols, read this completely. It is not a legal chore — it is a statement of respect for your biology."}
        </p>
      </div>

      {/* ── SCROLLABLE CONTENT ── */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        style={{
          maxWidth: 520, width: "100%",
          maxHeight: "48vh",
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: 8,
          paddingRight: 2,
        }}
      >
        {clauses.map((cl, i) => (
          <div key={i} style={{
            background: colors.card,
            border: `1px solid ${cl.color}22`,
            borderLeft: `3px solid ${cl.color}`,
            borderRadius: 10,
            padding: "12px 14px",
          }}>
            <div style={{
              display: "flex", alignItems: "center",
              gap: 8, marginBottom: 6,
            }}>
              <span style={{ fontSize: 16 }}>{cl.icon}</span>
              <span style={{
                fontFamily: "var(--font-ui)",
                fontSize: "0.72rem", fontWeight: 700,
                color: cl.color, letterSpacing: "0.04em",
                textTransform: "uppercase"
              }}>
                {cl.title}
              </span>
            </div>
            <p style={{
              fontSize: 11, color: colors.whiteSoft,
              lineHeight: 1.72, margin: 0,
            }}>
              {cl.body}
            </p>
          </div>
        ))}

        {/* Quote */}
        <div style={{
          background: `${colors.gold}08`,
          border: `1px solid ${colors.gold}25`,
          borderRadius: 10,
          padding: "12px 14px",
          textAlign: "center",
        }}>
          <p style={{
            fontSize: 11, color: `${colors.gold}CC`,
            fontStyle: "italic", lineHeight: 1.75, margin: 0,
          }}>
            {isEs 
              ? '"La energía es un capital biológico que se acumula con disciplina, se protege con estructura física y se invierte con intención letal."'
              : '"Energy is biological capital accumulated through discipline, protected by physical structure, and invested with lethal intent."'}
          </p>
          <div style={{
            fontSize: 8, color: colors.dim,
            letterSpacing: "0.15em", textTransform: "uppercase",
            marginTop: 6, fontFamily: "var(--font-mono)",
          }}>
            {isEs ? "El Código del Arquitecto" : "The Architect's Code"}
          </div>
        </div>

        {/* Scroll hint */}
        {!scrolled && (
          <div style={{
            textAlign: "center",
            fontSize: 10, color: `${colors.gold}55`,
            letterSpacing: "0.15em", textTransform: "uppercase",
            fontFamily: "var(--font-mono)", paddingBottom: 2,
          }}>
            {isEs ? "↓ sigue leyendo" : "↓ keep reading"}
          </div>
        )}
      </div>

      {/* ── CHECKBOX + CTA ── */}
      <div style={{ maxWidth: 520, width: "100%", marginTop: 14 }}>

        {/* Checkbox row */}
        <div
          onClick={() => canConfirm && setChecked(v => !v)}
          style={{
            display: "flex", gap: 10, alignItems: "flex-start",
            cursor: canConfirm ? "pointer" : "default",
            opacity: canConfirm ? 1 : 0.4,
            marginBottom: 12,
            padding: "10px 12px",
            background: checked ? `${colors.green}08` : "rgba(255,255,255,0.02)",
            border: `1px solid ${checked ? colors.green + "35" : colors.border}`,
            borderRadius: 8,
            transition: "all 0.2s",
          }}
        >
          {/* Box */}
          <div style={{
            width: 18, height: 18, borderRadius: 4,
            border: `1.5px solid ${checked ? colors.green : colors.border}`,
            background: checked ? colors.green : "transparent",
            display: "flex", alignItems: "center",
            justifyContent: "center",
            flexShrink: 0, marginTop: 1,
            transition: "all 0.2s",
          }}>
            {checked && (
              <span style={{ fontSize: 10, color: colors.void, fontWeight: 900 }}>✓</span>
            )}
          </div>
          <span style={{
            fontSize: 11.5,
            color: checked ? colors.white : colors.dim,
            lineHeight: 1.6,
          }}>
            {isEs 
              ? "Confirmo que soy mayor de edad, que mi estado de salud es apto para estos protocolos y que asumo plena responsabilidad soberana sobre el uso de estas herramientas."
              : "I confirm that I am of legal age, my health is suitable for these protocols, and I assume full sovereign responsibility for using these tools."}
          </span>
        </div>

        {/* Main button */}
        <button
          onClick={() => canAccept && onAccept()}
          style={{
            width: "100%",
            padding: "12px",
            background: canAccept
              ? `linear-gradient(135deg, ${colors.gold}, ${colors.goldD})`
              : "rgba(255,255,255,0.04)",
            border: `1px solid ${canAccept ? "transparent" : colors.border}`,
            borderRadius: 10,
            color: canAccept ? colors.void : colors.dim,
            fontSize: 12, fontWeight: 800,
            fontFamily: "var(--font-ui)",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            cursor: canAccept ? "pointer" : "not-allowed",
            boxShadow: canAccept ? `0 6px 20px ${colors.gold}28` : "none",
            transition: "all 0.3s",
          }}
        >
          {btnLabel}
        </button>

        <div style={{
          textAlign: "center",
          fontSize: 9, color: `${colors.dim}70`,
          letterSpacing: "0.12em", textTransform: "uppercase",
          fontFamily: "var(--font-mono)", marginTop: 8,
        }}>
          {isEs ? "Solo se muestra una vez · guardado localmente" : "Shown only once • saved locally"}
        </div>
      </div>
    </div>
  );
}
