// A small seeded generator, so every plate paints the same way on every run and a seed in the URL
// gives the same set of live slips. mulberry32: 32 bits of state, one multiply and a shift a call.
export function makeRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** An integer in [0, n) from a random source. */
export function pick(random, n) {
  return Math.min(n - 1, Math.floor(random() * n));
}

/** A shuffled copy of `items`, by the Fisher-Yates walk. */
export function shuffled(random, items) {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = pick(random, i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
