// scene.js — the harbour market at first light, drawn once by hand, printed twice.
// Every changeable object paints inside a box, so a resized or shifted print still reads.

export const ART = { w: 900, h: 660 };

const TAU = Math.PI * 2;

function roundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/** A stable coin toss for an object's id, so a resize is always the same size. */
function hashOf(id) {
  let h = 0;
  for (let i = 0; i < id.length; i += 1) h = (h * 31 + id.charCodeAt(i)) % 9973;
  return h;
}

function bigger(id) {
  return hashOf(id) % 2 === 0;
}

// ------------------------------------------------------------------ painters

function paintMoon(ctx, o, alt) {
  const cx = o.x + o.w / 2;
  const cy = o.y + o.h / 2;
  const r = o.w * 0.34;
  const glow = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, o.w * 0.75);
  glow.addColorStop(0, alt ? 'rgba(120, 226, 236, 0.5)' : 'rgba(255, 244, 214, 0.42)');
  glow.addColorStop(1, 'rgba(255, 240, 200, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, o.w * 0.75, 0, TAU);
  ctx.fill();
  ctx.fillStyle = alt ? '#8ee9f2' : '#fdf3d2';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, TAU, false);
  ctx.arc(cx + r * 0.5, cy - r * 0.22, r * 0.93, 0, TAU, true);
  ctx.fill();
}

function paintGull(ctx, o, alt) {
  ctx.strokeStyle = alt ? '#ffd9a0' : '#f6fbff';
  ctx.lineWidth = Math.max(2.5, o.h * 0.24);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(o.x, o.y + o.h * 0.72);
  ctx.quadraticCurveTo(o.x + o.w * 0.24, o.y + o.h * 0.02, o.x + o.w * 0.5, o.y + o.h * 0.6);
  ctx.quadraticCurveTo(o.x + o.w * 0.76, o.y + o.h * 0.02, o.x + o.w, o.y + o.h * 0.72);
  ctx.stroke();
}

function paintLighthouse(ctx, o, alt) {
  const baseY = o.y + o.h;
  const cx = o.x + o.w / 2;
  ctx.fillStyle = alt ? '#2b4d63' : '#3a3b52';
  ctx.beginPath();
  ctx.ellipse(cx, baseY - o.h * 0.04, o.w * 0.5, o.h * 0.075, 0, 0, TAU);
  ctx.fill();
  const towerW = o.w * 0.56;
  const topY = o.y + o.h * 0.2;
  const body = alt ? '#f0e0c4' : '#fbf3e2';
  const band = alt ? '#c2574b' : '#d64a3f';
  ctx.beginPath();
  ctx.moveTo(cx - towerW / 2, baseY - o.h * 0.06);
  ctx.lineTo(cx - towerW * 0.33, topY);
  ctx.lineTo(cx + towerW * 0.33, topY);
  ctx.lineTo(cx + towerW / 2, baseY - o.h * 0.06);
  ctx.closePath();
  ctx.fillStyle = body;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = band;
  for (let i = 0; i < 3; i += 1) {
    ctx.fillRect(o.x, topY + (o.h * 0.18) * (i + 0.6) + i * o.h * 0.07, o.w, o.h * 0.055);
  }
  ctx.restore();
  ctx.fillStyle = alt ? '#16303d' : '#22283a';
  ctx.fillRect(cx - towerW * 0.44, topY - o.h * 0.075, towerW * 0.88, o.h * 0.075);
  const lampGlow = ctx.createRadialGradient(cx, topY - o.h * 0.13, 1, cx, topY - o.h * 0.13, o.w * 0.42);
  lampGlow.addColorStop(0, alt ? 'rgba(150, 240, 250, 0.95)' : 'rgba(255, 232, 150, 0.95)');
  lampGlow.addColorStop(1, 'rgba(255, 226, 140, 0)');
  ctx.fillStyle = lampGlow;
  ctx.beginPath();
  ctx.arc(cx, topY - o.h * 0.13, o.w * 0.42, 0, TAU);
  ctx.fill();
  ctx.fillStyle = alt ? '#bff6ff' : '#ffe9a8';
  ctx.beginPath();
  ctx.arc(cx, topY - o.h * 0.13, o.w * 0.09, 0, TAU);
  ctx.fill();
}

