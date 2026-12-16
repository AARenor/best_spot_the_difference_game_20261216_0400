// audio.js — the plate room's five sounds, made with the Web Audio API and no
// files: a soft bell that rises with the streak, a knock on a miss, a flick on
// the blink comparator, a chime for a cleared plate and a low fall for dawn.
// The context opens on the first input, as browsers require.

export function createAudio() {
  let ctx = null;
  let master = null;

  function open() {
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

  function tone(freq, length, type, gain, when = 0, glide = 0) {
    if (!open()) return;
    const t = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (glide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + glide), t + length);
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.exponentialRampToValueAtTime(gain, t + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(amp);
    amp.connect(master);
    osc.start(t);
    osc.stop(t + length + 0.02);
  }

  return {
    open,
    // A bell: a sine fundamental with a quiet fifth above it, pitch by streak.
    bell(streak = 1) {
      const step = Math.min(11, Math.max(0, streak - 1));
      const root = 523.25 * Math.pow(2, step / 12);
      tone(root, 0.5, 'sine', 0.22);
      tone(root * 1.5, 0.34, 'sine', 0.09, 0.01);
      tone(root * 2, 0.22, 'triangle', 0.045, 0.02);
    },
    // A knock: a short low square with a fast decay, for a click on nothing.
    knock() {
      tone(150, 0.12, 'square', 0.09, 0, -55);
      tone(88, 0.16, 'sine', 0.12, 0.01);
    },
    // A flick: two very short high blips, like a shutter changing its mind.
    flick() {
      tone(880, 0.05, 'triangle', 0.08);
      tone(1240, 0.05, 'triangle', 0.07, 0.07);
    },
    // A chime: a rising third, bright and short, on a cleared plate.
    chime() {
      tone(659.25, 0.5, 'sine', 0.16);
      tone(830.61, 0.55, 'sine', 0.13, 0.09);
      tone(987.77, 0.7, 'sine', 0.1, 0.18);
    },
    // A fall: the dawn arriving under the hunt, low and slow.
    fall() {
      tone(329.63, 1.4, 'sine', 0.16, 0, -200);
      tone(164.81, 1.8, 'triangle', 0.12, 0.08, -70);
    },
  };
}
