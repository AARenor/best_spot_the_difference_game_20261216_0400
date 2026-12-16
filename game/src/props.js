// Every prop in the workshop, one painter each. A painter draws in local panel
// coordinates with its origin at the prop's bottom centre, so a prop is placed by
// (x, y) alone and a `flip` is a plain mirror about that point.
//
// A prop is a plain object:
//   { kind, x, y, hue, count, scale, flip, shift, rot, hidden }
// paintProp applies those fields; the painters only read hue/count.

import { PALETTE, INK, plate, inkPath, inkCircle, inkLine, inkText, shade, hueOf, FONT_SERIF } from './theme.js';

// Nominal half width and height of each prop, for building change boxes and for
// keeping rings inside a panel. Not exact art bounds: generous boxes ring better.
export const PROP_BOX = {
  wheel: { hw: 70, h: 132 },
  tyre: { hw: 64, h: 42 },
  stand: { hw: 58, h: 186 },
  toolbox: { hw: 56, h: 74 },
  spanners: { hw: 48, h: 126 },
  jar: { hw: 28, h: 70 },
  mug: { hw: 30, h: 64 },
  kettle: { hw: 52, h: 92 },
  plant: { hw: 46, h: 124 },
  stool: { hw: 40, h: 86 },
  cat: { hw: 58, h: 48 },
  lamp: { hw: 40, h: 84 },
  clock: { hw: 40, h: 80 },
  poster: { hw: 48, h: 116 },
  pump: { hw: 26, h: 122 },
  rags: { hw: 44, h: 58 },
};

/* ------------------------------------------------------------------ props */

