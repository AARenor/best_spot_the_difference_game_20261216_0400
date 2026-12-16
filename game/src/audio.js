// audio.js — every sound is synthesised in the browser; the game ships no audio files.

let context = null;
let muted = false;

function audio() {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  if (!context) context = new Ctor();
  if (context.state === 'suspended') context.resume().catch(() => {});
  return context;
}

function note(freq, at, length, shape, loud) {
  const ac = audio();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  const start = ac.currentTime + at;
  const end = start + length;
  osc.type = shape;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(loud, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, end);
  osc.connect(gain).connect(ac.destination);
  osc.start(start);
  osc.stop(end + 0.02);
}

function noise(at, length, loud, cutoff) {
  const ac = audio();
  if (!ac || muted) return;
  const frames = Math.floor(ac.sampleRate * length);
  const buffer = ac.createBuffer(1, frames, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i += 1) {
    const fade = 1 - i / frames;
    data[i] = (Math.random() * 2 - 1) * fade * fade;
  }
  const source = ac.createBufferSource();
  const gain = ac.createGain();
  const filter = ac.createBiquadFilter();
  const start = ac.currentTime + at;
  filter.type = 'lowpass';
  filter.frequency.value = cutoff;
  gain.gain.setValueAtTime(loud, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  source.buffer = buffer;
  source.connect(filter).connect(gain).connect(ac.destination);
  source.start(start);
}

const LADDER = [523.25, 587.33, 659.25, 783.99, 880.0, 987.77];

export function chime(step = 0) {
  const base = LADDER[Math.max(0, Math.min(LADDER.length - 1, step)) % LADDER.length];
  note(base, 0, 0.16, 'triangle', 0.16);
  note(base * 1.5, 0.06, 0.22, 'sine', 0.1);
}

export function thud() {
  note(88, 0, 0.2, 'sine', 0.22);
  noise(0, 0.14, 0.14, 620);
}

export function blip() {
  note(1046.5, 0, 0.07, 'square', 0.06);
  note(1318.5, 0.06, 0.1, 'sine', 0.07);
}

export function fanfare() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
    note(f, i * 0.12, 0.3, 'triangle', 0.14);
    note(f * 2, i * 0.12 + 0.02, 0.18, 'sine', 0.05);
  });
}

export function fail() {
  note(392, 0, 0.28, 'sawtooth', 0.1);
  note(311.13, 0.18, 0.34, 'sawtooth', 0.1);
  note(233.08, 0.4, 0.6, 'sine', 0.12);
}

export function setMuted(value) {
  muted = Boolean(value);
  return muted;
}
