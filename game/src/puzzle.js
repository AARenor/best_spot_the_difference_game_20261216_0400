// puzzle.js — one night's deal: which slips fall in which watch, and where a click lands.
//
// The deal is a pure function of the seed, so a seed always gives the same three looks, the same
// fifteen slips and the same two screenshots. A click is judged against both positions of a slip,
// because a thing that moved is a fair find at either end of its journey.

import { BASE, anchorOf } from './painter.js';
import { SLIPS, WATCHES } from './content.js';
import { shuffled } from './rng.js';

/**
 * Deals every slip of every watch. Each watch draws from its own band, so the first look gives
 * the loud changes and the last look the quiet ones, and no two slips in a watch share a prop.
 */
export function deal(seed) {
  const watches = [];
  let taken = 0;
  for (let w = 0; w < WATCHES.length; w += 1) {
    const band = SLIPS.filter((slip) => slip.band === w);
    const order = shuffled(band, seed + w * 977);
    const picked = [];
    for (let i = 0; i < order.length && picked.length < WATCHES[w].slips; i += 1) {
      const slip = order[i];
      if (picked.some((other) => other.prop === slip.prop)) continue;
      picked.push(slip);
    }
    watches.push(picked);
    taken += picked.length;
  }
  return { seed, watches, total: taken };
}

/**
 * The two views the painter needs for one watch. The first look is the plate as the keeper first
 * saw it; the second carries every slip in the watch, found or not, because a difference exists
 * in the picture whether or not anyone has proved it yet.
 */
export function viewsFor(watchSlips) {
  const first = { hide: new Set(), scale: {}, shift: {} };
  const second = { hide: new Set(), scale: {}, shift: {}, paint: {} };
  for (const slip of watchSlips) {
    if (slip.kind === 'added') {
      // The boat is in the second look and not in the first: it is the arrival itself.
      first.hide.add(slip.prop);
      continue;
    }
    applySlip(second, slip);
  }
  return { first, second };
}

const TONES = { towerBand: '#1f6f5c', window: '#20334f', pots: '#2f8f8a', lamp: '#9fc4ff' };

/** Writes one slip into the second look's view. */
export function applySlip(view, slip) {
  if (slip.kind === 'gone') {
    view.hide.add(slip.prop);
    return;
  }
  if (slip.kind === 'moved') {
    view.shift[slip.prop] = [slip.dx, slip.dy];
    return;
  }
  if (slip.kind === 'sized') {
    view.scale[slip.prop] = slip.scale;
    return;
  }
  if (slip.kind === 'tinted') {
    view.paint[slip.prop] = TONES[slip.prop] || '#2f8f8a';
    return;
  }
  view.hide.delete(slip.prop);
}

/**
 * The circles a slip occupies in a look, in base units: the anchor moved by the slip and grown by
 * its scale. Both ends of a move are included, so a click on either end proves it.
 */
export function slipBoxes(slip, look) {
  const a = anchorOf(slip.prop);
  const boxes = [{ x: a.x * BASE.w, y: a.y * BASE.h, r: a.r }];
  if (slip.kind === 'moved' && look === 1) {
    boxes.push({ x: a.x * BASE.w + slip.dx, y: a.y * BASE.h + slip.dy, r: a.r });
  }
  if (slip.kind === 'sized' && look === 1) {
    boxes.push({ x: a.x * BASE.w, y: a.y * BASE.h, r: a.r * slip.scale + 10 });
  }
  return boxes;
}

/**
 * Finds the slip a click at base-unit point (px, py) names, or null. The nearest slip inside its
 * own radius wins, so a click between two never proves both.
 */
export function slipAt(slips, foundIds, px, py, look) {
  let best = null;
  let bestGap = Infinity;
  for (const slip of slips) {
    if (foundIds.has(slip.id)) continue;
    for (const box of slipBoxes(slip, look)) {
      const gap = Math.hypot(px - box.x, py - box.y);
      if (gap <= box.r && gap < bestGap) {
        bestGap = gap;
        best = slip;
      }
    }
  }
  return best;
}

/**
 * The slip the hint should ring: the unfound one nearest the middle of the art, so the hint
 * starts the eye somewhere readable instead of at a corner.
 */
export function hintSlip(slips, foundIds) {
  let best = null;
  let bestGap = Infinity;
  for (const slip of slips) {
    if (foundIds.has(slip.id)) continue;
    const a = anchorOf(slip.prop);
    const gap = Math.hypot(a.x * BASE.w - BASE.w / 2, a.y * BASE.h - BASE.h / 2);
    if (gap < bestGap) {
      bestGap = gap;
      best = slip;
    }
  }
  return best;
}