function wheel(ctx, p) {
  const fill = hueOf(p.hue);
  const r = 60;
  const cy = -r - 4;
  // tyre
  ctx.beginPath();
  ctx.arc(0, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = shade(fill, -0.55);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();
  // rim: takes the prop's hue, so a recolour is unmistakable at a glance
  inkCircle(ctx, 0, cy, r - 12, fill, 3);
  inkCircle(ctx, 0, cy, r - 22, PALETTE.cream, 2);
  // spokes: the counted thing
  const n = p.count === undefined ? 10 : p.count;
  for (let i = 0; i < n; i += 1) {
    const a = (i / n) * Math.PI * 2 + 0.15;
    inkLine(ctx, Math.cos(a) * 7, cy + Math.sin(a) * 7, Math.cos(a) * (r - 13), cy + Math.sin(a) * (r - 13), 1.6, INK);
  }
  inkCircle(ctx, 0, cy, 9, PALETTE.amber, 3);
  inkCircle(ctx, 0, cy, 3, INK, 0);
  // valve stem: one off-centre detail, so a mirrored wheel reads as mirrored
  inkLine(ctx, 0, cy - r + 12, -4, cy - r - 6, 4, PALETTE.slate);
  inkCircle(ctx, -4, cy - r - 8, 4, PALETTE.red, 2);
}

function tyre(ctx, p) {
  const fill = hueOf(p.hue);
  ctx.beginPath();
  ctx.ellipse(0, -16, 58, 18, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, -22, 30, 8, 0, 0, Math.PI * 2);
  ctx.fillStyle = shade(fill, -0.45);
  ctx.fill();
  ctx.stroke();
  inkPath(ctx, (c) => {
    c.moveTo(-58, -10);
    c.lineTo(-58, -2);
    c.quadraticCurveTo(0, 14, 58, -2);
    c.lineTo(58, -10);
  }, fill, 3);
  // tread ticks
  for (let i = -2; i <= 2; i += 1) inkLine(ctx, i * 20, -29, i * 20, -35, 2, INK);
  // valve on the left shoulder only: the tyre's mirror tells
  inkLine(ctx, -44, -22, -52, -30, 3.4, PALETTE.slate);
  inkCircle(ctx, -53, -32, 4, PALETTE.red, 2);
}

function stand(ctx, p) {
  const fill = hueOf(p.hue);
  // tripod
  inkLine(ctx, 0, -4, -46, 0, 5, INK);
  inkLine(ctx, 0, -4, 46, 0, 5, INK);
  inkLine(ctx, 0, -4, 4, 0, 5, INK);
  // post
  plate(ctx, -7, -150, 14, 148, fill, 4, 3);
  // clamp arm
  plate(ctx, -6, -158, 46, 12, fill, 5, 3);
  // bike frame clamped in it
  inkPath(ctx, (c) => {
    c.moveTo(-34, -168);
    c.lineTo(14, -190);
    c.lineTo(30, -160);
    c.closePath();
  }, PALETTE.amber, 3);
  inkCircle(ctx, -36, -168, 14, PALETTE.cream, 3);
  inkCircle(ctx, 30, -160, 14, PALETTE.cream, 3);
  inkLine(ctx, -36, -168, -36, -176, 2, INK);
  inkLine(ctx, 30, -160, 30, -168, 2, INK);
  // clamp jaw
  inkCircle(ctx, 40, -152, 7, PALETTE.rust, 3);
}

function toolbox(ctx, p) {
  const fill = hueOf(p.hue);
  plate(ctx, -52, -46, 104, 44, fill, 6, 3);
  plate(ctx, -52, -62, 104, 20, shade(fill, -0.2), 6, 3);
  inkPath(ctx, (c) => {
    c.moveTo(-18, -62);
    c.lineTo(-18, -76);
    c.lineTo(18, -76);
    c.lineTo(18, -62);
  }, null, 4);
  inkLine(ctx, -10, -40, 10, -40, 4, INK);
  inkCircle(ctx, 0, -40, 4, PALETTE.amber, 2);
  inkLine(ctx, -52, -24, 52, -24, 2, INK);
  // a side handle on the right only, and a scraped-off label: the box's mirror
  inkPath(ctx, (c) => {
    c.moveTo(52, -40);
    c.lineTo(62, -36);
    c.lineTo(62, -22);
    c.lineTo(52, -18);
  }, shade(fill, -0.35), 2.5);
  plate(ctx, -46, -18, 26, 12, PALETTE.paper, 2, 2);
}

function spanners(ctx, p) {
  const fill = hueOf(p.hue);
  const n = p.count === undefined ? 3 : p.count;
  const xs = [-26, 0, 26, 52, -52];
  // Each slot's spanner is a different overall length: the top cap sits at a
  // different height and the hook rides with it. That makes a mirrored rack, and
  // a count change, plain to see.
  const tops = [-146, -128, -112, -136, -152];
  for (let i = 0; i < Math.min(n, 5); i += 1) {
    const x = xs[i];
    const top = tops[i];
    // hook, sitting on the pegboard rail
    inkLine(ctx, x, -128, x, top + 8, 2.5, INK);
    inkCircle(ctx, x, top + 4, 3, INK, 0);
    // shaft runs all the way down to the jaw
    plate(ctx, x - 4, top + 12, 8, -20 - top, fill, 3, 3);
    // ring jaw at the top of the shaft
    inkCircle(ctx, x, top + 12, 9, fill, 3);
    inkCircle(ctx, x, top + 12, 3.4, PALETTE.cream, 2);
    // open jaw at the foot
    inkPath(ctx, (c) => {
      c.moveTo(x - 9, 0);
      c.lineTo(x - 9, -8);
      c.lineTo(x - 3.5, -8);
      c.lineTo(x - 3.5, -2);
      c.lineTo(x + 3.5, -2);
      c.lineTo(x + 3.5, -8);
      c.lineTo(x + 9, -8);
      c.lineTo(x + 9, 0);
    }, fill, 3);
  }
}

function jar(ctx, p) {
  const fill = hueOf(p.hue);
  const n = p.count === undefined ? 6 : p.count;
  plate(ctx, -24, -60, 48, 56, fill, 8, 3);
  plate(ctx, -26, -70, 52, 12, PALETTE.sand, 4, 3);
  // Screws inside, drawn big enough that one more or one fewer is obvious.
  for (let i = 0; i < Math.min(n, 9); i += 1) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = -15 + col * 15;
    const y = -34 + row * 16;
    inkCircle(ctx, x, y, 6.2, shade(fill, -0.5), 2);
    inkLine(ctx, x - 4, y, x + 4, y, 2, INK);
    inkLine(ctx, x, y - 4, x, y + 4, 1.4, INK);
  }
}

