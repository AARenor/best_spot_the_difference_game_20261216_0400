// audio.js — the plate room's five sounds, all synthesised, no files.
//
// A bell per find that climbs with the streak, a knock on a miss, a flick on a
// blink, a chime when a plate clears and a low fall when the dawn wins. The
// context is opened on the player's first input, as browsers require.

let ctx = null;
let master = null;

function ensure() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

export function unlockAudio() {
  const c = ensure();
  if (c && c.state === 'suspended') c.resume();
}

function tone(frequency, at, length, gain, type, glide) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, at);
  if (glide) osc.frequency.exponentialRampToValueAtTime(glide, at + length);
  env.gain.setValueAtTime(0.0001, at);
  env.gain.exponentialRampToValueAtTime(gain, at + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(env);
  env.connect(master);
  osc.start(at);
  osc.stop(at + length + 0.05);
}

// A soft struck bell, two partials a fifth apart.
export function bell(streak) {
  if (!ensure()) return;
  const t = ctx.currentTime;
  const base = 392 * Math.pow(2, Math.min(9, Math.max(0, streak)) / 12);
  tone(base, t, 0.5, 0.26, 'sine');
  tone(base * 1.5, t, 0.36, 0.12, 'sine');
  tone(base * 2.01, t + 0.01, 0.22, 0.05, 'triangle');
}

export function knock() {
  if (!ensure()) return;
  const t = ctx.currentTime;
  tone(150, t, 0.16, 0.3, 'square', 72);
  tone(96, t + 0.01, 0.22, 0.18, 'sine', 54);
}

export function flick() {
  if (!ensure()) return;
  const t = ctx.currentTime;
  tone(1180, t, 0.05, 0.14, 'triangle');
  tone(880, t + 0.06, 0.05, 0.11, 'triangle');
  tone(1320, t + 0.12, 0.08, 0.1, 'sine');
}

export function chime() {
  if (!ensure()) return;
  const t = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  for (let i = 0; i < notes.length; i += 1) {
    tone(notes[i], t + i * 0.085, 0.55, 0.18, 'sine');
  }
}

export function fall() {
  if (!ensure()) return;
  const t = ctx.currentTime;
  tone(220, t, 0.8, 0.22, 'sine', 62);
  tone(110, t + 0.05, 1.1, 0.18, 'triangle', 44);
}

export function toolBlip() {
  if (!ensure()) return;
  tone(660, ctx.currentTime, 0.09, 0.1, 'sine', 990);
}
