// The four frames the camera asks for. A shot is built from the same seed and the same hunt a player
// would meet, then walked to a known moment, so a contact sheet shows the middle of a hunt rather than
// a promise of one. Everything is read off `buildHunt`, so a change to the dealing shows in the shots.
import { CLOCK_SECONDS, HINTS, buildHunt, tally } from './puzzle.js';
import { clockText } from './frame.js';

/**
 * A state object with the counters the frame reads. `found` is the hunt's whole progress and
 * `foundBefore` the prints already finished, so the masthead's two counters always add up.
 */
function stateFor(hunt, seed, printIndex, status, clock, options) {
  const o = options || {};
  const t = tally(hunt, printIndex);
  t.found = t.total - t.left;
  t.foundBefore = t.found - t.foundHere;
  return {
    hunt,
    seed,
    printIndex,
    status,
    clock,
    clockTotal: CLOCK_SECONDS,
    clockText: clockText(clock),
    prints: hunt.prints,
    hints: HINTS,
    hintsLeft: o.hintsLeft === undefined ? HINTS : o.hintsLeft,
    hint: o.hint || null,
    hintAt: o.hintAt || 0,
    misses: o.misses || [],
    ledger: o.ledger || [],
    found: t.found,
    now: o.now || 0,
    tally: t,
  };
}

/** Catch the first `n` slips of a print, and return the ledger lines they wrote, in the order found. */
function catchFirst(print, n) {
  const ledger = [];
  for (let i = 0; i < n && i < print.slips.length; i += 1) {
    print.slips[i].found = true;
    ledger.push(print.slips[i].note);
  }
  return ledger;
}

/**
 * Stage one of the four contact-sheet frames. `start` is the door, `early` and `play` are mid-hunt with
 * a recent miss and a lens sweeping, and `end` is the last print with the light nearly gone. Any other
 * name gets the door, so a typo in the URL still paints a whole board.
 */
export function stageShot(name, seed) {
  const hunt = buildHunt(seed);
  const now = 5200;

  if (name === 'early') {
    const print = hunt.prints[0];
    const ledger = catchFirst(print, 1);
    const hidden = print.slips.find((slip) => !slip.found) || null;
    return stateFor(hunt, seed, 0, 'play', 101, {
      hintsLeft: 2,
      hint: hidden,
      hintAt: now - 300,
      misses: [{ x: 300, y: 132, at: now - 420, side: 'left' }],
      ledger,
      now,
    });
  }

  if (name === 'play') {
    const print = hunt.prints[1];
    const ledger = catchFirst(print, 3);
    const hidden = print.slips.find((slip) => !slip.found) || null;
    return stateFor(hunt, seed, 1, 'play', 74, {
      hintsLeft: 1,
      hint: hidden,
      hintAt: now - 300,
      misses: [{ x: 372, y: 246, at: now - 420, side: 'right' }],
      ledger,
      now,
    });
  }

  if (name === 'end') {
    const print = hunt.prints[2];
    const ledger = catchFirst(print, 5);
    return stateFor(hunt, seed, 2, 'play', 23, {
      hintsLeft: 0,
      hint: null,
      hintAt: 0,
      misses: [{ x: 300, y: 268, at: now - 420, side: 'left' }],
      ledger,
      now,
    });
  }

  // `start`, and anything that is not a frame we know: the door, with the whole clock and every lens.
  for (const print of hunt.prints) {
    for (const slip of print.slips) slip.found = false;
  }
  return stateFor(hunt, seed, 0, 'intro', CLOCK_SECONDS, { hintsLeft: HINTS, misses: [], ledger: [], now: 0 });
}
