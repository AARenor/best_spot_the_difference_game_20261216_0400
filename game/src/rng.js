// A small deterministic PRNG. Nothing else in the game may use Math.random.

/** Mulberry32: a 32-bit state generator returning floats in [0, 1). */
export function makeRng(state) {
  let s = state >>> 0;
  return function next() {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Integer hash of any run of numbers, stable across runs and machines. */
export function hashSeed(...parts) {
  let h = 0x811c9dc5;
  for (const p of parts) {
    let v = (typeof p === 'string' ? stringHash(p) : Math.floor(p)) | 0;
    for (let i = 0; i < 4; i++) {
      h ^= (v >>> (i * 8)) & 255;
      h = Math.imul(h, 0x01000193) >>> 0;
    }
  }
  // A last avalanche so neighbouring salts look unrelated.
  h ^= h >>> 15;
  h = Math.imul(h, 0x2545f491) >>> 0;
  h ^= h >>> 13;
  return h >>> 0;
}

function stringHash(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

export function rngFor(seed, salt) {
  return makeRng(hashSeed(seed >>> 0, salt));
}

/** Pick one item from a list with the generator. */
export function pick(rng, list) {
  return list[Math.min(list.length - 1, Math.floor(rng() * list.length))];
}

/** Fisher-Yates over a copy, with the generator. */
export function shuffled(rng, list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
  return a;
}
