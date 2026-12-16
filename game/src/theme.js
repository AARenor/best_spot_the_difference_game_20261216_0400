// Theme: one palette, type scale, and the handful of inked drawing helpers every
// other module uses. Nothing here knows about props or rules; it only knows ink.

export const INK = '#22303a';
export const INK_SOFT = '#3c4d5a';

export const PALETTE = {
  ink: INK,
  cream: '#f9efdc',
  creamDeep: '#e9d6b2',
  paper: '#fffaf0',
  amber: '#f6a93b',
  amberDeep: '#dd8a1c',
  red: '#e0503c',
  white: '#ffffff',
  teal: '#3f9c9b',
  rose: '#d4697f',
  moss: '#6f9e4e',
  plum: '#8a5a9e',
  sand: '#d9b783',
  sky: '#5aa8cf',
  rust: '#c2613a',
  slate: '#71879a',
  night: '#2a3b47',
};

// The colours a prop may be recoloured with. Kept apart from the UI ink so a
// `hue` difference never fades into the outline.
export const PROP_HUES = ['cream', 'creamDeep', 'amber', 'teal', 'rose', 'moss', 'plum', 'sand', 'sky', 'rust', 'slate', 'paper'];

export const FONT_SERIF = "Georgia, 'Iowan Old Style', 'Times New Roman', 'DejaVu Serif', serif";
export const FONT_SANS = "'Trebuchet MS', 'DejaVu Sans', Verdana, sans-serif";

export const TYPE = {
  title: 34,
  scene: 15,
  bigDigit: 54,
  clock: 30,
  score: 20,
  caption: 15,
  body: 15,
  small: 12,
  tiny: 10,
};

export function hueOf(name) {
  return PALETTE[name] || PALETTE.cream;
}

export function shade(hex, amount) {
  // Mix toward ink (amount < 0) or toward white (amount > 0); cheap and flat.
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255;
  let g = (n >> 8) & 255;
  let b = n & 255;
  if (amount < 0) {
    const k = 1 + amount;
    r *= k; g *= k; b *= k;
  } else {
    r += (255 - r) * amount;
    g += (255 - g) * amount;
    b += (255 - b) * amount;
  }
  const to = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${to(r)}${to(g)}${to(b)}`;
}

export function rr(ctx, x, y, w, h, r = 8) {
  const rad = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

// A filled rounded rectangle with the ink outline every shape in the panels gets.
export function plate(ctx, x, y, w, h, fill, r = 10, lw = 3, stroke = INK) {
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (lw > 0) {
    ctx.lineWidth = lw;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

export function inkPath(ctx, build, fill, lw = 3, stroke = INK) {
  ctx.beginPath();
  build(ctx);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (lw > 0) {
    ctx.lineJoin = 'round';
    ctx.lineWidth = lw;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

export function inkCircle(ctx, x, y, r, fill, lw = 3, stroke = INK) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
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

export function inkLine(ctx, x1, y1, x2, y2, lw = 3, stroke = INK) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineCap = 'round';
  ctx.lineWidth = lw;
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

// Text with a cream outline behind it so it stays legible on the dark bands.
export function inkText(ctx, str, x, y, opts = {}) {
  const {
    size = TYPE.body, weight = 'bold', font = FONT_SANS, color = PALETTE.cream,
    align = 'left', base = 'alphabetic', halo = null, haloWidth = 4, spacing = 0,
  } = opts;
  ctx.save();
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = base;
  if (spacing) ctx.letterSpacing = `${spacing}px`;
  if (halo) {
    ctx.lineJoin = 'round';
    ctx.lineWidth = haloWidth;
    ctx.strokeStyle = halo;
    ctx.strokeText(str, x, y);
  }
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
  ctx.restore();
}

export function measure(ctx, str, size, weight = 'bold', font = FONT_SANS, spacing = 0) {
  ctx.save();
  ctx.font = `${weight} ${size}px ${font}`;
  if (spacing) ctx.letterSpacing = `${spacing}px`;
  const w = ctx.measureText(str).width;
  ctx.restore();
  return w;
}
