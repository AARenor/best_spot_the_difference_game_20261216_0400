// Scene: the harbour, painted flat into a 572x510 print.
//
// One function per object, read from the sky down: banded sky with stars, the
// moon and its halo, two gulls; the far shore with a warehouse, a house, a clock
// tower and the lighthouse; the water with a sloop, a rowboat and buoys; then the
// quay in front of us with the fish stall, its net and chalkboard, lobster pots,
// crates, the barrel, the quay lamp, the cat and the gull.
//
// paintScene(ctx, plate, changes) paints one print: `changes` is the Set of slip
// keys this print carries, empty for print A and the plate's own keys for print
// B, so the two prints are the same painting with a few things moved.

import { CLOTH, GOLD, INK, SEA, SKY, STONE, WOOD, box, disc, letter, line, poly, shape } from './theme.js';
import { SCENE_H, SCENE_W } from './layout.js';

export const MOON = { x: 470, y: 62, r: 20 };
export const LAMP_HEAD = { x: 556, y: 320, w: 34, h: 26 };
export const CLOCK = { x: 275, y: 104, r: 18 };

const HORIZON = 150;
const QUAY = 332;
const DECK = 370;

const has = (changes, key) => changes.has(key);

function paintSky(ctx, plate) {
  const bands = SKY[plate.palette] ?? SKY.dusk;
  const height = Math.ceil(HORIZON / bands.length);
  bands.forEach((colour, i) => {
    ctx.fillStyle = colour;
    ctx.fillRect(0, i * height, SCENE_W, height + 1);
  });
  ctx.fillStyle = 'rgba(255, 226, 140, 0.5)';
  ctx.fillRect(0, HORIZON - 8, SCENE_W, 5);
}

function paintStars(ctx) {
  const stars = [[60, 26, 3], [128, 44, 2.2], [206, 22, 2.6], [318, 30, 2.2], [392, 16, 2.8], [512, 34, 2.4], [24, 62, 2], [246, 66, 2.2]];
  for (const [x, y, r] of stars) {
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x + r * 0.2, y - r * 0.2, x + r, y);
    ctx.quadraticCurveTo(x + r * 0.2, y + r * 0.2, x, y + r);
    ctx.quadraticCurveTo(x - r * 0.2, y + r * 0.2, x - r, y);
    ctx.quadraticCurveTo(x - r * 0.2, y - r * 0.2, x, y - r);
    ctx.closePath();
    ctx.fillStyle = '#fdf6e3';
    ctx.fill();
  }
}

function paintMoon(ctx, plate, changes) {
  if (plate.palette === 'dusk') return;
  if (!has(changes, 'haloGone')) disc(ctx, MOON.x, MOON.y, MOON.r + 13, 'rgba(255,244,208,0.28)', null, 0);
  disc(ctx, MOON.x, MOON.y, MOON.r, '#fff4d0', INK, 2);
  disc(ctx, MOON.x - 6, MOON.y - 6, 4, '#e8dbb2', null, 0);
  disc(ctx, MOON.x + 7, MOON.y + 5, 3, '#e8dbb2', null, 0);
}

function paintHills(ctx) {
  poly(ctx, [[0, HORIZON], [0, 116], [58, 96], [118, 120], [176, 100], [232, 124], [300, HORIZON]], '#3d2a63', null, 0);
  poly(ctx, [[300, HORIZON], [356, 128], [410, 144], [470, 134], [520, HORIZON]], '#33224f', null, 0);
}

function paintWarehouse(ctx, changes) {
  box(ctx, 10, 92, 120, 58, STONE[0], INK, 2.4);
  poly(ctx, [[6, 92], [70, 62], [134, 92]], STONE[3], INK, 2.4);
  box(ctx, 40, 44, 15, 30, WOOD[3], INK, 2.2);
  if (!has(changes, 'smokeGone')) {
    ctx.beginPath();
    ctx.moveTo(47, 42);
    ctx.bezierCurveTo(34, 30, 62, 24, 48, 10);
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(247,236,214,0.45)';
    ctx.lineCap = 'round';
    ctx.stroke();
  }
  box(ctx, 30, 112, 20, 22, has(changes, 'windowDark') ? '#3a2364' : GOLD, INK, 2);
  box(ctx, 86, 112, 20, 22, GOLD, INK, 2);
  box(ctx, 62, 124, 26, 26, WOOD[0], INK, 2.2);
  line(ctx, 10, 100, 130, 100, STONE[3], 2.6);
}

