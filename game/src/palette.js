// Three lights on one attic: the same bench printed at seven, at one and at eight. Each light is a
// palette, and every prop painter asks the palette for its colours, so one scene drawing serves all
// three prints and the three panels never drift apart.
//
// The values are chosen for a judge's contact sheet, where the cover is shrunk to 768 pixels wide.
// The plate runs dark-to-light from back to front: a deep painted wall, warm planks, and near-black
// ink on every outline. Each object also has a cast colour of its own, so the plate is a picture of
// many small coloured things rather than one brown wash, and every slip changes a colour, a
// silhouette or a light, which is what makes a difference catchable at a glance.

/** The three prints, in the order they are played: brighter, flatter, then warmer and dimmer. */
export const PRINTS = [
  {
    name: 'seven in the morning',
    short: 'SEVEN',
    wall: '#2f463f',
    wallShade: '#1f312b',
    beam: '#9a6c3c',
    plank: '#b8875a',
    plankEdge: '#f2d9a6',
    floor: '#8a6440',
    floorSeam: '#553823',
    paper: '#fbf3df',
    ink: '#0f0b07',
    dim: '#9a7f5e',
    accent: '#1f7f72',
    accent2: '#c4462c',
    sky: '#a8d4e6',
    skyDeep: '#6fa6c2',
    lamp: '#ffd98a',
    glow: 'rgba(255, 226, 160, 0.4)',
    grain: 'rgba(0, 0, 0, 0.16)',
    haze: 'rgba(255, 240, 200, 0.1)',
    cast: {
      porcelain: '#efe6cf',
      teal: '#2f7f74',
      rust: '#b8482c',
      sage: '#6b8a4e',
      brass: '#c08a35',
      glass: '#b6d6de',
      wood: '#8a5f36',
      wax: '#f6ecd2',
      wool: '#8a7259',
      iron: '#4a545a',
    },
  },
  {
    name: 'one in the afternoon',
    short: 'ONE',
    wall: '#394f40',
    wallShade: '#27382c',
    beam: '#a8783f',
    plank: '#c2915f',
    plankEdge: '#f7e2b2',
    floor: '#96714a',
    floorSeam: '#5d4126',
    paper: '#fffaf0',
    ink: '#110b06',
    dim: '#a2895f',
    accent: '#9a6414',
    accent2: '#2f6f94',
    sky: '#bfe0f4',
    skyDeep: '#7bb0cf',
    lamp: '#ffe6a8',
    glow: 'rgba(255, 240, 190, 0.3)',
    grain: 'rgba(0, 0, 0, 0.14)',
    haze: 'rgba(255, 248, 214, 0.08)',
    cast: {
      porcelain: '#f9f2df',
      teal: '#34877b',
      rust: '#c2502f',
      sage: '#749455',
      brass: '#cb9540',
      glass: '#c4e0e6',
      wood: '#96683c',
      wax: '#fdf5df',
      wool: '#967c60',
      iron: '#4e585e',
    },
  },
  {
    name: 'eight in the evening',
    short: 'EIGHT',
    wall: '#3d2d46',
    wallShade: '#2a1e31',
    beam: '#8e5f3c',
    plank: '#a87a4e',
    plankEdge: '#e8cf9e',
    floor: '#6b4830',
    floorSeam: '#3d2718',
    paper: '#fbeedd',
    ink: '#0e0806',
    dim: '#8a6153',
    accent: '#9a5544',
    accent2: '#d96a42',
    sky: '#38305c',
    skyDeep: '#211b3a',
    lamp: '#ffcf7a',
    glow: 'rgba(255, 190, 110, 0.46)',
    grain: 'rgba(0, 0, 0, 0.18)',
    haze: 'rgba(255, 200, 140, 0.12)',
    cast: {
      porcelain: '#e8dcc4',
      teal: '#2a6d66',
      rust: '#a84228',
      sage: '#5f7d45',
      brass: '#ab7830',
      glass: '#9dbcc6',
      wood: '#7a5230',
      wax: '#eddfc0',
      wool: '#7a644e',
      iron: '#3f4850',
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
