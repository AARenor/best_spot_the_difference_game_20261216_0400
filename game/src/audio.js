// Sound synthesised on the spot: no files, no network, one AudioContext made on the first gesture.

let context = null;
let master = null;
let muted = false;

function ac() {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  if (context === null) {
    context = new Ctor();
    master = context.createGain();
    master.gain.value = 0.28;
    master.connect(context.destination);
  }
  if (context.state === 'suspended') context.resume().catch(() => {});
  return context;
}

// One shaped tone: a triangle through its own envelope, silent when muted.
function tone(freq, at, length, gain, type) {
  const ctx = ac();
  if (ctx === null || muted) return;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type || 'triangle';
  osc.frequency.setValueAtTime(freq, ctx.currentTime + at);
  env.gain.setValueAtTime(0.0001, ctx.currentTime + at);
  env.gain.exponentialRampToValueAtTime(gain, ctx.currentTime + at + 0.014);
  env.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + length);
  osc.connect(env);
  env.connect(master);
  osc.start(ctx.currentTime + at);
  osc.stop(ctx.currentTime + at + length + 0.03);
}

function noise(at, length, gain, hz) {
  const ctx = ac();
  if (ctx === null || muted) return;
  const frames = Math.floor(ctx.sampleRate * length);
  const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / frames) ** 2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = hz;
  const env = ctx.createGain();
  env.gain.value = gain;
  src.connect(filter);
  filter.connect(env);
  env.connect(master);
  src.start(ctx.currentTime + at);
}

// A find: the note climbs with each mark of the print.
export function chime(step) {
  const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
  const freq = scale[Math.max(0, Math.min(scale.length - 1, step))];
  tone(freq, 0, 0.32, 0.20, 'triangle');
  tone(freq * 2, 0.02, 0.22, 0.07, 'sine');
}

// A wrong click: a low thump under a short noisy knock.
export function thud() {
  tone(104, 0, 0.22, 0.24, 'sine');
  tone(70, 0.01, 0.3, 0.14, 'triangle');
  noise(0, 0.14, 0.12, 900);
}

// A small move: the glass, a pause, a hint ringing.
export function blip() {
  tone(760, 0, 0.09, 0.10, 'square');
  tone(1013, 0.05, 0.1, 0.06, 'sine');
}

// A print cleared and the night proved.
export function fanfare() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => {
    tone(freq, i * 0.11, 0.5, 0.16, 'triangle');
    tone(freq / 2, i * 0.11, 0.45, 0.07, 'sine');
  });
}

// Out of oil: the lamp going down, three falling notes.
export function fail() {
  [392, 311.13, 233.08].forEach((freq, i) => {
    tone(freq, i * 0.16, 0.62, 0.18, 'sine');
  });
  noise(0.44, 0.5, 0.06, 320);
}

export function setMuted(next) {
  muted = Boolean(next);
  if (context !== null) master.gain.value = muted ? 0 : 0.28;
  return muted;
}

export function isMuted() {
  return muted;
}
