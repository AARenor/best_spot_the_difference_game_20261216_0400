import { RECTS } from './scene.js';
import { makeRng, pick } from './random.js';
import { PULLS, KINDS, NAMES } from './content.js';

export const KINDS_BY_PULL = [
  ['gone', 'moved', 'recolour', 'extra'],
  ['gone', 'moved', 'recolour', 'lit', 'extra', 'turned'],
  ['gone', 'moved', 'recolour', 'lit', 'count', 'flipped', 'turned', 'extra'],
];
const IDS = Object.keys(RECTS);
const NO_GONE = new Set(['window', 'oven', 'lamp', 'mouse', 'knife', 'spill', 'pin', 'roll']);
export const ALLOWED = {
  gone: IDS.filter((id) => !NO_GONE.has(id)),
  extra: ['mouse', 'spoon', 'herbs', 'crock'],
  moved: ['jar-a', 'jar-b', 'jar-c', 'jug', 'bowl', 'starter', 'plates', 'tin', 'scoop', 'loaf', 'pin', 'cloth', 'cat', 'roll', 'knife', 'crock', 'spoon', 'spill'],
  recolour: ['window', 'jar-a', 'jar-b', 'jar-c', 'scale', 'oven', 'jug', 'starter', 'tin', 'loaf', 'basket', 'cloth', 'cat', 'roll', 'knife', 'crock', 'spill'],
  lit: ['window', 'lamp', 'oven'],
  flipped: ['jug', 'scoop', 'cat', 'scale', 'knife'],
  turned: ['window', 'lamp', 'peel', 'tin', 'scoop', 'pin', 'basket', 'cloth', 'herbs', 'knife'],
  count: ['tally', 'plates', 'basket'],
};
const SUBTLE = { recolour: 3, lit: 3, count: 3, flipped: 3, turned: 2, moved: 1, gone: 0, extra: 0 };
const STORY = {
  gone: (n) => `${n} is gone from the second print`, extra: (n) => `${n} is new in the second print`,
  moved: (n) => `${n} has been shifted along the table`, recolour: (n) => `${n} has changed colour`,
  lit: (n) => `${n} has changed its light`, flipped: (n) => `${n} now faces the other way`,
  turned: (n) => `${n} now sits at another angle`, count: (n) => `${n} is counted differently`,
};
export const storyOf = (id, kind) => (STORY[kind] || STORY.recolour)(NAMES[id] || id);

function shuffle(rng, list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const slip = (id, kind) => ({ id, kind, rect: RECTS[id].slice(), story: storyOf(id, kind) });

export function buildPull(index, seed) {
  const spec = PULLS[index], kinds = KINDS_BY_PULL[index];
  const rng = makeRng(seed * 7919 + index * 104729 + 13);
  const used = new Set();
  const out = [];
  let deck = [], guard = 0;
  while (out.length < spec.slips && guard++ < 600) {
    if (!deck.length) deck = shuffle(rng, kinds);
    const kind = deck.pop();
    const free = (ALLOWED[kind] || []).filter((id) => RECTS[id] && !used.has(id));
    if (!free.length) continue;
    const id = pick(rng, free);
    used.add(id);
    out.push(slip(id, kind));
  }
  if (out.length < spec.slips) {
    outer: for (const kind of kinds) for (const id of ALLOWED[kind] || []) {
      if (out.length >= spec.slips) break outer;
      if (!RECTS[id] || used.has(id)) continue;
      used.add(id);
      out.push(slip(id, kind));
    }
  }
  out.sort((a, b) => (SUBTLE[a.kind] || 0) - (SUBTLE[b.kind] || 0));
  return out.slice(0, spec.slips);
}

export function kindsTotal(slips) {
  const m = new Map();
  for (const s of slips) m.set(s.kind, (m.get(s.kind) || 0) + 1);
  return m;
}
export function kindsLeft(slips, found) {
  const m = new Map();
  slips.forEach((s, i) => { if (!found.has(i)) m.set(s.kind, (m.get(s.kind) || 0) + 1); });
  return m;
}
export function kindMeta(kind) {
  return KINDS[kind] || { label: String(kind || '').toUpperCase(), tint: '#a8927a' };
}