function mug(ctx, p) {
  const fill = hueOf(p.hue);
  inkPath(ctx, (c) => {
    c.moveTo(14, -46);
    c.bezierCurveTo(40, -50, 40, -18, 14, -20);
  }, null, 4);
  plate(ctx, -22, -52, 40, 50, fill, 7, 3);
  inkPath(ctx, (c) => {
    c.moveTo(-18, -48);
    c.quadraticCurveTo(0, -42, 14, -48);
  }, null, 2);
  // steam
  ctx.globalAlpha = 0.85;
  inkPath(ctx, (c) => {
    c.moveTo(-10, -60);
    c.quadraticCurveTo(-2, -68, -10, -76);
    c.quadraticCurveTo(-18, -84, -10, -90);
  }, null, 2.4, shade(fill, 0.5));
  inkPath(ctx, (c) => {
    c.moveTo(6, -58);
    c.quadraticCurveTo(14, -66, 6, -74);
  }, null, 2.4, shade(fill, 0.5));
  ctx.globalAlpha = 1;
}

function kettle(ctx, p) {
  const fill = hueOf(p.hue);
  inkPath(ctx, (c) => {
    c.moveTo(-32, -8);
    c.lineTo(-28, -58);
    c.quadraticCurveTo(0, -70, 28, -58);
    c.lineTo(32, -8);
    c.closePath();
  }, fill, 3);
  // spout
  inkPath(ctx, (c) => {
    c.moveTo(28, -50);
    c.lineTo(50, -70);
    c.lineTo(54, -64);
    c.lineTo(33, -42);
  }, fill, 3);
  // handle
  inkPath(ctx, (c) => {
    c.moveTo(-26, -56);
    c.quadraticCurveTo(0, -92, 26, -56);
  }, null, 4);
  inkLine(ctx, -32, -12, 32, -12, 3, INK);
  plate(ctx, -12, -78, 24, 9, PALETTE.sand, 3, 3);
  inkCircle(ctx, 0, -80, 3.4, PALETTE.amber, 2);
}

function plant(ctx, p) {
  const fill = hueOf(p.hue);
  const leaf = PALETTE.moss;
  // leaves
  const leaves = [
    [-30, -74, -0.7], [-6, -96, -0.15], [22, -86, 0.55], [-44, -104, -1.0],
    [12, -116, 0.25], [34, -108, 0.9], [-20, -116, -0.35],
  ];
  for (const [lx, ly, rot] of leaves) {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(rot);
    inkPath(ctx, (c) => {
      c.moveTo(0, 0);
      c.bezierCurveTo(14, -6, 30, -18, 34, -34);
      c.bezierCurveTo(18, -34, 4, -20, 0, 0);
    }, leaf, 3);
    ctx.restore();
  }
  // pot
  inkPath(ctx, (c) => {
    c.moveTo(-34, 0);
    c.lineTo(-24, -60);
    c.lineTo(24, -60);
    c.lineTo(34, 0);
    c.closePath();
  }, fill, 3);
  plate(ctx, -30, -70, 60, 14, shade(fill, -0.25), 4, 3);
}

function stool(ctx, p) {
  const fill = hueOf(p.hue);
  // legs
  inkLine(ctx, -22, -34, -32, 0, 5, INK);
  inkLine(ctx, 22, -34, 32, 0, 5, INK);
  inkLine(ctx, 0, -34, 0, 0, 5, INK);
  inkLine(ctx, -26, -20, 26, -20, 3, INK);
  // seat cushion
  plate(ctx, -34, -44, 68, 16, fill, 7, 3);
  inkPath(ctx, (c) => {
    c.moveTo(-30, -44);
    c.quadraticCurveTo(0, -54, 30, -44);
  }, fill, 3);
}

