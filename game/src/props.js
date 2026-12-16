// props.js -- the eighteen things that sit on the attic plate. Every painter
// works in local coordinates with the object centred on the origin, fills its
// shapes with the print's own colours, outlines in near-black, and keeps the
// same anchor whatever the variant flags say, so a difference never moves an
// object, only changes it.

import { rr, line, disc, ring } from './palette.js';

const TAU = Math.PI * 2;

// Things that hang on the wall get a radial aura; the rest stand on a surface
// and get a soft elliptical shadow under them.
const HANGING = new Set(['window', 'lamp', 'clock', 'moth', 'gear', 'bell']);

// A variant flag may be a literal CSS colour or just a truthy switch. A truthy switch
// takes the contrasting alternate its call site names; anything else keeps the default.
function pick(value, fallback, alternate) {
  if (typeof value === 'string' && value) return value;
  return value ? alternate : fallback;
}

function inkShape(ctx, pal, fill, lw) {
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (lw) {
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

function box(ctx, pal, x, y, w, h, r, fill, lw) {
  rr(ctx, x, y, w, h, r);
  inkShape(ctx, pal, fill, lw == null ? 1.6 : lw);
}

function oval(ctx, pal, x, y, rx, ry, fill, lw) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), 0, 0, TAU);
  inkShape(ctx, pal, fill, lw == null ? 1.6 : lw);
}

function poly(ctx, pal, pts, fill, lw) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  inkShape(ctx, pal, fill, lw == null ? 1.6 : lw);
}

function strokeLine(ctx, colour, width, x1, y1, x2, y2) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  line(ctx, x1, y1, x2, y2);
}

/* ------------------------------------------------------------------ pieces */

function book(ctx, pal, x, y, w, h, cover) {
  box(ctx, pal, x, y, w, h, 1.5, cover, 1.5);
  box(ctx, pal, x + w - 8, y + 2.5, 5.5, h - 5, 1, pal.paper, 1.2);
  strokeLine(ctx, pal.ink, 1.2, x + 6, y + 2.5, x + 6, y + h - 2.5);
  strokeLine(ctx, pal.ink, 1.2, x + 9, y + 2.5, x + 9, y + h - 2.5);
}

function frond(ctx, pal, tx, ty) {
  const bx = 0;
  const by = 3;
  const mx = (bx + tx) * 0.5;
  const my = (by + ty) * 0.52;
  const bend = tx >= 0 ? 4.5 : -4.5;
  ctx.beginPath();
  ctx.moveTo(bx, by);
  ctx.quadraticCurveTo(mx, my, tx, ty);
  ctx.quadraticCurveTo(mx + bend, my + 5, bx, by);
  ctx.closePath();
  ctx.fillStyle = pal.cast.sage;
  ctx.fill();
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx, by);
  ctx.quadraticCurveTo(mx, my + 0.8, tx * 0.9, ty * 0.9);
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.2;
  ctx.stroke();
}

function leg(ctx, pal, hx, hy, tx, ty, w1, w2) {
  const dx = tx - hx;
  const dy = ty - hy;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  ctx.beginPath();
  ctx.moveTo(hx + nx * w1, hy + ny * w1);
  ctx.lineTo(tx + nx * w2, ty + ny * w2);
  ctx.lineTo(tx - nx * w2, ty - ny * w2);
  ctx.lineTo(hx - nx * w1, hy - ny * w1);
  ctx.closePath();
  inkShape(ctx, pal, pal.cast.brass, 1.4);
}

function bird(ctx, pal, x, y) {
  // A filled gull: two swept wings over a fat chest and a forked tail. Twenty-two pixels across
  // at scale 1 and heavy enough to paint over 300 pixels, so a bird more or less on the pane is
  // plain to see.
  ctx.beginPath();
  ctx.moveTo(x - 9.4, y - 11.2);
  ctx.quadraticCurveTo(x - 6.2, y - 0.6, x - 3, y + 3.8);
  ctx.quadraticCurveTo(x - 2.55, y + 6.1, x - 3.8, y + 7.6);
  ctx.lineTo(x, y + 9.9);
  ctx.lineTo(x + 3.8, y + 7.6);
  ctx.quadraticCurveTo(x + 2.55, y + 6.1, x + 3, y + 3.8);
  ctx.quadraticCurveTo(x + 6.2, y - 0.6, x + 9.4, y - 11.2);
  ctx.quadraticCurveTo(x + 4.7, y - 9.2, x + 2.7, y - 8.6);
  ctx.quadraticCurveTo(x + 1.2, y - 7, x, y - 6.4);
  ctx.quadraticCurveTo(x - 1.2, y - 7, x - 2.7, y - 8.6);
  ctx.quadraticCurveTo(x - 4.7, y - 9.2, x - 9.4, y - 11.2);
  ctx.closePath();
  ctx.fillStyle = pal.ink;
  ctx.fill();
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 2.2;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.lineJoin = 'miter';
}

