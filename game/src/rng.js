// rng.js — a small seeded generator, so the stars, ripples and grain of a plate
// fall in exactly the same places on both prints and on every visit.

export function makeRng(seed) {
  let state = (seed >>> 0) || 0x9e3779b9;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function between(rng, low, high) {
  return low + rng() * (high - low);
}

// Picks an integer in [low, high], both ends included.
export function pick(rng, low, high) {
  return Math.floor(between(rng, low, high + 1));
}
