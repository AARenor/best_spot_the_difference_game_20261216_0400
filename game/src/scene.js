// scene.js — the harbour itself. One function per object, flat poster colour
// with dark ink edges, painted into a 572x510 photograph. Both prints of a
// plate are painted by these same functions: on the right-hand print a slip's
// branch redraws its one object differently, so the two prints differ only
// where a slip says they do.

export const SCENE = { w: 572, h: 510, sky: 262, water: 392, wall: 414 };

// Where each object sits, so content.js can put a slip on it and the marks can
// ring it. All in photograph coordinates.
export const PLACES = {
  moon: { x: 470, y: 62 },
  brightStar: { x: 150, y: 58 },
  gull: { x: 392, y: 122 },
  warehouseWindow: { x: 87, y: 227 },
  chimneySmoke: { x: 57, y: 152 },
  flag: { x: 163, y: 176 },
  houseWindow: { x: 212, y: 240 },
  clockFace: { x: 305, y: 202 },
  lighthouseLamp: { x: 491, y: 180 },
  nearBoat: { x: 147, y: 320 },
  farBoat: { x: 356, y: 352 },
  buoy: { x: 262, y: 340 },
  quayLamp: { x: 446, y: 292 },
  netFloat: { x: 164, y: 452 },
  chalkboard: { x: 143, y: 486 },
  lobsterPots: { x: 210, y: 458 },
  barrel: { x: 279, y: 470 },
  crate: { x: 358, y: 474 },
  cat: { x: 512, y: 474 },
};

function poly(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
}

function fill(ctx, points, color) {
  poly(ctx, points);
  ctx.fillStyle = color;
  ctx.fill();
}