function cat(ctx, p) {
  const fill = hueOf(p.hue);
  const dark = shade(fill, -0.3);
  // tail curled around
  inkPath(ctx, (c) => {
    c.moveTo(30, -6);
    c.quadraticCurveTo(56, -8, 50, -22);
    c.quadraticCurveTo(46, -30, 34, -26);
  }, null, 7, dark);
  // body
  inkPath(ctx, (c) => {
    c.moveTo(-34, -4);
    c.quadraticCurveTo(-36, -34, -4, -34);
    c.quadraticCurveTo(30, -34, 34, -12);
    c.quadraticCurveTo(34, -2, 22, -2);
    c.lineTo(-24, -2);
    c.closePath();
  }, fill, 3);
  // head
  inkCircle(ctx, -32, -18, 15, fill, 3);
  // ears
  inkPath(ctx, (c) => {
    c.moveTo(-44, -28);
    c.lineTo(-42, -42);
    c.lineTo(-32, -30);
  }, fill, 3);
  inkPath(ctx, (c) => {
    c.moveTo(-24, -30);
    c.lineTo(-20, -42);
    c.lineTo(-14, -28);
  }, fill, 3);
  // face
  inkLine(ctx, -37, -19, -33, -19, 2, INK);
  inkLine(ctx, -25, -19, -21, -19, 2, INK);
  inkCircle(ctx, -29, -12, 2.4, INK, 0);
  // stripes
  inkLine(ctx, -8, -28, -8, -14, 3, dark);
  inkLine(ctx, 4, -30, 4, -12, 3, dark);
  inkLine(ctx, 16, -26, 16, -10, 3, dark);
}

function lamp(ctx, p) {
  const fill = hueOf(p.hue);
  // cable and flex
  inkLine(ctx, 0, -84, 0, -180, 2.4, INK);
  inkLine(ctx, 0, -180, 26, -180, 2.4, INK);
  // glow
  const g = ctx.createRadialGradient(0, -30, 4, 0, -30, 78);
  g.addColorStop(0, 'rgba(246,169,59,0.55)');
  g.addColorStop(1, 'rgba(246,169,59,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, -30, 78, 0, Math.PI * 2);
  ctx.fill();
  // shade
  inkPath(ctx, (c) => {
    c.moveTo(-38, 0);
    c.lineTo(-16, -52);
    c.lineTo(16, -52);
    c.lineTo(38, 0);
    c.closePath();
  }, fill, 3);
  inkLine(ctx, -38, 0, 38, 0, 3, INK);
  // bulb
  ctx.globalAlpha = 0.95;
  inkCircle(ctx, 0, 4, 8, PALETTE.amber, 3);
  ctx.globalAlpha = 1;
  inkCircle(ctx, 0, -54, 5, PALETTE.sand, 3);
}

function clock(ctx, p) {
  const fill = hueOf(p.hue);
  inkCircle(ctx, 0, -40, 38, fill, 3);
  inkCircle(ctx, 0, -40, 31, PALETTE.paper, 2);
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const r1 = i % 3 === 0 ? 23 : 27;
    inkLine(ctx, Math.cos(a) * r1, -40 + Math.sin(a) * r1, Math.cos(a) * 29, -40 + Math.sin(a) * 29, i % 3 === 0 ? 3 : 1.6, INK);
  }
  inkLine(ctx, 0, -40, 0, -40 - 18, 3, INK);
  inkLine(ctx, 0, -40, 12, -40 + 7, 3, INK);
  inkCircle(ctx, 0, -40, 3, PALETTE.red, 0);
  // A second hand at an off angle, and a maker's mark: both break the clock's
  // left-right symmetry so a mirrored clock is never a silent difference.
  inkLine(ctx, 0, -40, -15, -40 - 10, 2.2, PALETTE.rust);
  inkText(ctx, 'SEVEN', 0, -24, { size: 7, weight: 'bold', font: FONT_SERIF, color: INK, align: 'center' });
}

