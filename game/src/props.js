// One painter per workshop prop, in panel coordinates (560x560), anchored at the prop's bottom centre
// and drawn upwards from it. Every painter reads the prop's fields: hue, count, scale, flip, rotation,
// shift and hidden. paintProp applies those fields before handing over to the painter.
import { PAL, inkRect, inkCircle, inkLine, inkPoly, color, roundRect } from './theme.js';

const INK = PAL.ink;

/* ---------------------------------------------------------------- painters */

function wheel(ctx, p) {
  const r = 82;
  const cy = -r;
  const cx = 0;
  // Tyre
  inkCircle(ctx, cx, cy, r - 7, color(p.hue), 3);
  ctx.beginPath();
  ctx.arc(cx, cy, r - 7, 0, Math.PI * 2);
  ctx.lineWidth = 15;
  ctx.strokeStyle = color(p.hue);
  ctx.stroke();
  // Tread notches
  const n = p.count || 12;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    inkLine(ctx, cx + Math.cos(a) * (r - 13), cy + Math.sin(a) * (r - 13),
      cx + Math.cos(a) * (r - 1), cy + Math.sin(a) * (r - 1), INK, 2);
  }
  // Rim
  inkCircle(ctx, cx, cy, r - 24, '#f7edd8', 5);
  inkCircle(ctx, cx, cy, r - 24, null, 2);
  // Spokes
  const spokes = p.spokes || 12;
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI * 2 + 0.15;
    inkLine(ctx, cx, cy, cx + Math.cos(a) * (r - 25), cy + Math.sin(a) * (r - 25), PAL.slateInk || '#5b7486', 2);
  }
  inkCircle(ctx, cx, cy, 11, PAL.amber, 3);
  inkCircle(ctx, cx, cy, 4, PAL.ink, 0);
}

function tyre(ctx, p) {
  // A tyre lying flat: two stacked ellipses with a tread band.
  const cy = -26;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, cy, 78, 27, 0, 0, Math.PI * 2);
  ctx.fillStyle = color(p.hue);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, cy - 6, 44, 14, 0, 0, Math.PI * 2);
  ctx.fillStyle = PAL.cream;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.stroke();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    inkLine(ctx, Math.cos(a) * 66, cy + Math.sin(a) * 22 - 3, Math.cos(a) * 76, cy + Math.sin(a) * 26 - 3, INK, 2);
  }
  ctx.restore();
}

function stand(ctx, p) {
  // A work stand: tripod base, upright post, clamp, and a compact frame held in the air.
  const frame = color(p.hue);
  inkLine(ctx, 0, -6, -50, 2, INK, 8);
  inkLine(ctx, 0, -6, 50, 2, INK, 8);
  inkLine(ctx, 0, -6, -6, -34, INK, 8);
  inkRect(ctx, -9, -170, 18, 145, 5, '#9fb3c0', 3);
  inkRect(ctx, -15, -182, 30, 16, 4, PAL.amberDeep, 3);
  // Clamp arm out to the left, holding the frame.
  inkRect(ctx, -64, -180, 52, 12, 5, '#9fb3c0', 3);
  // Frame clamped in the stand: a small diamond frame in the air, kept inside the panel.
  inkPoly(ctx, [[-58, -196], [-22, -238], [22, -206], [-14, -172]], frame, 3);
  inkLine(ctx, -22, -238, -14, -272, INK, 6);     // steerer
  inkLine(ctx, -26, -274, 4, -274, INK, 6);       // bars
  inkLine(ctx, -58, -196, -60, -220, INK, 6);     // seat post
  inkLine(ctx, -74, -224, -46, -224, INK, 7);     // saddle
  inkLine(ctx, 22, -206, 30, -240, INK, 6);       // fork
  inkCircle(ctx, 32, -246, 13, PAL.ink, 0);
  inkCircle(ctx, 32, -246, 7, '#9fb3c0', 2);
}

