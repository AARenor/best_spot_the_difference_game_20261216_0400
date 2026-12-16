// A tiny deterministic generator, so a seed deals the same night twice.
// xorshift32: three shifts and three exclusive-ors, no allocation per draw.

export function makeRng(seed) {
  let state = (Math.imul(seed | 0, 2654435761) ^ 0x9e3779b9) >>> 0;
  if (state === 0) state = 0x1a2b3c4d;
  return function next() {
    state ^= state << 13;
    state >>>= 0;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    // The high bits of xorshift32 are the well-mixed ones.
    return state / 4294967296;
  };
}

// Fisher-Yates on a copy: the caller's list is never touched.
export function shuffled(list, rng) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const swap = out[i];
    out[i] = out[j];
    out[j] = swap;
  }
  return out;
}

// A stable small hash, for choices that must follow an id rather than a deal.
export function hashId(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}