function poster(ctx, p) {
  const fill = hueOf(p.hue);
  plate(ctx, -46, -112, 92, 112, fill, 4, 3);
  plate(ctx, -38, -104, 76, 96, PALETTE.paper, 2, 2);
  // a wheel and a chevron, the shop's emblem
  inkCircle(ctx, 0, -62, 22, null, 4);
  inkCircle(ctx, 0, -62, 4, INK, 0);
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    inkLine(ctx, Math.cos(a) * 4, -62 + Math.sin(a) * 4, Math.cos(a) * 21, -62 + Math.sin(a) * 21, 1.4, INK);
  }
  inkPath(ctx, (c) => {
    c.moveTo(-24, -22);
    c.lineTo(-12, -32);
    c.lineTo(0, -22);
    c.lineTo(12, -32);
    c.lineTo(24, -22);
  }, null, 3, PALETTE.rust);
  inkLine(ctx, -30, -100, 30, -100, 3, INK);
  // "No.2" mark in the top-right corner only, plus a price tag on the left:
  // the poster is not mirror-symmetric, so a flip of it always shows.
  inkText(ctx, 'No.2', 20, -84, { size: 13, weight: 'bold', font: FONT_SERIF, color: INK, align: 'right' });
  inkPath(ctx, (c) => {
    c.moveTo(-34, -78);
    c.lineTo(-20, -78);
    c.lineTo(-14, -70);
    c.lineTo(-20, -62);
    c.lineTo(-34, -62);
    c.closePath();
  }, PALETTE.amber, 2);
}

function pump(ctx, p) {
  const fill = hueOf(p.hue);
  plate(ctx, -22, -10, 44, 10, shade(fill, -0.35), 3, 3);
  plate(ctx, -7, -100, 14, 92, fill, 5, 3);
  // hose
  inkPath(ctx, (c) => {
    c.moveTo(6, -86);
    c.bezierCurveTo(34, -80, 30, -40, 8, -34);
  }, null, 3.4, INK);
  inkCircle(ctx, 8, -34, 5, PALETTE.slate, 3);
  // handle
  plate(ctx, -24, -110, 48, 10, PALETTE.amber, 5, 3);
  // gauge
  inkCircle(ctx, -6, -58, 9, PALETTE.paper, 3);
  inkLine(ctx, -6, -58, 1, -64, 2, PALETTE.red);
}

function rags(ctx, p) {
  const fill = hueOf(p.hue);
  const n = p.count === undefined ? 3 : p.count;
  const cols = [PALETTE.rose, PALETTE.sky, PALETTE.sand, PALETTE.moss, PALETTE.plum];
  // Five slots, each a different colour and a different height, so one more or
  // one fewer rag is never ambiguous.
  for (let i = 0; i < Math.min(n, 5); i += 1) {
    const x = -26 + i * 12;
    inkPath(ctx, (c) => {
      c.moveTo(x - 11, -26);
      c.quadraticCurveTo(x - 3, -52 - i * 6, x + 10, -36 - i * 5);
      c.quadraticCurveTo(x + 4, -24, x + 11, -22);
      c.closePath();
    }, cols[i % cols.length], 3);
  }
  // crate
  inkPath(ctx, (c) => {
    c.moveTo(-40, 0);
    c.lineTo(-36, -30);
    c.lineTo(36, -30);
    c.lineTo(40, 0);
    c.closePath();
  }, fill, 3);
  inkLine(ctx, -38, -18, 38, -18, 2, INK);
}

export const PAINTERS = {
  wheel, tyre, stand, toolbox, spanners, jar, mug, kettle, plant, stool, cat, lamp, clock, poster, pump, rags,
};

// Applies a prop's fields and calls its painter. `hidden` is the vanish change.
export function paintProp(ctx, prop) {
  if (prop.hidden) return;
  const painter = PAINTERS[prop.kind];
  if (!painter) return;
  ctx.save();
  ctx.translate(prop.x + (prop.shift || 0), prop.y);
  if (prop.flip) ctx.scale(-1, 1);
  const s = prop.scale || 1;
  if (s !== 1) ctx.scale(s, s);
  if (prop.rot) ctx.rotate(prop.rot);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  painter(ctx, prop);
  ctx.restore();
}
