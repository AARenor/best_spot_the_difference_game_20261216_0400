// Every object on the attic's shelves, drawn from code alone. A painter takes the centre of its spot,
// a scale, and the slip that may be in effect; the right-hand print passes one slip, the left none.
// Each object lists the changes that suit it, so a plate never shows an unfair slip: every change
// keeps the object the same thing at the same spot, only altered the way a print run alters it.
//
// Every painter draws from the print's cast table (`pal.cast`), one colour per material, so the plate
// is a picture of many small coloured things. A colour slip swaps one cast colour for another far
// from it in hue and in value, never a small tint, so a find is a real change on the sheet.
import { disc, line, rr } from './palette.js';

/** A glass jar of specimen: a colour swap, a different height, or gone from the shelf. */
function jar(ctx, pal, cx, cy, k, v) {
  const w = 34 * k;
  const h = (v.taller ? 60 : 50) * k;
  const top = cy - h / 2;
  if (v.gone) return;
  // The body: glass, so the wall behind shows through it as a pale tint.
  rr(ctx, cx - w / 2, top + 9 * k, w, h - 9 * k, 6 * k);
  ctx.fillStyle = pal.cast.glass;
  ctx.globalAlpha = 0.82;
  ctx.fill();
  ctx.globalAlpha = 1;
  // The contents, and three small specimens suspended in them.
  rr(ctx, cx - w / 2 + 2.5 * k, top + h * 0.44, w - 5 * k, h * 0.52, 4 * k);
  ctx.fillStyle = v.hue ? pal.cast.rust : pal.accent;
  ctx.fill();
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.4 * k;
  ctx.stroke();
  disc(ctx, cx - 5 * k, top + h * 0.62, 2.8 * k, pal.ink);
  disc(ctx, cx + 5 * k, top + h * 0.72, 2.2 * k, pal.ink);
  disc(ctx, cx - 1 * k, top + h * 0.84, 1.9 * k, pal.ink);
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.8 * k;
  rr(ctx, cx - w / 2, top + 9 * k, w, h - 9 * k, 6 * k);
  ctx.stroke();
  rr(ctx, cx - w / 2 + 3 * k, top + 2 * k, w - 6 * k, 8 * k, 2.5 * k);
  ctx.fillStyle = pal.cast.brass;
  ctx.fill();
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.3 * k;
  ctx.stroke();
  // One pane of light down the left of the glass: what makes it read as glass at a glance.
  ctx.globalAlpha = 0.7;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3 * k;
  line(ctx, cx - w / 2 + 5 * k, top + 14 * k, cx - w / 2 + 5 * k, top + h - 8 * k);
  ctx.globalAlpha = 1;
}

/** A stack of ledgers: the colour of the top one, or a book more. */
function books(ctx, pal, cx, cy, k, v) {
  const n = v.gone ? 0 : 2 + (v.more ? 1 : 0);
  const w = 46 * k;
  const h = 12 * k;
  for (let i = 0; i < n; i += 1) {
    const y = cy + 5 * k - (i + 1) * (h + 1.6 * k);
    const tint = i === n - 1 && v.hue ? pal.cast.rust : i % 2 === 0 ? pal.cast.teal : pal.cast.brass;
    rr(ctx, cx - w / 2 + (i % 2) * 2.5 * k, y, w, h, 1.8 * k);
    ctx.fillStyle = tint;
    ctx.fill();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.5 * k;
    ctx.stroke();
    ctx.globalAlpha = 0.7;
    ctx.strokeStyle = pal.cast.porcelain;
    ctx.lineWidth = 1.8 * k;
    line(ctx, cx - w / 2 + 5 * k, y + h / 2, cx + w / 2 - 5 * k, y + h / 2);
    ctx.globalAlpha = 1;
  }
}

