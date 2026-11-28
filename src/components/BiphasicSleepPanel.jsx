// src/components/BiphasicSleepPanel.jsx — Protocolo de Sueño Bifásico (Segmentado)
import React, { useState } from 'react';
import { Moon, AlertTriangle, CheckCircle2, Clock, ChevronDown, ChevronUp, Download } from 'lucide-react';
import { useRTGStore } from '../store/useRTGStore.js';
import { getTodayKey } from '../hooks/useLocalStorage.js';
import {
  BIPHASIC_PROTOCOL_JSON,
  PHASE2_STEPS,
  getBiphasicSchedule,
  evaluateBiphasicStatus
} from '../utils/biphasicSleepEngine.js';

const AWAKE_ACTIVITIES_ES = [
  'Meditación o respiración (10 min)',
  'Gratitud: 3 cosas por escrito',
  'Diario o escritura libre',
  'Planear proyectos de forma ligera (ideas, no ejecución)',
  'Lectura en papel'
];

export default function BiphasicSleepPanel({ lang = 'es' }) {
  const isEs = !lang.startsWith('en');
  const biphasicState = useRTGStore(s => s.biphasicState) || { active: false, phaseId: 'baseline', phase2Step: 0, logs: {} };
  const updateBiphasicState = useRTGStore(s => s.updateBiphasicState);
  const saveBiphasicDayLog = useRTGStore(s => s.saveBiphasicDayLog);

  const [expandedEvidence, setExpandedEvidence] = useState(false);
  const todayDateStr = getTodayKey().replace('rtg_day_', '');
  const todayLog = biphasicState.logs?.[todayDateStr] || {
    bedtime: '22:00',
    awake_hour_done: false,
    awake_activity: '',
    wake_time: '06:00',
    total_sleep: 7,
    energy: 4,
    screens_off: false,
    dim_light: false,
    morning_light: false,
    no_caffeine_after_14: false,
    no_alcohol: true,
    same_schedule_weekend: false,
    drowsy_driving: false,
    night_anxiety: false
  };

  const schedule = getBiphasicSchedule(biphasicState.phaseId || 'baseline', biphasicState.phase2Step || 0);
  const statusEval = evaluateBiphasicStatus(biphasicState.logs || {}, todayDateStr);

  const patchToday = (patch) => {
    saveBiphasicDayLog(todayDateStr, { ...todayLog, ...patch });
  };

  const handleExportProtocolJson = () => {
    const payload = {
      ...BIPHASIC_PROTOCOL_JSON,
      user_state: biphasicState
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rtg-sueno-bifasico-${todayDateStr}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{
      background: 'var(--black-card)',
      border: '1px solid rgba(212,168,83,0.28)',
      borderRadius: '20px',
      padding: '20px',
      display: 'flex',
      flexDirection: 'column',
      gap: '14px'
    }}>
      {/* Cabecera + Toggle Activar/Pausar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <Moon size={18} color="var(--gold-mid)" />
            <h3 style={{ margin: 0, fontSize: '0.86rem', fontWeight: 900, color: 'var(--gold-light)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {isEs ? 'Protocolo: Sueño Bifásico (Segmentado)' : 'Biphasic (Segmented) Sleep Protocol'}
            </h3>
          </div>
          <p style={{ margin: 0, fontSize: '0.68rem', color: 'var(--white-dim)', lineHeight: 1.4 }}>
            {isEs
              ? 'Regla de oro: el total dormido debe ser ≥ 7 h. Dividir el sueño no sustituye las horas. Prueba de 5–6 semanas (22:00–06:00 → 21:00–05:00).'
              : 'Golden rule: total sleep must be ≥ 7 h. Splitting sleep never replaces total hours. 5–6 week progressive trial.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => updateBiphasicState({ active: !biphasicState.active, pausedReason: null })}
          style={{
            minHeight: '36px',
            padding: '6px 12px',
            borderRadius: '99px',
            border: biphasicState.active ? '1px solid #34D399' : '1px solid var(--gold-mid)',
            background: biphasicState.active ? 'rgba(52,211,153,0.14)' : 'rgba(212,168,83,0.1)',
            color: biphasicState.active ? '#34D399' : 'var(--gold-light)',
            fontSize: '0.64rem',
            fontWeight: 900,
            cursor: 'pointer',
            whiteSpace: 'nowrap'
          }}
        >
          {biphasicState.active ? (isEs ? 'ACTIVO · PAUSAR' : 'ACTIVE · PAUSE') : (isEs ? 'ACTIVAR PROTOCOLO' : 'START PROTOCOL')}
        </button>
      </div>

      {/* Alertas de Pausa Inmediata */}
      {statusEval.pauseAlerts.length > 0 && (
        <div role="alert" style={{ background: 'rgba(239,68,68,0.1)', border: '1.5px solid #EF4444', borderRadius: '12px', padding: '12px', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
          <AlertTriangle size={18} color="#EF4444" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div style={{ fontSize: '0.7rem', color: '#FCA5A5', lineHeight: 1.45 }}>
            <strong style={{ display: 'block', marginBottom: '3px', color: '#FECACA' }}>
              {isEs ? 'REGLA DE PAUSA INMEDIATA ACTIVADA' : 'IMMEDIATE PAUSE RULE TRIGGERED'}
            </strong>
            {statusEval.pauseAlerts.includes('sleep_lt_6_5_3days') && (
              <p style={{ margin: '0 0 4px' }}>• {isEs ? 'Promedio < 6.5 h durante 3 días seguidos: pausa y vuelve a dormir de corrido.' : 'Average < 6.5 h for 3 consecutive days: pause and return to continuous sleep.'}</p>
            )}
            {statusEval.pauseAlerts.includes('energy_lte_2_3days') && (
              <p style={{ margin: '0 0 4px' }}>• {isEs ? 'Energía ≤ 2/5 durante 3 días seguidos: pausa el protocolo.' : 'Daytime energy ≤ 2/5 for 3 consecutive days: pause the protocol.'}</p>
            )}
            {statusEval.pauseAlerts.includes('safety_red_flag') && (
              <p style={{ margin: 0 }}>• {isEs ? 'Somnolencia al manejar o ansiedad/rumiación nocturna fuerte: detén el protocolo y consulta a un médico.' : 'Drowsy driving or strong night anxiety detected: stop immediately and consult a physician.'}</p>
            )}
          </div>
        </div>
      )}

      {biphasicState.active && (
        <>
          {/* Selector de Fases (sin mezclar Fase 1 y Fase 2) */}
          <div>
            <span style={{ fontSize: '0.6rem', fontWeight: 800, color: 'var(--gold-mid)', letterSpacing: '0.08em', display: 'block', marginBottom: '6px' }}>
              1. {isEs ? 'FASE ACTUAL (NO HAGAS FASE 1 Y FASE 2 A LA VEZ)' : 'CURRENT PHASE (DO NOT MIX PHASE 1 & 2)'}
            </span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
              {[
                { id: 'baseline', label: isEs ? '0. Base (3d)' : '0. Base' },
                { id: 'fase1', label: isEs ? '1. 22–06h' : '1. 22–06h' },
                { id: 'fase2', label: isEs ? '2. Adelanto' : '2. Shift' },
                { id: 'fase3', label: isEs ? '3. 21–05h' : '3. 21–05h' }
              ].map(ph => (
                <button
                  key={ph.id}
                  type="button"
                  onClick={() => updateBiphasicState({ phaseId: ph.id })}
                  style={{
                    minHeight: '36px',
                    borderRadius: '8px',
                    border: biphasicState.phaseId === ph.id ? '1px solid var(--gold-mid)' : '1px solid var(--black-border)',
                    background: biphasicState.phaseId === ph.id ? 'var(--gold-gradient)' : 'rgba(255,255,255,0.02)',
                    color: biphasicState.phaseId === ph.id ? '#000' : 'var(--white-dim)',
                    fontSize: '0.62rem',
                    fontWeight: 800,
                    cursor: 'pointer'
                  }}
                >
                  {ph.label}
                </button>
              ))}
            </div>
          </div>

          {/* Selector de Paso en Fase 2 (15 min cada 2-3 días solo si sueño >= 7h y energía >= 3) */}
          {biphasicState.phaseId === 'fase2' && (
            <div style={{ background: 'rgba(212,168,83,0.05)', border: '1px solid rgba(212,168,83,0.2)', borderRadius: '12px', padding: '10px 12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.62rem', fontWeight: 800, color: 'var(--gold-light)' }}>
                  {isEs ? 'Pasos de adelanto (−15 min cada 2–3 días)' : '15-min Shift Steps'}
                </span>
                <span style={{ fontSize: '0.58rem', color: statusEval.canAdvancePhase2Step ? '#34D399' : '#FBBF24', fontWeight: 700 }}>
                  {statusEval.canAdvancePhase2Step
                    ? (isEs ? '✓ Listo para avanzar (≥7h y energía ≥3)' : '✓ Ready to advance')
                    : (isEs ? 'Mantén ≥7h y energía ≥3 por 2–3 días antes de subir' : 'Hold ≥7h & energy ≥3 for 2–3d')}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '6px', overflowX: 'auto' }}>
                {PHASE2_STEPS.map(st => {
                  const currentStep = biphasicState.phase2Step || 0;
                  const lockedForward = st.step > currentStep + 1 || (st.step === currentStep + 1 && !statusEval.canAdvancePhase2Step);
                  return (
                    <button
                      key={st.step}
                      type="button"
                      disabled={lockedForward}
                      onClick={() => updateBiphasicState({ phase2Step: st.step })}
                      style={{
                        flex: 1,
                        minHeight: '34px',
                        padding: '4px 6px',
                        borderRadius: '8px',
                        border: currentStep === st.step ? '1px solid var(--gold-mid)' : '1px solid var(--black-border)',
                        background: currentStep === st.step ? 'rgba(212,168,83,0.2)' : 'var(--black-void)',
                        color: lockedForward ? '#555' : 'var(--white-soft)',
                        fontSize: '0.58rem',
                        fontWeight: 700,
                        cursor: lockedForward ? 'not-allowed' : 'pointer'
                      }}
                    >
                      P{st.step}: {st.sleep1Start}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Bloques de Horario + Recordatorios de la Fase */}
          {schedule.blocks.length > 0 ? (
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--black-border)', borderRadius: '12px', padding: '12px' }}>
              <p style={{ margin: '0 0 8px', fontSize: '0.66rem', fontWeight: 800, color: 'var(--gold-light)' }}>
                {isEs ? schedule.labelEs : schedule.labelEn}
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', marginBottom: '10px' }}>
                {schedule.blocks.map(b => (
                  <div key={b.type} style={{ padding: '8px', borderRadius: '8px', background: b.type === 'awake' ? 'rgba(212,168,83,0.08)' : 'rgba(96,165,250,0.08)', border: '1px solid rgba(255,255,255,0.05)', textAlign: 'center' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', fontWeight: 800, color: '#fff', display: 'block' }}>
                      {b.start}–{b.end}
                    </span>
                    <span style={{ fontSize: '0.55rem', color: 'var(--white-dim)' }}>
                      {isEs ? b.labelEs : b.labelEn}
                    </span>
                  </div>
                ))}
              </div>
              <p style={{ margin: '0 0 6px', fontSize: '0.58rem', color: 'var(--white-dim)' }}>
                {isEs
                  ? '💡 Si te notas cansado de día, alarga el segundo sueño 30 min (ej. hasta 06:30 en Fase 1) y no más. En la hora despierta: luz cálida tenue, sin pantallas, sin reloj; si no vuelve el sueño, descansa con ojos cerrados sin trabajar.'
                  : '💡 If tired during the day, extend second sleep by 30 min max. Awake hour: dim warm light, no screens, no clock.'}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                {schedule.reminders.map(r => (
                  <span key={r.time} style={{ fontSize: '0.55rem', background: 'var(--black-void)', border: '1px solid var(--black-border)', padding: '3px 7px', borderRadius: '6px', color: 'var(--white-soft)' }}>
                    <strong style={{ color: 'var(--gold-mid)' }}>{r.time}</strong> {isEs ? r.textEs : r.textEn}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--black-border)', borderRadius: '12px', padding: '12px', fontSize: '0.68rem', color: 'var(--white-soft)' }}>
              {isEs
                ? 'Fase 0 (Días 1–3): Registra abajo tu sueño actual durante 3 días sin cambiar nada para establecer tu línea base.'
                : 'Phase 0 (Days 1–3): Log your current natural sleep for 3 days without changing anything yet.'}
            </div>
          )}

          {/* Registro Diario de los 12 Hábitos del Protocolo */}
          <div style={{ background: 'rgba(255,255,255,0.015)', border: '1px solid var(--black-border)', borderRadius: '12px', padding: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <span style={{ fontSize: '0.62rem', fontWeight: 900, color: 'var(--gold-mid)', letterSpacing: '0.08em' }}>
              3. {isEs ? `REGISTRO DIARIO (${todayDateStr})` : `DAILY LOG (${todayDateStr})`}
            </span>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
              <div>
                <label style={{ fontSize: '0.55rem', color: 'var(--white-dim)', display: 'block', marginBottom: '3px' }}>
                  {isEs ? 'Acostarse' : 'Bedtime'}
                </label>
                <input
                  type="time"
                  value={todayLog.bedtime || '22:00'}
                  onChange={e => patchToday({ bedtime: e.target.value })}
                  className="input-luxury"
                  style={{ padding: '6px', fontSize: '0.72rem' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.55rem', color: 'var(--white-dim)', display: 'block', marginBottom: '3px' }}>
                  {isEs ? 'Levantarse' : 'Wake time'}
                </label>
                <input
                  type="time"
                  value={todayLog.wake_time || '06:00'}
                  onChange={e => patchToday({ wake_time: e.target.value })}
                  className="input-luxury"
                  style={{ padding: '6px', fontSize: '0.72rem' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.55rem', color: Number(todayLog.total_sleep) >= 7 ? '#34D399' : '#FB7185', display: 'block', marginBottom: '3px', fontWeight: 700 }}>
                  {isEs ? 'Total dormido (≥7h)' : 'Total sleep (≥7h)'}
                </label>
                <input
                  type="number"
                  step="0.25"
                  min="0"
                  max="14"
                  value={todayLog.total_sleep ?? 7}
                  onChange={e => patchToday({ total_sleep: Number(e.target.value) })}
                  className="input-luxury"
                  style={{ padding: '6px', fontSize: '0.72rem' }}
                />
              </div>
            </div>

            {/* Energía diurna 1-5 */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.65rem', color: 'var(--white-soft)', fontWeight: 700 }}>
                {isEs ? 'Energía diurna (meta ≥ 3/5):' : 'Daytime energy (goal ≥ 3/5):'}
              </span>
              <div style={{ display: 'flex', gap: '5px' }}>
                {[1, 2, 3, 4, 5].map(v => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => patchToday({ energy: v })}
                    style={{
                      minWidth: '34px',
                      minHeight: '34px',
                      borderRadius: '8px',
                      border: Number(todayLog.energy) === v ? '1px solid var(--gold-mid)' : '1px solid var(--black-border)',
                      background: Number(todayLog.energy) === v ? 'var(--gold-gradient)' : 'var(--black-void)',
                      color: Number(todayLog.energy) === v ? '#000' : 'var(--white-soft)',
                      fontWeight: 800,
                      fontSize: '0.72rem',
                      cursor: 'pointer'
                    }}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            {/* Actividad de la hora despierta */}
            <div>
              <label style={{ fontSize: '0.58rem', color: 'var(--white-dim)', display: 'block', marginBottom: '4px' }}>
                {isEs ? 'Actividad en la hora despierta (sin pantallas ni correo):' : 'Awake hour activity (screen-free):'}
              </label>
              <input
                type="text"
                list="biphasic-awake-suggestions"
                value={todayLog.awake_activity || ''}
                onChange={e => patchToday({ awake_activity: e.target.value })}
                placeholder={isEs ? 'Ej: Lectura en papel + 3 gratitudes por escrito' : 'E.g., Paper reading + 10 min breathwork'}
                className="input-luxury"
                style={{ fontSize: '0.68rem', padding: '7px 10px' }}
              />
              <datalist id="biphasic-awake-suggestions">
                {AWAKE_ACTIVITIES_ES.map(act => <option key={act} value={act} />)}
              </datalist>
            </div>

            {/* Checks de higiene circadiana */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
              {[
                { key: 'awake_hour_done', label: isEs ? 'Hora despierta tranquila' : 'Calm awake hour' },
                { key: 'screens_off', label: isEs ? 'Sin pantallas 1–2h antes' : 'Screens off 1–2h prior' },
                { key: 'dim_light', label: isEs ? 'Luz tenue nocturna' : 'Dim night light' },
                { key: 'morning_light', label: isEs ? 'Luz natural al despertar' : 'Morning bright light' },
                { key: 'no_caffeine_after_14', label: isEs ? 'Sin cafeína tras 14:00' : 'No caffeine after 14:00' },
                { key: 'no_alcohol', label: isEs ? 'Sin alcohol' : 'No alcohol' },
                { key: 'same_schedule_weekend', label: isEs ? 'Mismo horario fin de sem.' : 'Same weekend schedule' }
              ].map(item => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => patchToday({ [item.key]: !todayLog[item.key] })}
                  style={{
                    minHeight: '36px',
                    padding: '6px 8px',
                    borderRadius: '8px',
                    border: todayLog[item.key] ? '1px solid rgba(52,211,153,0.45)' : '1px solid var(--black-border)',
                    background: todayLog[item.key] ? 'rgba(52,211,153,0.1)' : 'var(--black-void)',
                    color: todayLog[item.key] ? '#34D399' : 'var(--white-dim)',
                    fontSize: '0.6rem',
                    fontWeight: 700,
                    textAlign: 'left',
                    cursor: 'pointer'
                  }}
                >
                  {todayLog[item.key] ? '✓ ' : '○ '} {item.label}
                </button>
              ))}
            </div>

            {/* Banderas rojas médicas */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', paddingTop: '4px', borderTop: '1px solid var(--black-border)' }}>
              <button
                type="button"
                onClick={() => patchToday({ drowsy_driving: !todayLog.drowsy_driving })}
                style={{ minHeight: '32px', padding: '4px 8px', borderRadius: '6px', border: '1px solid rgba(239,68,68,0.35)', background: todayLog.drowsy_driving ? 'rgba(239,68,68,0.2)' : 'transparent', color: '#FCA5A5', fontSize: '0.58rem', cursor: 'pointer' }}
              >
                {todayLog.drowsy_driving ? '⚠️ ' : ''}{isEs ? 'Somnolencia al conducir' : 'Drowsy driving'}
              </button>
              <button
                type="button"
                onClick={() => patchToday({ night_anxiety: !todayLog.night_anxiety })}
                style={{ minHeight: '32px', padding: '4px 8px', borderRadius: '6px', border: '1px solid rgba(239,68,68,0.35)', background: todayLog.night_anxiety ? 'rgba(239,68,68,0.2)' : 'transparent', color: '#FCA5A5', fontSize: '0.58rem', cursor: 'pointer' }}
              >
                {todayLog.night_anxiety ? '⚠️ ' : ''}{isEs ? 'Ansiedad / rumiación nocturna' : 'Strong night anxiety'}
              </button>
            </div>
          </div>

          {/* Revisión Semanal Automática */}
          <div style={{ background: 'rgba(96,165,250,0.05)', border: '1px solid rgba(96,165,250,0.25)', borderRadius: '12px', padding: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <span style={{ fontSize: '0.62rem', fontWeight: 900, color: '#60A5FA', letterSpacing: '0.08em' }}>
                5. {isEs ? 'REVISIÓN SEMANAL (ÚLTIMOS 7 DÍAS)' : 'WEEKLY REVIEW (LAST 7 DAYS)'}
              </span>
              <button
                type="button"
                onClick={handleExportProtocolJson}
                style={{ background: 'none', border: '1px solid rgba(96,165,250,0.35)', borderRadius: '6px', padding: '3px 8px', color: '#93C5FD', fontSize: '0.58rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
              >
                <Download size={11} /> JSON
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px', textAlign: 'center', marginBottom: '8px' }}>
              <div>
                <span style={{ fontSize: '0.5rem', color: 'var(--white-dim)', display: 'block' }}>{isEs ? 'PROM. SUEÑO' : 'AVG SLEEP'}</span>
                <strong style={{ fontSize: '0.8rem', color: statusEval.avgSleep7 >= 7 ? '#34D399' : '#FBBF24' }}>{statusEval.avgSleep7 || '—'}h</strong>
              </div>
              <div>
                <span style={{ fontSize: '0.5rem', color: 'var(--white-dim)', display: 'block' }}>{isEs ? 'VARIACIÓN' : 'VARIANCE'}</span>
                <strong style={{ fontSize: '0.8rem', color: statusEval.bedtimeVariationMin <= 30 ? '#34D399' : '#FBBF24' }}>±{statusEval.bedtimeVariationMin}m</strong>
              </div>
              <div>
                <span style={{ fontSize: '0.5rem', color: 'var(--white-dim)', display: 'block' }}>{isEs ? 'ENERGÍA' : 'ENERGY'}</span>
                <strong style={{ fontSize: '0.8rem', color: statusEval.avgEnergy7 >= 3 ? '#34D399' : '#FB7185' }}>{statusEval.avgEnergy7 || '—'}/5</strong>
              </div>
              <div>
                <span style={{ fontSize: '0.5rem', color: 'var(--white-dim)', display: 'block' }}>{isEs ? 'H. DESPIERTA' : 'AWAKE HR'}</span>
                <strong style={{ fontSize: '0.8rem', color: 'var(--gold-light)' }}>{statusEval.awakeDays7}d</strong>
              </div>
            </div>
            <p style={{ margin: 0, fontSize: '0.66rem', color: 'var(--white-soft)' }}>
              <strong>{isEs ? 'Recomendación semanal:' : 'Decision:'}</strong>{' '}
              {statusEval.weeklyDecision === 'continue_or_advance' && (isEs ? 'Promedio ≥ 7 h y energía ≥ 3 → puedes continuar o pasar al siguiente paso.' : 'Avg ≥ 7h & energy ≥ 3 → continue or advance.')}
              {statusEval.weeklyDecision === 'extend_30m_or_repeat' && (isEs ? 'Promedio entre 6 y 7 h → alarga la ventana 30 min o repite el paso actual.' : 'Avg 6–7h → extend window 30 min or repeat step.')}
              {statusEval.weeklyDecision === 'pause_immediately' && (isEs ? 'Pausar inmediatamente y volver al sueño continuo.' : 'Pause immediately and revert to continuous sleep.')}
              {statusEval.weeklyDecision === 'pause_and_monophasic' && (isEs ? 'Sueño insuficiente (<6h) → volver al sueño continuo.' : 'Insufficient sleep → revert to monophasic sleep.')}
              {statusEval.weeklyDecision === 'collect_more_data' && (isEs ? 'Registra al menos 3 noches para calcular decisión semanal.' : 'Log at least 3 nights for weekly guidance.')}
            </p>
          </div>

          {/* Notas honestas de evidencia científica */}
          <button
            type="button"
            onClick={() => setExpandedEvidence(!expandedEvidence)}
            style={{ background: 'none', border: 'none', color: 'var(--white-dim)', fontSize: '0.62rem', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0' }}
          >
            <span>📚 {isEs ? 'Notas de evidencia y advertencias médicas (Ekirch, Wehr 1992)' : 'Evidence notes & medical disclaimer'}</span>
            {expandedEvidence ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          {expandedEvidence && (
            <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '0.63rem', color: 'var(--white-dim)', lineHeight: 1.45 }}>
              <li>{isEs ? 'Roger Ekirch documentó el "primer y segundo sueño" en la Europa preindustrial (no hay evidencia de que fuera el patrón de hace 200 000 años).' : 'Roger Ekirch documented first and second sleep in pre-industrial Europe.'}</li>
              <li>{isEs ? 'Thomas Wehr (1992) observó que con fotoperiodo corto (10 h de luz) adultos sanos dividieron el sueño en dos bloques.' : 'Thomas Wehr (1992) showed segmented sleep under 10h light photoperiods.'}</li>
              <li>{isEs ? 'No existen ensayos controlados a largo plazo que demuestren superioridad frente al sueño continuo; importan la duración total (7–9 h) y la constancia.' : 'No long-term controlled trials compare segmented vs continuous sleep health; total duration (7–9h) and consistency matter most.'}</li>
              <li>{isEs ? 'No iniciar si ya tenías insomnio, ansiedad o trastorno del sueño. No sustituye criterio médico.' : 'Do not start if you have pre-existing insomnia, anxiety, or sleep disorders. Not medical advice.'}</li>
            </ul>
          )}
        </>
      )}
    </div>
  );
}
