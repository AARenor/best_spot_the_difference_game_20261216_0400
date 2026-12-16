// theme.js — the plate room's palettes and lettering.
//
// Three exposures of one harbour: dusk (warm gold over rose), blue hour (cold
// indigo over teal) and last light (plum sky, a last copper band at the horizon).
// The scene painter reads only the fields of a palette, so a plate is a palette
// plus a list of slips. The frame around the prints uses ROOM, which never
// changes between plates.

export const INK = '#160f1c';

export const ROOM = {
  board: '#0d0a12',
  panel: '#191423',
  panelLit: '#221a2f',
  edge: '#3a2e4c',
  brass: '#c9a15a',
  brassLit: '#f0cf8a',
  paper: '#f3e5c6',
  paperEdge: '#cdb98d',
  chalk: '#f6ecd6',
  muted: '#8d7fa0',
  dim: '#655a78',
  red: '#e0564a',
  green: '#7fc08a',
  gold: '#f2b64c',
};

export const LETTERS = {
  display: '"Georgia", "DejaVu Serif", "Liberation Serif", serif',
  mono: '"DejaVu Sans Mono", "Liberation Mono", "Courier New", monospace',
};

const DUSK = {
  palette: 'dusk',
  sky: ['#2b1a46', '#6c2f56', '#b64e55', '#ec8c4c', '#ffcf80'],
  cloud: '#8f4262',
  cloudLit: '#d2766a',
  star: '#ffe9b8',
  moon: '#ffd98a',
  moonShade: '#e8a95a',
  haze: 'rgba(255,206,146,0.42)',
  land: '#3a2340',
  landLit: '#573349',
  stone: '#6b4554',
  stoneLit: '#9a6a6c',
  stoneDark: '#4b2c3e',
  mortar: '#3d2334',
  water: ['#4a2f5c', '#5c3565', '#74406a', '#9a5068'],
  ripple: '#ffbc78',
  reflection: 'rgba(255,196,120,0.55)',
  wood: '#8a4b3a',
  woodLit: '#bf7a52',
  woodDark: '#5c3026',
  cream: '#f7e7c3',
  red: '#d9503f',
  teal: '#3f9c8d',
  green: '#86a855',
  gold: '#ffc35c',
  lamp: '#ffe6a1',
  window: '#ffd27d',
  sail: '#f7e7c3',
  hull: '#5b3040',
  glow: 'rgba(255,208,124,0.42)',
  board: '#22303a',
};

const BLUE_HOUR = {
  palette: 'blueHour',
  sky: ['#08122c', '#122a56', '#1e4b7c', '#3d7f99', '#8fc4c4'],
  cloud: '#22456f',
  cloudLit: '#4d7d9c',
  star: '#eaf4ff',
  moon: '#e6f0fb',
  moonShade: '#b6cbe4',
  haze: 'rgba(196,226,238,0.4)',
  land: '#101f38',
  landLit: '#1d3550',
  stone: '#3d5266',
  stoneLit: '#68809a',
  stoneDark: '#26384a',
  mortar: '#1a2a3a',
  water: ['#0f2338', '#153049', '#1c3d58', '#2a5168'],
  ripple: '#9ad3e4',
  reflection: 'rgba(190,226,240,0.5)',
  wood: '#5d4136',
  woodLit: '#8d6448',
  woodDark: '#3c2a26',
  cream: '#e8e6d4',
  red: '#a8453c',
  teal: '#3d8f92',
  green: '#5f8a6a',
  gold: '#d8c37a',
  lamp: '#fff1c2',
  window: '#f7d68c',
  sail: '#e8e6d4',
  hull: '#2c3f52',
  glow: 'rgba(255,226,150,0.4)',
  board: '#1a2733',
};

const LAST_LIGHT = {
  palette: 'lastLight',
  sky: ['#280d2c', '#571b43', '#9b3150', '#d96a4d', '#f7b36a'],
  cloud: '#742b4c',
  cloudLit: '#b0555c',
  star: '#ffe2c4',
  moon: '#ffd9a0',
  moonShade: '#dfa065',
  haze: 'rgba(255,178,120,0.38)',
  land: '#2c1229',
  landLit: '#47203a',
  stone: '#553142',
  stoneLit: '#82545c',
  stoneDark: '#3a1f31',
  mortar: '#2c1727',
  water: ['#30123a', '#3d1a44', '#522349', '#732d4c'],
  ripple: '#f2a35c',
  reflection: 'rgba(242,163,92,0.55)',
  wood: '#6f3a30',
  woodLit: '#a35f42',
  woodDark: '#45231f',
  cream: '#f2dcb4',
  red: '#c24338',
  teal: '#34827c',
  green: '#6e8f4c',
  gold: '#f7b155',
  lamp: '#ffe0a0',
  window: '#ffc77e',
  sail: '#f2dcb4',
  hull: '#48222f',
  glow: 'rgba(255,190,110,0.4)',
  board: '#1d2a30',
};

export const PALETTES = { dusk: DUSK, blueHour: BLUE_HOUR, lastLight: LAST_LIGHT };

export function paletteFor(name) {
  return PALETTES[name] || DUSK;
}

// Draws text with a fixed gap between letters, the way the frame's small caps
// are set. Alignment is measured from the drawn width, never guessed.
export function spaced(ctx, text, x, y, gap, align = 'left') {
  const widths = [];
  let total = 0;
  for (const ch of text) {
    const w = ctx.measureText(ch).width;
    widths.push(w);
    total += w + gap;
  }
  total -= gap;
  let cursor = align === 'right' ? x - total : align === 'center' ? x - total / 2 : x;
  for (let i = 0; i < widths.length; i += 1) {
    ctx.fillText(text[i], cursor, y);
    cursor += widths[i] + gap;
  }
  return total;
}