function route(ctx, pal, pts, colour) {
  for (let i = 1; i < pts.length; i++) {
    const x1 = pts[i - 1][0];
    const y1 = pts[i - 1][1];
    const x2 = pts[i][0];
    const y2 = pts[i][1];
    const n = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / 2.7));
    for (let j = i === 1 ? 0 : 1; j <= n; j++) {
      const t = j / n;
      disc(ctx, x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, 2.7, colour);
    }
  }
}

function hand(ctx, pal, angle, len, width, tail) {
  // A hand with a small counterweight past the pin: `tail` is its length behind the centre.
  const x = Math.sin(angle) * len;
  const y = -Math.cos(angle) * len;
  const bx = -Math.sin(angle) * (tail || 0);
  const by = Math.cos(angle) * (tail || 0);
  ctx.lineCap = 'round';
  strokeLine(ctx, pal.ink, width, bx, by, x, y);
  ctx.lineCap = 'butt';
}

/* ----------------------------------------------------------------- painters */

function paintJar(ctx, pal, v) {
  const S = pal.cast;
  const bodyTop = v.taller ? -30 : -20;
  const lidTop = v.taller ? -41 : -31;
  const bodyBottom = 26;
  const liquid = pick(v.hue, S.teal, S.rust);

  box(ctx, pal, -17, bodyTop, 34, bodyBottom - bodyTop, 7, S.glass, 1.7);

  const surface = v.taller ? -8 : 2;
  rr(ctx, -13.5, surface, 27, bodyBottom - 3 - surface, 6);
  ctx.fillStyle = liquid;
  ctx.fill();
  oval(ctx, pal, 0, surface, 13.5, 2.4, liquid, 1.2);
  disc(ctx, -4.5, surface + 7, 1.7, S.wax);
  disc(ctx, 4, surface + 13, 2.1, S.wax);
  disc(ctx, -1.5, surface + 18, 1.4, S.wax);

  strokeLine(ctx, pal.paper, 1.8, -12.5, bodyTop + 6, -12.5, bodyBottom - 8);
  strokeLine(ctx, pal.paper, 1.4, 10.5, bodyTop + 8, 10.5, bodyTop + 15);

  box(ctx, pal, -14, lidTop, 28, 10, 3, S.brass, 1.6);
  strokeLine(ctx, pal.ink, 1.2, -14, lidTop + 5, 14, lidTop + 5);
  disc(ctx, 0, lidTop - 1.2, 2.2, S.brass);
  ring(ctx, 0, lidTop - 1.2, 2.2, 1.2, pal.ink);
}

function paintBooks(ctx, pal, v) {
  const S = pal.cast;
  const top = pick(v.hue, S.sage, S.rust);
  book(ctx, pal, -25, 10, 47, 12, S.rust);
  book(ctx, pal, -22, -2, 48, 12, v.more ? S.brass : top);
  if (v.more) book(ctx, pal, -25, -14, 46, 12, top);
}

function paintWindow(ctx, pal, v) {
  const S = pal.cast;
  box(ctx, pal, -27, -32, 54, 64, 2, pal.sky, 1.4);
  ctx.beginPath();
  ctx.rect(-27, 10, 54, 22);
  ctx.fillStyle = pal.skyDeep;
  ctx.fill();

  if (!v.moonless) {
    // The moon and its cool halo: taking the moon out of the pane takes the whole glow with it.
    ring(ctx, 15, -17, 11.6, 3.6, pal.skyDeep);
    disc(ctx, 15, -17, 7.5, S.wax);
    ring(ctx, 15, -17, 7.5, 1.2, pal.ink);
    disc(ctx, 17.5, -14.5, 1.4, pal.skyDeep);
    disc(ctx, 12.5, -19.5, 1, pal.skyDeep);
  }

  // Three places on the glass, kept clear of the muntins, the moon and each other: the first two
  // are the plain flock, so taking one bird off or adding one is a whole silhouette's change.
  const flock = [
    [-16, -20],
    [16, 16],
    [-16, 16]
  ];
  const n = v.birds == null
    ? 2
    : Math.min(flock.length, Math.max(0, Math.round(Number(v.birds)) || 0));
  for (let i = 0; i < n; i++) bird(ctx, pal, flock[i][0], flock[i][1]);

  box(ctx, pal, -2.6, -32, 5.2, 64, 1, pal.beam, 1.3);
  box(ctx, pal, -27, -2.6, 54, 5.2, 1, pal.beam, 1.3);

  box(ctx, pal, -33, -38, 66, 7, 2, pal.beam, 1.7);
  box(ctx, pal, -33, 31, 66, 7, 2, pal.beam, 1.7);
  box(ctx, pal, -33, -38, 7, 76, 2, pal.beam, 1.7);
  box(ctx, pal, 26, -38, 7, 76, 2, pal.beam, 1.7);
}

