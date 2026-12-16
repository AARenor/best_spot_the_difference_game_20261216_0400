// The room's sound, made in the browser: a soft bell for a find, a wooden knock for a miss, a
// papery flick for the blink comparator and a low chime when a plate clears. No files, no network;
// the AudioContext is opened on the player's first click or key, as browsers require.
let context = null;

function open() {
  if (context === null) {
    const Ctor = window.AudioContext ?? window.webkitAudioContext;
    if (Ctor === undefined) return null;
    context = new Ctor();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

function note(freq, at, length, gain, type = 'sine') {
  const audio = open();
  if (audio === null) return;
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audio.currentTime + at);
  amp.gain.setValueAtTime(0, audio.currentTime + at);
  amp.gain.linearRampToValueAtTime(gain, audio.currentTime + at + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0008, audio.currentTime + at + length);
  osc.connect(amp).connect(audio.destination);
  osc.start(audio.currentTime + at);
  osc.stop(audio.currentTime + at + length + 0.05);
}

export function soundFind(streak) {
  const base = 660 * Math.pow(1.0595, Math.min(9, streak));
  note(base, 0, 0.32, 0.16, 'triangle');
  note(base * 1.5, 0.035, 0.26, 0.09, 'sine');
}

export function soundMiss() {
  note(150, 0, 0.16, 0.13, 'square');
  note(112, 0.06, 0.22, 0.1, 'sine');
}

export function soundBlink() {
  note(900, 0, 0.1, 0.05, 'sawtooth');
  note(700, 0.07, 0.1, 0.05, 'sawtooth');
}

export function soundClear() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => note(f, i * 0.09, 0.5, 0.12, 'triangle'));
}

export function soundLose() {
  [392, 329.6, 261.6, 196].forEach((f, i) => note(f, i * 0.13, 0.5, 0.11, 'sine'));
}

export function warmAudio() {
  open();
}
