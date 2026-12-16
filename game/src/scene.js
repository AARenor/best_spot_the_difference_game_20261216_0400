// scene.js — the harbour painter: one function per thing in the picture.
// The same harbour is painted three times, once per plate, from that plate's
// palette; print B of a plate passes its slip keys in, and each slip is one
// branch inside the painter that draws that one thing differently.

import { SCENE_H, SCENE_W } from './layout.js';

const TAU = Math.PI * 2;

/** A small stable hash so stars, stones and corks never move between frames. */
function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function ink(ctx, colour, width = 2) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}

function shape(ctx, fill, line, width = 2) {
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (line) ink(ctx, line, width);
}

function rect(ctx, x, y, w, h, fill, line, width = 2) {
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  shape(ctx, fill, line, width);
}

function disc(ctx, cx, cy, r, fill, line, width = 2) {
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, TAU);
  shape(ctx, fill, line, width);
}

function poly(ctx, points, fill, line, width = 2) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  shape(ctx, fill, line, width);
}

// --- sky -------------------------------------------------------------------

function bandedSky(ctx, p) {
  const bands = p.sky;
  const step = 296 / bands.length;
  for (let i = 0; i < bands.length; i += 1) {
    ctx.fillStyle = bands[i];
    ctx.fillRect(0, Math.floor(i * step), SCENE_W, Math.ceil(step) + 1);
  }
  // A soft seam of light where the last band meets the far shore.
  const glow = ctx.createLinearGradient(0, 250, 0, 300);
  glow.addColorStop(0, 'rgba(0,0,0,0)');
  glow.addColorStop(1, p.horizonGlow);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 250, SCENE_W, 50);
}

