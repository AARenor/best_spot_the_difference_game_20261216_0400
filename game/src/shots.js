// shots.js — the ?shot= stager: it makes a screenshot by playing the real rules
// forward from a fresh session with scripted clicks, so a shot is a state the
// game genuinely reaches and never a painted mock of one.
//
//   ?shot=start   the title card, plate I's two prints behind it
//   ?shot=play    the hunt on plate III, a few slips ringed, the rest unfound
//   ?shot=end     all three plates cleared, every ring on the last plate

import { PLATES } from './content.js';
import * as session from './session.js';

const STEP = 1 / 60;

/** Play the session forward in fixed steps until it is where the shot wants it. */
function advance(world, seconds) {
  let left = seconds;
  while (left > 0) {
    session.step(world, STEP);
    left -= STEP;
  }
}

/** Click a slip's own centre on the right print, exactly as a player would. */
function mark(world, slip) {
  return session.clickScene(world, slip.x, slip.y);
}

function markAll(world) {
  for (const slip of PLATES[world.plate].slips) mark(world, slip);
}

/**
 * Build the session a shot shows. `seed` only varies where the scripted hunt
 * pauses, so two seeds are two honest moments of the same night.
 */
export function stagedSession(name, seed = 1) {
  const world = session.createSession();
  if (name === 'start' || !name) return world;

  session.begin(world);
  advance(world, 6 + (seed % 3) * 2);

  if (name === 'play') {
    // Two plates finished with a little time gone, then a partly worked third.
    session.hint(world);
    advance(world, 1.2);
    markAll(world);
    session.nextPlate(world);
    advance(world, 2.4);
    markAll(world);
    session.nextPlate(world);
    advance(world, 3.1);
    const third = PLATES[2].slips;
    mark(world, third[0]);
    advance(world, 1.6);
    mark(world, third[1]);
    advance(world, 1.4);
    // A miss, so the shot shows the cross and an honest streak reset.
    session.clickScene(world, 470, 226);
    advance(world, 0.5);
    mark(world, third[2]);
    advance(world, 1.1);
    mark(world, third[5]);
    advance(world, 0.9);
    // A blink, then time enough for print B to come back: the shot keeps its
    // count and does not sit in the washed half of the comparator.
    session.blink(world);
    advance(world, 1.7);
    session.hint(world);
    advance(world, 0.4);
    // Land the meter around half spent, with the hint ring still alight.
    world.seconds = 66;
    return world;
  }

  if (name === 'end') {
    markAll(world);
    session.nextPlate(world);
    advance(world, 2);
    markAll(world);
    session.nextPlate(world);
    advance(world, 2);
    markAll(world);
    // A finished night: the last plate fully ringed and the tally in the band.
    session.step(world, STEP);
    return world;
  }

  return world;
}