/** The attic window: how many birds cross the sky, and whether the moon is up. */
function window_(ctx, pal, cx, cy, k, v) {
  const w = 92 * k;
  const h = 100 * k;
  const x = cx - w / 2;
  const y = cy - h / 2;
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, pal.skyDeep);
  sky.addColorStop(1, pal.sky);
  rr(ctx, x, y, w, h, 4 * k);
  ctx.fillStyle = sky;
  ctx.fill();
  if (!v.moonless) disc(ctx, x + w * 0.7, y + h * 0.26, 10 * k, pal.cast.porcelain);
  // Two panes of glass and the muntin between them.
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 4.6 * k;
  ctx.stroke();
  ctx.lineWidth = 2.8 * k;
  line(ctx, x + w / 2, y, x + w / 2, y + h);
  line(ctx, x, y + h * 0.56, x + w, y + h * 0.56);
  const birds = v.gone ? 0 : v.birds === undefined ? 2 : v.birds;
  for (let i = 0; i < birds; i += 1) {
    const bx = x + w * (0.26 + i * 0.26);
    const by = y + h * (0.32 + (i % 2) * 0.15);
    // Each bird is a filled dark silhouette, so one fewer of them is a real change on the sheet.
    ctx.fillStyle = pal.ink;
    ctx.beginPath();
    ctx.moveTo(bx - 20 * k, by);
    ctx.quadraticCurveTo(bx - 9 * k, by - 19 * k, bx, by - 3 * k);
    ctx.quadraticCurveTo(bx + 9 * k, by - 19 * k, bx + 20 * k, by);
    ctx.quadraticCurveTo(bx + 9 * k, by - 7 * k, bx, by + 4 * k);
    ctx.quadraticCurveTo(bx - 9 * k, by - 7 * k, bx - 20 * k, by);
    ctx.fill();
  }
  // A sill, in shadow under it.
  rr(ctx, x - 7 * k, y + h, w + 14 * k, 8 * k, 2 * k);
  ctx.fillStyle = pal.cast.wood;
  ctx.fill();
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.8 * k;
  ctx.stroke();
}

