// The attic, drawn once and printed three times. A plate is 476 by 470 of pure code: no assets, no
// photos, one palette per print. A pair of sheets is drawn from the same slot table, the left with an
// empty slip map and the right with the hunt's, so every stroke outside a slipped object is identical
// between them and a difference a player finds is always one the print run really made.
import { PRINTS, caps, disc, line, rr, type } from './palette.js';
import { PROPS, paintProp } from './props.js';
import { mulberry32 } from './rng.js';

/** The plate's own pixels; the board scales it whole, so nothing here depends on the screen. */
export const PLATE = { w: 476, h: 470 };

// The three surfaces, in plate coordinates: shelf A, shelf B, and the bench the attic is built around.
const SHELF_A = 196;
const SHELF_B = 308;
const TABLE = 418;

// How far below its centre a painter sets its foot: its own downward reach at scale 1, which props.js
// measures from the ink it actually draws. The plate asks the painter rather than carrying a copied
// table, so a re-anchored painter can never float above its plank or sink through it, and the flat
// things (chart, dividers) plant on their bottom edge like everything else.
function footOf(kind) {
  return PROPS[kind].reach.dn;
}

/**
 * Where everything sits on the plate. `base` is the surface a standing slot stands on ('a', 'b', the
 * table 't'); 'wall' slots hang at their own y and keep it. The order is the drawing order for the
 * standing slots, and slip boxes are laid out from the same table, so the two never disagree.
 */
export const SLOTS = [
  { kind: 'window', x: 78, y: 82, k: 0.95, base: 'wall' },
  { kind: 'lamp', x: 172, y: 74, k: 0.96, base: 'wall' },
  { kind: 'clock', x: 236, y: 62, k: 0.92, base: 'wall' },
  { kind: 'moth', x: 284, y: 76, k: 0.9, base: 'wall' },
  { kind: 'gear', x: 334, y: 52, k: 0.9, base: 'wall' },
  { kind: 'bell', x: 380, y: 66, k: 1.06, base: 'wall' },
  { kind: 'scroll', x: 432, y: 132, k: 0.92, base: 'wall' },
  { kind: 'jar', x: 30, y: 0, k: 1.0, base: 'a' },
  { kind: 'books', x: 86, y: 0, k: 1.0, base: 'a' },
  { kind: 'bottle', x: 140, y: 0, k: 1.0, base: 'a' },
  { kind: 'mug', x: 184, y: 0, k: 1.05, base: 'a' },
  { kind: 'globe', x: 240, y: 0, k: 0.94, base: 'a' },
  { kind: 'candle', x: 300, y: 0, k: 1.0, base: 'a' },
  { kind: 'fern', x: 354, y: 0, k: 0.98, base: 'a' },
  { kind: 'chest', x: 432, y: 0, k: 0.98, base: 'a' },
  { kind: 'books', x: 44, y: 0, k: 1.05, base: 'b' },
  { kind: 'jar', x: 96, y: 0, k: 1.0, base: 'b' },
  { kind: 'candle', x: 146, y: 0, k: 1.0, base: 'b' },
  { kind: 'bottle', x: 192, y: 0, k: 1.0, base: 'b' },
  { kind: 'mug', x: 232, y: 0, k: 1.1, base: 'b' },
  { kind: 'cat', x: 300, y: 0, k: 1.0, base: 'b' },
  { kind: 'fern', x: 392, y: 0, k: 1.0, base: 'b' },
  { kind: 'chart', x: 82, y: 0, k: 1.02, base: 't' },
  { kind: 'dividers', x: 158, y: 0, k: 1.08, base: 't' },
  { kind: 'jar', x: 216, y: 0, k: 1.1, base: 't' },
  { kind: 'books', x: 274, y: 0, k: 1.02, base: 't' },
  { kind: 'candle', x: 330, y: 0, k: 1.1, base: 't' },
  { kind: 'bottle', x: 378, y: 0, k: 1.06, base: 't' },
  { kind: 'chest', x: 430, y: 0, k: 0.94, base: 't' },
];

/** The height of the surface a slot's base names. */
function surfaceOf(base) {
  if (base === 'a') return SHELF_A;
  if (base === 'b') return SHELF_B;
  return TABLE;
}

/** The centre `paintProp` wants for a slot: on its plank, or at the wall point it was hung on. */
export function slotCentre(slot) {
  if (slot.base === 'wall') return { x: slot.x, y: slot.y };
  return { x: slot.x, y: surfaceOf(slot.base) - footOf(slot.kind) * slot.k };
}

/**
 * The box a slip's click counts in and the ring it earns: the painter's ink at this scale, padded so
 * a mark sits just outside the object, and `oy` the shift from the object's centre to the box's.
 */
