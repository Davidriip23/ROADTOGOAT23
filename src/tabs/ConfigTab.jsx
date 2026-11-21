import React, { useState, useEffect } from 'react';
import { Shield, Cloud, Download, Upload, Trash2, CheckCircle2, RotateCcw, AlertTriangle, RefreshCw, Key, LogOut, User, Sparkles } from 'lucide-react';
import { VOICE } from '../data/voice.js';
import { useLocalStorage } from '../hooks/useLocalStorage.js';

import { useRTGStore, selectStreak, selectExcellentDays } from '../store/useRTGStore.js';
import { auth, loginWithGoogle, logout, syncLocalDataToCloud, getCloudData } from '../firebase.js';
import { onAuthStateChanged } from 'firebase/auth';

export default function ConfigTab() {
  const lang = useRTGStore(state => state.lang);
  const setLang = useRTGStore(state => state.setLang);
  const theme = useRTGStore(state => state.theme);
  const setTheme = useRTGStore(state => state.setTheme);
  const clock24h = useRTGStore(state => state.clock24h);
  const setClock24h = useRTGStore(state => state.setClock24h);
  const particlesEnabled = useRTGStore(state => state.particlesEnabled);
  const setParticlesEnabled = useRTGStore(state => state.setParticlesEnabled);
  const haptic = useRTGStore(state => state.haptic);
  const setHaptic = useRTGStore(state => state.setHaptic);
  const breathSound = useRTGStore(state => state.breathSound);
  const setBreathSound = useRTGStore(state => state.setBreathSound);
  const sovereignName = useRTGStore(state => state.sovereignName);
  const setSovereignName = useRTGStore(state => state.setSovereignName);
  const primingAffirmations = useRTGStore(state => state.primingAffirmations);
  const setPrimingAffirmations = useRTGStore(state => state.setPrimingAffirmations);
  const currency = useRTGStore(state => state.currency);
  const setCurrency = useRTGStore(state => state.setCurrency);
  const referralCode = useRTGStore(state => state.referralCode);
  const generateReferralCode = useRTGStore(state => state.generateReferralCode);
  const isPremium = useRTGStore(state => state.isPremium);
  const activatePremium = useRTGStore(state => state.activatePremium);
  const geminiApiKey = useRTGStore(state => state.geminiApiKey);
  const setGeminiApiKey = useRTGStore(state => state.setGeminiApiKey);
  const setShowAppTour = useRTGStore(state => state.setShowAppTour);
  const setActiveTab = useRTGStore(state => state.setActiveTab);

  const [localAffs, setLocalAffs] = useState(primingAffirmations || ['', '', '']);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    if (!auth) return;
    const unsub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return unsub;
  }, []);

  // Carga de estados necesarios de Zustand para exportación
  const incomeSources = useRTGStore(state => state.incomeSources) || [];
  const workHoursPerMonth = useRTGStore(state => state.workHoursPerMonth) ?? 160;
  const weeklyVitalSigns = useRTGStore(state => state.weeklyVitalSigns) || [];
  const currentPhase = useRTGStore(state => state.currentPhase);
  const commitmentInterval = useRTGStore(state => state.commitmentInterval);
  const storeState = useRTGStore();
  const streak = selectStreak(storeState);
  const excellentDays = selectExcellentDays(storeState);

  // Cargar datos financieros locales para el cálculo de ahorro y meta FIRE
  const [rawTxs] = useLocalStorage('rtg_balanz_transactions', []);
  const [rawFx] = useLocalStorage('rtg_balanz_fixed_items', []);
  const [rawDebts] = useLocalStorage('rtg_balanz_debts', []);
  const txs = Array.isArray(rawTxs) ? rawTxs : [];
  const fx = Array.isArray(rawFx) ? rawFx : [];
  const debts = Array.isArray(rawDebts) ? rawDebts : [];

  const totalAhorrado = React.useMemo(() => {
    const historicalIncomes = txs.filter(t => t.type === 'income');
    const totalSacred = historicalIncomes.reduce((sum, t) => sum + (parseFloat(t.amount) * 0.1), 0);
    const totalSavingsTxs = txs.filter(t => t.type === 'expense' && t.category === 'savings').reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);
    return totalSacred + totalSavingsTxs;
  }, [txs]);



  useEffect(() => {
    if (primingAffirmations) {
      setLocalAffs(primingAffirmations);
    }
  }, [primingAffirmations]);

  useEffect(() => {
    useRTGStore.getState().generateReferralCode();
  }, []);

  const handleSaveAffs = () => {
    setPrimingAffirmations(localAffs);
    alert(lang.startsWith('es') ? 'Afirmaciones de identidad guardadas con éxito.' : 'Identity affirmations saved successfully.');
  };

  const handleSaveName = (newName) => {
    const trimmed = newName.trim();
    if (trimmed.length >= 2) {
      setSovereignName(trimmed);
      window.dispatchEvent(new Event('storage'));
    }
  };

  // ── ESTADOS DE SINCRONIZACIÓN SOBERANA ──
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncDate, setLastSyncDate] = useState(() => {
    return localStorage.getItem('rtg_last_sync_firebase') || 'Nunca';
  });

  // ── COPIA DE SEGURIDAD EXPORTAR JSON ──
  const handleExportBackup = () => {
    try {
      const keysToExport = {};
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('rtg_')) {
          keysToExport[key] = localStorage.getItem(key);
        }
      }

      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(keysToExport, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `RTG_SOBERANO_BACKUP_${new Date().toISOString().slice(0, 10)}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      localStorage.setItem('rtg_last_backup_exported', 'true');
    } catch (err) {
      alert(VOICE.error_export(err.message));
    }
  };

  // ── RESTAURAR COPIA DE SEGURIDAD IMPORTAR JSON ──
  const handleImportBackup = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const importedData = JSON.parse(event.target.result);
        let importedCount = 0;

        Object.keys(importedData).forEach(key => {
          if (key.startsWith('rtg_')) {
            localStorage.setItem(key, importedData[key]);
            importedCount++;
          }
        });

        alert(VOICE.success_restored(importedCount));
        window.location.reload();
      } catch (err) {
        alert(VOICE.error_import_invalid);
      }
    };
    reader.readAsText(file);
  };

  // ── BORRAR TODO EL SISTEMA ──
  const handleWipeSystem = () => {
    if (!window.confirm(VOICE.confirm_factory_reset_1)) return;
    if (!window.confirm(VOICE.confirm_factory_reset_2)) return;
    
    localStorage.clear();
    alert(VOICE.success_factory_reset);
    window.location.reload();
  };

  return (
    <div className="animate-fadeUp" style={{ padding: '0 20px 20px', width: '100%' }}>
      
      {/* ── SECCIÓN 1: CABECERA AJUSTES ── */}
      <div style={{ textAlign: 'center', marginBottom: '22px' }}>
        <h3 className="display-lg" style={{ color: 'var(--gold-light)', marginBottom: '4px' }}>Ajustes del Sistema</h3>
        <p style={{ fontSize: '0.68rem', color: 'var(--white-dim)', letterSpacing: '0.1em' }}>SOPORTE Y SOBERANÍA</p>
      </div>

      {/* ── SECCIÓN: SINCRONIZACIÓN EN LA NUBE (GOOGLE AUTH) ── */}
      <div style={{ background: 'var(--black-card)', border: '1.5px solid var(--violet-elite)', borderRadius: 'var(--radius-lg)', padding: '18px', marginBottom: '18px', boxShadow: '0 4px 20px rgba(167, 139, 250, 0.08)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <Cloud size={18} color="var(--violet-elite)" />
          <span style={{ fontSize: '0.65rem', fontWeight: 900, color: 'var(--violet-elite)', letterSpacing: '0.1em' }}>
            {lang.startsWith('es') ? 'SINCRONIZACIÓN EN LA NUBE' : 'CLOUD SYNCHRONIZATION'}
          </span>
        </div>

        <p style={{ fontSize: '0.68rem', color: 'var(--white-dim)', lineHeight: 1.5, marginBottom: '14px' }}>
          {lang.startsWith('es') 
            ? 'Respalda de forma segura e instantánea tu racha, finanzas, bitácoras y configuraciones en la nube utilizando tu cuenta de Google. Tu progreso nunca se perderá cuando cambies de dispositivo o navegador.'
            : 'Securely and instantly backup your streak, finances, journals, and configs to the cloud using your Google Account. Your progress will never be lost when you switch devices.'}
        </p>

        {currentUser ? (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(167, 139, 250, 0.08)', border: '1px solid rgba(167, 139, 250, 0.2)', padding: '10px 14px', borderRadius: 'var(--radius-md)', marginBottom: '14px' }}>
              <User size={16} color="var(--violet-elite)" />
              <div style={{ textAlign: 'left' }}>
                <span style={{ fontSize: '0.52rem', color: 'var(--white-dim)', display: 'block', textTransform: 'uppercase' }}>{lang.startsWith('es') ? 'Soberano Conectado:' : 'Connected Sovereign:'}</span>
                <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--white-soft)' }}>{currentUser.email}</span>
                {lastSyncDate && (
                  <span style={{ fontSize: '0.52rem', color: 'var(--gold-light)', display: 'block', marginTop: '2px' }}>
                    {lang.startsWith('es') ? `Última sincronización: ${lastSyncDate}` : `Last sync: ${lastSyncDate}`}
                  </span>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button 
                type="button" 
                onClick={async () => {
                  try {
                    setIsSyncing(true);
                    const dataToSync = {};
                    for (let i = 0; i < localStorage.length; i++) {
                      const key = localStorage.key(i);
                      if (key && key.startsWith('rtg_')) {
                        dataToSync[key] = localStorage.getItem(key);
                      }
                    }
                    await syncLocalDataToCloud(currentUser.uid, dataToSync);
                    const dateStr = new Date().toLocaleString(lang.startsWith('es') ? 'es-CO' : 'en-US');
                    localStorage.setItem('rtg_last_sync_firebase', dateStr);
                    setLastSyncDate(dateStr);
                    alert(lang.startsWith('es') ? '¡Datos sincronizados a la nube ahora mismo!' : 'Data synced to the cloud right now!');
                  } catch (err) {
                    alert('Error: ' + err.message);
                  } finally {
                    setIsSyncing(false);
                  }
                }}
                className="btn-gold card-glow"
                style={{ flex: 1, padding: '12px', fontSize: '0.7rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: 'pointer', background: 'linear-gradient(135deg, var(--violet-elite) 0%, #C084FC 100%)', color: '#fff' }}
                disabled={isSyncing}
              >
                <RefreshCw size={14} className={isSyncing ? 'spin-animation' : ''} />
                <span>{lang.startsWith('es') ? 'SINCRONIZAR AHORA' : 'SYNC NOW'}</span>
              </button>

              <button 
                type="button" 
                onClick={async () => {
                  if (confirm(lang.startsWith('es') ? '¿Cerrar sesión de la nube?' : 'Sign out from cloud?')) {
                    await logout();
                  }
                }}
                className="btn-ghost"
                style={{ padding: '12px', fontSize: '0.7rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: 'pointer', border: '1px solid var(--black-border)', color: 'var(--white-dim)' }}
              >
                <LogOut size={14} />
                <span>{lang.startsWith('es') ? 'SALIR' : 'LOG OUT'}</span>
              </button>
            </div>
          </div>
        ) : (
          <button 
            type="button" 
            onClick={async () => {
              try {
                const user = await loginWithGoogle();
                if (user) {
                  const cloudData = await getCloudData(user.uid);
                  if (cloudData) {
                    const restore = confirm(lang.startsWith('es') 
                      ? 'Encontramos una copia de seguridad en la nube para esta cuenta. ¿Deseas restaurarla y sobrescribir los datos locales actuales?' 
                      : 'We found a cloud backup for this account. Do you want to restore it and overwrite current local data?');
                    if (restore) {
                      for (const key in cloudData) {
                        localStorage.setItem(key, cloudData[key]);
                      }
                      window.location.reload();
                      return;
                    }
                  }
                  const dataToSync = {};
                  for (let i = 0; i < localStorage.length; i++) {
                    const key = localStorage.key(i);
                    if (key && key.startsWith('rtg_')) {
                      dataToSync[key] = localStorage.getItem(key);
                    }
                  }
                  await syncLocalDataToCloud(user.uid, dataToSync);
                  const dateStr = new Date().toLocaleString(lang.startsWith('es') ? 'es-CO' : 'en-US');
                  localStorage.setItem('rtg_last_sync_firebase', dateStr);
                  setLastSyncDate(dateStr);
                  alert(lang.startsWith('es') ? '¡Autenticado y sincronizado con éxito!' : 'Successfully authenticated and synced!');
                }
              } catch (err) {
                alert(err.message);
              }
            }}
            className="btn-gold card-glow"
            style={{ width: '100%', padding: '12px', fontSize: '0.72rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: 'pointer' }}
          >
            <Key size={14} />
            <span>{lang.startsWith('es') ? 'VINCULAR CON CUENTA DE GOOGLE' : 'LINK WITH GOOGLE ACCOUNT'}</span>
          </button>
        )}
      </div>

      {/* ── SECCIÓN: PERFIL DEL SOBERANO ── */}
      <div style={{ background: 'var(--black-card)', border: '1px solid var(--black-border)', borderRadius: 'var(--radius-lg)', padding: '18px', marginBottom: '18px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <User size={18} color="var(--gold-mid)" />
          <span style={{ fontSize: '0.65rem', fontWeight: 900, color: 'var(--gold-mid)', letterSpacing: '0.1em' }}>
            {lang.startsWith('es') ? 'PERFIL DEL SOBERANO' : 'SOVEREIGN PROFILE'}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label style={{ fontSize: '0.68rem', color: 'var(--white-dim)', textAlign: 'left' }}>
            {lang.startsWith('es') ? 'Nombre o Alias Imperial:' : 'Imperial Name or Alias:'}
          </label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              type="text"
              value={sovereignName}
              onChange={e => setSovereignName(e.target.value)}
              onBlur={e => handleSaveName(e.target.value)}
              className="input-luxury"
              style={{
                flex: 1,
                padding: '10px 14px',
                background: 'var(--black-void)',
                border: '1px solid var(--black-border)'
              }}
              placeholder="Soberano"
            />
            <button
              onClick={() => handleSaveName(sovereignName)}
              className="btn-gold"
              style={{
                padding: '0 18px',
                fontSize: '0.68rem',
                fontWeight: 700,
                height: '38px',
                cursor: 'pointer'
              }}
            >
              {lang.startsWith('es') ? 'GUARDAR' : 'SAVE'}
            </button>
          </div>
          <p style={{ fontSize: '0.52rem', color: 'var(--white-dim)', margin: '2px 0 0', textAlign: 'left' }}>
            {lang.startsWith('es') 
              ? 'Este nombre se utiliza para saludarte y personalizar tu ritual matutino de chakras.'
              : 'This name is used to greet you and personalize your morning chakra ritual.'}
          </p>
        </div>
      </div>

      {/* ── SECCIÓN: DECLARACIONES DE IDENTIDAD (PRIMING) ── */}
      <div style={{ background: 'var(--black-card)', border: '1px solid var(--black-border)', borderRadius: 'var(--radius-lg)', padding: '18px', marginBottom: '18px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <User size={18} color="var(--gold-mid)" />
          <span style={{ fontSize: '0.65rem', fontWeight: 900, color: 'var(--gold-mid)', letterSpacing: '0.1em' }}>
            {lang.startsWith('es') ? 'DECLARACIONES DE IDENTIDAD (PRIMING)' : 'IDENTITY DECLARATIONS (PRIMING)'}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <p style={{ fontSize: '0.62rem', color: 'var(--white-dim)', margin: '0 0 4px', textAlign: 'left', lineHeight: 1.4 }}>
            {lang.startsWith('es') 
              ? 'Define las 3 declaraciones fundamentales sobre tu identidad. Se proyectarán secuencialmente durante tu ritual de Priming matutino para reprogramar tu autopercepción.'
              : 'Define the 3 fundamental declarations of your identity. They will be projected sequentially during your morning Priming ritual to reprogram your self-perception.'}
          </p>

          {localAffs.map((aff, idx) => (
            <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '0.55rem', color: 'var(--gold-light)', textAlign: 'left', fontWeight: 600 }}>
                {lang.startsWith('es') ? `Declaración ${idx + 1}:` : `Declaration ${idx + 1}:`}
              </label>
              <input
                type="text"
                value={aff}
                onChange={e => {
                  const next = [...localAffs];
                  next[idx] = e.target.value;
                  setLocalAffs(next);
                }}
                className="input-luxury"
                style={{
                  padding: '8px 12px',
                  background: 'var(--black-void)',
                  border: '1px solid var(--black-border)'
                }}
                placeholder={lang.startsWith('es') ? `Ej. Declaración de poder ${idx + 1}` : `e.g., Declaration of power ${idx + 1}`}
              />
            </div>
          ))}

          <button
            onClick={handleSaveAffs}
            className="btn-gold"
            style={{
              width: '100%',
              padding: '10px',
              fontSize: '0.68rem',
              fontWeight: 700,
              cursor: 'pointer',
              marginTop: '4px'
            }}
          >
            {lang.startsWith('es') ? 'GUARDAR DECLARACIONES' : 'SAVE DECLARATIONS'}
          </button>
        </div>
      </div>

      {/* ── SECCIÓN 3: PREFERENCIAS DEL SISTEMA (TRADUCIBLE) ── */}
      <div style={{ background: 'var(--black-card)', border: '1px solid var(--black-border)', borderRadius: 'var(--radius-lg)', padding: '18px', marginBottom: '18px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <Shield size={18} color="var(--gold-mid)" />
          <span style={{ fontSize: '0.65rem', fontWeight: 900, color: 'var(--gold-mid)', letterSpacing: '0.1em' }}>
            {lang.startsWith('es') ? 'CONFIGURACIÓN GENERAL' : 'GENERAL SETTINGS'}
          </span>
        </div>



        {/* Haptic Switch */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--black-border)' }}>
          <div>
            <p style={{ fontSize: '0.78rem', color: 'var(--white-soft)', fontWeight: 600, margin: 0 }}>
              {lang.startsWith('es') ? 'Vibración Háptica Somática' : 'Somatic Haptic Vibration'}
            </p>
            <p style={{ fontSize: '0.58rem', color: 'var(--white-dim)', margin: 0 }}>
              {lang.startsWith('es') ? 'Vibra al respirar (Polo a tierra)' : 'Vibrates during breathing exercises'}
            </p>
          </div>
          <input type="checkbox" checked={haptic} onChange={() => setHaptic(!haptic)} style={{ accentColor: 'var(--gold-mid)' }} />
        </div>

        {/* Breath sound switch */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--black-border)' }}>
          <div>
            <p style={{ fontSize: '0.78rem', color: 'var(--white-soft)', fontWeight: 600, margin: 0 }}>
              {lang.startsWith('es') ? 'Audio de Guía Vagal' : 'Vagal Guide Audio'}
            </p>
            <p style={{ fontSize: '0.58rem', color: 'var(--white-dim)', margin: 0 }}>
              {lang.startsWith('es') ? 'Sonido ambiental para el Orb' : 'Ambient sounds for the breathing Orb'}
            </p>
          </div>
          <input type="checkbox" checked={breathSound} onChange={() => setBreathSound(!breathSound)} style={{ accentColor: 'var(--gold-mid)' }} />
        </div>


        {/* Selector de Moneda */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--black-border)' }}>
          <div>
            <p style={{ fontSize: '0.78rem', color: 'var(--white-soft)', fontWeight: 600, margin: 0 }}>
              {lang.startsWith('es') ? 'Moneda Principal' : 'Primary Currency'}
            </p>
            <p style={{ fontSize: '0.58rem', color: 'var(--white-dim)', margin: 0 }}>
              {lang.startsWith('es') ? 'Moneda en Imperio Capital' : 'Currency in Capital Empire'}
            </p>
          </div>
          <select 
            value={currency} 
            onChange={e => setCurrency(e.target.value)} 
            style={{ background: 'var(--black-void)', color: 'var(--white-soft)', border: '1px solid var(--black-border)', padding: '4px 8px', borderRadius: '6px', fontSize: '0.7rem', outline: 'none' }}
          >
            <option value="COP">COP ($)</option>
            <option value="EUR">EUR (€)</option>
            <option value="USD">USD ($)</option>
          </select>
        </div>

        {/* Selector de Idioma / Región */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--black-border)' }}>
          <div>
            <p style={{ fontSize: '0.78rem', color: 'var(--white-soft)', fontWeight: 600, margin: 0 }}>
              {lang.startsWith('es') ? 'Idioma / Región' : 'Language / Region'}
            </p>
            <p style={{ fontSize: '0.58rem', color: 'var(--white-dim)', margin: 0 }}>
              {lang.startsWith('es') ? 'Idioma y dialecto de voz' : 'Language and voice dialect'}
            </p>
          </div>
          <select 
            value={lang} 
            onChange={e => setLang(e.target.value)} 
            style={{ background: 'var(--black-void)', color: 'var(--white-soft)', border: '1px solid var(--black-border)', padding: '4px 8px', borderRadius: '6px', fontSize: '0.7rem', outline: 'none' }}
          >
            <option value="es-CO">🇪🇸 Español</option>
            <option value="en-US">🇺🇸 English</option>
          </select>
        </div>


        {/* Clock format select */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--black-border)' }}>
          <div>
            <p style={{ fontSize: '0.78rem', color: 'var(--white-soft)', fontWeight: 600, margin: 0 }}>
              {lang.startsWith('es') ? 'Formato del Reloj' : 'Clock Time Format'}
            </p>
            <p style={{ fontSize: '0.58rem', color: 'var(--white-dim)', margin: 0 }}>
              {lang.startsWith('es') ? 'Reloj militar de 24h o estándar 12h' : 'Military 24h or standard 12h clock'}
            </p>
          </div>
          <select 
            value={clock24h ? '24h' : '12h'} 
            onChange={e => setClock24h(e.target.value === '24h')} 
            style={{ background: 'var(--black-void)', color: 'var(--white-soft)', border: '1px solid var(--black-border)', padding: '4px 8px', borderRadius: '6px', fontSize: '0.7rem', outline: 'none' }}
          >
            <option value="24h">{lang.startsWith('es') ? '⏳ Militar (24h)' : '⏳ Military (24h)'}</option>
            <option value="12h">{lang.startsWith('es') ? '🕒 Estándar (12h)' : '🕒 Standard (12h)'}</option>
          </select>
        </div>

        {/* Selector de Tema Visual */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0' }}>
          <div>
            <p style={{ fontSize: '0.78rem', color: 'var(--white-soft)', fontWeight: 600, margin: 0 }}>
              {lang.startsWith('es') ? 'Tema Visual' : 'Visual Theme'}
            </p>
            <p style={{ fontSize: '0.58rem', color: 'var(--white-dim)', margin: 0 }}>
              {lang.startsWith('es') ? 'Alterna entre Tema Oscuro y Claro' : 'Toggle between Dark and Light Theme'}
            </p>
          </div>
          <select 
            value={theme} 
            onChange={e => setTheme(e.target.value)} 
            style={{ background: 'var(--black-void)', color: 'var(--white-soft)', border: '1px solid var(--black-border)', padding: '4px 8px', borderRadius: '6px', fontSize: '0.7rem', outline: 'none' }}
          >
            <option value="dark">🌑 {lang.startsWith('es') ? 'Oscuro' : 'Dark'}</option>
            <option value="light">☀️ {lang.startsWith('es') ? 'Claro' : 'Light'}</option>
          </select>
        </div>

        {/* Selector de Partículas de Oro Flotantes */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderTop: '1px solid var(--black-border)' }}>
          <div>
            <p style={{ fontSize: '0.78rem', color: 'var(--white-soft)', fontWeight: 600, margin: 0 }}>
              {lang.startsWith('es') ? 'Partículas de Oro Flotantes' : 'Floating Gold Dust'}
            </p>
            <p style={{ fontSize: '0.58rem', color: 'var(--white-dim)', margin: 0 }}>
              {lang.startsWith('es') ? 'Polvo de oro sutil en el fondo de la app' : 'Subtle ambient gold dust in background'}
            </p>
          </div>
          <button 
            type="button"
            onClick={() => {
              if (haptic && typeof navigator !== 'undefined' && navigator.vibrate) {
                try { navigator.vibrate(20); } catch (_) {}
              }
              setParticlesEnabled(!particlesEnabled);
            }}
            style={{
              padding: '6px 14px',
              borderRadius: '99px',
              fontSize: '0.65rem',
              fontWeight: 800,
              border: particlesEnabled ? '1px solid var(--gold-mid)' : '1px solid var(--black-border)',
              cursor: 'pointer',
              background: particlesEnabled ? 'var(--gold-gradient)' : 'rgba(255,255,255,0.06)',
              color: particlesEnabled ? '#000' : 'var(--white-dim)',
              boxShadow: particlesEnabled ? '0 0 12px rgba(212,168,83,0.3)' : 'none',
              transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            {particlesEnabled 
              ? (lang.startsWith('es') ? '✨ ACTIVADAS' : '✨ ON') 
              : (lang.startsWith('es') ? 'DESACTIVADAS' : 'OFF')}
          </button>
        </div>

        {/* Repetir Tour de la App */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderTop: '1px solid var(--black-border)' }}>
          <div>
            <p style={{ fontSize: '0.78rem', color: 'var(--white-soft)', fontWeight: 600, margin: 0 }}>
              {lang.startsWith('es') ? 'Mapa / Guía de la App' : 'App Map / Tour'}
            </p>
            <p style={{ fontSize: '0.58rem', color: 'var(--white-dim)', margin: 0 }}>
              {lang.startsWith('es') ? 'Revivir el tour de iniciación de Road To GOAT' : 'Replay the Road To GOAT initiation tour'}
            </p>
          </div>
          <button 
            type="button"
            onClick={() => {
              setShowAppTour(true);
              setActiveTab('tracker'); // Redirigir al tracker para iniciar el tour en la vista de hábitos
            }}
            className="btn-ghost"
            style={{ padding: '6px 12px', fontSize: '0.62rem', fontWeight: 800, cursor: 'pointer' }}
          >
            🗺️ {lang.startsWith('es') ? 'REPETIR TOUR' : 'REPLAY TOUR'}
          </button>
        </div>
      </div>

      {/* ── SECCIÓN: POLÍTICA DE PRIVACIDAD LOCAL ── */}
      <div style={{ background: 'var(--black-card)', border: '1px solid var(--black-border)', borderRadius: 'var(--radius-lg)', padding: '18px', marginBottom: '18px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <Shield size={18} color="var(--gold-mid)" />
          <span style={{ fontSize: '0.65rem', fontWeight: 900, color: 'var(--gold-mid)', letterSpacing: '0.1em' }}>POLÍTICA DE PRIVACIDAD LOCAL</span>
        </div>
        <p style={{ fontSize: '0.68rem', color: 'var(--white-soft)', lineHeight: 1.5, margin: 0 }}>
          {lang.startsWith('es') 
            ? 'Tus datos son de tu exclusiva propiedad. Road to GOAT es una aplicación 100% descentralizada que corre de forma local: no almacenamos, rastreamos ni vendemos ninguna de tus notas, hábitos o registros financieros. Todo reside de forma segura y encriptada en la base de datos de tu navegador local.'
            : 'Your data belongs exclusively to you. Road to GOAT is a 100% decentralized local application: we do not store, track or sell any of your notes, habits or financial logs. Everything resides securely and encrypted in your browser\'s local database.'}
        </p>
      </div>

      {/* ── SECCIÓN: DESBLOQUEO TOTAL Y REFERIDOS (BUYOUT) ── */}
      <div id="buyout-container" style={{ background: 'var(--black-card)', border: '1.5px solid var(--gold-mid)', borderRadius: 'var(--radius-lg)', padding: '18px', marginBottom: '18px', boxShadow: '0 4px 25px rgba(212, 168, 83, 0.08)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <Key size={18} color="var(--gold-mid)" />
          <span style={{ fontSize: '0.65rem', fontWeight: 900, color: 'var(--gold-mid)', letterSpacing: '0.1em' }}>
            {lang.startsWith('es') ? 'DESBLOQUEO TOTAL Y REFERIDOS (BUYOUT)' : 'TOTAL UNLOCK & REFERRALS (BUYOUT)'}
          </span>
        </div>
        
        <p style={{ fontSize: '0.68rem', color: 'var(--white-dim)', lineHeight: 1.5, marginBottom: '14px' }}>
          {lang.startsWith('es')
            ? 'Para desbloquear el acceso permanente e inmediato a todos los módulos avanzados sin necesidad de mantener rachas, introduce una clave de Buyout Premium (ej. RTG-LIC-[XXXX]-GOLD) o un código de referido. Tu código único también se calcula aquí abajo para invitar a tus aliados.'
            : 'To unlock permanent and immediate access to all advanced modules without streaks, enter a Premium Buyout key (e.g. RTG-LIC-[XXXX]-GOLD) or a referral code. Your unique code is also computed below to invite allies.'}
        </p>
        
        {isPremium ? (
          <div style={{
            background: 'linear-gradient(135deg, rgba(212,168,83,0.15) 0%, rgba(212,168,83,0.03) 100%)',
            border: '1.5px solid var(--gold-mid)',
            borderRadius: 'var(--radius-md)',
            padding: '14px',
            textAlign: 'center',
            marginBottom: '14px',
            boxShadow: '0 0 15px rgba(212,168,83,0.15)'
          }}>
            <span style={{ fontSize: '1.25rem' }}>🏆⚜️</span>
            <h4 style={{ margin: '4px 0 2px', fontSize: '0.82rem', color: 'var(--gold-light)', fontWeight: 900, letterSpacing: '0.05em' }}>
              {lang.startsWith('es') ? 'ADQUISICIÓN COMPLETA SOBERANA' : 'SOVEREIGN COMPLETE ACQUISITION'}
            </h4>
            <p style={{ margin: 0, fontSize: '0.58rem', color: 'var(--gold-mid)', letterSpacing: '0.05em', fontWeight: 700 }}>
              {lang.startsWith('es') ? 'ESTATUS PREMIUM VIP • ALIANZA GOAT' : 'PREMIUM VIP STATUS • GOAT ALLIANCE'}
            </p>
          </div>
        ) : (
          <form onSubmit={(e) => {
            e.preventDefault();
            const code = e.target.elements.referralInput.value.trim();
            if (activatePremium(code)) {
              alert(lang.startsWith('es') ? '¡Felicidades! Estatus Premium activado con éxito.' : 'Congratulations! Premium status activated successfully.');
              window.location.reload();
            } else {
              alert(lang.startsWith('es') ? 'Clave de desbloqueo o referido inválido. Escribe un código de Buyout válido.' : 'Invalid unlock key or referral code. Please enter a valid Buyout key.');
            }
          }} style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
            <input 
              name="referralInput"
              type="text" 
              placeholder={lang.startsWith('es') ? "Introduce código de Buyout o referido..." : "Enter Buyout or referral code..."}
              className="input-luxury"
              style={{ flex: 1, padding: '10px', height: '36px', fontSize: '0.72rem' }}
            />
            <button type="submit" className="btn-gold card-glow" style={{ padding: '0 14px', fontSize: '0.65rem', fontWeight: 900, height: '36px', cursor: 'pointer' }}>
              {lang.startsWith('es') ? 'ACTIVAR' : 'ACTIVATE'}
            </button>
          </form>
        )}

        <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--black-border)', width: '100%', boxSizing: 'border-box' }}>
          <div>
            <span style={{ fontSize: '0.52rem', color: 'var(--white-dim)', textTransform: 'uppercase' }}>{lang.startsWith('es') ? 'Tu código de referido:' : 'Your referral code:'}</span>
            <p style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--gold-mid)', margin: '2px 0 0', fontFamily: 'var(--font-mono)' }}>{referralCode || 'GENERANDO...'}</p>
          </div>
          <button 
            onClick={() => {
              navigator.clipboard.writeText(referralCode);
              alert(lang.startsWith('es') ? '¡Código copiado al portapapeles!' : 'Code copied to clipboard!');
            }}
            className="btn-ghost" 
            style={{ padding: '6px 12px', fontSize: '0.55rem', fontWeight: 800, cursor: 'pointer' }}
          >
            {lang.startsWith('es') ? 'COPIAR' : 'COPY'}
          </button>
        </div>
      </div>


      {/* ── SECCIÓN 4: RESPALDO OFFLINE Y WIPE ── */}
      <div style={{ background: 'var(--black-card)', border: '1px solid var(--black-border)', borderRadius: 'var(--radius-lg)', padding: '18px', marginBottom: '22px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <AlertTriangle size={18} color="#FB7185" />
          <span style={{ fontSize: '0.65rem', fontWeight: 900, color: '#FB7185', letterSpacing: '0.1em' }}>MANTENIMIENTO Y SEGURIDAD OFFLINE</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '14px' }}>
          {/* Export button */}
          <button 
            type="button" 
            onClick={handleExportBackup}
            style={{ 
              background: theme === 'light' ? 'rgba(0,0,0,0.03)' : 'rgba(255,255,255,0.02)', 
              border: '1px solid var(--black-border)', 
              padding: '12px', 
              borderRadius: 'var(--radius-md)', 
              color: theme === 'light' ? 'var(--black-void)' : 'var(--white-soft)', 
              cursor: 'pointer',
              fontSize: '0.65rem',
              fontWeight: 700,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Download size={16} color="var(--gold-mid)" />
            <span>RESPALDO (.JSON)</span>
          </button>

          {/* Import file input wrapper */}
          <label 
            style={{ 
              background: theme === 'light' ? 'rgba(0,0,0,0.03)' : 'rgba(255,255,255,0.02)', 
              border: '1px solid var(--black-border)', 
              padding: '12px', 
              borderRadius: 'var(--radius-md)', 
              color: theme === 'light' ? 'var(--black-void)' : 'var(--white-soft)', 
              cursor: 'pointer',
              fontSize: '0.65rem',
              fontWeight: 700,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '6px',
              textAlign: 'center'
            }}
          >
            <Upload size={16} color="#A78BFA" />
            <span>RESTAURAR RESPALDO</span>
            <input 
              type="file" 
              accept=".json" 
              onChange={handleImportBackup} 
              style={{ display: 'none' }} 
            />
          </label>
        </div>

        {/* Wipe local storage button */}
        <button 
          onClick={handleWipeSystem}
          style={{ 
            width: '100%', 
            padding: '12px', 
            background: 'rgba(251,113,133,0.05)', 
            border: '1px solid rgba(251,113,133,0.2)', 
            color: '#FB7185', 
            fontWeight: 800, 
            borderRadius: 'var(--radius-md)',
            fontSize: '0.68rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px'
          }}
        >
          <Trash2 size={14} /> BORRAR TODOS LOS DATOS LOCALES
        </button>
      </div>



      {/* CSS Animation loader */}
      <style>{`
        .spin-animation {
          animation: rtg-spin 1.2s linear infinite;
        }
        @keyframes rtg-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