function toolbox(ctx, p) {
  inkRect(ctx, -64, -56, 128, 56, 6, color(p.hue), 3);
  inkRect(ctx, -64, -56, 128, 13, 4, color(p.hue2 || 'bone'), 3);
  inkRect(ctx, -10, -7, 22, 10, 3, PAL.amber, 3);
  ctx.beginPath();
  ctx.moveTo(-22, -57);
  ctx.quadraticCurveTo(0, -84, 22, -57);
  ctx.lineWidth = 7;
  ctx.strokeStyle = INK;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.lineCap = 'butt';
  inkLine(ctx, -44, -30, 44, -30, PAL.ink, 3);
}

function spanners(ctx, p) {
  const n = Math.max(1, Math.min(5, p.count || 3));
  const gap = 34;
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * gap;
    const len = 96 - (i % 2) * 12;
    const col = i === 1 ? PAL.amber : color(p.hue);
    inkLine(ctx, x, -10, x, -len, INK, 9);
    inkLine(ctx, x, -9, x, -len, col, 5);
    inkCircle(ctx, x, -len - 6, 10, col, 3);
    inkCircle(ctx, x, -len - 6, 4, PAL.cream, 0);
    inkCircle(ctx, x, -3, 8, col, 3);
    inkCircle(ctx, x, -3, 3.4, PAL.cream, 0);
  }
}

function jar(ctx, p) {
  const n = Math.max(1, Math.min(9, p.count || 6));
  inkRect(ctx, -26, -54, 52, 54, 7, color(p.hue), 3);
  inkRect(ctx, -29, -66, 58, 14, 5, PAL.amber, 3);
  for (let i = 0; i < n; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = -15 + col * 15 + (row % 2) * 5;
    const y = -34 + row * 15;
    inkCircle(ctx, x, y, 5, i % 2 ? PAL.creamDark : PAL.creamDeep, 2);
  }
  inkLine(ctx, -12, -50, -7, -12, PAL.cream, 2);
}

