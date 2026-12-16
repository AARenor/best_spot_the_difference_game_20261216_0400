// The colours of one noon in the glasshouse: warm glass light from the left, pale tile underfoot,
// terracotta and brass for the things on the bench. Every prop asks this file for its paint, so a
// change that shifts a hue is a change of one number.

export const NOON = {
  sky: '#d8ecf0',
  glass: 'rgba(226, 243, 246, 0.72)',
  mullion: '#8c9c94',
  wall: '#cbbfa4',
  wallDark: '#b3a68b',
  tile: '#ded2ba',
  tileAlt: '#d0c3a9',
  tileLine: 'rgba(120, 110, 88, 0.35)',
  benchWood: '#b98a4c',
  benchTop: '#cfa268',
  benchShade: '#8d6432',
  leafA: '#4d7d3f',
  leafB: '#6da451',
  leafC: '#38602f',
  soil: '#6a4b33',
  terracotta: '#c46a41',
  terracottaDark: '#9c4f2c',
  brass: '#d3aa4e',
  brassDark: '#9d7a2c',
  cream: '#f6efdd',
  ink: '#22331f',
  red: '#c0492f',
  teal: '#2f6f6a',
  water: '#8fc6cf',
  straw: '#d9c08a',
  cloth: '#e7dcc4',
};

/** One paint of the house, hue in degrees. */
export function tint(hue, sat, light) {
  return `hsl(${((hue % 360) + 360) % 360} ${sat}% ${light}%)`;
}

/** Darkens a hex colour by a share, for the shadow side of a shape. */
export function shade(hex, share) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * (1 - share));
  const g = Math.round(((n >> 8) & 255) * (1 - share));
  const b = Math.round((n & 255) * (1 - share));
  return `rgb(${r}, ${g}, ${b})`;
}

/** Mixes two hex colours, share 0 giving a and 1 giving b. */
export function mix(a, b, share) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (shift) => {
    const va = (pa >> shift) & 255;
    const vb = (pb >> shift) & 255;
    return Math.round(va + (vb - va) * share);
  };
  return `rgb(${ch(16)}, ${ch(8)}, ${ch(0)})`;
}
