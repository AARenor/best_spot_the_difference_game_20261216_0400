// The three benches of the glasshouse: what stands on each, painted as two photographs of one
// scene. A scene is a plain list of boxes and paints, so the two plates are one scene drawn twice
// with a list of slips applied to the second. Each thing is stood on its bench, shelf or floor by
// the foot its own painter reports, so nothing floats and nothing sinks.

import { NOON, shade, mix } from './palette.js';
import { drawProp, paintsFor, yOnSurface } from './props.js';
import { between, pick } from './rng.js';

export const SCENE_W = 480;
export const SCENE_H = 360;

const BENCH_Y = 262;
const SHELF_Y = 138;
const FLOOR_Y = 340;

/** The glass, the brick and the tiles behind everything. */
function paintRoom(ctx, set) {
  const sky = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  sky.addColorStop(0, NOON.sky);
  sky.addColorStop(0.62, mix(NOON.sky, NOON.wall, 0.5));
  sky.addColorStop(1, NOON.wall);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);

  // The roof: panes on a slant, with the mullions that hold them.
  ctx.fillStyle = NOON.glass;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(SCENE_W, 0);
  ctx.lineTo(SCENE_W, 78);
  ctx.lineTo(0, 112);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = NOON.mullion;
  ctx.lineWidth = 2;
  for (let i = 0; i <= 7; i += 1) {
    const x = (i * SCENE_W) / 7;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + (x - SCENE_W / 2) * 0.06, 78 + (1 - Math.abs(i / 7 - 0.5) * 2) * 34);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 52);
  ctx.lineTo(SCENE_W, 28);
  ctx.stroke();

  // The back wall under the glazing, with a course of brick at each side.
  ctx.fillStyle = NOON.wall;
  ctx.fillRect(0, 84, SCENE_W, SCENE_H - 84);
  ctx.fillStyle = NOON.wallDark;
  ctx.fillRect(0, 84, 56, SCENE_H - 84);
  ctx.fillRect(SCENE_W - 56, 84, 56, SCENE_H - 84);
  ctx.fillStyle = 'rgba(120, 106, 80, 0.20)';
  for (let y = 92; y < SCENE_H; y += 24) {
    ctx.fillRect(0, y, 56, 2);
    ctx.fillRect(SCENE_W - 56, y, 56, 2);
  }

  // The bench top the pots stand on.
  ctx.fillStyle = NOON.benchShade;
  ctx.fillRect(0, BENCH_Y + 8, SCENE_W, 14);
  ctx.fillStyle = NOON.benchWood;
  ctx.fillRect(0, BENCH_Y - 10, SCENE_W, 20);
  ctx.fillStyle = NOON.benchTop;
  ctx.fillRect(0, BENCH_Y - 10, SCENE_W, 6);
  ctx.fillStyle = 'rgba(90, 66, 34, 0.28)';
  for (let x = 22; x < SCENE_W; x += 64) ctx.fillRect(x, BENCH_Y - 8, 3, 17);

  // The slate shelf over the bench, and its two brackets.
  ctx.fillStyle = NOON.benchShade;
  ctx.fillRect(64, SHELF_Y + 5, SCENE_W - 128, 8);
  ctx.fillStyle = NOON.benchWood;
  ctx.fillRect(64, SHELF_Y - 6, SCENE_W - 128, 11);
  ctx.strokeStyle = NOON.brassDark;
  ctx.lineWidth = 2.6;
  for (const x of [126, SCENE_W - 126]) {
    ctx.beginPath();
    ctx.moveTo(x, SHELF_Y + 12);
    ctx.lineTo(x, SHELF_Y + 46);
    ctx.stroke();
  }

  // The tiled floor, in warm checks.
  ctx.fillStyle = NOON.tile;
  ctx.fillRect(0, BENCH_Y + 22, SCENE_W, SCENE_H - BENCH_Y - 22);
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 12; col += 1) {
      if ((row + col) % 2 === 0) continue;
      ctx.fillStyle = NOON.tileAlt;
      ctx.fillRect(col * 40, BENCH_Y + 22 + row * 21, 40, 21);
    }
  }
  ctx.strokeStyle = NOON.tileLine;
  ctx.lineWidth = 1;
  for (let row = 0; row < 5; row += 1) {
    ctx.beginPath();
    ctx.moveTo(0, BENCH_Y + 22 + row * 21);
    ctx.lineTo(SCENE_W, BENCH_Y + 22 + row * 21);
    ctx.stroke();
  }

  // Hanging baskets on the roof beams, at the same places whatever the seed.
  for (const [x, drop] of [[100, 96], [352, 108]]) {
    ctx.strokeStyle = NOON.benchShade;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, drop - 20);
    ctx.stroke();
    ctx.fillStyle = set.basketHue;
    ctx.beginPath();
    ctx.ellipse(x, drop, 26, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = NOON.leafC;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.ellipse(x + i * 10, drop - 7 - Math.abs(i) * 3, 9, 7, i * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // A pale wash where the roof light falls, so the bench reads as lit from the left.
  const light = ctx.createLinearGradient(0, 80, SCENE_W, SCENE_H);
  light.addColorStop(0, 'rgba(255, 252, 232, 0.34)');
  light.addColorStop(0.55, 'rgba(255, 252, 232, 0.06)');
  light.addColorStop(1, 'rgba(70, 60, 40, 0.10)');
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
}

/** The row of slots for a bench, floor or shelf, spread across the width. */
function row(count, width, height, from, to) {
  const slots = [];
  const span = to - from;
  for (let i = 0; i < count; i += 1) {
    slots.push({
      x: from + (span * (i + 0.5)) / count + (i % 2 === 0 ? -3 : 3),
      w: width * (i % 3 === 1 ? 0.94 : 1),
      h: height * (i % 3 === 1 ? 0.94 : 1),
    });
  }
  return slots;
}

/** Builds one bench: its room, its props, and the boxes a slip may use. */
export function buildScene(set, rng) {
  const props = [];
  const benchSlots = row(set.benchCount, 64, 84, 42, SCENE_W - 42);
  for (const slot of benchSlots) {
    const kind = pick(rng, set.bench);
    props.push({
      kind,
      x: slot.x + between(rng, -4, 4),
      y: yOnSurface(kind, BENCH_Y - 10, slot.h) + between(rng, -2, 1),
      w: slot.w * between(rng, 0.94, 1.08),
      h: slot.h,
      hue: set.hue + between(rng, -14, 14),
      count: 2 + Math.floor(rng() * 3),
      flip: rng() < 0.5,
      angle: 0,
      scale: 1,
      place: 'bench',
    });
  }

  const floorSlots = row(set.floorCount, 84, 96, 30, SCENE_W - 30);
  for (const slot of floorSlots) {
    const kind = pick(rng, set.floor);
    props.push({
      kind,
      x: slot.x + between(rng, -6, 6),
      y: yOnSurface(kind, FLOOR_Y, slot.h) + between(rng, -3, 2),
      w: slot.w * between(rng, 0.92, 1.08),
      h: slot.h,
      hue: set.hue + between(rng, -20, 20),
      count: 3,
      flip: rng() < 0.5,
      angle: 0,
      scale: 1,
      place: 'floor',
      under: true,
    });
  }

  const shelfSlots = row(Math.max(2, set.shelfCount), 46, 50, 88, SCENE_W - 88);
  for (const slot of shelfSlots) {
    const kind = pick(rng, set.shelf);
    props.push({
      kind,
      x: slot.x,
      y: yOnSurface(kind, SHELF_Y - 6, slot.h) - 2,
      w: slot.w,
      h: slot.h,
      hue: set.hue + between(rng, -30, 30),
      count: 2,
      flip: rng() < 0.5,
      angle: 0,
      scale: 1,
      place: 'shelf',
    });
  }

  for (const prop of props) {
    const paints = paintsFor(prop.kind, prop.hue);
    Object.assign(prop, paints);
  }
  const basketHue = mix(NOON.straw, `hsl(${set.hue} 46% 54%)`, 0.5);
  return { set: { ...set, basketHue }, props, scene: { benchY: BENCH_Y, shelfY: SHELF_Y, floorY: FLOOR_Y } };
}

/** Paints one photograph of the scene, with the slips of a plate applied. */
export function paintScene(ctx, built, plate) {
  const set = built.set;
  paintRoom(ctx, set);
  const ordered = built.props.slice().sort((a, b) => (a.under ? 0 : 1) - (b.under ? 0 : 1));
  for (const prop of ordered) {
    const slip = plate.byProp.get(prop);
    if (slip && slip.type === 'gone') continue;
    const shown = slip ? slip.shown : prop;
    drawProp(ctx, shown);
  }
  for (const slip of plate.extra) drawProp(ctx, slip.shown);
  // A vignette at the very edge, so the two plates read as photographs in a frame.
  const vignette = ctx.createRadialGradient(SCENE_W / 2, SCENE_H / 2, SCENE_H * 0.46, SCENE_W / 2, SCENE_H / 2, SCENE_H * 0.95);
  vignette.addColorStop(0, 'rgba(40, 34, 22, 0)');
  vignette.addColorStop(1, 'rgba(40, 34, 22, 0.22)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
}

export { shade };
