const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
let ctx = null, muted = false;

function ac() {
  if (!AC) return null;
  if (!ctx) { try { ctx = new AC(); } catch (e) { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function note(freq, at, dur, gain, type) {
  const c = ac();
  if (!c || muted) return;
  try {
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + dur + 0.05);
  } catch (e) { /* silence is fine */ }
}

export function chime(step = 0) {
  const notes = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5, 1174.66, 1318.51];
  const f = notes[Math.max(0, Math.min(notes.length - 1, step))];
  note(f, 0, 0.34, 0.12, 'triangle'); note(f * 1.5, 0.06, 0.26, 0.07, 'sine');
}
export function thud() { note(88, 0, 0.22, 0.16, 'sawtooth'); note(64, 0.02, 0.18, 0.1, 'sine'); }
export function tick() { note(1760, 0, 0.06, 0.05, 'square'); }
export function fanfare() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => note(f, i * 0.14, 0.42, 0.11, 'triangle')); }
export function fail() { [392, 329.63, 261.63].forEach((f, i) => note(f, i * 0.18, 0.5, 0.1, 'sine')); }
export function setMuted(v) { muted = !!v; }
export function isMuted() { return muted; }