function paintLamp(ctx, pal, v) {
  const S = pal.cast;
  const mount = -30;
  const body = v.low ? 5 : 0;

  strokeLine(ctx, S.iron, 1.5, 0, mount, 0, -9 + body);
  for (let y = mount + 4; y < -8 + body; y += 7) ring(ctx, 0, y, 2.4, 1.2, S.iron);
  disc(ctx, 0, mount, 3.4, S.iron);
  ring(ctx, 0, mount, 3.4, 1.2, pal.ink);

  // A dark lantern is the same lantern with the glass gone to smoke and the brass gone dull,
  // so the whole body reads unlit rather than just losing its flame.
  const capColour = v.dark ? pal.dim : S.brass;
  const glassColour = v.dark ? S.iron : S.glass;

  box(ctx, pal, -8, -11 + body, 16, 8, 2.5, capColour, 1.5);
  box(ctx, pal, -13, -5 + body, 26, 28, 9, glassColour, 1.7);
  oval(ctx, pal, 0, 17.5 + body, 9.5, 4, v.dark ? pal.dim : pal.accent, 1.2);

  if (!v.dark) {
    ctx.beginPath();
    ctx.moveTo(0, -2.5);
    ctx.quadraticCurveTo(-4.6, 3.5, 0, 10);
    ctx.quadraticCurveTo(4.6, 3.5, 0, -2.5);
    ctx.closePath();
    ctx.fillStyle = pal.lamp;
    ctx.fill();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    disc(ctx, 0, 5, 1.8, S.wax);
    strokeLine(ctx, pal.ink, 1.7, 0, 10, 0, 15);
  } else {
    strokeLine(ctx, pal.ink, 1.7, 0, 10 + body, 0, 15 + body);
    ctx.strokeStyle = S.wool;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, 9);
    ctx.quadraticCurveTo(-4, 4, -1, -1);
    ctx.quadraticCurveTo(2, -5, 0.5, -9);
    ctx.stroke();
  }
}