function paintHouse(ctx, changes) {
  box(ctx, 140, 108, 66, 42, STONE[2], INK, 2.4);
  box(ctx, 136, 96, 74, 14, STONE[3], INK, 2.4);
  box(ctx, 152, 120, 18, 20, has(changes, 'houseWindowDark') ? '#3a2364' : GOLD, INK, 2);
  box(ctx, 176, 120, 18, 20, GOLD, INK, 2);
  box(ctx, 164, 136, 18, 14, WOOD[3], INK, 2);
}

function paintClockTower(ctx, changes) {
  box(ctx, 250, 60, 50, 90, WOOD[1], INK, 2.4);
  poly(ctx, [[244, 60], [275, 34], [306, 60]], '#5e2a6e', INK, 2.4);
  line(ctx, 275, 34, 275, 26, INK, 3);
  disc(ctx, CLOCK.x, CLOCK.y, CLOCK.r, '#fdf6e3', INK, 3);
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    line(ctx, CLOCK.x + Math.cos(a) * 14, CLOCK.y + Math.sin(a) * 14, CLOCK.x + Math.cos(a) * 17, CLOCK.y + Math.sin(a) * 17, INK, 1.4);
  }
  line(ctx, CLOCK.x, CLOCK.y, CLOCK.x, CLOCK.y - 11, INK, 3.4);
  const angle = has(changes, 'clockTurned') ? -1 : 0;
  line(ctx, CLOCK.x, CLOCK.y, CLOCK.x + Math.sin(angle) * 14, CLOCK.y - Math.cos(angle) * 14, '#b8353a', 3.4);
  disc(ctx, CLOCK.x, CLOCK.y, 2.6, INK, null, 0);
  box(ctx, 266, 132, 18, 8, has(changes, 'towerLampOut') ? '#2b2050' : GOLD, INK, 1.8);
  box(ctx, 266, 146, 18, 4, WOOD[3], INK, 1.4);
}

function paintLighthouse(ctx, changes) {
  const beam = !has(changes, 'beamGone');
  poly(ctx, [[428, HORIZON], [436, 96], [474, 96], [482, HORIZON]], '#f7ecd6', INK, 2.4);
  poly(ctx, [[433, 128], [477, 128], [478, 140], [432, 140]], '#e8443f', INK, 1.6);
  poly(ctx, [[436, 104], [474, 104], [475, 114], [435, 114]], '#e8443f', INK, 1.6);
  box(ctx, 432, 90, 46, 7, INK, null, 0);
  box(ctx, 442, 68, 26, 22, beam ? GOLD : '#2b2050', INK, 2.4);
  poly(ctx, [[438, 68], [455, 52], [472, 68]], '#b8353a', INK, 2.4);
  if (beam) {
    const glow = ctx.createRadialGradient(455, 79, 4, 455, 79, 68);
    glow.addColorStop(0, 'rgba(255,209,102,0.42)');
    glow.addColorStop(1, 'rgba(255,209,102,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(386, 6, 150, 150);
  }
}

function paintWater(ctx, plate) {
  const bands = SEA[plate.palette] ?? SEA.dusk;
  const height = Math.ceil((QUAY - HORIZON) / bands.length);
  bands.forEach((colour, i) => {
    ctx.fillStyle = colour;
    ctx.fillRect(0, HORIZON + i * height, SCENE_W, height + 1);
  });
  ctx.strokeStyle = 'rgba(247,236,214,0.3)';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  const ticks = [[36, 168], [148, 176], [262, 170], [372, 178], [486, 172], [92, 196], [206, 202], [318, 196], [430, 204], [520, 198], [58, 226], [176, 232], [292, 226], [408, 234], [524, 228], [120, 262], [240, 268], [356, 262], [470, 270], [40, 296], [180, 302], [300, 296], [414, 304], [528, 298]];
  for (const [x, y] of ticks) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 16, y);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,244,208,0.42)';
  for (let i = 0; i < 4; i += 1) ctx.fillRect(460 + (i % 2) * 7, HORIZON + 8 + i * 16, 18 - i * 2, 4);
}

