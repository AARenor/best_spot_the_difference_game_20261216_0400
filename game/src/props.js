// Every object on the glasshouse bench, shelf and floor, painted from plain numbers.
import { NOON, mix } from './palette.js';

const TAU = Math.PI * 2;

// Shared drawing moves: a rounded rect path, a filled oval, a filled polygon, a stroke, a leaf.
function rounded(ctx, x, y, w, h, r) {
  const rad = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function box(ctx, x, y, w, h, r, colour) {
  rounded(ctx, x, y, w, h, r);
  ctx.fillStyle = colour;
  ctx.fill();
}

function oval(ctx, cx, cy, rx, ry, colour) {
  ctx.beginPath();
  ctx.ellipse(cx, cy, Math.max(0.5, Math.abs(rx)), Math.max(0.5, Math.abs(ry)), 0, 0, TAU);
  ctx.fillStyle = colour;
  ctx.fill();
}

function poly(ctx, points, colour) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = colour;
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, colour, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = colour;
  ctx.lineWidth = Math.max(0.7, width);
  ctx.lineCap = 'round';
  ctx.stroke();
}

function leaf(ctx, x, y, len, wide, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, len * 0.2);
  ctx.quadraticCurveTo(wide, -len * 0.12, 0, -len * 0.56);
  ctx.quadraticCurveTo(-wide, -len * 0.12, 0, len * 0.2);
  ctx.closePath();
  ctx.fillStyle = colour;
  ctx.fill();
  ctx.restore();
}

// Where each kind's foot rests, as a share of its box height below the box centre. Things that stand
// flat sit at 0.6; the short basket and the two brass pieces that hang from hooks sit higher.
export const FOOT = {
  pot: 0.6, tray: 0.6, can: 0.6, crate: 0.6, sack: 0.6, barrow: 0.6, stool: 0.6,
  broom: 0.6, bucket: 0.6, gloves: 0.6, basket: 0.33, jar: 0.6, cage: 0.15, lantern: 0.29,
};

const footOf = (kind) => FOOT[kind] ?? 0.6;

function shadow(ctx, prop) {
  const fy = footOf(prop.kind) * prop.h;
  const rx = prop.w * 0.45;
  const ry = Math.max(2, prop.w * 0.09);
  ctx.save();
  ctx.globalAlpha = 0.11;
  oval(ctx, 0, fy, rx * 1.12, ry * 1.3, NOON.ink);
  ctx.globalAlpha = 0.12;
  oval(ctx, 0, fy, rx * 0.7, ry * 0.75, NOON.ink);
  ctx.restore();
}

function paintPot(ctx, prop) {
  const { w, h, c1, c2, c3 } = prop;
  const fy = FOOT.pot * h;
  const rimY = fy - h * 0.44;
  shadow(ctx, prop);
  const leaves = Math.max(3, Math.min(5, (prop.count || 1) + 2));
  for (let i = 0; i < leaves; i++) {
    const spread = i / (leaves - 1) - 0.5;
    const angle = spread * 1.3 + (i % 2 ? 0.12 : -0.09);
    const len = h * (0.3 + ((i * 5) % 3) * 0.04);
    const sx = spread * w * 0.2;
    const tipX = sx + Math.sin(angle) * len * 0.6;
    const tipY = rimY - Math.cos(angle) * len * 0.6;
    line(ctx, sx, rimY + h * 0.02, tipX, tipY, NOON.leafB, w * 0.024);
    leaf(ctx, tipX, tipY, len, len * 0.34, angle, i % 2 ? NOON.leafA : NOON.leafC);
  }
  poly(ctx, [[-w * 0.35, rimY + h * 0.02], [w * 0.35, rimY + h * 0.02], [w * 0.24, fy], [-w * 0.24, fy]], c1);
  poly(ctx, [[w * 0.11, rimY + h * 0.02], [w * 0.35, rimY + h * 0.02], [w * 0.24, fy], [w * 0.12, fy]], c2);
  box(ctx, -w * 0.41, rimY - h * 0.05, w * 0.82, h * 0.09, h * 0.032, c3);
  box(ctx, -w * 0.4, rimY + h * 0.004, w * 0.8, h * 0.026, h * 0.013, c2);
  oval(ctx, 0, rimY - h * 0.013, w * 0.32, h * 0.022, NOON.soil);
}

