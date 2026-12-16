// Theme: the plate's colours and lettering, shared by both prints.
//
// The palette is a flat poster one: saturated fills with ink edges, so the two
// prints read as one picture made twice. Each plate swaps the sky and sea ramps
// for its own hour of the evening but keeps the ink, the cream and the wood.

export const INK = '#1b1026';
export const CREAM = '#f7ecd6';
export const GOLD = '#ffd166';
export const MINT = '#5fd3a0';
export const RUST = '#c9503f';

/** Sky ramps, running horizon-ward: dusk gold, blue hour, last light. */
export const SKY = {
  dusk: ['#2c2a63', '#4a3572', '#7a3f74', '#ac4f63', '#d9714b', '#efa24a', '#f7c968'],
  blueHour: ['#161436', '#221a49', '#331f5a', '#4d2463', '#6a2b62', '#8f3659', '#b04a4c'],
  lastLight: ['#0d0c26', '#151232', '#1e173f', '#2a1c4c', '#3a2356', '#4e2a58', '#673355'],
};

/** Sea ramps, lit one notch brighter than their sky. */
export const SEA = {
  dusk: ['#0d5568', '#156a75', '#1d8285', '#28a08f', '#3bb79c'],
  blueHour: ['#082f45', '#0a3d52', '#0d5364', '#127076', '#1a8b83'],
  lastLight: ['#051f2e', '#072a38', '#0a3743', '#0d474f', '#125a58'],
};

export const STONE = ['#c97a3c', '#a95c2e', '#e2a45c', '#8c4526'];
export const WOOD = ['#8a4b2a', '#b36a37', '#d08d4c', '#6b3620'];
export const CLOTH = ['#e8443f', '#f2a72e', '#22a08c', '#3f6bc4', '#e0559a', '#f7d34a'];

export const FONT = "'DejaVu Sans', 'Liberation Sans', sans-serif";

/** A filled shape with the plate's ink edge. */
export function shape(ctx, path, fill, edge = INK, width = 2) {
  ctx.beginPath();
  path(ctx);
  ctx.fillStyle = fill;
  ctx.fill();
  if (edge !== null) {
    ctx.lineWidth = width;
    ctx.strokeStyle = edge;
    ctx.stroke();
  }
}

export function box(ctx, x, y, w, h, fill, edge = INK, width = 2) {
  shape(ctx, (c) => c.rect(x, y, w, h), fill, edge, width);
}

export function disc(ctx, x, y, r, fill, edge = INK, width = 2) {
  shape(ctx, (c) => c.arc(x, y, r, 0, Math.PI * 2), fill, edge, width);
}

export function poly(ctx, points, fill, edge = INK, width = 2) {
  shape(ctx, (c) => {
    c.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i += 1) c.lineTo(points[i][0], points[i][1]);
    c.closePath();
  }, fill, edge, width);
}

export function line(ctx, x1, y1, x2, y2, color = INK, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.stroke();
}

/** Lettering, optionally tracked out like a plate's own stamped label. */
export function letter(ctx, string, x, y, opts = {}) {
  const size = opts.size ?? 16;
  const tracking = opts.tracking ?? 0;
  ctx.font = `${opts.weight ?? '700'} ${size}px ${FONT}`;
  ctx.fillStyle = opts.color ?? INK;
  ctx.textAlign = opts.align ?? 'left';
  ctx.textBaseline = opts.baseline ?? 'alphabetic';
  if (tracking === 0) {
    ctx.fillText(string, x, y);
    return;
  }
  const glyphs = [...string];
  const widths = glyphs.map((g) => ctx.measureText(g).width);
  const total = widths.reduce((a, b) => a + b, 0) + tracking * size * Math.max(0, glyphs.length - 1);
  let at = ctx.textAlign === 'center' ? x - total / 2 : ctx.textAlign === 'right' ? x - total : x;
  const keep = ctx.textAlign;
  ctx.textAlign = 'left';
  glyphs.forEach((g, i) => {
    ctx.fillText(g, at, y);
    at += widths[i] + tracking * size;
  });
  ctx.textAlign = keep;
}

/** Width of a string in the same terms letter() uses. */
export function widthOf(ctx, string, size, tracking = 0) {
  ctx.font = `700 ${size}px ${FONT}`;
  const glyphs = [...string];
  return glyphs.reduce((sum, g) => sum + ctx.measureText(g).width, 0) + tracking * size * Math.max(0, glyphs.length - 1);
}