function stars(ctx, p, on) {
  for (let i = 0; i < 26; i += 1) {
    const x = 18 + hash(i * 3.3) * 540;
    const y = 12 + hash(i * 7.7) * 176;
    const big = hash(i * 5.1) > 0.72;
    ctx.fillStyle = big ? p.starBig : p.star;
    const r = big ? 2.2 : 1.3;
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.lineTo(x + r, y);
    ctx.lineTo(x, y + r);
    ctx.lineTo(x - r, y);
    ctx.closePath();
    ctx.fill();
  }
  // The evening star, low over the far shore and big enough to be watched for:
  // it is the one star the last plate's second print has lost.
  if (!on('star-short')) {
    const cx = 92;
    const cy = 60;
    ctx.save();
    ctx.fillStyle = p.starBig;
    ctx.globalAlpha = 0.4;
    ctx.beginPath();
    ctx.arc(cx, cy, 15, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.beginPath();
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * TAU - Math.PI / 2;
      const rr = i % 2 === 0 ? 11 : 4.2;
      const px = cx + Math.cos(a) * rr;
      const py = cy + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function moon(ctx, p, on) {
  const cx = 452;
  const cy = 66;
  if (!on('halo-gone')) {
    const halo = ctx.createRadialGradient(cx, cy, 18, cx, cy, 74);
    halo.addColorStop(0, p.haloCore);
    halo.addColorStop(0.45, p.haloMid);
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, 74, 0, TAU);
    ctx.fill();
  }
  disc(ctx, cx, cy, 25, p.moon, p.ink, 2);
  // The moon's own maria, so it reads as a moon and not a lamp.
  ctx.fillStyle = p.moonMark;
  ctx.beginPath();
  ctx.arc(cx - 8, cy - 6, 5, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx + 7, cy + 4, 7, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx - 2, cy + 13, 3, 0, TAU);
  ctx.fill();
}

// --- the far shore ---------------------------------------------------------

function farShore(ctx, p) {
  ctx.beginPath();
  ctx.moveTo(0, 288);
  ctx.lineTo(0, 262);
  ctx.lineTo(26, 258);
  ctx.lineTo(58, 266);
  ctx.lineTo(96, 258);
  ctx.lineTo(150, 264);
  ctx.lineTo(210, 259);
  ctx.lineTo(268, 267);
  ctx.lineTo(318, 262);
  ctx.lineTo(372, 264);
  ctx.lineTo(430, 257);
  ctx.lineTo(486, 263);
  ctx.lineTo(534, 258);
  ctx.lineTo(572, 264);
  ctx.lineTo(572, 288);
  ctx.closePath();
  shape(ctx, p.shore, p.ink, 2);
  // A darker lip where the shore meets the water.
  ctx.fillStyle = p.shoreLip;
  ctx.fillRect(0, 284, SCENE_W, 6);
}

function warehouse(ctx, p, on) {
  const x = 56;
  const y = 196;
  const w = 152;
  const h = 74;
  if (on('chimney-added')) {
    rect(ctx, 82, 164, 22, 34, p.wall, p.ink, 2);
    rect(ctx, 78, 158, 30, 8, p.trim, p.ink, 2);
    ctx.fillStyle = p.smoke;
    ctx.beginPath();
    ctx.arc(93, 148, 6, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(100, 136, 8, 0, TAU);
    ctx.fill();
  }
  rect(ctx, x, y, w, h, p.wall, p.ink, 2);
  // A shallow roof and its ridge.
  poly(ctx, [[x - 6, y], [x + w / 2, y - 24], [x + w + 6, y]], p.roof, p.ink, 2);
  rect(ctx, x - 8, y - 4, w + 16, 7, p.roofEdge, p.ink, 2);
  // Chimney, smoke and a cap.
  rect(ctx, 168, 156, 20, 40, p.wall, p.ink, 2);
  rect(ctx, 164, 150, 28, 8, p.trim, p.ink, 2);
  ctx.fillStyle = p.smoke;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(178 + i * 7, 138 - i * 13, 5 + i * 2, 0, TAU);
    ctx.fill();
  }
  // Lit windows; one goes dark on the right print of the first plate.
  for (let row = 0; row < 2; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      const wx = x + 16 + col * 34;
      const wy = y + 16 + row * 27;
      const dark = on('window-dark') && row === 0 && col === 2;
      rect(ctx, wx, wy, 22, 19, dark ? p.windowDark : p.window, p.ink, 2);
      if (!dark) {
        ctx.fillStyle = p.windowBar;
        ctx.fillRect(wx + 10, wy, 2, 19);
        ctx.fillRect(wx, wy + 8, 22, 2);
      }
    }
  }
  // The loading door, wide enough to read at a glance.
  const doorDark = on('door-dark');
  rect(ctx, 60, 234, 40, 36, doorDark ? p.windowDark : p.door, p.ink, 2);
  if (!doorDark) {
    ctx.strokeStyle = p.doorLine;
    ctx.lineWidth = 2;
    for (let i = 1; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(60, 234 + i * 9);
      ctx.lineTo(100, 234 + i * 9);
      ctx.stroke();
    }
  }
  rect(ctx, 106, 244, 26, 26, p.crate, p.ink, 2);
}

function house(ctx, p) {
  const x = 222;
  const y = 226;
  rect(ctx, x, y, 66, 46, p.wallLight, p.ink, 2);
  poly(ctx, [[x - 7, y], [x + 33, y - 26], [x + 73, y]], p.roofB, p.ink, 2);
  rect(ctx, x + 40, y - 34, 10, 20, p.roofB, p.ink, 2);
  rect(ctx, x + 12, y + 14, 16, 14, p.window, p.ink, 2);
  rect(ctx, x + 38, y + 14, 16, 14, p.windowDark, p.ink, 2);
  rect(ctx, x + 22, y + 32, 18, 14, p.door, p.ink, 2);
}

function clockTower(ctx, p, on) {
  const cx = 336;
  rect(ctx, cx - 22, 190, 44, 84, p.tower, p.ink, 2);
  poly(ctx, [[cx - 28, 190], [cx, 150], [cx + 28, 190]], p.roofB, p.ink, 2);
  rect(ctx, cx - 3, 136, 6, 16, p.trim, p.ink, 2);
  disc(ctx, cx, 158, 2.6, p.lamp);
  // The face, its ticks and its two hands.
  disc(ctx, cx, 214, 20, p.clockFace, p.ink, 2.2);
  ctx.strokeStyle = p.ink;
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * TAU;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 15, 214 + Math.sin(a) * 15);
    ctx.lineTo(cx + Math.cos(a) * 18, 214 + Math.sin(a) * 18);
    ctx.stroke();
  }
  // Minute hand: on the right print of plate II it has jumped a quarter turn.
  const handAngle = on('hand-moved') ? 0.85 : -1.15;
  ctx.strokeStyle = p.ink;
  ctx.lineCap = 'round';
  ctx.lineWidth = 5.4;
  ctx.beginPath();
  ctx.moveTo(cx - Math.cos(handAngle) * 4, 214 - Math.sin(handAngle) * 4);
  ctx.lineTo(cx + Math.cos(handAngle) * 16, 214 + Math.sin(handAngle) * 16);
  ctx.stroke();
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(cx, 214);
  ctx.lineTo(cx + 3, 202);
  ctx.stroke();
  disc(ctx, cx, 214, 3, p.ink);
  // A tall lit window under the face.
  rect(ctx, cx - 7, 238, 14, 22, p.window, p.ink, 2);
}

