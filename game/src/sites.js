// The three sites of one survey, from the shallow shelf down to the night wall. Each site names how
// many slips it holds, how much air the diver has for it, and which kinds of drift may happen there:
// the kinds widen site by site, so the second and third passes are harder to read, not just fuller.

export const SITES = [
  {
    name: 'THE KELP SHELF',
    numeral: 'I',
    depth: '6 m',
    slips: 6,
    air: 48,
    kinds: ['gone', 'extra', 'moved', 'recoloured'],
    note: 'open sand, few places to hide',
  },
  {
    name: 'THE TUBE GARDEN',
    numeral: 'II',
    depth: '9 m',
    slips: 8,
    air: 56,
    kinds: ['gone', 'extra', 'moved', 'recoloured', 'resized', 'flipped'],
    note: 'sponges crowd the frame; sizes lie',
  },
  {
    name: 'THE NIGHT WALL',
    numeral: 'III',
    depth: '14 m',
    slips: 10,
    air: 64,
    kinds: ['gone', 'extra', 'moved', 'recoloured', 'resized', 'flipped', 'count'],
    note: 'shoals drift; the count is the tell',
  },
];

// The seven kinds of drift, each with the phrase the log uses and the glyph the ledger prints.
export const KINDS = {
  gone: { verb: 'went missing', glyph: '—', word: 'GONE' },
  extra: { verb: 'arrived', glyph: '+', word: 'ARRIVED' },
  moved: { verb: 'shifted', glyph: '~', word: 'SHIFTED' },
  recoloured: { verb: 'changed colour', glyph: '◑', word: 'RECOLOURED' },
  resized: { verb: 'changed size', glyph: '⤢', word: 'RESIZED' },
  flipped: { verb: 'turned about', glyph: '⇄', word: 'TURNED' },
  count: { verb: 'lost one', glyph: '⁘', word: 'COUNT' },
};
