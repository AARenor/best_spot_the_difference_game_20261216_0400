// The attic itself: one wall, two shelves and one table, drawn from code on a 476x470 plate. A print
// is the plate with one palette; the right-hand print passes a slip per object that changes it, and
// every other stroke is identical, which is what makes the two prints a fair pair to compare.
//
// The composition is built for a thumbnail: a dark boarded wall at the top, three lit planks stacked
// down the plate, and every object silhouetted against its plank. Nothing is drawn in a pale tone on
// a pale tone, so the plate still reads as a room when the judge's sheet shrinks it.
import { PRINTS, caps, disc, line, rr, type } from './palette.js';
import { PROPS, paintProp } from './props.js';
import { mulberry32 } from './rng.js';

export const PLATE = { w: 476, h: 470 };
const SHELF_A = 196;
const SHELF_B = 308;
const TABLE = 418;

/**
 * The fixed spots on the plate. Nothing here moves between plates or between the two prints: a
 * slip only ever alters how an object is drawn, never where it stands. Three rows fill the plate
 * top to bottom, so a print is dense enough to hold ten finds and still leave detail to study.
 */
export const SLOTS = [
  // The wall: what hangs above the shelves.
  { kind: 'window', x: 78, y: 82, k: 0.95, base: 'wall' },
  { kind: 'lamp', x: 172, y: 74, k: 0.96, base: 'wall' },
  { kind: 'clock', x: 236, y: 62, k: 0.92, base: 'wall' },
  { kind: 'moth', x: 284, y: 76, k: 0.9, base: 'wall' },
  { kind: 'gear', x: 334, y: 52, k: 0.9, base: 'wall' },
  { kind: 'bell', x: 380, y: 66, k: 1.06, base: 'wall' },
  { kind: 'scroll', x: 432, y: 132, k: 0.92, base: 'wall' },
  // The high shelf.
  { kind: 'jar', x: 30, y: 0, k: 1.0, base: 'a' },
  { kind: 'books', x: 86, y: 0, k: 1.0, base: 'a' },
  { kind: 'bottle', x: 140, y: 0, k: 1.0, base: 'a' },
  { kind: 'mug', x: 184, y: 0, k: 1.05, base: 'a' },
  { kind: 'globe', x: 240, y: 0, k: 0.94, base: 'a' },
  { kind: 'candle', x: 300, y: 0, k: 1.0, base: 'a' },
  { kind: 'fern', x: 354, y: 0, k: 0.98, base: 'a' },
  { kind: 'chest', x: 432, y: 0, k: 0.98, base: 'a' },
  // The low shelf.
  { kind: 'books', x: 44, y: 0, k: 1.05, base: 'b' },
  { kind: 'jar', x: 96, y: 0, k: 1.0, base: 'b' },
  { kind: 'candle', x: 146, y: 0, k: 1.0, base: 'b' },
  { kind: 'bottle', x: 192, y: 0, k: 1.0, base: 'b' },
  { kind: 'mug', x: 232, y: 0, k: 1.1, base: 'b' },
  { kind: 'cat', x: 300, y: 0, k: 1.0, base: 'b' },
  { kind: 'fern', x: 392, y: 0, k: 1.0, base: 'b' },
  // The table, close to the eye: bigger, so the foreground has weight.
  { kind: 'chart', x: 82, y: 0, k: 1.02, base: 't' },
  { kind: 'dividers', x: 158, y: 0, k: 1.08, base: 't' },
  { kind: 'jar', x: 216, y: 0, k: 1.1, base: 't' },
  { kind: 'books', x: 274, y: 0, k: 1.02, base: 't' },
  { kind: 'candle', x: 330, y: 0, k: 1.1, base: 't' },
  { kind: 'bottle', x: 378, y: 0, k: 1.06, base: 't' },
  { kind: 'chest', x: 430, y: 0, k: 0.94, base: 't' },
];

const SURFACE = { a: SHELF_A, b: SHELF_B, t: TABLE };
// How far below its centre each painter draws its foot, in plate units at scale 1: measured from the
// painters themselves, so a standing object meets its plank exactly and nothing floats or sinks.
const FOOT = { jar: 25, books: 5, bottle: 0, mug: 0, globe: 40, candle: 4, fern: 12, chest: 0, dividers: 12, cat: 0 };

/** The centre a slot draws its object at: a standing slot sets its foot on the plank it belongs to. */
export function slotCentre(slot) {
  if (slot.base in SURFACE) return { x: slot.x, y: SURFACE[slot.base] - (FOOT[slot.kind] || 0) * slot.k };
  return { x: slot.x, y: slot.y };
}

/**
 * How far a click can land from a slot's centre and still count, as a box: the object's ink at its own
 * scale plus a small margin for the hand. Measured from the painter, so a click anywhere on the thing
 * that changed is a find, whichever part of it the slip altered. `oy` moves the box (and the ring) down
 * to sit on the ink rather than on the nominal centre, since most objects draw upward from their foot.
 */