function lighthouse(ctx, p, on) {
  const cx = 508;
  // The beam, painted before the tower so it reads as coming from behind it.
  if (!on('lamp-out')) {
    const angle = on('beam-turned') ? -0.62 : -0.30;
    const far = on('beam-turned') ? 240 : 190;
    ctx.save();
    ctx.globalAlpha = 0.5;
    const beam = ctx.createLinearGradient(cx, 168, cx + Math.cos(angle) * far, 168 + Math.sin(angle) * far);
    beam.addColorStop(0, p.beamCore);
    beam.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(cx, 162);
    ctx.lineTo(cx + Math.cos(angle - 0.13) * far, 162 + Math.sin(angle - 0.13) * far);
    ctx.lineTo(cx + Math.cos(angle + 0.13) * far, 162 + Math.sin(angle + 0.13) * far);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // The tower: two tapered walls, a gallery and the lamp room.
  poly(ctx, [[cx - 18, 268], [cx - 10, 176], [cx + 10, 176], [cx + 18, 268]], p.tower, p.ink, 2);
  ctx.fillStyle = p.towerBand;
  ctx.beginPath();
  ctx.moveTo(cx - 15, 226);
  ctx.lineTo(cx + 15, 226);
  ctx.lineTo(cx + 14, 238);
  ctx.lineTo(cx - 14, 238);
  ctx.closePath();
  ctx.fill();
  rect(ctx, cx - 15, 170, 30, 8, p.trim, p.ink, 2);
  const lit = !on('lamp-out');
  rect(ctx, cx - 11, 148, 22, 22, lit ? p.lampRoom : p.lampDark, p.ink, 2);
  if (lit) {
    ctx.fillStyle = p.lampCore;
    ctx.beginPath();
    ctx.arc(cx, 159, 7, 0, TAU);
    ctx.fill();
  } else {
    ctx.strokeStyle = p.ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - 8, 152);
    ctx.lineTo(cx + 8, 166);
    ctx.stroke();
  }
  poly(ctx, [[cx - 16, 148], [cx, 132], [cx + 16, 148]], p.roofB, p.ink, 2);
  rect(ctx, cx - 6, 262, 12, 8, p.door, p.ink, 2);
}

// --- water -----------------------------------------------------------------

function water(ctx, p) {
  const top = 290;
  const bands = p.water;
  const step = (404 - top) / bands.length;
  for (let i = 0; i < bands.length; i += 1) {
    ctx.fillStyle = bands[i];
    ctx.fillRect(0, Math.floor(top + i * step), SCENE_W, Math.ceil(step) + 1);
  }
  // Ripples: short horizontal dashes, denser toward the quay.
  for (let i = 0; i < 46; i += 1) {
    const y = top + 8 + hash(i * 2.1) * 100;
    const x = 8 + hash(i * 4.9) * 552;
    const w = 8 + hash(i * 6.3) * 26;
    ctx.fillStyle = hash(i * 9.4) > 0.6 ? p.rippleHi : p.ripple;
    ctx.fillRect(x, y, w, 1.6);
  }
  // The moon's path on the water, so the plates feel lit from somewhere.
  ctx.save();
  ctx.globalAlpha = 0.35;
  for (let i = 0; i < 9; i += 1) {
    ctx.fillStyle = p.moonPath;
    const w = 16 + i * 5;
    ctx.fillRect(452 - w / 2, 296 + i * 9, w, 3);
  }
  ctx.restore();
}

