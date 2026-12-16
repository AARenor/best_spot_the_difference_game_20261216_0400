// scene.js -- the harbour cafe on one plate, drawn from code. The left sheet is painted with an
// empty slip map and the right with the hunt's, so every stroke outside a slipped object is the
// same on both, and a difference a player finds is always one the print run really made.
import { PAL, box, caps, disc, grain, line, poly, rr, vignette } from './paint.js';
import { PROPS, reachOf, toneFor } from './props.js';
import { mulberry32 } from './rng.js';

/** The plate's own pixels; the board scales it whole, so nothing here depends on the screen. */
export const PLATE = { w: 560, h: 470 };

const COUNTER = 358;
const SHELF = 248;

/** Where everything hangs or stands. `base` is the surface a standing slot stands on; a wall slot
 *  carries the line its painter's foot sits on, so a hanging thing hangs from where it is set.
 *  The x's are laid out so no two click boxes touch: a click always answers one object only. */
export const SLOTS = [
  { kind: 'window', x: 86, y: 188, k: 0.86, base: 'wall' },
  { kind: 'lamp', x: 200, y: 176, k: 1.35, base: 'wall' },
  { kind: 'clock', x: 288, y: 176, k: 1.7, base: 'wall' },
  { kind: 'frame', x: 390, y: 176, k: 1.45, base: 'wall' },
  { kind: 'frame', x: 488, y: 176, k: 1.45, base: 'wall' },
  { kind: 'jar', x: 28, y: 0, k: 0.95, base: 'shelf' },
  { kind: 'books', x: 87, y: 0, k: 0.95, base: 'shelf' },
  { kind: 'plant', x: 161, y: 0, k: 0.92, base: 'shelf' },
  { kind: 'teapot', x: 236, y: 0, k: 0.92, base: 'shelf' },
  { kind: 'vase', x: 298, y: 0, k: 0.9, base: 'shelf' },
  { kind: 'jar', x: 342, y: 0, k: 0.85, base: 'shelf' },
  { kind: 'books', x: 398, y: 0, k: 0.88, base: 'shelf' },
  { kind: 'bowl', x: 465, y: 0, k: 0.95, base: 'shelf' },
  { kind: 'jug', x: 525, y: 0, k: 0.95, base: 'shelf' },
  { kind: 'machine', x: 58, y: 0, k: 0.86, base: 'counter' },
  { kind: 'cake', x: 137, y: 0, k: 0.85, base: 'counter' },
  { kind: 'cup', x: 195, y: 0, k: 0.95, base: 'counter' },
  { kind: 'cat', x: 263, y: 0, k: 0.9, base: 'counter' },
  { kind: 'fruit', x: 335, y: 0, k: 0.92, base: 'counter' },
  { kind: 'menu', x: 400, y: 0, k: 0.9, base: 'counter' },
  { kind: 'bowl', x: 464, y: 0, k: 0.95, base: 'counter' },
  { kind: 'cup', x: 524, y: 0, k: 0.88, base: 'counter' },
];

/** The three sittings of one day, each its own light on the same room. */
export const SITTINGS = [
  {
    name: 'FIRST LIGHT',
    wall: '#f8e9cc',
    wallShade: '#eed8b2',
    wainscot: '#2a5b59',
    wainscotDark: '#1d4442',
    counter: '#9a6338',
    counterTop: '#bd8352',
    sky: '#d6ecef',
    sea: '#6aa6b4',
    light: 'rgba(255,214,150,0.18)',
    haze: 'rgba(255,240,208,0.14)',
    ink: '#20302f',
  },
  {
    name: 'NOON RUSH',
    wall: '#f7e4bd',
    wallShade: '#eccf9f',
    wainscot: '#2f6360',
    wainscotDark: '#214845',
    counter: '#a2683a',
    counterTop: '#c2884f',
    sky: '#bfe3ef',
    sea: '#4f90a1',
    light: 'rgba(255,232,170,0.22)',
    haze: 'rgba(255,244,214,0.12)',
    ink: '#1f2b2d',
  },
  {
    name: 'LAST ORDERS',
    wall: '#e8cfae',
    wallShade: '#d3b590',
    wainscot: '#254c4b',
    wainscotDark: '#183836',
    counter: '#8a5731',
    counterTop: '#a9713f',
    sky: '#8f9db4',
    sea: '#425d78',
    light: 'rgba(255,186,120,0.12)',
    haze: 'rgba(255,220,180,0.06)',
    ink: '#1b2526',
  },
];

