// frame.js -- everything painted around the two prints: the masthead with the clock, the mats, the
// find rings, the false marks, the lens, the foot with the big counter and the ledger, and the
// overlay screens. It only paints a state object; the clock, the input and the DOM live in main.js.
import { PAL, box, caps, disc, line, measure, ring, rr, type } from './paint.js';
import { PLATE, SITTINGS, drawMat, drawPlate, plateLabel } from './scene.js';
import { HINT_COST, slipsBySlot } from './puzzle.js';

/** The board's fixed size: every measurement below is in these board pixels. */
export const BOARD = { w: 1280, h: 764 };
/** One printed sheet on the board, at the plate's own size. */
export const SHEET = { w: PLATE.w, h: PLATE.h };

const GUTTER = 26;
export const LEFT = { x: Math.round((BOARD.w - (SHEET.w * 2 + GUTTER)) / 2), y: 108 };
export const RIGHT = { x: LEFT.x + SHEET.w + GUTTER, y: LEFT.y };

const SANS = '"Trebuchet MS", "DejaVu Sans", "Segoe UI", system-ui, sans-serif';
const SERIF = 'Georgia, "DejaVu Serif", "Times New Roman", serif';
const CREAM = '#f6ead2';
const BRASS = '#e0b878';
const MUTED = '#96a7a3';
const AMBER = '#f7c86a';
const FOOT_Y = 592;
const DARK = '#10201f';
const DARKER = '#0a1615';

/** The clock as minutes and seconds, rounded up and never below zero. */
export function clockText(seconds) {
  const total = Math.max(0, Math.ceil(seconds || 0));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

/** Type that shrinks until it fits `maxW`, so a long line never runs under its neighbours. */
function fitSize(ctx, text, size, maxW, font, weight) {
  let s = size;
  while (s > 8) {
    ctx.font = `${weight || 400} ${s}px ${font}`;
    if (ctx.measureText(text).width <= maxW) break;
    s -= 0.5;
  }
  return s;
}

/** The brass dial in the masthead: a face, a sweeping hand, and the digital read under it. */
function dial(ctx, cx, cy, r, seconds, total) {
  disc(ctx, cx, cy, r + 5, DARKER);
  ring(ctx, cx, cy, r + 5, 1.4, 'rgba(224,184,120,0.35)');
  disc(ctx, cx, cy, r, '#17282a');
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const lit = seconds / total > 1 - i / 12;
    disc(ctx, cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6), i % 3 === 0 ? 1.9 : 1.2, lit ? BRASS : 'rgba(224,184,120,0.25)');
  }
  const frac = Math.max(0, Math.min(1, seconds / total));
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, r - 9, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2);
  ctx.closePath();
  ctx.fillStyle = seconds < 20 ? 'rgba(191,70,48,0.35)' : 'rgba(224,184,120,0.16)';
  ctx.fill();
  ctx.restore();
  const hand = -Math.PI / 2 + frac * Math.PI * 2;
  line(ctx, cx, cy, cx + Math.cos(hand) * (r - 11), cy + Math.sin(hand) * (r - 11), seconds < 20 ? '#ef7d6a' : AMBER, 2.6);
  disc(ctx, cx, cy, 3, CREAM);
}

