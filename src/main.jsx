import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { initSchemaVersion } from './hooks/useRTGStorage.js'

// Inicializar la versión de esquema y migrar IndexedDB
initSchemaVersion();

// Auto-recuperación ante chunks desactualizados tras un nuevo deploy en Vercel
window.addEventListener('vite:preloadError', async (event) => {
  event.preventDefault();
  if (!sessionStorage.getItem('rtg_vite_preload_reloaded')) {
    sessionStorage.setItem('rtg_vite_preload_reloaded', '1');
    try {
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister()));
      }
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
    } catch (_) {}
    window.location.replace(`${window.location.pathname}?v=${Date.now()}`);
  }
});

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    console.error("ErrorBoundary caught an error", error, errorInfo);

    // Auto-recuperación transparente ante despliegues nuevos en Netlify
    const isChunkError = 
      error?.name === 'ChunkLoadError' ||
      error?.message?.includes('Failed to fetch dynamically imported module') ||
      error?.message?.includes('Importing a module script failed');

    if (isChunkError) {
      const reloaded = sessionStorage.getItem('rtg_chunk_auto_reloaded');
      if (!reloaded) {
        sessionStorage.setItem('rtg_chunk_auto_reloaded', '1');
        window.location.reload();
      }
    }
  }
  render() {
    if (this.state.hasError) {
      const isChunkError = 
        this.state.error?.name === 'ChunkLoadError' ||
        this.state.error?.message?.includes('Failed to fetch dynamically imported module');

      return (
        <div style={{
          color: '#fff',
          padding: '24px',
          background: '#0B0B0E',
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          boxSizing: 'border-box'
        }}>
          <div style={{
            background: '#131217',
            border: '1.5px solid #D4A853',
            borderRadius: '20px',
            padding: '28px 24px',
            maxWidth: '380px',
            width: '100%',
            boxShadow: '0 10px 40px rgba(0,0,0,0.8), 0 0 25px rgba(212,168,83,0.25)',
            boxSizing: 'border-box'
          }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '10px' }}>⚡</div>
            <h2 style={{ fontSize: '1.15rem', color: '#FFE8A3', fontWeight: 800, margin: '0 0 8px', letterSpacing: '0.04em' }}>
              {isChunkError ? 'NUEVA VERSIÓN DISPONIBLE' : 'ACTUALIZAR SESIÓN'}
            </h2>
            <p style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.7)', lineHeight: 1.45, margin: '0 0 20px' }}>
              {isChunkError 
                ? 'Se ha desplegado una nueva versión de Road To GOAT. Pulsa el botón para sincronizar al instante.'
                : 'Se ha producido un cambio de versión. Pulsa para recargar tu sesión con total seguridad.'}
            </p>
            <button
              onClick={async () => {
                try {
                  sessionStorage.removeItem('rtg_chunk_auto_reloaded');
                  if ('serviceWorker' in navigator) {
                    const regs = await navigator.serviceWorker.getRegistrations();
                    await Promise.all(regs.map((r) => r.unregister()));
                  }
                  if ('caches' in window) {
                    const keys = await caches.keys();
                    await Promise.all(keys.map((k) => caches.delete(k)));
                  }
                } catch (_) {}
                window.location.replace(window.location.pathname + '?v=' + Date.now());
              }}
              style={{
                width: '100%',
                padding: '14px',
                background: 'linear-gradient(135deg, #D4A853 0%, #B8860B 100%)',
                color: '#000',
                border: 'none',
                borderRadius: '10px',
                fontWeight: 900,
                fontSize: '0.75rem',
                letterSpacing: '0.1em',
                cursor: 'pointer',
                boxShadow: '0 4px 15px rgba(212,168,83,0.35)',
                textTransform: 'uppercase'
              }}
            >
              🔄 ACTUALIZAR & CONTINUAR
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>,
)