function paintTray(ctx, prop) {
  const { w, h, c1, c2, c3 } = prop;
  const fy = FOOT.tray * h;
  const topY = fy - h * 0.42;
  const half = w * 0.47;
  shadow(ctx, prop);
  const cols = Math.max(3, Math.min(5, (prop.count || 1) + 2));
  for (let i = 0; i < cols; i++) {
    const sx = -w * 0.3 + (i / (cols - 1)) * w * 0.6;
    const stem = h * (0.14 + ((i * 3) % 2) * 0.03);
    line(ctx, sx, topY + h * 0.09, sx, topY - stem, NOON.leafB, w * 0.022);
    leaf(ctx, sx, topY - stem * 0.4, stem, stem * 0.42, -0.65, NOON.leafA);
    leaf(ctx, sx, topY - stem * 0.7, stem * 0.8, stem * 0.36, 0.7, NOON.leafC);
  }
  box(ctx, -half, topY, w * 0.94, fy - topY, h * 0.05, c1);
  box(ctx, -half + w * 0.03, topY + h * 0.03, w * 0.88, h * 0.17, h * 0.03, NOON.soil);
  line(ctx, -half + w * 0.02, topY + h * 0.37, half - w * 0.02, topY + h * 0.37, c2, h * 0.05);
  box(ctx, -half, topY - h * 0.05, w * 0.94, h * 0.09, h * 0.036, c3);
  line(ctx, -half * 0.9, fy - h * 0.02, half * 0.9, fy - h * 0.02, c2, h * 0.032);
}

function paintCan(ctx, prop) {
  const { w, h, c1, c2, c3 } = prop;
  const fy = FOOT.can * h;
  const bodyTop = fy - h * 0.5;
  const half = w * 0.24;
  shadow(ctx, prop);
  // The spout leans up and out from the body's waist, capped with its rose.
  poly(ctx, [[-half * 0.8, bodyTop + h * 0.22], [-half * 0.8, fy - h * 0.05],
    [-w * 0.47, fy - h * 0.82], [-w * 0.37, fy - h * 0.9]], c2);
  ctx.save();
  ctx.translate(-w * 0.4, fy - h * 0.84);
  ctx.rotate(-0.55);
  box(ctx, -w * 0.085, -h * 0.06, w * 0.17, h * 0.12, h * 0.03, c1);
  ctx.restore();
  poly(ctx, [[-half * 0.88, bodyTop], [half * 0.88, bodyTop], [half, fy], [-half, fy]], c1);
  poly(ctx, [[half * 0.22, bodyTop], [half * 0.88, bodyTop], [half, fy], [half * 0.24, fy]], c2);
  ctx.beginPath();
  ctx.moveTo(-half * 0.55, bodyTop);
  ctx.bezierCurveTo(-half * 0.8, bodyTop - h * 0.34, half * 1.02, bodyTop - h * 0.34, half * 0.82, bodyTop);
  ctx.strokeStyle = c2;
  ctx.lineWidth = Math.max(1.5, w * 0.05);
  ctx.lineCap = 'round';
  ctx.stroke();
  oval(ctx, 0, bodyTop, half * 0.88, h * 0.045, c2);
  oval(ctx, 0, bodyTop - h * 0.005, half * 0.7, h * 0.032, mix(c2, NOON.ink, 0.25));
  line(ctx, -half * 0.94, bodyTop + h * 0.22, half * 0.94, bodyTop + h * 0.22, c3, w * 0.022);
  ctx.save();
  ctx.globalAlpha = 0.35;
  line(ctx, -half * 0.55, bodyTop + h * 0.06, -half * 0.4, fy - h * 0.04, NOON.cream, w * 0.028);
  ctx.restore();
}

