// A small seeded generator, so ?seed=N always prints the same two frames.
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pick(rng, list) {
  return list[Math.floor(rng() * list.length) % list.length];
}

export function spread(rng, amount) {
  return (rng() * 2 - 1) * amount;
}