function sailboat(ctx, p, on) {
  const dx = on('sail-moved') ? 16 : on('boat-moved') ? -12 : 0;
  if (on('sailboat-gone')) return;
  const bx = 128 + dx;
  const by = 356;
  // Hull.
  poly(ctx, [[bx, by], [bx + 74, by], [bx + 62, by + 18], [bx + 12, by + 18]], p.hull, p.ink, 2);
  // Mast and sail; the sail can be turned.
  ctx.strokeStyle = p.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(bx + 34, by - 2);
  ctx.lineTo(bx + 34, by - 62);
  ctx.stroke();
  if (on('sail-turned')) {
    poly(ctx, [[bx + 34, by - 60], [bx + 34, by - 4], [bx + 4, by - 4]], p.sail, p.ink, 2);
  } else {
    poly(ctx, [[bx + 34, by - 60], [bx + 34, by - 4], [bx + 66, by - 4]], p.sail, p.ink, 2);
  }
  poly(ctx, [[bx + 30, by - 56], [bx + 30, by - 6], [bx + 8, by - 6]], p.sailBack, p.ink, 2);
  ctx.fillStyle = p.pennant;
  ctx.beginPath();
  ctx.moveTo(bx + 34, by - 62);
  ctx.lineTo(bx + 50, by - 58);
  ctx.lineTo(bx + 34, by - 54);
  ctx.closePath();
  ctx.fill();
  // Reflection under the hull.
  ctx.save();
  ctx.globalAlpha = 0.3;
  ctx.fillStyle = p.hull;
  ctx.fillRect(bx + 8, by + 20, 58, 3);
  ctx.fillRect(bx + 16, by + 25, 42, 2);
  ctx.restore();
}

function rowboat(ctx, p, on) {
  if (on('rowboat-gone')) return;
  const bx = 236;
  const by = 376;
  poly(ctx, [[bx, by], [bx + 52, by], [bx + 44, by + 13], [bx + 8, by + 13]], p.rowHull, p.ink, 2);
  ctx.strokeStyle = p.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(bx + 10, by + 6);
  ctx.lineTo(bx + 46, by + 6);
  ctx.stroke();
  // Two oars shipped across the gunwales.
  ctx.beginPath();
  ctx.moveTo(bx + 6, by - 6);
  ctx.lineTo(bx + 40, by + 8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx + 30, by - 6);
  ctx.lineTo(bx + 50, by + 4);
  ctx.stroke();
}

function buoys(ctx, p, on) {
  const spots = [
    [298, 340, 0],
    [336, 356, 1],
    [262, 366, 2],
  ];
  spots.forEach(([x, y, i]) => {
    if (on('buoy-gone') && i === 1) return;
    if (on('buoy-moved') && i === 0) {
      disc(ctx, x + 20, y, 7, p.buoy, p.ink, 2);
      ctx.fillStyle = p.buoyBand;
      ctx.fillRect(x + 13, y + 4, 14, 3);
      return;
    }
    disc(ctx, x, y, 7, p.buoy, p.ink, 2);
    ctx.fillStyle = p.buoyBand;
    ctx.fillRect(x - 7, y - 2, 14, 3);
    ctx.strokeStyle = p.ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y - 7);
    ctx.lineTo(x, y - 17);
    ctx.stroke();
    ctx.fillStyle = p.pennant;
    ctx.beginPath();
    ctx.moveTo(x, y - 17);
    ctx.lineTo(x + 8, y - 14);
    ctx.lineTo(x, y - 11);
    ctx.closePath();
    ctx.fill();
  });
}

// --- the quay --------------------------------------------------------------

function quayWall(ctx, p) {
  ctx.fillStyle = p.stone;
  ctx.fillRect(0, 402, SCENE_W, SCENE_H - 402);
  // Courses of stone with staggered joints, drawn as lines rather than blocks.
  ctx.strokeStyle = p.stoneEdge;
  ctx.lineWidth = 1.6;
  for (let row = 0; row < 5; row += 1) {
    const y = 404 + row * 22;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(SCENE_W, y);
    ctx.stroke();
    const offset = (row % 2) * 22;
    for (let x = offset; x < SCENE_W; x += 44) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 22);
      ctx.stroke();
    }
  }
  // The coping stone along the top of the wall.
  rect(ctx, 0, 396, SCENE_W, 9, p.coping, p.ink, 2);
  // A darker damp strip and a couple of weed marks.
  ctx.fillStyle = p.damp;
  ctx.fillRect(0, 442, SCENE_W, 3);
  for (let i = 0; i < 8; i += 1) {
    const x = 20 + hash(i * 8.8) * 520;
    const y = 452 + hash(i * 3.1) * 40;
    ctx.fillStyle = p.weed;
    ctx.fillRect(x, y, 3 + hash(i) * 8, 2);
  }
}

