// The three staged frames behind ?shot=start|play|end. Each one plays the real rules forward from a
// fresh run with the seed it was given, claiming the slips a careful player would claim, so the
// frame is what the game truly shows and the same seed always prints the same frame.
import { createRun } from './session.js';
import { PULLS } from './content.js';

/** The first slip of the current pull that has not been marked yet, or -1 when the pull is clean. */
function nextSpot(run) {
  for (let i = 0; i < run.current.length; i += 1) if (!run.found.has(i)) return i;
  return -1;
}

/** Claim the next unmarked slip; false when there is none left. */
function claimNext(run) {
  const spot = nextSpot(run);
  if (spot < 0) return false;
  run.claim(spot);
  return true;
}

/** Claim `count` slips of the pull the run is on, or as many as it still holds. */
function claimSome(run, count) {
  for (let i = 0; i < count; i += 1) if (!claimNext(run)) return;
}

/** Prove the current pull outright, so the run moves to the next one. */
function clearPull(run) {
  const was = run.pull;
  let guard = 0;
  while (run.pull === was && run.screen === 'play' && guard < 40) {
    if (!claimNext(run)) break;
    guard += 1;
  }
}

/**
 * Stage the named scene and return the run to draw: `start` is the opening frame of a fresh run,
 * `play` is the second pull with five slips marked, and `end` is the third pull two short of clean.
 */
export function stageShot(name, seed) {
  const run = createRun(seed);

  if (name === 'play') {
    clearPull(run);
    claimSome(run, 5);
    run.misses = 2;
    run.bestStreak = 5;
    run.elapsed = 41;
    run.timeLeft = 71;
    run.say(`${PULLS[1].hour}. Five marked, and the window is still night.`);
    return { run };
  }

  if (name === 'end') {
    clearPull(run);
    clearPull(run);
    claimSome(run, run.current.length - 2);
    run.misses = 3;
    run.bestStreak = 7;
    run.elapsed = 62;
    run.timeLeft = 34;
    run.say(`${PULLS[2].hour}. Two slips left, and the window is going grey.`);
    return { run };
  }

  if (name === 'start') {
    claimSome(run, 2);
    run.misses = 1;
    run.bestStreak = 2;
    run.elapsed = 22;
    run.timeLeft = 128;
    run.say(`${PULLS[0].hour}. Two proved, six still hiding in the first print.`);
    return { run };
  }

  return { run };
}
