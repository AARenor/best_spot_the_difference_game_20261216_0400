/**
 * The attic's sound: every cue is synthesised with the Web Audio API at the moment it is asked for, so there
 * are no audio files to load and nothing to download. A browser without Web Audio just stays silent.
 */

/** A soft bell note: one oscillator into one gain, a short attack so nothing clicks, an exponential release. */
function note(ctx, freq, at, dur, wave, level) {
  const t0 = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = wave;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(level, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

/** A sweep: the same pair of nodes, but the pitch climbs (or falls) across the note instead of holding. */
function sweep(ctx, from, to, at, dur, wave, level) {
  const t0 = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = wave;
  osc.frequency.setValueAtTime(from, t0);
  osc.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(level, t0 + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

/** The cues the game plays back, each a no-op until `unlock` has opened the AudioContext. */
export function createSound() {
  let ctx = null;
  let silenced = false;

  /** The context, made on first use; a browser that refuses or lacks Web Audio leaves `silenced` set. */
  function context() {
    if (silenced) return null;
    if (ctx === null) {
      try {
        const Ctor = globalThis.AudioContext || globalThis.webkitAudioContext;
        if (typeof Ctor !== 'function') {
          silenced = true;
          return null;
        }
        ctx = new Ctor();
      } catch {
        silenced = true;
        return null;
      }
    }
    return ctx;
  }

  /** Everything below tolerates a closed or missing context: a failed cue is never a failed game. */
  function ready() {
    const c = context();
    if (c === null) return null;
    if (c.state === 'suspended') {
      try {
        void c.resume();
      } catch {
        return null;
      }
    }
    if (c.state === 'closed') return null;
    return c;
  }

  return {
    /** Call on the first gesture: browsers only start audio from one, and a suspended context is resumed. */
    unlock() {
      ready();
    },

    /** A slip found: a bell that climbs with the ledger's length, so the hunt rises as it goes. */
    caught(n) {
      const c = ready();
      if (c === null) return;
      const step = Math.min(Math.max(n | 0, 1), 12);
      const base = 523.25 * Math.pow(2, (step - 1) / 12);
      note(c, base, 0, 0.32, 'triangle', 0.09);
      note(c, base * 1.5, 0.06, 0.28, 'sine', 0.05);
    },

    /** A slip missed: a dry low knock, short and dull, no pitch to speak of. */
    missed() {
      const c = ready();
      if (c === null) return;
      note(c, 110, 0, 0.12, 'triangle', 0.1);
      note(c, 82, 0.01, 0.1, 'sine', 0.06);
    },

    /** The lens taken up: a soft rising sweep, low enough to sit under the picture. */
    lens() {
      const c = ready();
      if (c === null) return;
      sweep(c, 320, 720, 0, 0.34, 'sine', 0.05);
    },

    /** The three prints compared: three quick rising notes. */
    swept() {
      const c = ready();
      if (c === null) return;
      note(c, 392, 0, 0.16, 'triangle', 0.07);
      note(c, 493.88, 0.09, 0.16, 'triangle', 0.07);
      note(c, 587.33, 0.18, 0.22, 'triangle', 0.07);
    },

    /** The ledger closed: four rising notes, the attic's one flourish. */
    won() {
      const c = ready();
      if (c === null) return;
      note(c, 392, 0, 0.2, 'triangle', 0.08);
      note(c, 523.25, 0.11, 0.2, 'triangle', 0.08);
      note(c, 659.25, 0.22, 0.22, 'triangle', 0.08);
      note(c, 783.99, 0.34, 0.42, 'sine', 0.09);
    },

    /** The clock run out: two falling notes, the second left to fade. */
    lost() {
      const c = ready();
      if (c === null) return;
      note(c, 392, 0, 0.3, 'triangle', 0.08);
      note(c, 261.63, 0.18, 0.55, 'sine', 0.08);
    },
  };
}