function fishStall(ctx, p, on) {
  const x = 34;
  const top = 412;
  const w = 168;
  // Posts.
  rect(ctx, x + 4, top + 8, 7, 72, p.post, p.ink, 2);
  rect(ctx, x + w - 11, top + 8, 7, 72, p.post, p.ink, 2);
  // The striped awning, one stripe per band, so a swapped stripe is one branch.
  const stripes = 7;
  const sw = w / stripes;
  for (let i = 0; i < stripes; i += 1) {
    const swap = on('stripe-swap') && i === 3;
    ctx.fillStyle = i % 2 === 0 ? p.stripeA : swap ? p.accent : p.stripeB;
    ctx.beginPath();
    ctx.moveTo(x + i * sw, top - 12);
    ctx.lineTo(x + (i + 1) * sw, top - 12);
    ctx.lineTo(x + (i + 1) * sw, top + 8);
    ctx.lineTo(x + i * sw, top + 8);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = p.ink;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, top - 12, w, 20);
  // A scalloped fringe under the awning.
  ctx.fillStyle = p.stripeA;
  for (let i = 0; i < stripes; i += 1) {
    ctx.beginPath();
    ctx.arc(x + i * sw + sw / 2, top + 8, sw / 2 - 1, 0, Math.PI);
    ctx.fill();
  }
  // Counter and its front boards.
  rect(ctx, x + 2, top + 46, w - 4, 26, p.counter, p.ink, 2);
  rect(ctx, x + 2, top + 72, w - 4, 8, p.counterEdge, p.ink, 2);
  // Fish laid out on the counter: four on the left print, three when a slip is short.
  const fishCount = on('fish-short') ? 3 : 4;
  for (let i = 0; i < fishCount; i += 1) {
    const fx = x + 18 + i * 26;
    ctx.fillStyle = p.fish;
    ctx.beginPath();
    ctx.ellipse(fx, top + 47, 11, 6.5, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = p.ink;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    // The tail, so a fish reads as a fish and not a pebble.
    ctx.beginPath();
    ctx.moveTo(fx + 11, top + 47);
    ctx.lineTo(fx + 17, top + 41);
    ctx.lineTo(fx + 17, top + 53);
    ctx.closePath();
    ctx.fillStyle = p.fish;
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = p.fishEye;
    ctx.beginPath();
    ctx.arc(fx - 5, top + 45, 1.5, 0, TAU);
    ctx.fill();
  }
  // The net of cork floats hanging along the front.
  // Seven corks along the net on print B, eight on print A, spaced to fill it.
  const short = on('float-short');
  const floats = short ? 6 : 8;
  const floatStep = short ? 16 : 11.5;
  ctx.strokeStyle = p.netLine;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x + 6, top + 58);
  ctx.lineTo(x + 102, top + 58);
  ctx.stroke();
  for (let i = 0; i < floats; i += 1) {
    const fx = x + 11 + i * floatStep;
    disc(ctx, fx, top + 62 + (i % 2) * 7, 5.6, p.cork, p.ink, 1.6);
  }
  // The chalkboard with the day's price.
  const bx = x + 108;
  const by = top + 22;
  rect(ctx, bx, by, 52, 40, p.board, p.boardEdge, 2);
  ctx.strokeStyle = p.boardFrame;
  ctx.lineWidth = 2;
  ctx.strokeRect(bx + 3, by + 3, 46, 34);
  ctx.fillStyle = p.chalk;
  ctx.font = "700 9px 'Helvetica Neue', Arial, sans-serif";
  ctx.textAlign = 'center';
  ctx.fillText('COD', bx + 26, by + 15);
  const price = on('price-up') ? '2/9' : '1/6';
  ctx.font = "700 25px 'Helvetica Neue', Arial, sans-serif";
  ctx.fillText(price, bx + 26, by + 34);
  // A chalk underline, so the price reads at the size a shopper would want.
  ctx.strokeStyle = p.chalk;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(bx + 8, by + 37);
  ctx.lineTo(bx + 44, by + 37);
  ctx.stroke();
  ctx.textAlign = 'left';
}

