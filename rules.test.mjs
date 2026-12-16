// The real rules, exercised without a canvas: winnable, costly, limited, timed, and dealt from a seed.
// Run: node rules.test.mjs

import assert from 'node:assert/strict';
import { Night, SCREEN, FORGIVE } from './game/src/hunt.js';
import { dealNight, kindsHiding } from './game/src/puzzle.js';
import { PRINTS, KINDS, HINTS, MISS_COST, HINT_COST } from './game/src/content.js';
import { OBJECTS } from './game/src/scene.js';

let checks = 0;
function ok(what, condition) {
  checks += 1;
  assert.ok(condition, what);
}

const centre = (rect) => [rect[0] + rect[2] / 2, rect[1] + rect[3] / 2];

function sweepNight(seed) {
  const night = new Night(seed);
  let guard = 0;
  while (night.screen === SCREEN.PLAY && guard < 12) {
    guard += 1;
    // Click the centre of every slip still hiding in this print.
    for (const slip of night.current.slice()) {
      if (night.found.has(slip.id)) continue;
      const [ax, ay] = centre(slip.rect);
      assert.equal(night.markAt(ax, ay, 1), 'found', 'a slip centre must mark its own slip');
    }
    assert.equal(night.remaining().length, 0, 'every slip of a print is claimable at its centre');
    if (night.screen === SCREEN.PLAY) night.clearPrint();
  }
  return night;
}

// 1. A clean night is winnable by clicking every slip at its centre, on every seed.
for (const seed of [1, 2, 3, 7, 11, 42, 99, 2026]) {
  const night = sweepNight(seed);
  assert.equal(night.screen, SCREEN.PROVED, `seed ${seed}: a clean night must be proved`);
  assert.equal(night.marked, night.slipsTotal, 'every slip marked');
  assert.equal(night.misses, 0, 'a clean night has no misses');
  assert.ok(night.marked === 18, 'three prints hold 18 slips');
  assert.ok(night.oil > 0, 'a clean night ends with oil left');
}

// 2. A clean night costs well under two minutes of art time: the oil given is the budget.
const budget = PRINTS.reduce((n, p) => n + p.seconds, 0);
ok('the three bells give at most two minutes of oil', budget <= 120);

// 3. A miss costs MISS_COST seconds of oil and never marks anything.
{
  const night = new Night(1);
  const before = night.oil;
  const bare = [30, 620];
  let spot = null;
  for (let y = 20; y < 640 && spot === null; y += 17) {
    for (let x = 20; x < 880; x += 17) {
      if (night.pick(x, y) === null) { spot = [x, y]; break; }
    }
  }
  ok('the art holds bare stone to click', spot !== null);
  const result = night.markAt(spot[0], spot[1], 0);
  assert.equal(result, 'miss');
  assert.equal(night.marked, 0, 'a miss marks nothing');
  assert.equal(night.misses, 1);
  assert.ok(Math.abs(night.oil - (before - MISS_COST)) < 1e-9, `a miss costs ${MISS_COST} seconds`);
  assert.equal(night.streak, 0, 'a miss breaks the streak');
}

// 4. A click just outside a shown box is forgiven; far outside is not.
{
  const night = new Night(1);
  const slip = night.current[0];
  const [cx, cy] = centre(slip.rect);
  const edge = slip.rect[0] + slip.rect[2] + FORGIVE - 2;
  assert.equal(night.markAt(edge, cy, 1), 'found', 'a click on the printed edge is forgiven');
  const night2 = new Night(1);
  const far = slip.rect[0] + slip.rect[2] + FORGIVE + 40;
  assert.equal(night2.markAt(far, cy, 1), 'miss', 'a click well outside the box is a miss');
}

// 5. Hints are limited, cost HINT_COST seconds, and ring an unfound slip.
{
  const night = new Night(1);
  assert.equal(night.hints, HINTS);
  for (let i = 0; i < HINTS; i += 1) {
    const before = night.oil;
    const slip = night.useHint();
    ok('a hint rings a slip', slip !== null);
    assert.ok(Math.abs(night.oil - (before - HINT_COST)) < 1e-9, 'a hint costs its seconds');
    assert.deepEqual(night.ringed, [slip.id], 'the ring names that slip');
    ok('the ringed slip is unfound', !night.found.has(slip.id));
  }
  assert.equal(night.hints, 0);
  assert.equal(night.useHint(), null, 'no hints once they run out');
}

// 6. A dawdle burns the lamp out; the night ends, and verdict says so.
{
  const night = new Night(1);
  night.tick(PRINTS[0].seconds * 1000 + 50);
  assert.equal(night.screen, SCREEN.OVER, 'the oil ends a night that dawdles');
  assert.equal(night.oil, 0);
  const verdict = night.verdict();
  assert.equal(verdict.proved, false);
  assert.equal(verdict.marked, 0);
  assert.equal(night.markAt(night.current[0].rect[0] + 2, night.current[0].rect[1] + 2, 0), 'again', 'no marking once the lamp is out');
}