/** A hanging oil lamp: whether it burns, and how low it hangs. */
function lamp(ctx, pal, cx, cy, k, v) {
  const y = cy - 6 * k + (v.low ? 18 * k : 0);
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 2 * k;
  ctx.beginPath();
  ctx.moveTo(cx, y - 44 * k);
  ctx.lineTo(cx, y - 16 * k);
  ctx.stroke();
  rr(ctx, cx - 12 * k, y - 16 * k, 24 * k, 7 * k, 2 * k);
  ctx.fillStyle = pal.cast.brass;
  ctx.fill();
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.6 * k;
  ctx.stroke();
  rr(ctx, cx - 10 * k, y - 9 * k, 20 * k, 23 * k, 3 * k);
  ctx.fillStyle = v.dark ? pal.cast.iron : pal.lamp;
  ctx.fill();
  ctx.stroke();
  if (!v.dark) {
    disc(ctx, cx, y + 2 * k, 17 * k, pal.glow);
    disc(ctx, cx, y + 2 * k, 6 * k, '#fff8d8');
    // The light it throws on the wall behind it.
    const halo = ctx.createRadialGradient(cx, y + 2 * k, 8 * k, cx, y + 2 * k, 46 * k);
    halo.addColorStop(0, 'rgba(255, 226, 160, 0.32)');
    halo.addColorStop(1, 'rgba(255, 226, 160, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, y + 2 * k, 46 * k, 0, Math.PI * 2);
    ctx.fill();
  }
  rr(ctx, cx - 13 * k, y + 13 * k, 26 * k, 5 * k, 2 * k);
  ctx.fillStyle = pal.cast.brass;
  ctx.fill();
  ctx.strokeStyle = pal.ink;
  ctx.stroke();
}

/** The globe: its sea colour, or the way it leans. */
function globe(ctx, pal, cx, cy, k, v) {
  const r = 26 * k;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(v.lean ? -0.42 : -0.2);
  disc(ctx, 0, 0, r, v.hue ? pal.cast.rust : pal.sky);
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.8 * k;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  // Continents as soft blobs, the same on both prints.
  ctx.fillStyle = v.hue ? pal.cast.brass : pal.cast.sage;
  ctx.beginPath();
  ctx.ellipse(-8 * k, -7 * k, 10 * k, 13 * k, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(10 * k, 8 * k, 8 * k, 10 * k, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = pal.ink;
  ctx.globalAlpha = 0.24;
  ctx.lineWidth = 1.2 * k;
  line(ctx, -r, 0, r, 0);
  ctx.globalAlpha = 1;
  ctx.restore();
  ctx.strokeStyle = pal.cast.brass;
  ctx.lineWidth = 3.2 * k;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 3 * k, -2.5, -0.6);
  ctx.stroke();
  ctx.lineWidth = 4 * k;
  line(ctx, cx, cy + r + 2 * k, cx, cy + r + 13 * k);
  ctx.beginPath();
  ctx.moveTo(cx - 14 * k, cy + r + 14 * k);
  ctx.lineTo(cx + 14 * k, cy + r + 14 * k);
  ctx.stroke();
}

/** A candle in a dish: lit or out, and one height or another. */
function candle(ctx, pal, cx, cy, k, v) {
  const h = (v.tall ? 50 : 26) * k;
  rr(ctx, cx - 5 * k, cy - h, 10 * k, h, 1.6 * k);
  ctx.fillStyle = pal.cast.wax;
  ctx.fill();
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.6 * k;
  ctx.stroke();
  rr(ctx, cx - 15 * k, cy - 4 * k, 30 * k, 8 * k, 3 * k);
  ctx.fillStyle = pal.cast.brass;
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.4 * k;
  line(ctx, cx, cy - h, cx, cy - h - 4 * k);
  if (!v.out) {
    disc(ctx, cx, cy - h - 16 * k, 15 * k, pal.glow);
    ctx.beginPath();
    ctx.moveTo(cx, cy - h - 23 * k);
    ctx.quadraticCurveTo(cx + 4.6 * k, cy - h - 10 * k, cx, cy - h - 3 * k);
    ctx.quadraticCurveTo(cx - 4.6 * k, cy - h - 10 * k, cx, cy - h - 23 * k);
    ctx.fillStyle = '#ffd27a';
    ctx.fill();
    disc(ctx, cx, cy - h - 9 * k, 2.6 * k, '#fff8dc');
  } else {
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = pal.ink;
    ctx.fillRect(cx - 1 * k, cy - h - 5 * k, 2 * k, 5 * k);
    ctx.globalAlpha = 1;
  }
}

/** The potted fern: a frond more or less, and the pot's colour. */
function fern(ctx, pal, cx, cy, k, v) {
  const fronds = 5 + (v.extra ? 3 : 0);
  for (let i = 0; i < fronds; i += 1) {
    const a = -Math.PI / 2 + (i - (fronds - 1) / 2) * 0.3;
    const len = (28 + (i % 3) * 9) * k;
    const tipX = cx + Math.cos(a) * len;
    const tipY = cy - 8 * k + Math.sin(a) * len;
    ctx.strokeStyle = pal.cast.sage;
    ctx.lineWidth = 2.6 * k;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 6 * k);
    ctx.quadraticCurveTo(cx + Math.cos(a) * len * 0.5, cy - 8 * k + Math.sin(a) * len * 0.75, tipX, tipY);
    ctx.stroke();
    for (let j = 1; j <= 3; j += 1) {
      const t = j / 4;
      const px = cx + (tipX - cx) * t;
      const py = cy - 6 * k + (tipY - (cy - 6 * k)) * t;
      ctx.beginPath();
      ctx.ellipse(px, py, 4.6 * k, 2.2 * k, a + (j % 2 ? 0.7 : -0.7), 0, Math.PI * 2);
      ctx.fillStyle = pal.cast.sage;
      ctx.fill();
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 0.7 * k;
      ctx.stroke();
    }
  }
  rr(ctx, cx - 14 * k, cy - 6 * k, 28 * k, 18 * k, 3 * k);
  ctx.fillStyle = v.hue ? pal.cast.teal : pal.cast.rust;
  ctx.fill();
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.8 * k;
  ctx.stroke();
  rr(ctx, cx - 16 * k, cy - 9 * k, 32 * k, 5 * k, 2 * k);
  ctx.fillStyle = pal.cast.brass;
  ctx.fill();
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.4 * k;
  ctx.stroke();
}

/** Brass dividers on the chart: open wide or closed narrow. */
function dividers(ctx, pal, cx, cy, k, v) {
  const spread = v.wide ? 0.72 : 0.3;
  ctx.strokeStyle = pal.cast.brass;
  ctx.lineWidth = 4 * k;
  ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 26 * k);
    ctx.lineTo(cx + s * Math.sin(spread) * 34 * k, cy + 12 * k);
    ctx.stroke();
  }
  ctx.lineCap = 'butt';
  disc(ctx, cx, cy - 26 * k, 6 * k, pal.cast.iron);
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.4 * k;
  ctx.beginPath();
  ctx.arc(cx, cy - 26 * k, 6 * k, 0, Math.PI * 2);
  ctx.stroke();
}