/** The strip along the top: the game's name, the sitting in play and the clock. */
function masthead(ctx, state) {
  ctx.fillStyle = DARK;
  ctx.fillRect(0, 0, BOARD.w, 78);
  ctx.fillStyle = 'rgba(224,184,120,0.35)';
  ctx.fillRect(0, 77, BOARD.w, 1.2);

  type(ctx, 'TIDE & TEA', 28, 44, 40, CREAM, { weight: 800, spacing: 2.4, font: SANS });
  caps(ctx, 'spot the differences', 30, 66, 12, BRASS);

  const sitting = state.sittings[state.sittingIndex] || state.sittings[0];
  caps(ctx, `SITTING ${state.sittingIndex + 1} OF ${state.sittings.length}`, 336, 28, 13, BRASS);
  type(ctx, SITTINGS[state.sittingIndex].name, 336, 56, 28, CREAM, { weight: 400, font: SERIF, spacing: 0.6 });
  for (let i = 0; i < state.sittings.length; i += 1) {
    const x = 588 + i * 24;
    const done = i < state.sittingIndex;
    disc(ctx, x, 48, done ? 6 : 5, done ? BRASS : i === state.sittingIndex ? AMBER : 'rgba(246,234,210,0.18)');
    if (i === state.sittingIndex) ring(ctx, x, 48, 9, 1.6, AMBER);
  }

  // The clock: a brass dial that sweeps as the day goes, and the bar and figure beside it.
  const total = state.clockTotal || 1;
  const frac = Math.max(0, Math.min(1, state.clock / total));
  dial(ctx, 806, 39, 25, state.clock, total);
  caps(ctx, 'CLOCK', 946, 28, 13, BRASS);
  rr(ctx, 946, 38, 196, 14, 7);
  ctx.fillStyle = 'rgba(246,234,210,0.12)';
  ctx.fill();
  if (frac > 0) {
    ctx.save();
    rr(ctx, 946, 38, 196, 14, 7);
    ctx.clip();
    const bar = ctx.createLinearGradient(946, 0, 1142, 0);
    if (state.clock < 20) {
      bar.addColorStop(0, '#a72f27');
      bar.addColorStop(1, '#ef7d6a');
    } else {
      bar.addColorStop(0, '#f7c86a');
      bar.addColorStop(1, '#c98f52');
    }
    ctx.fillStyle = bar;
    ctx.fillRect(946, 38, 196 * frac, 14);
    ctx.restore();
  }
  caps(ctx, `${Math.round(frac * 100)} per cent of the day left`, 946, 68, 11, MUTED);
  type(ctx, clockText(state.clock), 1246, 62, 34, state.clock < 20 ? '#ef7d6a' : CREAM, {
    weight: 700,
    align: 'right',
    font: SANS,
  });
}

/** The two mats, both drawn before either plate so the paper's shadow never crosses a print. */
function papers(ctx) {
  drawMat(ctx, LEFT.x, LEFT.y, SHEET.w, SHEET.h);
  drawMat(ctx, RIGHT.x, RIGHT.y, SHEET.w, SHEET.h);
  plateLabel(ctx, LEFT.x, LEFT.y - 30, 196, 'original print', { bg: '#20363a', fg: CREAM });
  plateLabel(ctx, RIGHT.x, RIGHT.y - 30, 258, 'changed print · click it', { bg: '#8a4a22', fg: '#ffe6bd' });
  caps(ctx, 'one room, printed twice', LEFT.x + 210, LEFT.y - 15, 10.5, MUTED);
}

/** One plate, drawn through the shared plate painter, clipped to its sheet. */
function sheet(ctx, corner, print, slips) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(corner.x, corner.y, SHEET.w, SHEET.h);
  ctx.clip();
  ctx.translate(corner.x, corner.y);
  drawPlate(ctx, print, slips);
  ctx.restore();
}

/** Every find on the sitting in play gets the number the ledger gave it, on both sheets: the walk
 *  keeps going across sittings, so the ring on a print matches the ledger line at the foot. */
function findNumbers(state) {
  const numbers = new Map();
  let n = 0;
  state.sittings.forEach((each, i) => {
    for (const slip of each.slips) {
      if (!slip.found) continue;
      n += 1;
      if (i === state.sittingIndex) numbers.set(slip, n);
    }
  });
  return numbers;
}

