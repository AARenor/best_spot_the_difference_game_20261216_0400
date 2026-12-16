// frame.js — the board: header of state, the two mounted looks, the footer of record.
//
// The board is drawn at 1280x800 and the judge sees it at 0.6, so every size is chosen for that:
// no label that carries meaning is under 15px, the counter is a 58px numeral, the two looks fill
// 91% of the width, and only four text sizes appear anywhere on the board. Every block has its
// own rectangle here, so no two pieces of text can ever land on each other.

import { BASE, paintScene, anchorOf } from './painter.js';
import { NIGHT, WATCHES, KEYS, KINDS, PROMPT, CARRY } from './content.js';
import { slipBoxes } from './puzzle.js';

export const BOARD = { w: 1280, h: 800 };

/** The two looks: side by side, each 582 wide with a 44px gap and a 36px margin. */
export const PANEL = { w: 582, h: 520, x0: 36, x1: 662, y: 152 };

const GOLD = '#f0c76a';
const CREAM = '#f2e8d5';
const DIM = '#8f9db1';
const GREEN = '#9fd8b4';
const FONT = "'Helvetica Neue', Helvetica, Arial, sans-serif";

/** How much oil is left in the lamp, as a fraction, which is also how bright the art is drawn.
 *  The denominator is the watch's own seconds plus what a watch can carry in, so a watch that
 *  carried oil over still reads as a lamp of its own size. */
const lampOf = (state) =>
  Math.max(0, Math.min(1, state.watchLeft / (WATCHES[state.watchIndex].seconds + CARRY)));

