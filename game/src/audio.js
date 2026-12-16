// audio.js — the plate room's few sounds, built from oscillators alone.
// Nothing is fetched: every noise here is a Web Audio node made on demand and
// opened by the first input the player makes, as browsers require.

let ctx = null;
let master = null;

function graph() {
  if (ctx) return ctx;
  const Ctor = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!Ctor) return null;
  ctx = new Ctor();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

/** Called on the first click or key so the room may speak at all. */
export function openAudio() {
  const g = graph();
  if (g && g.state === 'suspended') g.resume();
}

function tone(frequency, seconds, type, level, delay = 0) {
  const g = graph();
  if (!g) return;
  const at = g.currentTime + delay;
  const osc = g.createOscillator();
  const gain = g.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, at);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(level, at + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
  osc.connect(gain);
  gain.connect(master);
  osc.start(at);
  osc.stop(at + seconds + 0.03);
}

function slide(from, to, seconds, type, level) {
  const g = graph();
  if (!g) return;
  const at = g.currentTime;
  const osc = g.createOscillator();
  const gain = g.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, at);
  osc.frequency.exponentialRampToValueAtTime(to, at + seconds);
  gain.gain.setValueAtTime(level, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
  osc.connect(gain);
  gain.connect(master);
  osc.start(at);
  osc.stop(at + seconds + 0.02);
}

/** A soft bell on a find, climbing a whole tone for each streak step. */
export function bell(streak) {
  const base = 523.25 * Math.pow(2, Math.min(streak, 8) / 12);
  tone(base, 0.5, 'sine', 0.22);
  tone(base * 2, 0.32, 'sine', 0.08, 0.01);
  tone(base * 1.5, 0.26, 'triangle', 0.05, 0.02);
}

/** A dry knock when a click lands on nothing worth marking. */
export function knock() {
  tone(116, 0.14, 'square', 0.10);
  tone(78, 0.2, 'triangle', 0.08, 0.01);
}

/** The blink comparator's shutter. */
export function flick() {
  tone(880, 0.05, 'square', 0.05);
  tone(660, 0.06, 'square', 0.04, 0.06);
}

/** A plate cleared: a small rising chime. */
export function chime() {
  tone(659.25, 0.34, 'sine', 0.16);
  tone(783.99, 0.34, 'sine', 0.13, 0.11);
  tone(1046.5, 0.5, 'sine', 0.12, 0.22);
}

/** The dawn arriving: a low fall under everything. */
export function dawnFall() {
  slide(220, 55, 1.5, 'sawtooth', 0.09);
  slide(110, 41, 1.6, 'triangle', 0.07);
}
