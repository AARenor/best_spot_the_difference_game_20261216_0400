// The noon palette of the Twin Glasshouse: pale glass, sand brick, warm timber.
export const NOON = {
  sky: '#eaf4f0',
  glass: '#dcece6',
  mullion: '#b6c8bd',
  wall: '#ecd8b4',
  wallDark: '#d9bd94',
  tile: '#e6cba6',
  tileAlt: '#f3dfc1',
  tileLine: '#cdb18b',
  benchWood: '#c59a67',
  benchTop: '#dcb887',
  benchShade: '#a97f51',
  leafA: '#9fbf79',
  leafB: '#84a966',
  leafC: '#b6cd90',
  soil: '#a98a67',
  terracotta: '#d28b63',
  terracottaDark: '#b16f4c',
  brass: '#d9b45f',
  brassDark: '#b18e42',
  cream: '#f7edd8',
  ink: '#3b3832',
  red: '#cf6b57',
  teal: '#7fb3a7',
  water: '#b6d9d3',
  straw: '#e2cb8c',
  cloth: '#eae1ce',
};

function rgbOf(hex) {
  const value = hex.replace('#', '');
  return [
    parseInt(value.slice(0, 2), 16),
    parseInt(value.slice(2, 4), 16),
    parseInt(value.slice(4, 6), 16),
  ];
}

export function tint(hue, sat, light) {
  const h = ((hue % 360) + 360) % 360;
  return `hsl(${h.toFixed(1)}, ${sat.toFixed(1)}%, ${light.toFixed(1)}%)`;
}

export function shade(hex, share) {
  const [r, g, b] = rgbOf(hex);
  const keep = 1 - Math.max(0, Math.min(1, share));
  return `rgb(${Math.round(r * keep)}, ${Math.round(g * keep)}, ${Math.round(b * keep)})`;
}

export function mix(a, b, share) {
  const t = Math.max(0, Math.min(1, share));
  const aa = rgbOf(a);
  const bb = rgbOf(b);
  const c = aa.map((value, i) => Math.round(value + (bb[i] - value) * t));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}
