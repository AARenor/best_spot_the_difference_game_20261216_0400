// The only source of randomness in the game (audio may use Math.random; nothing
// else does). A 32-bit string hash plus mulberry32, so a seed always replays.

export function hashString(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  h ^= h >>> 13;
  h = Math.imul(h, 2246822507) >>> 0;
  h ^= h >>> 16;
  return h >>> 0;
}

// A seed for one scene of one run: seed + scene id + index, hashed once.
export function hashSeed(seed, salt, index = 0) {
  return hashString(`${seed}:${salt}:${index}`);
}

export function makeRng(state) {
  let a = state >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next.int = (n) => Math.floor(next() * n);
  next.pick = (arr) => arr[Math.floor(next() * arr.length)];
  next.chance = (p) => next() < p;
  next.shuffle = (arr) => {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(next() * (i + 1));
      const t = out[i];
      out[i] = out[j];
      out[j] = t;
    }
    return out;
  };
  return next;
}

// A tiny deterministic jitter for placing props, derived from the seed alone.
export function jitter(seed, salt, span) {
  const r = makeRng(hashSeed(seed, salt, 7));
  return Math.round((r() - 0.5) * 2 * span);
}