export function slotReach(slot) {
  const prop = PROPS[slot.kind];
  const reach = prop ? prop.reach : { hw: 26, up: 26, dn: 26 };
  return {
    hw: Math.round(reach.hw * slot.k + 8),
    hh: Math.round(((reach.up + reach.dn) / 2) * slot.k + 8),
    oy: Math.round(((reach.dn - reach.up) / 2) * slot.k),
  };
}

/** The wall behind everything: boards, a light from the window, and grain that both prints share. */
function wall(ctx, pal) {
  const g = ctx.createLinearGradient(0, 0, 0, PLATE.h);
  g.addColorStop(0, pal.wallShade);
  g.addColorStop(0.22, pal.wall);
  g.addColorStop(0.72, pal.wall);
  g.addColorStop(1, pal.wallShade);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PLATE.w, PLATE.h);
  // Boards: five uprights, each one seam a line and a soft shadow beside it.
  for (let i = 1; i < 5; i += 1) {
    const x = (PLATE.w / 5) * i;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.lineWidth = 2.2;
    line(ctx, x, 0, x, TABLE);
    ctx.strokeStyle = pal.haze;
    ctx.lineWidth = 1.4;
    line(ctx, x + 2.2, 0, x + 2.2, TABLE);
  }
  // The grain: short strokes from a fixed seed, so both prints carry the very same marks.
  const rng = mulberry32(2026);
  ctx.strokeStyle = pal.grain;
  ctx.lineWidth = 2.8;
  for (let i = 0; i < 150; i += 1) {
    const x = rng() * PLATE.w;
    const y = rng() * TABLE;
    const len = 10 + rng() * 34;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len * 0.5, y + (rng() - 0.5) * 6, x + len, y + (rng() - 0.5) * 4);
    ctx.stroke();
  }
  // The dado: a darker band of panelling along the foot of the wall, with a moulding at its top. It
  // gives the plate the horizontal the eye reads a room by, and it never changes between prints.
  const dadoTop = SHELF_B - 22;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
  ctx.fillRect(0, dadoTop, PLATE.w, TABLE - dadoTop);
  ctx.fillStyle = 'rgba(255, 244, 214, 0.10)';
  ctx.fillRect(0, dadoTop, PLATE.w, 3);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 6; i += 1) {
    const x = (PLATE.w / 6) * i + 20;
    ctx.strokeRect(x, dadoTop + 12, PLATE.w / 6 - 40, TABLE - dadoTop - 24);
  }
  // The light the window throws across the wall: one soft diagonal, the same on both prints.
  const beam = ctx.createLinearGradient(20, 30, 340, 400);
  beam.addColorStop(0, pal.haze);
  beam.addColorStop(1, 'rgba(255, 252, 232, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(20, 24);
  ctx.lineTo(196, 24);
  ctx.lineTo(410, TABLE);
  ctx.lineTo(120, TABLE);
  ctx.closePath();
  ctx.fill();
  // The beam over the wall, dark against the wall's light band.
  ctx.fillStyle = pal.ink;
  ctx.fillRect(0, 0, PLATE.w, 13);
  ctx.fillStyle = pal.cast.wood;
  ctx.fillRect(0, 4, PLATE.w, 6);
}

/** A plank and the shadow it throws: the one shape both shelves and the table are built from. */
function plank(ctx, pal, y, thick, overhang) {
  const g = ctx.createLinearGradient(0, y, 0, y + thick);
  g.addColorStop(0, pal.plankEdge);
  g.addColorStop(0.22, pal.plank);
  g.addColorStop(1, pal.plank);
  ctx.fillStyle = g;
  ctx.fillRect(-overhang, y, PLATE.w + overhang * 2, thick);
  // The plank's grain: three long wavy strokes, the same on both prints.
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.lineWidth = 1.4;
  for (const [ox, amp] of [[0, 3], [40, -4], [96, 2]]) {
    ctx.beginPath();
    ctx.moveTo(-overhang, y + thick * 0.55);
    for (let x = 0; x <= PLATE.w; x += 24) {
      ctx.lineTo(x + ox * 0.1, y + thick * 0.55 + Math.sin((x + ox) / 40) * amp);
    }
    ctx.stroke();
  }
  // A near-black line along the top and the bottom lip, so the board reads at any size.
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 2.2;
  line(ctx, -overhang, y + 0.8, PLATE.w + overhang, y + 0.8);
  line(ctx, -overhang, y + thick - 0.6, PLATE.w + overhang, y + thick - 0.6);
  const sh = ctx.createLinearGradient(0, y + thick, 0, y + thick + 30);
  sh.addColorStop(0, 'rgba(0, 0, 0, 0.5)');
  sh.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = sh;
  ctx.fillRect(-overhang, y + thick, PLATE.w + overhang * 2, 30);
}

