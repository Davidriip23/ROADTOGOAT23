import React, { useState } from 'react';
import { X, Mail, Lock, User, RefreshCw, CheckCircle2, AlertTriangle, Cloud, LogOut } from 'lucide-react';
import {
  loginWithGoogle,
  loginWithEmail,
  registerWithEmail,
  resetPasswordByEmail,
  logout,
  getCloudData,
  syncLocalDataToCloud,
  collectLocalRTGData,
  applyCloudDataToLocal,
} from '../firebase.js';

export default function SovereignAuthModal({
  isOpen,
  onClose,
  currentUser,
  lang = 'es',
  onAuthSuccess,
}) {
  const isEs = lang.startsWith('es');
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'reset'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [alias, setAlias] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: 'ok' | 'warn' | 'err', text: string }

  if (!isOpen) return null;

  const finalizeCloudHandshake = async (user) => {
    if (!user) return;
    window.localStorage.setItem('rtg_active_user_uid', user.uid);
    if (user.displayName && !window.localStorage.getItem('rtg_sovereign_name')) {
      window.localStorage.setItem('rtg_sovereign_name', JSON.stringify(user.displayName));
    }

    const cloudData = await getCloudData(user.uid);
    if (cloudData && Object.keys(cloudData).length > 0) {
      const localCount = Object.keys(collectLocalRTGData()).length;
      const shouldRestore =
        localCount <= 5 ||
        window.confirm(
          isEs
            ? 'Encontramos tu respaldo soberano en la nube. ¿Deseas restaurarlo ahora en este dispositivo?'
            : 'We found your sovereign cloud backup. Restore it on this device now?'
        );
      if (shouldRestore) {
        applyCloudDataToLocal(cloudData, user);
        if (onAuthSuccess) onAuthSuccess(user);
        window.location.reload();
        return;
      }
    }

    const synced = await syncLocalDataToCloud(user.uid, collectLocalRTGData(), { silent: true });
    if (synced) {
      setFeedback({
        type: 'ok',
        text: isEs
          ? `Sesión iniciada (${user.email || 'Soberano'}) y copia en la nube sincronizada.`
          : `Signed in (${user.email || 'Sovereign'}) and cloud backup synced.`,
      });
    } else {
      setFeedback({
        type: 'warn',
        text: isEs
          ? `Sesión iniciada (${user.email || 'Soberano'}). Datos protegidos localmente (pendiente activar reglas Firestore en rtg23-de695).`
          : `Signed in (${user.email || 'Sovereign'}). Local data protected (Firestore rules pending in rtg23-de695).`,
      });
    }
    if (onAuthSuccess) onAuthSuccess(user);
    setTimeout(() => onClose(), 1100);
  };

  const handleGoogle = async () => {
    setFeedback(null);
    setLoading(true);
    try {
      const user = await loginWithGoogle();
      if (user) await finalizeCloudHandshake(user);
    } catch (err) {
      setFeedback({ type: 'err', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);
    if (!email.trim()) {
      setFeedback({ type: 'err', text: isEs ? 'Ingresa tu correo.' : 'Enter your email.' });
      return;
    }
    setLoading(true);
    try {
      if (mode === 'reset') {
        await resetPasswordByEmail(email);
        setFeedback({
          type: 'ok',
          text: isEs
            ? 'Te enviamos el enlace para restablecer tu contraseña a tu correo.'
            : 'Password reset link sent to your email.',
        });
        setMode('login');
      } else if (mode === 'register') {
        if (password.length < 6) {
          throw new Error(isEs ? 'Usa mínimo 6 caracteres en tu contraseña.' : 'Use at least 6 characters.');
        }
        const user = await registerWithEmail(email, password, alias);
        await finalizeCloudHandshake(user);
      } else {
        const user = await loginWithEmail(email, password);
        await finalizeCloudHandshake(user);
      }
    } catch (err) {
      setFeedback({ type: 'err', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleManualSync = async () => {
    if (!currentUser) return;
    setFeedback(null);
    setLoading(true);
    try {
      await syncLocalDataToCloud(currentUser.uid, collectLocalRTGData(), { silent: false });
      setFeedback({
        type: 'ok',
        text: isEs ? 'Copia en la nube actualizada con éxito.' : 'Cloud backup updated successfully.',
      });
    } catch (err) {
      setFeedback({ type: 'warn', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100050,
        background: 'rgba(3, 3, 6, 0.88)',
        backdropFilter: 'blur(18px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '18px',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '410px',
          background: 'radial-gradient(circle at 50% 0%, rgba(34, 28, 16, 0.96) 0%, rgba(9, 9, 12, 0.99) 100%)',
          border: '1.5px solid rgba(212, 168, 83, 0.55)',
          borderRadius: '24px',
          padding: '24px 22px',
          boxShadow: '0 28px 70px rgba(0,0,0,0.95), 0 0 40px rgba(212,168,83,0.16)',
          position: 'relative',
          color: 'var(--white-soft)',
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          style={{
            position: 'absolute',
            top: '14px',
            right: '14px',
            width: '30px',
            height: '30px',
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.12)',
            color: 'var(--white-dim)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <X size={15} />
        </button>

        <div style={{ textAlign: 'center', marginBottom: '18px' }}>
          <img
            src="/logo_pwa_ofc.webp"
            alt="RTG"
            style={{
              width: '54px',
              height: '54px',
              borderRadius: '50%',
              border: '2px solid var(--gold-mid)',
              boxShadow: '0 0 22px rgba(212,168,83,0.3)',
              objectFit: 'cover',
              marginBottom: '10px',
            }}
          />
          <div style={{ fontSize: '0.58rem', fontWeight: 900, letterSpacing: '0.18em', color: 'var(--gold-mid)', textTransform: 'uppercase' }}>
            {isEs ? 'BÓVEDA SOBERANA · ROAD TO GOAT' : 'SOVEREIGN VAULT · ROAD TO GOAT'}
          </div>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--gold-light)', margin: '4px 0 0' }}>
            {currentUser
              ? isEs ? 'Cuenta Sincronizada' : 'Synced Account'
              : mode === 'register'
                ? isEs ? 'Crear Cuenta Soberana' : 'Create Sovereign Account'
                : mode === 'reset'
                  ? isEs ? 'Recuperar Contraseña' : 'Reset Password'
                  : isEs ? 'Iniciar Sesión & Nube' : 'Sign In & Cloud Sync'}
          </h3>
        </div>

        {currentUser ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ background: 'rgba(212,168,83,0.08)', border: '1px solid rgba(212,168,83,0.28)', borderRadius: '14px', padding: '12px 14px' }}>
              <div style={{ fontSize: '0.55rem', color: 'var(--gold-mid)', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 800 }}>
                {isEs ? 'Sesión Activa' : 'Active Session'}
              </div>
              <div style={{ fontSize: '0.84rem', fontWeight: 700, marginTop: '2px', wordBreak: 'break-all' }}>
                {currentUser.email || currentUser.uid}
              </div>
              <div style={{ fontSize: '0.62rem', color: 'var(--white-dim)', marginTop: '4px' }}>
                {isEs ? 'Última copia: ' : 'Last sync: '}
                <strong style={{ color: 'var(--gold-light)' }}>
                  {window.localStorage.getItem('rtg_last_sync_firebase') || (isEs ? 'Local activa' : 'Local active')}
                </strong>
              </div>
            </div>

            <button
              type="button"
              onClick={handleManualSync}
              disabled={loading}
              className="btn-gold"
              style={{ width: '100%', padding: '12px', fontSize: '0.74rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: 'pointer' }}
            >
              <RefreshCw size={14} className={loading ? 'spin-animation' : ''} />
              <span>{isEs ? 'GUARDAR COPIA EN LA NUBE AHORA' : 'BACKUP TO CLOUD NOW'}</span>
            </button>

            <button
              type="button"
              onClick={async () => {
                await logout();
                onClose();
              }}
              className="btn-ghost"
              style={{ width: '100%', padding: '11px', fontSize: '0.72rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: 'pointer' }}
            >
              <LogOut size={14} />
              <span>{isEs ? 'CERRAR SESIÓN' : 'SIGN OUT'}</span>
            </button>
          </div>
        ) : (
          <>
            {mode !== 'reset' && (
              <>
                <button
                  type="button"
                  onClick={handleGoogle}
                  disabled={loading}
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: '12px',
                    border: '1px solid rgba(255,255,255,0.2)',
                    background: '#ffffff',
                    color: '#111111',
                    fontWeight: 800,
                    fontSize: '0.76rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px',
                    cursor: 'pointer',
                    marginBottom: '14px',
                  }}
                >
                  <Cloud size={16} color="#111111" />
                  <span>{isEs ? 'CONTINUAR CON GOOGLE (1 TOQUE)' : 'CONTINUE WITH GOOGLE'}</span>
                </button>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                  <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }} />
                  <span style={{ fontSize: '0.58rem', color: 'var(--white-dim)', textTransform: 'uppercase', letterSpacing: '0.12em' }}>
                    {isEs ? 'o con correo' : 'or with email'}
                  </span>
                  <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }} />
                </div>
              </>
            )}

            <form onSubmit={handleEmailSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {mode === 'register' && (
                <div style={{ position: 'relative' }}>
                  <User size={14} color="var(--gold-mid)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type="text"
                    value={alias}
                    onChange={(e) => setAlias(e.target.value)}
                    placeholder={isEs ? 'Tu nombre o alias imperial' : 'Your name or alias'}
                    className="input-luxury"
                    style={{ width: '100%', padding: '10px 12px 10px 34px', fontSize: '0.8rem' }}
                  />
                </div>
              )}

              <div style={{ position: 'relative' }}>
                <Mail size={14} color="var(--gold-mid)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={isEs ? 'correo@ejemplo.com' : 'you@example.com'}
                  className="input-luxury"
                  style={{ width: '100%', padding: '10px 12px 10px 34px', fontSize: '0.8rem' }}
                />
              </div>

              {mode !== 'reset' && (
                <div style={{ position: 'relative' }}>
                  <Lock size={14} color="var(--gold-mid)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isEs ? 'Contraseña (mín. 6 caracteres)' : 'Password (min. 6 chars)'}
                    className="input-luxury"
                    style={{ width: '100%', padding: '10px 12px 10px 34px', fontSize: '0.8rem' }}
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn-gold"
                style={{ width: '100%', padding: '12px', fontSize: '0.75rem', fontWeight: 800, marginTop: '4px', cursor: 'pointer' }}
              >
                {loading
                  ? isEs ? 'PROCESANDO...' : 'PROCESSING...'
                  : mode === 'register'
                    ? isEs ? 'CREAR CUENTA Y SINCRONIZAR' : 'CREATE ACCOUNT & SYNC'
                    : mode === 'reset'
                      ? isEs ? 'ENVIAR ENLACE DE RECUPERACIÓN' : 'SEND RESET LINK'
                      : isEs ? 'INICIAR SESIÓN' : 'SIGN IN'}
              </button>
            </form>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px', fontSize: '0.66rem' }}>
              {mode === 'login' ? (
                <>
                  <button
                    type="button"
                    onClick={() => { setFeedback(null); setMode('register'); }}
                    style={{ background: 'none', border: 'none', color: 'var(--gold-light)', cursor: 'pointer', fontWeight: 700 }}
                  >
                    {isEs ? 'Crear cuenta nueva' : 'Create account'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setFeedback(null); setMode('reset'); }}
                    style={{ background: 'none', border: 'none', color: 'var(--white-dim)', cursor: 'pointer' }}
                  >
                    {isEs ? '¿Olvidaste tu clave?' : 'Forgot password?'}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => { setFeedback(null); setMode('login'); }}
                  style={{ background: 'none', border: 'none', color: 'var(--gold-light)', cursor: 'pointer', fontWeight: 700 }}
                >
                  {isEs ? '← Volver a Iniciar Sesión' : '← Back to Sign In'}
                </button>
              )}
            </div>
          </>
        )}

        {feedback && (
          <div
            style={{
              marginTop: '14px',
              padding: '10px 12px',
              borderRadius: '12px',
              fontSize: '0.68rem',
              lineHeight: 1.45,
              display: 'flex',
              alignItems: 'flex-start',
              gap: '8px',
              background:
                feedback.type === 'ok'
                  ? 'rgba(16, 185, 129, 0.12)'
                  : feedback.type === 'warn'
                    ? 'rgba(245, 158, 11, 0.12)'
                    : 'rgba(239, 68, 68, 0.14)',
              border:
                feedback.type === 'ok'
                  ? '1px solid rgba(16, 185, 129, 0.35)'
                  : feedback.type === 'warn'
                    ? '1px solid rgba(245, 158, 11, 0.35)'
                    : '1px solid rgba(239, 68, 68, 0.35)',
              color:
                feedback.type === 'ok'
                  ? '#6EE7B7'
                  : feedback.type === 'warn'
                    ? '#FCD34D'
                    : '#FCA5A5',
            }}
          >
            {feedback.type === 'ok' ? (
              <CheckCircle2 size={15} style={{ flexShrink: 0, marginTop: '1px' }} />
            ) : (
              <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: '1px' }} />
            )}
            <span>{feedback.text}</span>
          </div>
        )}
      </div>
    </div>
  );
}