function paintCrate(ctx, prop) {
  const { w, h, c1, c2, c3 } = prop;
  const fy = FOOT.crate * h;
  const boxH = h * 0.46;
  const topY = fy - boxH;
  const half = w * 0.45;
  shadow(ctx, prop);
  box(ctx, -half, topY, w * 0.9, boxH, h * 0.03, c2);
  ctx.save();
  ctx.globalAlpha = 0.3;
  ctx.fillStyle = NOON.ink;
  ctx.fillRect(-half + 3, topY + 2, w * 0.9 - 6, boxH * 0.1);
  ctx.restore();
  // Four slats with the joints showing at each end.
  for (let i = 0; i < 4; i++) {
    box(ctx, -half + 3, topY + boxH * 0.15 + i * boxH * 0.21, w * 0.9 - 6, boxH * 0.15, 2, i % 2 ? c1 : mix(c1, c3, 0.22));
  }
  box(ctx, -half, topY, w * 0.09, boxH, 2, c2);
  box(ctx, half - w * 0.09, topY, w * 0.09, boxH, 2, c2);
  box(ctx, -half, topY - h * 0.04, w * 0.9, h * 0.07, h * 0.026, c3);
  ctx.save();
  ctx.globalAlpha = 0.4;
  for (let i = 0; i < 3; i++) {
    const ny = topY + boxH * (0.22 + i * 0.21);
    oval(ctx, -half + w * 0.045, ny, w * 0.013, w * 0.013, NOON.ink);
    oval(ctx, half - w * 0.045, ny, w * 0.013, w * 0.013, NOON.ink);
  }
  ctx.restore();
}

function paintSack(ctx, prop) {
  const { w, h, c1, c2, c3 } = prop;
  const fy = FOOT.sack * h;
  const neckY = fy - h * 0.48;
  shadow(ctx, prop);
  ctx.beginPath();
  ctx.moveTo(-w * 0.16, neckY);
  ctx.bezierCurveTo(-w * 0.48, neckY + h * 0.06, -w * 0.5, fy - h * 0.14, -w * 0.33, fy);
  ctx.quadraticCurveTo(0, fy + h * 0.035, w * 0.33, fy);
  ctx.bezierCurveTo(w * 0.5, fy - h * 0.14, w * 0.46, neckY + h * 0.06, w * 0.16, neckY);
  ctx.closePath();
  ctx.fillStyle = c1;
  ctx.fill();
  // The folded mouth of the sack, paler where the cloth turns over.
  poly(ctx, [[-w * 0.17, neckY + h * 0.01], [-w * 0.26, neckY - h * 0.09], [-w * 0.04, neckY - h * 0.03],
    [-w * 0.01, neckY - h * 0.12], [w * 0.22, neckY - h * 0.04], [w * 0.17, neckY + h * 0.01]], mix(c1, NOON.cream, 0.35));
  ctx.save();
  ctx.globalAlpha = 0.5;
  line(ctx, -w * 0.24, neckY + h * 0.16, -w * 0.3, fy - h * 0.1, c2, w * 0.02);
  line(ctx, w * 0.25, neckY + h * 0.18, w * 0.3, fy - h * 0.08, c2, w * 0.02);
  ctx.restore();
  box(ctx, -w * 0.2, neckY - h * 0.012, w * 0.4, h * 0.06, h * 0.026, c2);
  ctx.beginPath();
  ctx.moveTo(-w * 0.18, neckY);
  ctx.quadraticCurveTo(-w * 0.3, neckY + h * 0.04, -w * 0.24, neckY + h * 0.08);
  ctx.moveTo(w * 0.18, neckY);
  ctx.quadraticCurveTo(w * 0.32, neckY + h * 0.02, w * 0.27, neckY + h * 0.07);
  ctx.strokeStyle = c3;
  ctx.lineWidth = Math.max(1, w * 0.028);
  ctx.stroke();
  box(ctx, -w * 0.17, fy - h * 0.3, w * 0.34, h * 0.15, 2, NOON.cream);
  line(ctx, -w * 0.12, fy - h * 0.245, w * 0.1, fy - h * 0.245, c2, w * 0.016);
  line(ctx, -w * 0.12, fy - h * 0.205, w * 0.05, fy - h * 0.205, c2, w * 0.016);
}