export function slotReach(slot) {
  const reach = PROPS[slot.kind].reach;
  return {
    hw: Math.round(reach.hw * slot.k + 8),
    hh: Math.round(((reach.up + reach.dn) / 2) * slot.k + 8),
    oy: Math.round(((reach.dn - reach.up) / 2) * slot.k),
  };
}

/** The wall: painted boards, a dado of darker panels, the window's light, and the beam overhead. */
function paintWall(ctx, pal) {
  const g = ctx.createLinearGradient(0, 0, 0, PLATE.h);
  g.addColorStop(0, pal.wallShade);
  g.addColorStop(0.22, pal.wall);
  g.addColorStop(0.72, pal.wall);
  g.addColorStop(1, pal.wallShade);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PLATE.w, PLATE.h);

  // Five board seams, one at each fifth of the width: a shadow line with the lit edge of the next
  // board beside it. The last falls on the plate's edge, where a board would end anyway.
  const seam = PLATE.w / 5;
  for (let i = 1; i <= 5; i += 1) {
    const x = seam * i;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.lineWidth = 2.2;
    line(ctx, x, 0, x, PLATE.h);
    ctx.strokeStyle = pal.haze;
    line(ctx, x + 2.2, 0, x + 2.2, PLATE.h);
  }

  // Grain, from a sealed seed: the same 150 strokes on every plate, so a pair never differs by weather.
  const rng = mulberry32(2026);
  ctx.strokeStyle = pal.grain;
  ctx.lineWidth = 1.3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 150; i += 1) {
    const x = rng() * PLATE.w;
    const y = rng() * TABLE;
    const len = 6 + rng() * 16;
    const drift = (rng() - 0.5) * 3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len * 0.5, y + drift, x + len, y + drift * 0.4);
    ctx.stroke();
  }
  ctx.lineCap = 'butt';

  // The dado: a darker skirt of boards behind the bench, with six recessed panels on it.
  const dadoTop = SHELF_B - 22;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
  ctx.fillRect(0, dadoTop, PLATE.w, TABLE - dadoTop);
  ctx.strokeStyle = 'rgba(255, 244, 214, 0.22)';
  ctx.lineWidth = 1.8;
  line(ctx, 0, dadoTop + 0.9, PLATE.w, dadoTop + 0.9);
  const gap = 12;
  const panelW = (PLATE.w - gap * 7) / 6;
  for (let i = 0; i < 6; i += 1) {
    const px = gap + i * (panelW + gap);
    rr(ctx, px, dadoTop + 10, panelW, TABLE - dadoTop - 20, 4);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }

  // The window's light: a soft wedge falling across the wall, warmest where it leaves the glass.
  const lg = ctx.createLinearGradient(78, 82, 320, 420);
  lg.addColorStop(0, pal.haze);
  lg.addColorStop(0.55, pal.haze);
  lg.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.moveTo(28, 26);
  ctx.lineTo(132, 26);
  ctx.lineTo(324, TABLE);
  ctx.lineTo(192, TABLE);
  ctx.closePath();
  ctx.fill();

  // The beam across the top of the attic, inked black with a band of wood set into it.
  ctx.fillStyle = pal.ink;
  ctx.fillRect(0, 0, PLATE.w, 13);
  ctx.fillStyle = pal.cast.wood;
  ctx.fillRect(4, 4, PLATE.w - 8, 6);
}

/**
 * One board: a lit top edge, the plank's own grain, a hard ink line on both lips, and the soft
 * shadow it throws on the wall below. Shelves overhang their ends; the table runs to the plate edge.
 */
function plank(ctx, pal, y, thick, overhang) {
  const x = -overhang;
  const w = PLATE.w + overhang * 2;
  const g = ctx.createLinearGradient(0, y, 0, y + thick);
  g.addColorStop(0, pal.plankEdge);
  g.addColorStop(0.22, pal.plank);
  g.addColorStop(1, pal.plank);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, thick);

  // Three long wavy grain strokes, so the board reads as wood and not as a bar of cream.
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i += 1) {
    const gy = y + thick * (0.26 + i * 0.25);
    ctx.beginPath();
    ctx.moveTo(x, gy);
    ctx.bezierCurveTo(x + w * 0.3, gy - 1.6, x + w * 0.66, gy + 1.8, x + w, gy - 0.6);
    ctx.stroke();
  }

  // The lips: dark ink along the lit top and along the shadowed bottom.
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 2.2;
  line(ctx, x, y + 1.1, x + w, y + 1.1);
  line(ctx, x, y + thick - 1.1, x + w, y + thick - 1.1);

  const s = ctx.createLinearGradient(0, y + thick, 0, y + thick + 30);
  s.addColorStop(0, 'rgba(0, 0, 0, 0.42)');
  s.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = s;
  ctx.fillRect(x, y + thick, w, 30);
}