function mug(ctx, p) {
  ctx.beginPath();
  ctx.moveTo(-20, -42);
  ctx.lineTo(-17, -3);
  ctx.quadraticCurveTo(0, 3, 17, -3);
  ctx.lineTo(20, -42);
  ctx.closePath();
  ctx.fillStyle = color(p.hue);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, -42, 20, 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = PAL.cream;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(20, -34);
  ctx.quadraticCurveTo(34, -30, 30, -18);
  ctx.quadraticCurveTo(28, -10, 18, -11);
  ctx.lineWidth = 5;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

function kettle(ctx, p) {
  inkRect(ctx, -40, -56, 80, 52, 12, color(p.hue), 3);
  inkRect(ctx, -22, -64, 44, 12, 5, PAL.creamDark, 3);
  inkCircle(ctx, 0, -68, 5, PAL.amber, 3);
  // spout
  inkPoly(ctx, [[-40, -46], [-62, -56], [-58, -44], [-40, -32]], color(p.hue), 3);
  // handle
  ctx.beginPath();
  ctx.moveTo(38, -50);
  ctx.quadraticCurveTo(56, -30, 38, -12);
  ctx.lineWidth = 6;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

function plant(ctx, p) {
  inkPoly(ctx, [[-34, -48], [34, -48], [26, 0], [-26, 0]], color(p.hue), 3);
  inkRect(ctx, -37, -54, 74, 12, 4, PAL.creamDark, 3);
  inkLine(ctx, 0, -54, 0, -96, PAL.moss, 4);
  inkLine(ctx, 0, -80, -26, -104, PAL.moss, 4);
  inkLine(ctx, 0, -74, 30, -96, PAL.moss, 4);
  const leaves = [[-30, -112, 20, 12], [28, -108, 19, 11], [0, -128, 17, 22], [-52, -96, 16, 10], [46, -94, 15, 10]];
  for (const [lx, ly, rx, ry] of leaves) {
    ctx.beginPath();
    ctx.ellipse(lx, ly, rx, ry, lx < 0 ? -0.5 : 0.5, 0, Math.PI * 2);
    ctx.fillStyle = color(p.hue2 || 'leaf');
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
}

function stool(ctx, p) {
  inkLine(ctx, -6, -78, -46, 0, INK, 8);
  inkLine(ctx, 8, -78, 44, 0, INK, 8);
  inkLine(ctx, -30, -34, 30, -34, INK, 5);
  inkRect(ctx, -48, -100, 96, 28, 22, color(p.hue), 3);
  inkRect(ctx, -34, -92, 68, 12, 8, PAL.creamDeep, 2);
}

function cat(ctx, p) {
  const fur = color(p.hue);
  // tail
  ctx.beginPath();
  ctx.moveTo(54, -14);
  ctx.quadraticCurveTo(78, -18, 70, -38);
  ctx.lineWidth = 12;
  ctx.strokeStyle = INK;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.lineWidth = 7;
  ctx.strokeStyle = fur;
  ctx.stroke();
  ctx.lineCap = 'butt';
  // body
  ctx.beginPath();
  ctx.ellipse(6, -22, 56, 21, 0, 0, Math.PI * 2);
  ctx.fillStyle = fur;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();
  // head
  inkCircle(ctx, -48, -24, 21, fur, 3);
  inkPoly(ctx, [[-64, -40], [-60, -60], [-46, -46]], fur, 3);
  inkPoly(ctx, [[-34, -42], [-28, -60], [-40, -46]], fur, 3);
  // closed eyes and nose
  inkLine(ctx, -56, -24, -50, -22, INK, 3);
  inkLine(ctx, -42, -22, -36, -24, INK, 3);
  inkCircle(ctx, -46, -15, 3, PAL.rose, 2);
  inkLine(ctx, -58, -14, -72, -18, INK, 2);
  inkLine(ctx, -58, -11, -72, -9, INK, 2);
  inkLine(ctx, -20, -40, -8, -36, INK, 3);
  inkLine(ctx, -4, -40, -14, -37, INK, 3);
}

function lamp(ctx, p) {
  inkLine(ctx, 0, -130, 0, -62, INK, 4);
  inkRect(ctx, -10, -142, 20, 12, 4, PAL.inkSoft, 3);
  ctx.beginPath();
  ctx.moveTo(-30, -62);
  ctx.lineTo(30, -62);
  ctx.lineTo(52, -18);
  ctx.lineTo(-52, -18);
  ctx.closePath();
  ctx.fillStyle = color(p.hue);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();
  inkCircle(ctx, 0, -16, 11, PAL.gold || '#f5cf6a', 3);
  ctx.beginPath();
  ctx.moveTo(-52, -16);
  ctx.lineTo(-74, 28);
  ctx.lineTo(74, 28);
  ctx.lineTo(52, -16);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255, 226, 140, 0.18)';
  ctx.fill();
}

function clock(ctx, p) {
  inkCircle(ctx, -22, -84, 13, color(p.hue), 3);
  inkCircle(ctx, 22, -84, 13, color(p.hue), 3);
  inkCircle(ctx, 0, -44, 42, color(p.hue), 3);
  inkCircle(ctx, 0, -44, 34, PAL.cream, 3);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r0 = i % 3 === 0 ? 23 : 27;
    inkLine(ctx, Math.cos(a) * r0, -44 + Math.sin(a) * r0, Math.cos(a) * 31, -44 + Math.sin(a) * 31, INK, i % 3 === 0 ? 3 : 2);
  }
  inkLine(ctx, 0, -44, 0, -66, INK, 4);
  inkLine(ctx, 0, -44, 15, -38, INK, 3);
  inkCircle(ctx, 0, -44, 3, PAL.amberDeep, 0);
}

function poster(ctx, p) {
  inkRect(ctx, -54, -124, 108, 124, 4, color(p.hue), 3);
  inkRect(ctx, -44, -114, 88, 104, 2, PAL.cream, 2);
  // A little bicycle printed on the poster.
  inkCircle(ctx, -19, -34, 14, null, 3);
  inkCircle(ctx, 19, -34, 14, null, 3);
  inkLine(ctx, -19, -34, -2, -60, INK, 3);
  inkLine(ctx, -2, -60, 12, -34, INK, 3);
  inkLine(ctx, 19, -34, 12, -34, INK, 3);
  inkLine(ctx, -2, -60, 6, -62, INK, 3);
  inkLine(ctx, -12, -62, 8, -62, INK, 3);
  inkLine(ctx, -46, -88, 46, -88, PAL.creamDark, 3);
  inkLine(ctx, -46, -76, 8, -76, PAL.creamDark, 3);
}

function pump(ctx, p) {
  inkRect(ctx, -30, -8, 60, 9, 3, PAL.slate, 3);
  inkRect(ctx, -11, -128, 22, 122, 8, color(p.hue), 3);
  inkLine(ctx, 0, -128, 0, -150, INK, 6);
  inkLine(ctx, -20, -152, 20, -152, INK, 8);
  ctx.beginPath();
  ctx.moveTo(10, -112);
  ctx.bezierCurveTo(44, -104, 44, -60, 26, -46);
  ctx.lineWidth = 5;
  ctx.strokeStyle = INK;
  ctx.stroke();
  inkCircle(ctx, 24, -42, 6, PAL.amber, 2);
  inkLine(ctx, -11, -40, -11, -104, PAL.cream, 3);
}

function rags(ctx, p) {
  const n = Math.max(1, Math.min(6, p.count || 3));
  inkRect(ctx, -50, -40, 100, 40, 5, color(p.hue), 3);
  inkRect(ctx, -50, -40, 100, 11, 3, color(p.hue2 || 'creamDeep'), 3);
  for (let i = 0; i < n; i++) {
    const y = -44 - i * 6;
    const col = i % 2 ? PAL.rose : PAL.creamDeep;
    inkRect(ctx, -44 + i * 3, y - 8, 62 - i * 5, 10, 4, col, 2);
  }
}

/* ------------------------------------------------------------------ table */

export const PAINTERS = {
  wheel, tyre, stand, toolbox, spanners, jar, mug, kettle, plant, stool, cat, lamp, clock, poster, pump, rags,
};

/** The prop's ink extents relative to its anchor: [x0, y0, x1, y1] with y0 above the anchor. */
export const EXTENT = {
  wheel: [-90, -176, 90, 2],
  tyre: [-82, -58, 82, 2],
  stand: [-80, -288, 50, 4],
  toolbox: [-66, -80, 66, 2],
  spanners: [-58, -116, 58, 2],
  jar: [-31, -68, 31, 2],
  mug: [-22, -50, 36, 3],
  kettle: [-64, -74, 56, 2],
  plant: [-60, -140, 58, 2],
  stool: [-52, -104, 52, 2],
  cat: [-74, -58, 80, 4],
  lamp: [-76, -146, 76, 30],
  clock: [-48, -100, 48, 2],
  poster: [-56, -126, 56, 2],
  pump: [-32, -158, 46, 3],
  rags: [-52, -70, 52, 2],
};

export function extentOf(p) {
  return EXTENT[p.kind] || [-50, -100, 50, 2];
}

/** The box a prop covers on its panel, after the fields that move or resize it. */
export function propBox(p) {
  const e = extentOf(p);
  const s = p.scale || 1;
  const fl = p.flip ? -1 : 1;
  const sh = p.shift || 0;
  let x0 = e[0] * s;
  let x1 = e[2] * s;
  if (fl < 0) { const t = x0; x0 = -x1; x1 = -t; }
  return {
    x0: p.x + sh + x0, y0: p.y + e[1] * s,
    x1: p.x + sh + x1, y1: p.y + e[3] * s,
  };
}

export function boxCenter(b) {
  return { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2 };
}

/** Draw one prop, applying its fields. `hidden` props are not drawn at all. */
export function paintProp(ctx, p) {
  if (p.hidden) return;
  const paint = PAINTERS[p.kind];
  if (!paint) return;
  ctx.save();
  ctx.translate(p.x + (p.shift || 0), p.y);
  if (p.flip) ctx.scale(-1, 1);
  const s = p.scale || 1;
  if (s !== 1) ctx.scale(s, s);
  if (p.rotation) ctx.rotate(p.rotation);
  ctx.lineJoin = 'round';
  paint(ctx, p);
  ctx.restore();
}

/** Every prop box, for layout checks and for the change table. */
export function boxesFor(props) {
  return props.map((p) => ({ id: p.id, kind: p.kind, box: propBox(p) }));
}

export { roundRect };
