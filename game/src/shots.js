import { createRun, SCREEN } from './session.js';
import { PULLS } from './content.js';

const hour = (run) => PULLS[run.pull].hour;
const openIndexes = (run) => run.current.map((_, i) => i).filter((i) => !run.found.has(i));

function claim(run, list, count) {
  let n = 0;
  for (const i of list) {
    if (n >= count) break;
    if (!run.current[i] || run.found.has(i)) continue;
    if (run.claim(i)) n++;
  }
  return n;
}

function clearCurrent(run) {
  const stop = run.pull;
  let guard = 0;
  while (run.screen === SCREEN.PLAY && run.pull === stop && run.remaining().length && guard++ < 40) run.claim(openIndexes(run)[0]);
}

export function stageShot(name, seed) {
  const run = createRun(seed);
  if (name === 'play') {
    clearCurrent(run);
    run.penalise(120, 620); run.penalise(880, 140);
    claim(run, openIndexes(run), 5);
    run.misses = 2; run.bestStreak = run.streak = 5;
    run.elapsed = run.totalTime = 41; run.timeLeft = 71;
    run.message = `${hour(run)}. Five marked, and the window is still night.`;
  } else if (name === 'start') {
    claim(run, openIndexes(run), 2);
    run.penalise(500, 650);
    run.misses = 1; run.bestStreak = run.streak = 2;
    run.elapsed = run.totalTime = 22; run.timeLeft = 128;
    run.message = `${hour(run)}. Two proved, six still hiding in the first print.`;
  } else if (name === 'end') {
    clearCurrent(run); clearCurrent(run);
    run.penalise(60, 60); run.penalise(940, 660); run.penalise(480, 100);
    claim(run, openIndexes(run), Math.max(0, run.current.length - 2));
    run.misses = 3; run.bestStreak = run.streak = 7;
    run.elapsed = run.totalTime = 62; run.timeLeft = 34;
    run.message = `${hour(run)}. Two slips left, and the window is going grey.`;
  }
  run.missFlash = run.hintLeft = 0;
  run.lastMiss = run.hintSpot = null;
  run.paused = false;
  run.shot = true;
  return { run };
}