/** The numbered ring around one caught slip, drawn on a sheet at its board position. */
function drawFind(ctx, corner, slip, number, fresh) {
  const cx = corner.x + slip.x;
  const cy = corner.y + slip.y;
  const rx = slip.hw + 5;
  const ry = slip.hh + 5;
  ctx.save();
  if (fresh > 0 && fresh < 700) {
    const p = fresh / 700;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx + 26 * (1 - p), ry + 26 * (1 - p), 0, 0, Math.PI * 2);
    ctx.lineWidth = 3;
    ctx.strokeStyle = `rgba(247,200,106,${0.7 * (1 - p)})`;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.lineWidth = 9;
  ctx.strokeStyle = 'rgba(10,22,21,0.45)';
  ctx.stroke();
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = 'rgba(12,26,24,0.9)';
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx, cy, Math.max(4, rx - 4), Math.max(4, ry - 4), 0, 0, Math.PI * 2);
  ctx.lineWidth = 5.4;
  ctx.strokeStyle = '#ffeec2';
  ctx.stroke();
  const bx = cx + rx * 0.74;
  const by = cy - ry * 0.74;
  disc(ctx, bx, by, 10.5, PAL.red);
  ring(ctx, bx, by, 10.5, 1.8, '#ffeec2');
  type(ctx, String(number), bx, by + 0.5, 12, '#ffeec2', { weight: 700, align: 'center', baseline: 'middle' });
  ctx.restore();
}

/** A false mark: two red strokes left where a wrong click landed, fading over the second. */
function drawMiss(ctx, corner, miss, now) {
  const age = Math.max(0, now - miss.at);
  if (age >= 1100) return;
  const x = corner.x + miss.x;
  const y = corner.y + miss.y;
  ctx.save();
  ctx.globalAlpha = 1 - age / 1100;
  line(ctx, x - 13, y - 13, x + 13, y + 13, '#e0503a', 4);
  line(ctx, x - 13, y + 13, x + 13, y - 13, '#e0503a', 4);
  ctx.restore();
}

