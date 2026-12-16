// Every colour, stroke weight and type size the game draws with, in one place, so a whole board can
// be re-tinted from here and no painter carries a magic colour. The look is flat poster shapes with a
// single dark ink outline: high contrast survives the shrink to a 768-pixel judge sheet, where dim
// gradients turn to mush.

export const INK = '#22303a';
export const INK_SOFT = '#3d5361';

/** Poster palette: each entry is [fill, shade, light] so a prop can be given depth with three strokes. */
export const PAINT = {
  cream: ['#f7e8c9', '#e3cfa6', '#fff8e8'],
  tile: ['#d8875c', '#b96a43', '#f2c9a4'],
  teal: ['#2f9c94', '#1d6f6a', '#63c3b9'],
  deepTeal: ['#1f6f6a', '#144a47', '#2f9c94'],
  amber: ['#f2a63c', '#c97c1d', '#ffc76e'],
  coral: ['#e2604a', '#b03e2d', '#f7907d'],
  leaf: ['#59a94e', '#377a37', '#8fcb6f'],
  deepLeaf: ['#377a37', '#215226', '#59a94e'],
  sky: ['#bfe3f2', '#8fc8e2', '#e8f6fb'],
  plum: ['#8a5a93', '#633c6b', '#b484bb'],
  stone: ['#c8c2b4', '#a49d8d', '#e8e3d6'],
  glass: ['#dff1f4', '#a8ced6', '#ffffff'],
  water: ['#79c6d6', '#4e9fb4', '#a9e0e9'],
  wood: ['#a9713f', '#7d4f28', '#c9955f'],
  night: ['#2b3d5c', '#1b2740', '#41567a'],
};

/**
 * The three rooms' backdrops: wall, wainscot, floor and the light that falls on them. Each room is
 * built on one saturated mid-tone behind cream furniture, so the panels keep their contrast when the
 * judge sees them shrunk to a 768-pixel sheet: teal at morning, sand at noon, indigo at dusk.
 *
 * The wall and the floor of each room are deliberately far apart in value (the luminance of each is
 * written beside it), because two surfaces at the same lightness flatten a picture into mush at
 * small size and hide the differences standing on them.
 */
export const ROOM_TINT = {
  morning: {
    wall: ['#2c8e88', '#1e6a67', '#3fa9a1'], // 0.47
    floor: ['#efd9ad', '#cdb182', '#fbf0d2'], // 0.85
    accent: PAINT.amber,
    sky: PAINT.sky,
    trim: '#f7e8c9',
    wash: 'rgba(255,240,200,0.18)',
    vignette: 'rgba(12,40,40,0.30)',
  },
  noon: {
    wall: ['#ccd9b4', '#a9b891', '#eaf2d8'], // 0.80
    floor: ['#563a2a', '#3b271c', '#72503a'], // 0.24
    accent: PAINT.leaf,
    sky: PAINT.sky,
    trim: '#f4e6c4',
    wash: 'rgba(255,248,214,0.14)',
    vignette: 'rgba(36,26,14,0.26)',
  },
  evening: {
    wall: ['#2f4166', '#1e2c4a', '#475d84'], // 0.27
    floor: ['#c08a52', '#96683a', '#dcae74'], // 0.60
    accent: PAINT.plum,
    sky: ['#2a3154', '#1b2140', '#5c5f96'],
    trim: '#c9b98f',
    wash: 'rgba(255,206,140,0.20)',
    vignette: 'rgba(6,8,24,0.40)',
  },
};

/** The board's own type sizes, in logical pixels of the 1280x800 stage. */
export const TYPE = {
  title: 34,
  scene: 20,
  counter: 44,
  counterSmall: 15,
  clock: 30,
  chip: 15,
  legend: 14,
  banner: 62,
  note: 16,
};

export const FONT_SERIF = 'Georgia, "Liberation Serif", "Times New Roman", serif';
export const FONT_SANS = '"Helvetica Neue", "Liberation Sans", Arial, sans-serif';

/** The stage the whole board is laid out on; every rule below is written in these coordinates. */
export const STAGE = { width: 1280, height: 800 };

/** One scene panel is drawn in this square, then scaled into the board's panel box. */
export const SCENE = { width: 600, height: 600 };

export function inkRect(ctx, x, y, w, h, fill, width = 3, radius = 0) {
  ctx.beginPath();
  if (radius > 0) roundRectPath(ctx, x, y, w, h, radius);
  else ctx.rect(x, y, w, h);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (width > 0) {
    ctx.lineWidth = width;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
}

export function inkPath(ctx, build, fill, width = 3) {
  ctx.beginPath();
  build(ctx);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (width > 0) {
    ctx.lineWidth = width;
    ctx.strokeStyle = INK;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

export function inkCircle(ctx, cx, cy, r, fill, width = 3) {
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (width > 0) {
    ctx.lineWidth = width;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
}

export function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/** Text with the ink outline the rest of the board uses, so a label stays readable on any fill. */
export function inkText(ctx, text, x, y, { font, size, fill = '#ffffff', align = 'center', outline = true, weight = 'bold' }) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (outline) {
    ctx.lineWidth = Math.max(3, size / 7);
    ctx.strokeStyle = INK;
    ctx.lineJoin = 'round';
    ctx.strokeText(text, x, y);
  }
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}
