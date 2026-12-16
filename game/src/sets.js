// The three sweeps of a run, hardest last: each names a glasshouse work area, says in one clause
// how hard it is, and lists the kinds the seed may stand on that sweep's bench, floor and shelf.

export const SETS = [
  {
    numeral: 'one',
    name: 'The Potting Bench',
    note: 'a wide bench with room between things, so the slips stand out',
    changes: 5,
    seconds: 75,
    hue: 24,
    bench: ['pot', 'tray', 'can', 'jar'],
    floor: ['sack', 'bucket', 'stool'],
    shelf: ['jar', 'pot', 'basket'],
    benchCount: 4,
    floorCount: 3,
    shelfCount: 3,
  },
  {
    numeral: 'two',
    name: 'The Seed Arch',
    note: 'crates and baskets crowd the bench, so the eye must come back',
    changes: 7,
    seconds: 80,
    hue: 104,
    bench: ['crate', 'tray', 'pot', 'basket', 'jar'],
    floor: ['barrow', 'sack', 'bucket', 'broom'],
    shelf: ['pot', 'jar', 'cage'],
    benchCount: 5,
    floorCount: 3,
    shelfCount: 3,
  },
  {
    numeral: 'three',
    name: 'The Orchid Table',
    note: 'a table of small things packed close, each worth a second look',
    changes: 9,
    seconds: 85,
    hue: 284,
    bench: ['pot', 'jar', 'basket', 'tray', 'gloves', 'cage'],
    floor: ['barrow', 'bucket', 'stool', 'sack', 'lantern'],
    shelf: ['jar', 'basket', 'cage', 'pot'],
    benchCount: 6,
    floorCount: 3,
    shelfCount: 3,
  },
];

/** The set a sweep index plays; past the last sweep the last set keeps the slips and the clock. */
export function setFor(index) {
  return SETS[Math.min(SETS.length - 1, Math.max(0, index))];
}

export const TOTAL_CHANGES = SETS.reduce((sum, set) => sum + set.changes, 0);
