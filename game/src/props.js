// One painter for each thing that can stand on the bench, the floor or a hook: clay pots, seed
// trays, watering cans, crates, sacks, barrows, stools, brooms, buckets, gloves, baskets, jars, a
// bird cage and a lantern. Each takes a box in scene pixels and paints inside it, so a plate can
// move, grow, mirror or tilt a thing by changing its box alone.

import { NOON, shade, mix } from './palette.js';

/** A soft shadow on the ground, drawn before the thing itself. */
function shadow(ctx, w, h) {
  ctx.fillStyle = 'rgba(90, 78, 52, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, h * 0.5, w * 0.46, h * 0.11, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** Pots, jars and trays sit on a line; this keeps their feet on it. */
function foot(ctx, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(0, h * 0.5, w * 0.4, h * 0.08, 0, 0, Math.PI * 2);
  ctx.fill();
}

function leaves(ctx, w, h, hue, count) {
  const base = h * 0.14;
  for (let i = 0; i < count; i += 1) {
    const side = i % 2 === 0 ? -1 : 1;
    const lean = side * (0.32 + 0.2 * ((i * 7) % 5) / 4);
    const up = h * (0.2 + 0.12 * i);
    const len = w * (0.3 - 0.035 * i);
    ctx.fillStyle = hue;
    ctx.beginPath();
    ctx.moveTo(0, base - up * 0.2);
    ctx.quadraticCurveTo(lean * len * 0.8, base - up * 0.7, lean * len, base - up);
    ctx.quadraticCurveTo(lean * len * 0.5, base - up * 0.55, 0, base);
    ctx.fill();
  }
}

function clayPot(ctx, p) {
  const w = p.w;
  const h = p.h;
  shadow(ctx, w, h);
  const bodyTop = -h * 0.16;
  const bodyBot = h * 0.44;
  ctx.fillStyle = p.c1;
  ctx.beginPath();
  ctx.moveTo(-w * 0.34, bodyTop);
  ctx.lineTo(w * 0.34, bodyTop);
  ctx.lineTo(w * 0.24, bodyBot);
  ctx.lineTo(-w * 0.24, bodyBot);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = shade(p.c1, 0.22);
  ctx.beginPath();
  ctx.moveTo(w * 0.16, bodyTop);
  ctx.lineTo(w * 0.34, bodyTop);
  ctx.lineTo(w * 0.24, bodyBot);
  ctx.lineTo(w * 0.14, bodyBot);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = p.c2;
  ctx.fillRect(-w * 0.37, bodyTop - h * 0.07, w * 0.74, h * 0.09);
  ctx.fillStyle = NOON.soil;
  ctx.beginPath();
  ctx.ellipse(0, bodyTop - h * 0.035, w * 0.3, h * 0.035, 0, 0, Math.PI * 2);
  ctx.fill();
  leaves(ctx, w, h, p.c3, p.count || 3);
}

function seedTray(ctx, p) {
  const w = p.w;
  const h = p.h;
  shadow(ctx, w, h);
  ctx.fillStyle = p.c1;
  ctx.beginPath();
  ctx.moveTo(-w * 0.46, -h * 0.2);
  ctx.lineTo(w * 0.46, -h * 0.2);
  ctx.lineTo(w * 0.4, h * 0.42);
  ctx.lineTo(-w * 0.4, h * 0.42);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = NOON.soil;
  ctx.fillRect(-w * 0.42, -h * 0.18, w * 0.84, h * 0.12);
  const rows = p.count || 4;
  for (let i = 0; i < rows; i += 1) {
    const x = -w * 0.34 + (i * w * 0.68) / Math.max(1, rows - 1);
    ctx.strokeStyle = p.c3;
    ctx.lineWidth = Math.max(1.4, w * 0.016);
    ctx.beginPath();
    ctx.moveTo(x, -h * 0.16);
    ctx.quadraticCurveTo(x + w * 0.02, -h * 0.3, x + w * 0.05, -h * 0.34);
    ctx.stroke();
    ctx.fillStyle = NOON.leafB;
    ctx.beginPath();
    ctx.ellipse(x + w * 0.06, -h * 0.35, w * 0.05, h * 0.035, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function wateringCan(ctx, p) {
  const w = p.w;
  const h = p.h;
  shadow(ctx, w, h);
  ctx.fillStyle = p.c1;
  ctx.beginPath();
  ctx.moveTo(-w * 0.3, -h * 0.3);
  ctx.lineTo(w * 0.22, -h * 0.3);
  ctx.lineTo(w * 0.26, h * 0.28);
  ctx.lineTo(-w * 0.28, h * 0.28);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = p.c1;
  ctx.lineWidth = Math.max(2, w * 0.06);
  ctx.beginPath();
  ctx.moveTo(w * 0.2, -h * 0.16);
  ctx.quadraticCurveTo(w * 0.46, -h * 0.3, w * 0.5, -h * 0.36);
  ctx.stroke();
  ctx.fillStyle = p.c2;
  ctx.beginPath();
  ctx.ellipse(w * 0.52, -h * 0.38, w * 0.08, h * 0.06, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = p.c2;
  ctx.lineWidth = Math.max(2, w * 0.035);
  ctx.beginPath();
  ctx.arc(-w * 0.04, -h * 0.34, w * 0.18, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = shade(p.c1, 0.25);
  ctx.fillRect(-w * 0.32, -h * 0.34, w * 0.56, h * 0.06);
}

function crate(ctx, p) {
  const w = p.w;
  const h = p.h;
  shadow(ctx, w, h);
  ctx.fillStyle = p.c1;
  ctx.fillRect(-w * 0.44, -h * 0.36, w * 0.88, h * 0.78);
  ctx.fillStyle = shade(p.c1, 0.22);
  for (let i = 0; i < 3; i += 1) ctx.fillRect(-w * 0.44, -h * 0.3 + i * h * 0.24, w * 0.88, h * 0.05);
  ctx.strokeStyle = p.c2;
  ctx.lineWidth = Math.max(1.6, w * 0.03);
  ctx.beginPath();
  ctx.moveTo(-w * 0.34, h * 0.34);
  ctx.lineTo(w * 0.34, -h * 0.24);
  ctx.stroke();
  ctx.fillStyle = shade(p.c1, 0.32);
  ctx.fillRect(-w * 0.46, -h * 0.4, w * 0.92, h * 0.08);
}

function sack(ctx, p) {
  const w = p.w;
  const h = p.h;
  shadow(ctx, w, h);
  ctx.fillStyle = p.c1;
  ctx.beginPath();
  ctx.moveTo(-w * 0.3, -h * 0.3);
  ctx.quadraticCurveTo(-w * 0.5, h * 0.1, -w * 0.3, h * 0.42);
  ctx.lineTo(w * 0.3, h * 0.42);
  ctx.quadraticCurveTo(w * 0.5, h * 0.1, w * 0.3, -h * 0.3);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = shade(p.c1, 0.35);
  ctx.lineWidth = Math.max(1.6, w * 0.025);
  ctx.beginPath();
  ctx.moveTo(-w * 0.22, -h * 0.26);
  ctx.quadraticCurveTo(0, h * 0.02, w * 0.2, h * 0.3);
  ctx.stroke();
  ctx.fillStyle = p.c2;
  ctx.beginPath();
  ctx.ellipse(0, -h * 0.34, w * 0.2, h * 0.07, 0, 0, Math.PI * 2);
  ctx.fill();
}

function barrow(ctx, p) {
  const w = p.w;
  const h = p.h;
  shadow(ctx, w, h);
  ctx.fillStyle = p.c1;
  ctx.beginPath();
  ctx.moveTo(-w * 0.4, -h * 0.28);
  ctx.lineTo(w * 0.42, -h * 0.22);
  ctx.lineTo(w * 0.2, h * 0.16);
  ctx.lineTo(-w * 0.3, h * 0.12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = p.c2;
  ctx.lineWidth = Math.max(2, w * 0.035);
  ctx.beginPath();
  ctx.moveTo(w * 0.3, h * 0.02);
  ctx.lineTo(w * 0.52, h * 0.3);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(w * 0.16, h * 0.08);
  ctx.lineTo(w * 0.34, h * 0.32);
  ctx.stroke();
  ctx.fillStyle = NOON.ink;
  ctx.beginPath();
  ctx.arc(-w * 0.14, h * 0.34, w * 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = NOON.cream;
  ctx.beginPath();
  ctx.arc(-w * 0.14, h * 0.34, w * 0.05, 0, Math.PI * 2);
  ctx.fill();
}

function stool(ctx, p) {
  const w = p.w;
  const h = p.h;
  shadow(ctx, w, h);
  ctx.strokeStyle = p.c1;
  ctx.lineWidth = Math.max(2.4, w * 0.055);
  for (const lean of [-0.28, 0.02, 0.3]) {
    ctx.beginPath();
    ctx.moveTo(lean * w, -h * 0.12);
    ctx.lineTo(lean * w * 1.6, h * 0.46);
    ctx.stroke();
  }
  ctx.fillStyle = p.c2;
  ctx.beginPath();
  ctx.ellipse(0, -h * 0.16, w * 0.4, h * 0.13, 0, 0, Math.PI * 2);
  ctx.fill();
}

function broom(ctx, p) {
  const w = p.w;
  const h = p.h;
  shadow(ctx, w, h);
  ctx.strokeStyle = p.c1;
  ctx.lineWidth = Math.max(2, w * 0.04);
  ctx.beginPath();
  ctx.moveTo(w * 0.16, -h * 0.46);
  ctx.lineTo(-w * 0.1, h * 0.12);
  ctx.stroke();
  ctx.fillStyle = p.c2;
  ctx.beginPath();
  ctx.moveTo(-w * 0.16, h * 0.1);
  ctx.lineTo(w * 0.16, h * 0.06);
  ctx.lineTo(w * 0.3, h * 0.46);
  ctx.lineTo(-w * 0.3, h * 0.46);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = shade(p.c2, 0.3);
  ctx.lineWidth = 1;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * w * 0.05, h * 0.14);
    ctx.lineTo(i * w * 0.09, h * 0.44);
    ctx.stroke();
  }
}

function bucket(ctx, p) {
  const w = p.w;
  const h = p.h;
  shadow(ctx, w, h);
  ctx.fillStyle = p.c1;
  ctx.beginPath();
  ctx.moveTo(-w * 0.32, -h * 0.26);
  ctx.lineTo(w * 0.32, -h * 0.26);
  ctx.lineTo(w * 0.24, h * 0.34);
  ctx.lineTo(-w * 0.24, h * 0.34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = NOON.water;
  ctx.beginPath();
  ctx.ellipse(0, -h * 0.24, w * 0.29, h * 0.06, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = p.c2;
  ctx.lineWidth = Math.max(1.6, w * 0.035);
  ctx.beginPath();
  ctx.arc(0, -h * 0.24, w * 0.32, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
}

function gloves(ctx, p) {
  const w = p.w;
  const h = p.h;
  shadow(ctx, w, h);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * w * 0.16, 0);
    ctx.rotate(side * 0.22);
    ctx.fillStyle = p.c1;
    ctx.beginPath();
    ctx.moveTo(-w * 0.11, h * 0.3);
    ctx.lineTo(-w * 0.12, -h * 0.12);
    ctx.quadraticCurveTo(-w * 0.1, -h * 0.3, 0, -h * 0.3);
    ctx.quadraticCurveTo(w * 0.12, -h * 0.3, w * 0.11, -h * 0.1);
    ctx.lineTo(w * 0.1, h * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = shade(p.c1, 0.2);
    ctx.fillRect(-w * 0.12, h * 0.18, w * 0.24, h * 0.12);
    ctx.restore();
  }
}

function basket(ctx, p) {
  const w = p.w;
  const h = p.h;
  ctx.strokeStyle = p.c2;
  ctx.lineWidth = Math.max(1.6, w * 0.03);
  ctx.beginPath();
  ctx.moveTo(-w * 0.2, -h * 0.34);
  ctx.lineTo(-w * 0.1, -h * 0.46);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(w * 0.2, -h * 0.34);
  ctx.lineTo(w * 0.1, -h * 0.46);
  ctx.stroke();
  ctx.fillStyle = p.c1;
  ctx.beginPath();
  ctx.moveTo(-w * 0.4, -h * 0.28);
  ctx.lineTo(w * 0.4, -h * 0.28);
  ctx.lineTo(w * 0.26, h * 0.34);
  ctx.lineTo(-w * 0.26, h * 0.34);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = shade(p.c1, 0.28);
  ctx.lineWidth = 1.2;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-w * 0.4 + i * w * 0.2, -h * 0.26);
    ctx.lineTo(-w * 0.26 + i * w * 0.13, h * 0.32);
    ctx.stroke();
  }
  ctx.fillStyle = p.c3;
  for (let i = 0; i < (p.count || 3); i += 1) {
    ctx.beginPath();
    ctx.arc(-w * 0.16 + i * w * 0.16, -h * 0.32, w * 0.06, 0, Math.PI * 2);
    ctx.fill();
  }
}

function jar(ctx, p) {
  const w = p.w;
  const h = p.h;
  shadow(ctx, w, h);
  ctx.fillStyle = p.c3;
  ctx.beginPath();
  ctx.moveTo(-w * 0.24, -h * 0.02);
  ctx.lineTo(w * 0.24, -h * 0.02);
  ctx.lineTo(w * 0.24, h * 0.36);
  ctx.lineTo(-w * 0.24, h * 0.36);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(226, 243, 246, 0.55)';
  ctx.fillRect(-w * 0.26, -h * 0.14, w * 0.52, h * 0.52);
  ctx.strokeStyle = p.c1;
  ctx.lineWidth = Math.max(1.4, w * 0.03);
  ctx.strokeRect(-w * 0.26, -h * 0.14, w * 0.52, h * 0.52);
  ctx.fillStyle = p.c2;
  ctx.fillRect(-w * 0.28, -h * 0.24, w * 0.56, h * 0.1);
  ctx.fillStyle = 'rgba(255, 252, 240, 0.5)';
  ctx.fillRect(-w * 0.2, -h * 0.06, w * 0.06, h * 0.3);
}

function cage(ctx, p) {
  const w = p.w;
  const h = p.h;
  ctx.strokeStyle = p.c2;
  ctx.lineWidth = Math.max(1.6, w * 0.028);
  ctx.beginPath();
  ctx.moveTo(0, -h * 0.5);
  ctx.lineTo(0, -h * 0.36);
  ctx.stroke();
  ctx.fillStyle = shade(p.c1, 0.25);
  ctx.beginPath();
  ctx.ellipse(0, -h * 0.02, w * 0.32, h * 0.06, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = p.c1;
  ctx.lineWidth = Math.max(1.8, w * 0.035);
  ctx.beginPath();
  ctx.moveTo(-w * 0.3, -h * 0.02);
  ctx.lineTo(-w * 0.3, -h * 0.2);
  ctx.quadraticCurveTo(-w * 0.3, -h * 0.42, 0, -h * 0.42);
  ctx.quadraticCurveTo(w * 0.3, -h * 0.42, w * 0.3, -h * 0.2);
  ctx.lineTo(w * 0.3, -h * 0.02);
  ctx.stroke();
  ctx.lineWidth = 1;
  for (let i = -3; i <= 3; i += 1) {
    const x = i * w * 0.085;
    ctx.beginPath();
    ctx.moveTo(x, -h * 0.02);
    ctx.lineTo(x, -h * (0.34 + 0.1 * Math.cos(i * 0.6)));
    ctx.stroke();
  }
  ctx.fillStyle = p.c3;
  ctx.beginPath();
  ctx.ellipse(0, h * 0.06, w * 0.12, h * 0.09, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = p.c2;
  ctx.fillRect(-w * 0.09, -h * 0.06, w * 0.18, h * 0.03);
}

function lantern(ctx, p) {
  const w = p.w;
  const h = p.h;
  ctx.strokeStyle = p.c2;
  ctx.lineWidth = Math.max(1.6, w * 0.03);
  ctx.beginPath();
  ctx.moveTo(0, -h * 0.5);
  ctx.lineTo(0, -h * 0.38);
  ctx.stroke();
  ctx.fillStyle = p.c2;
  ctx.beginPath();
  ctx.moveTo(-w * 0.22, -h * 0.38);
  ctx.lineTo(w * 0.22, -h * 0.38);
  ctx.lineTo(w * 0.14, -h * 0.28);
  ctx.lineTo(-w * 0.14, -h * 0.28);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 246, 208, 0.92)';
  ctx.beginPath();
  ctx.moveTo(-w * 0.18, -h * 0.28);
  ctx.lineTo(w * 0.18, -h * 0.28);
  ctx.lineTo(w * 0.2, h * 0.22);
  ctx.lineTo(-w * 0.2, h * 0.22);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = p.c1;
  ctx.lineWidth = Math.max(1.4, w * 0.028);
  ctx.stroke();
  ctx.fillStyle = p.c2;
  ctx.fillRect(-w * 0.24, h * 0.2, w * 0.48, h * 0.1);
}

export const PAINTERS = {
  pot: clayPot,
  tray: seedTray,
  can: wateringCan,
  crate,
  sack,
  barrow,
  stool,
  broom,
  bucket,
  gloves,
  basket,
  jar,
  cage,
  lantern,
};

/**
 * Where each painted thing puts its foot, as a share of its box height below the box centre, so the
 * scene can stand it on a bench instead of guessing: measured from the painters themselves.
 */
export const FOOT = {
  pot: 0.6,
  tray: 0.6,
  can: 0.6,
  crate: 0.6,
  sack: 0.6,
  barrow: 0.6,
  stool: 0.6,
  broom: 0.6,
  bucket: 0.6,
  gloves: 0.6,
  basket: 0.33,
  jar: 0.6,
  cage: 0.15,
  lantern: 0.29,
};

/** The y a thing of this kind and height must have for its foot to rest on a surface. */
export function yOnSurface(kind, surfaceY, height) {
  return surfaceY - height * (FOOT[kind] ?? 0.6);
}

/** Paints one prop, box and effect already worked out by the scene. */
export function drawProp(ctx, prop) {
  const painter = PAINTERS[prop.kind];
  if (!painter) return;
  ctx.save();
  ctx.translate(prop.x, prop.y);
  if (prop.angle) {
    // A thing that leans leans about its own foot, so it still stands where it is stood.
    const pivot = prop.h * (FOOT[prop.kind] ?? 0.6);
    ctx.translate(0, pivot);
    ctx.rotate(prop.angle);
    ctx.translate(0, -pivot);
  }
  if (prop.flip) ctx.scale(-1, 1);
  if (prop.scale && prop.scale !== 1) ctx.scale(prop.scale, prop.scale);
  painter(ctx, prop);
  ctx.restore();
}

export const PROP_NAMES = {
  pot: 'a clay pot',
  tray: 'a seed tray',
  can: 'a watering can',
  crate: 'a crate',
  sack: 'a sack of compost',
  barrow: 'a barrow',
  stool: 'a stool',
  broom: 'a broom',
  bucket: 'a bucket',
  gloves: 'a pair of gloves',
  basket: 'a basket',
  jar: 'a seed jar',
  cage: 'a bird cage',
  lantern: 'a lantern',
};

/** The colours each kind is built from, at a hue, sat and light it is given. */
export function paintsFor(kind, hue) {
  const warm = mix(NOON.terracotta, `hsl(${hue} 55% 52%)`, 0.55);
  switch (kind) {
    case 'pot':
      return { c1: warm, c2: shade(warm, 0.18), c3: NOON.leafB };
    case 'tray':
      return { c1: NOON.benchWood, c2: NOON.soil, c3: NOON.leafA };
    case 'can':
      return { c1: `hsl(${hue} 38% 56%)`, c2: shade(`hsl(${hue} 38% 56%)`, 0.3) };
    case 'crate':
      return { c1: NOON.benchTop, c2: NOON.benchShade };
    case 'sack':
      return { c1: NOON.straw, c2: shade(NOON.straw, 0.25) };
    case 'barrow':
      return { c1: `hsl(${hue} 34% 52%)`, c2: NOON.benchShade };
    case 'stool':
      return { c1: NOON.benchShade, c2: NOON.benchTop };
    case 'broom':
      return { c1: NOON.benchShade, c2: NOON.straw };
    case 'bucket':
      return { c1: `hsl(${hue} 30% 62%)`, c2: shade(`hsl(${hue} 30% 62%)`, 0.28) };
    case 'gloves':
      return { c1: NOON.cloth };
    case 'basket':
      return { c1: NOON.straw, c2: NOON.benchShade, c3: mix(NOON.red, NOON.leafA, 0.4) };
    case 'jar':
      return { c1: NOON.brassDark, c2: NOON.brass, c3: `hsl(${hue} 48% 45%)` };
    case 'cage':
      return { c1: NOON.brass, c2: NOON.brassDark, c3: NOON.red };
    case 'lantern':
      return { c1: NOON.brassDark, c2: NOON.brass };
    default:
      return { c1: NOON.terracotta, c2: NOON.terracottaDark, c3: NOON.leafB };
  }
}
