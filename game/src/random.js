// Small deterministic helpers the scene builders use to place things.

// Makes a seeded random function so a level comes out the same on every replay.
export function makeRng(seed) {
  let s = seed >>> 0 || 1;
  return function rng() {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Grabs one entry from a list, spending a single random call to do it.
export function pick(rng, list) {
  const i = Math.floor(rng() * list.length);
  if (i < 0) return list[0];
  return i >= list.length ? list[list.length - 1] : list[i];
}

// Gives a nudge of plus or minus amount, for jittering things off their grid spot.
export function spread(rng, amount) {
  return (rng() * 2 - 1) * amount;
}
