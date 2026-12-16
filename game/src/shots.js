// Poses a run for the three shipped screenshots, from one shared table, so the
// same seed always gives the same frame and no hand-tuning lives in main.js.

import { newRun, click, attachGetters, marksFor, loadScene } from './session.js';
import { ringOf } from './scenes.js';

export const SHOT_POSES = {
  start: { scene: 0, finds: [], hint: false, lens: false, clock: 75, phase: 'play' },
  play: { scene: 0, finds: 3, hint: false, lens: true, clock: 58, phase: 'play' },
  end: { scene: 2, finds: 'all', hint: false, lens: false, clock: 0, phase: 'over' },
};

// Clicks the centre of a change's ring, as a player would.
function findChange(run, change) {
  const ring = ringOf(change);
  return click(run, ring.cx, ring.cy);
}

export function poseRun(shot, seed) {
  const pose = SHOT_POSES[shot] || SHOT_POSES.start;
  const run = attachGetters(newRun(seed, pose.scene));
  run.phase = 'play';
  run.phaseT = 0;

  if (shot === 'end') {
    // Walk every scene, finding everything, then close the shop.
    for (let i = 0; i < 3; i += 1) {
      if (i > 0) loadScene(run, i);
      run.phase = 'play';
      run.phaseT = 0;
      const n = pose.finds === 'all' ? run.changes.length : pose.finds;
      for (let k = 0; k < n; k += 1) {
        const unfound = run.changes.filter((c) => !run.found.some((f) => f.tag === c.tag));
        if (unfound.length === 0) break;
        findChange(run, unfound[0]);
      }
      // Clear the little animation state the finds created.
      run.sparkles = [];
      run.hintMark = null;
      run.misses3 = [];
      run.found.forEach((f) => { f.fresh = 0; });
    }
    run.phase = 'over';
    run.phaseT = 0;
    run.cardPulse = 0.4;
    run.timeLeft = 0;
    run.score = Math.round(run.score * 100) / 100;
    // A couple of honest misses and one hint spent, so the card has texture.
    run.misses = Math.max(run.misses, 2);
    run.hintsUsed = Math.max(run.hintsUsed, 1);
    run.hintsLeft = 2;
    run.bestStreak = Math.max(run.bestStreak, 6);
    run.streak = 4;
    return run;
  }

  const n = pose.finds === 'all' ? run.changes.length : Number(pose.finds) || 0;
  for (let k = 0; k < n; k += 1) {
    const unfound = run.changes.filter((c) => !run.found.some((f) => f.tag === c.tag));
    if (unfound.length === 0) break;
    findChange(run, unfound[0]);
  }
  // Settle the transient effects: the screenshot should show the steady state,
  // with the rings numbered and the counter reading the remaining count.
  run.sparkles = [];
  run.misses3 = [];
  run.hintMark = null;
  run.shake = 0;
  run.found.forEach((f) => { f.fresh = 0; });
  run.phase = 'play';
  run.phaseT = 0;
  run.timeLeft = pose.clock;
  run.streak = Math.max(0, n);
  run.bestStreak = Math.max(run.bestStreak, n);
  run.sinceFind = 1.2;

  if (pose.lens) {
    const unfound = run.changes.filter((c) => !run.found.some((f) => f.tag === c.tag));
    const target = unfound[0];
    const ring = target ? ringOf(target) : { cx: 300, cy: 300 };
    // Sit the lens beside a still-unfound difference: it shows the region around
    // the hunt without solving it. Nudge it clear of every ring already drawn,
    // so the lens never covers a numbered find.
    const offsets = [[112, 96], [-112, 96], [112, -96], [-112, -96], [0, 132], [128, 0]];
    let spot = { x: ring.cx + 108, y: ring.cy + 96 };
    for (const [ox, oy] of offsets) {
      const cand = { x: ring.cx + ox, y: ring.cy + oy };
      if (cand.x < 74 || cand.x > 486 || cand.y < 74 || cand.y > 486) continue;
      const clear = run.found.every((f) => Math.hypot(cand.x - f.cx, cand.y - f.cy) > f.r + 70);
      if (clear) { spot = cand; break; }
    }
    run.magnifier = { x: spot.x, y: spot.y, r: 62 };
  }
  return run;
}

export function marksForShot(run) {
  return marksFor(run);
}