/** One shelf bracket: a wedge of cast wood, mirrored so the pair frames the board. */
function bracket(ctx, pal, x, y, dir) {
  ctx.beginPath();
  ctx.moveTo(x - 13 * dir, y);
  ctx.lineTo(x + 13 * dir, y);
  ctx.lineTo(x - 13 * dir, y + 26);
  ctx.closePath();
  ctx.fillStyle = pal.cast.wood;
  ctx.fill();
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

/** The apron under the bench: its boards, one drawer, and the two brass pulls. */
function apron(ctx, pal) {
  const top = TABLE + 18;
  const g = ctx.createLinearGradient(0, top, 0, PLATE.h);
  g.addColorStop(0, pal.floor);
  g.addColorStop(1, pal.floorSeam);
  ctx.fillStyle = g;
  ctx.fillRect(0, top, PLATE.w, PLATE.h - top);

  const dw = 132;
  const dx = (PLATE.w - dw) / 2;
  const dy = top + 5;
  const dh = 22;
  rr(ctx, dx, dy, dw, dh, 4);
  ctx.fillStyle = pal.cast.wood;
  ctx.fill();
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  disc(ctx, dx + dw * 0.3, dy + dh / 2, 3.4, pal.cast.brass);
  disc(ctx, dx + dw * 0.7, dy + dh / 2, 3.4, pal.cast.brass);
}

/** The two shelves and the bench, with their brackets, then the apron beneath. */
function paintBoards(ctx, pal) {
  for (const y of [SHELF_A, SHELF_B]) {
    plank(ctx, pal, y, 15, 4);
    bracket(ctx, pal, 34, y + 15, 1);
    bracket(ctx, pal, 442, y + 15, -1);
  }
  // The apron first, then the bench: the table's shadow has to fall on the apron, not under it.
  apron(ctx, pal);
  plank(ctx, pal, TABLE, 18, 0);
}

/** A cobweb in the top right corner: the attic is old and nobody dusts behind the beam. */
function cobweb(ctx) {
  const cx = PLATE.w;
  const cy = 13;
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 246, 220, 0.30)';
  ctx.lineWidth = 1.2;
  const rays = 7;
  for (let i = 0; i <= rays; i += 1) {
    const a = Math.PI / 2 + (i / rays) * (Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * 66, cy + Math.sin(a) * 66);
    ctx.stroke();
  }
  for (let r = 16; r <= 64; r += 16) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI / 2, Math.PI);
    ctx.stroke();
  }
  ctx.restore();
}

/** Two pressed leaves, kept on the apron where the ledgers are kept. */
function leaves(ctx) {
  for (const [lx, ly, turn] of [[322, 446, -0.5], [354, 455, 0.35]]) {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(turn);
    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.quadraticCurveTo(0, -7, 12, 0);
    ctx.quadraticCurveTo(0, 7, -12, 0);
    ctx.closePath();
    ctx.fillStyle = '#5d7040';
    ctx.fill();
    ctx.strokeStyle = '#25301a';
    ctx.lineWidth = 1.3;
    ctx.stroke();
    line(ctx, -10, 0, 10, 0);
    ctx.restore();
  }
}

/** The dressing: the web, the pressed leaves, and nothing else the print run did not put there. */
function paintDressing(ctx) {
  cobweb(ctx);
  leaves(ctx);
}

/** The plate's own margin: which print this is, and the name the palette carries. */
function paintCaptions(ctx, pal) {
  caps(ctx, `PRINT ${pal.short}`, PLATE.w - 14, PLATE.h - 9, 11, pal.plank, 'right');
  type(ctx, pal.name, 14, PLATE.h - 10, 13, pal.plank, { weight: 400, font: 'Georgia, serif' });
}

/**
 * The whole plate for one print. `slips` maps slot index to the variant flags that slot is painted
 * under; the left sheet of a pair passes an empty map. Wall things first, then the boards, then the
 * things that stand on them, so a shelf always sits in front of the wall behind it.
 */
export function drawPlate(ctx, printIndex, slips) {
  const pal = PRINTS[printIndex] || PRINTS[0];
  const marks = slips || new Map();
  ctx.save();
  paintWall(ctx, pal);
  SLOTS.forEach((slot, i) => {
    if (slot.base !== 'wall') return;
    const c = slotCentre(slot);
    paintProp(ctx, slot.kind, pal, c.x, c.y, slot.k, marks.get(i));
  });
  paintBoards(ctx, pal);
  SLOTS.forEach((slot, i) => {
    if (slot.base === 'wall') return;
    const c = slotCentre(slot);
    paintProp(ctx, slot.kind, pal, c.x, c.y, slot.k, marks.get(i));
  });
  paintDressing(ctx);
  paintCaptions(ctx, pal);
  ctx.restore();
}

/**
 * The paper a plate is mounted on: a warm mat with a shadow of its own, a dark rule on the edge, and
 * a hairline just inside the plate so the printed area has a margin like a real print would.
 */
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
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);
}
