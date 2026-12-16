// The sounds of a find, a miss, a hint and a scene cleared, synthesised on the spot with one
// oscillator and one noise buffer: no audio file is loaded and the game still runs with the sound off.
let context = null;
let master = null;
let noise = null;
let muted = false;

function ensure() {
  if (context) return context;
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;
  context = new AudioCtor();
  master = context.createGain();
  master.gain.value = 0.22;
  master.connect(context.destination);
  // A second of noise, reused for the miss and the sweep.
  noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
  const data = noise.getChannelData(0);
  for (let index = 0; index < data.length; index += 1) data[index] = (Math.random() * 2 - 1) * (1 - index / data.length);
  return context;
}

/** Must be called from a real user gesture the first time, or the browser keeps the audio asleep. */
export function wakeAudio() {
  const ctx = ensure();
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = value ? 0 : 0.22;
}

export function isMuted() {
  return muted;
}

function tone({ from, to, seconds, type = 'sine', gain = 0.6, delay = 0 }) {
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
  const base = 620 + Math.min(4, streak) * 70;
  tone({ from: base, to: base * 1.5, seconds: 0.14, type: 'triangle', gain: 0.55 });
  tone({ from: base * 1.5, to: base * 2.1, seconds: 0.2, type: 'sine', gain: 0.4, delay: 0.09 });
}

/** A miss: one dull knock, downward. */
export function soundMiss() {
  tone({ from: 220, to: 96, seconds: 0.22, type: 'square', gain: 0.3 });
}

/** A hint: a soft rising chime, quieter than a find so it never reads as one. */
export function soundHint() {
  tone({ from: 880, to: 1180, seconds: 0.26, type: 'sine', gain: 0.24 });
}

/** A scene cleared: a small four-note figure. */
export function soundSceneClear() {
  const notes = [523, 659, 784, 1046];
  notes.forEach((note, index) => tone({ from: note, to: note, seconds: 0.22, type: 'triangle', gain: 0.4, delay: index * 0.1 }));
}

/** The run's end: the same figure, lower and slower. */
export function soundRunEnd() {
  const notes = [392, 523, 659, 523];
  notes.forEach((note, index) => tone({ from: note, to: note, seconds: 0.4, type: 'sine', gain: 0.42, delay: index * 0.16 }));
}

/** The last ten seconds tick, so the pressure is heard as well as seen. */
export function soundTick() {
  tone({ from: 1200, to: 900, seconds: 0.05, type: 'square', gain: 0.16 });
}