function paintBarrow(ctx, prop) {
  const { w, h, c1, c2, c3 } = prop;
  const fy = FOOT.barrow * h;
  const wheelR = h * 0.2;
  const wx = w * 0.29;
  const wy = fy - wheelR;
  shadow(ctx, prop);
  line(ctx, -w * 0.06, fy - h * 0.52, -w * 0.48, fy - h * 0.74, c3, w * 0.045);
  line(ctx, -w * 0.08, fy - h * 0.45, -w * 0.48, fy - h * 0.64, c2, w * 0.05);
  line(ctx, -w * 0.14, fy - h * 0.4, -w * 0.2, fy, c2, w * 0.045);
  oval(ctx, wx, wy, wheelR, wheelR, c2);
  ctx.beginPath();
  ctx.arc(wx, wy, wheelR * 0.72, 0, TAU);
  ctx.strokeStyle = c1;
  ctx.lineWidth = Math.max(1, w * 0.028);
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI;
    line(ctx, wx - Math.cos(a) * wheelR * 0.65, wy - Math.sin(a) * wheelR * 0.65,
      wx + Math.cos(a) * wheelR * 0.65, wy + Math.sin(a) * wheelR * 0.65, c3, w * 0.018);
  }
  oval(ctx, wx, wy, wheelR * 0.22, wheelR * 0.22, c3);
  poly(ctx, [[-w * 0.4, fy - h * 0.84], [w * 0.16, fy - h * 0.74],
    [w * 0.24, fy - h * 0.38], [-w * 0.32, fy - h * 0.42]], c1);
  poly(ctx, [[-w * 0.4, fy - h * 0.84], [w * 0.16, fy - h * 0.74],
    [w * 0.15, fy - h * 0.63], [-w * 0.38, fy - h * 0.73]], c3);
  line(ctx, -w * 0.34, fy - h * 0.4, w * 0.24, fy - h * 0.36, c2, w * 0.024);
  oval(ctx, -w * 0.47, fy - h * 0.75, w * 0.035, w * 0.035, c2);
}

function paintStool(ctx, prop) {
  const { w, h, c1, c2, c3 } = prop;
  const fy = FOOT.stool * h;
  const seatY = fy - h * 0.5;
  shadow(ctx, prop);
  line(ctx, 0, seatY, w * 0.02, fy, c2, w * 0.065);
  line(ctx, -w * 0.19, seatY + h * 0.04, -w * 0.34, fy, c1, w * 0.07);
  line(ctx, w * 0.19, seatY + h * 0.04, w * 0.34, fy, c1, w * 0.07);
  line(ctx, -w * 0.26, fy - h * 0.22, w * 0.26, fy - h * 0.22, c2, w * 0.042);
  oval(ctx, 0, seatY + h * 0.015, w * 0.43, h * 0.085, c2);
  oval(ctx, 0, seatY, w * 0.43, h * 0.085, c1);
  ctx.save();
  ctx.globalAlpha = 0.45;
  ctx.beginPath();
  ctx.ellipse(-w * 0.06, seatY - h * 0.022, w * 0.27, h * 0.04, -0.1, 0, TAU);
  ctx.strokeStyle = c3;
  ctx.lineWidth = Math.max(1, w * 0.024);
  ctx.stroke();
  ctx.restore();
}

function paintBroom(ctx, prop) {
  const { w, h, c1, c2, c3 } = prop;
  const fy = FOOT.broom * h;
  const headTop = fy - h * 0.24;
  shadow(ctx, prop);
  poly(ctx, [[w * 0.12, headTop], [w * 0.34, headTop - h * 0.01], [w * 0.52, fy], [-w * 0.1, fy]], c3);
  ctx.save();
  ctx.globalAlpha = 0.45;
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    line(ctx, w * (0.14 + t * 0.16), headTop + h * 0.015, w * (-0.06 + t * 0.54), fy - h * 0.01, c2, w * 0.016);
  }
  ctx.restore();
  // The handle leans well past the frame edge so the broom reads as a broom, not a post.
  line(ctx, w * 0.22, headTop, -w * 0.26, fy - h * 0.98, c1, w * 0.09);
  line(ctx, w * 0.15, headTop + h * 0.015, w * 0.28, headTop + h * 0.015, c2, w * 0.075);
  oval(ctx, -w * 0.27, fy - h * 0.98, w * 0.06, w * 0.06, c3);
}

