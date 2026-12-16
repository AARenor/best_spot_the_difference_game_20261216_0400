// The three sites of the ladder and the seven kinds of drift a sweep can turn up.

export const KINDS = {
  gone: { key: 'gone', word: 'gone', glyph: '\u00d7', verb: 'vanished' },
  extra: { key: 'extra', word: 'extra', glyph: '+', verb: 'arrived' },
  moved: { key: 'moved', word: 'moved', glyph: '\u2192', verb: 'drifted' },
  recoloured: { key: 'recoloured', word: 'recolour', glyph: '\u25d0', verb: 'changed colour' },
  resized: { key: 'resized', word: 'resized', glyph: '\u2194', verb: 'changed size' },
  flipped: { key: 'flipped', word: 'flipped', glyph: '\u21bb', verb: 'turned over' },
  count: { key: 'count', word: 'count', glyph: '\u2212', verb: 'lost one' },
};

export const KIND_ORDER = ['gone', 'extra', 'moved', 'recoloured', 'resized', 'flipped', 'count'];

export const SITES = [
  {
    numeral: 'I',
    roman: 'SITE I',
    name: 'THE KELP SHELF',
    depth: 6,
    slips: 6,
    air: 26,
    points: 104,
    ground: 'open sand, few places to hide',
    plan: { gone: 2, extra: 1, moved: 2, recoloured: 1 },
  },
  {
    numeral: 'II',
    roman: 'SITE II',
    name: 'THE TUBE GARDEN',
    depth: 9,
    slips: 8,
    air: 30,
    points: 118,
    ground: 'tubes and alleys, more to hide behind',
    plan: { gone: 2, extra: 1, moved: 2, recoloured: 1, resized: 1, flipped: 1 },
  },
  {
    numeral: 'III',
    roman: 'SITE III',
    name: 'THE NIGHT WALL',
    depth: 14,
    slips: 10,
    air: 34,
    points: 132,
    ground: 'dark water on a wall of coral, hard to read',
    plan: { gone: 2, extra: 1, moved: 2, recoloured: 2, resized: 1, flipped: 1, count: 1 },
  },
];

export const TOTAL_SLIPS = SITES.reduce((n, site) => n + site.slips, 0);

// The kinds a site actually uses, in ladder order.
export function siteKinds(site) {
  return KIND_ORDER.filter((key) => site.plan[key] > 0);
}

// The plan as a flat list of kind keys, one per slip, in a fresh shuffled order.
export function kindPlan(site, rng) {
  const list = [];
  for (const key of KIND_ORDER) {
    const n = site.plan[key] ?? 0;
    for (let i = 0; i < n; i += 1) list.push(key);
  }
  return rng.shuffled(list);
}
