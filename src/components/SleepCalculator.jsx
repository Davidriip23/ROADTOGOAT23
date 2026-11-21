// SleepCalculator.jsx — Calculadora Circadiana de Ciclos de Sueño (90 Minutos)
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Timer, Clock, Moon, Sparkles } from 'lucide-react';
import { t } from '../data/translations.js';

export default function SleepCalculator({ lang }) {
  const txt = t(lang, 'subconsciente');
  
  // Default wake up time: 06:00 AM
  const [wakeHour, setWakeHour] = useState('06');
  const [wakeMinute, setWakeMinute] = useState('00');
  const [wakeAmPm, setWakeAmPm] = useState('AM');
  const [bedTimes, setBedTimes] = useState([]);
  const [wakeTimesFromNow, setWakeTimesFromNow] = useState([]);
  const [isNearBedtime, setIsNearBedtime] = useState(false);
  const [activeBedtime, setActiveBedtime] = useState(null);

  // Calculate bedtimes based on wake up time
  const calculateBedTimes = () => {
    let hour = parseInt(wakeHour);
    const minute = parseInt(wakeMinute);
    
    if (wakeAmPm === 'PM' && hour !== 12) hour += 12;
    if (wakeAmPm === 'AM' && hour === 12) hour = 0;

    const wakeDate = new Date();
    wakeDate.setHours(hour, minute, 0, 0);

    // If wake time is earlier than now, assume it's for tomorrow
    if (wakeDate < new Date()) {
      wakeDate.setDate(wakeDate.getDate() + 1);
    }

    const cycles = [6, 5, 4, 3]; // 9h, 7.5h, 6h, 4.5h
    const calculated = cycles.map(c => {
      const time = new Date(wakeDate.getTime());
      // Subtract (c * 90) minutes, plus 14 minutes average to fall asleep
      time.setMinutes(time.getMinutes() - (c * 90) - 14);

      const satsStart = new Date(time.getTime());
      satsStart.setMinutes(satsStart.getMinutes() - 15);

      return {
        cycles: c,
        hours: (c * 1.5).toFixed(1),
        timeDate: time,
        satsStartStr: satsStart.toLocaleTimeString(lang.startsWith('es') ? 'es-CO' : 'en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true
        }),
        timeStr: time.toLocaleTimeString(lang.startsWith('es') ? 'es-CO' : 'en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true
        })
      };
    });

    setBedTimes(calculated);
  };

  // Calculate wakeup times if going to sleep right now
  const calculateWakeUpTimesFromNow = () => {
    const now = new Date();
    // Add 14 minutes average to fall asleep
    now.setMinutes(now.getMinutes() + 14);

    const cycles = [3, 4, 5, 6]; // 4.5h, 6h, 7.5h, 9h
    const calculated = cycles.map(c => {
      const time = new Date(now.getTime());
      time.setMinutes(time.getMinutes() + (c * 90));

      return {
        cycles: c,
        hours: (c * 1.5).toFixed(1),
        timeStr: time.toLocaleTimeString(lang.startsWith('es') ? 'es-CO' : 'en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true
        })
      };
    });

    setWakeTimesFromNow(calculated);
  };

  useEffect(() => {
    calculateBedTimes();
    calculateWakeUpTimesFromNow();
    
    // Refresh "now" calculation every minute
    const interval = setInterval(calculateWakeUpTimesFromNow, 60000);
    return () => clearInterval(interval);
  }, [wakeHour, wakeMinute, wakeAmPm]);

  useEffect(() => {
    if (bedTimes.length === 0) return;
    
    const checkBedtimeProximity = () => {
      const now = new Date();
      let foundNear = false;
      let targetBt = null;

      for (let bt of bedTimes) {
        if (!bt.timeDate) continue;
        const btDate = new Date(bt.timeDate.getTime());
        const diffMs = btDate.getTime() - now.getTime();
        const diffMin = diffMs / 60000;

        if (diffMin > 0 && diffMin <= 30) {
          foundNear = true;
          targetBt = bt;
          break;
        }
      }

      setIsNearBedtime(foundNear);
      setActiveBedtime(targetBt);
    };

    checkBedtimeProximity();
    const interval = setInterval(checkBedtimeProximity, 30000);
    return () => clearInterval(interval);
  }, [bedTimes]);

  return (
    <div style={{
      background: 'var(--black-card)',
      border: '1px solid var(--black-border)',
      borderRadius: '20px',
      padding: '20px',
      boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
        <Timer size={18} color="var(--gold-mid)" />
        <h3 style={{ fontSize: '0.88rem', fontWeight: 900, color: 'var(--gold-light)', letterSpacing: '0.05em', margin: 0, textTransform: 'uppercase' }}>
          {txt.sleep_calc_title}
        </h3>
      </div>

      <p style={{ fontSize: '0.68rem', color: 'var(--white-dim)', lineHeight: 1.4, margin: '0 0 20px' }}>
        {txt.sleep_calc_desc}
      </p>

      {/* ALERTA DE PROXIMIDAD DE CAMA SATS */}
      {isNearBedtime && activeBedtime && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            background: 'rgba(212, 168, 83, 0.08)',
            border: '1.5px solid var(--gold-mid)',
            borderRadius: 'var(--radius-md)',
            padding: '12px 14px',
            marginBottom: '20px',
            boxShadow: '0 0 15px rgba(212,168,83,0.15)',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '10px'
          }}
        >
          <span style={{ fontSize: '1.2rem', animation: 'pulse 1.5s infinite' }}>⏳</span>
          <div>
            <h5 style={{ margin: '0 0 4px 0', fontSize: '0.72rem', fontWeight: 900, color: 'var(--gold-light)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {lang.startsWith('en') ? 'SATS DISCONNECTION ALERT' : 'ALERTA DE DESCONEXIÓN SATS'}
            </h5>
            <p style={{ margin: 0, fontSize: '0.68rem', color: 'var(--white-soft)', lineHeight: 1.4 }}>
              {lang.startsWith('en')
                ? `Optimum sleep window is approaching (${activeBedtime.timeStr}). Prepare SATS visualization: ${activeBedtime.satsStartStr} - ${activeBedtime.timeStr}. Turn off screens.`
                : `Se acerca tu ventana de sueño óptimo (${activeBedtime.timeStr}). Inicia tu visualización SATS: ${activeBedtime.satsStartStr} - ${activeBedtime.timeStr}. Apaga pantallas.`}
            </p>
          </div>
        </motion.div>
      )}

      {/* TARGET WAKE TIME INPUT */}
      <div style={{
        background: 'rgba(255,255,255,0.01)',
        border: '1px solid rgba(255,255,255,0.04)',
        borderRadius: 'var(--radius-md)',
        padding: '14px',
        marginBottom: '20px'
      }}>
        <label style={{ display: 'block', fontSize: '0.62rem', fontWeight: 800, color: 'var(--gold-mid)', letterSpacing: '0.1em', marginBottom: '8px', textTransform: 'uppercase' }}>
          {txt.sleep_wake_time}
        </label>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <select 
            value={wakeHour} 
            onChange={e => setWakeHour(e.target.value)}
            className="input-luxury"
            style={{ width: '60px', height: '36px', padding: '0 8px', fontSize: '0.8rem', background: 'var(--black-void)', color: '#fff', textAlign: 'center' }}
          >
            {Array.from({ length: 12 }, (_, i) => String(i === 0 ? 12 : i).padStart(2, '0')).map(h => (
              <option key={h} value={h}>{h}</option>
            ))}
          </select>
          
          <span style={{ color: 'var(--white-dim)', fontWeight: 800 }}>:</span>
          
          <select 
            value={wakeMinute} 
            onChange={e => setWakeMinute(e.target.value)}
            className="input-luxury"
            style={{ width: '60px', height: '36px', padding: '0 8px', fontSize: '0.8rem', background: 'var(--black-void)', color: '#fff', textAlign: 'center' }}
          >
            {Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, '0')).map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>

          <select 
            value={wakeAmPm} 
            onChange={e => setWakeAmPm(e.target.value)}
            className="input-luxury"
            style={{ width: '65px', height: '36px', padding: '0 8px', fontSize: '0.8rem', background: 'var(--black-void)', color: '#fff', textAlign: 'center' }}
          >
            <option value="AM">AM</option>
            <option value="PM">PM</option>
          </select>
        </div>
      </div>

      {/* SUGGESTED BEDTIMES */}
      <div style={{ marginBottom: '20px' }}>
        <h4 style={{ fontSize: '0.62rem', fontWeight: 900, color: 'var(--white-dim)', letterSpacing: '0.15em', margin: '0 0 10px', textTransform: 'uppercase' }}>
          {txt.sleep_suggest}
        </h4>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {bedTimes.map((item, index) => (
            <div 
              key={index}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                padding: '10px 14px',
                borderRadius: 'var(--radius-md)',
                background: index === 1 ? 'rgba(212,168,83,0.06)' : 'rgba(255,255,255,0.01)',
                border: `1px solid ${index === 1 ? 'rgba(212,168,83,0.2)' : 'rgba(255,255,255,0.04)'}`
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifySelf: 'stretch', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Clock size={12} color={index === 1 ? 'var(--gold-mid)' : 'var(--white-dim)'} />
                  <span style={{ fontSize: '0.82rem', fontWeight: 800, color: index === 1 ? 'var(--gold-light)' : '#fff', fontFamily: 'var(--font-mono)' }}>
                    {item.timeStr}
                  </span>
                </div>
                <span style={{ fontSize: '0.58rem', color: 'var(--white-dim)' }}>
                  {txt.sleep_cycles_desc.replace('{cycles}', item.cycles).replace('{hours}', item.hours)}
                  {index === 1 && <span style={{ marginLeft: '6px', color: 'var(--gold-mid)', fontWeight: 800 }}>★</span>}
                </span>
              </div>
              <div style={{ fontSize: '0.58rem', color: 'var(--gold-deep)', display: 'flex', alignItems: 'center', gap: '4px', borderTop: '1px dashed rgba(255,255,255,0.03)', paddingTop: '4px' }}>
                <span>🌌</span>
                <span>
                  {lang.startsWith('en') 
                    ? `SATS window (15m before sleep): ${item.satsStartStr} - ${item.timeStr}` 
                    : `Ventana SATS (15m antes de dormir): ${item.satsStartStr} - ${item.timeStr}`}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SLEEP NOW SUGGESTION */}
      <div>
        <h4 style={{ fontSize: '0.62rem', fontWeight: 900, color: 'var(--white-dim)', letterSpacing: '0.15em', margin: '0 0 10px', textTransform: 'uppercase' }}>
          {txt.sleep_now_suggest}
        </h4>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
          {wakeTimesFromNow.slice(1, 3).map((item, index) => (
            <div 
              key={index}
              style={{
                padding: '10px',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(255,255,255,0.01)',
                border: '1px solid rgba(255,255,255,0.04)',
                textAlign: 'center'
              }}
            >
              <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-mono)', marginBottom: '4px' }}>
                {item.timeStr}
              </div>
              <div style={{ fontSize: '0.5rem', color: 'var(--white-dim)' }}>
                {item.cycles} {lang.startsWith('en') ? 'Cycles' : 'Ciclos'} ({item.hours}h)
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