function paintBucket(ctx, prop) {
  const { w, h, c1, c2, c3 } = prop;
  const fy = FOOT.bucket * h;
  const topY = fy - h * 0.5;
  const top = w * 0.39;
  const bot = w * 0.29;
  shadow(ctx, prop);
  poly(ctx, [[-top, topY], [top, topY], [bot, fy], [-bot, fy]], c1);
  poly(ctx, [[top * 0.2, topY], [top, topY], [bot, fy], [bot * 0.2, fy]], c2);
  oval(ctx, 0, topY, top, h * 0.055, c2);
  oval(ctx, 0, topY, top * 0.8, h * 0.042, NOON.water);
  oval(ctx, -top * 0.1, topY - h * 0.006, top * 0.4, h * 0.016, mix(NOON.water, NOON.cream, 0.5));
  line(ctx, -bot * 0.95, fy - h * 0.1, bot * 0.95, fy - h * 0.1, c3, w * 0.022);
  ctx.beginPath();
  ctx.ellipse(0, topY, top * 0.94, h * 0.16, 0, Math.PI, 0);
  ctx.strokeStyle = c2;
  ctx.lineWidth = Math.max(1.2, w * 0.03);
  ctx.stroke();
}

function glove(ctx, x, y, size, angle, c1, c2, c3) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(size, size);
  box(ctx, -9, 8, 18, 9, 3, c3);
  box(ctx, -10, -7, 20, 17, 7, c1);
  for (let i = 0; i < 4; i++) box(ctx, -10 + i * 5, -14, 4.6, 10, 2.2, c1);
  ctx.save();
  ctx.translate(-9, -1);
  ctx.rotate(-0.7);
  box(ctx, -2, -3, 9, 5, 2.5, c1);
  ctx.restore();
  ctx.strokeStyle = c2;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-10, 8);
  ctx.lineTo(10, 8);
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-8.8 + i * 5, -6);
    ctx.lineTo(-8.8 + i * 5, -2);
    ctx.stroke();
  }
  ctx.restore();
}

function paintGloves(ctx, prop) {
  const fy = FOOT.gloves * prop.h;
  const size = Math.min(prop.w / 44, prop.h / 34);
  shadow(ctx, prop);
  glove(ctx, -prop.w * 0.21, fy - 17.5 * size, size, -0.26, prop.c1, prop.c2, prop.c3);
  glove(ctx, prop.w * 0.21, fy - 17 * size, size, 0.3, prop.c1, prop.c2, prop.c3);
}

function paintBasket(ctx, prop) {
  const { w, h, c1, c2, c3 } = prop;
  const fy = FOOT.basket * h;
  const topY = fy - h * 0.36;
  const top = w * 0.4;
  const bot = w * 0.27;
  const fruit = Math.max(3, Math.min(5, (prop.count || 1) + 2));
  const tones = [NOON.red, NOON.straw, NOON.leafA];
  shadow(ctx, prop);
  for (let i = 0; i < fruit; i++) {
    const fx = -top * 0.62 + (i / (fruit - 1)) * top * 1.24;
    const rad = w * (0.1 + (i % 2) * 0.022);
    oval(ctx, fx, topY - rad * 0.5, rad, rad, tones[i % tones.length]);
    line(ctx, fx, topY - rad * 1.25, fx + rad * 0.3, topY - rad * 1.5, NOON.leafB, w * 0.016);
  }
  poly(ctx, [[-top, topY], [top, topY], [bot, fy], [-bot, fy]], c1);
  ctx.save();
  ctx.globalAlpha = 0.4;
  for (let i = 1; i <= 3; i++) {
    const t = i / 4;
    const halfW = top + (bot - top) * t;
    line(ctx, -halfW, topY + (fy - topY) * t, halfW, topY + (fy - topY) * t, c2, h * 0.022);
  }
  for (let i = -2; i <= 2; i++) line(ctx, i * w * 0.11, topY + h * 0.015, i * w * 0.08, fy - h * 0.008, c2, h * 0.018);
  ctx.restore();
  box(ctx, -top - 1, topY - h * 0.03, top * 2 + 2, h * 0.06, h * 0.026, c3);
  ctx.beginPath();
  ctx.ellipse(0, topY, top * 0.78, h * 0.17, 0, Math.PI, 0);
  ctx.strokeStyle = c2;
  ctx.lineWidth = Math.max(1.2, w * 0.032);
  ctx.stroke();
}