function paintSailingBoat(ctx, o, alt) {
  const hullTop = o.y + o.h * 0.74;
  const mastX = o.x + o.w * 0.46;
  const sail = alt ? '#f3b48a' : '#fdf8ec';
  const sail2 = alt ? '#d9755a' : '#f0d9ac';
  ctx.strokeStyle = alt ? '#5a3626' : '#4a3b2a';
  ctx.lineWidth = Math.max(2, o.w * 0.022);
  ctx.beginPath();
  ctx.moveTo(mastX, o.y + o.h * 0.06);
  ctx.lineTo(mastX, hullTop);
  ctx.stroke();
  ctx.fillStyle = sail;
  ctx.beginPath();
  ctx.moveTo(mastX + o.w * 0.03, o.y + o.h * 0.08);
  ctx.lineTo(mastX + o.w * 0.03, hullTop - o.h * 0.07);
  ctx.quadraticCurveTo(mastX + o.w * 0.36, hullTop - o.h * 0.24, mastX + o.w * 0.4, hullTop - o.h * 0.06);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = sail2;
  ctx.beginPath();
  ctx.moveTo(mastX - o.w * 0.03, o.y + o.h * 0.24);
  ctx.lineTo(mastX - o.w * 0.03, hullTop - o.h * 0.06);
  ctx.lineTo(mastX - o.w * 0.3, hullTop - o.h * 0.06);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = alt ? '#8d4a3a' : '#2f4a63';
  ctx.beginPath();
  ctx.moveTo(o.x, hullTop);
  ctx.lineTo(o.x + o.w, hullTop);
  ctx.quadraticCurveTo(o.x + o.w * 0.78, o.y + o.h, o.x + o.w * 0.5, o.y + o.h);
  ctx.quadraticCurveTo(o.x + o.w * 0.2, o.y + o.h, o.x, hullTop);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = alt ? '#f0c9a0' : '#cfe0ea';
  ctx.fillRect(o.x + o.w * 0.06, hullTop + o.h * 0.045, o.w * 0.88, Math.max(2, o.h * 0.035));
}

function paintSkiff(ctx, o, alt) {
  const deck = o.y + o.h * 0.34;
  ctx.fillStyle = alt ? '#3f7d5f' : '#c9772f';
  ctx.beginPath();
  ctx.moveTo(o.x, deck);
  ctx.lineTo(o.x + o.w, deck);
  ctx.quadraticCurveTo(o.x + o.w * 0.74, o.y + o.h, o.x + o.w * 0.44, o.y + o.h * 0.94);
  ctx.quadraticCurveTo(o.x + o.w * 0.12, o.y + o.h * 0.9, o.x, deck);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = alt ? '#8fd0aa' : '#f0b96b';
  ctx.fillRect(o.x + o.w * 0.08, deck, o.w * 0.84, Math.max(2.5, o.h * 0.09));
  ctx.strokeStyle = alt ? '#23513c' : '#8a4a1c';
  ctx.lineWidth = Math.max(2, o.h * 0.06);
  ctx.beginPath();
  ctx.moveTo(o.x + o.w * 0.2, deck + o.h * 0.1);
  ctx.lineTo(o.x + o.w * 1.06, o.y + o.h * 0.03);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(o.x + o.w * 0.34, o.y + o.h * 0.06);
  ctx.lineTo(o.x + o.w * 0.06, o.y + o.h * 0.1);
  ctx.stroke();
}

function paintBunting(ctx, o, alt) {
  ctx.strokeStyle = alt ? '#5c6f8a' : '#4b3f36';
  ctx.lineWidth = Math.max(1.6, o.h * 0.05);
  ctx.beginPath();
  ctx.moveTo(o.x, o.y + o.h * 0.1);
  ctx.quadraticCurveTo(o.x + o.w * 0.5, o.y + o.h * 0.52, o.x + o.w, o.y + o.h * 0.1);
  ctx.stroke();
  const flags = alt ? ['#7fd4c1', '#f2e7a2', '#9fb4e8', '#f4b8c8'] : ['#e2553f', '#f6c860', '#3f88c5', '#f2f0e4'];
  const count = 7;
  for (let i = 0; i < count; i += 1) {
    const t = (i + 0.5) / count;
    const px = o.x + o.w * t;
    const sag = Math.sin(Math.PI * t);
    const py = o.y + o.h * (0.1 + 0.42 * sag * 0.9);
    const fw = o.w * 0.075;
    const fh = o.h * (0.42 + 0.16 * sag);
    ctx.fillStyle = flags[i % flags.length];
    ctx.beginPath();
    ctx.moveTo(px - fw, py);
    ctx.lineTo(px + fw, py);
    ctx.lineTo(px, py + fh);
    ctx.closePath();
    ctx.fill();
  }
}

function paintAwning(ctx, o, alt) {
  const stripeA = alt ? '#2f8f88' : '#c8452f';
  const stripeB = alt ? '#e8f4ec' : '#f6ecd6';
  ctx.beginPath();
  ctx.moveTo(o.x, o.y + o.h * 0.62);
  ctx.quadraticCurveTo(o.x + o.w / 2, o.y - o.h * 0.1, o.x + o.w, o.y + o.h * 0.62);
  ctx.lineTo(o.x + o.w, o.y + o.h * 0.86);
  ctx.lineTo(o.x, o.y + o.h * 0.86);
  ctx.closePath();
  ctx.fillStyle = stripeB;
  ctx.fill();
  ctx.save();
  ctx.clip();
  const stripes = 6;
  for (let i = 0; i < stripes; i += 1) {
    if (i % 2) continue;
    ctx.fillStyle = stripeA;
    ctx.fillRect(o.x + (o.w / stripes) * i, o.y - o.h * 0.2, o.w / stripes, o.h * 1.3);
  }
  ctx.restore();
  const scallops = 6;
  for (let i = 0; i < scallops; i += 1) {
    const sx = o.x + (o.w / scallops) * i;
    ctx.fillStyle = i % 2 ? stripeB : stripeA;
    ctx.beginPath();
    ctx.arc(sx + o.w / scallops / 2, o.y + o.h * 0.86, o.w / scallops / 2, 0, Math.PI);
    ctx.fill();
  }
  ctx.strokeStyle = alt ? 'rgba(10, 40, 38, 0.5)' : 'rgba(60, 24, 14, 0.45)';
  ctx.lineWidth = Math.max(1.4, o.h * 0.03);
  ctx.beginPath();
  ctx.moveTo(o.x, o.y + o.h * 0.62);
  ctx.quadraticCurveTo(o.x + o.w / 2, o.y - o.h * 0.1, o.x + o.w, o.y + o.h * 0.62);
  ctx.stroke();
}