function paintGlobe(ctx, pal, v) {
  const S = pal.cast;
  const sea = pick(v.hue, S.teal, S.rust);
  const lean = v.lean ? -0.56 : -0.3;

  oval(ctx, pal, 0, 25, 16, 4.5, S.brass, 1.6);
  box(ctx, pal, -2.5, 12, 5, 11, 1.5, S.brass, 1.3);

  ctx.save();
  ctx.translate(0, -6);
  ctx.rotate(lean);

  ctx.beginPath();
  ctx.arc(0, 0, 17, 0, TAU);
  ctx.fillStyle = sea;
  ctx.fill();
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.7;
  ctx.stroke();

  const lands = [
    [-5.5, -5, 6.4, 4.6, 0.35],
    [5, 2.5, 5, 6.2, -0.35],
    [2.5, -11, 3.6, 2.4, 0.5]
  ];
  for (const l of lands) {
    ctx.beginPath();
    ctx.ellipse(l[0], l[1], l[2], l[3], l[4], 0, TAU);
    ctx.fillStyle = S.sage;
    ctx.fill();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(0, 0, 12.5, -2.35, -1.35);
  ctx.strokeStyle = pal.paper;
  ctx.lineWidth = 1.7;
  ctx.stroke();

  ring(ctx, 0, 0, 18.7, 3.4, pal.ink);
  ring(ctx, 0, 0, 18.7, 1.8, S.brass);
  disc(ctx, 0, -18.7, 2, S.iron);
  disc(ctx, 0, 18.7, 2, S.iron);

  ctx.restore();
}

function paintCandle(ctx, pal, v) {
  const S = pal.cast;
  const top = v.tall ? -28 : -16;

  oval(ctx, pal, 0, 24, 16, 4.6, S.brass, 1.6);
  oval(ctx, pal, 0, 20.5, 12, 3, S.brass, 1.2);
  box(ctx, pal, -7, top, 14, 24 - top, 2, S.wax, 1.5);
  box(ctx, pal, 5.2, top + 2, 3.2, 8, 1.6, S.wax, 1.2);
  box(ctx, pal, -9.4, top + 8, 3.4, 10, 1.7, S.wax, 1.2);

  if (!v.out) {
    strokeLine(ctx, pal.ink, 1.6, 0, top, 0, top - 4);
    ctx.beginPath();
    ctx.moveTo(0, top - 4);
    ctx.quadraticCurveTo(-5.5, top - 9, 0, top - 16);
    ctx.quadraticCurveTo(5.5, top - 9, 0, top - 4);
    ctx.closePath();
    ctx.fillStyle = pal.lamp;
    ctx.fill();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    disc(ctx, 0, top - 8.5, 1.9, S.wax);
  } else {
    // Snuffed: the wax top is burnt to a dark crater, the wick stands blackened above it and a
    // thin wisp of smoke, filled in the wall's own colour, drifts up and left off the tip.
    oval(ctx, pal, 0, top + 0.8, 9.4, 3.4, pal.dim, 1);
    oval(ctx, pal, 0, top + 0.2, 5.2, 2.2, pal.ink, 0);
    strokeLine(ctx, pal.ink, 4.6, 0, top, 0, top - 7);
    disc(ctx, 0, top - 7.4, 2.9, pal.ink);
    ctx.beginPath();
    ctx.moveTo(-1.8, top - 7);
    ctx.bezierCurveTo(-11.4, top - 11.5, 9, top - 15, -0.6, top - 20);
    ctx.bezierCurveTo(-8.4, top - 23.5, -11, top - 26, -14, top - 28);
    ctx.bezierCurveTo(-9, top - 25.5, -3.4, top - 23, 1.2, top - 19.5);
    ctx.bezierCurveTo(10.4, top - 15, -3.4, top - 11.5, 2.6, top - 7);
    ctx.closePath();
    ctx.fillStyle = pal.wall;
    ctx.fill();
    ctx.strokeStyle = pal.dim;
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }
}

function paintFern(ctx, pal, v) {
  const S = pal.cast;
  const potColour = pick(v.hue, S.rust, S.teal);
  const fronds = [
    [-25, -19],
    [-14, -30],
    [-1, -34],
    [12, -29],
    [23, -17]
  ];
  if (v.extra) fronds.push([-27, -4], [26, -5], [9, -33]);
  for (const f of fronds) frond(ctx, pal, f[0], f[1]);

  poly(ctx, pal, [[-15, 8], [15, 8], [10, 27], [-10, 27]], potColour, 1.6);
  box(ctx, pal, -16, 2, 32, 7, 2, potColour, 1.5);
  ctx.beginPath();
  ctx.ellipse(0, 4.8, 13.6, 2.6, 0, 0, TAU);
  ctx.fillStyle = pal.dim;
  ctx.fill();
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.2;
  ctx.stroke();
}

function paintDividers(ctx, pal, v) {
  const S = pal.cast;
  const spread = v.wide ? 19 : 12;

  leg(ctx, pal, 0, -16, -spread, 21, 2.7, 1.7);
  leg(ctx, pal, 0, -16, spread, 21, 2.7, 1.7);
  poly(ctx, pal, [[-spread - 1.9, 20.6], [-spread + 1.9, 20.6], [-spread, 27]], S.iron, 1.2);
  poly(ctx, pal, [[spread - 1.9, 20.6], [spread + 1.9, 20.6], [spread, 27]], S.iron, 1.2);
  disc(ctx, 0, -16, 5.2, S.iron);
  ring(ctx, 0, -16, 5.2, 1.3, pal.ink);
  strokeLine(ctx, S.brass, 3.6, 0, -23, 0, -18);
  ring(ctx, 0, -25.5, 4.2, 3.4, pal.ink);
  ring(ctx, 0, -25.5, 4.2, 2, S.brass);
}

function paintChart(ctx, pal, v) {
  const S = pal.cast;
  box(ctx, pal, -32, -24, 64, 48, 3, pal.paper, 1.6);

  ctx.strokeStyle = pal.dim;
  ctx.lineWidth = 1.2;
  for (let x = -24; x <= 24; x += 12) line(ctx, x, -18, x, 20);
  for (let y = -18; y <= 18; y += 12) line(ctx, -28, y, 28, y);

  poly(ctx, pal, [
    [-30, -19], [-18, -19], [-9, -10], [-14, -2],
    [-7, 6], [-12, 15], [-5, 21], [-30, 21]
  ], S.sage, 1.2);
  disc(ctx, 12, 2, 3.6, S.sage);
  ring(ctx, 12, 2, 3.6, 1.2, pal.ink);

  ring(ctx, 20, -13, 5.2, 1.2, pal.ink);
  strokeLine(ctx, pal.ink, 1.2, 20, -17.2, 20, -8.8);
  strokeLine(ctx, pal.ink, 1.2, 15.8, -13, 24.2, -13);

  if (!v.noroute) {
    route(ctx, pal, [[-1, -15], [7, -8], [2, 0], [13, 7], [9, 16]], S.rust);
  }

  if (v.stamp) {
    // A filled stamp disc with its ring, over the chart's corner: 24 px across, semi-transparent
    // red so the chart's own lines show through the ink.
    ctx.save();
    ctx.globalAlpha = 0.7;
    disc(ctx, 19, 11, 12, S.rust);
    ctx.restore();
    ring(ctx, 19, 11, 12, 2.6, S.rust);
    ring(ctx, 19, 11, 7.4, 1.9, S.rust);
    disc(ctx, 19, 11, 1.5, pal.paper);
  }
}

function paintChest(ctx, pal, v) {
  const S = pal.cast;
  const band = v.brass ? S.brass : S.iron;

  if (v.open) {
    rr(ctx, -26, -11, 52, 13, 5);
    ctx.fillStyle = pal.ink;
    ctx.fill();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  box(ctx, pal, -29, 0, 58, 23, 4, S.wood, 1.7);
  strokeLine(ctx, pal.ink, 1.2, -27, 8, 27, 8);
  strokeLine(ctx, pal.ink, 1.2, -27, 16, 27, 16);
  for (const x of [-19, 13]) box(ctx, pal, x, 0, 6, 23, 1, band, 1.2);

  ctx.save();
  if (v.open) ctx.translate(0, -16);
  ctx.beginPath();
  ctx.moveTo(-30, 2);
  ctx.lineTo(-30, -5);
  ctx.quadraticCurveTo(-30, -17, 0, -17);
  ctx.quadraticCurveTo(30, -17, 30, -5);
  ctx.lineTo(30, 2);
  ctx.closePath();
  ctx.fillStyle = S.wood;
  ctx.fill();
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.7;
  ctx.stroke();
  for (const x of [-19, 13]) box(ctx, pal, x, -14, 6, 14, 1, band, 1.2);
  strokeLine(ctx, pal.ink, 1.2, -28, -3, 28, -3);
  box(ctx, pal, -5, -7, 10, 9, 2, band, 1.2);
  disc(ctx, 0, -3, 1.5, pal.ink);
  ctx.restore();
}

function paintClock(ctx, pal, v) {
  const S = pal.cast;

  disc(ctx, 0, 0, 24, S.brass);
  ring(ctx, 0, 0, 24, 1.8, pal.ink);
  disc(ctx, 0, 0, 20.5, pal.paper);
  ring(ctx, 0, 0, 20.5, 1.2, pal.ink);

  for (let i = 0; i < 12; i++) {
    const a = i * TAU / 12;
    const r1 = i % 3 === 0 ? 15 : 16.5;
    const x1 = Math.sin(a) * r1;
    const y1 = -Math.cos(a) * r1;
    const x2 = Math.sin(a) * 18.5;
    const y2 = -Math.cos(a) * 18.5;
    strokeLine(ctx, pal.ink, i % 3 === 0 ? 2 : 1.2, x1, y1, x2, y2);
  }

  const hour = v.late ? 4 : 10;
  const minute = v.late ? 40 : 10;
  // Both hands go three pixels thick with a short counterweight when the hour turns; the plain
  // clock keeps the slimmer hands it always had.
  const hw = v.late ? 3.6 : 2.6;
  const mw = v.late ? 3.4 : 1.8;
  const cw = v.late ? 8.4 : 0;
  hand(ctx, pal, hour * TAU / 12 + (minute / 60) * TAU / 12, v.late ? 13 : 11, hw, cw + 1.2);
  hand(ctx, pal, minute * TAU / 60, v.late ? 18 : 15, mw, cw + 2.2);
  if (v.late) {
    // The counterweights: a small brass bob at the butt of each hand.
    for (const [a, len] of [[hour * TAU / 12 + (minute / 60) * TAU / 12, cw + 1.2], [minute * TAU / 60, cw + 2.2]]) {
      disc(ctx, -Math.sin(a) * len, Math.cos(a) * len, 2.6, S.iron);
      ring(ctx, -Math.sin(a) * len, Math.cos(a) * len, 2.6, 1.2, pal.ink);
    }
  }
  disc(ctx, 0, 0, v.late ? 3.8 : 2.6, S.iron);
  ring(ctx, 0, 0, v.late ? 3.8 : 2.6, 1.2, pal.ink);
}

function paintMoth(ctx, pal, v) {
  const S = pal.cast;
  const wing = pick(v.hue, S.brass, S.teal);

  box(ctx, pal, -25, -21, 50, 42, 2, S.wood, 1.7);
  box(ctx, pal, -21, -17, 42, 34, 1, pal.paper, 1.2);

  ctx.save();
  if (v.turned) ctx.rotate(Math.PI);

  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(s * 8.6, -3, 8.4, 9.6, s * 0.42, 0, TAU);
    ctx.fillStyle = wing;
    ctx.fill();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(s * 6.6, 7.4, 5.6, 6.4, -s * 0.38, 0, TAU);
    ctx.fillStyle = wing;
    ctx.fill();
    ctx.stroke();
    disc(ctx, s * 9.4, -3.4, 2.5, pal.paper);
    ring(ctx, s * 9.4, -3.4, 2.5, 1.2, pal.ink);
  }

  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.2;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * 2, -8);
    ctx.quadraticCurveTo(s * 5, -14, s * 8, -15.5);
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.ellipse(0, 1.5, 3.2, 9, 0, 0, TAU);
  ctx.fillStyle = S.iron;
  ctx.fill();
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  disc(ctx, 0, -8.6, 2.9, S.iron);
  ring(ctx, 0, -8.6, 2.9, 1.2, pal.ink);
  disc(ctx, 0, -1, 1.3, S.brass);

  ctx.restore();
}