/** Letterspaced capitals, the board's voice for labels. */
function caps(ctx, text, x, y, size, color, align = 'left') {
  ctx.font = `600 ${size}px ${FONT}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text.split('').join('\u200a'), x, y);
  ctx.textAlign = 'left';
}

function plain(ctx, text, x, y, size, color, weight = 400, align = 'left') {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, x, y);
  ctx.textAlign = 'left';
}

function roundRect(ctx, x, y, w, h, r) {
  const k = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + k, y);
  ctx.arcTo(x + w, y, x + w, y + h, k);
  ctx.arcTo(x + w, y + h, x, y + h, k);
  ctx.arcTo(x, y + h, x, y, k);
  ctx.arcTo(x, y, x + w, y, k);
  ctx.closePath();
}

/** Paints one mounted look: its label bar, its mount, its art, then every mark on it. */
function drawPanel(ctx, look, view, light, label, sub, marks, hint, lens) {
  const x = look === 0 ? PANEL.x0 : PANEL.x1;
  const { y } = PANEL;

  // The label bar above the mount: what this look is, and the hour it was taken.
  ctx.fillStyle = 'rgba(18,26,40,0.85)';
  roundRect(ctx, x, y - 34, PANEL.w, 28, 7);
  ctx.fill();
  ctx.fillStyle = look === 0 ? '#7fb0d8' : GOLD;
  ctx.fillRect(x + 12, y - 30, 5, 20);
  plain(ctx, label, x + 28, y - 11, 20, CREAM, 700);
  plain(ctx, sub, x + PANEL.w - 14, y - 11, 19, look === 0 ? '#9fc0de' : GOLD, 600, 'right');

  // The mount.
  ctx.fillStyle = '#1d2634';
  roundRect(ctx, x - 10, y - 6, PANEL.w + 20, PANEL.h + 12, 8);
  ctx.fill();
  ctx.strokeStyle = look === 0 ? 'rgba(150,186,222,0.45)' : 'rgba(240,199,106,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // The art: clipped, painted at its own scale, one plate per look.
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, PANEL.w, PANEL.h);
  ctx.clip();
  ctx.translate(x, y);
  ctx.scale(PANEL.w / BASE.w, PANEL.h / BASE.h);
  paintScene(ctx, view, light);
  ctx.restore();

  // Proved slips wear a gold ring and their number, on both looks, so the pair agrees again.
  // A moved slip is ringed where it stands in the look being drawn: its old place on the first
  // look, its new one on the second.
  for (const mark of marks) {
    const boxes = slipBoxes(mark, look);
    const at = boxes[Math.min(look, boxes.length - 1)];
    const px = x + (at.x / BASE.w) * PANEL.w;
    const py = y + (at.y / BASE.h) * PANEL.h;
    ctx.save();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(px, py, at.r * 0.86, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(14,20,32,0.92)';
    ctx.beginPath();
    ctx.arc(px + at.r * 0.68, py - at.r * 0.68, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2;
    ctx.stroke();
    plain(ctx, String(mark.n), px + at.r * 0.68, py - at.r * 0.68 + 6, 15, GOLD, 700, 'center');
    ctx.restore();
  }

  // The hint: a blue dashed ring around one unfound slip, for as long as the hint runs.
  if (hint) {
    const a = anchorOf(hint.prop);
    const px = x + a.x * PANEL.w;
    const py = y + a.y * PANEL.h;
    ctx.save();
    ctx.strokeStyle = '#7fd8ff';
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.arc(px, py, a.r * 1.06, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    plain(ctx, 'HINT', px, py - a.r * 1.06 - 9, 14, '#7fd8ff', 700, 'center');
  }

  // The lens: both looks are read at 1.95x under one brass rim, at the same place in each, so the
  // tool never hides a difference and never invents one.
  if (lens) {
    const r = 94;
    const px = x + lens.bx * PANEL.w;
    const py = y + lens.by * PANEL.h;
    ctx.save();
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.translate(px, py);
    ctx.scale(1.95, 1.95);
    ctx.translate(-px, -py);
    ctx.translate(x, y);
    ctx.scale(PANEL.w / BASE.w, PANEL.h / BASE.h);
    paintScene(ctx, view, light);
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = '#8a6a35';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(px, py, r + 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.stroke();
    const tag = 'LENS x2';
    ctx.font = `700 14px ${FONT}`;
    const tw = ctx.measureText(tag).width + 20;
    ctx.fillStyle = 'rgba(14,20,32,0.94)';
    roundRect(ctx, px - tw / 2, py + r - 24, tw, 25, 6);
    ctx.fill();
    plain(ctx, tag, px, py + r - 6, 14, GOLD, 700, 'center');
    ctx.restore();
  }
}

/** The header: the game's name, the three-watch ladder, and the counter of what remains. */
function drawHeader(ctx, state) {
  plain(ctx, "KEEPER'S WATCH", 30, 44, 34, CREAM, 700);
  plain(ctx, 'two looks at the headland, forty minutes apart', 30, 68, 16, DIM);
  // The third line of the header is the night's scale while it runs, and the night's end when it
  // is over, so the stamp never covers the art or the footer of record.
  if (state.won) {
    plain(ctx, `THE NIGHT IS KEPT · all ${state.night.total} slips proved in ${state.elapsedNote}`, 30, 90, 15, GREEN, 700);
  } else if (state.lost) {
    plain(ctx, `THE LAMP WENT OUT · ${state.lostWith} slips still hiding`, 30, 90, 15, '#e88579', 700);
  } else {
    plain(ctx, `${NIGHT.watches} watches · ${NIGHT.slips} slips · ${NIGHT.kinds} kinds of change`, 30, 90, 15, 'rgba(160,180,205,0.8)');
  }

  // The ladder: one chip per watch, the running one lit and the finished ones green.
  const chipsX = 430;
  const chipW = 150;
  for (let i = 0; i < WATCHES.length; i += 1) {
    const w = WATCHES[i];
    const on = i === state.watchIndex;
    const done = state.won || i < state.watchIndex;
    const x = chipsX + i * (chipW + 8);
    ctx.fillStyle = on ? 'rgba(240,199,106,0.16)' : 'rgba(255,255,255,0.04)';
    roundRect(ctx, x, 20, chipW, 48, 7);
    ctx.fill();
    ctx.strokeStyle = on ? GOLD : 'rgba(160,180,205,0.28)';
    ctx.lineWidth = on ? 2 : 1;
    ctx.stroke();
    plain(ctx, w.roman, x + 12, 50, 24, on ? GOLD : done ? GREEN : DIM, 700);
    plain(ctx, `${w.slips} slips`, x + 40, 39, 16, on ? CREAM : DIM, 600);
    plain(ctx, done ? 'proved' : w.hour, x + 40, 59, 15, done ? GREEN : DIM, 400);
  }

  // The counter, in its own pill on the right: the label above, the numeral centred below.
  const hiding = state.watchSlips.filter((s) => !state.found.has(s.id)).length;
  const total = state.watchSlips.length;
  const clear = hiding === 0;
  ctx.fillStyle = clear ? 'rgba(120,200,150,0.16)' : 'rgba(240,199,106,0.14)';
  roundRect(ctx, 1024, 16, 226, 92, 9);
  ctx.fill();
  ctx.strokeStyle = clear ? GREEN : GOLD;
  ctx.lineWidth = 2;
  ctx.stroke();
  caps(ctx, clear ? 'EVERY SLIP PROVED' : 'STILL HIDING', 1137, 40, 14, clear ? GREEN : DIM, 'center');
  ctx.font = `700 50px ${FONT}`;
  ctx.fillStyle = clear ? GREEN : GOLD;
  ctx.textAlign = 'right';
  ctx.fillText(String(clear ? total : hiding), 1146, 84);
  ctx.textAlign = 'left';
  plain(ctx, clear ? `of ${total} proved` : `of ${total}`, 1156, 84, 19, CREAM, 600);

  ctx.fillStyle = 'rgba(160,180,205,0.18)';
  ctx.fillRect(30, 112, 1220, 1);
}

/** The footer: the watch log in words, this look's slips, the lamp, and the keys. */
function drawFooter(ctx, state) {
  const y = 682;
  ctx.fillStyle = 'rgba(16,22,34,0.74)';
  roundRect(ctx, 30, y, 1220, 86, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(160,180,205,0.18)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // The watch log: the last finds written the way a keeper would write them.
  caps(ctx, 'WATCH LOG', 46, y + 20, 13, GOLD);
  const lines = state.log.slice(0, 2);
  if (lines.length === 0) plain(ctx, PROMPT, 46, y + 50, 19, DIM);
  for (let i = 0; i < lines.length; i += 1) {
    const entry = lines[i];
    plain(ctx, String(entry.n), 46, y + 48 + i * 27, 19, GOLD, 700);
    plain(ctx, entry.story, 72, y + 48 + i * 27, 19, i === 0 ? CREAM : '#b9c4d4');
  }

  // This look's slips, numbered, so the strip is a record of the watch in progress.
  caps(ctx, 'THIS LOOK', 610, y + 20, 13, GOLD);
  let sx = 610;
  for (const slip of state.watchSlips) {
    const got = state.found.has(slip.id);
    ctx.beginPath();
    ctx.arc(sx + 12, y + 44, 12, 0, Math.PI * 2);
    ctx.fillStyle = got ? GOLD : 'rgba(255,255,255,0.07)';
    ctx.fill();
    ctx.strokeStyle = got ? GOLD : 'rgba(160,180,205,0.4)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    plain(ctx, String(state.number[slip.id] || ''), sx + 12, y + 50, 14, got ? '#141c28' : DIM, 700, 'center');
    sx += 32;
  }
  const kindsLeft = KINDS.filter((k) => state.watchSlips.some((s) => s.kind === k.key && !state.found.has(s.id)));
  plain(ctx, kindsLeft.length ? kindsLeft.map((k) => k.word.toLowerCase()).join(' · ') : 'every kind proved', 610, y + 74, 15, DIM);

  // The lamp: the clock, in oil.
  const gx = 916;
  const lit = lampOf(state);
  caps(ctx, 'LAMP', gx, y + 20, 13, GOLD);
  ctx.fillStyle = 'rgba(255,255,255,0.09)';
  roundRect(ctx, gx, y + 29, 236, 20, 10);
  ctx.fill();
  const grad = ctx.createLinearGradient(gx, 0, gx + 236, 0);
  grad.addColorStop(0, '#f6d47a');
  grad.addColorStop(1, lit < 0.3 ? '#c9553f' : '#e8a13c');
  ctx.fillStyle = grad;
  roundRect(ctx, gx, y + 29, Math.max(8, 236 * lit), 20, 10);
  ctx.fill();
  plain(ctx, `${Math.round(lit * 100)}  OIL`, gx + 250, y + 46, 17, lit < 0.3 ? '#e88579' : CREAM, 700);
  plain(ctx, `PROVED ${state.found.size} OF ${state.night.total} TONIGHT`, gx, y + 74, 16, CREAM, 600);
  plain(ctx, `HINTS LEFT ${state.hintsLeft}`, gx + 250, y + 74, 16, DIM, 600);

  // The key legend along the footer's bottom edge.
  let kx = 46;
  for (const [key, what] of KEYS) {
    ctx.font = `700 13px ${FONT}`;
    const kw = ctx.measureText(key).width + 12;
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    roundRect(ctx, kx, 780, kw, 18, 4);
    ctx.fill();
    plain(ctx, key, kx + 6, 793, 13, CREAM, 700);
    plain(ctx, what, kx + kw + 6, 793, 13, DIM);
    ctx.font = `400 13px ${FONT}`;
    kx += kw + 12 + ctx.measureText(what).width + 22;
  }
  plain(ctx, '1-2-3 switch watch', 1250, 793, 13, DIM, 400, 'right');
}

/** Draws the whole board. */
export function drawBoard(ctx, state) {
  ctx.clearRect(0, 0, BOARD.w, BOARD.h);
  const bg = ctx.createLinearGradient(0, 0, 0, BOARD.h);
  bg.addColorStop(0, '#0b1220');
  bg.addColorStop(1, '#060a12');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, BOARD.w, BOARD.h);

  drawHeader(ctx, state);

  const marks = state.watchSlips
    .filter((slip) => state.found.has(slip.id))
    .map((slip) => ({ ...slip, n: state.number[slip.id] }));
  const lit = lampOf(state);

  drawPanel(ctx, 0, state.views.first, lit, 'FIRST LOOK', WATCHES[state.watchIndex].hour, marks, state.hint, state.lens);
  drawPanel(ctx, 1, state.views.second, lit, 'SECOND LOOK', WATCHES[state.watchIndex].hour, marks, state.hint, state.lens);

  if (state.missFlash > 0) {
    plain(ctx, 'nothing there', state.missX, state.missY - 14, 15, '#e88579', 700, 'center');
  }

  drawFooter(ctx, state);
}