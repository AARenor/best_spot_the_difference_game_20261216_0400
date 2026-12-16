// The geometry of the prints: nothing overlaps its neighbour badly, nothing leaves the art, and every
// kind's printed box stays on the paper. Run: node geometry3.mjs

import assert from 'node:assert/strict';
import { ART, OBJECTS, drawnBox, unionBox } from './game/src/scene.js';
import { KINDS } from './game/src/content.js';

const EPS = 1e-9;
let checks = 0;

function area(r) {
  return Math.max(0, r[2]) * Math.max(0, r[3]);
}

function overlapArea(a, b) {
  const x = Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0]));
  const y = Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]));
  return x * y;
}

function inside(r) {
  return r[0] >= -EPS && r[1] >= -EPS && r[0] + r[2] <= ART.w + EPS && r[1] + r[3] <= ART.h + EPS;
}

// 1. Every home box sits inside the art, and has a sensible size.
for (const object of OBJECTS) {
  const r = object.rect;
  checks += 1;
  assert.ok(inside(r), `${object.id}: home box off the art (${r.join(',')})`);
  assert.ok(r[2] >= 30 && r[3] >= 24, `${object.id}: box too small to click (${r[2]}x${r[3]})`);
  assert.ok(r[2] <= 320 && r[3] <= 210, `${object.id}: box too big to be a slip (${r[2]}x${r[3]})`);
  assert.ok(object.kinds.length === 4, `${object.id}: takes all four kinds`);
  for (const kind of object.kinds) {
    assert.ok(object.lines[kind] && object.lines[kind].length === 2, `${object.id}: has lines for ${kind}`);
  }
}

// 2. No two changeable objects overlap by more than a quarter of the smaller one.
for (let i = 0; i < OBJECTS.length; i += 1) {
  for (let j = i + 1; j < OBJECTS.length; j += 1) {
    const a = OBJECTS[i];
    const b = OBJECTS[j];
    const shared = overlapArea(a.rect, b.rect);
    const smaller = Math.min(area(a.rect), area(b.rect));
    const ratio = shared / smaller;
    checks += 1;
    assert.ok(ratio <= 0.25 + 1e-9, `${a.id} and ${b.id} overlap ${(ratio * 100).toFixed(1)}% of the smaller`);
  }
}

// 3. Every kind's printed box stays inside the art, for every object, and a change really changes.
for (const object of OBJECTS) {
  for (const kind of KINDS) {
    const shown = drawnBox(object.rect, kind, object.id);
    checks += 1;
    assert.ok(inside(shown), `${object.id}/${kind}: printed box off the art (${shown.map((n) => n.toFixed(1)).join(',')})`);
    const home = object.rect;
    const union = unionBox(home, kind, object.id);
    assert.ok(inside(union), `${object.id}/${kind}: union box off the art`);
    if (kind === 'moved') {
      const shift = Math.hypot(shown[0] - home[0], shown[1] - home[1]);
      assert.ok(shift > 8, `${object.id}/moved: shift of only ${shift.toFixed(1)} art units`);
      assert.ok(shown[1] <= home[1] + EPS, `${object.id}/moved: must lift, not drop`);
    }
    if (kind === 'size') {
      const ratio = shown[2] / home[2];
      assert.ok(Math.abs(ratio - 1) > 0.3, `${object.id}/size: scale of ${ratio.toFixed(2)} is not a visible change`);
      assert.ok(shown[2] < ART.w && shown[3] < ART.h, `${object.id}/size: printed box wider than the paper`);
    }
    if (kind === 'colour' || kind === 'gone') {
      assert.deepEqual(shown, home, `${object.id}/${kind}: the box is where the object sits`);
    }
  }
}

// 4. Objects that share a kind still never land on top of one another as printed.
for (const kind of KINDS) {
  for (let i = 0; i < OBJECTS.length; i += 1) {
    for (let j = i + 1; j < OBJECTS.length; j += 1) {
      const a = drawnBox(OBJECTS[i].rect, kind, OBJECTS[i].id);
      const b = drawnBox(OBJECTS[j].rect, kind, OBJECTS[j].id);
      const shared = overlapArea(a, b);
      const smaller = Math.min(area(a), area(b));
      checks += 1;
      assert.ok(shared / smaller <= 0.34 + 1e-9, `${OBJECTS[i].id} and ${OBJECTS[j].id} collide as ${kind}`);
    }
  }
}

// 5. There are ~17 changeable objects, and every id is distinct.
checks += 1;
assert.ok(OBJECTS.length >= 16 && OBJECTS.length <= 18, `object count is ${OBJECTS.length}`);
assert.equal(new Set(OBJECTS.map((o) => o.id)).size, OBJECTS.length, 'ids are distinct');

console.log(`geometry clean: ${checks} checks over ${OBJECTS.length} objects`);
