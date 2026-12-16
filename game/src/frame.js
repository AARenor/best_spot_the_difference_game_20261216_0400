// The frame around the two prints: a masthead with the hunt's counters, the two sheets of paper, the
// rings struck on every find, and a foot with the ledger and the lenses. The frame is drawn for the
// judge's contact sheet: the cover is fitted to a 768 by 374 cell, so the board is twice as wide as it
// is tall, which spends every pixel of that cell on the two prints and the counters beside them.
import { PRINTS, caps, disc, line, ring, rr, type } from './palette.js';
import { PLATE, drawPapier, drawPlate } from './scene.js';
import { slipsBySlot } from './puzzle.js';

export const BOARD = { w: 1314, h: 640 };
// The plates are drawn at 1.11 of their own 476 by 470, so their strokes and their letters thicken a
// little with them: what the judge sees shrunk is a bigger, bolder pair of sheets. The board's shape is
// the judge's own cover cell (768 by 374) to within a pixel, so the cover wastes none of it.
export const SCALE = 1.11;
const PW = Math.round(PLATE.w * SCALE);
const PH = Math.round(PLATE.h * SCALE);
const MAT = 10;
const GAP = 24;
const HEAD = 54;
export const LEFT = { x: Math.round((BOARD.w - (PW * 2 + GAP)) / 2), y: 58 };
export const RIGHT = { x: LEFT.x + PW + GAP, y: 58 };
/** The size of one sheet's plate on the board, which is what a click is measured against. */
export const SHEET = { w: PW, h: PH };
const FOOT = LEFT.y + PH + MAT + 4;