function paintBottle(ctx, pal, v) {
  const S = pal.cast;
  const liquid = pick(v.hue, S.teal, S.rust);
  // Plainly full to just under the shoulder; drained to a hard line low in the glass, with the
  // emptied glass reading clear above it.
  const level = v.low ? 19 : -10;

  ctx.beginPath();
  ctx.moveTo(-4.6, -28);
  ctx.lineTo(-4.6, -21);
  ctx.quadraticCurveTo(-12.8, -15, -12.8, -3);
  ctx.lineTo(-12.8, 21);
  ctx.quadraticCurveTo(-12.8, 27.6, -6, 27.6);
  ctx.lineTo(6, 27.6);
  ctx.quadraticCurveTo(12.8, 27.6, 12.8, 21);
  ctx.lineTo(12.8, -3);
  ctx.quadraticCurveTo(12.8, -15, 4.6, -21);
  ctx.lineTo(4.6, -28);
  ctx.closePath();
  ctx.fillStyle = S.glass;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-9.5, level);
  ctx.lineTo(9.5, level);
  ctx.lineTo(9.5, 19);
  ctx.quadraticCurveTo(9.5, 25, 5, 25);
  ctx.lineTo(-5, 25);
  ctx.quadraticCurveTo(-9.5, 25, -9.5, 19);
  ctx.closePath();
  ctx.fillStyle = liquid;
  ctx.fill();
  strokeLine(ctx, pal.ink, 1.2, -9.5, level, 9.5, level);

  ctx.beginPath();
  ctx.moveTo(-4.6, -28);
  ctx.lineTo(-4.6, -21);
  ctx.quadraticCurveTo(-12.8, -15, -12.8, -3);
  ctx.lineTo(-12.8, 21);
  ctx.quadraticCurveTo(-12.8, 27.6, -6, 27.6);
  ctx.lineTo(6, 27.6);
  ctx.quadraticCurveTo(12.8, 27.6, 12.8, 21);
  ctx.lineTo(12.8, -3);
  ctx.quadraticCurveTo(12.8, -15, 4.6, -21);
  ctx.lineTo(4.6, -28);
  ctx.closePath();
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.7;
  ctx.stroke();

  ctx.lineCap = 'round';
  strokeLine(ctx, pal.paper, 1.7, -8.5, -5, -8.5, 14);
  ctx.lineCap = 'butt';

  box(ctx, pal, -10, -5, 20, 8, 1.5, pal.paper, 1.2);
  strokeLine(ctx, pal.dim, 1.2, -7.5, -2.2, 7.5, -2.2);
  strokeLine(ctx, pal.dim, 1.2, -6, 0.6, 6, 0.6);

  box(ctx, pal, -5.2, -34, 10.4, 7, 1.5, S.wood, 1.4);
}