function strokeLine(ctx, x1, y1, x2, y2, color, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function edge(ctx, color, width = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

export function paintSky(ctx, P) {
  const bands = P.skyBands;
  const step = SCENE.sky / bands.length;
  for (let i = 0; i < bands.length; i += 1) {
    ctx.fillStyle = bands[i];
    ctx.fillRect(0, Math.floor(i * step), SCENE.w, Math.ceil(step) + 1);
  }
  const glow = ctx.createLinearGradient(0, SCENE.sky - 96, 0, SCENE.sky);
  glow.addColorStop(0, 'rgba(255,255,255,0)');
  glow.addColorStop(1, P.horizonGlow);
  ctx.fillStyle = glow;
  ctx.fillRect(0, SCENE.sky - 96, SCENE.w, 96);
}

export function paintStars(ctx, P, on) {
  for (let i = 0; i < 40; i += 1) {
    const x = (i * 149 + 37) % 560;
    const y = ((i * 61 + 11) % 214) + 6;
    const r = i % 7 === 0 ? 1.7 : 1;
    ctx.fillStyle = P.star;
    ctx.globalAlpha = i % 3 === 0 ? 0.85 : 0.5;
    ctx.beginPath();
    ctx.arc(x + 4, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (on('star-gone')) return;
  // The brightest star of the plate: a tall four-ray sparkle, easy to miss
  // once it is gone but plain when you look.
  const { x, y } = PLACES.brightStar;
  ctx.fillStyle = P.star;
  ctx.beginPath();
  ctx.moveTo(x, y - 18);
  ctx.lineTo(x + 4.2, y - 4.2);
  ctx.lineTo(x + 17, y);
  ctx.lineTo(x + 4.2, y + 4.2);
  ctx.lineTo(x, y + 18);
  ctx.lineTo(x - 4.2, y + 4.2);
  ctx.lineTo(x - 17, y);
  ctx.lineTo(x - 4.2, y - 4.2);
  ctx.closePath();
  ctx.fill();
}

export function paintMoon(ctx, P, on) {
  const x = PLACES.moon.x;
  const y = on('moon-climb') ? PLACES.moon.y - 20 : PLACES.moon.y;
  const halo = ctx.createRadialGradient(x, y, 12, x, y, 72);
  halo.addColorStop(0, P.moonHalo);
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, 72, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.moon;
  ctx.beginPath();
  ctx.arc(x, y, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = P.shore;
  ctx.beginPath();
  ctx.arc(x - 7, y - 5, 5, 0, Math.PI * 2);
  ctx.arc(x + 6, y + 7, 3.4, 0, Math.PI * 2);
  ctx.arc(x + 2, y - 10, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

export function paintFarShore(ctx, P) {
  fill(ctx, [
    [0, SCENE.sky + 1], [0, 236], [58, 224], [128, 238], [206, 230], [286, 220],
    [356, 232], [430, 224], [500, 230], [572, 238], [572, SCENE.sky + 1],
  ], P.shore);
}

export function paintWarehouse(ctx, P, on) {
  ctx.fillStyle = P.brick;
  ctx.fillRect(34, 206, 124, 56);
  fill(ctx, [[26, 210], [34, 198], [158, 198], [166, 210]], P.roof);
  ctx.fillStyle = P.chimney;
  ctx.fillRect(48, 168, 18, 34);
  ctx.fillStyle = P.roof;
  ctx.fillRect(45, 164, 24, 6);
  // Three tall windows under the roof lip, lit through the evening.
  const lit = [46, 78, 110];
  for (let i = 0; i < lit.length; i += 1) {
    const x = lit[i];
    const dark = on('warehouse-window-dark') && i === 1;
    ctx.fillStyle = dark ? P.windowDark : P.windowLit;
    ctx.fillRect(x, 220, 18, 16);
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 1.4;
    ctx.strokeRect(x, 220, 18, 16);
  }
  ctx.fillStyle = P.windowDark;
  ctx.fillRect(134, 240, 16, 22);
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 1.4;
  ctx.strokeRect(134, 240, 16, 22);
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 2;
  ctx.strokeRect(34, 206, 124, 56);
}

export function paintChimneySmoke(ctx, P, on) {
  if (on('chimney-smoke-gone')) return;
  ctx.fillStyle = P.horizonGlow;
  const puffs = [[57, 150, 8], [64, 136, 10], [54, 120, 12]];
  for (const [x, y, r] of puffs) {
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function paintFlag(ctx, P, on) {
  strokeLine(ctx, 152, 162, 152, 210, P.flagPole, 3.4);
  const reach = on('flag-cut') ? 8 : 34;
  fill(ctx, [[153, 163], [153 + reach, 171], [153 + reach - 2, 181], [153, 190]], P.flag);
}

export function paintHouse(ctx, P, on) {
  ctx.fillStyle = P.houseWall;
  ctx.fillRect(184, 228, 66, 34);
  fill(ctx, [[178, 230], [217, 203], [256, 230]], P.houseRoof);
  ctx.fillStyle = P.houseWall;
  ctx.fillRect(198, 212, 10, 12);
  const lit = on('house-window-lit');
  if (lit) {
    const glow = ctx.createRadialGradient(212, 241, 2, 212, 241, 24);
    glow.addColorStop(0, 'rgba(255,220,150,0.55)');
    glow.addColorStop(1, 'rgba(255,220,150,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(188, 218, 48, 44);
  }
  ctx.fillStyle = lit ? P.windowLit : P.windowDark;
  ctx.fillRect(203, 234, 18, 16);
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 1.4;
  ctx.strokeRect(203, 234, 18, 16);
  ctx.strokeRect(184, 228, 66, 34);
}

export function paintClockTower(ctx, P, on) {
  ctx.fillStyle = P.clockStone;
  ctx.fillRect(288, 190, 36, 72);
  fill(ctx, [[282, 192], [330, 192], [305, 168]], P.roof);
  ctx.fillStyle = on('clock-recolour') ? P.clockFaceAlt : P.clockFace;
  ctx.beginPath();
  ctx.arc(305, 202, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(305 + Math.cos(a) * 9.4, 202 + Math.sin(a) * 9.4);
    ctx.lineTo(305 + Math.cos(a) * 11, 202 + Math.sin(a) * 11);
    ctx.strokeStyle = P.clockHand;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  strokeLine(ctx, 305, 202, 305, 194, P.clockHand, 2);
  strokeLine(ctx, 305, 202, 311, 205, P.clockHand, 2);
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 2;
  ctx.strokeRect(288, 190, 36, 72);
}

export function paintLighthouse(ctx, P, on) {
  fill(ctx, [[474, 262], [484, 190], [500, 190], [510, 262]], P.lighthouse);
  fill(ctx, [[481, 230], [484, 216], [500, 216], [503, 230]], P.white);
  ctx.fillStyle = P.lanternFrame;
  ctx.fillRect(478, 172, 28, 18);
  const out = on('lighthouse-out');
  if (!out) {
    const glow = ctx.createRadialGradient(492, 181, 2, 492, 181, 34);
    glow.addColorStop(0, P.lampGlow);
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(452, 150, 80, 62);
  }
  ctx.fillStyle = out ? P.windowDark : P.lantern;
  ctx.fillRect(482, 176, 20, 10);
  fill(ctx, [[474, 174], [510, 174], [492, 162]], P.lighthouse);
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 2;
  poly(ctx, [[474, 262], [484, 190], [500, 190], [510, 262]]);
  ctx.stroke();
}

export function paintWater(ctx, P) {
  const bands = P.water;
  const top = SCENE.sky;
  const step = (SCENE.water - top) / bands.length;
  for (let i = 0; i < bands.length; i += 1) {
    ctx.fillStyle = bands[i];
    ctx.fillRect(0, top + i * step, SCENE.w, step + 1);
  }
  strokeLine(ctx, 0, SCENE.sky, SCENE.w, SCENE.sky, P.ink, 2);
  ctx.strokeStyle = P.waterLight;
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 26; i += 1) {
    const x = (i * 97 + 23) % 548;
    const y = top + 12 + ((i * 53) % 118);
    ctx.lineWidth = i % 4 === 0 ? 2 : 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 14 + (i % 5) * 6, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // The moon's broken path on the water, so it belongs to the moon above it.
  for (let i = 0; i < 7; i += 1) {
    ctx.fillStyle = P.glint;
    ctx.globalAlpha = 0.5 - i * 0.055;
    const w = 26 - i * 1.6;
    ctx.fillRect(PLACES.moon.x - w / 2 + (i % 3) * 3, top + 8 + i * 12, w, 3);
  }
  ctx.globalAlpha = 1;
}

export function paintNearBoat(ctx, P, on) {
  const dx = on('boat-drift') ? 26 : 0;
  ctx.save();
  ctx.translate(dx, 0);
  strokeLine(ctx, 134, 318, 134, 280, P.ink, 2);
  fill(ctx, [[136, 283], [136, 316], [166, 316]], P.sail);
  fill(ctx, [[96, 318], [174, 318], [162, 336], [108, 336]], P.hull);
  ctx.fillStyle = P.sail;
  ctx.fillRect(100, 316, 70, 4);
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 1.8;
  poly(ctx, [[96, 318], [174, 318], [162, 336], [108, 336]]);
  ctx.stroke();
  ctx.strokeStyle = P.waterLight;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(102, 344);
  ctx.quadraticCurveTo(124, 350, 146, 344);
  ctx.stroke();
  ctx.restore();
}

export function paintFarBoat(ctx, P, on) {
  const dx = on('far-boat-drift') ? -24 : 0;
  ctx.save();
  ctx.translate(dx, 0);
  strokeLine(ctx, 345, 336, 345, 316, P.ink, 1.6);
  fill(ctx, [[321, 336], [371, 336], [365, 348], [327, 348]], P.hull);
  fill(ctx, [[347, 318], [347, 334], [364, 334]], P.sail);
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 1.4;
  poly(ctx, [[321, 336], [371, 336], [365, 348], [327, 348]]);
  ctx.stroke();
  ctx.restore();
}

export function paintBuoys(ctx, P, on) {
  const buoys = [[238, 322], [280, 306], [222, 350]];
  if (on('buoy-fourth')) buoys.push([262, 340]);
  for (const [x, y] of buoys) {
    ctx.fillStyle = P.buoy;
    ctx.beginPath();
    ctx.arc(x, y, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    strokeLine(ctx, x, y - 8.5, x, y - 15, P.buoyDark, 2.4);
    fill(ctx, [[x, y - 19], [x + 8, y - 15], [x, y - 11]], P.buoyDark);
  }
}

export function paintSeawall(ctx, P) {
  ctx.fillStyle = P.seawall;
  ctx.fillRect(0, SCENE.water, SCENE.w, SCENE.wall - SCENE.water);
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 1.4;
  for (let row = 0; row < 2; row += 1) {
    const y = SCENE.water + row * 11;
    ctx.beginPath();
    ctx.moveTo(0, y + 11);
    ctx.lineTo(SCENE.w, y + 11);
    ctx.stroke();
    for (let i = 0; i < 12; i += 1) {
      const x = i * 48 + (row % 2) * 24;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 11);
      ctx.stroke();
    }
  }
}

export function paintDeck(ctx, P) {
  ctx.fillStyle = P.deck;
  ctx.fillRect(0, SCENE.wall, SCENE.w, SCENE.h - SCENE.wall);
  ctx.strokeStyle = P.deckLine;
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    const y = SCENE.wall + 22 + i * 22;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(SCENE.w, y);
    ctx.stroke();
  }
  for (let i = 0; i < 9; i += 1) {
    const x = 18 + ((i * 71) % 540);
    const y = SCENE.wall + 16 + ((i * 41) % 70);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + 18);
    ctx.stroke();
  }
  // Two iron bollards on the seaward lip, and a rope looped between them.
  for (const [bx, by] of [[64, 424], [452, 424]]) {
    ctx.fillStyle = P.lampMetal;
    ctx.beginPath();
    ctx.ellipse(bx, by + 10, 11, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(bx - 6, by - 4, 12, 14);
    ctx.beginPath();
    ctx.ellipse(bx, by - 4, 8, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.band;
    ctx.beginPath();
    ctx.ellipse(bx, by - 4, 4, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 1.4;
    ctx.strokeRect(bx - 6, by - 4, 12, 14);
  }
  ctx.strokeStyle = P.net;
  ctx.globalAlpha = 0.7;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(64, 428);
  ctx.quadraticCurveTo(258, 452, 452, 428);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

export function paintFishStall(ctx, P) {
  const stripes = 6;
  const w = (178 - 26) / stripes;
  for (let i = 0; i < stripes; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? P.stallRed : P.stallCream;
    ctx.fillRect(26 + i * w, 388, w + 0.5, 24);
  }
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 2;
  ctx.strokeRect(26, 388, 152, 24);
  for (let i = 0; i <= stripes; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? P.stallRed : P.stallCream;
    ctx.beginPath();
    ctx.arc(26 + i * w, 412, w / 2, 0, Math.PI);
    ctx.fill();
  }
  ctx.fillStyle = P.wood;
  ctx.fillRect(30, 410, 7, 64);
  ctx.fillRect(166, 410, 7, 64);
  ctx.fillStyle = P.table;
  ctx.fillRect(34, 436, 136, 34);
  ctx.fillStyle = P.wood;
  ctx.fillRect(34, 432, 136, 6);
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 2;
  ctx.strokeRect(34, 436, 136, 34);
  // Two fish laid out on the slab.
  for (let i = 0; i < 2; i += 1) {
    const x = 56 + i * 34;
    ctx.fillStyle = P.fish;
    ctx.beginPath();
    ctx.ellipse(x, 454, 15, 6, -0.12, 0, Math.PI * 2);
    ctx.fill();
    fill(ctx, [[x - 15, 454], [x - 22, 448], [x - 22, 460]], P.fish);
    ctx.fillStyle = P.ink;
    ctx.beginPath();
    ctx.arc(x + 9, 452, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function paintNet(ctx, P, on) {
  const x0 = 144;
  const y0 = 414;
  ctx.strokeStyle = P.net;
  ctx.globalAlpha = 0.9;
  ctx.lineWidth = 1.3;
  for (let i = 0; i <= 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x0 + i * 8, y0);
    ctx.lineTo(x0 + i * 8, 448 + i);
    ctx.stroke();
  }
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x0, y0 + i * 10);
    ctx.lineTo(x0 + 40, y0 + 8 + i * 10);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const floats = [[152, 458], [168, 462], [184, 458]];
  const count = on('net-float-gone') ? 2 : 3;
  for (let i = 0; i < count; i += 1) {
    const [fx, fy] = floats[i];
    ctx.fillStyle = P.cork;
    ctx.beginPath();
    ctx.arc(fx, fy, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    strokeLine(ctx, fx, fy - 9, fx, fy - 14, P.ink, 1.6);
  }
}

export function paintChalkboard(ctx, P, plate, on) {
  ctx.fillStyle = P.wood;
  ctx.fillRect(112, 462, 64, 48);
  ctx.fillStyle = P.chalkboard;
  ctx.fillRect(118, 468, 52, 36);
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(112, 462, 64, 48);
  const price = on('chalk-price') ? plate.priceAlt : plate.price;
  ctx.font = '700 30px "Courier New", monospace';
  ctx.fillStyle = P.chalk;
  ctx.textAlign = 'center';
  ctx.fillText(price[0], 132, 498);
  ctx.font = '700 16px "Courier New", monospace';
  ctx.fillText(price[1], 160, 496);
  ctx.strokeStyle = 'rgba(242,239,220,0.5)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(122, 474);
  ctx.lineTo(166, 474);
  ctx.stroke();
  ctx.textAlign = 'left';
}

export function paintLobsterPots(ctx, P, on) {
  const pots = [[204, 438], [180, 466], [222, 466]];
  const count = on('pot-short') ? 2 : 3;
  for (let i = 0; i < count; i += 1) {
    const [x, y] = pots[i];
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(x, y, 34, 28, 6) : ctx.rect(x, y, 34, 28);
    ctx.fillStyle = P.pot;
    ctx.fill();
    ctx.strokeStyle = P.potRim;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 5, y + 5);
    ctx.lineTo(x + 29, y + 23);
    ctx.moveTo(x + 29, y + 5);
    ctx.lineTo(x + 5, y + 23);
    ctx.moveTo(x + 17, y + 2);
    ctx.lineTo(x + 17, y + 26);
    ctx.stroke();
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(x, y, 34, 28, 6) : ctx.rect(x, y, 34, 28);
    ctx.stroke();
  }
}

export function paintBarrel(ctx, P, on) {
  ctx.fillStyle = on('barrel-green') ? P.barrelAlt : P.barrel;
  ctx.beginPath();
  ctx.moveTo(264, 452);
  ctx.quadraticCurveTo(258, 470, 264, 490);
  ctx.lineTo(294, 490);
  ctx.quadraticCurveTo(300, 470, 294, 452);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = P.band;
  ctx.fillRect(262, 458, 34, 5);
  ctx.fillRect(262, 478, 34, 5);
  ctx.beginPath();
  ctx.ellipse(279, 452, 15, 5, 0, 0, Math.PI * 2);
  ctx.fillStyle = P.band;
  ctx.fill();
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

export function paintCrates(ctx, P, on) {
  const crates = [[306, 452, 36, 34], [344, 460, 32, 30]];
  const count = on('crate-short') ? 1 : 2;
  for (let i = 0; i < count; i += 1) {
    const [x, y, w, h] = crates[i];
    ctx.fillStyle = P.crate;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 1.8;
    ctx.strokeRect(x, y, w, h);
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 2);
    ctx.lineTo(x + w - 2, y + h - 2);
    ctx.moveTo(x + w - 2, y + 2);
    ctx.lineTo(x + 2, y + h - 2);
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
}

export function paintQuayLamp(ctx, P, on) {
  ctx.fillStyle = P.lampMetal;
  ctx.fillRect(424, 412, 14, 8);
  ctx.fillRect(429, 300, 5, 114);
  ctx.beginPath();
  ctx.moveTo(431, 302);
  ctx.quadraticCurveTo(438, 288, 448, 290);
  ctx.strokeStyle = P.lampMetal;
  ctx.lineWidth = 4;
  ctx.stroke();
  const out = on('quay-lamp-out');
  if (!out) {
    const glow = ctx.createRadialGradient(446, 294, 2, 446, 294, 40);
    glow.addColorStop(0, P.lampGlow);
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(406, 254, 80, 80);
  }
  ctx.fillStyle = out ? P.windowDark : P.lampGlass;
  ctx.beginPath();
  ctx.moveTo(438, 288);
  ctx.lineTo(454, 288);
  ctx.lineTo(451, 302);
  ctx.lineTo(441, 302);
  ctx.closePath();
  ctx.fill();
  fill(ctx, [[434, 288], [458, 288], [446, 278]], P.lampMetal);
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

export function paintCat(ctx, P, on) {
  // A crate lid the cat has claimed, then the cat itself: body, tail, head.
  ctx.fillStyle = P.crate;
  ctx.fillRect(482, 484, 40, 18);
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 1.8;
  ctx.strokeRect(482, 484, 40, 18);
  const turn = on('cat-turn');
  const headX = turn ? 512 : 494;
  const tailUp = !on('cat-tail');
  ctx.strokeStyle = P.cat;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(506, 482);
  if (tailUp) {
    ctx.quadraticCurveTo(528, 480, 526, 444);
    ctx.lineTo(519, 438);
  } else {
    ctx.quadraticCurveTo(526, 492, 500, 490);
    ctx.lineTo(478, 489);
  }
  ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.fillStyle = P.cat;
  ctx.beginPath();
  ctx.ellipse(500, 476, 13, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(headX, 459, 10, 0, Math.PI * 2);
  ctx.fill();
  fill(ctx, [[headX - 10, 454], [headX - 4, 442], [headX - 1, 454]], P.cat);
  fill(ctx, [[headX + 10, 454], [headX + 4, 442], [headX + 1, 454]], P.cat);
  ctx.fillStyle = P.gull;
  ctx.beginPath();
  ctx.arc(headX - 3.5, 457, 1.7, 0, Math.PI * 2);
  ctx.arc(headX + 3.5, 457, 1.7, 0, Math.PI * 2);
  ctx.fill();
  strokeLine(ctx, headX - 1, 464, headX + 4, 464, P.gull, 1.4);
}

export function paintGull(ctx, P, on) {
  if (on('gull-gone')) return;
  const { x, y } = PLACES.gull;
  ctx.strokeStyle = P.gull;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 16, y + 5);
  ctx.quadraticCurveTo(x - 8, y - 12, x, y + 3);
  ctx.quadraticCurveTo(x + 8, y - 12, x + 16, y + 5);
  ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.fillStyle = P.gull;
  ctx.beginPath();
  ctx.ellipse(x, y + 4, 3.4, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();
}

// One photograph: the sky, the far shore, the water and the quay, in that
// order. `on` answers whether a slip's branch is printed in this copy.
export function paintScene(ctx, plate, right) {
  const P = plate.palette;
  const live = right ? new Set(plate.slips.map((s) => s.key)) : new Set();
  const on = (key) => live.has(key);
  ctx.clearRect(0, 0, SCENE.w, SCENE.h);
  paintSky(ctx, P);
  paintStars(ctx, P, on);
  paintMoon(ctx, P, on);
  paintFarShore(ctx, P);
  paintLighthouse(ctx, P, on);
  paintClockTower(ctx, P, on);
  paintHouse(ctx, P, on);
  paintWarehouse(ctx, P, on);
  paintFlag(ctx, P, on);
  paintChimneySmoke(ctx, P, on);
  paintWater(ctx, P);
  paintBuoys(ctx, P, on);
  paintNearBoat(ctx, P, on);
  paintFarBoat(ctx, P, on);
  paintSeawall(ctx, P);
  paintDeck(ctx, P);
  paintFishStall(ctx, P);
  paintNet(ctx, P, on);
  paintChalkboard(ctx, P, plate, on);
  paintLobsterPots(ctx, P, on);
  paintBarrel(ctx, P, on);
  paintCrates(ctx, P, on);
  paintQuayLamp(ctx, P, on);
  paintCat(ctx, P, on);
  paintGull(ctx, P, on);
}
