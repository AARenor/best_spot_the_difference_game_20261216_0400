// Audio: the plate room's own sounds, made in the browser with Web Audio.
//
// No files and no network: a soft bell for a find whose pitch climbs with the
// streak, a wooden knock for a miss, a papery flick for the blink comparator, a
// low chime when a plate clears and a fall when the dawn wins. The AudioContext
// is opened on the player's first click or key, as browsers require.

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
  const start = audio.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  amp.gain.setValueAtTime(0, start);
  amp.gain.linearRampToValueAtTime(gain, start + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0008, start + length);
  osc.connect(amp).connect(audio.destination);
  osc.start(start);
  osc.stop(start + length + 0.05);
}

export function openAudio() {
  open();
}

export function bell(streak) {
  const base = 660 * Math.pow(1.0595, Math.min(9, streak));
  note(base, 0, 0.32, 0.16, 'triangle');
  note(base * 1.5, 0.035, 0.26, 0.09, 'sine');
}

export function knock() {
  note(150, 0, 0.16, 0.13, 'square');
  note(112, 0.06, 0.22, 0.1, 'sine');
}

export function flick() {
  note(900, 0, 0.1, 0.05, 'sawtooth');
  note(700, 0.07, 0.1, 0.05, 'sawtooth');
}

export function chime() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => note(f, i * 0.09, 0.5, 0.12, 'triangle'));
}

export function fall() {
  [392, 329.6, 261.6, 196].forEach((f, i) => note(f, i * 0.13, 0.5, 0.11, 'sine'));
}
