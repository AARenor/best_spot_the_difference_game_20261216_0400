// A small seeded generator, so one seed always paints the same fair: every prop position, colour
// and change comes from this stream and nowhere else.

export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Mixes a base seed with words (a set's name, a plate letter) into one stable 32-bit seed. */
export function seedFrom(base, ...words) {
  let h = (2166136261 ^ (base >>> 0)) >>> 0;
  for (const word of words) {
    const text = String(word);
    for (let i = 0; i < text.length; i += 1) {
      h = (h ^ text.charCodeAt(i)) >>> 0;
      h = Math.imul(h, 16777619) >>> 0;
    }
  }
  return h >>> 0;
}

/** A whole number in [lo, hi]. */
export function between(rng, lo, hi) {
  return lo + rng() * (hi - lo);
}

/** One entry of a list, by the stream. */
export function pick(rng, list) {
  return list[Math.min(list.length - 1, Math.floor(rng() * list.length))];
}

/** Shuffles a copy of a list with the stream, so candidate order is stable per seed. */
export function shuffled(rng, list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const swap = out[i];
    out[i] = out[j];
    out[j] = swap;
  }
  return out;
}