function paintMug(ctx, pal, v) {
  const S = pal.cast;
  const body = pick(v.hue, S.iron, S.porcelain);
  const s = v.flip ? -1 : 1;

  ring(ctx, s * 16, 1, 7, 5, body);
  ring(ctx, s * 16, 1, 9.9, 1.4, pal.ink);
  ring(ctx, s * 16, 1, 4.1, 1.4, pal.ink);

  box(ctx, pal, -12, -12, 24, 27, 3, body, 1.7);
  oval(ctx, pal, 0, -12, 12, 4, body, 1.5);
  ctx.beginPath();
  ctx.ellipse(0, -12, 9.2, 2.8, 0, 0, TAU);
  ctx.fillStyle = pal.ink;
  ctx.fill();
  strokeLine(ctx, pal.ink, 1.2, -12, 7, 12, 7);
  disc(ctx, -6, 2, 1.2, pal.ink);
  disc(ctx, 6, 2, 1.2, pal.ink);
}

function paintScroll(ctx, pal, v) {
  const S = pal.cast;

  box(ctx, pal, -11, -28, 22, 56, 8, pal.paper, 1.6);
  strokeLine(ctx, pal.dim, 1.2, -7, -24, -7, 24);
  strokeLine(ctx, pal.dim, 1.2, 7, -24, 7, 24);
  oval(ctx, pal, 0, -28, 11, 4, pal.paper, 1.4);
  oval(ctx, pal, 0, 28, 11, 4, pal.paper, 1.4);
  ring(ctx, 0, -28, 4.5, 1.2, pal.dim);

  const ties = v.more ? [-12, 1, 14] : [-10, 12];
  for (const y of ties) {
    box(ctx, pal, -13, y, 26, 6, 2, S.rust, 1.3);
    disc(ctx, 0, y + 3, 2.2, S.brass);
    ring(ctx, 0, y + 3, 2.2, 1.2, pal.ink);
  }
}

function paintGear(ctx, pal, v) {
  const S = pal.cast;
  const teeth = v.more ? 11 : 9;
  const rOut = 24;
  const rIn = 19.3;
  const step = TAU / teeth;

  ctx.beginPath();
  let first = true;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const pts = [
      [rIn, a - step * 0.31],
      [rOut, a - step * 0.17],
      [rOut, a + step * 0.17],
      [rIn, a + step * 0.31]
    ];
    for (const p of pts) {
      const x = Math.cos(p[1]) * p[0];
      const y = Math.sin(p[1]) * p[0];
      if (first) {
        ctx.moveTo(x, y);
        first = false;
      } else {
        ctx.lineTo(x, y);
      }
    }
  }
  ctx.closePath();
  ctx.fillStyle = S.brass;
  ctx.fill();
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.7;
  ctx.stroke();

  ring(ctx, 0, 0, 13, 1.6, pal.ink);
  for (let i = 0; i < 4; i++) {
    const a = i * TAU / 4 + Math.PI / 4;
    const x = Math.cos(a) * 9.6;
    const y = Math.sin(a) * 9.6;
    disc(ctx, x, y, 2.5, pal.wall);
    ring(ctx, x, y, 2.5, 1.2, pal.ink);
  }
  disc(ctx, 0, 0, 5, S.iron);
  ring(ctx, 0, 0, 5, 1.2, pal.ink);
  disc(ctx, 0, 0, 1.6, pal.paper);
}

