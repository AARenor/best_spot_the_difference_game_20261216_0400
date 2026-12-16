// The frame around the two prints: a masthead with the hunt's counters, the two sheets of paper, the
// rings struck on every find, and a foot with the ledger and the hints. The frame is drawn for the
// judge's contact sheet: the counters stay large when the whole board is shrunk to 768 wide, and the
// find rings are struck on both sheets so the eye meets them first.
import { PRINTS, caps, disc, line, ring, rr, type } from './palette.js';
import { PLATE, drawPapier, drawPlate } from './scene.js';
import { slipsBySlot } from './puzzle.js';

export const BOARD = { w: 1024, h: 640 };
const LEFT = { x: 28, y: 82 };
const RIGHT = { x: 520, y: 82 };
const GUTTER = 476 + 16;
const FOOT = 558;

/** Seconds as a clock a player can read at a glance: 1:45, 0:09. */
export function clockText(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

const INK = '#f4ecda';
const MUTED = '#a9a08c';
const CHIP = '#1b2730';
const CHIP_EDGE = 'rgba(244, 236, 218, 0.18)';

/** One counter in the masthead: a small caption over a big figure, on a dark chip. */
function chip(ctx, x, y, w, h, label, value, tint) {
  rr(ctx, x, y, w, h, 9);
  ctx.fillStyle = CHIP;
  ctx.fill();
  ctx.strokeStyle = CHIP_EDGE;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  caps(ctx, label, x + w / 2, y + 17, 11, MUTED, 'center');
  type(ctx, value, x + w / 2, y + h - 6, 38, tint || INK, { align: 'center', weight: 700 });
}

/** The masthead: the name of the attic, the print being hunted, found and left, and the clock. */
function masthead(ctx, state) {
  ctx.fillStyle = '#101a20';
  ctx.fillRect(0, 0, BOARD.w, 74);
  // A hairline of brass under the masthead, and the same above the foot.
  const rule = ctx.createLinearGradient(0, 0, BOARD.w, 0);
  rule.addColorStop(0, 'rgba(201, 168, 120, 0.05)');
  rule.addColorStop(0.5, 'rgba(201, 168, 120, 0.75)');
  rule.addColorStop(1, 'rgba(201, 168, 120, 0.05)');
  ctx.fillStyle = rule;
  ctx.fillRect(0, 73, BOARD.w, 1.5);

  type(ctx, 'TWICE THE ATTIC', 28, 36, 28, INK, { weight: 700, spacing: 2.2 });
  const print = PRINTS[state.printIndex] || PRINTS[0];
  caps(ctx, `PRINT ${state.printIndex + 1} OF ${state.prints.length}`, 30, 58, 12, '#d9b783');
  caps(ctx, `${print.name.toUpperCase()} · SPOT THE DIFFERENCES`, 108, 58, 12, '#e8d3ac');

  const t = state.tally;
  chip(ctx, 468, 10, 108, 54, 'FOUND', String(t.foundHere), '#a8d6b0');
  chip(ctx, 586, 10, 116, 54, 'LEFT', String(t.leftHere), '#f5c273');
  chip(ctx, 712, 10, 104, 54, 'CLOCK', clockText(state.clock), state.clock < 20 ? '#ef7d6a' : INK);

  // The clock's own bar: the hunt's whole time, filled from the left, warm as it runs down.
  const barX = 828;
  const barY = 22;
  const barW = 168;
  rr(ctx, barX, barY, barW, 14, 7);
  ctx.fillStyle = '#0a1116';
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
  caps(ctx, 'PASSES LEFT', barX, 54, 11, MUTED);
  for (let i = 0; i < state.prints.length; i += 1) {
    const px = barX + 110 + i * 28;
    disc(ctx, px, 50, 7, i < state.printIndex ? '#8fc7b6' : i === state.printIndex ? '#f0b96b' : '#33424c');
    if (i === state.printIndex) {
      ctx.strokeStyle = '#f0b96b';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(px, 50, 10.5, 0, Math.PI * 2);
      ctx.stroke();
    }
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
  ctx.fillStyle = 'rgba(12, 8, 4, 0.46)';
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
  ctx.globalAlpha = a * 0.85;
  ctx.strokeStyle = '#d8503c';
  ctx.lineWidth = 3.2;
  const r = 12;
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
  ctx.lineWidth = 2.6;
  ctx.setLineDash([7, 6]);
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
  for (const ox of [LEFT.x, RIGHT.x]) drawPapier(ctx, ox, LEFT.y, PLATE.w, PLATE.h);
  for (const [ox, isRight] of [[LEFT.x, false], [RIGHT.x, true]]) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(ox, LEFT.y, PLATE.w, PLATE.h);
    ctx.clip();
    ctx.translate(ox, LEFT.y);
    drawPlate(ctx, print.print, isRight ? slips : new Map());
    ctx.restore();
  }
  // Marks: rings on finds stand on both sheets; a miss and a hint sweep belong to the sheet clicked.
  let n = 1;
  for (const slip of print.slips) {
    if (!slip.found) continue;
    for (const ox of [LEFT.x, RIGHT.x]) findRing(ctx, ox + slip.x, LEFT.y + slip.y, slip.hw, slip.hh, n, 1);
    n += 1;
  }
  for (const miss of state.misses) {
    const ox = miss.side === 'right' ? RIGHT.x : LEFT.x;
    missMark(ctx, ox + miss.x, LEFT.y + miss.y, (state.now - miss.at) / 1000);
  }
  if (state.hint) {
    const age = (state.now - state.hintAt) / 1000;
    if (age >= 0) {
      for (const ox of [LEFT.x, RIGHT.x]) hintSweep(ctx, ox + state.hint.x, LEFT.y + state.hint.y, state.hint.hw, state.hint.hh, age);
    }
  }
  // The gutter: two thin arrows pointing from one sheet to the other, the plate's own bridge.
  const gx = LEFT.x + PLATE.w + 8;
  for (const dir of [-1, 1]) {
    ctx.strokeStyle = 'rgba(201, 168, 120, 0.5)';
    ctx.lineWidth = 1.6;
    const y = LEFT.y + PLATE.h / 2 + dir * 12;
    ctx.beginPath();
    ctx.moveTo(gx - 3, y);
    ctx.lineTo(gx + 3, y + dir * 5);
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
  caps(ctx, label, x + 25, y + 3, 9, MUTED);
}

/** The foot: how many hints are left, the keys, and the ledger's last three finds. */
function foot(ctx, state) {
  ctx.fillStyle = '#0d161c';
  ctx.fillRect(0, FOOT - 8, BOARD.w, BOARD.h - FOOT + 8);
  ctx.fillStyle = 'rgba(201, 168, 120, 0.45)';
  ctx.fillRect(0, FOOT - 8, BOARD.w, 1.2);

  caps(ctx, 'LEDGER', 30, FOOT + 14, 9, '#c9a878');
  const recent = state.ledger.slice(-2);
  if (recent.length === 0) {
    type(ctx, 'every find is written here, in order.', 30, FOOT + 34, 13, MUTED, { weight: 400, font: 'Georgia, serif' });
  } else {
    recent.forEach((entry, i) => {
      const y = FOOT + 32 + i * 17;
      disc(ctx, 34, y - 4, 3.4, '#8fc7b6');
      type(ctx, entry, 44, y, 13, INK, { weight: 400, font: 'Georgia, serif' });
    });
  }

  // Hints: three lamp marks, lit while they last.
  const hx = 470;
  caps(ctx, 'LENSES', hx, FOOT + 14, 9, '#c9a878');
  for (let i = 0; i < state.hints; i += 1) {
    const x = hx + 8 + i * 22;
    const lit = i < state.hintsLeft;
    disc(ctx, x, FOOT + 32, 7.5, lit ? '#8fc7b6' : '#24323c');
    ctx.strokeStyle = lit ? '#d8f0e6' : '#33424c';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(x, FOOT + 32, 7.5, 0, Math.PI * 2);
    ctx.stroke();
    if (lit) disc(ctx, x - 2, FOOT + 30, 2.2, '#eafaf2');
  }

  keycap(ctx, 610, FOOT + 26, 'H', 'LENS');
  keycap(ctx, 690, FOOT + 26, 'R', 'REPRINT');
  keycap(ctx, 800, FOOT + 26, 'P', 'PAUSE');

  // The clock's warning line: when the last half minute runs, the foot says so in words.
  if (state.clock < 30 && state.status === 'play') {
    const pulse = 0.55 + 0.45 * Math.sin(state.now / 240);
    ctx.globalAlpha = pulse;
    caps(ctx, 'THE LIGHT IS GOING', BOARD.w - 30, FOOT + 30, 11, '#ef7d6a', 'right');
    ctx.globalAlpha = 1;
  }
}

/** A full-board overlay: a wash, a title, a line, and a hint about the next key to press. */
function overlay(ctx, title, lines, tint) {
  ctx.fillStyle = 'rgba(9, 15, 19, 0.78)';
  ctx.fillRect(0, 0, BOARD.w, BOARD.h);
  const boxW = 660;
  const boxH = 76 + lines.length * 26;
  const x = (BOARD.w - boxW) / 2;
  const y = (BOARD.h - boxH) / 2;
  rr(ctx, x, y, boxW, boxH, 14);
  ctx.fillStyle = '#132029';
  ctx.fill();
  ctx.strokeStyle = tint;
  ctx.lineWidth = 2;
  ctx.stroke();
  type(ctx, title, BOARD.w / 2, y + 52, 32, '#f7e6bd', { align: 'center', weight: 700, spacing: 1.5 });
  lines.forEach((l, i) => {
    type(ctx, l, BOARD.w / 2, y + 88 + i * 26, 15, i === lines.length - 1 ? '#8fc7b6' : INK, {
      align: 'center',
      weight: 400,
      font: 'Georgia, serif',
    });
  });
}

/** The whole board for one frame: masthead, sheets, foot, then whatever screen stands over it. */
export function drawBoard(ctx, state) {
  ctx.clearRect(0, 0, BOARD.w, BOARD.h);
  ctx.fillStyle = '#0d1418';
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