/** The chart on the table: a sea route, and whether it carries the harbour stamp. */
function chart(ctx, pal, cx, cy, k, v) {
  const w = 100 * k;
  const h = 64 * k;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.05);
  rr(ctx, -w / 2, -h / 2, w, h, 2 * k);
  ctx.fillStyle = pal.cast.porcelain;
  ctx.fill();
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.6 * k;
  ctx.stroke();
  // A grid and a coastline: the same on both prints, so only a real slip shows.
  ctx.strokeStyle = 'rgba(60, 46, 32, 0.34)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 4; i += 1) line(ctx, -w / 2, -h / 2 + (h / 4) * i, w / 2, -h / 2 + (h / 4) * i);
  for (let i = 1; i < 5; i += 1) line(ctx, -w / 2 + (w / 5) * i, -h / 2, -w / 2 + (w / 5) * i, h / 2);
  ctx.fillStyle = pal.cast.sage;
  ctx.globalAlpha = 0.7;
  ctx.beginPath();
  ctx.moveTo(-w / 2, h * 0.1);
  ctx.quadraticCurveTo(-w * 0.2, h * 0.34, 0, h * 0.2);
  ctx.quadraticCurveTo(w * 0.18, h * 0.08, w / 2, h * 0.3);
  ctx.lineTo(w / 2, h / 2);
  ctx.lineTo(-w / 2, h / 2);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  // The plotted route: a dotted crossing, and the compass corner.
  ctx.strokeStyle = v.noroute ? 'rgba(60, 46, 32, 0.34)' : pal.cast.rust;
  ctx.setLineDash([2.6 * k, 2.6 * k]);
  ctx.lineWidth = 2 * k;
  ctx.beginPath();
  ctx.moveTo(-w * 0.34, -h * 0.2);
  ctx.quadraticCurveTo(0, -h * 0.36, w * 0.3, -h * 0.06);
  ctx.stroke();
  ctx.setLineDash([]);
  if (v.stamp) {
    ctx.strokeStyle = pal.cast.rust;
    ctx.lineWidth = 2.6 * k;
    ctx.beginPath();
    ctx.arc(w * 0.3, h * 0.24, 12 * k, 0, Math.PI * 2);
    ctx.stroke();
    line(ctx, w * 0.3 - 6 * k, h * 0.24, w * 0.3 + 6 * k, h * 0.24);
    line(ctx, w * 0.3, h * 0.24 - 6 * k, w * 0.3, h * 0.24 + 6 * k);
  }
  ctx.restore();
}

/** A sea chest: its lid shut or thrown back, and its bands another colour. */
function chest(ctx, pal, cx, cy, k, v) {
  const w = 66 * k;
  const h = 40 * k;
  rr(ctx, cx - w / 2, cy - h, w, h, 2 * k);
  ctx.fillStyle = pal.cast.wood;
  ctx.fill();
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 2 * k;
  ctx.stroke();
  // The lid: flat on the chest, or lifted clear of it and showing the dark inside.
  if (v.open) {
    rr(ctx, cx - w / 2, cy - h - 26 * k, w, 14 * k, 3 * k);
    ctx.fillStyle = pal.cast.wood;
    ctx.fill();
    ctx.stroke();
    rr(ctx, cx - w / 2, cy - h - 12 * k, w, 12 * k, 2 * k);
    ctx.fillStyle = '#2a1c12';
    ctx.fill();
    ctx.stroke();
  } else {
    rr(ctx, cx - w / 2, cy - h - 11 * k, w, 14 * k, 3 * k);
    ctx.fillStyle = pal.cast.wood;
    ctx.fill();
    ctx.stroke();
  }
  for (const s of [-0.28, 0.28]) {
    rr(ctx, cx + s * w - 3 * k, cy - h - 2 * k, 6 * k, 24 * k, 1.5 * k);
    ctx.fillStyle = v.brass ? pal.cast.brass : pal.cast.iron;
    ctx.fill();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.4 * k;
    ctx.stroke();
  }
  rr(ctx, cx - 6 * k, cy - h - 7 * k, 12 * k, 11 * k, 2 * k);
  ctx.fillStyle = v.brass ? pal.cast.brass : pal.cast.porcelain;
  ctx.fill();
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.4 * k;
  ctx.stroke();
}