function paintSloop(ctx, changes) {
  poly(ctx, [[98, 282], [176, 282], [166, 300], [108, 300]], WOOD[3], INK, 2.4);
  line(ctx, 138, 282, 138, 196, INK, 3.2);
  if (has(changes, 'sailFurl')) {
    poly(ctx, [[140, 202], [166, 274], [140, 280]], '#f7ecd6', INK, 2.4);
    line(ctx, 140, 276, 164, 272, 'rgba(27,16,38,0.45)', 2);
  } else {
    poly(ctx, [[140, 200], [178, 274], [140, 278]], '#f7ecd6', INK, 2.4);
  }
  line(ctx, 138, 196, 168, 200, INK, 2);
  if (has(changes, 'mastLight')) {
    disc(ctx, 138, 246, 14, 'rgba(255,209,102,0.3)', null, 0);
    disc(ctx, 138, 246, 5, GOLD, INK, 1.6);
  }
}

function paintRowboat(ctx, changes) {
  if (has(changes, 'rowboatGone')) return;
  poly(ctx, [[296, 300], [360, 300], [350, 316], [306, 316]], '#a24f2b', INK, 2.4);
  line(ctx, 304, 308, 286, 322, '#d9b98a', 4);
  line(ctx, 352, 308, 370, 322, '#d9b98a', 4);
}

function paintBuoys(ctx, changes) {
  const tone = has(changes, 'buoyColour') ? CLOTH[0] : CLOTH[2];
  disc(ctx, 250, 322, 9, tone, INK, 2);
  poly(ctx, [[244, 314], [256, 314], [250, 304]], tone, INK, 2);
  if (has(changes, 'buoyAdded')) {
    disc(ctx, 452, 310, 9, CLOTH[1], INK, 2);
    poly(ctx, [[446, 302], [458, 302], [452, 292]], CLOTH[1], INK, 2);
  }
}

function paintGull(ctx, changes) {
  if (has(changes, 'gullGone')) return;
  const x = 350;
  const y = 336;
  shape(ctx, (c) => c.ellipse(x, y - 11, 11, 14, 0.12, 0, Math.PI * 2), '#f2ead6', INK, 2);
  disc(ctx, x - 1, y - 25, 6, '#f7f1e2', INK, 2);
  poly(ctx, [[x - 6, y - 27], [x - 15, y - 24], [x - 6, y - 22]], '#f2a72e', INK, 1.4);
  disc(ctx, x - 2, y - 26, 1.5, INK, null, 0);
  line(ctx, x - 4, y + 2, x - 5, y + 9, '#f2a72e', 2.2);
  line(ctx, x + 4, y + 2, x + 5, y + 9, '#f2a72e', 2.2);
}

function paintQuay(ctx) {
  ctx.fillStyle = STONE[0];
  ctx.fillRect(0, QUAY, SCENE_W, DECK - QUAY);
  ctx.fillStyle = STONE[2];
  ctx.fillRect(0, QUAY, SCENE_W, 6);
  for (let x = 0; x < SCENE_W; x += 42) line(ctx, x, QUAY + 6, x, DECK, STONE[3], 2);
  line(ctx, 0, QUAY + 22, SCENE_W, QUAY + 22, STONE[3], 1.8);
  ctx.fillStyle = WOOD[1];
  ctx.fillRect(0, DECK, SCENE_W, SCENE_H - DECK);
  for (let y = DECK + 26; y < SCENE_H; y += 34) line(ctx, 0, y, SCENE_W, y, WOOD[0], 2.4);
  for (let i = 0; i < 14; i += 1) {
    const x = (i * 83) % SCENE_W;
    const y = DECK + 18 + ((i * 57) % 116);
    line(ctx, x, y, x + 20, y, 'rgba(107,54,32,0.4)', 1.8);
  }
}

