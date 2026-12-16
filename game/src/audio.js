// The dive's sounds, made with the Web Audio API alone: no files, no network. A find is a bright two
// note chime, a near miss a dull thud, the sonar a falling ping, a cleared site a short rising triad,
// and the finished survey a longer phrase. Browsers refuse audio before a gesture, so every call is
// guarded and a silent game is still a working one.

let context = null;

function audio() {
  if (context) return context;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    context = new Ctor();
  } catch {
    context = null;
  }
  return context;
}

function note(ctx, freq, start, length, gain, type) {
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(gain, start + 0.014);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(amp).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + length + 0.02);
}

function phrase(steps) {
  const ctx = audio();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  const now = ctx.currentTime + 0.01;
  steps.forEach(([freq, offset, length, gain, type]) => note(ctx, freq, now + offset, length, gain, type));
}

export function playFind() {
  phrase([[784, 0, 0.12, 0.12, 'triangle'], [1175, 0.07, 0.22, 0.1, 'sine']]);
}

export function playMiss() {
  phrase([[164, 0, 0.16, 0.09, 'sawtooth']]);
}

export function playHint() {
  phrase([[880, 0, 0.1, 0.07, 'sine'], [660, 0.12, 0.18, 0.06, 'sine'], [440, 0.26, 0.26, 0.05, 'sine']]);
}

export function playSite() {
  phrase([[523, 0, 0.14, 0.09, 'triangle'], [659, 0.1, 0.14, 0.09, 'triangle'], [784, 0.2, 0.3, 0.1, 'triangle']]);
}

export function playWin() {
  phrase([
    [523, 0, 0.16, 0.1, 'triangle'],
    [659, 0.13, 0.16, 0.1, 'triangle'],
    [784, 0.26, 0.18, 0.1, 'triangle'],
    [1046, 0.4, 0.42, 0.11, 'sine'],
  ]);
}