function paintJar(ctx, prop) {
  const { w, h, c1, c2, c3 } = prop;
  const fy = FOOT.jar * h;
  const topY = fy - h * 0.44;
  shadow(ctx, prop);
  ctx.save();
  ctx.globalAlpha = 0.5;
  box(ctx, -w * 0.31, topY, w * 0.62, fy - topY, w * 0.12, c1);
  ctx.restore();
  oval(ctx, -w * 0.06, fy - h * 0.05, w * 0.22, h * 0.05, mix(NOON.soil, c3, 0.35));
  for (let i = 0; i < 7; i++) {
    oval(ctx, -w * 0.17 + (((i * 37) % 11) / 10) * w * 0.34, fy - h * 0.02 - ((i * 13) % 4) * h * 0.012,
      w * 0.022, h * 0.01, i % 2 ? c3 : NOON.straw);
  }
  ctx.beginPath();
  rounded(ctx, -w * 0.31, topY, w * 0.62, fy - topY, w * 0.12);
  ctx.strokeStyle = c2;
  ctx.lineWidth = Math.max(1, w * 0.024);
  ctx.stroke();
  ctx.save();
  ctx.globalAlpha = 0.6;
  line(ctx, -w * 0.2, topY + h * 0.04, -w * 0.2, fy - h * 0.08, NOON.cream, w * 0.038);
  ctx.restore();
  box(ctx, -w * 0.34, topY - h * 0.11, w * 0.68, h * 0.09, h * 0.024, c3);
  box(ctx, -w * 0.2, topY - h * 0.17, w * 0.4, h * 0.06, h * 0.02, c2);
  oval(ctx, 0, topY - h * 0.17, w * 0.1, h * 0.018, NOON.brass);
}

function paintCage(ctx, prop) {
  const { w, h, c1, c2, c3 } = prop;
  const fy = FOOT.cage * h;
  const baseY = fy - h * 0.09;
  const side = w * 0.3;
  const shoulder = baseY - h * 0.28;
  const apex = baseY - h * 0.56;
  shadow(ctx, prop);
  ctx.save();
  ctx.globalAlpha = 0.25;
  box(ctx, -side, baseY - h * 0.01, w * 0.6, h * 0.1, h * 0.02, c1);
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(-side, baseY);
  ctx.lineTo(-side, shoulder);
  ctx.quadraticCurveTo(-side, apex + h * 0.02, 0, apex);
  ctx.quadraticCurveTo(side, apex + h * 0.02, side, shoulder);
  ctx.lineTo(side, baseY);
  ctx.strokeStyle = c2;
  ctx.lineWidth = Math.max(1.2, w * 0.038);
  ctx.stroke();
  ctx.save();
  ctx.globalAlpha = 0.7;
  for (let i = -2; i <= 2; i++) {
    if (i === 0) continue;
    const bx = (i / 2) * side * 0.92;
    line(ctx, bx * 0.7, baseY, bx, apex + Math.abs(i / 2) * h * 0.16 + h * 0.015, c1, w * 0.02);
  }
  line(ctx, 0, baseY, 0, apex + h * 0.01, c1, w * 0.02);
  for (const [ringY, ringHalf] of [[baseY - h * 0.12, side * 0.96], [baseY - h * 0.22, side * 0.72]]) {
    ctx.beginPath();
    ctx.ellipse(0, ringY, ringHalf, h * 0.028, 0, 0, Math.PI);
    ctx.strokeStyle = c1;
    ctx.lineWidth = Math.max(0.8, w * 0.016);
    ctx.stroke();
  }
  ctx.restore();
  ctx.beginPath();
  ctx.arc(0, apex - h * 0.03, w * 0.055, 0.1, Math.PI - 0.1);
  ctx.strokeStyle = NOON.brass;
  ctx.lineWidth = Math.max(1, w * 0.022);
  ctx.stroke();
  line(ctx, -side * 0.62, baseY - h * 0.14, side * 0.62, baseY - h * 0.14, NOON.straw, w * 0.026);
  // A small bird perched with its back to us, tail down the left of the perch.
  const bx = w * 0.02;
  const by = baseY - h * 0.2;
  oval(ctx, bx - w * 0.06, by - h * 0.02, w * 0.12, h * 0.06, NOON.red);
  poly(ctx, [[bx - w * 0.17, by - h * 0.01], [bx - w * 0.27, by - h * 0.05], [bx - w * 0.18, by + h * 0.02]], c3);
  oval(ctx, bx + w * 0.07, by - h * 0.045, w * 0.065, h * 0.04, NOON.red);
  poly(ctx, [[bx + w * 0.12, by - h * 0.045], [bx + w * 0.18, by - h * 0.032], [bx + w * 0.12, by - h * 0.018]], NOON.brass);
  oval(ctx, bx + w * 0.085, by - h * 0.05, w * 0.011, w * 0.011, NOON.ink);
  box(ctx, -w * 0.34, baseY, w * 0.68, h * 0.09, h * 0.028, c1);
  line(ctx, -w * 0.3, baseY + h * 0.07, w * 0.3, baseY + h * 0.07, c2, w * 0.018);
}

