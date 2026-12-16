// The rules, played headlessly: no canvas, no page, just the session module. It checks that a
// clean run can be won, that a false mark costs time, that hints are limited, and that the clock
// ends a run that dawdles. Run with: node rules.test.mjs
import { createRun, SCREEN } from './game/src/session.js';
import { PULLS, HINTS } from './game/src/content.js';

let failures = 0;
function check(name, ok, extra = '') {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${extra ? ` (${extra})` : ''}`);
  if (!ok) failures += 1;
}

const run = createRun(1);
check('a fresh run is playing', run.screen === SCREEN.PLAY);
check('every pull deals its slips', run.pulls.every((p, i) => p.length === PULLS[i].slips),
  run.pulls.map((p) => p.length).join('/'));
check('no object carries two slips in a pull', run.pulls.every((p) => new Set(p.map((s) => s.id)).size === p.length));
check('every slip has a named story', run.pulls.every((p) => p.every((s) => typeof s.story === 'string' && s.story.length > 12)));

// a false mark takes six seconds and no find
const before = run.timeLeft;
const miss = run.markAt(4, 690);
check('a mark on bare table is a miss', miss === 'miss');
check('a miss costs six seconds', Math.abs(before - run.timeLeft - 6) < 0.001);
check('a miss resets the streak', run.streak === 0);

// claim everything, pull by pull
let foundTotal = 0;
for (let p = 0; p < PULLS.length; p += 1) {
  const slips = run.current;
  for (let i = 0; i < slips.length; i += 1) {
    const [x, y, w, h] = slips[i].rect;
    const what = run.markAt(x + w / 2, y + h / 2);
    if (what === 'found') foundTotal += 1;
  }
}
check('every slip can be marked where it is', foundTotal === run.totalSlips, `${foundTotal} of ${run.totalSlips}`);
check('the run ends cleared', run.screen === SCREEN.CLEARED);
check('the verdict line names the run', /PROOF/.test(run.verdict()), run.verdict());
check('the verdict time is never negative', run.totalTime >= 0, `${run.totalTime}s`);

// a click just outside a small object still counts: the padding forgives a near miss
const near = createRun(11);
const small = near.current.find((s) => Math.min(s.rect[2], s.rect[3]) < 70) || near.current[0];
const pad = Math.max(16, Math.min(34, 900 / Math.max(40, Math.min(small.rect[2], small.rect[3]))));
const edgeX = small.rect[0] + small.rect[2] + pad - 3;
const edgeY = small.rect[1] + small.rect[3] / 2;
check('a near miss on a small object still counts', near.markAt(edgeX, edgeY) === 'found', small.id);

// a run that dawdles ends out of light
const slow = createRun(7);
slow.timeLeft = 0.4;
slow.tick(1);
check('the clock ends a slow run', slow.screen === SCREEN.OVER);

// hints are limited and never mark the spot themselves
const hinted = createRun(3);
for (let i = 0; i < HINTS; i += 1) check(`hint ${i + 1} is spent`, hinted.useHint() === true);
check('the fourth hint is refused', hinted.useHint() === false);
check('a hint leaves a spot ringed, not claimed', hinted.hintSpot !== null && hinted.found.size === 0);

// restart puts the whole night back
hinted.restart();
check('restart clears the marks and the clock', hinted.found.size === 0 && hinted.hints === HINTS && hinted.screen === SCREEN.PLAY);

// seeds are reproducible and different seeds deal different slips
const a = createRun(5);
const b = createRun(5);
const c = createRun(6);
check('one seed deals the same slips', JSON.stringify(a.pulls) === JSON.stringify(b.pulls));
check('another seed deals different ones', JSON.stringify(a.pulls) !== JSON.stringify(c.pulls));

console.log(failures === 0 ? '\nall rules checks passed' : `\n${failures} checks failed`);
process.exitCode = failures === 0 ? 0 : 1;