function lobsterPots(ctx, p, on) {
  const base = 232;
  const y = 462;
  const drawPot = (px, py) => {
    poly(ctx, [[px, py], [px + 46, py], [px + 40, py + 26], [px + 6, py + 26]], p.pot, p.ink, 2);
    ctx.strokeStyle = p.potLine;
    ctx.lineWidth = 1.4;
    for (let i = 1; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(px + i * 11, py + 2);
      ctx.lineTo(px + i * 11 - 1, py + 24);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(px + 2, py + 13);
    ctx.lineTo(px + 44, py + 13);
    ctx.stroke();
    // A little round buoy tied to each pot.
    disc(ctx, px + 44, py + 4, 4, p.accent, p.ink, 1.2);
  };
  drawPot(base, y);
  drawPot(base + 50, y);
  drawPot(base + 16, y - 26);
  if (on('pot-added')) drawPot(base + 26, y - 52);
}

function barrel(ctx, p, on) {
  const x = 328;
  const y = 442;
  ctx.beginPath();
  ctx.moveTo(x + 4, y);
  ctx.quadraticCurveTo(x - 4, y + 30, x + 4, y + 58);
  ctx.lineTo(x + 40, y + 58);
  ctx.quadraticCurveTo(x + 48, y + 30, x + 40, y);
  ctx.closePath();
  shape(ctx, p.barrel, p.ink, 2);
  // Two iron hoops; one changes colour on the right print of plate III.
  const band = on('band-swap') ? p.accent : p.hoop;
  ctx.fillStyle = band;
  ctx.fillRect(x + 1, y + 12, 42, 6);
  ctx.fillRect(x + 1, y + 40, 42, 6);
  ctx.fillStyle = p.hoopShade;
  ctx.fillRect(x + 1, y + 18, 42, 2);
  ctx.fillRect(x + 1, y + 46, 42, 2);
  ctx.strokeStyle = p.ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x + 12, y + 4);
  ctx.lineTo(x + 12, y + 54);
  ctx.moveTo(x + 32, y + 4);
  ctx.lineTo(x + 32, y + 54);
  ctx.stroke();
  // Lid.
  ctx.beginPath();
  ctx.ellipse(x + 22, y, 18, 5, 0, 0, TAU);
  shape(ctx, p.barrelLid, p.ink, 1.8);
}

function crates(ctx, p, on) {
  const draw = (x, y, cut) => {
    // A crate cut short is a shallower box: the whole top of it is gone.
    const h = cut ? 16 : 30;
    rect(ctx, x, y + (30 - h), 34, h, p.crate, p.ink, 2);
    ctx.strokeStyle = p.crateLine;
    ctx.lineWidth = 1.8;
    for (let i = 1; i < 3; i += 1) {
      if (cut && i > 0) continue;
      ctx.beginPath();
      ctx.moveTo(x + 2, y + (30 - h) + i * 10);
      ctx.lineTo(x + 32, y + (30 - h) + i * 10);
      ctx.stroke();
    }
    if (!cut) {
      ctx.beginPath();
      ctx.moveTo(x + 2, y + 2);
      ctx.lineTo(x + 32, y + 28);
      ctx.stroke();
    }
  };
  draw(396, 462, on('crate-cut'));
  draw(432, 462, false);
  if (on('crate-added')) draw(414, 432, false);
}

