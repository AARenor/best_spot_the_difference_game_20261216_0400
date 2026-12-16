// Short synthesised tones: one AudioContext, started on the first click, never required.
let ctx = null;
let master = null;
let muted = false;

function ac() {
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!ctx) {
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.16;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function unlockAudio() {
  try { ac(); } catch (e) { /* sound is never required */ }
}

/** A short tone. `at` is an offset in seconds from now. */
function tone(freq, dur, type = 'sine', at = 0, vol = 1, glideTo = null) {
  const c = ac();
  if (!c || muted) return;
  const t0 = c.currentTime + at;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(0.9 * vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, at = 0, vol = 0.5) {
  const c = ac();
  if (!c || muted) return;
  const n = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, n, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const src = c.createBufferSource();
  src.buffer = buf;
  const g = c.createGain();
  g.gain.value = vol;
  const f = c.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = 900;
  src.connect(f);
  f.connect(g);
  g.connect(master);
  src.start(c.currentTime + at);
}

export const sfx = {
  find() {
    tone(660, 0.12, 'triangle', 0, 0.7);
    tone(990, 0.16, 'triangle', 0.075, 0.55);
  },
  miss() {
    tone(190, 0.22, 'sawtooth', 0, 0.45, 90);
    noise(0.12, 0, 0.18);
  },
  hint() {
    tone(520, 0.16, 'sine', 0, 0.5);
    tone(780, 0.2, 'sine', 0.1, 0.4);
  },
  cleared() {
    const notes = [523, 659, 784, 1046];
    notes.forEach((f, i) => tone(f, 0.24, 'triangle', i * 0.1, 0.55));
  },
  over() {
    const notes = [523, 440, 349, 262];
    notes.forEach((f, i) => tone(f, 0.3, 'sine', i * 0.13, 0.5));
  },
};

export function setMuted(v) {
  muted = !!v;
}
