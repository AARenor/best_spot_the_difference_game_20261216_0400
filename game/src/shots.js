// The frames the screenshots are taken from. Each one stages the real rules with a fixed number
// of finds, so the same seed always gives the same picture: the night before the first click, a
// watch in the middle of the second print, the same watch with the glass out, and the night proved.
import { createNight } from './hunt.js';
import { ART } from './scene.js';

// Prove the slip nearest a given art point, the way a player's click would.
function proveNear(night, ax, ay) {
  night.markAt(ax, ay);
}

function centreOf(slip) {
  const [x, y, w, h] = slip.rect;
  return [x + w / 2, y + h / 2];
}

// Hold the lens over the unfound slip nearest the middle of the print, so it sits well inside
// the panel in a still rather than clamped at an edge.
function glassOn(night, side) {
  const open = night.current.filter((_, i) => !night.found.has(i));
  const score = (slip) => Math.abs(slip.rect[0] + slip.rect[2] / 2 - ART.w / 2) + Math.abs(slip.rect[1] + slip.rect[3] / 2 - ART.h / 2);
  const focusSlip = open.slice().sort((a, b) => score(a) - score(b))[0];
  const focus = focusSlip ? centreOf(focusSlip) : [ART.w / 2, ART.h / 2];
  return { side, ax: focus[0], ay: focus[1] };
}

// The play frame: second print, a few finds already circled, the rest still hiding.
function stagePlay(night, seed) {
  // Clear the first print's slips, then walk into the second one.
  for (const slip of night.current.slice()) proveNear(night, ...centreOf(slip));
  const slips = night.current;
  const wanted = Math.min(3, slips.length);
  const order = slips
    .map((slip) => ({ slip, key: (slip.rect[0] * 7 + slip.rect[1] * 13 + seed) % 997 }))
    .sort((a, b) => a.key - b.key);
  for (let k = 0; k < wanted; k += 1) proveNear(night, ...centreOf(order[k].slip));
  // A little oil spent, as a player who has been looking would have spent.
  night.oil = Math.max(9, night.oilTop * 0.62);
  night.spent = 24;
  night.elapsed = 24;
}

// The glass frame: the third print, half hunted, with the lens out over a slip still hiding.
function stageGlass(night) {
  for (const slip of night.prints[0].slice()) proveNear(night, ...centreOf(slip));
  for (const slip of night.prints[1].slice()) proveNear(night, ...centreOf(slip));
  const slips = night.current.slice();
  for (let i = 0; i < Math.min(4, slips.length - 1); i += 1) proveNear(night, ...centreOf(slips[i]));
  night.oil = Math.max(8, night.oilTop * 0.5);
  night.spent = 58;
  night.elapsed = 58;
}

// The end frame: every print proved, with the verdict card over the last pair.
function stageEnd(night) {
  for (let p = 0; p < 3; p += 1) {
    for (const slip of night.current.slice()) proveNear(night, ...centreOf(slip));
    if (night.screen !== 'play') break;
  }
  night.spent = 96;
  night.elapsed = 96;
  night.misses = 1;
  night.oil = Math.max(0, night.oil);
  return night;
}

// Stage a named frame (start, play, glass or end; anything else is start) and return the night to
// draw, with the glass where that frame holds it.
export function stageShot(name, seed) {
  const night = createNight(seed);
  let glass = null;
  if (name === 'play') stagePlay(night, seed);
  else if (name === 'glass') { stageGlass(night); glass = glassOn(night, 2); }
  else if (name === 'end') stageEnd(night);
  return { night, glass };
}