function paintLantern(ctx, prop) {
  const { w, h, c1, c2, c3 } = prop;
  const fy = FOOT.lantern * h;
  const baseY = fy - h * 0.07;
  const topY = fy - h * 0.44;
  shadow(ctx, prop);
  ctx.beginPath();
  ctx.arc(0, topY - h * 0.12, w * 0.055, 0, TAU);
  ctx.strokeStyle = c2;
  ctx.lineWidth = Math.max(1, w * 0.03);
  ctx.stroke();
  poly(ctx, [[-w * 0.32, topY], [w * 0.32, topY], [w * 0.13, topY - h * 0.09], [-w * 0.13, topY - h * 0.09]], c1);
  poly(ctx, [[-w * 0.26, baseY], [w * 0.26, baseY], [w * 0.26, topY + h * 0.01], [-w * 0.26, topY + h * 0.01]], c3);
  ctx.save();
  ctx.globalAlpha = 0.35;
  oval(ctx, 0, (baseY + topY) / 2, w * 0.23, h * 0.16, NOON.straw);
  ctx.restore();
  oval(ctx, 0, (baseY + topY) / 2 + h * 0.02, w * 0.045, h * 0.07, NOON.cream);
  oval(ctx, 0, (baseY + topY) / 2 + h * 0.04, w * 0.026, h * 0.045, c3);
  line(ctx, -w * 0.26, topY, -w * 0.26, baseY, c2, w * 0.026);
  line(ctx, w * 0.26, topY, w * 0.26, baseY, c2, w * 0.026);
  box(ctx, -w * 0.34, baseY, w * 0.68, h * 0.09, h * 0.028, c1);
  box(ctx, -w * 0.3, baseY + h * 0.045, w * 0.6, h * 0.045, h * 0.018, c2);
  box(ctx, -w * 0.15, topY - h * 0.18, w * 0.3, h * 0.08, h * 0.026, c2);
}

export const PAINTERS = {
  pot: paintPot,
  tray: paintTray,
  can: paintCan,
  crate: paintCrate,
  sack: paintSack,
  barrow: paintBarrow,
  stool: paintStool,
  broom: paintBroom,
  bucket: paintBucket,
  gloves: paintGloves,
  basket: paintBasket,
  jar: paintJar,
  cage: paintCage,
  lantern: paintLantern,
};

export const PROP_NAMES = {
  pot: 'a clay pot',
  tray: 'a seed tray',
  can: 'a watering can',
  crate: 'a slatted crate',
  sack: 'a sack of compost',
  barrow: 'a wheelbarrow',
  stool: 'a three-legged stool',
  broom: 'a broom',
  bucket: 'a metal bucket',
  gloves: 'a pair of gardening gloves',
  basket: 'a basket of fruit',
  jar: 'a glass seed jar',
  cage: 'a wire bird cage',
  lantern: 'a brass lantern',
};

