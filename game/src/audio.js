// A very small voice for the frame: a chime for a find, a click for a mark that finds nothing, a
// low note for the clock, and a rising third when a pull proves clean. Built lazily on the first
// gesture, because a browser will not start a context before one.
let ctx = null;
let muted = false;

function ac() {
  if (muted) return null;
  if (ctx === null) {
    const Ctor = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Ctor) return null;
    try {
      ctx = new Ctor();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(frequency, seconds, type, gain, when = 0) {
  const a = ac();
  if (a === null) return;
  const t0 = a.currentTime + when;
  const osc = a.createOscillator();
  const amp = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  osc.connect(amp).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + seconds + 0.02);
}

/** Two notes a fifth apart: the sound a find makes. */
export function chime(step = 0) {
  const base = 523.25 * Math.pow(2, Math.min(step, 9) / 12);
  tone(base, 0.18, 'sine', 0.16);
  tone(base * 1.5, 0.3, 'sine', 0.1, 0.055);
}

export function thud() {
  tone(116, 0.18, 'triangle', 0.13);
}

export function tick() {
  tone(880, 0.05, 'square', 0.03);
}

export function fanfare() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.42, 'sine', 0.12, i * 0.1));
}

export function fail() {
  [392, 329.63, 261.63].forEach((f, i) => tone(f, 0.4, 'triangle', 0.11, i * 0.13));
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}
