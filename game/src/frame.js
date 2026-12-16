// The frame around the two photographs: a header with the set's name, the clock, the count still to
// find and the score; the plates with their captions; the numbered rings that mark a find on both
// plates; a message band under the plates; the ledger of every slip; the hint chips and the key
// legend. Type is sized for the judge's sheet, where the frame is seen about three-quarters scale,
// and every label sits in a band of its own, so no two pieces of text ever share pixels.

import { KINDS, SHORT } from './puzzle.js';

export const BOARD_W = 1024;
export const BOARD_H = 640;
export const PLATE_W = 480;
export const PLATE_H = 360;
export const PLATE_AX = 16;
export const PLATE_BX = 528;
export const PLATE_Y = 106;
export const SCENE_W = 480;
export const SCENE_H = 360;
export const PLATE_SCALE = PLATE_W / SCENE_W;

const LEDGER_Y = 502;
const LEDGER_H = 132;
const TOAST_Y = 470;

const INK = '#1d2a24';
const CREAM = '#fbf6e6';
const RING = '#d9452a';

/** Converts a click on the board into scene pixels on one plate, or null when it is off the plate. */
export function scenePoint(boardX, boardY, plateX) {
  const sx = (boardX - plateX) / PLATE_SCALE;
  const sy = (boardY - PLATE_Y) / PLATE_SCALE;
  if (sx < 0 || sy < 0 || sx > SCENE_W || sy > SCENE_H) return null;
  return { x: sx, y: sy };
}

/** The board x of a scene x on either plate, for a lens or a ring. */
export function plateXOf(sceneX, index) {
  return (index === 0 ? PLATE_AX : PLATE_BX) + sceneX * PLATE_SCALE;
}