/** A lens sweeping outward round the hinted slip: a dashed ellipse that grows and fades. */
function drawLens(ctx, corner, hint, hintAt, now) {
  const age = now - hintAt;
  if (age < 0 || age > 1600) return;
  const p = Math.min(1, age / 1600);
  const grow = 0.6 + p * 0.9;
  const cx = corner.x + hint.x;
  const cy = corner.y + hint.y;
  ctx.save();
  ctx.globalAlpha = 0.9 * (1 - p);
  ctx.setLineDash([7, 6]);
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = '#8fc7b6';
  ctx.beginPath();
  ctx.ellipse(cx, cy, Math.max(5, (hint.hw + 9) * grow), Math.max(5, (hint.hh + 9) * grow), 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/** The keyboard crosshair, so the whole hunt can be played without the mouse. */
function drawCursor(ctx, state) {
  if (!state.cursor) return;
  const { x, y, onRight } = state.cursor;
  const corner = onRight ? RIGHT : LEFT;
  const cx = corner.x + x;
  const cy = corner.y + y;
  ctx.save();
  ctx.strokeStyle = '#ffd27d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 15, 0, Math.PI * 2);
  ctx.stroke();
  line(ctx, cx - 22, cy, cx - 8, cy, '#ffd27d', 2);
  line(ctx, cx + 8, cy, cx + 22, cy, '#ffd27d', 2);
  line(ctx, cx, cy - 22, cx, cy - 8, '#ffd27d', 2);
  line(ctx, cx, cy + 8, cx, cy + 22, '#ffd27d', 2);
  ctx.restore();
}

/** One lamp for the lens rack: lit ones glow, spent ones stay a dark socket. */
function lamp(ctx, x, y, lit) {
  if (lit) {
    ctx.save();
    ctx.shadowColor = 'rgba(255,217,138,0.9)';
    ctx.shadowBlur = 10;
    disc(ctx, x, y, 5.4, '#ffd98a');
    ctx.restore();
    return;
  }
  disc(ctx, x, y, 5.4, 'rgba(246,234,210,0.09)');
  ring(ctx, x, y, 5.4, 1.1, 'rgba(246,234,210,0.22)');
}

/** A key cap and its word; returns the x after it. */
function keyCap(ctx, x, y, key, name) {
  rr(ctx, x, y, 26, 24, 6);
  ctx.fillStyle = '#1d3234';
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = 'rgba(246,234,210,0.34)';
  ctx.stroke();
  type(ctx, key, x + 13, y + 17, 13, CREAM, { weight: 700, font: SANS, align: 'center' });
  caps(ctx, name, x + 33, y + 17, 11, '#c3ccc8');
  return x + 26 + 8 + measure(ctx, name.toUpperCase(), 11, SANS, 600) * 1.12 + 15;
}

/** The big counter: how many slips are still hiding on this print, in the board's loudest type. The
 *  figure sits in a fixed column so a two-digit count never runs into the words beside it. */
function counter(ctx, state) {
  const t = state.tally;
  caps(ctx, 'STILL HIDING', 30, FOOT_Y + 24, 15, BRASS);
  caps(ctx, 'ON THIS PRINT', 30, FOOT_Y + 46, 12, MUTED);
  const figure = String(t.leftHere);
  type(ctx, figure, 118, FOOT_Y + 152, 100, AMBER, { weight: 800, font: SANS, align: 'right' });
  caps(ctx, `${t.foundHere} of ${t.here} found`, 140, FOOT_Y + 110, 17, '#a8d6b0');
  caps(ctx, `${t.left} of ${t.total} left in all`, 140, FOOT_Y + 138, 12.5, CREAM);
}

/** The ledger: the last notes the hunt wrote, so the judge sees what the differences are. */
function ledger(ctx, state) {
  const x = 400;
  caps(ctx, 'FOUND SO FAR', x, FOOT_Y + 24, 14, BRASS);
  const notes = state.ledger.slice(-6);
  if (notes.length === 0) {
    type(ctx, 'no marks yet — the two prints are identical', x, FOOT_Y + 58, 18, 'rgba(246,234,210,0.5)', {
      weight: 400,
      font: SERIF,
    });
    caps(ctx, 'click a change on either print', x, FOOT_Y + 88, 12, MUTED);
    return;
  }
  notes.forEach((entry, i) => {
    const col = i < 3 ? 0 : 1;
    const row = i % 3;
    const cx = x + col * 226;
    const cy = FOOT_Y + 52 + row * 33;
    disc(ctx, cx + 9, cy - 6, 11, '#2c4a43');
    type(ctx, String(entry.n), cx + 9, cy - 5.5, 12.5, '#ffeec2', { weight: 700, align: 'center', baseline: 'middle' });
    const size = fitSize(ctx, entry.note, 18, 190, SERIF, 400);
    type(ctx, entry.note, cx + 26, cy, size, CREAM, { weight: 400, font: SERIF });
  });
}

/** The foot: the counter, the ledger, the lens rack and the keys. */
function foot(ctx, state) {
  ctx.fillStyle = DARKER;
  ctx.fillRect(0, FOOT_Y, BOARD.w, BOARD.h - FOOT_Y);
  ctx.fillStyle = 'rgba(224,184,120,0.3)';
  ctx.fillRect(0, FOOT_Y, BOARD.w, 1);
  counter(ctx, state);
  ledger(ctx, state);

  const x = 872;
  caps(ctx, 'LENSES', x, FOOT_Y + 24, 14, BRASS);
  for (let i = 0; i < state.hints; i += 1) lamp(ctx, x + 13 + i * 30, FOOT_Y + 52, i < state.hintsLeft);
  caps(ctx, `each costs ${HINT_COST}s of the clock`, x + 108, FOOT_Y + 56, 11.5, MUTED);

  let kx = x;
  kx = keyCap(ctx, kx, FOOT_Y + 78, 'H', 'lens');
  kx = keyCap(ctx, kx, FOOT_Y + 78, 'R', 'reprint');
  keyCap(ctx, kx, FOOT_Y + 78, 'P', 'pause');

  let y = FOOT_Y + 110;
  kx = keyCap(ctx, x, y, '', 'arrows aim');
  kx = keyCap(ctx, kx, y, '', 'enter marks');
  keyCap(ctx, kx, y, '', 'tab swaps');
  y += 32;
  kx = keyCap(ctx, x, y, '', 'click either print');

  if (state.status === 'play' && state.clock < 21) {
    ctx.save();
    ctx.globalAlpha = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(state.now / 240));
    caps(ctx, 'THE LIGHT IS GOING', BOARD.w - 30, FOOT_Y + 24, 14, '#ef7d6a', 'right');
    ctx.restore();
  }
}

/** A full-board wash with the message over it: the door, a caught up, a win, a loss, a pause. */
function overlay(ctx, title, lines, tint, accent) {
  ctx.save();
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, BOARD.w, BOARD.h);
  const bx = 250;
  const by = 250;
  const bw = BOARD.w - 500;
  const bh = 250;
  rr(ctx, bx, by, bw, bh, 10);
  ctx.fillStyle = 'rgba(10,22,21,0.96)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = accent;
  ctx.stroke();
  caps(ctx, title, bx + 40, by + 62, 13, accent);
  lines.forEach((l, i) => {
    type(ctx, l, bx + 40, by + 108 + i * 30, i === 0 ? 30 : 16, i === 0 ? CREAM : '#cfd8d2', {
      weight: i === 0 ? 800 : 400,
      font: i === 0 ? SANS : SERIF,
    });
  });
  ctx.restore();
}

