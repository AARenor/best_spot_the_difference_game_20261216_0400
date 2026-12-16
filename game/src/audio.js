// Short synthesised tones. One AudioContext, created lazily on the first click
// (never at load, so a headless screenshot needs no audio), and every call is
// guarded: the game is fully playable in silence.

let ctx = null;
let master = null;
let muted = false;

function ac() {
  if (muted) return null;
  if (ctx === null) {
    const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (!AC) return null;
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.18;
      master.connect(ctx.destination);
    } catch {
      ctx = null;
      return null;
    }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

export function startAudio() {
  ac();
}

export function setMuted(v) {
  muted = !!v;
}

function tone(freq, dur, { type = 'sine', gain = 0.6, slide = 0, delay = 0 } = {}) {
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + delay;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide !== 0) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  find(n = 0) {
    const base = 523.25 * Math.pow(2, Math.min(6, n) / 12);
    tone(base, 0.12, { type: 'triangle', gain: 0.55 });
    tone(base * 1.5, 0.2, { type: 'sine', gain: 0.32, delay: 0.06 });
  },
  miss() {
    tone(190, 0.18, { type: 'sawtooth', gain: 0.28, slide: -80 });
  },
  hint() {
    tone(880, 0.1, { type: 'sine', gain: 0.3 });
    tone(1174, 0.14, { type: 'sine', gain: 0.24, delay: 0.09 });
  },
  cleared() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => tone(f, 0.22, { type: 'triangle', gain: 0.4, delay: i * 0.085 }));
  },
  over() {
    const notes = [392, 329.6, 261.6, 196];
    notes.forEach((f, i) => tone(f, 0.34, { type: 'sine', gain: 0.42, delay: i * 0.14 }));
  },
  tick() {
    tone(1200, 0.05, { type: 'square', gain: 0.12 });
  },
};