function paintStall(ctx, changes) {
  box(ctx, 52, 392, 9, 56, WOOD[0], INK, 2.2);
  box(ctx, 236, 392, 9, 56, WOOD[0], INK, 2.2);
  poly(ctx, [[44, 394], [58, 356], [244, 356], [252, 394]], '#f7ecd6', INK, 2.4);
  const stripes = [CLOTH[0], CLOTH[1], CLOTH[2], CLOTH[5], CLOTH[3], CLOTH[4]];
  for (let i = 0; i < 6; i += 1) {
    const t0 = i / 6;
    const t1 = (i + 1) / 6;
    const colour = has(changes, 'awningStripe') && i === 1 ? CLOTH[3] : stripes[i];
    poly(ctx, [[58 + 186 * t0, 356], [58 + 186 * t1, 356], [44 + 208 * t1, 394], [44 + 208 * t0, 394]], colour, INK, 1.4);
  }
  box(ctx, 48, 430, 196, 13, WOOD[0], INK, 2.2);
  const fish = has(changes, 'fishShort') ? 3 : 4;
  for (let i = 0; i < fish; i += 1) {
    const x = 62 + i * 40;
    shape(ctx, (c) => {
      c.moveTo(x, 426);
      c.quadraticCurveTo(x + 15, 412, x + 30, 426);
      c.quadraticCurveTo(x + 15, 434, x, 426);
    }, '#bcd7e0', INK, 1.8);
    disc(ctx, x + 6, 424, 1.5, INK, null, 0);
  }
  box(ctx, 186, 402, 26, 26, WOOD[2], INK, 2);
  box(ctx, 160, 466, 78, 40, '#1f2b2a', '#0e1413', 2.6);
  box(ctx, 157, 462, 84, 5, '#7a5230', INK, 1.8);
  letter(ctx, 'FISH', 199, 480, { size: 11, color: 'rgba(247,236,214,0.9)', align: 'center', tracking: 0.16 });
  letter(ctx, has(changes, 'priceChalk') ? '2 FOR 5' : '3 FOR 6', 199, 499, { size: 17, color: GOLD, align: 'center' });
  poly(ctx, has(changes, 'flagTurned') ? [[236, 358], [236, 378], [214, 368]] : [[236, 358], [236, 378], [258, 368]], CLOTH[4], INK, 1.8);
}

function paintNet(ctx, changes) {
  const right = has(changes, 'netCut') ? 112 : 150;
  const left = 70;
  const top = 398;
  const bottom = 428;
  for (let x = left; x <= right; x += 10) line(ctx, x, top, x + 6, bottom, 'rgba(247,236,214,0.42)', 1.6);
  for (let y = top; y <= bottom; y += 8) line(ctx, left, y, right, y + 3, 'rgba(247,236,214,0.42)', 1.6);
  line(ctx, left - 4, top, right + 4, top, '#d9b98a', 3);
  const floats = [[left + 2, CLOTH[1]], [left + 24, CLOTH[0]], [left + 46, CLOTH[1]], [left + 64, CLOTH[0]]];
  floats.forEach(([x, colour], i) => {
    if (x > right) return;
    const tone = has(changes, 'netFloat') && i === 1 ? CLOTH[2] : colour;
    shape(ctx, (c) => {
      c.moveTo(x - 11, bottom + 10);
      c.quadraticCurveTo(x - 11, bottom - 2, x, bottom - 2);
      c.quadraticCurveTo(x + 11, bottom - 2, x + 11, bottom + 10);
      c.quadraticCurveTo(x + 11, bottom + 22, x, bottom + 22);
      c.quadraticCurveTo(x - 11, bottom + 22, x - 11, bottom + 10);
    }, tone, INK, 2);
  });
}

