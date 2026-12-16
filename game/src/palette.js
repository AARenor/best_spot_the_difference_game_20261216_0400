// Three lights on one attic: the same bench printed at seven, at one and at eight. Each light is a
// palette, and every prop painter asks the palette for its colours, so one scene drawing serves all
// three prints and the three panels never drift apart.
//
// The values are chosen for a judge's contact sheet, where the cover is shrunk to 768 pixels wide.
// The plate runs dark-to-light from back to front: a deep painted wall, pale planks with a lit top
// edge, and near-black ink on every outline. Each object also has a cast colour of its own, so the
// plate is a picture of many small coloured things rather than one brown wash, and every slip changes
// a colour, a silhouette or a light, which is what makes a difference catchable at a glance.

/** The three prints, in the order they are played: brighter, flatter, then warmer and dimmer. */
export const PRINTS = [
  {
    name: 'seven in the morning',
    short: 'SEVEN',
    wall: '#1c3b4a',
    wallShade: '#122733',
    beam: '#9a6c3c',
    plank: '#e8cf9c',
    plankEdge: '#fdf3d2',
    floor: '#8a6440',
    floorSeam: '#553823',
    paper: '#fbf3df',
    ink: '#0d0a07',
    dim: '#9a7f5e',
    accent: '#1f8f7e',
    accent2: '#d0492c',
    sky: '#a8d4e6',
    skyDeep: '#6fa6c2',
    lamp: '#ffd98a',
    glow: 'rgba(255, 226, 160, 0.4)',
    grain: 'rgba(0, 0, 0, 0.16)',
    haze: 'rgba(255, 240, 200, 0.1)',
    cast: {
      porcelain: '#f2ead4',
      teal: '#1c8377',
      rust: '#c9452a',
      sage: '#6f9448',
      brass: '#d09a34',
      glass: '#b6d6de',
      wood: '#8a5f36',
      wax: '#f8efd6',
      wool: '#8a7259',
      iron: '#465258',
    },
  },
  {
    name: 'one in the afternoon',
    short: 'ONE',
    wall: '#234436',
    wallShade: '#172f25',
    beam: '#a8783f',
    plank: '#f2dfb2',
    plankEdge: '#fffbe2',
    floor: '#96714a',
    floorSeam: '#5d4126',
    paper: '#fffaf0',
    ink: '#0f0a06',
    dim: '#a2895f',
    accent: '#2a8f6a',
    accent2: '#cf5322',
    sky: '#bfe0f4',
    skyDeep: '#7bb0cf',
    lamp: '#ffe6a8',
    glow: 'rgba(255, 240, 190, 0.3)',
    grain: 'rgba(0, 0, 0, 0.14)',
    haze: 'rgba(255, 248, 214, 0.08)',
    cast: {
      porcelain: '#fbf4e2',
      teal: '#1f8d80',
      rust: '#d24e2d',
      sage: '#789e4e',
      brass: '#dba43c',
      glass: '#c4e0e6',
      wood: '#96683c',
      wax: '#fdf7e2',
      wool: '#967c60',
      iron: '#4a575e',
    },
  },
  {
    name: 'eight in the evening',
    short: 'EIGHT',
    wall: '#2e2340',
    wallShade: '#1e172c',
    beam: '#8e5f3c',
    plank: '#d6b98a',
    plankEdge: '#f8e9c2',
    floor: '#6b4830',
    floorSeam: '#3d2718',
    paper: '#fbeedd',
    ink: '#0c0806',
    dim: '#8a6153',
    accent: '#b05a3c',
    accent2: '#e0763f',
    sky: '#3a2f63',
    skyDeep: '#211b3a',
    lamp: '#ffcf7a',
    glow: 'rgba(255, 190, 110, 0.46)',
    grain: 'rgba(0, 0, 0, 0.18)',
    haze: 'rgba(255, 200, 140, 0.12)',
    cast: {
      porcelain: '#e8dcc4',
      teal: '#1b6f68',
      rust: '#b8452a',
      sage: '#63864a',
      brass: '#b8802e',
      glass: '#9dbcc6',
      wood: '#7a5230',
      wax: '#eddfc0',
      wool: '#7a644e',
      iron: '#3b464e',
    },
  },
];

/** A rounded rectangle path, filled and/or stroked by the caller. */
export function rr(ctx, x, y, w, h, r) {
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

/** A straight stroke between two points, in the current stroke style. */
export function line(ctx, x1, y1, x2, y2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

/** A filled disc. */
export function disc(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0.5, r), 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

/** A ring: a stroke-only disc. */
export function ring(ctx, x, y, r, width, stroke) {
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0.5, r), 0, Math.PI * 2);
  ctx.lineWidth = width;
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

/** Text in the print's own hand: a stout sans for figures, a slab for captions. */
export function type(ctx, text, x, y, size, fill, opts) {
  const o = opts || {};
  ctx.font = `${o.weight || 600} ${size}px ${o.font || '"Trebuchet MS", "DejaVu Sans", sans-serif'}`;
  ctx.fillStyle = fill;
  ctx.textAlign = o.align || 'left';
  ctx.textBaseline = o.baseline || 'alphabetic';
  if (o.spacing) ctx.letterSpacing = `${o.spacing}px`;
  ctx.fillText(text, x, y);
  if (o.spacing) ctx.letterSpacing = '0px';
}

/** A run of letterspaced capitals, the caption hand used on every label. */
export function caps(ctx, text, x, y, size, fill, align) {
  type(ctx, text, x, y, size, fill, { spacing: Math.max(1, Math.round(size * 0.14)), align });
}