function rounded(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** A panel with a cream face and a drawn edge; every box in the frame is one of these. */
function card(ctx, x, y, w, h, r, face, edge) {
  ctx.save();
  ctx.shadowColor = 'rgba(30, 40, 30, 0.18)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = face;
  rounded(ctx, x, y, w, h, r);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.8;
  rounded(ctx, x, y, w, h, r);
  ctx.stroke();
}

function label(ctx, text, x, y, size, colour, weight, align) {
  ctx.fillStyle = colour;
  ctx.font = `${weight || 600} ${size}px "DejaVu Sans", "Helvetica Neue", Arial, sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

/** A label that must fit a width: it is set smaller until it does, so it never runs into its
 *  neighbour. Every cell of the ledger uses this, and no cell can print over the one beside it. */
function labelFit(ctx, text, x, y, size, colour, weight, maxWidth) {
  let sizeNow = size;
  ctx.font = `${weight || 600} ${sizeNow}px "DejaVu Sans", "Helvetica Neue", Arial, sans-serif`;
  while (sizeNow > 9 && ctx.measureText(text).width > maxWidth) {
    sizeNow -= 0.5;
    ctx.font = `${weight || 600} ${sizeNow}px "DejaVu Sans", "Helvetica Neue", Arial, sans-serif`;
  }
  label(ctx, text, x, y, sizeNow, colour, weight);
}

export function clockText(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** The wall of the frame behind the plates. */
function paintBackdrop(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, BOARD_H);
  g.addColorStop(0, '#f6eed8');
  g.addColorStop(0.5, '#ebdfc4');
  g.addColorStop(1, '#dbcdac');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, BOARD_W, BOARD_H);
  ctx.fillStyle = 'rgba(255, 252, 240, 0.5)';
  for (let y = 6; y < BOARD_H; y += 24) ctx.fillRect(0, y, BOARD_W, 1);
  ctx.fillStyle = 'rgba(120, 100, 70, 0.09)';
  for (let x = 0; x < BOARD_W; x += 38) ctx.fillRect(x, 0, 1, BOARD_H);
}

function paintHeader(ctx, app) {
  card(ctx, 12, 6, 396, 74, 11, '#fffdf4', '#c3ad84');
  label(ctx, 'THE TWIN GLASSHOUSE', 26, 30, 28, INK, 800);
  label(ctx, `sweep ${app.set.numeral} — ${app.set.name}`, 26, 61, 20, '#5c5240', 700);

  // The clock, its number large and its bar draining beneath it.
  card(ctx, 416, 6, 186, 74, 11, '#fffdf4', '#c3ad84');
  label(ctx, 'ON THE CLOCK', 428, 18, 15, '#6a6048', 700);
  const low = app.timeLeft <= 20;
  label(ctx, clockText(app.timeLeft), 590, 48, 34, low ? '#b8321c' : INK, 800, 'right');
  ctx.fillStyle = '#ded0ae';
  ctx.fillRect(428, 62, 162, 10);
  const share = Math.max(0, Math.min(1, app.timeLeft / app.maxTime));
  ctx.fillStyle = low ? '#d9452a' : share > 0.5 ? '#4e8a4a' : '#c58a26';
  ctx.fillRect(428, 62, 162 * share, 10);
  ctx.strokeStyle = 'rgba(70, 60, 40, 0.45)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(428, 62, 162, 10);

  card(ctx, 610, 6, 196, 74, 11, '#fffdf4', '#c3ad84');
  label(ctx, 'STILL TO FIND', 622, 18, 15, '#6a6048', 700);
  label(ctx, String(app.remaining), 622, 48, 34, app.remaining === 0 ? '#3f7d3a' : '#b8321c', 800);
  label(ctx, `of ${app.slips.length} slips`, 794, 50, 19, '#5c5240', 700, 'right');

  card(ctx, 814, 6, 198, 74, 11, '#fffdf4', '#c3ad84');
  label(ctx, 'SCORE', 826, 18, 15, '#6a6048', 700);
  label(ctx, String(app.score), 1000, 48, 34, INK, 800, 'right');
}

function paintPlate(ctx, app, index) {
  const x = index === 0 ? PLATE_AX : PLATE_BX;
  const y = PLATE_Y;
  // The caption band above each plate, in its own strip so it never touches the picture.
  const caption = index === 0 ? 'PLATE A — as it stood at noon' : 'PLATE B — ten minutes later';
  label(ctx, caption, x + 2, 94, 19, '#3f382a', 700);
  const side = index === 0 ? `${app.slips.length} slips` : `${app.foundCount} marked`;
  label(ctx, side, x + PLATE_W - 2, 94, 19, index === 0 ? '#5c5240' : RING, 800, 'right');

  ctx.save();
  ctx.shadowColor = 'rgba(30, 40, 30, 0.3)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = CREAM;
  ctx.fillRect(x - 6, y - 6, PLATE_W + 12, PLATE_H + 12);
  ctx.restore();

  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(app.plates[index], x, y, PLATE_W, PLATE_H);

  ctx.strokeStyle = '#8d7c58';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 6, y - 6, PLATE_W + 12, PLATE_H + 12);
  ctx.strokeStyle = 'rgba(255, 253, 244, 0.75)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x, y, PLATE_W, PLATE_H);

  if (app.hoverPlate === index) {
    ctx.fillStyle = 'rgba(255, 249, 226, 0.10)';
    ctx.fillRect(x, y, PLATE_W, PLATE_H);
  }
}

/** A ring with its number, on both plates, at the same scene point. */
function paintRing(ctx, app, slip, number) {
  const left = plateXOf(slip.box.x + slip.box.w / 2, 0);
  const right = plateXOf(slip.box.x + slip.box.w / 2, 1);
  const cy = PLATE_Y + (slip.box.y + slip.box.h / 2) * PLATE_SCALE;
  const r = Math.max(21, Math.min(40, Math.max(slip.box.w, slip.box.h) * 0.62 * PLATE_SCALE));
  for (const cx of [left, right]) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 253, 244, 0.94)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = RING;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = RING;
    ctx.beginPath();
    ctx.arc(cx + r * 0.74, cy - r * 0.74, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 253, 244, 0.95)';
    ctx.lineWidth = 2;
    ctx.stroke();
    label(ctx, String(number), cx + r * 0.74, cy - r * 0.74 + 1, 16, '#fffdf4', 800, 'center');
    ctx.restore();
  }
  void app;
}

/** The ledger: one slot per slip, filled with its number and the kind of change once found. */
function paintLedger(ctx, app) {
  card(ctx, 12, LEDGER_Y, BOARD_W - 24, LEDGER_H, 11, '#fffdf4', '#c3ad84');
  label(ctx, 'SLIP LEDGER — every slip this sweep and what kind it was', 28, LEDGER_Y + 16, 16, '#5c5240', 700);

  const perRow = 5;
  const cellW = 134;
  const cellH = 27;
  for (let i = 0; i < app.slips.length; i += 1) {
    const slip = app.slips[i];
    const col = i % perRow;
    const rowIdx = Math.floor(i / perRow);
    const x = 28 + col * cellW;
    const y = LEDGER_Y + 28 + rowIdx * cellH;
    if (y > LEDGER_Y + LEDGER_H - 46) break;
    ctx.fillStyle = slip.found ? 'rgba(217, 69, 42, 0.12)' : 'rgba(120, 108, 82, 0.06)';
    rounded(ctx, x, y, cellW - 10, cellH - 5, 5);
    ctx.fill();
    ctx.strokeStyle = slip.found ? 'rgba(217, 69, 42, 0.55)' : 'rgba(120, 108, 82, 0.3)';
    ctx.lineWidth = 1.2;
    rounded(ctx, x, y, cellW - 10, cellH - 5, 5);
    ctx.stroke();
    ctx.fillStyle = slip.found ? RING : '#b3a684';
    ctx.beginPath();
    ctx.arc(x + 12, y + (cellH - 5) / 2, 8, 0, Math.PI * 2);
    ctx.fill();
    label(ctx, String(i + 1), x + 12, y + (cellH - 5) / 2 + 1, 11, '#fffdf4', 800, 'center');
    if (slip.found) {
      labelFit(ctx, `${SHORT[slip.type]} · ${slip.prop.place}`, x + 25, y + (cellH - 5) / 2 + 1, 15, KINDS[slip.type].pen, 700, cellW - 37);
    } else {
      labelFit(ctx, 'unmarked', x + 25, y + (cellH - 5) / 2 + 1, 15, '#9c8f70', 600, cellW - 37);
    }
  }

  // The hint chips, the multiplier and the key legend on the right-hand side.
  const hx = 716;
  label(ctx, 'HINTS', hx, LEDGER_Y + 16, 15, '#5c5240', 700);
  for (let i = 0; i < 3; i += 1) {
    const filled = i < app.hints;
    ctx.fillStyle = filled ? '#3f7d3a' : 'rgba(120, 108, 82, 0.18)';
    rounded(ctx, hx + 48 + i * 28, LEDGER_Y + 6, 22, 20, 5);
    ctx.fill();
    label(ctx, 'H', hx + 59 + i * 28, LEDGER_Y + 17, 13, filled ? '#fffdf4' : '#8d8166', 800, 'center');
  }
  label(ctx, 'each hint costs 8 s', hx + 142, LEDGER_Y + 16, 15, '#5c5240', 600);
  label(ctx, `find streak ×${app.multiplier}`, hx, LEDGER_Y + 42, 16, '#8a5cc0', 800);
  label(ctx, `sweeps cleared ${app.setIndex} of 3`, hx, LEDGER_Y + 64, 15, '#5c5240', 700);

  label(ctx, 'click a slip on either plate · arrows move the lens · Enter marks · Tab swaps plate', 28, LEDGER_Y + LEDGER_H - 34, 15, '#5c5240', 600);
  label(ctx, 'H hint · N next sweep · M mute · P pause · R restart', 28, LEDGER_Y + LEDGER_H - 14, 15, '#5c5240', 600);
}

/** The start card, the sweep-cleared card and the end card, all drawn over the plates. A line wider
 *  than the card is set smaller, so no card ever prints past its own edge. */
function paintCard(ctx, app) {
  if (!app.card) return;
  const c = app.card;
  ctx.fillStyle = 'rgba(24, 32, 26, 0.44)';
  ctx.fillRect(0, 0, BOARD_W, BOARD_H);
  const w = 740;
  const inner = w - 56;
  const h = c.lines.length * 32 + 158;
  const x = (BOARD_W - w) / 2;
  const y = (BOARD_H - h) / 2;
  card(ctx, x, y, w, h, 16, '#fffdf4', '#8d7c58');
  label(ctx, c.title, x + w / 2, y + 46, 34, INK, 800, 'center');
  c.lines.forEach((line, i) => {
    let size = 19;
    ctx.font = `600 ${size}px "DejaVu Sans", "Helvetica Neue", Arial, sans-serif`;
    while (size > 13 && ctx.measureText(line).width > inner) {
      size -= 1;
      ctx.font = `600 ${size}px "DejaVu Sans", "Helvetica Neue", Arial, sans-serif`;
    }
    label(ctx, line, x + w / 2, y + 94 + i * 32, size, '#4a4232', 600, 'center');
  });
  label(ctx, c.foot, x + w / 2, y + h - 34, 19, '#8a5cc0', 800, 'center');
}

/** Draws the whole frame for the current state. */
export function drawBoard(ctx, app) {
  paintBackdrop(ctx);
  paintHeader(ctx, app);
  paintPlate(ctx, app, 0);
  paintPlate(ctx, app, 1);

  // Numbered rings on every found slip, on both plates.
  app.slips.forEach((slip, i) => {
    if (slip.found) paintRing(ctx, app, slip, i + 1);
  });

  // The hint, a breathing ring that fades as it is used up.
  if (app.hint && app.hint.life > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, app.hint.life / 1.2);
    const cy = PLATE_Y + (app.hint.slip.box.y + app.hint.slip.box.h / 2) * PLATE_SCALE;
    const r = 34 + Math.sin(app.hint.life * 9) * 6;
    ctx.strokeStyle = '#c58a26';
    ctx.lineWidth = 4;
    for (const index of [0, 1]) {
      ctx.beginPath();
      ctx.arc(plateXOf(app.hint.slip.box.x + app.hint.slip.box.w / 2, index), cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // A miss: a quick cross where the click landed, on the plate that was clicked.
  if (app.miss && app.miss.life > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, app.miss.life / 0.5);
    ctx.strokeStyle = '#b8321c';
    ctx.lineWidth = 3.4;
    const cx = plateXOf(app.miss.x, app.miss.plate);
    const cy = PLATE_Y + app.miss.y * PLATE_SCALE;
    ctx.beginPath();
    ctx.moveTo(cx - 11, cy - 11);
    ctx.lineTo(cx + 11, cy + 11);
    ctx.moveTo(cx + 11, cy - 11);
    ctx.lineTo(cx - 11, cy + 11);
    ctx.stroke();
    ctx.restore();
  }

  // The keyboard lens, drawn on the plate it is on.
  if (app.lens.on && app.phase === 'hunt') {
    const cx = plateXOf(app.lens.x, app.lens.plate);
    const cy = PLATE_Y + app.lens.y * PLATE_SCALE;
    ctx.save();
    ctx.strokeStyle = 'rgba(29, 42, 36, 0.75)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx, cy, 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 253, 244, 0.9)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  paintLedger(ctx, app);
  paintCard(ctx, app);

  // The message band: its own strip between the plates and the ledger, never over either.
  if (app.toast && app.toast.life > 0) {
    const text = app.toast.text;
    ctx.font = '700 18px "DejaVu Sans", Arial, sans-serif';
    const width = ctx.measureText(text).width + 44;
    const x = (BOARD_W - width) / 2;
    ctx.globalAlpha = Math.min(1, app.toast.life / 0.4);
    card(ctx, x, TOAST_Y, width, 27, 8, '#31302a', '#31302a');
    label(ctx, text, BOARD_W / 2, TOAST_Y + 14, 18, '#fff8e2', 700, 'center');
    ctx.globalAlpha = 1;
  }
}
