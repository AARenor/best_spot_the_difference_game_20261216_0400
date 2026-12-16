// The slips between the two prints: which object carries which kind of change in each pull,
// chosen from the seeded generator so a pull is fair (never two slips on one object, never a
// kind the batch has not introduced yet) and gets harder from the first pull to the third.
import { makeRng, pick, spread } from './random.js';
import { RECTS } from './scene.js';
import { KINDS, NAMES, PULLS } from './content.js';

/** The kinds each pull may use: the first batch only the broadest changes, the third every kind. */
const KINDS_BY_PULL = [
  ['gone', 'moved', 'recolour', 'extra'],
  ['gone', 'moved', 'recolour', 'lit', 'extra', 'turned'],
  ['gone', 'moved', 'recolour', 'lit', 'count', 'flipped', 'turned', 'extra'],
];

/** Objects that a given kind can honestly be put on. */
const ALLOWED = {
  gone: ['jar-a', 'jar-b', 'jar-c', 'scale', 'plates', 'tin', 'scoop', 'cloth', 'cat', 'peel', 'tally', 'herbs', 'crock', 'spoon'],
  extra: ['mouse', 'spoon', 'herbs', 'crock'],
  moved: ['jar-a', 'jar-b', 'jar-c', 'jug', 'bowl', 'starter', 'plates', 'tin', 'scoop', 'loaf', 'pin', 'cloth', 'cat', 'roll', 'knife', 'crock', 'spoon', 'spill'],
  recolour: ['window', 'jar-a', 'jar-b', 'jar-c', 'scale', 'oven', 'jug', 'starter', 'tin', 'loaf', 'basket', 'cloth', 'cat', 'roll', 'knife', 'crock', 'spill'],
  lit: ['window', 'lamp', 'oven'],
  flipped: ['jug', 'scoop', 'cat', 'scale', 'knife'],
  turned: ['window', 'lamp', 'peel', 'tin', 'scoop', 'pin', 'basket', 'cloth', 'herbs', 'knife'],
  count: ['tally', 'plates', 'basket'],
};

/** A spot's own rectangle, with the small extras the scene paints at other coordinates. */
export const SPOT_RECTS = { ...RECTS };

/** The label a find gets in the proof book, with the change written plainly beside it. */
export function storyOf(id, kind) {
  const base = NAMES[id] || id;
  const tail = {
    gone: 'is gone from the second print',
    extra: 'is new in the second print',
    moved: 'has been shifted along the table',
    recolour: 'has changed colour',
    lit: 'has changed its light',
    flipped: 'now faces the other way',
    turned: 'now sits at another angle',
    count: 'is counted differently',
  }[kind];
  return `${base} ${tail}`;
}

/** A shuffled copy of `list`, drawn from the seeded generator. */
function shuffled(list, rng) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * One pull's slips: an ordered list of { id, kind, rect, story }. The kinds are dealt from a
 * shuffled deck so a pull holds a mix of changes rather than one repeated kind, and the two
 * last slips of a pull come from the subtler end of its deck.
 */
export function buildPull(index, seed) {
  const rng = makeRng(seed * 977 + index * 131 + 7);
  const pool = KINDS_BY_PULL[index];
  const wanted = PULLS[index].slips;
  const taken = new Set();
  const slips = [];
  let deck = shuffled(pool, rng);
  let guard = 0;
  while (slips.length < wanted && guard < 6000) {
    guard += 1;
    // The last two slips come from the back of the deck: the subtlest kinds the pull allows.
    let kind;
    if (slips.length >= wanted - 2 && deck.length > 2) {
      deck = shuffled(pool.slice(-3), rng);
      kind = deck[slips.length % deck.length];
    } else {
      kind = deck[slips.length % deck.length];
    }
    const spots = ALLOWED[kind].filter((id) => !taken.has(id));
    if (spots.length === 0) {
      deck = deck.filter((k) => k !== kind);
      if (deck.length === 0) deck = shuffled(pool, rng);
      continue;
    }
    const id = pick(rng, spots);
    taken.add(id);
    slips.push(makeSlip(id, kind, rng));
  }
  return slips;
}

function makeSlip(id, kind, rng) {
  const rect = SPOT_RECTS[id] || [0, 0, 40, 40];
  const jitter = { dx: 0, dy: 0 };
  if (kind === 'moved' || kind === 'extra') {
    jitter.dx = Math.round(spread(rng, 10));
    jitter.dy = Math.round(spread(rng, 6));
  }
  return { id, kind, rect: rect.slice(), ...jitter, story: storyOf(id, kind) };
}

/** The kinds a pull is still hiding, and how many of each: the footer's ledger. */
export function kindsLeft(slips, found) {
  const out = new Map();
  for (let i = 0; i < slips.length; i += 1) {
    if (found.has(i)) continue;
    const kind = slips[i].kind;
    out.set(kind, (out.get(kind) || 0) + 1);
  }
  return out;
}

/** How many of each kind a pull holds at all, found or not. */
export function kindsTotal(slips) {
  const out = new Map();
  for (const slip of slips) out.set(slip.kind, (out.get(slip.kind) || 0) + 1);
  return out;
}

export function kindMeta(kind) {
  return KINDS[kind] || { label: String(kind).toUpperCase(), tint: '#f2b53f', line: '' };
}

export function allKindsUsed(pulls) {
  const set = new Set();
  for (const pull of pulls) for (const slip of pull) set.add(slip.kind);
  return set;
}
