// Seeded numbers: one seed gives the same reef, the same slips and the same screenshots every run,
// so ?seed=N reproduces a site exactly and the three ?shot= frames never drift between builds.

export function seedFrom(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// mulberry32: small, fast, and good enough to scatter coral without visible rows.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function between(rng, low, high) {
  return low + rng() * (high - low);
}

export function whole(rng, low, high) {
  return Math.floor(between(rng, low, high + 1 - 1e-9));
}

export function pick(rng, list) {
  return list[Math.min(list.length - 1, Math.floor(rng() * list.length))];
}
