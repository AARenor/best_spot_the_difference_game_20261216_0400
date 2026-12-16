// The three benches the game is played over, from a first sweep to a third: each names the bench,
// what is on it, the count of slips and the seconds on the glasshouse clock. `changesFor` is the
// ladder, so a sweep of one set is always harder than the one before it, and the three together are
// a run a careful player can finish inside two minutes.

export const SETS = [
  {
    numeral: 'one',
    name: 'The Potting Bench',
    note: 'open bench, wide gaps: the slips are plain to see',
    changes: 5,
    seconds: 75,
    hue: 18,
    bench: ['pot', 'tray', 'can', 'jar'],
    floor: ['sack', 'bucket', 'stool'],
    shelf: ['jar', 'pot'],
    benchCount: 4,
    floorCount: 3,
    shelfCount: 3,
  },
  {
    numeral: 'two',
    name: 'The Seed Arch',
    note: 'crates and baskets crowd the bench: look twice',
    changes: 7,
    seconds: 80,
    hue: 96,
    bench: ['crate', 'tray', 'pot', 'basket', 'jar'],
    floor: ['barrow', 'sack', 'bucket', 'broom'],
    shelf: ['jar', 'basket', 'pot'],
    benchCount: 5,
    floorCount: 3,
    shelfCount: 3,
  },
  {
    numeral: 'three',
    name: 'The Orchid Table',
    note: 'a crowded table of small things, each worth a second look',
    changes: 9,
    seconds: 85,
    hue: 286,
    bench: ['pot', 'jar', 'basket', 'tray', 'gloves', 'cage'],
    floor: ['barrow', 'bucket', 'stool', 'sack', 'lantern'],
    shelf: ['jar', 'pot', 'cage', 'basket'],
    benchCount: 6,
    floorCount: 3,
    shelfCount: 4,
  },
];

/** The set a sweep index plays, clamped at the last. */
export function setFor(index) {
  return SETS[Math.min(SETS.length - 1, Math.max(0, index))];
}

export const TOTAL_CHANGES = SETS.reduce((sum, set) => sum + set.changes, 0);
