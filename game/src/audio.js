// The attic's own sounds, synthesised on the spot with one oscillator each: no files, no network. A
// find is a struck glass note that rises as the sweep goes on; a false mark is a dry knock; a lens is
// a soft sweep; the end of a print is a small three-note rise.
export function createSound() {
  let audio = null;

  /** Browsers only allow sound after a gesture: open the context on the first click or key. */
  function unlock() {
    if (audio) {
      if (audio.state === 'suspended') audio.resume();
      return;
    }
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return;
    try {
      audio = new Ctor();
    } catch {
      audio = null;
    }
  }

  /** One shaped note: `from` to `to` hertz over `dur` seconds, quietened as it fades. */
  function note(from, to, dur, gain, kind) {
    if (!audio) return;
    const t = audio.currentTime;
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.type = kind || 'sine';
    osc.frequency.setValueAtTime(from, t);
    if (to !== from) osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.exponentialRampToValueAtTime(gain, t + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(audio.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  return {
    unlock,
    /** A find: the note climbs with each find on the print, so the ear hears the sweep fill up. */
    caught(n) {
      const base = 392 * Math.pow(2, Math.min(9, n - 1) / 12);
      note(base, base * 1.5, 0.18, 0.10, 'triangle');
      note(base * 2, base * 2.01, 0.10, 0.05, 'sine');
    },
    missed() {
      note(150, 92, 0.14, 0.09, 'square');
    },
    lens() {
      note(520, 900, 0.30, 0.06, 'sine');
    },
    swept() {
      note(523, 523, 0.14, 0.08, 'triangle');
      setTimeout(() => note(659, 659, 0.14, 0.08, 'triangle'), 120);
      setTimeout(() => note(784, 784, 0.26, 0.09, 'triangle'), 240);
    },
    won() {
      [523, 659, 784, 1046].forEach((hz, i) => setTimeout(() => note(hz, hz, 0.34, 0.09, 'triangle'), i * 130));
    },
    lost() {
      note(300, 150, 0.5, 0.08, 'sine');
      setTimeout(() => note(180, 120, 0.6, 0.07, 'sine'), 180);
    },
  };
}