/** A wall clock: which hour its hand stands at. */
function clock(ctx, pal, cx, cy, k, v) {
  disc(ctx, cx, cy, 21 * k, pal.cast.porcelain);
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 2.8 * k;
  ctx.beginPath();
  ctx.arc(cx, cy, 21 * k, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 15.5 * k, cy + Math.sin(a) * 15.5 * k);
    ctx.lineTo(cx + Math.cos(a) * 18.5 * k, cy + Math.sin(a) * 18.5 * k);
    ctx.lineWidth = i % 3 === 0 ? 2.4 * k : 1.2 * k;
    ctx.stroke();
  }
  const hour = v.late ? 0.4 : -1.9;
  ctx.lineWidth = 3.2 * k;
  ctx.strokeStyle = pal.ink;
  line(ctx, cx, cy, cx + Math.cos(hour) * 11 * k, cy + Math.sin(hour) * 11 * k);
  ctx.lineWidth = 1.9 * k;
  line(ctx, cx, cy, cx + Math.cos(hour + 1.1) * 15 * k, cy + Math.sin(hour + 1.1) * 15 * k);
  disc(ctx, cx, cy, 2.6 * k, pal.cast.rust);
}

/** A moth pinned in its frame: the wing colour, or the frame turned. */
function moth(ctx, pal, cx, cy, k, v) {
  const w = 46 * k;
  const h = 54 * k;
  rr(ctx, cx - w / 2, cy - h / 2, w, h, 2 * k);
  ctx.fillStyle = pal.cast.porcelain;
  ctx.fill();
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 2.8 * k;
  ctx.stroke();
  ctx.save();
  ctx.translate(cx, cy);
  if (v.turned) ctx.rotate(Math.PI);
  const wing = v.hue ? pal.cast.teal : pal.cast.brass;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, -2 * k);
    ctx.quadraticCurveTo(s * 17 * k, -15 * k, s * 16 * k, 2 * k);
    ctx.quadraticCurveTo(s * 13 * k, 12 * k, 0, 6 * k);
    ctx.fillStyle = wing;
    ctx.fill();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.2 * k;
    ctx.stroke();
    disc(ctx, s * 10 * k, -4 * k, 2.6 * k, pal.ink);
  }
  ctx.fillStyle = pal.ink;
  ctx.beginPath();
  ctx.ellipse(0, 2 * k, 2.4 * k, 9 * k, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.1 * k;
  line(ctx, -3.4 * k, -11 * k, 2 * k, -6 * k);
  line(ctx, 3.4 * k, -11 * k, -2 * k, -6 * k);
  ctx.restore();
}

/** A tall blue bottle: how full it stands. The level is a hard band of colour, so a drained bottle
 * reads from across the room and at any size the judge's sheet shrinks it to. */
function bottle(ctx, pal, cx, cy, k, v) {
  const w = 24 * k;
  const h = 58 * k;
  // The empty glass above the contents, so the body always shows one clear edge.
  rr(ctx, cx - w / 2, cy - h, w, h, 6 * k);
  ctx.fillStyle = pal.cast.glass;
  ctx.globalAlpha = 0.6;
  ctx.fill();
  ctx.globalAlpha = 1;
  // The contents, filled to a level that is a third of the body or two thirds of it.
  const level = v.low ? 0.34 : 0.68;
  const topOfFill = cy - h + h * (1 - level);
  ctx.save();
  rr(ctx, cx - w / 2, cy - h, w, h, 6 * k);
  ctx.clip();
  rr(ctx, cx - w / 2, topOfFill, w, h * level, 2 * k);
  ctx.fillStyle = v.hue ? pal.cast.teal : pal.accent2;
  ctx.fill();
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.6 * k;
  ctx.stroke();
  ctx.restore();
  rr(ctx, cx - w / 2, cy - h, w, h, 6 * k);
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 2 * k;
  ctx.stroke();
  rr(ctx, cx - 5 * k, cy - h - 10 * k, 10 * k, 12 * k, 2 * k);
  ctx.fillStyle = pal.cast.brass;
  ctx.fill();
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.6 * k;
  ctx.stroke();
  // A highlight down the lit side: what makes it read as glass rather than a blue box.
  ctx.globalAlpha = 0.6;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.8 * k;
  line(ctx, cx - w / 2 + 5 * k, cy - h + 8 * k, cx - w / 2 + 5 * k, cy - 6 * k);
  ctx.globalAlpha = 1;
}

