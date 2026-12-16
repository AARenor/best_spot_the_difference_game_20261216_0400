// Every sound the glasshouse makes, from plain oscillators and filters: a bell for a find, a dull
// knock for a wrong click, a rising pair when a sweep is cleared, and a thin tick while the clock
// runs low. No audio files, so the game still loads nothing over the network.
//
// The page may not open an AudioContext until the reader has touched it, and some browsers have none
// at all: every call here is guarded, so a silent browser still plays a whole game.

let audio = null;
let master = null;
let muted = false;

function ensure() {
  if (audio) return audio;
  const Ctor = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  if (!Ctor) return null;
  try {
    audio = new Ctor();
    master = audio.createGain();
    master.gain.value = 0.5;
    master.connect(audio.destination);
  } catch {
    audio = null;
    master = null;
  }
  return audio;
}

/** Called on the first click or key: opens the audio context and lets it run. */
export function unlockAudio() {
  const ctx = ensure();
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

export function setMuted(on) {
  muted = on;
  if (master) master.gain.value = on ? 0 : 0.5;
}

export function isMuted() {
  return muted;
}

function tone({ freq, to, type, gain, begin, length, sweep }) {
  const ctx = ensure();
  if (!ctx || !master || muted) return;
  try {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    const t0 = ctx.currentTime + begin;
    osc.frequency.setValueAtTime(freq, t0);
    if (sweep && to) osc.frequency.exponentialRampToValueAtTime(to, t0 + length);
    amp.gain.setValueAtTime(0.0001, t0);
    amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.014);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
    osc.connect(amp);
    amp.connect(master);
    osc.start(t0);
    osc.stop(t0 + length + 0.03);
  } catch {
    // A browser that will not make a tone still plays the game; only the sound is lost.
  }
}

/** A find: two struck bell partials, the second a fifth up, lifted by the streak. */
export function foundCue(streak) {
  const lift = Math.min(4, streak) * 22;
  tone({ freq: 660 + lift, type: 'triangle', gain: 0.26, begin: 0, length: 0.22 });
  tone({ freq: 990 + lift, type: 'sine', gain: 0.16, begin: 0.05, length: 0.3 });
}

/** A wrong click: a short wooden knock. */
export function missCue() {
  tone({ freq: 190, to: 96, type: 'square', gain: 0.13, begin: 0, length: 0.16, sweep: true });
}

/** A hint: a soft glass ping that sweeps up. */
export function hintCue() {
  tone({ freq: 520, to: 880, type: 'sine', gain: 0.18, begin: 0, length: 0.34, sweep: true });
}

/** The sweep cleared: three rising notes. */
export function clearCue() {
  [0, 0.12, 0.24].forEach((begin, i) => {
    tone({ freq: 520 * (1 + i * 0.26), type: 'triangle', gain: 0.22, begin, length: 0.36 });
  });
}

/** The last seconds: one thin tick a second. */
export function tickCue() {
  tone({ freq: 1180, type: 'sine', gain: 0.07, begin: 0, length: 0.07 });
}

/** The run's end: a low fall, so a lost clock is heard as well as seen. */
export function overCue() {
  tone({ freq: 300, to: 120, type: 'sawtooth', gain: 0.12, begin: 0, length: 0.7, sweep: true });
}
