// Motor acústico unificado para RTG: un único AudioContext compartido,
// pulso binaural estéreo, Ruido Marrón envolvente, señales de fase (ojos cerrados)
// y bloqueo de pantalla (Screen Wake Lock).

let sharedAudioCtx = null;
let activeOscLeft = null;
let activeOscRight = null;
let activeNoiseSource = null;
let activeWakeLock = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    sharedAudioCtx = new Ctor();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function requestWakeLock() {
  try {
    if (typeof navigator !== 'undefined' && 'wakeLock' in navigator && !activeWakeLock) {
      navigator.wakeLock.request('screen').then(lock => {
        activeWakeLock = lock;
        lock.addEventListener('release', () => {
          if (activeWakeLock === lock) activeWakeLock = null;
        });
      }).catch(() => {});
    }
  } catch {}
}

export function releaseWakeLock() {
  try {
    if (activeWakeLock) {
      const lock = activeWakeLock;
      activeWakeLock = null;
      lock.release().catch(() => {});
    }
  } catch {}
}

export function stopAcousticShield({ releaseLock = true } = {}) {
  [activeOscLeft, activeOscRight, activeNoiseSource].forEach(node => {
    if (node) {
      try { node.stop(); } catch {}
      try { node.disconnect(); } catch {}
    }
  });
  activeOscLeft = null;
  activeOscRight = null;
  activeNoiseSource = null;
  if (releaseLock) releaseWakeLock();
}

export function startAcousticShield({
  baseFreq = 160,
  beatFreq = 6,
  brownNoise = true,
  binauralVolume = 0.035,
  noiseVolume = 0.014,
  wakeLock = true
} = {}) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    stopAcousticShield({ releaseLock: false });
    if (wakeLock) requestWakeLock();

    const oscLeft = ctx.createOscillator();
    const oscRight = ctx.createOscillator();
    const pannerLeft = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    const pannerRight = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    const binauralGain = ctx.createGain();
    binauralGain.gain.setValueAtTime(binauralVolume, ctx.currentTime);

    if (pannerLeft && pannerRight) {
      pannerLeft.pan.value = -1;
      pannerRight.pan.value = 1;
      oscLeft.connect(pannerLeft);
      pannerLeft.connect(binauralGain);
      oscRight.connect(pannerRight);
      pannerRight.connect(binauralGain);
    } else {
      oscLeft.connect(binauralGain);
      oscRight.connect(binauralGain);
    }

    oscLeft.type = 'sine';
    oscLeft.frequency.value = Math.max(40, baseFreq - beatFreq / 2);
    oscRight.type = 'sine';
    oscRight.frequency.value = baseFreq + beatFreq / 2;
    binauralGain.connect(ctx.destination);
    oscLeft.start();
    oscRight.start();
    activeOscLeft = oscLeft;
    activeOscRight = oscRight;

    if (brownNoise) {
      const bufferSize = 8 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= 3.5;
      }
      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;
      noiseSource.loop = true;
      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(noiseVolume, ctx.currentTime);
      noiseSource.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noiseSource.start();
      activeNoiseSource = noiseSource;
    }
  } catch (e) {
    console.warn('Acoustic shield init failed:', e);
  }
}

const PHASE_CUE_FREQS = {
  inhale: 528,
  inhale1: 528,
  inhale2: 639,
  hold: 432,
  isometric: 432,
  recovery: 528,
  exhale: 396,
  holdEmpty: 285,
  apnea: 285
};

export function playBreathPhaseCue(phase, enabled = true) {
  if (!enabled) return;
  const freq = PHASE_CUE_FREQS[phase];
  if (!freq) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const cueGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    cueGain.gain.setValueAtTime(0.04, ctx.currentTime);
    cueGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
    osc.connect(cueGain);
    cueGain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.26);
  } catch {}
}