// Each kind keeps its own clay, deal, verdigris or brass, and the sweep's hue only leans those
// colours its way: a green sweep turns the pots mossy, it does not paint the whole bench green.
const PAINT_SET = {
  pot: { h: 16, s: 42, l: 62, d: 48, a: 96, as: 34, al: 64 },
  tray: { h: 30, s: 30, l: 58, d: 44, a: 96, as: 32, al: 60 },
  can: { h: 168, s: 30, l: 60, d: 46, a: 44, as: 34, al: 66 },
  crate: { h: 34, s: 34, l: 62, d: 48, a: 30, as: 22, al: 74 },
  sack: { h: 42, s: 30, l: 66, d: 52, a: 28, as: 26, al: 74 },
  barrow: { h: 18, s: 36, l: 58, d: 44, a: 168, as: 20, al: 60 },
  stool: { h: 22, s: 32, l: 54, d: 40, a: 22, as: 20, al: 70 },
  broom: { h: 40, s: 34, l: 62, d: 46, a: 34, as: 40, al: 58 },
  bucket: { h: 176, s: 24, l: 70, d: 54, a: 176, as: 16, al: 58 },
  gloves: { h: 36, s: 26, l: 78, d: 62, a: 176, as: 16, al: 60 },
  basket: { h: 36, s: 36, l: 60, d: 46, a: 12, as: 40, al: 56 },
  jar: { h: 170, s: 26, l: 84, d: 70, a: 44, as: 44, al: 55 },
  cage: { h: 44, s: 26, l: 62, d: 46, a: 8, as: 44, al: 58 },
  lantern: { h: 44, s: 42, l: 58, d: 42, a: 44, as: 50, al: 80 },
};

// Rotating a hue toward another one along the shorter arc, so a green sweep never jumps the long
// way round through red to reach a pot's clay.
function towardHue(from, to, share) {
  const delta = (((to - from) % 360) + 540) % 360 - 180;
  return (((from + delta * share) % 360) + 360) % 360;
}

function hslHex(hue, sat, light) {
  const h = (((hue % 360) + 360) % 360) / 360;
  const s = Math.max(0, Math.min(1, sat / 100));
  const l = Math.max(0, Math.min(1, light / 100));
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const channel = (t) => {
    let u = t;
    if (u < 0) u += 1;
    if (u > 1) u -= 1;
    if (u < 1 / 6) return p + (q - p) * 6 * u;
    if (u < 1 / 2) return q;
    if (u < 2 / 3) return p + (q - p) * (2 / 3 - u) * 6;
    return p;
  };
  const byte = (v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0');
  return `#${byte(channel(h + 1 / 3))}${byte(channel(h))}${byte(channel(h - 1 / 3))}`;
}

export function paintsFor(kind, hue) {
  const base = PAINT_SET[kind] || PAINT_SET.pot;
  const sweep = Number.isFinite(hue) ? hue : 24;
  const body = towardHue(base.h, sweep, 0.6);
  return {
    c1: hslHex(body, base.s, base.l),
    c2: hslHex(body, base.s + 6, base.d),
    c3: hslHex(towardHue(base.a, sweep, 0.15), base.as, base.al),
  };
}

export function yOnSurface(kind, surfaceY, height) {
  return surfaceY - footOf(kind) * height;
}

export function drawProp(ctx, prop) {
  const painter = PAINTERS[prop.kind] || PAINTERS.pot;
  const foot = footOf(prop.kind) * prop.h;
  ctx.save();
  ctx.translate(prop.x, prop.y);
  if (prop.angle) {
    // A thing that leans leans about its own foot, so it still stands where it is stood.
    ctx.translate(0, foot);
    ctx.rotate(prop.angle);
    ctx.translate(0, -foot);
  }
  if (prop.flip) ctx.scale(-1, 1);
  if (prop.scale && prop.scale !== 1) ctx.scale(prop.scale, prop.scale);
  painter(ctx, prop);
  ctx.restore();
}
