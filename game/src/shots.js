// The three frames the screenshots are taken from. Each one stages the hunt's own state — no drawing
// happens here — so the camera sees exactly what the board draws at that moment, and the same seed
// always stages the same frame.
import { CLOCK_SECONDS, HINTS, buildHunt, tally } from './puzzle.js';
import { clockText } from './frame.js';

/** A state at a print, with the first `found` slips of that print already caught. */
function at(seed, printIndex, found, clock) {
  const hunt = buildHunt(seed);
  const print = hunt.prints[printIndex];
  for (let i = 0; i < found && i < print.slips.length; i += 1) print.slips[i].found = true;
  const state = {
    hunt,
    seed,
    printIndex,
    status: 'play',
    clock,
    clockTotal: CLOCK_SECONDS,
    clockText: clockText(clock),
    prints: hunt.prints,
    hints: HINTS,
    hintsLeft: HINTS - 1,
    hint: null,
    hintAt: 0,
    misses: [],
    ledger: print.slips.slice(0, found).map((slip) => slip.note),
    found,
    now: 5200,
  };
  const t = tally(hunt, printIndex);
  state.tally = t;
  state.tally.found = t.total - t.left;
  state.tally.foundBefore = state.tally.found - t.foundHere;
  return state;
}

/** A lens sweeping and one false mark, on the sheet at `side`, so the frame shows both marks. */
function dress(state, side, x, y) {
  state.misses = [{ x, y, at: state.now - 420, side }];
  const hidden = state.hunt.prints[state.printIndex].slips.find((slip) => !slip.found);
  if (hidden) {
    state.hint = hidden;
    state.hintAt = state.now - 300;
  }
  return state;
}

/**
 * Stage the frame named by ?shot=: `start` is the attic at the door, `play` is the second print half
 * swept (three rings, four still hiding), `early` is the first print with one find, and `end` is the
 * last print with the light nearly gone. Any other name is `start`.
 */
export function stageShot(name, seed) {
  const s = seed >>> 0;
  if (name === 'play') return dress(at(s, 1, 3, 74), 'right', 372, 246);
  if (name === 'early') return dress(at(s, 0, 1, 101), 'left', 300, 132);
  if (name === 'end') {
    const state = at(s, 2, 5, 23);
    state.hintsLeft = 0;
    return dress(state, 'left', 300, 268);
  }
  const state = at(s, 0, 0, CLOCK_SECONDS);
  state.status = 'intro';
  state.hintsLeft = HINTS;
  state.hint = null;
  state.now = 0;
  state.clockText = clockText(state.clock);
  return state;
}
