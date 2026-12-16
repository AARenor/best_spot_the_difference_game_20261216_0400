// audio.js -- three small sounds, all synthesised: a chime for a find, a dull knock for a miss and a
// low swell for the clock running out. The context is made on the first gesture, as browsers ask,
// and every call is safe before then.
export function createAudio() {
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

  /** One shaped note: an oscillator with a short envelope, panned by `pan`. */
  function note(freq, at, length, gain, shape, pan) {
    const c = ensure();
    if (!c) return;
    const t = c.currentTime + at;
    const osc = c.createOscillator();
    const env = c.createGain();
    const panner = c.createStereoPanner ? c.createStereoPanner() : null;
    osc.type = shape || 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(gain, t + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(env);
    if (panner) {
      panner.pan.value = pan || 0;
      env.connect(panner);
      panner.connect(master);
    } else {
      env.connect(master);
    }
    osc.start(t);
    osc.stop(t + length + 0.05);
  }

  return {
    /** A find: a bright two-note rise, higher for the last slip on a print. */
    find(last) {
      note(880, 0, 0.18, 0.22, 'triangle', -0.2);
      note(last ? 1320 : 1174, 0.07, 0.26, 0.18, 'sine', 0.2);
      if (last) note(1760, 0.16, 0.34, 0.12, 'sine', 0);
    },
    /** A miss: one dull knock, low and short. */
    miss() {
      note(196, 0, 0.14, 0.2, 'square', 0);
      note(146, 0.04, 0.16, 0.12, 'sawtooth', 0.1);
    },
    /** The lens: a soft upward sweep that says a hint was spent. */
    lens() {
      note(523, 0, 0.22, 0.13, 'sine', -0.3);
      note(784, 0.08, 0.3, 0.1, 'sine', 0.3);
    },
    /** A print cleared: three rising notes. */
    clear() {
      note(587, 0, 0.2, 0.18, 'triangle', -0.2);
      note(784, 0.1, 0.22, 0.17, 'triangle', 0);
      note(1174, 0.2, 0.36, 0.14, 'sine', 0.2);
    },
    /** The day is over: a slow fall to a low hum. */
    fade() {
      note(392, 0, 0.5, 0.16, 'sine', 0);
      note(294, 0.22, 0.7, 0.14, 'sine', 0);
      note(196, 0.48, 1.1, 0.1, 'triangle', 0);
    },
    /** Start the context from a gesture; returns nothing. */
    wake() {
      ensure();
    },
  };
}
