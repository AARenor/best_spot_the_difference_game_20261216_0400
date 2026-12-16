// Seeded numbers: a plate is printed from its seed alone, so the same seed always gives the same
// frame (the screenshot scenes depend on it) and every player meets a fresh plate each print.

/** A small, fast generator: the same seed gives the same run of numbers on every machine. */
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

/** One of `list`, chosen by `rng`. */
export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

/** How many whole numbers between `low` and `high`, both ends included. */
export function between(rng, low, high) {
  return low + Math.floor(rng() * (high - low + 1));
}

/** A copy of `list` shuffled by `rng`, leaving the original alone. */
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