function paintPots(ctx, changes) {
  const stack = has(changes, 'potShort')
    ? [[8, 490, '#b98d55'], [14, 462, '#c9a06a']]
    : [[4, 490, '#c9a06a'], [10, 462, '#b98d55'], [4, 436, '#c9a06a']];
  for (const [x, y, tone] of stack) {
    shape(ctx, (c) => {
      c.moveTo(x + 4, y);
      c.quadraticCurveTo(x - 6, y + 18, x + 4, y + 36);
      c.lineTo(x + 58, y + 36);
      c.quadraticCurveTo(x + 68, y + 18, x + 58, y);
      c.closePath();
    }, tone, INK, 2.4);
    for (let k = 1; k < 4; k += 1) line(ctx, x + 2, y + k * 9, x + 60, y + k * 9, 'rgba(60,38,22,0.45)', 1.8);
    ctx.beginPath();
    ctx.arc(x + 31, y + 16, 7, 0, Math.PI * 2);
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
}

function paintCrates(ctx, changes) {
  box(ctx, 366, 448, 60, 56, WOOD[2], INK, 2.6);
  line(ctx, 366, 472, 426, 472, WOOD[0], 2.4);
  box(ctx, 372, 458, 8, 8, WOOD[0], INK, 1.6);
  box(ctx, 412, 458, 8, 8, WOOD[0], INK, 1.6);
  if (has(changes, 'crateAdded')) {
    box(ctx, 396, 404, 48, 44, WOOD[1], INK, 2.6);
    line(ctx, 396, 426, 444, 426, WOOD[3], 2.2);
  }
}

function paintBarrel(ctx) {
  shape(ctx, (c) => {
    c.moveTo(468, 412);
    c.quadraticCurveTo(458, 448, 468, 486);
    c.lineTo(532, 486);
    c.quadraticCurveTo(542, 448, 532, 412);
    c.closePath();
  }, '#8a4b2a', INK, 2.8);
  for (const y of [424, 448, 472]) {
    ctx.beginPath();
    ctx.moveTo(462, y);
    ctx.quadraticCurveTo(500, y + 6, 538, y);
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#2b1a12';
    ctx.stroke();
  }
  disc(ctx, 500, 412, 24, WOOD[2], INK, 2.6);
  disc(ctx, 500, 412, 10, WOOD[3], INK, 1.8);
}

function paintCat(ctx, changes) {
  if (has(changes, 'catMoved')) return;
  const x = 500;
  const y = 400;
  shape(ctx, (c) => c.ellipse(x, y - 10, 16, 14, 0, Math.PI, 0), '#33224f', INK, 2.4);
  disc(ctx, x + 10, y - 24, 9, '#33224f', INK, 2.4);
  poly(ctx, [[x + 4, y - 31], [x + 6, y - 40], [x + 12, y - 30]], '#33224f', INK, 1.6);
  poly(ctx, [[x + 13, y - 30], [x + 18, y - 38], [x + 19, y - 27]], '#33224f', INK, 1.6);
  disc(ctx, x + 13, y - 25, 1.8, GOLD, null, 0);
  ctx.beginPath();
  ctx.moveTo(x - 13, y - 8);
  ctx.quadraticCurveTo(x - 26, y - 4, x - 22, y - 18);
  ctx.lineWidth = 3.6;
  ctx.strokeStyle = '#33224f';
  ctx.stroke();
}

function paintQuayLamp(ctx, changes) {
  const out = has(changes, 'lampOut');
  box(ctx, 550, 402, 22, 10, '#33224f', INK, 2.2);
  box(ctx, 556, 320, 9, 84, '#33224f', INK, 2.2);
  line(ctx, 560, 330, 540, 314, INK, 3);
  if (!out) {
    const glow = ctx.createRadialGradient(LAMP_HEAD.x, LAMP_HEAD.y, 4, LAMP_HEAD.x, LAMP_HEAD.y, 92);
    glow.addColorStop(0, 'rgba(255,209,102,0.44)');
    glow.addColorStop(1, 'rgba(255,209,102,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(470, 240, 102, 180);
  }
  box(ctx, LAMP_HEAD.x - LAMP_HEAD.w / 2, LAMP_HEAD.y - LAMP_HEAD.h / 2, LAMP_HEAD.w, LAMP_HEAD.h, out ? '#2b2050' : GOLD, INK, 2.6);
  poly(ctx, [[LAMP_HEAD.x - 21, LAMP_HEAD.y - 13], [LAMP_HEAD.x, LAMP_HEAD.y - 26], [LAMP_HEAD.x + 21, LAMP_HEAD.y - 13]], '#33224f', INK, 2.6);
}

/** Paint one print into the scene's own 572x510 box; `changes` is empty for print A. */
export function paintScene(ctx, plate, changes) {
  ctx.save();
  paintSky(ctx, plate);
  paintStars(ctx);
  paintMoon(ctx, plate, changes);
  paintHills(ctx);
  paintWarehouse(ctx, changes);
  paintHouse(ctx, changes);
  paintClockTower(ctx, changes);
  paintLighthouse(ctx, changes);
  paintWater(ctx, plate);
  paintSloop(ctx, changes);
  paintRowboat(ctx, changes);
  paintBuoys(ctx, changes);
  paintGull(ctx, changes);
  paintQuay(ctx);
  paintPots(ctx, changes);
  paintStall(ctx, changes);
  paintNet(ctx, changes);
  paintCrates(ctx, changes);
  paintBarrel(ctx);
  paintCat(ctx, changes);
  paintQuayLamp(ctx, changes);
  ctx.fillStyle = 'rgba(27,16,38,0.16)';
  ctx.fillRect(0, SCENE_H - 20, SCENE_W, 20);
  ctx.restore();
}
