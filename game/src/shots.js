// shots.js -- the frames the camera asks for. A shot is built from the same seed and the same hunt a
// player meets, then walked to a known moment, so a contact sheet shows the middle of a hunt rather
// than a promise of one. Everything is read off `buildHunt`, so a change to the dealing shows here.
import { CLOCK_SECONDS, HINTS, SITTING_BONUS, buildHunt, tally } from './puzzle.js';
import { clockText } from './frame.js';

/** A state object with the counters the frame reads, worked out from the hunt it is handed. */
function stateFor(hunt, seed, sittingIndex, status, clock, options) {
  const o = options || {};
  const t = tally(hunt, sittingIndex);
  const foundAt = o.foundAt || new Map();
  const sitting = hunt.sittings[sittingIndex];
  // The ledger runs over the whole hunt, as it does in play: earlier sittings' finds come first.
  const ledger = [];
  hunt.sittings.forEach((each, i) => {
    if (i > sittingIndex) return;
    for (const slip of each.slips) {
      if (slip.found) ledger.push({ n: ledger.length + 1, note: slip.note });
    }
  });
  return {
    hunt,
    seed,
    status,
    sittingIndex,
    sitting,
    sittings: hunt.sittings,
    prints: hunt.prints,
    clock,
    clockTotal: CLOCK_SECONDS,
    clockText: clockText(clock),
    hints: HINTS,
    hintsLeft: o.hintsLeft === undefined ? HINTS : o.hintsLeft,
    hint: o.hint || null,
    hintAt: o.hintAt || 0,
    misses: o.misses || [],
    ledger: o.ledger || ledger,
    tally: t,
    foundAt,
    cursor: o.cursor || null,
    now: o.now || 0,
    spent: o.spent || 0,
    bonus: SITTING_BONUS,
  };
}

/** Catch every slip of the sittings before `index`, the way a player who cleared them would have. */
function clearBefore(hunt, index, at) {
  const foundAt = new Map();
  hunt.sittings.forEach((sitting, i) => {
    if (i >= index) return;
    for (const slip of sitting.slips) {
      slip.found = true;
      foundAt.set(slip, at);
    }
  });
  return foundAt;
}

/** Catch the first `n` slips of a sitting, and note the moment each was marked. */
function catchFirst(sitting, n, from, step, foundAt) {
  for (let i = 0; i < n && i < sitting.slips.length; i += 1) {
    sitting.slips[i].found = true;
    foundAt.set(sitting.slips[i], from + i * step);
  }
}

/**
 * Stage one of the frames, each the same hunt a player meets. `early` is the first sitting with one
 * find and every lens still on the rack; `play`, the cover, is the last sitting half swept with the
 * lens out and a wrong click still showing; `end` is the same sitting with one slip to go and the
 * light nearly gone; `start` is the door. Any other name gets the door, so a typo paints a board.
 */
export function stageShot(name, seed) {
  const hunt = buildHunt(seed);
  hunt.prints = hunt.sittings.map((s, i) => ({ seed: seed + i * 977, sitting: i }));
  const now = 5200;

  if (name === 'early') {
    const sitting = hunt.sittings[0];
    const foundAt = new Map();
    catchFirst(sitting, 1, now - 3400, 0, foundAt);
    const hidden = sitting.slips.find((s) => !s.found) || null;
    return stateFor(hunt, seed, 0, 'play', 92, {
      hintsLeft: 2,
      hint: hidden,
      hintAt: now - 420,
      foundAt,
      now,
      cursor: { x: hidden ? hidden.x + 6 : 90, y: hidden ? hidden.y : 120, onRight: true },
    });
  }

  if (name === 'play') {
    const sitting = hunt.sittings[2];
    const foundAt = clearBefore(hunt, 2, now - 21000);
    catchFirst(sitting, 3, now - 4200, 700, foundAt);
    const hidden = sitting.slips.find((s) => !s.found) || null;
    return stateFor(hunt, seed, 2, 'play', 63, {
      hintsLeft: 1,
      hint: hidden,
      hintAt: now - 520,
      misses: [{ x: 372, y: 246, at: now - 900 }],
      foundAt,
      now,
      cursor: { x: hidden ? hidden.x - 8 : 240, y: hidden ? hidden.y + 10 : 210, onRight: true },
    });
  }

  if (name === 'end') {
    const sitting = hunt.sittings[2];
    const foundAt = clearBefore(hunt, 2, now - 30000);
    catchFirst(sitting, 6, now - 6000, 700, foundAt);
    const hidden = sitting.slips.find((s) => !s.found) || null;
    return stateFor(hunt, seed, 2, 'play', 18, {
      hintsLeft: 0,
      hint: hidden,
      hintAt: now - 300,
      misses: [{ x: 214, y: 300, at: now - 600 }],
      foundAt,
      now,
      cursor: { x: hidden ? hidden.x : 430, y: hidden ? hidden.y : 150, onRight: false },
    });
  }

  // `start`, and anything that is not a frame we know: the door, with the whole clock.
  for (const sitting of hunt.sittings) {
    for (const slip of sitting.slips) slip.found = false;
  }
  return stateFor(hunt, seed, 0, 'intro', CLOCK_SECONDS, {
    hintsLeft: HINTS,
    now: 0,
  });
}
