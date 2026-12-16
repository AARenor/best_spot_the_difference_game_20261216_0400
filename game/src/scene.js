// scene.js — the harbour painter: one function per object, one palette per plate.
//
// Every shape is flat poster colour with a dark ink edge. `changed` is the set
// of branches the right-hand print takes; an absent key is the photographed
// print. Both prints are painted from the same functions with the same seed, so
// the only differences are the ones the branches make.

import { INK, LETTERS } from './theme.js';
import { makeRng, between } from './rng.js';

export const SCENE = { w: 572, h: 510 };
const HORIZON = 252;
const WATER_BOTTOM = 372;
const QUAY = 372;

function ink(ctx, w = 2) {
  ctx.strokeStyle = INK;
  ctx.lineWidth = w;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
}

function poly(ctx, pts, fill, weight = 2) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (weight > 0) {
    ink(ctx, weight);
    ctx.stroke();
  }
}

function box(ctx, x, y, w, h, fill, weight = 2) {
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (weight > 0) {
    ink(ctx, weight);
    ctx.stroke();
  }
}

function disc(ctx, x, y, r, fill, weight = 2) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (weight > 0) {
    ink(ctx, weight);
    ctx.stroke();
  }
}

function line(ctx, x1, y1, x2, y2, color = INK, w = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function paintSky(ctx, pal, changed, rng) {
  const grad = ctx.createLinearGradient(0, 0, 0, HORIZON);
  for (let i = 0; i < pal.sky.length; i += 1) {
    grad.addColorStop(i / (pal.sky.length - 1), pal.sky[i]);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, SCENE.w, HORIZON);

  // Starry field, thin near the horizon and thick overhead.
  for (let i = 0; i < 64; i += 1) {
    const x = between(rng, 4, SCENE.w - 4);
    const y = between(rng, 6, 158);
    if (Math.hypot(x - 462, y - 62) < 40) continue;
    const r = between(rng, 0.7, 1.9);
    ctx.globalAlpha = between(rng, 0.35, 0.95);
    disc(ctx, x, y, r, pal.star, 0);
    if (r > 1.5) {
      line(ctx, x - r * 3, y, x + r * 3, y, pal.star, 1);
      line(ctx, x, y - r * 3, x, y + r * 3, pal.star, 1);
    }
  }
  ctx.globalAlpha = 1;

  // Long cloud bars, lit underneath.
  const bars = [
    [30, 92, 210, 15],
    [250, 112, 260, 12],
    [120, 152, 300, 10],
    [430, 148, 170, 9],
  ];
  for (const [x, y, w, h] of bars) {
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y, w / 2, h, 0, 0, Math.PI * 2);
    ctx.fillStyle = pal.cloud;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h * 0.55, w / 2.3, h * 0.42, 0, 0, Math.PI * 2);
    ctx.fillStyle = pal.cloudLit;
    ctx.globalAlpha = 0.7;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function paintMoon(ctx, pal, changed) {
  const haloGone = changed.has('haloGone');
  if (!haloGone) {
    const halo = ctx.createRadialGradient(462, 62, 12, 462, 62, 56);
    halo.addColorStop(0, pal.haze);
    halo.addColorStop(0.55, 'rgba(255,255,255,0.08)');
    halo.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(462, 62, 56, 0, Math.PI * 2);
    ctx.fill();
  }
  disc(ctx, 462, 62, 22, pal.moon, 2.5);
  ctx.beginPath();
  ctx.arc(456, 57, 5, 0, Math.PI * 2);
  ctx.fillStyle = pal.moonShade;
  ctx.globalAlpha = 0.55;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(469, 69, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(467, 52, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function paintFarLand(ctx, pal) {
  poly(
    ctx,
    [
      [0, 236],
      [40, 232],
      [120, 234],
      [210, 231],
      [300, 234],
      [380, 232],
      [470, 235],
      [540, 233],
      [572, 236],
      [572, HORIZON + 4],
      [0, HORIZON + 4],
    ],
    pal.land,
    2.5,
  );
}

function paintWarehouse(ctx, pal, changed) {
  box(ctx, 26, 192, 106, 60, pal.stone);
  poly(ctx, [[20, 193], [79, 168], [138, 193]], pal.stoneLit);
  // Chimney and its smoke.
  box(ctx, 94, 148, 14, 24, pal.stoneDark);
  box(ctx, 91, 143, 20, 7, pal.stoneLit);
  if (!changed.has('smokeGone')) {
    const puffs = [
      [106, 136, 9],
      [115, 122, 12],
      [128, 106, 15],
      [145, 92, 17],
    ];
    for (const [x, y, r] of puffs) {
      ctx.globalAlpha = 0.5;
      disc(ctx, x, y, r, pal.cream, 0);
    }
    ctx.globalAlpha = 1;
  }
  // Three windows along the wall, the middle one lit by the same lamp as the rest.
  for (let i = 0; i < 3; i += 1) {
    const x = 36 + i * 24;
    const dark = i === 1 && changed.has('windowDark');
    box(ctx, x, 203, 17, 19, dark ? pal.stoneDark : pal.window, 1.8);
    line(ctx, x + 8.5, 203, x + 8.5, 222, INK, 1.4);
    line(ctx, x, 212, x + 17, 212, INK, 1.4);
  }
  box(ctx, 112, 226, 15, 26, pal.woodDark, 1.8);
  line(ctx, 119, 226, 119, 252, INK, 1.2);
}

function paintHouse(ctx, pal, changed) {
  box(ctx, 142, 216, 68, 36, pal.landLit);
  poly(ctx, [[136, 217], [176, 190], [216, 217]], pal.red);
  box(ctx, 186, 196, 9, 14, pal.stoneDark, 1.6);
  // A pennant on the ridge post: its point swings to the other side.
  line(ctx, 176, 190, 176, 164, INK, 1.8);
  const turned = changed.has('flagTurned');
  poly(ctx, turned ? [[176, 166], [176, 178], [197, 172]] : [[176, 166], [155, 172], [176, 178]], pal.gold, 1.6);
  const dark = changed.has('houseWindowDark');
  box(ctx, 164, 222, 19, 19, dark ? pal.stoneDark : pal.window, 1.8);
  line(ctx, 173.5, 222, 173.5, 241, INK, 1.4);
  line(ctx, 164, 231, 183, 231, INK, 1.4);
  box(ctx, 190, 234, 12, 18, pal.woodDark, 1.6);
}

function paintClockTower(ctx, pal, changed) {
  box(ctx, 220, 176, 42, 76, pal.stone);
  box(ctx, 215, 168, 52, 10, pal.stoneLit);
  poly(ctx, [[215, 168], [241, 152], [267, 168]], pal.stoneDark);
  line(ctx, 241, 152, 241, 140, INK, 2);
  disc(ctx, 241, 140, 2.4, pal.gold, 1.4);
  // The clock face, hand-set to a different hour on the later print.
  disc(ctx, 241, 196, 17, pal.cream, 2.2);
  disc(ctx, 241, 196, 2, INK, 0);
  const turned = changed.has('clockTurned');
  const hour = turned ? 4.2 : 10.1;
  const minute = turned ? 7.4 : 2.2;
  line(ctx, 241, 196, 241 + Math.cos(hour * 0.5236 - 1.5708) * 9.5, 196 + Math.sin(hour * 0.5236 - 1.5708) * 9.5, INK, 5);
  line(ctx, 241, 196, 241 + Math.cos(minute * 0.5236 - 1.5708) * 15, 196 + Math.sin(minute * 0.5236 - 1.5708) * 15, INK, 3.4);
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    disc(ctx, 241 + Math.cos(a) * 14, 196 + Math.sin(a) * 14, i % 3 === 0 ? 1.4 : 0.9, INK, 0);
  }
  const lampDark = changed.has('towerLampOut');
  box(ctx, 236, 214, 9, 20, lampDark ? pal.stoneDark : pal.window, 1.6);
  if (!lampDark) {
    ctx.globalAlpha = 0.3;
    disc(ctx, 241, 224, 15, pal.glow, 0);
    ctx.globalAlpha = 1;
  }
}

function paintLighthouse(ctx, pal, changed) {
  poly(ctx, [[478, 252], [524, 252], [512, 172], [490, 172]], pal.cream, 2.4);
  for (let i = 0; i < 3; i += 1) {
    const y = 186 + i * 22;
    poly(ctx, [[483 + i * 2.6, y], [517 - i * 2.6, y], [514 - i * 2.6, y + 9], [486 + i * 2.6, y + 9]], pal.red, 1.2);
  }
  box(ctx, 487, 164, 26, 8, pal.stoneDark, 2);
  box(ctx, 492, 147, 18, 18, changed.has('beamGone') ? pal.stoneDark : pal.lamp, 2);
  line(ctx, 501, 147, 501, 165, INK, 1.2);
  poly(ctx, [[490, 147], [501, 137], [512, 147]], pal.red, 2);
  if (!changed.has('beamGone')) {
    ctx.globalAlpha = 0.5;
    const beam = ctx.createLinearGradient(492, 156, 372, 152);
    beam.addColorStop(0, pal.lamp);
    beam.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(492, 152);
    ctx.lineTo(376, 126);
    ctx.lineTo(376, 180);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  poly(ctx, [[470, 252], [482, 240], [500, 244], [516, 238], [532, 252]], pal.land, 2);
}

function paintWater(ctx, pal, changed, rng) {
  const bands = [HORIZON, 282, 316, 344, WATER_BOTTOM];
  for (let i = 0; i < 4; i += 1) {
    ctx.fillStyle = pal.water[i];
    ctx.fillRect(0, bands[i], SCENE.w, bands[i + 1] - bands[i]);
    line(ctx, 0, bands[i], SCENE.w, bands[i], INK, 1);
  }
  // The moon's broken column.
  for (let i = 0; i < 16; i += 1) {
    const y = 260 + i * 6.5;
    const w = between(rng, 10, 34);
    ctx.globalAlpha = between(rng, 0.2, 0.6);
    line(ctx, 462 - w / 2, y, 462 + w / 2, y, pal.ripple, 2);
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 34; i += 1) {
    const x = between(rng, 8, SCENE.w - 8);
    const y = between(rng, HORIZON + 8, WATER_BOTTOM - 6);
    const w = between(rng, 6, 22);
    ctx.globalAlpha = between(rng, 0.12, 0.4);
    line(ctx, x - w / 2, y, x + w / 2, y, pal.ripple, 1.6);
  }
  ctx.globalAlpha = 1;
}

function paintSailboat(ctx, pal, changed) {
  const shift = changed.has('sailMoved') ? 26 : 0;
  ctx.save();
  ctx.translate(shift, 0);
  ctx.globalAlpha = 0.3;
  ctx.beginPath();
  ctx.ellipse(138, 344, 30, 5, 0, 0, Math.PI * 2);
  ctx.fillStyle = INK;
  ctx.fill();
  ctx.globalAlpha = 1;
  poly(ctx, [[108, 328], [168, 328], [160, 342], [114, 342]], pal.hull, 2);
  line(ctx, 110, 331, 166, 331, pal.cream, 2);
  line(ctx, 138, 328, 138, 278, INK, 2.4);
  poly(ctx, [[141, 282], [141, 326], [170, 326]], pal.sail, 2);
  poly(ctx, [[134, 284], [134, 326], [110, 326]], pal.cream, 2);
  poly(ctx, [[138, 278], [150, 283], [138, 288]], pal.red, 1.4);
  ctx.restore();
}

function paintRowboat(ctx, pal, changed) {
  if (changed.has('rowboatGone')) return;
  ctx.globalAlpha = 0.28;
  ctx.beginPath();
  ctx.ellipse(355, 358, 26, 4, 0, 0, Math.PI * 2);
  ctx.fillStyle = INK;
  ctx.fill();
  ctx.globalAlpha = 1;
  poly(ctx, [[330, 342], [382, 342], [374, 356], [338, 356]], pal.wood, 2);
  line(ctx, 334, 346, 378, 346, pal.cream, 1.6);
  line(ctx, 344, 340, 330, 330, INK, 2);
  line(ctx, 368, 340, 382, 330, INK, 2);
  disc(ctx, 356, 332, 4.6, pal.land, 2);
  poly(ctx, [[350, 341], [362, 341], [360, 340], [352, 340]], pal.teal, 1.4);
}

function paintBuoys(ctx, pal, changed) {
  const rightCork = changed.has('buoyColour') ? pal.teal : pal.red;
  const marker = (x, y, r, colour, flag) => {
    poly(ctx, [[x - r * 1.7, y + r * 0.2], [x + r * 1.7, y + r * 0.2], [x + r * 1.1, y + r * 2.6], [x - r * 1.1, y + r * 2.6]], pal.land, 1.6);
    disc(ctx, x, y, r * 1.25, colour, 2);
    disc(ctx, x, y - r * 0.2, r * 0.45, pal.cream, 0);
    line(ctx, x - r * 0.9, y + r * 0.8, x + r * 0.9, y + r * 0.8, pal.cream, 1.6);
    line(ctx, x, y - r * 1.2, x, y - r * 4, INK, 1.8);
    if (flag) poly(ctx, [[x, y - r * 4], [x + r * 2.4, y - r * 3.3], [x, y - r * 2.6]], pal.cream, 1.4);
  };
  marker(60, 314, 5.2, pal.red, false);
  marker(246, 324, 4.6, pal.green, false);
  marker(430, 318, 8, rightCork, false);
  if (changed.has('buoyAdded')) marker(278, 306, 6.5, pal.gold, true);
}

function paintQuay(ctx, pal, changed, rng) {
  // Coping, apron, front wall.
  box(ctx, 0, QUAY, SCENE.w, 20, pal.stoneLit, 2.4);
  box(ctx, 0, QUAY + 20, SCENE.w, 40, pal.stone, 1.4);
  box(ctx, 0, QUAY + 60, SCENE.w, 78, pal.stoneDark, 1.4);
  line(ctx, 0, QUAY + 60, SCENE.w, QUAY + 60, INK, 2);
  // Block seams.
  for (let x = 22; x < SCENE.w; x += 42) {
    line(ctx, x, QUAY + 2, x, QUAY + 19, INK, 1.2);
    line(ctx, x + 21, QUAY + 21, x + 21, QUAY + 58, pal.mortar, 1.2);
  }
  for (let row = 0; row < 3; row += 1) {
    const y = QUAY + 62 + row * 21;
    line(ctx, 0, y, SCENE.w, y, pal.mortar, 1.4);
    for (let x = (row % 2) * 30 + 14; x < SCENE.w; x += 60) {
      line(ctx, x, y, x, y + 21, pal.mortar, 1.2);
    }
  }
  // Weed in the joints of the low course.
  for (let i = 0; i < 14; i += 1) {
    const x = between(rng, 10, SCENE.w - 10);
    const y = between(rng, QUAY + 66, QUAY + 100);
    ctx.globalAlpha = 0.5;
    line(ctx, x, y, x + between(rng, -4, 4), y + 8, pal.green, 1.6);
    ctx.globalAlpha = 1;
  }
  // Bollards.
  for (const x of [14, 560]) {
    poly(ctx, [[x - 9, 368], [x + 9, 368], [x + 7, 380], [x - 7, 380]], pal.stoneDark, 2);
    disc(ctx, x, 366, 9, pal.stone, 2);
  }
}

function paintStall(ctx, pal, changed) {
  const stripes = 8;
  const w = 232 / stripes;
  // Canopy.
  for (let i = 0; i < stripes; i += 1) {
    let colour = i % 2 === 0 ? pal.cream : pal.red;
    if (changed.has('awningStripe') && i === 3) colour = pal.teal;
    ctx.fillStyle = colour;
    ctx.fillRect(24 + i * w, 344, w, 46);
  }
  ctx.beginPath();
  for (let i = 0; i < stripes; i += 1) {
    let colour = i % 2 === 0 ? pal.cream : pal.red;
    if (changed.has('awningStripe') && i === 3) colour = pal.teal;
    ctx.beginPath();
    ctx.arc(24 + i * w + w / 2, 390, w / 2, 0, Math.PI);
    ctx.fillStyle = colour;
    ctx.fill();
  }
  ink(ctx, 2.2);
  ctx.strokeRect(24, 344, 232, 46);
  for (let i = 1; i < stripes; i += 1) line(ctx, 24 + i * w, 344, 24 + i * w, 390, INK, 1.2);
  line(ctx, 24, 390, 24 + 232, 390, INK, 1.6);
  // Poles and counter.
  box(ctx, 34, 390, 5, 92, pal.woodDark, 1.6);
  box(ctx, 242, 390, 5, 92, pal.woodDark, 1.6);
  box(ctx, 34, 428, 210, 14, pal.woodLit, 2);
  box(ctx, 34, 442, 210, 46, pal.wood, 2);
  for (let x = 56; x < 244; x += 26) line(ctx, x, 443, x, 487, pal.woodDark, 1.4);
  // Fish on the counter, third one under the awning.
  const fish = [
    [76, 422, pal.sail],
    [114, 418, pal.teal],
    [152, 424, pal.sail],
  ];
  const shown = changed.has('fishShort') ? [fish[0], fish[1]] : fish;
  for (const [x, y, colour] of shown) {
    ctx.beginPath();
    ctx.ellipse(x, y, 15, 6, 0, 0, Math.PI * 2);
    ctx.fillStyle = colour;
    ctx.fill();
    ink(ctx, 1.8);
    ctx.stroke();
    poly(ctx, [[x + 13, y], [x + 21, y - 6], [x + 21, y + 6]], colour, 1.6);
    disc(ctx, x - 8, y - 1.5, 1.5, INK, 0);
  }
  // Price card pinned to the counter front: the later print repriced the cod
  // and a second chalk figure appeared under it.
  box(ctx, 162, 446, 70, 38, pal.cream, 1.8);
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const priced = changed.has('stallPrice');
  ctx.font = `600 21px ${LETTERS.mono}`;
  ctx.fillText(priced ? '6/6' : '4/-', 197, 459);
  ctx.font = `9px ${LETTERS.mono}`;
  ctx.fillText(priced ? 'COD · P' : 'COD', 197, 476);
  // The net of cork floats hung from the canopy's right end.
  const cut = changed.has('netCut');
  const bottom = cut ? 414 : 436;
  ctx.strokeStyle = pal.cream;
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i += 1) {
    line(ctx, 200 + i * 12, 392, 194 + i * 12, bottom, pal.cream, 1);
    line(ctx, 196, 396 + i * 11, 246, 396 + i * 11, pal.cream, 1);
  }
  const floats = cut ? 2 : 6;
  for (let i = 0; i < floats; i += 1) {
    const colour = i % 2 === 0 ? pal.red : pal.cream;
    const x = 194 + i * 9.6;
    const y = bottom + (i % 2) * 3;
    disc(ctx, x, y, 5, colour, 1.6);
  }
}

function paintChalkboard(ctx, pal, changed) {
  poly(ctx, [[248, 506], [250, 448], [304, 444], [308, 506]], pal.woodDark, 2);
  poly(ctx, [[255, 500], [257, 454], [299, 450], [303, 500]], pal.board, 1.6);
  ctx.fillStyle = pal.cream;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const priced = changed.has('chalkPrice');
  ctx.font = `600 26px ${LETTERS.mono}`;
  ctx.fillText(priced ? '5/6' : '2/6', 278, 468);
  ctx.font = `10px ${LETTERS.mono}`;
  ctx.fillText(priced ? 'HERRING!' : 'HERRING', 278, 489);
  line(ctx, 262, 498, 294, 496, pal.cream, 1.2);
}

function paintPots(ctx, pal, changed) {
  const pots = [
    [352, 440, pal.wood],
    [318, 468, pal.woodLit],
    [352, 472, pal.teal],
  ];
  const shown = changed.has('potShort') ? [pots[1], pots[2]] : pots;
  for (const [x, y, colour] of shown) {
    poly(ctx, [[x, y + 6], [x + 34, y + 6], [x + 30, y + 30], [x + 4, y + 30]], colour, 2);
    poly(ctx, [[x + 4, y + 6], [x + 30, y + 6], [x + 26, y], [x + 8, y]], pal.woodDark, 1.6);
    line(ctx, x + 4, y + 18, x + 30, y + 18, INK, 1);
    for (let i = 0; i < 3; i += 1) {
      line(ctx, x + 8 + i * 8, y + 7, x + 6 + i * 8, y + 29, INK, 0.8);
    }
    disc(ctx, x + 17, y + 4, 3, INK, 0);
  }
}

function paintBarrel(ctx, pal) {
  poly(ctx, [[398, 456], [438, 456], [434, 502], [402, 502]], pal.wood, 2);
  for (let x = 404; x < 436; x += 8) line(ctx, x, 458, x - 1, 501, pal.woodDark, 1.2);
  line(ctx, 399, 470, 437, 470, INK, 2.2);
  line(ctx, 401, 490, 435, 490, INK, 2.2);
  ctx.beginPath();
  ctx.ellipse(418, 456, 20, 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = pal.woodLit;
  ctx.fill();
  ink(ctx, 2);
  ctx.stroke();
}

function paintCrates(ctx, pal, changed) {
  const crate = (x, y, w, h) => {
    box(ctx, x, y, w, h, pal.woodLit, 2);
    line(ctx, x + 2, y + 2, x + w - 2, y + h - 2, pal.woodDark, 1.4);
    line(ctx, x + w - 2, y + 2, x + 2, y + h - 2, pal.woodDark, 1.4);
  };
  crate(448, 468, 30, 36);
  crate(480, 468, 30, 36);
  crate(448, 436, 30, 30);
  if (changed.has('crateAdded')) crate(512, 452, 34, 52);
}

function paintQuayLamp(ctx, pal, changed) {
  const out = changed.has('lampOut');
  poly(ctx, [[296, 504], [318, 504], [314, 494], [300, 494]], pal.stoneDark, 2);
  box(ctx, 303, 316, 6, 178, pal.stoneDark, 1.6);
  line(ctx, 306, 316, 306, 304, INK, 2.2);
  if (!out) {
    const glow = ctx.createRadialGradient(306, 300, 2, 306, 300, 46);
    glow.addColorStop(0, pal.glow);
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(306, 300, 46, 0, Math.PI * 2);
    ctx.fill();
  }
  box(ctx, 295, 288, 22, 24, out ? pal.stoneDark : pal.lamp, 2.2);
  poly(ctx, [[292, 288], [306, 279], [320, 288]], pal.stoneDark, 2);
  line(ctx, 306, 288, 306, 312, INK, 1.2);
  line(ctx, 295, 300, 317, 300, INK, 1.2);
}

function paintCat(ctx, pal, changed, x, y) {
  if (changed.has('catGone')) return;
  // Sitting silhouette: haunches, chest, head, ears, tail.
  poly(ctx, [[x - 13, y], [x + 12, y], [x + 9, y - 15], [x + 5, y - 20], [x + 6, y - 27], [x + 2, y - 33], [x - 5, y - 33], [x - 9, y - 27], [x - 8, y - 18], [x - 13, y - 6]], pal.land, 2);
  poly(ctx, [[x - 5, y - 33], [x - 6, y - 40], [x - 1, y - 34]], pal.land, 1.6);
  poly(ctx, [[x + 2, y - 33], [x + 5, y - 40], [x + 6, y - 33]], pal.land, 1.6);
  disc(ctx, x - 2, y - 25, 1.5, pal.lamp, 0);
  disc(ctx, x + 2.5, y - 25, 1.5, pal.lamp, 0);
  line(ctx, x + 11, y - 2, x + 19, y - 8, pal.land, 2.6);
}

function paintGull(ctx, pal, changed) {
  if (changed.has('gullGone')) return;
  poly(ctx, [[548, 356], [560, 356], [558, 340], [564, 330], [560, 326], [552, 330], [550, 332], [550, 340]], pal.cream, 1.8);
  disc(ctx, 558, 326, 4, pal.cream, 1.6);
  poly(ctx, [[561, 326], [568, 328], [561, 330]], pal.gold, 1.2);
  disc(ctx, 557, 325, 1, INK, 0);
  line(ctx, 550, 345, 544, 338, pal.cream, 1.6);
}

function paintRiggingAndMarks(ctx, pal) {
  // A mooring line from the right bollard out to a buoy.
  ctx.beginPath();
  ctx.moveTo(560, 366);
  ctx.quadraticCurveTo(500, 344, 430, 318);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.stroke();
}

function paintGrain(ctx, rng) {
  ctx.globalAlpha = 0.055;
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 260; i += 1) {
    ctx.fillRect(between(rng, 0, SCENE.w), between(rng, 0, SCENE.h), 1.4, 1.4);
  }
  ctx.globalAlpha = 1;
  const vig = ctx.createRadialGradient(SCENE.w / 2, SCENE.h / 2, SCENE.h * 0.45, SCENE.w / 2, SCENE.h / 2, SCENE.h * 0.85);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(12,6,16,0.35)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, SCENE.w, SCENE.h);
}

// Paints one whole plate at scene size and hands back its own canvas. The left
// print passes an empty set; the right print passes the slip keys it takes.
export function paintPlate(pal, changed, seed = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = SCENE.w;
  canvas.height = SCENE.h;
  const ctx = canvas.getContext('2d');
  const rng = makeRng(0x51e1d + (pal.palette || '').length * 977 + seed * 7919);
  ctx.save();
  paintSky(ctx, pal, changed, rng);
  paintMoon(ctx, pal, changed);
  paintFarLand(ctx, pal);
  paintWarehouse(ctx, pal, changed);
  paintHouse(ctx, pal, changed);
  paintClockTower(ctx, pal, changed);
  paintLighthouse(ctx, pal, changed);
  paintWater(ctx, pal, changed, rng);
  paintSailboat(ctx, pal, changed);
  paintRowboat(ctx, pal, changed);
  paintBuoys(ctx, pal, changed);
  paintQuay(ctx, pal, changed, rng);
  paintRiggingAndMarks(ctx, pal);
  paintCrates(ctx, pal, changed);
  paintBarrel(ctx, pal);
  paintPots(ctx, pal, changed);
  paintStall(ctx, pal, changed);
  paintChalkboard(ctx, pal, changed);
  paintCat(ctx, pal, changed, changed.has('catMoved') ? 480 : 418, changed.has('catMoved') ? 436 : 454);
  paintQuayLamp(ctx, pal, changed);
  paintGull(ctx, pal, changed);
  paintGrain(ctx, rng);
  return canvas;
}
