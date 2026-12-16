/**
 * Seeded randomness for the attic: one 32-bit seed drives every print, so a picture can be restored exactly.
 */

/** A mulberry32 generator: `next()` returns floats in [0, 1) from a 32-bit seed, the same order every run. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One element of `list`, chosen by `rng()`: the way a slip, a prop or a hiding place is drawn. */
export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

/** A whole number from `low` to `high`, both ends included: positions, counts and small jitters. */
export function between(rng, low, high) {
  return low + Math.floor(rng() * (high - low + 1));
}

/** A Fisher-Yates copy of `list` shuffled by `rng`, leaving the original alone: the order slips are laid down. */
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
