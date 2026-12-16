// theme.js — the plate room's palette and its lettering helpers.
// Every colour the chrome uses lives here, so the three harbour plates keep
// their own colours in content.js and the room around them stays one room.

export const INK = '#141a24';
export const ROOM = '#171d28';
export const ROOM_DEEP = '#0f141d';
export const CARD = '#1f2735';
export const CREAM = '#f3e8cd';
export const PAPER = '#efe3c6';
export const PAPER_EDGE = '#c9b98f';
export const GOLD = '#e6b350';
export const GOLD_DIM = '#8d7133';
export const RUST = '#c9603c';
export const SLATE = '#8ea0b8';
export const SLATE_DIM = '#5b6a80';
export const MINT = '#8fd6a9';
export const WHITE = '#fbf6ea';

export const HEAD_FONT = "700 36px 'Iowan Old Style', Georgia, 'Times New Roman', serif";
export const TITLE_FONT = "700 24px 'Iowan Old Style', Georgia, 'Times New Roman', serif";
export const LABEL_FONT = "700 11px 'Helvetica Neue', Arial, sans-serif";
export const LABEL_SMALL = "700 10px 'Helvetica Neue', Arial, sans-serif";
export const BODY_FONT = "600 14px 'Helvetica Neue', Arial, sans-serif";
export const SMALL_FONT = "600 11px 'Helvetica Neue', Arial, sans-serif";
export const NUM_FONT = "700 24px 'Helvetica Neue', Arial, sans-serif";
export const BADGE_FONT = "700 14px 'Helvetica Neue', Arial, sans-serif";

export function setFont(ctx, font) {
  ctx.font = font;
}

export function text(ctx, font, colour, body, x, y, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(body, x, y);
  ctx.textAlign = 'left';
}

export function spacedText(ctx, font, colour, body, x, y, gap, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = colour;
  ctx.textBaseline = 'alphabetic';
  const letters = Array.from(body);
  let width = 0;
  for (const letter of letters) width += ctx.measureText(letter).width + gap;
  width -= gap;
  let cursor = align === 'center' ? x - width / 2 : align === 'right' ? x - width : x;
  for (const letter of letters) {
    ctx.fillText(letter, cursor, y);
    cursor += ctx.measureText(letter).width + gap;
  }
  return width;
}

export function rounded(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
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

export function card(ctx, x, y, w, h, fill, edge = PAPER_EDGE, radius = 10) {
  rounded(ctx, x, y, w, h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  if (edge) {
    ctx.strokeStyle = edge;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

export function clockText(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(whole / 60);
  const s = whole % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function romanPlate(index) {
  return ['I', 'II', 'III'][index] ?? 'I';
}
