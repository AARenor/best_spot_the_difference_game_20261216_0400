// Theme: one palette, type sizes and the ink-outline drawing helpers every other module uses.
export const W = 1280;
export const H = 800;

export const PAL = {
  ink: '#22303a',
  inkSoft: '#1a252d',
  cream: '#f7edd8',
  creamDeep: '#e6d2a6',
  creamDark: '#cdb27c',
  amber: '#ffb02e',
  amberDeep: '#e07a17',
  red: '#e2483d',
  white: '#fffdf7',
};

// One palette entry per prop colour. A `hue` change swaps one entry of this table for another.
export const COLORS = {
  cream: '#f7edd8',
  sand: '#e8c98a',
  ochre: '#e9a13b',
  amber: '#ffb02e',
  rust: '#e0703a',
  brick: '#c9503a',
  rose: '#ef8a8a',
  plum: '#8a5ea8',
  sky: '#5aa8d6',
  teal: '#2f8f88',
  mint: '#8fd3b6',
  leaf: '#4fae5c',
  moss: '#3d7a4a',
  steel: '#9fb3c0',
  slate: '#5b7486',
  navy: '#2d4a63',
  charcoal: '#3b4650',
  bone: '#d9cbb0',
  gold: '#f5cf6a',
};

// The entries a `hue` change may introduce.
export const HUE_POOL = ['rust', 'teal', 'plum', 'leaf', 'sky', 'amber', 'rose', 'navy', 'mint', 'ochre'];

export const TYPE = {
  title: 33,
  scene: 16,
  big: 62,
  clock: 40,
  caption: 15,
  body: 15,
  small: 12,
  badge: 17,
  banner: 52,
};

export const SERIF = 'Georgia, "Iowan Old Style", "Times New Roman", serif';
export const SANS = '"Trebuchet MS", "Segoe UI", Helvetica, sans-serif';

export function color(name, fallback = PAL.cream) {
  return COLORS[name] || fallback;
}

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

/** Filled rounded rect with the 3px ink outline every shape in the workshop wears. */
export function inkRect(ctx, x, y, w, h, r, fill, lw = 3, stroke = PAL.ink) {
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (lw > 0 && stroke) {
    ctx.lineWidth = lw;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

export function inkPoly(ctx, pts, fill, lw = 3, stroke = PAL.ink) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (lw > 0) {
    ctx.lineWidth = lw;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

export function inkCircle(ctx, cx, cy, r, fill, lw = 3, stroke = PAL.ink) {
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (lw > 0) {
    ctx.lineWidth = lw;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

export function inkLine(ctx, x1, y1, x2, y2, col = PAL.ink, lw = 3, cap = 'round') {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineWidth = lw;
  ctx.strokeStyle = col;
  ctx.lineCap = cap;
  ctx.stroke();
  ctx.lineCap = 'butt';
}

export function inkText(ctx, text, x, y, opts = {}) {
  const size = opts.size || TYPE.body;
  const family = opts.family || SANS;
  const weight = opts.weight || 'normal';
  ctx.save();
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.textAlign = opts.align || 'left';
  ctx.textBaseline = opts.baseline || 'alphabetic';
  if ('letterSpacing' in ctx && opts.spacing) ctx.letterSpacing = opts.spacing;
  if (opts.stroke !== 0) {
    ctx.lineWidth = opts.strokeWidth || Math.max(2, size / 8);
    ctx.strokeStyle = opts.stroke || PAL.ink;
    ctx.lineJoin = 'round';
    ctx.strokeText(text, x, y);
  }
  ctx.fillStyle = opts.fill || PAL.cream;
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function plate(ctx, x, y, w, h, r = 14, fill = PAL.cream) {
  inkRect(ctx, x, y, w, h, r, fill, 3);
}

export function withAlpha(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

export function mix(a, b, t) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ar = (pa >> 16) & 255, ag = (pa >> 8) & 255, ab = pa & 255;
  const br = (pb >> 16) & 255, bg = (pb >> 8) & 255, bb = pb & 255;
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const bl = Math.round(ab + (bb - ab) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}
