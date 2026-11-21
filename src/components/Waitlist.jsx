import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SparklesCore } from './Sparkles.jsx';
import { Crown, Mail, Instagram, ArrowRight, ShieldCheck, Key } from 'lucide-react';

export default function Waitlist({ onComplete, lang = 'es' }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [igHandle, setIgHandle] = useState('');
  const [obstacle, setObstacle] = useState('');
  
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [showBypass, setShowBypass] = useState(false);
  const [bypassKey, setBypassKey] = useState('');
  const [bypassError, setBypassError] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !igHandle || !obstacle) return;

    setSubmitting(true);

    const web3formsKey = import.meta.env.VITE_WEB3FORMS_KEY || "YOUR_FALLBACK_KEY"; // El dueño lo configura en Netlify

    const formData = {
      access_key: web3formsKey,
      subject: `Nuevo Soberano en Waitlist: ${name}`,
      from_name: "Road to GOAT",
      name: name,
      email: email,
      instagram: igHandle.startsWith('@') ? igHandle : `@${igHandle}`,
      disciplina_lucha: obstacle
    };

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify(formData)
      });

      const result = await response.json();
      if (result.success) {
        // Guardar registro local para evitar que vuelva a salir la waitlist
        localStorage.setItem('rtg_waitlist_registered', 'true');
        setSubmitted(true);
        setTimeout(() => {
          onComplete();
        }, 3000);
      } else {
        console.error("Error al enviar waitlist:", result);
        // Permitimos entrar igual para no arruinar la UX si falla la API
        localStorage.setItem('rtg_waitlist_registered', 'true');
        setSubmitted(true);
        setTimeout(() => {
          onComplete();
        }, 3000);
      }
    } catch (error) {
      console.error("Error de conexión:", error);
      localStorage.setItem('rtg_waitlist_registered', 'true');
      setSubmitted(true);
      setTimeout(() => {
        onComplete();
      }, 3000);
    } finally {
      setSubmitting(false);
    }
  };

  const handleBypass = () => {
    // Código de bypass ultra-simple para el dueño de la app
    if (bypassKey.trim().toUpperCase() === 'GOAT23') {
      localStorage.setItem('rtg_waitlist_registered', 'true');
      onComplete();
    } else {
      setBypassError(true);
      setTimeout(() => setBypassError(false), 2000);
    }
  };

  return (
    <div style={{
      minHeight: '100dvh',
      background: '#040406',
      position: 'relative',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      overflow: 'hidden',
      color: '#fff'
    }}>
      {/* Sparkles Background */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 1 }}>
        <SparklesCore
          background="transparent"
          minSize={0.6}
          maxSize={1.5}
          particleDensity={100}
          className="w-full h-full"
          particleColor="#D4A853"
          speed={0.8}
        />
      </div>

      <div style={{
        position: 'relative',
        zIndex: 10,
        width: '100%',
        maxWidth: '420px',
        background: 'rgba(12, 12, 15, 0.85)',
        backdropFilter: 'blur(16px)',
        border: '1px solid rgba(212, 168, 83, 0.15)',
        borderRadius: '24px',
        padding: '36px 28px',
        boxShadow: '0 20px 50px rgba(0,0,0,0.6)',
        textAlign: 'center'
      }}>
        <AnimatePresence mode="wait">
          {!submitted ? (
            <motion.div
              key="form-step"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
            >
              {/* Official Logo */}
              <div style={{
                width: '74px',
                height: '74px',
                borderRadius: '50%',
                border: '2px solid var(--gold-mid)',
                boxShadow: '0 0 15px rgba(212,168,83,0.25)',
                margin: '0 auto 20px',
                overflow: 'hidden',
                background: '#0c0c0f',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <img 
                  src="/logo_pwa_ofc.webp" 
                  alt="RTG Official Logo" 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                />
              </div>

              <h1 style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1.8rem',
                fontWeight: 300,
                letterSpacing: '0.1em',
                color: '#fff',
                margin: '0 0 8px',
                textTransform: 'uppercase'
              }}>
                ROAD TO GOAT
              </h1>

              <p style={{
                fontSize: '0.78rem',
                color: 'var(--white-dim)',
                lineHeight: 1.5,
                marginBottom: '28px',
                padding: '0 10px'
              }}>
                {lang.startsWith('en') 
                  ? 'The first personal sovereignty operating system. Request early access and unlock your potential.'
                  : 'El primer sistema operativo de soberanía personal. Solicita acceso anticipado y desbloquea el sistema.'}
              </p>

              <form onSubmit={handleSubmit} style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* Nombre */}
                <div>
                  <label className="label-luxury" style={{ display: 'block', marginBottom: '6px', fontSize: '0.58rem' }}>
                    {lang.startsWith('en') ? 'FULL NAME OR ALIAS' : 'NOMBRE COMPLETO O ALIAS'}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={lang.startsWith('en') ? 'Your name...' : 'Tu nombre...'}
                    className="input-luxury"
                    style={{ height: '38px', background: 'var(--black-void)', fontSize: '0.8rem' }}
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="label-luxury" style={{ display: 'block', marginBottom: '6px', fontSize: '0.58rem' }}>
                    {lang.startsWith('en') ? 'EMAIL ADDRESS' : 'CORREO ELECTRÓNICO'}
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={14} color="rgba(255,255,255,0.3)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="email@dominio.com"
                      className="input-luxury"
                      style={{ height: '38px', background: 'var(--black-void)', paddingLeft: '36px', fontSize: '0.8rem' }}
                    />
                  </div>
                </div>

                {/* Instagram */}
                <div>
                  <label className="label-luxury" style={{ display: 'block', marginBottom: '6px', fontSize: '0.58rem' }}>
                    {lang.startsWith('en') ? 'INSTAGRAM HANDLE' : 'USUARIO DE INSTAGRAM'}
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Instagram size={14} color="rgba(255,255,255,0.3)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                    <input
                      type="text"
                      required
                      value={igHandle}
                      onChange={(e) => setIgHandle(e.target.value)}
                      placeholder="@soberano"
                      className="input-luxury"
                      style={{ height: '38px', background: 'var(--black-void)', paddingLeft: '36px', fontSize: '0.8rem' }}
                    />
                  </div>
                </div>

                {/* Obstáculo */}
                <div>
                  <label className="label-luxury" style={{ display: 'block', marginBottom: '6px', fontSize: '0.58rem' }}>
                    {lang.startsWith('en') ? 'YOUR BIGGEST DISCIPLINE STRUGGLE' : 'TU MAYOR LUCHA CON LA DISCIPLINA'}
                  </label>
                  <select
                    required
                    value={obstacle}
                    onChange={(e) => setObstacle(e.target.value)}
                    className="input-luxury"
                    style={{
                      height: '38px',
                      background: 'var(--black-void)',
                      fontSize: '0.74rem',
                      color: obstacle ? '#fff' : 'rgba(255,255,255,0.3)',
                      padding: '0 10px'
                    }}
                  >
                    <option value="" disabled>{lang.startsWith('en') ? 'Select your struggle...' : 'Selecciona una opción...'}</option>
                    <option value="Consistencia">
                      {lang.startsWith('en') ? 'I start strong but lose consistency' : 'Empiezo con fuerza pero pierdo consistencia'}
                    </option>
                    <option value="Procrastinacion">
                      {lang.startsWith('en') ? 'I know what to do but procrastinate' : 'Sé lo que debo hacer pero procrastino'}
                    </option>
                    <option value="Sin Sistema">
                      {lang.startsWith('en') ? 'No clear system, I just improvise' : 'No tengo un sistema claro, improviso cada día'}
                    </option>
                    <option value="Mentalidad">
                      {lang.startsWith('en') ? 'I need to reprogram my mindset' : 'Necesito reprogramar mi mentalidad desde la raíz'}
                    </option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-gold"
                  style={{
                    width: '100%',
                    height: '42px',
                    fontSize: '0.78rem',
                    fontWeight: 900,
                    letterSpacing: '0.1em',
                    marginTop: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px'
                  }}
                >
                  {submitting ? (
                    <span className="spinner" style={{ width: '16px', height: '16px', border: '2px solid rgba(0,0,0,0.1)', borderTopColor: '#000', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.6s linear infinite' }} />
                  ) : (
                    <>
                      {lang.startsWith('en') ? 'REQUEST ACCESS' : 'SOLICITAR ACCESO'}
                      <ArrowRight size={14} />
                    </>
                  )}
                </button>
              </form>

              {/* Bypass link */}
              <button
                onClick={() => setShowBypass(!showBypass)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'rgba(255,255,255,0.2)',
                  fontSize: '0.52rem',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  marginTop: '24px',
                  cursor: 'pointer'
                }}
              >
                {lang.startsWith('en') ? 'ADMIN ACCESS' : 'ACCESO ADMINISTRADOR'}
              </button>

              <AnimatePresence>
                {showBypass && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    style={{ marginTop: '12px', overflow: 'hidden' }}
                  >
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <input
                        type="password"
                        value={bypassKey}
                        onChange={(e) => setBypassKey(e.target.value)}
                        placeholder="Clave imperial..."
                        className="input-luxury"
                        style={{ height: '30px', background: 'var(--black-void)', fontSize: '0.7rem' }}
                      />
                      <button
                        onClick={handleBypass}
                        className="btn-gold"
                        style={{ height: '30px', padding: '0 12px', fontSize: '0.65rem' }}
                      >
                        <Key size={12} />
                      </button>
                    </div>
                    {bypassError && (
                      <p style={{ fontSize: '0.55rem', color: '#FB7185', marginTop: '6px', textAlign: 'left' }}>
                        Clave incorrecta.
                      </p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ) : (
            <motion.div
              key="success-step"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              style={{ padding: '20px 0' }}
            >
              <div style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                background: 'rgba(212,168,83,0.1)',
                border: '2px solid var(--gold-mid)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px',
                animation: 'pulse-glow 2s infinite'
              }}>
                <ShieldCheck size={32} color="var(--gold-mid)" />
              </div>

              <h2 style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1.4rem',
                fontWeight: 300,
                color: '#fff',
                marginBottom: '12px'
              }}>
                {lang.startsWith('en') ? 'IDENTITY SEALED' : 'IDENTIDAD REGISTRADA'}
              </h2>

              <p style={{
                fontSize: '0.76rem',
                color: 'var(--gold-light)',
                lineHeight: 1.6,
                fontWeight: 600,
                whiteSpace: 'pre-line',
                marginBottom: '20px'
              }}>
                {lang.startsWith('en') 
                  ? '⚜️ Registration received, Sovereign.\nWelcome to the Alliance.\nCalibrating systems...' 
                  : '⚜️ Registro recibido, Soberano.\nBienvenido a la Alianza.\nCalibrando sistemas...'}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