function paintBell(ctx, pal, v) {
  const S = pal.cast;
  const colour = pick(v.hue, S.brass, S.teal);
  const s = v.small ? 0.74 : 1;

  ctx.save();
  ctx.scale(s, s);

  ring(ctx, 0, -26, 4, 3.2, pal.ink);
  ring(ctx, 0, -26, 4, 1.8, colour);

  ctx.beginPath();
  ctx.moveTo(-4.4, -22);
  ctx.quadraticCurveTo(-5, -13, -9.5, -7);
  ctx.quadraticCurveTo(-17.5, 1, -17.5, 11);
  ctx.quadraticCurveTo(-17.5, 16, -12, 16);
  ctx.lineTo(12, 16);
  ctx.quadraticCurveTo(17.5, 16, 17.5, 11);
  ctx.quadraticCurveTo(17.5, 1, 9.5, -7);
  ctx.quadraticCurveTo(5, -13, 4.4, -22);
  ctx.closePath();
  ctx.fillStyle = colour;
  ctx.fill();
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.7;
  ctx.stroke();

  oval(ctx, pal, 0, 16, 13, 3.6, colour, 1.4);
  disc(ctx, 0, 19.5, 3.4, S.iron);
  ring(ctx, 0, 19.5, 3.4, 1.2, pal.ink);
  ctx.lineCap = 'round';
  strokeLine(ctx, pal.paper, 1.6, -10, -2, -13, 8);
  ctx.lineCap = 'butt';

  ctx.restore();
}

function paintCat(ctx, pal, v) {
  const S = pal.cast;
  const coat = pick(v.hue, S.rust, S.iron);
  const hd = v.headup ? -6 : 0;

  // One closed path: tail curl, rump, back, both ears, head, chest and the front paw, so the
  // animal is a single silhouette and the ears are notches in its outline rather than stuck-on
  // triangles. Only the head points move when the head lifts.
  ctx.beginPath();
  ctx.moveTo(-27, 2 + hd);
  ctx.quadraticCurveTo(-26.4, -3.4 + hd, -23.5, -5.6 + hd);
  ctx.lineTo(-24.5, -13 + hd);
  ctx.lineTo(-17.5, -10 + hd);
  ctx.quadraticCurveTo(-15.5, -12 + hd, -14, -13.6 + hd);
  ctx.lineTo(-11.5, -21 + hd);
  ctx.lineTo(-6.4, -12.8 + hd);
  ctx.quadraticCurveTo(-3, -11.4 + hd * 0.6, 2, -11.5 + hd * 0.35);
  ctx.quadraticCurveTo(14, -12 + hd * 0.2, 20.5, -3.5);
  ctx.quadraticCurveTo(24, 1, 23.5, 7);
  if (v.tail) {
    // The lifted tail: a thick curl that stands well clear of the rump.
    ctx.quadraticCurveTo(37.8, 8.4, 38.6, -6.4);
    ctx.quadraticCurveTo(39.6, -14.2, 33.8, -14.4);
    ctx.quadraticCurveTo(30.8, -14.5, 31.6, -4);
    ctx.quadraticCurveTo(31, 2.2, 22, 4.6);
  } else {
    ctx.quadraticCurveTo(29.4, 8.2, 28.6, 2.2);
    ctx.quadraticCurveTo(28.2, -1.4, 26, -1.6);
    ctx.quadraticCurveTo(24.8, 1.4, 24.4, 4.4);
  }
  ctx.quadraticCurveTo(24, 10.4, 15, 12.2);
  ctx.quadraticCurveTo(2, 14.2, -8, 13);
  ctx.quadraticCurveTo(-14, 12.6, -18, 12);
  ctx.quadraticCurveTo(-22.2, 11, -23.2, 7 + hd * 0.5);
  ctx.quadraticCurveTo(-25.2, 5 + hd * 0.7, -27, 2 + hd);
  ctx.closePath();
  inkShape(ctx, pal, coat, 1.8);

  // Inner ears, shut eyes, nose: the face, kept inside the silhouette.
  poly(ctx, pal, [[-22.6, -11.6 + hd], [-22.4, -16.4 + hd], [-18.6, -12.6 + hd]], S.wool, 1.2);
  poly(ctx, pal, [[-13.4, -13 + hd], [-11.8, -17.2 + hd], [-9.2, -12.6 + hd]], S.wool, 1.2);

  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-20.6, -4.4 + hd);
  ctx.quadraticCurveTo(-19.4, -2.6 + hd, -18.2, -4.4 + hd);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-14.2, -5 + hd);
  ctx.quadraticCurveTo(-13, -3.2 + hd, -11.8, -5 + hd);
  ctx.stroke();

  poly(ctx, pal, [[-27.2, 1.2 + hd], [-25.2, 0.4 + hd], [-26.6, 2.8 + hd]], pal.ink, 0);

  // Whiskers, from the muzzle across the plank.
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.2;
  for (let k = 0; k < 3; k++) {
    const sy = 0.4 + k * 1.7 + hd;
    const ey = -2.6 + k * 2.8 + hd * 0.9;
    line(ctx, -26.4, sy, -34.2, ey);
  }
}

/* -------------------------------------------------------------------- table */

