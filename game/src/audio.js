// The Twin Glasshouse - every sound is a bare oscillator; there are no audio files.
// Nothing here may throw: a browser without Web Audio simply stays silent.

let ctx = null;
let master = null;
let muted = false;

const LEVEL = 0.5;

function audio() {
  try {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(function () {});
      return ctx;
    }
    const Ctor = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (!Ctor) return null;
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : LEVEL;
    master.connect(ctx.destination);
    if (ctx.state === 'suspended') ctx.resume().catch(function () {});
    return ctx;
  } catch (err) {
    ctx = null;
    master = null;
    return null;
  }
}

// Called from the first click or key: opens the context and wakes it if needed.
export function unlockAudio() {
  audio();
}

export function setMuted(on) {
  muted = !!on;
  try {
    if (ctx && master) master.gain.setTargetAtTime(muted ? 0 : LEVEL, ctx.currentTime, 0.015);
  } catch (err) { /* stay silent */ }
}

export function isMuted() {
  return muted;
}

function play(freq, at, dur, options) {
  const c = ctx;
  if (!c || muted) return;
  const o = options || {};
  try {
    const start = c.currentTime + at;
    const osc = c.createOscillator();
    const amp = c.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(freq, start);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), start + dur);
    const peak = o.gain == null ? 0.12 : o.gain;
    amp.gain.setValueAtTime(0.0001, start);
    amp.gain.exponentialRampToValueAtTime(peak, start + (o.attack || 0.008));
    amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(amp);
    amp.connect(master);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  } catch (err) { /* stay silent */ }
}

// A struck bell partial: fast strike, long ring.
function strike(freq, at, dur, gain) {
  play(freq, at, dur, { type: 'sine', gain, attack: 0.005 });
}

export function foundCue(streak) {
  if (!ctx || muted) return;
  // Each quick find lifts the pair a little, so a run of finds climbs the octave.
  const steps = Math.max(0, Math.min(5, (streak || 1) - 1));
  const base = 523.25 * Math.pow(2, steps * 1.5 / 12);
  strike(base, 0, 0.7, 0.17);
  strike(base * 1.5, 0.06, 0.85, 0.14); // the second partial, a fifth up
}

export function missCue() {
  play(196, 0, 0.2, { type: 'triangle', gain: 0.22, to: 86, attack: 0.004 });
  play(84, 0, 0.16, { type: 'sine', gain: 0.1, to: 58 });
}

export function hintCue() {
  play(740, 0, 0.38, { type: 'sine', gain: 0.08, to: 1480, attack: 0.03 });
  play(1480, 0.02, 0.22, { type: 'sine', gain: 0.025, to: 2960, attack: 0.04 });
}

export function clearCue() {
  const notes = [523.25, 659.25, 783.99];
  for (let i = 0; i < notes.length; i++) {
    strike(notes[i], i * 0.13, 0.55, 0.12);
    strike(notes[i] * 2, i * 0.13, 0.3, 0.03);
  }
}

export function tickCue() {
  play(1568, 0, 0.035, { type: 'square', gain: 0.03, to: 1240, attack: 0.002 });
}

export function overCue() {
  play(196, 0, 0.95, { type: 'triangle', gain: 0.18, to: 62 });
  play(98, 0, 1.1, { type: 'sine', gain: 0.1, to: 49 });
}
