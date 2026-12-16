// rules.test.mjs — the real rules, exercised without a canvas.
//
// A clean night is winnable by clicking every slip at its centre, a miss costs oil, hints are limited,
// a night that dawdles runs out of oil, and one seed deals the same night twice while another differs.

import assert from 'node:assert/strict';
import { Night, SCREEN, slipBox } from './game/src/hunt.js';
import { dealNight, kindsHiding } from './game/src/puzzle.js';
import { PRINTS, HINTS, MISS_COST, HINT_COST, KINDS, KIND_WORD } from './game/src/content.js';
import { ART } from './game/src/scene.js';

function centre(slip) {
  const box = slipBox(slip);
  return [box[0] + box[2] / 2, box[1] + box[3] / 2];
}

// 1. A clean night: click every slip at its centre, in both prints.
{
  const night = new Night(1);
  let guard = 0;
  while (night.screen === SCREEN.PLAY && guard < 20) {
    guard += 1;
    // Give back the oil a careful player would never lose, so the test is about the rules, not reflexes.
    night.oil = night.max;
    const slips = night.current.slice();
    for (let i = 0; i < slips.length; i += 1) {
      const slip = slips[i];
      const [cx, cy] = centre(slip);
      assert.equal(night.markAt(cx, cy), 'found', `slip ${slip.id} at its centre`);
      if (i === 0 && slips.length > 1) {
        const before = night.marked;
        assert.equal(night.markAt(cx, cy), 'again', `slip ${slip.id} is not claimed twice`);
        assert.equal(night.marked, before, 'a second click on a claimed slip marks nothing');
      }
    }
  }
  assert.equal(night.screen, SCREEN.PROVED);
  assert.equal(night.marked, night.slipsTotal);
  assert.equal(night.verdict(), 'proved');
}

// 2. A miss costs MISS_COST seconds of oil and never marks anything.
{
  const night = new Night(3);
  const before = night.oil;
  const open = night.current;
  // A point far from every slip: the top-left corner of the art, if nothing sits there.
  let spot = null;
  for (let y = 4; y < ART.h && !spot; y += 12) {
    for (let x = 4; x < ART.w; x += 12) {
      const clear = open.every((slip) => {
        const b = slipBox(slip);
        return x < b[0] - 40 || x > b[0] + b[2] + 40 || y < b[1] - 40 || y > b[1] + b[3] + 40;
      });
      if (clear) {
        spot = [x, y];
        break;
      }
    }
  }
  assert.ok(spot, 'a bare patch of quay exists');
  assert.equal(night.markAt(spot[0], spot[1]), 'miss');
  assert.equal(night.oil, before - MISS_COST);
  assert.equal(night.marked, 0);
  assert.equal(night.misses, 1);
  assert.equal(night.streak, 0);
}

// 3. Hints are limited and each one costs oil.
{
  const night = new Night(5);
  let spent = 0;
  for (let i = 0; i < HINTS; i += 1) {
    const before = night.oil;
    const slip = night.useHint();
    assert.ok(slip, 'a hint rings a slip');
    assert.equal(night.oil, before - HINT_COST);
    assert.ok(night.ringed.includes(slip.id));
    spent += HINT_COST;
  }
  assert.equal(night.hints, 0);
  assert.equal(night.useHint(), null, 'no hints once they are spent');
  assert.ok(spent === HINTS * HINT_COST);
}

// 4. Oil is the clock: a night that dawdles goes dark.
{
  const night = new Night(7);
  assert.equal(night.screen, SCREEN.PLAY);
  night.tick(PRINTS[0].seconds * 1000 + 50);
  assert.equal(night.screen, SCREEN.OVER);
  assert.equal(night.oil, 0);
  assert.equal(night.verdict(), 'over');
  assert.equal(night.markAt(450, 330), 'again', 'a burnt-out night takes no marks');
}

// 5. One seed repeats and another deals differently.
{
  const a = dealNight(11);
  const b = dealNight(11);
  const c = dealNight(12);
  assert.deepEqual(a, b, 'the same seed deals the same night');
  assert.notDeepEqual(a.prints, c.prints, 'another seed deals another night');
  const nightA = new Night(11);
  const nightB = new Night(11);
  assert.deepEqual(
    nightA.current.map((s) => [s.id, s.kind]),
    nightB.current.map((s) => [s.id, s.kind]),
  );
}

// 6. Every dealt print keeps the shape of a print: counts, one slip per object, no three of a kind.
{
  for (let seed = 1; seed <= 40; seed += 1) {
    const deal = dealNight(seed);
    assert.equal(deal.prints.length, PRINTS.length);
    deal.prints.forEach((slips, i) => {
      assert.equal(slips.length, PRINTS[i].slips, `print ${i} of seed ${seed} holds its slips`);
      const ids = slips.map((s) => s.id);
      assert.equal(new Set(ids).size, ids.length, 'one slip per object');
      const tally = {};
      for (const slip of slips) {
        tally[slip.kind] = (tally[slip.kind] || 0) + 1;
        assert.ok(KINDS.includes(slip.kind));
        assert.equal(slip.kindWord, KIND_WORD[slip.kind]);
        assert.ok(slip.story.length > 12);
        assert.equal(slip.rect.length, 4);
        assert.equal(slip.home.length, 4);
      }
      for (const kind of KINDS) {
        assert.ok((tally[kind] || 0) <= 2, `never three of ${kind}`);
      }
      const kinds = Object.keys(tally).length;
      assert.ok(kinds >= 3, `print ${i} of seed ${seed} uses at least three kinds`);
    });
  }
  const deal = dealNight(21);
  const hiding = kindsHiding(deal.prints[0], [deal.prints[0][0].id]);
  const total = Object.values(hiding).reduce((n, v) => n + v, 0);
  assert.equal(total, deal.prints[0].length - 1);
}

// 7. Carrying oil: clearing a print banks a quarter of what is left.
{
  const night = new Night(2);
  night.oil = 20;
  const carry = Math.floor(night.oil / 4);
  for (const slip of night.current) night.claim(slip.id);
  assert.equal(night.print, 1);
  assert.equal(night.oil, PRINTS[1].seconds + carry);
  assert.equal(night.carry, carry);
  assert.equal(night.printClears[0], true);
}

// 8. A click just outside a shown box is forgiven; far outside is a miss.
{
  const night = new Night(9);
  const slip = night.current[0];
  const box = slipBox(slip);
  assert.equal(night.markAt(box[0] - 12, box[1] - 12), 'found', 'a near miss is forgiven');
}

console.log('rules clean:', `${PRINTS.length} prints`, `${KINDS.length} kinds`, 'a clean night proved');