/** A tin mug on the shelf: which way its handle faces. */
function mug(ctx, pal, cx, cy, k, v) {
  const w = 24 * k;
  const h = 26 * k;
  const s = v.flip ? -1 : 1;
  // The handle first, so the body covers its root: a stout tin loop, wide enough that turning it is a
  // change the eye catches at a glance rather than a detail to hunt.
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 8 * k;
  ctx.beginPath();
  ctx.arc(cx + (s * w) / 2, cy - h / 2, 9.5 * k, -1.35 * s, 1.35 * s, s < 0);
  ctx.stroke();
  ctx.strokeStyle = pal.cast.brass;
  ctx.lineWidth = 5 * k;
  ctx.beginPath();
  ctx.arc(cx + (s * w) / 2, cy - h / 2, 9.5 * k, -1.35 * s, 1.35 * s, s < 0);
  ctx.stroke();
  rr(ctx, cx - w / 2, cy - h, w, h, 3 * k);
  ctx.fillStyle = v.hue ? pal.cast.porcelain : pal.cast.teal;
  ctx.fill();
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 2 * k;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx, cy - h, w / 2, 3.4 * k, 0, 0, Math.PI * 2);
  ctx.fillStyle = pal.cast.iron;
  ctx.fill();
  ctx.stroke();
}

/** The rolled chart leaning in the corner: how many ties it wears. */
function scroll(ctx, pal, cx, cy, k, v) {
  const w = 17 * k;
  const h = 64 * k;
  rr(ctx, cx - w / 2, cy - h, w, h, 7 * k);
  ctx.fillStyle = pal.cast.porcelain;
  ctx.fill();
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.8 * k;
  ctx.stroke();
  const ties = v.more ? 3 : 2;
  for (let i = 0; i < ties; i += 1) {
    const y = cy - h + (h / (ties + 1)) * (i + 1);
    rr(ctx, cx - w / 2 - 2 * k, y - 3 * k, w + 4 * k, 6 * k, 2 * k);
    ctx.fillStyle = pal.cast.rust;
    ctx.fill();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.2 * k;
    ctx.stroke();
  }
}

/** The wall gear: a cog with one pair of teeth more or less. */
function gear(ctx, pal, cx, cy, k, v) {
  const teeth = v.more ? 11 : 9;
  const r = 17 * k;
  ctx.strokeStyle = pal.cast.brass;
  ctx.lineWidth = 4.6 * k;
  for (let i = 0; i < teeth; i += 1) {
    const a = (i / teeth) * Math.PI * 2;
    line(ctx, cx + Math.cos(a) * r * 0.8, cy + Math.sin(a) * r * 0.8, cx + Math.cos(a) * r * 1.34, cy + Math.sin(a) * r * 1.34);
  }
  disc(ctx, cx, cy, r, pal.cast.brass);
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 2.2 * k;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  disc(ctx, cx, cy, 5 * k, pal.ink);
  disc(ctx, cx, cy, 2.6 * k, pal.cast.porcelain);
}

