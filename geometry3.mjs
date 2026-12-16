// geometry3.mjs — the art has to hold still: no overlapping objects, nothing off the art, and every
// kind's printed box inside the art. Prints "geometry clean" when it all passes.

import assert from 'node:assert/strict';
import { ART, OBJECTS, drawnBox } from './game/src/scene.js';
import { KINDS } from './game/src/content.js';

const ids = new Set();
for (const object of OBJECTS) {
  assert.ok(!ids.has(object.id), `object ids are unique: ${object.id}`);
  ids.add(object.id);
  const [x, y, w, h] = object.rect;
  assert.ok(x >= 0 && y >= 0, `${object.id} starts inside the art`);
  assert.ok(x + w <= ART.w, `${object.id} ends inside the art's width`);
  assert.ok(y + h <= ART.h, `${object.id} ends inside the art's height`);
  assert.ok(w > 0 && h > 0, `${object.id} has area`);
  for (const kind of object.kinds) {
    assert.ok(KINDS.includes(kind), `${object.id} only carries real kinds (${kind})`);
    assert.ok(Array.isArray(object.lines[kind]) && object.lines[kind].length === 2, `${object.id} has words for ${kind}`);
  }
}

const area = ([x, y, w, h]) => w * h;
const overlap = (a, b) => {
  const w = Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0]);
  const h = Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]);
  return w > 0 && h > 0 ? w * h : 0;
};

for (let i = 0; i < OBJECTS.length; i += 1) {
  for (let j = i + 1; j < OBJECTS.length; j += 1) {
    const a = OBJECTS[i];
    const b = OBJECTS[j];
    const shared = overlap(a.rect, b.rect);
    const smaller = Math.min(area(a.rect), area(b.rect));
    assert.ok(shared <= smaller * 0.25, `${a.id} and ${b.id} overlap by ${(shared / smaller).toFixed(2)} of the smaller`);
  }
}

for (const object of OBJECTS) {
  for (const kind of KINDS) {
    const box = drawnBox(object.rect, kind === 'colour' ? 'colour' : kind, object.id);
    const [x, y, w, h] = box;
    assert.ok(x >= -0.001 && y >= -0.001, `${object.id} as ${kind} starts inside the art`);
    assert.ok(x + w <= ART.w + 0.001, `${object.id} as ${kind} stays inside the art's width`);
    assert.ok(y + h <= ART.h + 0.001, `${object.id} as ${kind} stays inside the art's height`);
    if (kind === 'moved') {
      const cx = object.rect[0] + object.rect[2] / 2;
      const inward = cx < ART.w / 2 ? box[0] > object.rect[0] : box[0] < object.rect[0];
      assert.ok(inward || box[0] === object.rect[0], `${object.id} moves towards the middle of the art`);
    }
    if (kind === 'size') {
      const grew = w / object.rect[2];
      assert.ok(Math.abs(grew - 1.42) < 0.001 || Math.abs(grew - 0.66) < 0.001, `${object.id} resizes by 1.42 or 0.66`);
    }
  }
}

// Every object can carry every kind of change, so a dealt night never runs out of candidates.
for (const object of OBJECTS) {
  for (const kind of KINDS) assert.ok(object.kinds.includes(kind), `${object.id} can be ${kind}`);
  assert.equal(typeof object.draw, 'function', `${object.id} has a painter`);
}

assert.ok(OBJECTS.length >= 17, `there are ~17 changeable objects (found ${OBJECTS.length})`);

console.log('geometry clean');
