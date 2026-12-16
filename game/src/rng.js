// rng.js — a small seeded shuffle, so one seed always deals the same night.
//
// The generator is a 32-bit linear congruential step over a mixed seed: enough for dealing
// fifteen slips from sixteen, and small enough to read in one sitting.

/** Mixes a seed into a 32-bit state, so seeds 1 and 2 do not start side by side. */
export function seedState(seed) {
  let s = (Number(seed) || 1) >>> 0;
  s = (s ^ (s >>> 15)) * (s | 1);
  s ^= s + ((s ^ (s >>> 7)) * (s | 61));
  return (s ^ (s >>> 14)) >>> 0 || 1;
}

/** A generator of fractions in [0, 1) from a seed. */
export function seeded(seed) {
  let s = seedState(seed);
  return function next() {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x80000000;
  };
}

/** Returns a new array holding the same items in a seeded order. */
export function shuffled(items, seed) {
  const next = seeded(seed);
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(next() * (i + 1));
    const swap = out[i];
    out[i] = out[j];
    out[j] = swap;
  }
  return out;
}
