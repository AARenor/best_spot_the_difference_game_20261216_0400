// Shots: the three stills behind ?shot=start|play|end.
//
// Each still is staged by playing the real rules forward from a fresh session
// with a scripted pair of hands: the same clicks, the same hint, the same seconds
// off the dawn meter a player would spend. So a still frame is a state the game
// can really be in, and the same seed always stages the same frame.
import { PLATES } from './content.js';
import * as session from './session.js';

const PACE = 5.2;

function mark(state, plateIndex, key) {
  const slip = PLATES[plateIndex].slips.find((s) => s.key === key);
  if (slip !== undefined) session.clickScene(state, slip.x, slip.y);
}

function workThrough(state, plateIndex, keys) {
  for (const key of keys) {
    for (let i = 0; i < 40; i += 1) session.step(state, PACE / 40);
    mark(state, plateIndex, key);
  }
}

/** Stage the named still on `target` and return it, ready to paint. */
export function stageShot(name, target) {
  session.restart(target);
  if (name !== 'play' && name !== 'end') {
    target.phase = session.PHASES.TITLE;
    return target;
  }
  session.begin(target);
  workThrough(target, 0, PLATES[0].slips.map((slip) => slip.key));
  session.nextPlate(target);
  workThrough(target, 1, PLATES[1].slips.map((slip) => slip.key));
  session.nextPlate(target);
  if (name === 'play') {
    // The hunt on plate III: some of its slips named, the rest still hiding, a
    // hint alight on one of them, the meter part spent.
    workThrough(target, 2, ['netCut', 'awningStripe', 'flagTurned', 'crateAdded', 'mastLight']);
    session.hint(target);
    for (let i = 0; i < 6; i += 1) session.step(target, 1 / 30);
    target.burst = null;
    target.missMark = null;
    return target;
  }
  workThrough(target, 2, PLATES[2].slips.map((slip) => slip.key));
  if (target.phase !== session.PHASES.WON) target.phase = session.PHASES.WON;
  target.burst = null;
  target.missMark = null;
  target.hint = null;
  target.blinkUntil = 0;
  return target;
}