// 7. A pause stops the clock and the marks.
{
  const night = new Night(1);
  night.paused = true;
  const oil = night.oil;
  night.tick(5000);
  assert.equal(night.oil, oil, 'a paused night burns no oil');
  const slip = night.current[0];
  assert.equal(night.markAt(centre(slip.rect)[0], centre(slip.rect)[1], 1), 'again', 'a paused night takes no marks');
}

// 8. Clearing a print carries floor(oil/4) seconds into the next bell.
{
  const night = new Night(1);
  for (const slip of night.current.slice()) night.markAt(centre(slip.rect)[0], centre(slip.rect)[1], 1);
  night.oil = 20.9;
  night.clearPrint();
  assert.equal(night.print, 1);
  assert.equal(night.oil, PRINTS[1].seconds + 5, 'a quarter of the oil comes through, floored');
  assert.ok(night.oil >= PRINTS[1].seconds, 'the next bell always gives its own wick');
}

// 9. One seed repeats and another deals differently.
{
  const a = dealNight(5);
  const b = dealNight(5);
  const c = dealNight(6);
  const sig = (deal) => deal.prints.map((p) => p.slips.map((s) => `${s.id}:${s.kind}`).join(',')).join('|');
  assert.equal(sig(a), sig(b), 'the same seed deals the same night');
  ok('a different seed deals a different night', sig(a) !== sig(c));
}

// 10. The deal keeps its promises: distinct objects per print, no kind three times, every kind present.
for (let seed = 1; seed <= 40; seed += 1) {
  const deal = dealNight(seed);
  deal.prints.forEach((print, i) => {
    const ids = print.slips.map((s) => s.id);
    assert.equal(new Set(ids).size, ids.length, `seed ${seed} print ${i}: one slip per object`);
    assert.equal(ids.length, PRINTS[i].slips, `seed ${seed} print ${i}: the print's slip count`);
    const tally = {};
    for (const slip of print.slips) {
      tally[slip.kind] = (tally[slip.kind] || 0) + 1;
      ok(`seed ${seed}: ${slip.id} is a known object`, OBJECTS.some((o) => o.id === slip.id));
      assert.ok(slip.story.length > 20, 'every slip has a story');
      assert.ok(slip.tag.length > 4, 'every slip has a tag');
      assert.equal(slip.rect.length, 4);
    }
    for (const kind of KINDS) {
      assert.ok((tally[kind] || 0) <= 2, `seed ${seed}: never three of ${kind}`);
    }
    assert.equal(KINDS.filter((k) => tally[k] > 0).length, 4, `seed ${seed} print ${i}: every kind shows`);
  });
}

// 11. kindsHiding counts what is left, per kind, and greys out at zero.
{
  const night = new Night(3);
  const rows = night.kinds();
  assert.equal(rows.length, 4);
  assert.equal(rows.reduce((n, r) => n + r.total, 0), night.current.length);
  for (const row of rows) assert.equal(row.left, row.total);
  for (const slip of night.current.filter((s) => s.kind === 'gone')) {
    night.markAt(centre(slip.rect)[0], centre(slip.rect)[1], 1);
  }
  const after = kindsHiding(night.current, night.found);
  const gone = after.find((r) => r.kind === 'gone');
  ok('a kind with every slip found reads zero', gone.left === 0);
}

// 12. Restart deals the same night again, with the lamp full and nothing marked.
{
  const night = sweepNight(1);
  assert.equal(night.screen, SCREEN.PROVED);
  night.restart();
  assert.equal(night.screen, SCREEN.PLAY);
  assert.equal(night.marked, 0);
  assert.equal(night.oil, PRINTS[0].seconds);
  assert.equal(night.hints, HINTS);
  assert.equal(night.print, 0);
  assert.equal(night.book.length, 0);
}

// 13. The proof book keeps the last three finds, newest first.
{
  const night = new Night(1);
  for (const slip of night.current.slice(0, 3)) {
    night.markAt(centre(slip.rect)[0], centre(slip.rect)[1], 1);
  }
  assert.equal(night.book.length, 3);
  assert.equal(night.book[0].slip.id, night.current[2].id, 'newest first');
}

// 14. A mark on the other print counts the same: a slip is one slip in both prints.
{
  const night = new Night(1);
  const slip = night.current[0];
  night.markAt(centre(slip.rect)[0], centre(slip.rect)[1], 0);
  assert.ok(night.found.has(slip.id));
  assert.equal(night.markAt(centre(slip.rect)[0], centre(slip.rect)[1], 1), 'again', 'a second click on a found slip is forgiven');
  assert.equal(night.marked, 1, 'and marks nothing twice');
}

console.log(`rules clean: ${checks} checks over 14 rules`);