function paintLantern(ctx, o, alt) {
  const cx = o.x + o.w / 2;
  const glowColor = alt ? 'rgba(140, 220, 255, 0.55)' : 'rgba(255, 200, 110, 0.55)';
  const glow = ctx.createRadialGradient(cx, o.y + o.h * 0.6, 2, cx, o.y + o.h * 0.6, o.w * 0.95);
  glow.addColorStop(0, glowColor);
  glow.addColorStop(1, 'rgba(255, 200, 110, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, o.y + o.h * 0.6, o.w * 0.95, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = alt ? '#2a4a55' : '#3a2c24';
  ctx.lineWidth = Math.max(1.8, o.w * 0.07);
  ctx.beginPath();
  ctx.moveTo(o.x + o.w * 0.06, o.y + o.h * 0.06);
  ctx.lineTo(o.x + o.w * 0.9, o.y + o.h * 0.06);
  ctx.lineTo(cx, o.y + o.h * 0.24);
  ctx.stroke();
  ctx.fillStyle = alt ? '#3f7f8f' : '#4a3626';
  roundedRect(ctx, cx - o.w * 0.3, o.y + o.h * 0.22, o.w * 0.6, o.h * 0.62, o.w * 0.12);
  ctx.fill();
  ctx.fillStyle = alt ? '#b9f0ff' : '#ffe3a2';
  roundedRect(ctx, cx - o.w * 0.2, o.y + o.h * 0.32, o.w * 0.4, o.h * 0.42, o.w * 0.08);
  ctx.fill();
  ctx.fillStyle = alt ? '#7fc6e0' : '#ffbe63';
  roundedRect(ctx, cx - o.w * 0.12, o.y + o.h * 0.84, o.w * 0.24, o.h * 0.12, o.w * 0.05);
  ctx.fill();
}

function paintFishTray(ctx, o, alt) {
  ctx.fillStyle = alt ? '#2c4c58' : '#3f3a3f';
  ctx.beginPath();
  ctx.ellipse(o.x + o.w / 2, o.y + o.h * 0.62, o.w * 0.5, o.h * 0.34, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = alt ? '#9fd9e6' : '#d7e6ee';
  ctx.beginPath();
  ctx.ellipse(o.x + o.w / 2, o.y + o.h * 0.55, o.w * 0.43, o.h * 0.25, 0, 0, TAU);
  ctx.fill();
  const fish = alt ? ['#f2a25c', '#d9563f', '#efd07a'] : ['#8fb8d8', '#5a86ad', '#c3d8e8'];
  for (let i = 0; i < 3; i += 1) {
    const fx = o.x + o.w * (0.26 + i * 0.24);
    const fy = o.y + o.h * (0.44 + (i % 2) * 0.1);
    const fl = o.w * 0.19;
    const fh = o.h * 0.16;
    ctx.fillStyle = fish[i];
    ctx.beginPath();
    ctx.ellipse(fx, fy, fl, fh, -0.15, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(fx + fl * 0.85, fy);
    ctx.lineTo(fx + fl * 1.6, fy - fh);
    ctx.lineTo(fx + fl * 1.6, fy + fh);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = alt ? '#20282e' : '#12242e';
    ctx.beginPath();
    ctx.arc(fx - fl * 0.5, fy - fh * 0.2, Math.max(1.2, fh * 0.18), 0, TAU);
    ctx.fill();
  }
}

function paintBasket(ctx, o, alt) {
  const body = alt ? '#8a5f36' : '#c99a5b';
  const dark = alt ? '#5d3d20' : '#9a6c34';
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(o.x + o.w * 0.1, o.y + o.h * 0.34);
  ctx.lineTo(o.x + o.w * 0.9, o.y + o.h * 0.34);
  ctx.lineTo(o.x + o.w * 0.76, o.y + o.h);
  ctx.lineTo(o.x + o.w * 0.24, o.y + o.h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = dark;
  ctx.lineWidth = Math.max(1.4, o.w * 0.035);
  for (let i = 1; i < 4; i += 1) {
    const yy = o.y + o.h * (0.34 + i * 0.16);
    ctx.beginPath();
    ctx.moveTo(o.x + o.w * (0.1 + i * 0.02), yy);
    ctx.lineTo(o.x + o.w * (0.9 - i * 0.02), yy);
    ctx.stroke();
  }
  const fruit = alt ? ['#f0c14b', '#e07a3c', '#f5e6a0'] : ['#c84b3a', '#e08b3a', '#8fae52'];
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = fruit[i];
    ctx.beginPath();
    ctx.arc(o.x + o.w * (0.3 + i * 0.2), o.y + o.h * 0.24, o.w * 0.13, 0, TAU);
    ctx.fill();
  }
  ctx.strokeStyle = dark;
  ctx.lineWidth = Math.max(1.8, o.w * 0.05);
  ctx.beginPath();
  ctx.arc(o.x + o.w * 0.5, o.y + o.h * 0.3, o.w * 0.33, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
}

function paintSignboard(ctx, o, alt) {
  const board = alt ? '#24414f' : '#3a2b22';
  const edge = alt ? '#8fd3e0' : '#e8cf9a';
  ctx.strokeStyle = alt ? '#7d8f96' : '#6a5540';
  ctx.lineWidth = Math.max(2, o.w * 0.028);
  ctx.beginPath();
  ctx.moveTo(o.x + o.w * 0.32, o.y);
  ctx.lineTo(o.x + o.w * 0.32, o.y + o.h * 0.2);
  ctx.moveTo(o.x + o.w * 0.68, o.y);
  ctx.lineTo(o.x + o.w * 0.68, o.y + o.h * 0.2);
  ctx.stroke();
  ctx.fillStyle = board;
  roundedRect(ctx, o.x + o.w * 0.06, o.y + o.h * 0.18, o.w * 0.88, o.h * 0.72, o.w * 0.08);
  ctx.fill();
  ctx.strokeStyle = edge;
  ctx.lineWidth = Math.max(2, o.w * 0.035);
  roundedRect(ctx, o.x + o.w * 0.12, o.y + o.h * 0.24, o.w * 0.76, o.h * 0.6, o.w * 0.06);
  ctx.stroke();
  ctx.fillStyle = edge;
  ctx.beginPath();
  ctx.ellipse(o.x + o.w * 0.5, o.y + o.h * 0.5, o.w * 0.24, o.h * 0.1, -0.2, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(o.x + o.w * 0.7, o.y + o.h * 0.5);
  ctx.lineTo(o.x + o.w * 0.82, o.y + o.h * 0.4);
  ctx.lineTo(o.x + o.w * 0.82, o.y + o.h * 0.6);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(o.x + o.w * 0.34, o.y + o.h * 0.48, o.w * 0.035, 0, TAU);
  ctx.fillStyle = board;
  ctx.fill();
  ctx.fillStyle = edge;
  ctx.fillRect(o.x + o.w * 0.3, o.y + o.h * 0.78, o.w * 0.4, Math.max(2, o.h * 0.02));
}

function paintCrates(ctx, o, alt) {
  const wood = alt ? '#6b4a7a' : '#b9873f';
  const edge = alt ? '#a98fbe' : '#e2b978';
  const slots = 3;
  ctx.fillStyle = wood;
  roundedRect(ctx, o.x, o.y + o.h * 0.08, o.w * 0.56, o.h * 0.9, o.w * 0.04);
  ctx.fill();
  roundedRect(ctx, o.x + o.w * 0.52, o.y + o.h * 0.4, o.w * 0.46, o.h * 0.58, o.w * 0.04);
  ctx.fill();
  ctx.fillStyle = edge;
  for (let i = 0; i < slots; i += 1) {
    ctx.fillRect(o.x + o.w * 0.04, o.y + o.h * (0.2 + i * 0.22), o.w * 0.48, Math.max(2, o.h * 0.045));
  }
  ctx.fillRect(o.x + o.w * 0.56, o.y + o.h * (0.54 + 0.18), o.w * 0.38, Math.max(2, o.h * 0.04));
  ctx.fillRect(o.x, o.y + o.h * 0.08, Math.max(2, o.w * 0.05), o.h * 0.9);
}

function paintBarrel(ctx, o, alt) {
  const body = alt ? '#3f6f8a' : '#8a5a34';
  const hoop = alt ? '#d8e6ee' : '#c9a05c';
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(o.x + o.w * 0.14, o.y + o.h * 0.06);
  ctx.quadraticCurveTo(o.x - o.w * 0.02, o.y + o.h * 0.5, o.x + o.w * 0.14, o.y + o.h * 0.94);
  ctx.lineTo(o.x + o.w * 0.86, o.y + o.h * 0.94);
  ctx.quadraticCurveTo(o.x + o.w * 1.02, o.y + o.h * 0.5, o.x + o.w * 0.86, o.y + o.h * 0.06);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = alt ? '#7fb0c8' : '#b4804f';
  ctx.beginPath();
  ctx.ellipse(o.x + o.w * 0.5, o.y + o.h * 0.08, o.w * 0.36, o.h * 0.1, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = hoop;
  ctx.lineWidth = Math.max(2, o.h * 0.06);
  for (let i = 0; i < 3; i += 1) {
    const yy = o.y + o.h * (0.2 + i * 0.3);
    ctx.beginPath();
    ctx.moveTo(o.x + o.w * 0.06, yy);
    ctx.quadraticCurveTo(o.x + o.w * 0.5, yy + o.h * 0.05, o.x + o.w * 0.94, yy);
    ctx.stroke();
  }
}

function paintCat(ctx, o, alt) {
  const fur = alt ? '#f0f0f0' : '#1d1a22';
  const eye = alt ? '#2b3a8a' : '#9ce07a';
  const bodyX = o.x + o.w * 0.44;
  const baseY = o.y + o.h;
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.ellipse(bodyX, baseY - o.h * 0.26, o.w * 0.27, o.h * 0.3, 0, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(bodyX - o.w * 0.02, o.y + o.h * 0.24, o.w * 0.19, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(bodyX - o.w * 0.2, o.y + o.h * 0.16);
  ctx.lineTo(bodyX - o.w * 0.16, o.y - o.h * 0.02);
  ctx.lineTo(bodyX - o.w * 0.02, o.y + o.h * 0.1);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(bodyX + o.w * 0.16, o.y + o.h * 0.16);
  ctx.lineTo(bodyX + o.w * 0.2, o.y - o.h * 0.02);
  ctx.lineTo(bodyX + o.w * 0.04, o.y + o.h * 0.1);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = fur;
  ctx.lineWidth = Math.max(3, o.w * 0.09);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(o.x + o.w * 0.66, baseY - o.h * 0.16);
  ctx.quadraticCurveTo(o.x + o.w * 0.98, baseY - o.h * 0.1, o.x + o.w * 0.88, baseY - o.h * 0.62);
  ctx.stroke();
  ctx.fillStyle = eye;
  ctx.beginPath();
  ctx.arc(bodyX - o.w * 0.09, o.y + o.h * 0.22, Math.max(1.4, o.w * 0.025), 0, TAU);
  ctx.arc(bodyX + o.w * 0.05, o.y + o.h * 0.22, Math.max(1.4, o.w * 0.025), 0, TAU);
  ctx.fill();
}

function paintPlantPot(ctx, o, alt) {
  ctx.fillStyle = alt ? '#3d6b57' : '#a8552f';
  ctx.beginPath();
  ctx.moveTo(o.x + o.w * 0.1, o.y + o.h * 0.56);
  ctx.lineTo(o.x + o.w * 0.9, o.y + o.h * 0.56);
  ctx.lineTo(o.x + o.w * 0.76, o.y + o.h);
  ctx.lineTo(o.x + o.w * 0.24, o.y + o.h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = alt ? '#79b394' : '#cf7b4d';
  ctx.fillRect(o.x + o.w * 0.06, o.y + o.h * 0.48, o.w * 0.88, Math.max(3, o.h * 0.12));
  const leaf = alt ? '#c8efb0' : '#2f6b3a';
  ctx.strokeStyle = leaf;
  ctx.lineWidth = Math.max(2.2, o.w * 0.07);
  ctx.lineCap = 'round';
  const fronds = 5;
  for (let i = 0; i < fronds; i += 1) {
    const t = i / (fronds - 1);
    const tipX = o.x + o.w * (0.1 + t * 0.8);
    const tipY = o.y + o.h * (0.04 + Math.abs(t - 0.5) * 0.18);
    ctx.beginPath();
    ctx.moveTo(o.x + o.w * 0.5, o.y + o.h * 0.56);
    ctx.quadraticCurveTo(o.x + o.w * (0.5 + (t - 0.5) * 0.5), o.y + o.h * 0.3, tipX, tipY);
    ctx.stroke();
  }
}

// ------------------------------------------------------------------ objects

export const OBJECTS = [
  {
    id: 'moon',
    rect: [388, 48, 72, 72],
    kinds: ['gone', 'moved', 'colour', 'size'],
    lines: {
      gone: ['The moon was in the print when the bell struck and is not in the second.', 'MOON GONE'],
      moved: ['The moon slid a hand towards the middle of the sky.', 'MOON HIGHER'],
      colour: ['The moon was struck in cold silver and then in green glass.', 'MOON REWASHED'],
      size: ['The moon was printed large and then small.', 'MOON SMALLER'],
    },
    draw: paintMoon,
  },
  {
    id: 'gull',
    rect: [286, 76, 62, 32],
    kinds: ['gone', 'moved', 'colour', 'size'],
    lines: {
      gone: ['A gull hung over the market in the first print and then flew.', 'GULL FLOWN'],
      moved: ['The gull dropped a wing and drifted towards the stalls.', 'GULL DRIFTED'],
      colour: ['The gull was white, then warm sand.', 'GULL TONED'],
      size: ['The gull was a small bird, then a wide one.', 'GULL WIDER'],
    },
    draw: paintGull,
  },
  {
    id: 'lighthouse',
    rect: [748, 96, 78, 200],
    kinds: ['gone', 'moved', 'colour', 'size'],
    lines: {
      gone: ['The lighthouse stood on the point in the first print and is absent from the second.', 'BEACON GONE'],
      moved: ['The lighthouse crept towards the middle of the frame.', 'BEACON SHIFTED'],
      colour: ['The lighthouse was warm stone, then sea green.', 'BEACON RECOLOURED'],
      size: ['The lighthouse was drawn taller in the second print.', 'BEACON TALLER'],
    },
    draw: paintLighthouse,
  },
  {
    id: 'boat',
    rect: [548, 214, 132, 120],
    kinds: ['gone', 'moved', 'colour', 'size'],
    lines: {
      gone: ['The sailing boat crossed the harbour once only.', 'BOAT GONE'],
      moved: ['The sailing boat came closer in, towards the quay.', 'BOAT BORNE IN'],
      colour: ['The sails were bleached canvas, then copper.', 'SAILS COLOURED'],
      size: ['The boat was printed larger on the second stone.', 'BOAT ENLARGED'],
    },
    draw: paintSailingBoat,
  },
  {
    id: 'skiff',
    rect: [712, 318, 128, 62],
    kinds: ['gone', 'moved', 'colour', 'size'],
    lines: {
      gone: ['The skiff was tied up when the bell struck and is loose in the second print.', 'SKIFF GONE'],
      moved: ['The skiff pulled in towards the market steps.', 'SKIFF NUDGED'],
      colour: ['The skiff was tarred orange, then green.', 'SKIFF PAINTED'],
      size: ['The skiff was printed narrow, then wide.', 'SKIFF BROADER'],
    },
    draw: paintSkiff,
  },
  {
    id: 'bunting',
    rect: [326, 140, 250, 56],
    kinds: ['gone', 'moved', 'colour', 'size'],
    lines: {
      gone: ['The bunting was strung in the first print and taken down in the second.', 'BUNTING GONE'],
      moved: ['The bunting sagged a little lower and drifted in.', 'BUNTING SAGGED'],
      colour: ['The flags were red and gold, then green and blue.', 'FLAGS RESEWN'],
      size: ['The flags were printed longer the second time.', 'FLAGS LONGER'],
    },
    draw: paintBunting,
  },
  {
    id: 'awning-left',
    rect: [78, 372, 232, 78],
    kinds: ['gone', 'moved', 'colour', 'size'],
    lines: {
      gone: ['The left stall was under its awning, then bare.', 'LEFT AWNING GONE'],
      moved: ['The left awning slid in towards the middle of the quay.', 'LEFT AWNING SHIFTED'],
      colour: ['The left awning was red, then teal.', 'LEFT AWNING RECOLOURED'],
      size: ['The left awning was printed wider the second time.', 'LEFT AWNING WIDER'],
    },
    draw: paintAwning,
  },
  {
    id: 'awning-right',
    rect: [588, 372, 232, 78],
    kinds: ['gone', 'moved', 'colour', 'size'],
    lines: {
      gone: ['The right stall lost its awning between the prints.', 'RIGHT AWNING GONE'],
      moved: ['The right awning pulled in towards the market.', 'RIGHT AWNING SHIFTED'],
      colour: ['The right awning was red, then teal.', 'RIGHT AWNING RECOLOURED'],
      size: ['The right awning was printed narrower.', 'RIGHT AWNING NARROWER'],
    },
    draw: paintAwning,
  },
  {
    id: 'lantern-left',
    rect: [30, 366, 48, 72],
    kinds: ['gone', 'moved', 'colour', 'size'],
    lines: {
      gone: ['The left lantern was lit in the first print and out in the second.', 'LEFT LANTERN OUT'],
      moved: ['The left lantern swung in towards the stall.', 'LEFT LANTERN SWUNG'],
      colour: ['The left lantern burned amber, then blue.', 'LEFT LANTERN BLUE'],
      size: ['The left lantern was printed large, then small.', 'LEFT LANTERN SMALL'],
    },
    draw: paintLantern,
  },
  {
    id: 'lantern-right',
    rect: [820, 366, 48, 72],
    kinds: ['gone', 'moved', 'colour', 'size'],
    lines: {
      gone: ['The right lantern hung over the fish stall and then was gone.', 'RIGHT LANTERN OUT'],
      moved: ['The right lantern swung in towards the quay.', 'RIGHT LANTERN SWUNG'],
      colour: ['The right lantern burned amber, then blue.', 'RIGHT LANTERN BLUE'],
      size: ['The right lantern was printed larger the second time.', 'RIGHT LANTERN LARGER'],
    },
    draw: paintLantern,
  },
  {
    id: 'fish-tray',
    rect: [176, 486, 136, 58],
    kinds: ['gone', 'moved', 'colour', 'size'],
    lines: {
      gone: ['The tray of fish was on the counter, then sold.', 'FISH SOLD'],
      moved: ['The fish tray was pushed towards the middle of the counter.', 'TRAY PUSHED'],
      colour: ['The fish were silver, then bright as coin.', 'FISH GLINTED'],
      size: ['The tray was printed smaller the second time.', 'TRAY SHRUNK'],
    },
    draw: paintFishTray,
  },
  {
    id: 'basket',
    rect: [88, 556, 66, 60],
    kinds: ['gone', 'moved', 'colour', 'size'],
    lines: {
      gone: ['A basket of fruit stood on the stones and then was carried off.', 'BASKET CARRIED'],
      moved: ['The basket was set down nearer the middle of the quay.', 'BASKET MOVED'],
      colour: ['The fruit were red, then yellow.', 'FRUIT SWAPPED'],
      size: ['The basket was printed broad, then small.', 'BASKET SMALL'],
    },
    draw: paintBasket,
  },
  {
    id: 'signboard',
    rect: [402, 300, 96, 158],
    kinds: ['gone', 'moved', 'colour', 'size'],
    lines: {
      gone: ['The market sign hung in the first print and was taken in.', 'SIGN GONE'],
      moved: ['The sign swung towards the middle of the harbour.', 'SIGN SWUNG'],
      colour: ['The sign was stained dark wood, then painted blue.', 'SIGN REPAINTED'],
      size: ['The sign was printed larger the second time.', 'SIGN WIDER'],
    },
    draw: paintSignboard,
  },
  {
    id: 'crates',
    rect: [704, 552, 116, 78],
    kinds: ['gone', 'moved', 'colour', 'size'],
    lines: {
      gone: ['Two crates were stacked on the right quay, then loaded.', 'CRATES LOADED'],
      moved: ['The crates were dragged in towards the middle of the quay.', 'CRATES DRAGGED'],
      colour: ['The crates were pale wood, then plum.', 'CRATES STAINED'],
      size: ['The crates were printed smaller the second time.', 'CRATES SHRUNK'],
    },
    draw: paintCrates,
  },
  {
    id: 'barrel',
    rect: [452, 560, 74, 80],
    kinds: ['gone', 'moved', 'colour', 'size'],
    lines: {
      gone: ['The barrel was rolled away between the prints.', 'BARREL ROLLED'],
      moved: ['The barrel shifted in towards the middle of the quay.', 'BARREL MOVED'],
      colour: ['The barrel was brown oak, then blue.', 'BARREL DYED'],
      size: ['The barrel was printed taller the second time.', 'BARREL TALLER'],
    },
    draw: paintBarrel,
  },
  {
    id: 'cat',
    rect: [356, 566, 80, 52],
    kinds: ['gone', 'moved', 'colour', 'size'],
    lines: {
      gone: ['The harbour cat sat on the quay, then went for the fish.', 'CAT WENT'],
      moved: ['The cat padded in towards the middle of the quay.', 'CAT PADDED'],
      colour: ['The cat was black, then white.', 'CAT TURNED'],
      size: ['The cat was printed large, then small.', 'CAT SMALL'],
    },
    draw: paintCat,
  },
  {
    id: 'plant-pot',
    rect: [840, 470, 58, 66],
    kinds: ['gone', 'moved', 'colour', 'size'],
    lines: {
      gone: ['The pot of green stood by the right stall and then was moved indoors.', 'POT TAKEN IN'],
      moved: ['The pot was shifted in towards the stall.', 'POT SHIFTED'],
      colour: ['The pot was terracotta, then glazed green.', 'POT REGLAZED'],
      size: ['The pot was printed larger the second time.', 'POT WIDER'],
    },
    draw: paintPlantPot,
  },
];

const BY_ID = new Map(OBJECTS.map((o) => [o.id, o]));

export function objectById(id) {
  return BY_ID.get(id) || null;
}

/** Where an object is actually printed for a given kind of change. */
export function drawnBox(rect, kind, id) {
  const [x, y, w, h] = rect;
  if (kind === 'moved') {
    const cx = x + w / 2;
    const dir = cx < ART.w / 2 ? 1 : -1;
    const nx = Math.max(0, Math.min(ART.w - w, x + dir * 34));
    const ny = Math.max(0, Math.min(ART.h - h, y - 24));
    return [nx, ny, w, h];
  }
  if (kind === 'size') {
    const f = bigger(id) ? 1.42 : 0.66;
    const nw = w * f;
    const nh = h * f;
    const cx = x + w / 2;
    const cy = y + h / 2;
    const nx = Math.max(0, Math.min(ART.w - nw, cx - nw / 2));
    const ny = Math.max(0, Math.min(ART.h - nh, cy - nh / 2));
    return [nx, ny, nw, nh];
  }
  return [x, y, w, h];
}

// ------------------------------------------------------------------ background

const STARS = (() => {
  const out = [];
  for (let i = 0; i < 74; i += 1) {
    const x = (i * 149.3 + 31) % ART.w;
    const y = 10 + ((i * 61.7) % 236);
    const r = 0.7 + ((i * 7) % 11) / 7;
    out.push([x, y, r, i % 5 === 0]);
  }
  return out;
})();

const JOINTS = (() => {
  const out = [];
  for (let i = 0; i < 9; i += 1) {
    out.push(i * 108 - 24);
  }
  return out;
})();

function paintSky(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, 340);
  sky.addColorStop(0, '#101a2e');
  sky.addColorStop(0.42, '#22355a');
  sky.addColorStop(0.74, '#5a4a63');
  sky.addColorStop(1, '#c07b58');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, ART.w, 340);
  for (const [x, y, r, bright] of STARS) {
    ctx.fillStyle = bright ? 'rgba(255, 244, 214, 0.95)' : 'rgba(226, 238, 255, 0.6)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  const dawn = ctx.createRadialGradient(742, 300, 10, 742, 300, 320);
  dawn.addColorStop(0, 'rgba(255, 176, 106, 0.5)');
  dawn.addColorStop(1, 'rgba(255, 176, 106, 0)');
  ctx.fillStyle = dawn;
  ctx.fillRect(0, 120, ART.w, 240);
}

function paintSea(ctx) {
  const sea = ctx.createLinearGradient(0, 330, 0, 452);
  sea.addColorStop(0, '#40566d');
  sea.addColorStop(0.45, '#2d455c');
  sea.addColorStop(1, '#22384c');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 330, ART.w, 122);
  for (let i = 0; i < 22; i += 1) {
    const y = 340 + ((i * 37) % 104);
    const x = (i * 173) % 820;
    const len = 46 + ((i * 29) % 90);
    ctx.strokeStyle = i % 4 === 0 ? 'rgba(255, 205, 148, 0.5)' : 'rgba(186, 214, 236, 0.34)';
    ctx.lineWidth = i % 3 === 0 ? 2.6 : 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len * 0.4, y - 3, x + len, y);
    ctx.stroke();
  }
}

function paintQuay(ctx) {
  const stone = ctx.createLinearGradient(0, 440, 0, ART.h);
  stone.addColorStop(0, '#6a5e55');
  stone.addColorStop(0.5, '#4e453f');
  stone.addColorStop(1, '#332e2b');
  ctx.fillStyle = stone;
  ctx.fillRect(0, 440, ART.w, ART.h - 440);
  ctx.fillStyle = '#847466';
  ctx.fillRect(0, 440, ART.w, 9);
  ctx.strokeStyle = 'rgba(24, 20, 18, 0.55)';
  ctx.lineWidth = 2;
  for (const x of JOINTS) {
    ctx.beginPath();
    ctx.moveTo(x, 449);
    ctx.lineTo(x - 26, ART.h);
    ctx.stroke();
  }
  for (let row = 0; row < 4; row += 1) {
    const y = 470 + row * 52;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(ART.w, y - 6);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255, 226, 190, 0.07)';
  ctx.fillRect(0, 449, ART.w, 3);
}

function paintStall(ctx, x0, width, open) {
  const counterY = 458;
  ctx.fillStyle = open ? '#5b4029' : '#4a4438';
  ctx.fillRect(x0 + 14, counterY, width - 28, 16);
  ctx.fillStyle = open ? '#7d5837' : '#5d5648';
  ctx.fillRect(x0 + 14, counterY + 58, width - 28, 24);
  ctx.fillStyle = 'rgba(20, 14, 10, 0.5)';
  ctx.fillRect(x0 + 14, counterY + 16, width - 28, 42);
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(x0 + 22, counterY + 16, 12, 66);
  ctx.fillRect(x0 + width - 34, counterY + 16, 12, 66);
  ctx.fillStyle = '#8a6a44';
  ctx.fillRect(x0 + 22, counterY + 16, 4, 66);
  ctx.fillRect(x0 + width - 34, counterY + 16, 4, 66);
}

function paintStalls(ctx) {
  paintStall(ctx, 78, 232, true);
  paintStall(ctx, 588, 232, true);
  ctx.fillStyle = 'rgba(12, 10, 10, 0.35)';
  ctx.beginPath();
  ctx.ellipse(194, 548, 108, 12, 0, 0, TAU);
  ctx.ellipse(704, 548, 108, 12, 0, 0, TAU);
  ctx.fill();
}

/** The scene's fixed furniture: sky, sea, quay and the stalls' frames. */
export function paintGround(ctx) {
  paintSky(ctx);
  paintSea(ctx);
  paintQuay(ctx);
  paintStalls(ctx);
}

/**
 * Paint the whole harbour. `deltas` maps an object id to the kind of change printed in this
 * panel; a 'gone' id is not drawn at all.
 */
export function drawScene(ctx, deltas) {
  const change = deltas || {};
  paintGround(ctx);
  for (const object of OBJECTS) {
    const kind = change[object.id];
    if (kind === 'gone') continue;
    const box = drawnBox(object.rect, kind === 'colour' ? 'colour' : kind, object.id);
    const shown = { x: box[0], y: box[1], w: box[2], h: box[3], id: object.id };
    ctx.save();
    object.draw(ctx, shown, kind === 'colour');
    ctx.restore();
  }
  // A little foreground haze so the prints feel like stone impressions.
  const haze = ctx.createLinearGradient(0, ART.h - 120, 0, ART.h);
  haze.addColorStop(0, 'rgba(20, 16, 18, 0)');
  haze.addColorStop(1, 'rgba(20, 16, 18, 0.32)');
  ctx.fillStyle = haze;
  ctx.fillRect(0, ART.h - 120, ART.w, 120);
}
