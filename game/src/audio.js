// Every sound is made with oscillators and gain envelopes; no sound file is loaded.
// The AudioContext is first created lazily inside graph(), on the first cue() or unlockAudio() call.
// A handful of synthesised cues. No files, no network, and every call is guarded so a
// browser that refuses Web Audio only loses the sound.

let ctx = null;
let master = null;

function graph() {
  if (ctx) return ctx;
  const Ctor = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!Ctor) return null;
  ctx = new Ctor();
  master = ctx.createGain();
  master.gain.value = 0.22;
  master.connect(ctx.destination);
  return ctx;
}

export function unlockAudio() {
  try {
    const c = graph();
    if (c && c.state === 'suspended') c.resume();
  } catch {
    /* no sound then */
  }
}

function blip(freq, at, length, type, gain) {
  const c = graph();
  if (!c) return;
  const osc = c.createOscillator();
  const env = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, c.currentTime + at);
  env.gain.setValueAtTime(0.0001, c.currentTime + at);
  env.gain.exponentialRampToValueAtTime(gain, c.currentTime + at + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + at + length);
  osc.connect(env);
  env.connect(master);
  osc.start(c.currentTime + at);
  osc.stop(c.currentTime + at + length + 0.02);
}

function sweep(from, to, length, gain) {
  const c = graph();
  if (!c) return;
  const osc = c.createOscillator();
  const env = c.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(from, c.currentTime);
  osc.frequency.exponentialRampToValueAtTime(to, c.currentTime + length);
  env.gain.setValueAtTime(0.0001, c.currentTime);
  env.gain.exponentialRampToValueAtTime(gain, c.currentTime + 0.03);
  env.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + length);
  osc.connect(env);
  env.connect(master);
  osc.start();
  osc.stop(c.currentTime + length + 0.02);
}

export function cue(name) {
  try {
    if (name === 'found') {
      blip(760, 0, 0.09, 'triangle', 0.5);
      blip(1140, 0.07, 0.16, 'triangle', 0.34);
    } else if (name === 'miss') {
      blip(150, 0, 0.16, 'square', 0.22);
      blip(104, 0.06, 0.2, 'square', 0.18);
    } else if (name === 'ping') {
      sweep(1320, 420, 0.6, 0.3);
    } else if (name === 'clear') {
      blip(520, 0, 0.24, 'sine', 0.34);
      blip(660, 0.1, 0.3, 'sine', 0.3);
      blip(880, 0.2, 0.44, 'sine', 0.26);
    } else if (name === 'down') {
      sweep(300, 90, 1.1, 0.26);
    }
  } catch {
    /* the cue is optional */
  }
}