function quayLamp(ctx, p) {
  const x = 502;
  rect(ctx, x - 4, 414, 8, 46, p.post, p.ink, 2);
  const glow = ctx.createRadialGradient(x, 408, 4, x, 408, 34);
  glow.addColorStop(0, p.lampGlow);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, 408, 34, 0, TAU);
  ctx.fill();
  poly(ctx, [[x - 11, 404], [x + 11, 404], [x + 7, 396], [x - 7, 396]], p.lampCore, p.ink, 2);
  rect(ctx, x - 13, 402, 26, 4, p.post, p.ink, 2);
  ctx.beginPath();
  ctx.moveTo(x, 396);
  ctx.lineTo(x, 388);
  ctx.strokeStyle = p.ink;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function cat(ctx, p, on) {
  if (on('cat-gone')) return;
  const x = 196;
  const y = 492;
  // Body, sitting: a rounded haunch, a chest and a tail curling round.
  ctx.beginPath();
  ctx.ellipse(x + 9, y - 9, 11, 9, 0, 0, TAU);
  shape(ctx, p.cat, p.ink, 2);
  ctx.beginPath();
  ctx.ellipse(x + 14, y - 20, 6, 8, -0.15, 0, TAU);
  shape(ctx, p.cat, p.ink, 2);
  disc(ctx, x + 15, y - 27, 6.5, p.cat, p.ink, 2);
  // Ears.
  poly(ctx, [[x + 10, y - 31], [x + 11, y - 38], [x + 15, y - 32]], p.cat, p.ink, 1.6);
  poly(ctx, [[x + 18, y - 32], [x + 21, y - 38], [x + 22, y - 30]], p.cat, p.ink, 1.6);
  // Tail.
  ctx.strokeStyle = p.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 1, y - 6);
  ctx.quadraticCurveTo(x - 8, y - 2, x - 2, y);
  ctx.stroke();
  ctx.lineWidth = 1.6;
  // Eyes.
  ctx.fillStyle = p.catEye;
  ctx.fillRect(x + 12, y - 29, 2, 2);
  ctx.fillRect(x + 17, y - 29, 2, 2);
}

function gull(ctx, p, on) {
  const cx = 300;
  const cy = 112;
  // The gull banks one way on print A and the other way on print B.
  const dir = on('gull-turned') ? -1 : 1;
  ctx.save();
  ctx.strokeStyle = p.ink;
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 26 * dir, cy + 4);
  ctx.quadraticCurveTo(cx - 13 * dir, cy - 15, cx - 2 * dir, cy - 1);
  ctx.quadraticCurveTo(cx + 11 * dir, cy - 16, cx + 26 * dir, cy + 3);
  ctx.stroke();
  // The body and the head, so the bird reads as a bird at a glance.
  ctx.beginPath();
  ctx.ellipse(cx, cy + 2, 8, 4.2, 0, 0, TAU);
  ctx.fillStyle = p.gullBody;
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + 7 * dir, cy - 2, 3.4, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = p.pennant;
  ctx.beginPath();
  ctx.moveTo(cx + 10 * dir, cy - 2);
  ctx.lineTo(cx + 16 * dir, cy - 1);
  ctx.lineTo(cx + 10 * dir, cy + 0.8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// --- the whole picture -----------------------------------------------------

/**
 * Paint one print of one plate.
 * @param ctx  a context already translated to the scene's origin
 * @param plate {palette, slips} as content.js describes it
 * @param isB  true to paint print B, whose slips differ
 */
export function paintScene(ctx, plate, isB) {
  const p = plate.palette;
  const keys = plate.keys || new Set();
  const on = (key) => isB && keys.has(key);
  ctx.save();
  ctx.fillStyle = p.sky[0];
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
  bandedSky(ctx, p);
  stars(ctx, p, on);
  moon(ctx, p, on);
  farShore(ctx, p);
  warehouse(ctx, p, on);
  house(ctx, p);
  clockTower(ctx, p, on);
  lighthouse(ctx, p, on);
  water(ctx, p);
  sailboat(ctx, p, on);
  rowboat(ctx, p, on);
  buoys(ctx, p, on);
  quayWall(ctx, p);
  fishStall(ctx, p, on);
  lobsterPots(ctx, p, on);
  barrel(ctx, p, on);
  crates(ctx, p, on);
  quayLamp(ctx, p);
  cat(ctx, p, on);
  gull(ctx, p, on);
  // A soft vignette holds the edge of the plate down and makes the middle read.
  const vig = ctx.createRadialGradient(SCENE_W / 2, SCENE_H / 2, 180, SCENE_W / 2, SCENE_H / 2, 360);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(6,4,12,0.28)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
  ctx.restore();
}
