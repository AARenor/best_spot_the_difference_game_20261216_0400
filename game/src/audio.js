// The sounds of a find, a miss, a hint and a bench cleared, synthesised on the spot with one
// oscillator: no audio file is loaded and the game still runs with the sound off.
let context = null;
let master = null;
let muted = false;

function ensure() {
  if (context) return context;
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;
  context = new AudioCtor();
  master = context.createGain();
  master.gain.value = 0.2;
  master.connect(context.destination);
  return context;
}

/** Must be called from a real user gesture the first time, or the browser keeps the audio asleep. */
export function wakeAudio() {
  const ctx = ensure();
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = value ? 0 : 0.2;
}

export function isMuted() {
  return muted;
}

function tone({ from, to, seconds, type = 'sine', gain = 0.5, delay = 0 }) {
  const ctx = ensure();
  if (!ctx || muted) return;
  const at = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, at);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, to), at + seconds);
  env.gain.setValueAtTime(0.0001, at);
  env.gain.exponentialRampToValueAtTime(gain, at + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
  osc.connect(env);
  env.connect(master);
  osc.start(at);
  osc.stop(at + seconds + 0.02);
}

/** A find: two bright steps up, the higher one for a longer streak. */
export function soundFind(streak = 1) {
  const base = 600 + Math.min(4, streak) * 70;
  tone({ from: base, to: base * 1.5, seconds: 0.14, type: 'triangle', gain: 0.45 });
  tone({ from: base * 1.5, to: base * 2.1, seconds: 0.2, type: 'sine', gain: 0.34, delay: 0.09 });
}

/** A miss: one dull knock, downward. */
export function soundMiss() {
  tone({ from: 220, to: 96, seconds: 0.22, type: 'square', gain: 0.26 });
}

/** A hint: a soft rising chime, quieter than a find so it never reads as one. */
export function soundHint() {
  tone({ from: 880, to: 1180, seconds: 0.26, type: 'sine', gain: 0.22 });
}

/** A bench cleared: a small four-note figure. */
export function soundSceneClear() {
  [523, 659, 784, 1046].forEach((note, index) => tone({ from: note, to: note, seconds: 0.22, type: 'triangle', gain: 0.34, delay: index * 0.1 }));
}

/** The run's end: the same figure, lower and slower. */
export function soundRunEnd() {
  [392, 523, 659, 523].forEach((note, index) => tone({ from: note, to: note, seconds: 0.4, type: 'sine', gain: 0.36, delay: index * 0.16 }));
}

/** The last ten seconds tick, so the pressure is heard as well as seen. */
export function soundTick() {
  tone({ from: 1200, to: 900, seconds: 0.05, type: 'square', gain: 0.14 });
}
