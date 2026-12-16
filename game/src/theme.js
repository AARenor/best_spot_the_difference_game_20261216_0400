// The plate's colours and lettering: one flat, saturated poster palette shared by both panels, so
// the two pictures read as the same print made twice. Everything is a plain fill with a dark ink
// edge; no gradients except the sky's stacked bands, no images, no fonts off the machine.
export const INK = '#1b1026';
export const PAPER = '#f7ecd6';

export const STONE = ['#c97a3c', '#a95c2e', '#e2a45c', '#8c4526'];
export const WOOD = ['#8a4b2a', '#b36a37', '#d08d4c', '#6b3620'];
export const LAMP = '#ffd166';
export const GLOW = 'rgba(255, 209, 102, 0.30)';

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

/** Lettering: size in plate pixels, tracking in em, uppercase by the caller. */
export function text(ctx, string, x, y, { size = 16, font = 'sans', weight = '700', color = INK, align = 'left', tracking = 0, baseline = 'alphabetic' } = {}) {
  const family = font === 'serif' ? "'DejaVu Serif', Georgia, serif" : font === 'mono' ? "'DejaVu Sans Mono', monospace" : "'DejaVu Sans', 'Liberation Sans', sans-serif";
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  if (tracking === 0) {
    ctx.fillText(string, x, y);
    return;
  }
  const gaps = Math.max(0, string.length - 1);
  const letters = [...string];
  const widths = letters.map((ch) => ctx.measureText(ch).width);
  const total = widths.reduce((a, b) => a + b, 0) + tracking * size * gaps;
  let at = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  const keep = ctx.textAlign;
  ctx.textAlign = 'left';
  letters.forEach((ch, i) => {
    ctx.fillText(ch, at, y);
    at += widths[i] + tracking * size;
  });
  ctx.textAlign = keep;
}

/** Width of a string in the same terms text() uses, for laying out a row. */
export function measure(ctx, string, size, tracking = 0, weight = '700', font = 'sans') {
  const family = font === 'serif' ? "'DejaVu Serif', Georgia, serif" : "'DejaVu Sans Mono', monospace";
  ctx.font = `${weight} ${size}px ${family}`;
  const letters = [...string];
  return letters.reduce((sum, ch) => sum + ctx.measureText(ch).width, 0) + tracking * size * Math.max(0, letters.length - 1);
}