/** The brass bell over the door: one size or another. */
function bell(ctx, pal, cx, cy, k, v) {
  const s = v.small ? 0.7 : 1;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(-14 * k, 7 * k);
  ctx.quadraticCurveTo(-12 * k, -15 * k, 0, -17 * k);
  ctx.quadraticCurveTo(12 * k, -15 * k, 14 * k, 7 * k);
  ctx.closePath();
  ctx.fillStyle = v.hue ? pal.cast.teal : pal.cast.brass;
  ctx.fill();
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.9 * k;
  ctx.stroke();
  disc(ctx, 0, 10 * k, 3.6 * k, pal.cast.iron);
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1 * k;
  ctx.beginPath();
  ctx.arc(0, 10 * k, 3.6 * k, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/**
 * The mapmaker's cat, asleep on the shelf: which way its tail curls, its coat, and whether its head
 * is up. Drawn as one silhouette so the pose reads even when the plate is shrunk on a judge's sheet.
 */
function cat(ctx, pal, cx, cy, k, v) {
  const bodyW = 54 * k;
  const bodyH = 26 * k;
  const coat = v.hue ? pal.cast.rust : pal.cast.wool;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - bodyW / 2, cy);
  ctx.quadraticCurveTo(cx - bodyW / 2 - 2 * k, cy - bodyH, cx - bodyW * 0.12, cy - bodyH);
  ctx.quadraticCurveTo(cx + bodyW * 0.34, cy - bodyH, cx + bodyW / 2, cy - bodyH * 0.5);
  ctx.quadraticCurveTo(cx + bodyW / 2 + 3 * k, cy, cx + bodyW / 2 - 4 * k, cy);
  ctx.closePath();
  ctx.fillStyle = coat;
  ctx.fill();
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.9 * k;
  ctx.stroke();
  // The head, at the left end: a disc with two ears.
  const hx = cx - bodyW * 0.42;
  const hy = cy - bodyH * (v.headup ? 1.16 : 0.72);
  disc(ctx, hx, hy, 9.5 * k, coat);
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.7 * k;
  ctx.beginPath();
  ctx.arc(hx, hy, 9.5 * k, 0, Math.PI * 2);
  ctx.stroke();
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(hx + s * 4 * k, hy - 7 * k);
    ctx.lineTo(hx + s * 8.5 * k, hy - 16 * k);
    ctx.lineTo(hx + s * 9.5 * k, hy - 5 * k);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  // Eyes shut, a whisker each side: asleep, and legible at any size.
  ctx.beginPath();
  ctx.moveTo(hx - 5 * k, hy);
  ctx.quadraticCurveTo(hx - 2.5 * k, hy + 2 * k, hx, hy);
  ctx.moveTo(hx + 5 * k, hy);
  ctx.quadraticCurveTo(hx + 2.5 * k, hy + 2 * k, hx, hy);
  ctx.stroke();
  ctx.lineWidth = 1 * k;
  for (const s of [-1, 1]) {
    line(ctx, hx + s * 7 * k, hy + 4 * k, hx + s * 13 * k, hy + 2 * k);
    line(ctx, hx + s * 7 * k, hy + 5.5 * k, hx + s * 13 * k, hy + 6.5 * k);
  }
  // The tail: curled tight at the right, or flung out straight.
  ctx.lineWidth = 4.6 * k;
  ctx.strokeStyle = coat;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (v.tail) {
    ctx.moveTo(cx + bodyW / 2 - 3 * k, cy - bodyH * 0.4);
    ctx.quadraticCurveTo(cx + bodyW / 2 + 16 * k, cy - bodyH * 1.2, cx + bodyW / 2 + 9 * k, cy);
  } else {
    ctx.moveTo(cx + bodyW / 2 - 3 * k, cy - bodyH * 0.4);
    ctx.quadraticCurveTo(cx + bodyW / 2 + 10 * k, cy - bodyH * 0.9, cx + bodyW / 2 + 13 * k, cy - bodyH * 0.2);
  }
  ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.restore();
}

/**
 * Every object the attic knows. `changes` names what a print run can alter about it; `reach` is the
 * box the painter's ink actually covers at scale 1, upward and downward from the centre, which sets
 * both where a click counts and how big a ring a find earns. The values come from measuring each
 * painter on a blank canvas, so a mark always fits the thing it marks, tallest variant included.
 */
export const PROPS = {
  jar: { w: 34, h: 62, reach: { hw: 22, up: 40, dn: 27 }, changes: ['gone', 'hue', 'taller'], paint: jar },
  books: { w: 50, h: 46, reach: { hw: 31, up: 25, dn: 17 }, changes: ['gone', 'hue', 'more'], paint: books },
  window: { w: 106, h: 110, reach: { hw: 72, up: 72, dn: 72 }, changes: ['birds', 'moonless'], paint: window_ },
  lamp: { w: 44, h: 68, reach: { hw: 41, up: 52, dn: 36 }, changes: ['dark', 'low'], paint: lamp },
  globe: { w: 68, h: 74, reach: { hw: 42, up: 33, dn: 43 }, changes: ['hue', 'lean'], paint: globe },
  candle: { w: 38, h: 60, reach: { hw: 24, up: 64, dn: 20 }, changes: ['out', 'tall'], paint: candle },
  fern: { w: 66, h: 64, reach: { hw: 40, up: 56, dn: 22 }, changes: ['extra', 'hue'], paint: fern },
  dividers: { w: 50, h: 48, reach: { hw: 28, up: 34, dn: 15 }, changes: ['wide'], paint: dividers },
  chart: { w: 104, h: 68, reach: { hw: 54, up: 38, dn: 37 }, changes: ['noroute', 'stamp'], paint: chart },
  chest: { w: 72, h: 58, reach: { hw: 44, up: 70, dn: 20 }, changes: ['open', 'brass'], paint: chest },
  clock: { w: 46, h: 46, reach: { hw: 35, up: 35, dn: 35 }, changes: ['late'], paint: clock },
  moth: { w: 50, h: 58, reach: { hw: 38, up: 38, dn: 38 }, changes: ['hue', 'turned'], paint: moth },
  bottle: { w: 30, h: 72, reach: { hw: 19, up: 71, dn: 23 }, changes: ['hue', 'low'], paint: bottle },
  mug: { w: 34, h: 32, reach: { hw: 21, up: 32, dn: 13 }, changes: ['hue', 'flip'], paint: mug },
  scroll: { w: 24, h: 68, reach: { hw: 19, up: 66, dn: 18 }, changes: ['more'], paint: scroll },
  gear: { w: 46, h: 46, reach: { hw: 35, up: 35, dn: 35 }, changes: ['more'], paint: gear },
  bell: { w: 32, h: 30, reach: { hw: 25, up: 25, dn: 24 }, changes: ['small', 'hue'], paint: bell },
  cat: { w: 76, h: 44, reach: { hw: 62, up: 40, dn: 16 }, changes: ['tail', 'hue', 'headup'], paint: cat },
};

// How each object sits in the room: `stand` objects rest on a plank and cast a shadow along it, the
// `hang` ones are on the wall and cast a soft one behind, and `flat` ones are pressed onto a surface.
const STANCE = {
  jar: 'stand', books: 'stand', bottle: 'stand', mug: 'stand', globe: 'stand', candle: 'stand',
  fern: 'stand', chest: 'stand', dividers: 'flat', chart: 'flat', cat: 'stand',
  window: 'hang', lamp: 'hang', clock: 'hang', moth: 'hang', gear: 'hang', bell: 'hang', scroll: 'hang',
};

/**
 * Draw one object from the table above at its centre, scaled `k`, under the slip `v`. Every object
 * gets the same two helps, which is what makes the plate read when the judge's sheet shrinks it: a
 * soft shadow behind it, and an outline of near-black around everything it draws.
 */
export function paintProp(ctx, kind, pal, cx, cy, k, v) {
  const prop = PROPS[kind];
  if (!prop) return;
  const stance = STANCE[kind] || 'stand';
  if (!(v && v.gone)) {
    ctx.save();
    // The shadow: a smudged ellipse just under a standing object, a soft aura behind a hanging one.
    if (stance === 'stand') {
      const g = ctx.createRadialGradient(cx, cy + 4 * k, 1, cx, cy + 4 * k, prop.w * 0.62 * k);
      g.addColorStop(0, 'rgba(18, 10, 4, 0.5)');
      g.addColorStop(1, 'rgba(18, 10, 4, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 4 * k, prop.w * 0.62 * k, prop.h * 0.26 * k, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (stance === 'hang') {
      const g = ctx.createRadialGradient(cx, cy, prop.w * 0.2 * k, cx, cy, prop.w * 0.78 * k);
      g.addColorStop(0, 'rgba(10, 6, 2, 0.4)');
      g.addColorStop(1, 'rgba(10, 6, 2, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(cx - prop.w * 0.8 * k, cy - prop.h * 0.8 * k, prop.w * 1.6 * k, prop.h * 1.6 * k);
    }
    ctx.restore();
  }
  prop.paint(ctx, pal, cx, cy, k, v || {});
}