export const PROPS = {
  jar: {
    w: 36, h: 73,
    reach: { hw: 18, up: 46, dn: 27 },
    changes: ['taller', 'hue', 'gone'],
    paint: paintJar
  },
  books: {
    w: 56, h: 39,
    reach: { hw: 28, up: 16, dn: 23 },
    changes: ['more', 'hue', 'gone'],
    paint: paintBooks
  },
  window: {
    w: 68, h: 78,
    reach: { hw: 34, up: 39, dn: 39 },
    changes: ['birds', 'moonless'],
    paint: paintWindow
  },
  lamp: {
    w: 30, h: 79,
    reach: { hw: 15, up: 49, dn: 30 },
    changes: ['dark', 'low'],
    paint: paintLamp
  },
  globe: {
    w: 42, h: 58,
    reach: { hw: 21, up: 27, dn: 31 },
    changes: ['hue', 'lean'],
    paint: paintGlobe
  },
  candle: {
    w: 34, h: 76,
    reach: { hw: 17, up: 46, dn: 30 },
    changes: ['out', 'tall'],
    paint: paintCandle
  },
  fern: {
    w: 58, h: 63,
    reach: { hw: 29, up: 35, dn: 28 },
    changes: ['extra', 'hue'],
    paint: paintFern
  },
  dividers: {
    w: 44, h: 60,
    reach: { hw: 22, up: 32, dn: 28 },
    changes: ['wide'],
    paint: paintDividers
  },
  chart: {
    w: 66, h: 50,
    reach: { hw: 33, up: 25, dn: 25 },
    changes: ['noroute', 'stamp'],
    paint: paintChart
  },
  chest: {
    w: 62, h: 60,
    reach: { hw: 31, up: 35, dn: 25 },
    changes: ['open', 'brass'],
    paint: paintChest
  },
  clock: {
    w: 50, h: 50,
    reach: { hw: 25, up: 25, dn: 25 },
    changes: ['late'],
    paint: paintClock
  },
  moth: {
    w: 52, h: 44,
    reach: { hw: 26, up: 22, dn: 22 },
    changes: ['hue', 'turned'],
    paint: paintMoth
  },
  bottle: {
    w: 28, h: 65,
    reach: { hw: 14, up: 36, dn: 29 },
    changes: ['hue', 'low'],
    paint: paintBottle
  },
  mug: {
    w: 54, h: 33,
    reach: { hw: 27, up: 17, dn: 16 },
    changes: ['hue', 'flip'],
    paint: paintMug
  },
  scroll: {
    w: 28, h: 68,
    reach: { hw: 14, up: 34, dn: 34 },
    changes: ['more'],
    paint: paintScroll
  },
  gear: {
    w: 50, h: 50,
    reach: { hw: 25, up: 25, dn: 25 },
    changes: ['more'],
    paint: paintGear
  },
  bell: {
    w: 38, h: 56,
    reach: { hw: 19, up: 32, dn: 24 },
    changes: ['small', 'hue'],
    paint: paintBell
  },
  cat: {
    w: 80, h: 46,
    reach: { hw: 40, up: 28, dn: 18 },
    changes: ['tail', 'hue', 'headup'],
    paint: paintCat
  }
};

/* ------------------------------------------------------------------ drawing */

export function paintProp(ctx, kind, pal, cx, cy, k, v) {
  const prop = PROPS[kind];
  if (!prop) return;
  const flags = v || {};
  if (flags.gone) return;

  const scale = Number.isFinite(k) && k !== 0 ? k : 1;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  if (HANGING.has(kind)) {
    // The aura takes the shape of the ink's own reach, not a circle around it, so a tall thin
    // thing like the lamp gets a tall thin haze and never paints past the box its click lives in.
    const reach = prop.reach;
    const rx = reach.hw * 1.06;
    const ry = ((reach.up + reach.dn) / 2) * 1.06;
    const oy = (reach.dn - reach.up) / 2;
    ctx.save();
    ctx.translate(0, oy);
    ctx.scale(rx, ry);
    let fill = 'rgba(8, 10, 12, 0.2)';
    if (typeof ctx.createRadialGradient === 'function') {
      const aura = ctx.createRadialGradient(0, 0, 0.12, 0, 0, 1);
      if (aura && typeof aura.addColorStop === 'function') {
        aura.addColorStop(0, 'rgba(8, 10, 12, 0.24)');
        aura.addColorStop(0.62, 'rgba(8, 10, 12, 0.10)');
        aura.addColorStop(1, 'rgba(8, 10, 12, 0)');
        fill = aura;
      }
    }
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, TAU);
    ctx.fill();
    ctx.restore();
  } else {
    const reach = prop.reach;
    const ry = 6;
    const rx = reach.hw * 0.92;
    const oy = reach.dn * 0.82;
    ctx.save();
    ctx.translate(0, oy);
    ctx.scale(rx, ry);
    let fill = 'rgba(8, 10, 12, 0.22)';
    if (typeof ctx.createRadialGradient === 'function') {
      const shade = ctx.createRadialGradient(0, 0, 0.2, 0, 0, 1);
      if (shade && typeof shade.addColorStop === 'function') {
        shade.addColorStop(0, 'rgba(8, 10, 12, 0.3)');
        shade.addColorStop(1, 'rgba(8, 10, 12, 0)');
        fill = shade;
      }
    }
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  prop.paint(ctx, pal, flags);
  ctx.restore();
}
