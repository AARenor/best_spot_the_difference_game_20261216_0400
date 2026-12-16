// The rules, played with no canvas and no page: a clean night can be won, a false mark costs oil,
// hints are limited, the oil ends a night that dawdles, and one seed always deals the same slips.
// Run with: node rules.test.mjs
import { createNight, SCREEN } from './game/src/hunt.js';
import { PRINTS, HINTS, MISS_COST } from './game/src/content.js';
import { OBJECTS } from './game/src/scene.js';

let failures = 0;
function check(name, ok, extra = '') {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${extra ? ` (${extra})` : ''}`);
  if (!ok) failures += 1;
}

const night = createNight(1);
check('a fresh night is playing', night.screen === SCREEN.PLAY);
check('every print deals its slips', night.prints.every((p, i) => p.length === PRINTS[i].slips),
  night.prints.map((p) => p.length).join('/'));
check('no object carries two slips in one print', night.prints.every((p) => new Set(p.map((s) => s.id)).size === p.length));
check('every slip has a named story and a kind', night.prints.every((p) => p.every((s) => s.story.length > 12 && typeof s.kindWord === 'string')));
check('every slip names a real object', night.prints.every((p) => p.every((s) => OBJECTS.some((o) => o.id === s.id))));
check('no print hides three of one kind', night.prints.every((p) => {
  const count = new Map();
  for (const s of p) { count.set(s.kind, (count.get(s.kind) ?? 0) + 1); if (count.get(s.kind) > 2) return false; }
  return true;
}));

// a mark on bare quay is a miss, and costs oil
const before = night.oil;
check('a mark on bare quay is a miss', night.markAt(452, 636) === 'miss');
check(`a miss costs ${MISS_COST} seconds of oil`, Math.abs(before - night.oil - MISS_COST) < 0.001);
check('a miss resets the streak', night.streak === 0);

// the deltas shrink as slips are proved: a proved slip looks the same in both prints
const fresh = createNight(4);
check('every slip starts as a delta', Object.keys(fresh.deltas()).length === fresh.prints[0].length);
const one = fresh.current[0];
fresh.markAt(one.rect[0] + one.rect[2] / 2, one.rect[1] + one.rect[3] / 2);
check('a proved slip leaves the deltas', !(one.id in fresh.deltas()) || Object.keys(fresh.deltas()).length === fresh.prints[0].length - 1);

// claim everything, print by print
const win = createNight(9);
let found = 0;
let advanced = true;
for (let p = 0; p < PRINTS.length; p += 1) {
  for (const slip of win.current.slice()) {
    const [x, y, w, h] = slip.rect;
    if (win.markAt(x + w / 2, y + h / 2) === 'found') found += 1;
  }
  if (p < PRINTS.length - 1 && (win.print !== p + 1 || win.found.size !== 0 || win.order.length !== 0)) advanced = false;
}
check('clearing a print moves on with fresh slips', advanced && win.print === PRINTS.length - 1);
check('every slip can be marked where it is', found === win.totalSlips, `${found} of ${win.totalSlips}`);
check('the night ends proved', win.screen === SCREEN.PROVED);
check('the verdict line names the watch', /WATCH/.test(win.verdict()), win.verdict());
check('a clean night is winnable inside the oil it deals', win.totalSlips > 0 && win.spent < 300, `${Math.round(win.spent)}s`);

// a click just outside a small object still counts
const near = createNight(11);
const small = near.current.reduce((a, b) => (Math.min(a.rect[2], a.rect[3]) <= Math.min(b.rect[2], b.rect[3]) ? a : b));
check('a near miss on a small object still counts',
  near.markAt(small.rect[0] + small.rect[2] + 8, small.rect[1] + small.rect[3] / 2) === 'found', small.id);

// the oil ends a night that dawdles
const slow = createNight(7);
slow.oil = 0.4;
slow.tick(1000);
check('the oil ends a slow night', slow.screen === SCREEN.OVER && slow.oil === 0);
check('an ended night takes no marks', slow.markAt(0, 0) === 'again');

// hints are limited, ring a slip and never claim it
const hinted = createNight(3);
for (let i = 0; i < HINTS; i += 1) check(`hint ${i + 1} is spent`, hinted.useHint() === true);
check('the fourth hint is refused', hinted.useHint() === false);
check('a hint rings a slip without claiming it', hinted.ringed >= 0 && hinted.found.size === 0);

// restart puts the whole night back
hinted.restart();
check('restart clears the marks and the oil', hinted.found.size === 0 && hinted.hints === HINTS && hinted.screen === SCREEN.PLAY && hinted.print === 0);

// one seed repeats, another seed deals other slips
const a = createNight(5), b = createNight(5), c = createNight(6);
check('one seed deals the same slips', JSON.stringify(a.prints) === JSON.stringify(b.prints));
check('another seed deals different ones', JSON.stringify(a.prints) !== JSON.stringify(c.prints));

console.log(failures === 0 ? '\nall rules checks passed' : `\n${failures} checks failed`);
process.exitCode = failures === 0 ? 0 : 1;