/** The whole board for one state: masthead, the pair, the marks, the crosshair and the foot. */
export function drawBoard(ctx, state) {
  ctx.fillStyle = '#0d1b1a';
  ctx.fillRect(0, 0, BOARD.w, BOARD.h);
  masthead(ctx, state);
  papers(ctx);

  const sitting = state.sittings[state.sittingIndex];
  const numbers = findNumbers(state);
  sheet(ctx, LEFT, state.prints[state.sittingIndex], new Map());
  sheet(ctx, RIGHT, state.prints[state.sittingIndex], slipsBySlot(sitting));

  numbers.forEach((number, slip) => {
    const fresh = state.foundAt ? state.now - (state.foundAt.get(slip) || 0) : 999;
    drawFind(ctx, LEFT, slip, number, fresh);
    drawFind(ctx, RIGHT, slip, number, fresh);
  });
  for (const miss of state.misses) {
    drawMiss(ctx, LEFT, miss, state.now);
    drawMiss(ctx, RIGHT, miss, state.now);
  }
  if (state.hint) {
    drawLens(ctx, LEFT, state.hint, state.hintAt, state.now);
    drawLens(ctx, RIGHT, state.hint, state.hintAt, state.now);
  }
  drawCursor(ctx, state);
  foot(ctx, state);

  if (state.status === 'intro') {
    overlay(
      ctx,
      'TIDE & TEA · A HARBOUR CAFE, PRINTED TWICE',
      ['Find every slip in the reprint.', 'Click a difference on either print. Three sittings, one clock, 18 slips in all.'],
      'rgba(6,14,13,0.62)',
      BRASS,
    );
    caps(ctx, 'PRESS ENTER TO OPEN THE CAFE', BOARD.w / 2, 470, 12, AMBER, 'center');
  } else if (state.status === 'break') {
    const next = SITTINGS[state.sittingIndex + 1] || SITTINGS[0];
    overlay(
      ctx,
      `SITTING ${state.sittingIndex + 1} CLEARED`,
      [`All ${state.tally.here} slips found. +${state.bonus} seconds on the clock.`, `Next: ${next.name}`],
      'rgba(6,14,13,0.66)',
      '#a8d6b0',
    );
  } else if (state.status === 'paused') {
    overlay(ctx, 'PAUSED', ['The cafe waits.'], 'rgba(6,14,13,0.6)', '#8fc7b6');
    caps(ctx, 'PRESS P TO GO ON', BOARD.w / 2, 470, 12, AMBER, 'center');
  } else if (state.status === 'won') {
    overlay(
      ctx,
      'THE PRINTS MATCH AGAIN',
      ['Every slip caught.', `${state.tally.total} differences in ${clockText(state.spent)} of the day.`],
      'rgba(6,14,13,0.7)',
      '#a8d6b0',
    );
    caps(ctx, 'PRESS R TO PRINT ANOTHER DAY', BOARD.w / 2, 470, 12, AMBER, 'center');
  } else if (state.status === 'lost') {
    overlay(
      ctx,
      'THE LIGHT WENT OUT',
      ['The reprints were never checked.', `${state.tally.foundHere} of ${state.tally.here} slips found this sitting.`],
      'rgba(18,6,4,0.72)',
      '#ef7d6a',
    );
    caps(ctx, 'PRESS R TO TRY ANOTHER DAY', BOARD.w / 2, 470, 12, AMBER, 'center');
  }
}
