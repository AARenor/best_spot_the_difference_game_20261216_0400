// Seeded randomness. Every reef in the game is drawn from a number, so a seed always
// rebuilds the same photograph and the staged frames never drift between shots.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// FNV-1a over the joined parts, so a seed can carry a site name and a sweep number.
export function seedFrom(...parts) {
  const text = parts.map((p) => String(p)).join('\u241f');
  let h = 2166136261 >>> 0;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function between(rng, lo, hi) {
  return lo + (hi - lo) * rng.next();
}

export function whole(rng, lo, hi) {
  return lo + Math.floor((hi - lo + 1) * rng.next());
}

export function pick(rng, list) {
  return list[Math.min(list.length - 1, Math.floor(rng.next() * list.length))];
}

export function shuffled(rng, list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng.next() * (i + 1));
    const swap = out[i];
    out[i] = out[j];
    out[j] = swap;
  }
  return out;
}

export function makeRng(seed) {
  const next = mulberry32(seed);
  const rng = { seed: seed >>> 0, next };
  rng.between = (lo, hi) => between(rng, lo, hi);
  rng.whole = (lo, hi) => whole(rng, lo, hi);
  rng.pick = (list) => pick(rng, list);
  rng.shuffled = (list) => shuffled(rng, list);
  return rng;
}