/** The shelves, the table and its drawer: the boards every standing object rests on. */
function boards(ctx, pal) {
  for (const [y, bracketX] of [[SHELF_A, [34, 442]], [SHELF_B, [34, 442]]]) {
    plank(ctx, pal, y, 15, 4);
    for (const bx of bracketX) {
      ctx.fillStyle = pal.cast.wood;
      ctx.beginPath();
      ctx.moveTo(bx - 15, y + 15);
      ctx.lineTo(bx + 15, y + 15);
      ctx.lineTo(bx + 5, y + 40);
      ctx.lineTo(bx - 5, y + 40);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }
  plank(ctx, pal, TABLE, 18, 0);
  // The table's apron, with a drawer and its two brass pulls.
  const g = ctx.createLinearGradient(0, TABLE + 18, 0, PLATE.h);
  g.addColorStop(0, pal.floor);
  g.addColorStop(1, pal.floorSeam);
  ctx.fillStyle = g;
  ctx.fillRect(0, TABLE + 18, PLATE.w, PLATE.h - TABLE - 18);
  rr(ctx, 150, TABLE + 26, 176, 44, 4);
  ctx.fillStyle = pal.cast.wood;
  ctx.fill();
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  for (const px of [214, 262]) {
    disc(ctx, px, TABLE + 48, 6, pal.cast.brass);
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(px, TABLE + 48, 6, 0, Math.PI * 2);
    ctx.stroke();
  }
}

/** A cobweb in the top right corner and two pressed leaves: the detail that rewards a second look. */
function dressing(ctx, pal, printIndex) {
  ctx.strokeStyle = 'rgba(255, 246, 220, 0.30)';
  ctx.lineWidth = 0.9;
  const cx = PLATE.w;
  const cy = 13;
  for (const a of [0.35, 0.62, 0.9, 1.2]) line(ctx, cx, cy, cx - Math.cos(a) * 66, cy + Math.sin(a) * 66);
  for (const r of [22, 40, 58]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI * 0.52, Math.PI * 0.99);
    ctx.stroke();
  }
  for (const [lx, rot] of [[62, -0.3], [396, 0.22]]) {
    ctx.save();
    ctx.translate(lx, TABLE + 34);
    ctx.rotate(rot);
    ctx.strokeStyle = '#25301a';
    ctx.lineWidth = 1.5;
    line(ctx, 0, 0, 0, 30);
    for (let i = 1; i <= 3; i += 1) {
      ctx.beginPath();
      ctx.ellipse(-5, i * 7, 6, 3, -0.5, 0, Math.PI * 2);
      ctx.ellipse(5, i * 7 + 3, 6, 3, 0.5, 0, Math.PI * 2);
      ctx.fillStyle = '#5d7040';
      ctx.fill();
      ctx.strokeStyle = '#25301a';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();
  }
  // The print's own caption plate, pressed into the margin like a photographer's stamp.
  caps(ctx, `PRINT ${PRINTS[printIndex].short}`, PLATE.w - 14, PLATE.h - 10, 9, pal.plank, 'right');
}

/**
 * Draw the whole plate for one print. `slips` maps a slot index to the slip in effect there (an
 * object of variant flags); every slot without one is painted exactly as its twin is.
 */
export function drawPlate(ctx, printIndex, slips) {
  const pal = PRINTS[printIndex];
  wall(ctx, pal);
  for (let i = 0; i < SLOTS.length; i += 1) {
    const slot = SLOTS[i];
    if (slot.base !== 'wall') continue;
    const centre = slotCentre(slot);
    paintProp(ctx, slot.kind, pal, centre.x, centre.y, slot.k, slips.get(i) || {});
  }
  boards(ctx, pal);
  for (let i = 0; i < SLOTS.length; i += 1) {
    const slot = SLOTS[i];
    if (slot.base === 'wall') continue;
    const centre = slotCentre(slot);
    paintProp(ctx, slot.kind, pal, centre.x, centre.y, slot.k, slips.get(i) || {});
  }
  dressing(ctx, pal, printIndex);
  // The print's name in the margin, under the paper edge.
  type(ctx, `${PRINTS[printIndex].name}`, 14, PLATE.h - 10, 11, pal.plank, { weight: 400, font: 'Georgia, serif' });
}

/** The paper edge around a print: a mat of `margin` round the plate, an ink rule and a drop shadow. */
export function drawPapier(ctx, x, y, w, h, margin) {
  const m = margin === undefined ? 9 : margin;
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 7;
  ctx.fillStyle = '#f7f1e2';
  ctx.fillRect(x - m, y - m, w + m * 2, h + m * 2);
  ctx.restore();
  ctx.strokeStyle = 'rgba(10, 6, 4, 0.85)';
  ctx.lineWidth = 2.6;
  ctx.strokeRect(x - m, y - m, w + m * 2, h + m * 2);
  ctx.strokeStyle = 'rgba(10, 6, 4, 0.3)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x - 4, y - 4, w + 8, h + 8);
}