/** The height of the surface a slot's base names. */
function surfaceOf(base) {
  if (base === 'shelf') return SHELF;
  if (base === 'counter') return COUNTER;
  return 0;
}

/** Where a slot's painter is placed: on its surface, or on the line a hanging thing hangs from. */
export function slotCentre(slot) {
  if (slot.base === 'wall') return { x: slot.x, y: slot.y };
  return { x: slot.x, y: surfaceOf(slot.base) };
}

/** The box a slip's click counts in and the ring it earns: the whole object's ink, its foot on the
 *  surface and its top where the painter's reach says, so a ring always encloses the change. A size
 *  slip is measured at both sizes, since the print differs by exactly what grew or went. */
export function slotReach(slot, size = 1) {
  const plain = reachOf(slot.kind, slot.k);
  const other = reachOf(slot.kind, slot.k * size);
  const top = Math.min(plain.top, other.top);
  const bottom = Math.max(plain.bottom, other.bottom);
  const hw = Math.max(plain.hw, other.hw);
  const pad = 2;
  return { hw: hw + pad, hh: (bottom - top) / 2 + pad, oy: (top + bottom) / 2 };
}

/** The room itself: wall, wainscot, shelf, counter and the sitting's own light. */
function room(ctx, sitting, rng) {
  const g = ctx.createLinearGradient(0, 0, 0, COUNTER);
  g.addColorStop(0, sitting.wall);
  g.addColorStop(0.66, sitting.wall);
  g.addColorStop(1, sitting.wallShade);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PLATE.w, PLATE.h);

  // A faint wallpaper stripe with a dot between the lines, so the wall has a pattern to break.
  for (let x = 16; x < PLATE.w; x += 42) {
    ctx.fillStyle = 'rgba(122,88,44,0.07)';
    ctx.fillRect(x, 0, 9, SHELF - 22);
  }
  for (let x = 30; x < PLATE.w; x += 42) {
    for (let y = 26; y < SHELF - 24; y += 52) {
      disc(ctx, x, y, 2.2, 'rgba(122,88,44,0.10)');
    }
  }

  // Wainscot: painted panelling with a rail, from under the shelf down to the counter.
  ctx.fillStyle = sitting.wainscot;
  ctx.fillRect(0, SHELF + 6, PLATE.w, COUNTER - SHELF - 6);
  for (let x = 14; x < PLATE.w; x += 64) {
    box(ctx, x, SHELF + 16, 50, COUNTER - SHELF - 32, 2, sitting.wainscotDark);
    box(ctx, x + 3, SHELF + 19, 44, COUNTER - SHELF - 38, 2, sitting.wainscot);
  }
  box(ctx, 0, SHELF + 6, PLATE.w, 4, 0, 'rgba(255,255,255,0.16)');

  // The shelf board.
  box(ctx, 0, SHELF - 2, PLATE.w, 9, 0, '#b8874f');
  box(ctx, 0, SHELF - 2, PLATE.w, 2, 0, 'rgba(255,232,196,0.45)');
  box(ctx, 0, SHELF + 7, PLATE.w, 4, 0, 'rgba(58,32,10,0.30)');
  // Two small brackets under it.
  for (const bx of [58, 262, 452]) {
    poly(ctx, [bx, SHELF + 10, bx + 8, SHELF + 10, bx + 8, SHELF + 26], 'rgba(58,32,10,0.22)');
  }

  // The counter: a front face, a top edge and a shadow under the lip.
  const cg = ctx.createLinearGradient(0, COUNTER, 0, PLATE.h);
  cg.addColorStop(0, sitting.counterTop);
  cg.addColorStop(0.14, sitting.counter);
  cg.addColorStop(1, '#6d421f');
  ctx.fillStyle = cg;
  ctx.fillRect(0, COUNTER, PLATE.w, PLATE.h - COUNTER);
  box(ctx, 0, COUNTER - 7, PLATE.w, 9, 0, sitting.counterTop);
  box(ctx, 0, COUNTER - 7, PLATE.w, 2, 0, 'rgba(255,236,204,0.55)');
  box(ctx, 0, COUNTER + 2, PLATE.w, 5, 0, 'rgba(40,20,6,0.22)');
  for (let x = 30; x < PLATE.w; x += 104) {
    line(ctx, x, COUNTER + 14, x, PLATE.h - 6, 'rgba(46,24,8,0.16)', 2);
  }

  // The light that makes the sitting: a warm wash from the window and a soft haze over all.
  const wash = ctx.createRadialGradient(92, 120, 10, 92, 120, 330);
  wash.addColorStop(0, sitting.light);
  wash.addColorStop(1, 'rgba(255,220,160,0)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, PLATE.w, COUNTER);
  ctx.fillStyle = sitting.haze;
  ctx.fillRect(0, 0, PLATE.w, PLATE.h);

  // A chalked house rule on the wainscot, small enough to read as paint.
  ctx.save();
  ctx.globalAlpha = 0.55;
  caps(ctx, 'POTS · CREAM · CAKE', 12, COUNTER - 12, 7.5, sitting.wainscot);
  ctx.restore();

  grain(ctx, PLATE.w, PLATE.h, rng, 2200);
  vignette(ctx, PLATE.w, PLATE.h);
}

