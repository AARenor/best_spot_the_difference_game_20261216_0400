// One small deterministic generator, so a seed always builds the same room and the same changes.
// Nothing in the game calls Math.random: a screenshot must be reproducible from its query alone.

/** mulberry32: 32 bits of state, a good enough spread for laying out jars and picking changes. */
export function makeRng(seed) {
  let state = (seed >>> 0) || 0x9e3779b9;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    /** A whole number in [lo, hi]. */
    int(lo, hi) {
      return lo + Math.floor(next() * (hi - lo + 1));
    },
    /** A float in [lo, hi). */
    range(lo, hi) {
      return lo + next() * (hi - lo);
    },
    pick(list) {
      return list[Math.floor(next() * list.length) % list.length];
    },
    /** The list in a shuffled copy, by Fisher and Yates. */
    shuffle(list) {
      const copy = list.slice();
      for (let index = copy.length - 1; index > 0; index -= 1) {
        const at = Math.floor(next() * (index + 1));
        const held = copy[index];
        copy[index] = copy[at];
        copy[at] = held;
      }
      return copy;
    },
    chance(p) {
      return next() < p;
    },
  };
}

/** A number hashed from a seed and a salt, so two rooms of one seed never share an arrangement. */
export function hashSeed(seed, salt) {
  let h = 2166136261 ^ (seed >>> 0);
  for (let index = 0; index < salt.length; index += 1) {
    h ^= salt.charCodeAt(index);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
