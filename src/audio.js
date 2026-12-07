// Simple Web Audio API synth - no external files
let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function beep({ freq = 440, duration = 0.12, type = 'square', volume = 0.12, slide = 0, attack = 0.005, release = 0.05, delay = 0 }) {
  const c = ensure();
  if (!c || muted) return;
  const t = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.linearRampToValueAtTime(Math.max(40, freq + slide), t + duration);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(volume, t + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration + release);
  osc.connect(gain).connect(c.destination);
  osc.start(t);
  osc.stop(t + duration + release + 0.02);
}

function noise({ duration = 0.1, volume = 0.08, delay = 0, highpass = 800 }) {
  const c = ensure();
  if (!c || muted) return;
  const t = c.currentTime + delay;
  const bufferSize = Math.floor(c.sampleRate * duration);
  const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buffer;
  const gain = c.createGain();
  const filter = c.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = highpass;
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  src.connect(filter).connect(gain).connect(c.destination);
  src.start(t);
  src.stop(t + duration + 0.02);
}

export const Audio = {
  unlock() { ensure(); },
  toggleMute() { muted = !muted; return muted; },
  isMuted() { return muted; },

  step() {
    noise({ duration: 0.04, volume: 0.04, highpass: 1200 });
  },
  dialogOpen() {
    beep({ freq: 520, duration: 0.07, type: 'square', volume: 0.07 });
    beep({ freq: 780, duration: 0.09, type: 'square', volume: 0.07, delay: 0.06 });
  },
  dialogNext() {
    beep({ freq: 660, duration: 0.05, type: 'square', volume: 0.05 });
  },
  questAccept() {
    beep({ freq: 440, duration: 0.08, type: 'square', volume: 0.08 });
    beep({ freq: 660, duration: 0.08, type: 'square', volume: 0.08, delay: 0.08 });
    beep({ freq: 880, duration: 0.14, type: 'square', volume: 0.09, delay: 0.16 });
  },
  questComplete() {
    [523, 659, 784, 1047].forEach((f, i) => {
      beep({ freq: f, duration: 0.12, type: 'square', volume: 0.08, delay: i * 0.09 });
    });
  },
  achievement() {
    [660, 880, 990, 1320].forEach((f, i) => {
      beep({ freq: f, duration: 0.1, type: 'square', volume: 0.07, delay: i * 0.08 });
    });
    beep({ freq: 1760, duration: 0.25, type: 'triangle', volume: 0.05, delay: 0.36 });
  },
  pickup() {
    beep({ freq: 880, duration: 0.06, type: 'triangle', volume: 0.08 });
    beep({ freq: 1320, duration: 0.1, type: 'triangle', volume: 0.08, delay: 0.05 });
  },
  interact() {
    beep({ freq: 440, duration: 0.05, type: 'square', volume: 0.05 });
  },
  carHorn() {
    beep({ freq: 340, duration: 0.18, type: 'sawtooth', volume: 0.06 });
    beep({ freq: 420, duration: 0.18, type: 'sawtooth', volume: 0.05, delay: 0.02 });
  },
  secret() {
    [392, 523, 659, 784, 1047].forEach((f, i) => {
      beep({ freq: f, duration: 0.1, type: 'triangle', volume: 0.06, delay: i * 0.07 });
    });
  },
  error() {
    beep({ freq: 180, duration: 0.12, type: 'square', volume: 0.06, slide: -40 });
  },
};