/** The light a print was made in: a print names its sitting by index, or carries the set itself. */
export function sittingOf(print) {
  const set = print && print.sitting;
  if (typeof set === 'number') return SITTINGS[set] || SITTINGS[0];
  return set || SITTINGS[0];
}

/** The plate for one print: the room, every slot in drawing order, and the slips laid over it. */
export function drawPlate(ctx, print, slips) {
  const rng = mulberry32((print && print.seed) || 1);
  room(ctx, sittingOf(print), rng);

  SLOTS.forEach((slot, index) => {
    const c = slotCentre(slot);
    const v = slips.get(index) || null;
    // A 'gone' slip is a thing the print run left out: nothing is painted on that spot at all.
    if (v && v.gone) return;
    // A 'size' slip printed the whole thing a size out, about its foot, so it still stands on its
    // shelf and the change is in the object itself.
    const k = slot.k * (v && v.size ? v.size : 1);
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.scale(k, k);
    PROPS[slot.kind].paint(ctx, v || {}, toneFor(slot.kind, v));
    ctx.restore();
  });

  // The window's own light falls across the counter as a soft bright band.
  ctx.save();
  ctx.globalAlpha = 0.10;
  poly(ctx, [40, COUNTER - 4, 150, COUNTER - 4, 196, PLATE.h, 70, PLATE.h], PAL.white);
  ctx.restore();
}

/** The paper a print sits on: a mat with a hairline border and the printer's own grain. */
export function drawMat(ctx, x, y, w, h) {
  ctx.save();
  ctx.shadowColor = 'rgba(28,18,8,0.35)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  box(ctx, x, y, w, h, 4, PAL.paper);
  ctx.restore();
  box(ctx, x + 1, y + 1, w - 2, h - 2, 4, PAL.paper);
  ctx.save();
  ctx.globalAlpha = 0.5;
  rr(ctx, x + 6, y + 6, w - 12, h - 12, 2);
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(120,96,60,0.22)';
  ctx.stroke();
  ctx.restore();
}

/** A panel's caption plate: which side of the pair it is, in the game's own voice. */
export function plateLabel(ctx, x, y, w, text, tone) {
  box(ctx, x, y, w, 22, 3, tone.bg);
  caps(ctx, text, x + 10, y + 15, 10.5, tone.fg);
}

export { COUNTER, SHELF };
