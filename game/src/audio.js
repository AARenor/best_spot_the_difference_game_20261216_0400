// audio.js — the night's few sounds, made with the Web Audio API and nothing else.
//
// Each cue is a short oscillator with an envelope: a bell for a new watch, a soft click for a
// proved slip, a dull knock for a click that names nothing, a hollow tone for a hint, and a
// three-note figure when the night is kept. Nothing is loaded: there are no sound files at all.

let ctx = null;

/** The context is made on the first gesture, since a browser starts it silent otherwise. */
function audio() {
  if (ctx === null) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

/** One note: a frequency, a length, a shape and a level. */
function note(freq, at, length, type, level, sweepTo) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  const start = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (sweepTo) osc.frequency.exponentialRampToValueAtTime(sweepTo, start + length);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(level, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(gain).connect(ac.destination);
  osc.start(start);
  osc.stop(start + length + 0.02);
}

/** Wakes the audio context on a click, so the later cues are audible. */
export function wake(muted) {
  if (muted) return;
  audio();
}

export function proved(muted) {
  if (muted) return;
  note(880, 0, 0.1, 'sine', 0.16);
  note(1320, 0.05, 0.14, 'sine', 0.1);
}

export function miss(muted) {
  if (muted) return;
  note(150, 0, 0.16, 'triangle', 0.1, 96);
}

export function hint(muted) {
  if (muted) return;
  note(520, 0, 0.22, 'sine', 0.09, 700);
}

export function bell(muted) {
  if (muted) return;
  note(392, 0, 0.5, 'sine', 0.13);
  note(588, 0.02, 0.42, 'sine', 0.06);
}

export function chime(muted, big) {
  if (muted) return;
  note(523, 0, 0.26, 'sine', 0.13);
  note(659, 0.14, 0.28, 'sine', 0.12);
  note(784, 0.3, 0.5, 'sine', big ? 0.14 : 0.1);
}

export function fail(muted) {
  if (muted) return;
  note(220, 0, 0.4, 'triangle', 0.1, 130);
  note(165, 0.2, 0.6, 'triangle', 0.08, 96);
}