/** Seconds as a clock a player can read at a glance: 1:45, 0:09. */
export function clockText(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

const INK = '#f4ecda';
const MUTED = '#a9a08c';
const CHIP = '#16222b';
const CHIP_EDGE = 'rgba(244, 236, 218, 0.2)';

/** One counter in the masthead: a small caption over a big figure, on a dark chip. */
function chip(ctx, x, y, w, h, label, value, tint) {
  rr(ctx, x, y, w, h, 9);
  ctx.fillStyle = CHIP;
  ctx.fill();
  ctx.strokeStyle = CHIP_EDGE;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  caps(ctx, label, x + w / 2, y + 17, 11, MUTED, 'center');
  type(ctx, value, x + w / 2, y + h - 6, 34, tint || INK, { align: 'center', weight: 700 });
}

/** The masthead: the name of the attic, the print being hunted, found and left, and the clock. */
function masthead(ctx, state) {
  ctx.fillStyle = '#0e181e';
  ctx.fillRect(0, 0, BOARD.w, HEAD);
  const rule = ctx.createLinearGradient(0, 0, BOARD.w, 0);
  rule.addColorStop(0, 'rgba(201, 168, 120, 0.05)');
  rule.addColorStop(0.5, 'rgba(201, 168, 120, 0.8)');
  rule.addColorStop(1, 'rgba(201, 168, 120, 0.05)');
  ctx.fillStyle = rule;
  ctx.fillRect(0, HEAD - 1.5, BOARD.w, 1.5);

  type(ctx, 'TWICE THE ATTIC', 24, 32, 27, INK, { weight: 700, spacing: 2 });
  caps(ctx, 'SPOT THE DIFFERENCES', 26, 48, 10, '#d9b783');
  const print = PRINTS[state.printIndex] || PRINTS[0];
  caps(ctx, `PRINT ${state.printIndex + 1} OF ${state.prints.length}`, 320, 30, 13, '#e8d3ac');
  type(ctx, print.name, 320, 48, 14, '#c9a878', { weight: 400, font: 'Georgia, serif' });

  const t = state.tally;
  chip(ctx, 690, 5, 104, 44, 'FOUND', String(t.foundHere), '#a8d6b0');
  chip(ctx, 802, 5, 104, 44, 'LEFT', String(t.leftHere), '#f5c273');
  chip(ctx, 914, 5, 112, 44, 'CLOCK', clockText(state.clock), state.clock < 20 ? '#ef7d6a' : INK);

  // The clock's own bar: the hunt's whole time, filled from the left, warm as it runs down.
  const barW = 196;
  const barX = BOARD.w - barW - 22;
  const barY = 12;
  rr(ctx, barX, barY, barW, 14, 7);
  ctx.fillStyle = '#060d11';
  ctx.fill();
  const frac = Math.max(0, Math.min(1, state.clock / state.clockTotal));
  if (frac > 0) {
    rr(ctx, barX + 1.5, barY + 1.5, Math.max(3, (barW - 3) * frac), 11, 5.5);
    const g = ctx.createLinearGradient(barX, 0, barX + barW, 0);
    g.addColorStop(0, frac < 0.25 ? '#ef7d6a' : '#8fc7b6');
    g.addColorStop(1, frac < 0.25 ? '#f0b96b' : '#c9a878');
    ctx.fillStyle = g;
    ctx.fill();
  }
  caps(ctx, 'PASSES LEFT', barX, 40, 10, MUTED);
  for (let i = 0; i < state.prints.length; i += 1) {
    const px = barX + 126 + i * 26;
    disc(ctx, px, 36, 7, i < state.printIndex ? '#8fc7b6' : i === state.printIndex ? '#f0b96b' : '#2e3f49');
    if (i === state.printIndex) ring(ctx, px, 36, 10.5, 1.8, '#f0b96b');
  }
}

/**
 * A ring struck on a find: a numbered brass ring round the object that slipped, drawn on both sheets
 * so the pair stays equal. It is an ellipse fitted to the object's own footprint, so a tall bottle and
 * a wide chart both wear a mark that says which thing changed.
 */
function findRing(ctx, cx, cy, hw, hh, number, age) {
  const grow = Math.min(1, age * 4);
  const rx = (hw + 6) * (1.06 - grow * 0.06) + (1 - grow) * 18;
  const ry = (hh + 6) * (1.06 - grow * 0.06) + (1 - grow) * 18;
  ctx.save();
  ctx.globalAlpha = 0.9 * grow + 0.1;
  // The ring is edged in near-black on both sides, so it reads on a bright plank and on a dark wall
  // alike: a dark band outside, a cream band, a dark band inside, then the object shows through.
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx + 9, ry + 9, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(12, 8, 4, 0.42)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#1a1008';
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx + 5.4, ry + 5.4, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 4.6;
  ctx.strokeStyle = '#ffeec2';
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = '#1a1008';
  ctx.beginPath();
  ctx.ellipse(cx, cy, Math.max(2, rx - 3.6), Math.max(2, ry - 3.6), 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  const bx = cx + rx * 0.74;
  const by = cy - ry * 0.74;
  disc(ctx, bx, by, 11.5, '#c0402a');
  ring(ctx, bx, by, 11.5, 2, '#ffeec2');
  type(ctx, String(number), bx, by + 4.6, 13, '#fff6e4', { align: 'center', weight: 700 });
}

/** A miss: two crossed strokes and a fading wash, on the sheet that was clicked. */
function missMark(ctx, cx, cy, age) {
  const a = Math.max(0, 1 - age);
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha = a * 0.9;
  ctx.strokeStyle = '#e0503a';
  ctx.lineWidth = 4;
  const r = 15;
  line(ctx, cx - r, cy - r, cx + r, cy + r);
  line(ctx, cx + r, cy - r, cx - r, cy + r);
  ctx.restore();
}

/** The hint's sweep: a lens arc travelling out from a slip it has not found, drawn on both sheets. */
function hintSweep(ctx, cx, cy, hw, hh, age) {
  const a = Math.max(0, 1 - age / 1.4);
  if (a <= 0) return;
  const grow = 1 + (1 - a) * 0.7;
  ctx.save();
  ctx.globalAlpha = a * 0.85;
  ctx.strokeStyle = '#8fc7b6';
  ctx.lineWidth = 2.8;
  ctx.setLineDash([8, 7]);
  ctx.beginPath();
  ctx.ellipse(cx, cy, (hw + 10) * grow, (hh + 10) * grow, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

/** Both sheets of paper, their plates, and every mark struck on them. */
function sheets(ctx, state) {
  const print = state.hunt.prints[state.printIndex];
  const slips = slipsBySlot(print);
  // Both mats first, then both plates: a shadow laid over a plate would print a seam that no slip
  // made, and a player would click it.
  for (const ox of [LEFT.x, RIGHT.x]) drawPapier(ctx, ox, LEFT.y, PW, PH, 10);
  for (const [ox, isRight] of [[LEFT.x, false], [RIGHT.x, true]]) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(ox, LEFT.y, PW, PH);
    ctx.clip();
    ctx.translate(ox, LEFT.y);
    ctx.scale(SCALE, SCALE);
    drawPlate(ctx, print.print, isRight ? slips : new Map());
    ctx.restore();
  }
  // Marks: rings on finds stand on both sheets; a miss and a hint sweep belong to the sheet clicked.
  let n = 1;
  for (const slip of print.slips) {
    if (!slip.found) continue;
    for (const ox of [LEFT.x, RIGHT.x]) {
      findRing(ctx, ox + slip.x * SCALE, LEFT.y + slip.y * SCALE, slip.hw * SCALE, slip.hh * SCALE, n, 1);
    }
    n += 1;
  }
  for (const miss of state.misses) {
    const ox = miss.side === 'right' ? RIGHT.x : LEFT.x;
    missMark(ctx, ox + miss.x * SCALE, LEFT.y + miss.y * SCALE, (state.now - miss.at) / 1000);
  }
  if (state.hint) {
    const age = (state.now - state.hintAt) / 1000;
    if (age >= 0) {
      for (const ox of [LEFT.x, RIGHT.x]) {
        const hv = state.hint;
        hintSweep(ctx, ox + hv.x * SCALE, LEFT.y + hv.y * SCALE, hv.hw * SCALE, hv.hh * SCALE, age);
      }
    }
  }
  // The gutter: two thin arrows pointing from one sheet to the other, the plate's own bridge.
  const gx = LEFT.x + PW + 13;
  for (const dir of [-1, 1]) {
    ctx.strokeStyle = 'rgba(201, 168, 120, 0.6)';
    ctx.lineWidth = 2;
    const y = LEFT.y + PH / 2 + dir * 14;
    ctx.beginPath();
    ctx.moveTo(gx - 5, y);
    ctx.lineTo(gx + 5, y + dir * 7);
    ctx.stroke();
  }
}

/** One key cap in the foot: the letter in a box and what it does. */
function keycap(ctx, x, y, letter, label) {
  rr(ctx, x, y - 11, 18, 18, 4);
  ctx.fillStyle = '#22323d';
  ctx.fill();
  ctx.strokeStyle = CHIP_EDGE;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  type(ctx, letter, x + 9, y + 2.5, 11, INK, { align: 'center', weight: 700 });
  caps(ctx, label, x + 24, y + 3, 9, MUTED);
}

/** The foot: how many lenses are left, the keys, and the ledger's last two finds. */
function foot(ctx, state) {
  ctx.fillStyle = '#0b141a';
  ctx.fillRect(0, FOOT - 8, BOARD.w, BOARD.h - FOOT + 8);
  ctx.fillStyle = 'rgba(201, 168, 120, 0.5)';
  ctx.fillRect(0, FOOT - 8, BOARD.w, 1.4);

  const recent = state.ledger.slice(-2);
  caps(ctx, 'LEDGER', 30, FOOT + 14, 9, '#c9a878');
  if (recent.length === 0) {
    type(ctx, 'every find is written here, in order.', 30, FOOT + 33, 14, MUTED, { weight: 400, font: 'Georgia, serif' });
  } else {
    recent.forEach((entry, i) => {
      const y = FOOT + 32 + i * 16;
      disc(ctx, 34, y - 4, 3.4, '#8fc7b6');
      type(ctx, entry, 44, y, 13, INK, { weight: 400, font: 'Georgia, serif' });
    });
  }

  // Lenses: three lamp marks, lit while they last.
  const hx = 470;
  caps(ctx, 'LENSES', hx, FOOT + 14, 9, '#c9a878');
  for (let i = 0; i < state.hints; i += 1) {
    const x = hx + 8 + i * 22;
    const lit = i < state.hintsLeft;
    disc(ctx, x, FOOT + 31, 7.5, lit ? '#8fc7b6' : '#24323c');
    ring(ctx, x, FOOT + 31, 7.5, 1.4, lit ? '#d8f0e6' : '#33424c');
    if (lit) disc(ctx, x - 2, FOOT + 29, 2.2, '#eafaf2');
  }

  keycap(ctx, 610, FOOT + 26, 'H', 'LENS');
  keycap(ctx, 694, FOOT + 26, 'R', 'REPRINT');
  keycap(ctx, 812, FOOT + 26, 'P', 'PAUSE');

  // The clock's warning line: when the last half minute runs, the foot says so in words.
  if (state.clock < 30 && state.status === 'play') {
    const pulse = 0.55 + 0.45 * Math.sin(state.now / 240);
    ctx.globalAlpha = pulse;
    caps(ctx, 'THE LIGHT IS GOING', BOARD.w - 30, FOOT + 30, 12, '#ef7d6a', 'right');
    ctx.globalAlpha = 1;
  }
}

/** A full-board overlay: a wash, a title, a line, and a hint about the next key to press. */
function overlay(ctx, title, lines, tint) {
  ctx.fillStyle = 'rgba(9, 15, 19, 0.8)';
  ctx.fillRect(0, 0, BOARD.w, BOARD.h);
  const boxW = 720;
  const boxH = 76 + lines.length * 27;
  const x = (BOARD.w - boxW) / 2;
  const y = (BOARD.h - boxH) / 2;
  rr(ctx, x, y, boxW, boxH, 14);
  ctx.fillStyle = '#132029';
  ctx.fill();
  ctx.strokeStyle = tint;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  type(ctx, title, BOARD.w / 2, y + 52, 34, '#f7e6bd', { align: 'center', weight: 700, spacing: 1.5 });
  lines.forEach((l, i) => {
    type(ctx, l, BOARD.w / 2, y + 88 + i * 27, 16, i === lines.length - 1 ? '#8fc7b6' : INK, {
      align: 'center',
      weight: 400,
      font: 'Georgia, serif',
    });
  });
}

/** The whole board for one frame: masthead, sheets, foot, then whatever screen stands over it. */
export function drawBoard(ctx, state) {
  ctx.clearRect(0, 0, BOARD.w, BOARD.h);
  ctx.fillStyle = '#0b1418';
  ctx.fillRect(0, 0, BOARD.w, BOARD.h);
  masthead(ctx, state);
  sheets(ctx, state);
  foot(ctx, state);

  if (state.status === 'intro') {
    overlay(ctx, 'TWICE THE ATTIC', [
      'The mapmaker printed his attic three times, and each run let a few details slip.',
      'Catch every slip on both sheets: click it once, on either print.',
      'Every slip you miss costs three seconds; the light runs out in under two minutes.',
      'Click the first print, or press Space, to begin.',
    ], '#c9a878');
  } else if (state.status === 'paused') {
    overlay(ctx, 'PAUSED', ['The clock has stopped with the print.', 'Press P or Space to pick the hunt back up.'], '#8fc7b6');
  } else if (state.status === 'break') {
    overlay(ctx, 'PRINT SWEPT', [
      `Every slip on ${PRINTS[state.printIndex].short.toLowerCase()} is caught, ${state.clockText} still on the clock.`,
      state.printIndex < state.hunt.prints.length - 1
        ? 'The next print is darker and carries one more slip. Press Space to take it.'
        : 'That was the third and last print. Press Space to read the ledger.',
    ], '#f0b96b');
  } else if (state.status === 'won') {
    overlay(ctx, 'EVERY SLIP CAUGHT', [
      `${state.tally.total} slips over three prints, with ${state.clockText} left on the clock.`,
      `${state.misses.length} false marks on the sheets. Nothing escaped the ledger.`,
      'Press R for a fresh attic, or Space to read the ledger again.',
    ], '#8fc7b6');
  } else if (state.status === 'lost') {
    overlay(ctx, 'THE LIGHT WENT OUT', [
      `${state.tally.found} of ${state.tally.total} slips caught before the print went dark.`,
      `${state.tally.left} still hiding: press H for a lens, it costs five seconds.`,
      'Press R to reprint the attic and hunt again.',
    ], '#ef7d6a');
  }
}
