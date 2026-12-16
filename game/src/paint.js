// paint.js -- the palette and the small brushes every layer of the plate and the frame shares.
// Colours are plain CSS strings, so one print can be painted into the canvas, a swatch, or a
// headless harness that only knows the code.

export const PAL = {
  wall: '#f1e0c0',
  wallLine: '#e3cfa6',
  wallShade: '#d8c096',
  wainscot: '#2a5b59',
  wainscotDark: '#1d4442',
  wainscotLit: '#3b7c74',
  counter: '#8a5731',
  counterTop: '#ac7442',
  counterEdge: '#5c381e',
  counterDark: '#71421f',
  brass: '#c38a2c',
  brassLit: '#e6b757',
  brassDark: '#8a5c17',
  cream: '#f9f1de',
  paper: '#fbf6e8',
  ink: '#1f2b2d',
  inkSoft: '#3f4d4f',
  slate: '#22343a',
  slateLine: '#36525b',
  chalk: '#e9e3cd',
  red: '#bf4630',
  redDeep: '#8d2e1f',
  terracotta: '#cd7048',
  teal: '#2f8b7d',
  tealDeep: '#1f6259',
  steel: '#93a0a6',
  steelDark: '#5f6d73',
  sky: '#c2e4e7',
  skyDeep: '#93c6ce',
  sea: '#4f90a1',
  seaDeep: '#356f81',
  wood: '#bb8c5a',
  woodDark: '#8a5f36',
  leaf: '#4f8a45',
  leafDark: '#365f2f',
  fur: '#d79b56',
  furDark: '#a86f34',
  furGrey: '#9aa0a2',
  white: '#fdfaf1',
  shadow: 'rgba(36,24,12,0.20)',
  shadowSoft: 'rgba(36,24,12,0.10)',
};

/** A rounded rectangle path, ready to fill or stroke. */
export function rr(ctx, x, y, w, h, r = 0) {
  const k = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + k, y);
  ctx.lineTo(x + w - k, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + k);
  ctx.lineTo(x + w, y + h - k);
  ctx.quadraticCurveTo(x + w, y + h, x + w - k, y + h);
  ctx.lineTo(x + k, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - k);
  ctx.lineTo(x, y + k);
  ctx.quadraticCurveTo(x, y, x + k, y);
  ctx.closePath();
}

/** A filled rounded rectangle. */
export function box(ctx, x, y, w, h, r, fill) {
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

/** A filled circle. */
export function disc(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0.5, r), 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

/** A stroked circle. */
export function ring(ctx, x, y, r, w, stroke) {
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0.5, r), 0, Math.PI * 2);
  ctx.lineWidth = w;
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

/** A stroked segment with round ends. */
export function line(ctx, x1, y1, x2, y2, stroke, w) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

/** A filled polygon from a flat list of points. */
export function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

/** The soft ellipse an object casts where it meets its shelf or counter. */
export function contact(ctx, x, y, rx, ry, alpha = 0.20) {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(30,18,8,${alpha})`;
  ctx.fill();
  ctx.restore();
}

/** Small capital letters, spaced, for labels. */
export function caps(ctx, text, x, y, size, color, align = 'left') {
  ctx.save();
  ctx.font = `600 ${size}px "Trebuchet MS", "DejaVu Sans", system-ui, sans-serif`;
  ctx.letterSpacing = `${Math.max(0.6, size * 0.12).toFixed(2)}px`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text.toUpperCase(), x, y);
  ctx.restore();
}

/** A line of type; `opts` carries weight, spacing, alignment and the family. */
export function type(ctx, text, x, y, size, color, opts = {}) {
  ctx.save();
  ctx.font = `${opts.weight || 400} ${size}px ${opts.font || '"DejaVu Sans", system-ui, sans-serif'}`;
  if (opts.spacing) ctx.letterSpacing = `${opts.spacing}px`;
  ctx.fillStyle = color;
  ctx.textAlign = opts.align || 'left';
  ctx.textBaseline = opts.baseline || 'alphabetic';
  ctx.fillText(text, x, y);
  ctx.restore();
}

/** A width measured in the same font `type` would draw. */
export function measure(ctx, text, size, font, weight) {
  ctx.save();
  ctx.font = `${weight || 400} ${size}px ${font || '"DejaVu Sans", system-ui, sans-serif'}`;
  const w = ctx.measureText(text).width;
  ctx.restore();
  return w;
}

/** The paper's tooth: a scatter of faint specks, seeded so a print is the same every time. */
export function grain(ctx, w, h, rng, count = 2600) {
  ctx.save();
  for (let i = 0; i < count; i += 1) {
    const x = rng() * w;
    const y = rng() * h;
    const dark = rng() > 0.45;
    ctx.fillStyle = dark ? 'rgba(40,28,14,0.05)' : 'rgba(255,250,236,0.06)';
    ctx.fillRect(x, y, 1.4, 1.4);
  }
  ctx.restore();
}

/** A soft dark edge, so a plate sits in its mat instead of floating. */
export function vignette(ctx, w, h) {
  const g = ctx.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, h * 0.92);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(28,18,8,0.22)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}
