// theme.js — the plate room's palette, its lettering and the small drawing
// helpers the header, the prints and the footer share. Nothing here touches
// the harbour: the photographs have their own palettes in content.js.

export const UI = {
  ink: '#171220',
  paper: '#f3e8ce',
  cream: '#efe2c4',
  panel: '#1a1424',
  panelDeep: '#120d19',
  panelLift: '#251b31',
  gold: '#e9b95a',
  goldDim: '#8d6f38',
  amber: '#f0c56f',
  red: '#c9482f',
  green: '#7fb069',
  text: '#e9ddc6',
  dim: '#a08fb2',
  faint: '#6d5f7d',
  mount: '#f4ead2',
  mountEdge: '#c9b68d',
  strip: '#e5d4ad',
  stripInk: '#2a2130',
};

export const FONTS = {
  masthead: '700 34px Georgia, "Times New Roman", serif',
  banner: '700 27px Georgia, "Times New Roman", serif',
  bannerSub: '13px "Courier New", monospace',
  big: '700 30px Georgia, "Times New Roman", serif',
  chip: '700 12px "Courier New", monospace',
  chipSmall: '700 9px "Courier New", monospace',
  ui: '600 13px "Helvetica Neue", Arial, sans-serif',
  uiSmall: '600 11px "Helvetica Neue", Arial, sans-serif',
  mono: '20px "Courier New", monospace',
  monoSmall: '12px "Courier New", monospace',
  label: '700 10px "Courier New", monospace',
  badge: '700 11px "Courier New", monospace',
  casebook: '13px "Courier New", monospace',
};

// A rounded rectangle path, filled and/or stroked by the caller.
export function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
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

// One line of lettering: font, colour, baseline at y.
export function write(ctx, str, x, y, font, color, align = 'left', baseline = 'alphabetic') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(str, x, y);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

// The same line drawn as ink with a paper face, for the print labels.
export function inkWrite(ctx, str, x, y, font, color, outline, align = 'left') {
  ctx.font = font;
  ctx.textAlign = align;
  ctx.lineWidth = 3;
  ctx.strokeStyle = outline;
  ctx.strokeText(str, x, y);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
  ctx.textAlign = 'left';
}

export function comma(n) {
  return Math.round(n).toLocaleString('en-US');
}

// The dawn meter's clock, in m:ss and never negative.
export function clockText(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

// A 0..1 sine for the hint ring, the title band and the low-dawn warning.
export function pulse(clock, speed = 1) {
  return 0.5 + 0.5 * Math.sin(clock * Math.PI * 2 * speed);
}

export const ROMAN = ['I', 'II', 'III'];
