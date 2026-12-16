// palette.js -- the three hours of the attic and the small canvas helpers
// every layer of the plate shares. Colours are plain CSS strings so the same
// print can be painted into a canvas, a swatch, or a headless harness.

export const PRINTS = [
  {
    name: 'seven in the morning',
    short: 'SEVEN',
    wall: '#2f5f58',
    wallShade: '#1f443f',
    beam: '#8a6a44',
    plank: '#e9dcc2',
    plankEdge: '#b9a985',
    floor: '#6b6450',
    floorSeam: '#3a3528',
    paper: '#fbf3df',
    ink: '#121517',
    dim: '#9a8f76',
    accent: '#2a8f7e',
    accent2: '#c4462c',
    sky: '#a8d4e6',
    skyDeep: '#6fa6c2',
    lamp: '#ffd98a',
    glow: 'rgba(255,226,160,0.40)',
    grain: 'rgba(0,0,0,0.16)',
    haze: 'rgba(255,240,200,0.10)',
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
      iron: '#465258'
    }
  },
  {
    name: 'one in the afternoon',
    short: 'ONE',
    wall: '#2f5a43',
    wallShade: '#1f3f2f',
    beam: '#a8783f',
    plank: '#f2e7cc',
    plankEdge: '#c4b48c',
    floor: '#5c5842',
    floorSeam: '#423d2e',
    paper: '#fffaf0',
    ink: '#101413',
    dim: '#a2967c',
    accent: '#2a8f6a',
    accent2: '#cf5322',
    sky: '#bfe0f4',
    skyDeep: '#7bb0cf',
    lamp: '#ffe6a8',
    glow: 'rgba(255,240,190,0.30)',
    grain: 'rgba(0,0,0,0.14)',
    haze: 'rgba(255,248,214,0.08)',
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
      iron: '#4a575e'
    }
  },
  {
    name: 'eight in the evening',
    short: 'EIGHT',
    wall: '#6a4a68',
    wallShade: '#523850',
    beam: '#8e5f3c',
    plank: '#d9cbb0',
    plankEdge: '#a3927a',
    floor: '#4c3f42',
    floorSeam: '#332a2c',
    paper: '#fbeedd',
    ink: '#0f1216',
    dim: '#8a7a72',
    accent: '#b05a3c',
    accent2: '#e0763f',
    sky: '#3a2f63',
    skyDeep: '#211b3a',
    lamp: '#ffcf7a',
    glow: 'rgba(255,190,110,0.46)',
    grain: 'rgba(0,0,0,0.18)',
    haze: 'rgba(255,200,140,0.12)',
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
      iron: '#3b464e'
    }
  }
];

// A rounded-rectangle path, safe for negative sizes and oversized radii.
export function rr(ctx, x, y, w, h, r) {
  const lim = Math.min(Math.abs(w), Math.abs(h)) / 2;
  const rad = Math.max(0, Math.min(r, lim));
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

// A straight stroked line in the current stroke style.
export function line(ctx, x1, y1, x2, y2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

// A filled circle, never smaller than half a pixel.
export function disc(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0.5, r), 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

// A stroked circle of a given line width.
export function ring(ctx, x, y, r, width, stroke) {
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0.5, r), 0, Math.PI * 2);
  ctx.lineWidth = width;
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

// Text with an explicit weight, family, alignment, baseline and tracking.
export function type(ctx, text, x, y, size, fill, opts) {
  const o = opts || {};
  const weight = o.weight == null ? 600 : o.weight;
  const family = o.font || 'Inter, "Helvetica Neue", Helvetica, Arial, sans-serif';
  const spacing = o.spacing;
  ctx.font = weight + ' ' + size + 'px ' + family;
  ctx.textAlign = o.align || 'left';
  ctx.textBaseline = o.baseline || 'alphabetic';
  if (spacing != null) {
    ctx.letterSpacing = typeof spacing === 'number' ? spacing + 'px' : String(spacing);
  }
  ctx.fillStyle = fill;
  ctx.fillText(String(text), x, y);
  if (spacing != null) ctx.letterSpacing = '0px';
}

// Letterspaced capitals; tracking is about 14% of the type size.
export function caps(ctx, text, x, y, size, fill, align) {
  type(ctx, String(text).toUpperCase(), x, y, size, fill, {
    spacing: (size * 0.14).toFixed(2) + 'px',
    align: align || 'left'
  });
}
