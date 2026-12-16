// A few sounds made with the browser's own oscillator: a rising chime per find, a dull thud for a
// false mark, a tick for a hint and two short fanfares. Nothing is loaded from anywhere.
let ctx = null;
let muted = false;

function ac() {
  if (!ctx) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, length, gain, type = 'sine', slide = 1) {
  const a = ac();
  if (!a || muted) return;
  const t0 = a.currentTime + start;
  const osc = a.createOscillator();
  const amp = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide !== 1) osc.frequency.exponentialRampToValueAtTime(freq * slide, t0 + length);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  osc.connect(amp).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + length + 0.02);
}

// The find's chime climbs with the streak, so a run of finds sounds like one.
export function chime(step = 0) {
  const base = 523.25 * Math.pow(2, Math.min(6, step) / 12);
  tone(base, 0, 0.18, 0.16, 'triangle');
  tone(base * 1.5, 0.06, 0.22, 0.11, 'sine');
}

// A wrong click: a low thump under a short noisy knock.
export function thud() {
  tone(150, 0, 0.2, 0.16, 'sawtooth', 0.6);
}

// A small move: the glass, a pause, a hint ringing.
export function blip() {
  tone(880, 0, 0.09, 0.09, 'square');
}

// A print cleared and the night proved.
export function fanfare() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.11, 0.32, 0.14, 'triangle'));
}

// Out of oil: the lamp going down, three falling notes.
export function fail() {
  [392, 329.63, 261.63].forEach((f, i) => tone(f, i * 0.13, 0.3, 0.13, 'sine'));
}

export function setMuted(next) {
  muted = Boolean(next);
  if (context !== null) master.gain.value = muted ? 0 : 0.28;
}

export function isMuted() {
  return muted;
}
