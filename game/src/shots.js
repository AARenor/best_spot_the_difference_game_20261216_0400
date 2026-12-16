// The three stills behind ?shot=start|play|end, each staged by playing the real rules forward from a
// fresh session with a scripted pair of hands: the same clicks, the same hint, the same seconds off
// the dawn meter that a player would spend. So a still frame is a state the game can really be in,
// and the same seed always stages the same frame.
import { PLATES, slipKey } from './content.js';
import { clickPlate, nextPlate, plateOf, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WON, startRun, takeHint, tick } from './session.js';

/** Move the clock (and the dawn meter) on by `seconds`, as a frame of play would. */
function letTime(session, seconds) {
  session.now += seconds;
  tick(session, seconds);
}

/** Let the dawn meter and the marks' ages run on, without letting the clock stop the run. */
function hold(session, seconds) {
  session.now += seconds;
}

function find(session, change) {
  const plate = plateOf(session);
  const slip = plate.slips.find((s) => s.change === change);
  if (slip !== undefined) clickPlate(session, slip.x, slip.y);
}

/** Clear the plate on the easel by naming all its slips, at a steady working pace. */
function clearPlate(session, secondsPerFind) {
  const plate = plateOf(session);
  for (const slip of plate.slips) {
    letTime(session, secondsPerFind);
    find(session, slip.change);
  }
}

/**
 * Stage the named scene on `session` and return the state it leaves, ready to paint.
 * `start` is the title card over the first plate; `play` is the third plate, four slips named, a
 * hint alight and the dawn half spent; `end` is all three plates cleared with the tally up.
 */
export function stageShot(name, session) {
  startRun(session, 0);
  session.found = new Map();
  session.marks = [];
  session.totalFound = 0;
  session.score = 0;
  session.streak = 0;

  if (name !== 'play' && name !== 'end') {
    session.screen = SCREEN_TITLE;
    session.plateIndex = 0;
    session.toast = '';
    session.toastUntil = 0;
    session.pop = null;
    return session;
  }

  session.screen = SCREEN_PLAY;
  // Plate I: seven slips named at a fair pace, then plate II: seven more.
  clearPlate(session, 4.5);
  nextPlate(session);
  clearPlate(session, 4.5);
  nextPlate(session);

  if (name === 'play') {
    // Plate III: five of its eight named, so three are still hiding; then a hint, and the casebook
    // reads the three plates back in order.
    for (const change of ['chimney-smoke', 'door-open', 'barrel-hoop', 'pennant', 'lamp-out']) {
      letTime(session, 5);
      find(session, change);
    }
    hold(session, 2.2);
    takeHint(session);
    hold(session, 0.5);
    session.pop = null;
    return session;
  }

  // `end`: plate III named whole, the run won, the tally up.
  clearPlate(session, 5);
  session.clearedIn = PLATES.map((plate) => plate.number);
  hold(session, 0.2);
  session.pop = null;
  session.blinkUntil = -1;
  if (session.screen !== SCREEN_WON) session.screen = SCREEN_WON;
  return session;
}

/** The slip keys a plate has on it, for tests and for the casebook's own counting. */
export function keysOf(plate) {
  return plate.slips.map((slip) => slipKey(plate, slip));
}
