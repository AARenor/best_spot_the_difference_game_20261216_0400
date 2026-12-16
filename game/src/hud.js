// The frame around the two prints: the header of state, the two panels, the proof book, the kinds
// ledger, the dawn meter and the legend. Nothing here decides a rule; it draws what the session says.
import { FONT, PAL } from './theme.js';
import { fillCircle, fillRR, rr, stitch } from './paint.js';
import { LEGEND, PULLS, SUBTITLE, TITLE, NAMES } from './content.js';
import { ART } from './scene.js';
import { kindMeta } from './puzzle.js';

export const LAYOUT = {
  w: 1280,
  h: 800,
  headH: 96,
  pad: 22,
  gap: 22,
  panelY: 106,
  panelW: 605,
  panelH: 424,
  footY: 542,
  footH: 232,
};

export const panelBox = (side) => ({
  x: side === 1 ? LAYOUT.pad : LAYOUT.pad + LAYOUT.panelW + LAYOUT.gap,
  y: LAYOUT.panelY,
  w: LAYOUT.panelW,
  h: LAYOUT.panelH,
});

/** Screen point inside a panel for an art-space point, which is what clicks and markers use. */
export function artToPanel(side, ax, ay) {
  const b = panelBox(side);
  const k = Math.min(b.w / ART.w, b.h / ART.h);
  return { x: b.x + ax * k, y: b.y + ay * k, scale: k };
}

/** Art-space point under a screen point, or null when it is outside both panels. */
export function panelToArt(x, y) {
  for (const side of [1, 2]) {
    const b = panelBox(side);
    const k = Math.min(b.w / ART.w, b.h / ART.h);
    const w = ART.w * k;
    const h = ART.h * k;
    if (x >= b.x && x <= b.x + w && y >= b.y && y <= b.y + h) {
      return { side, ax: (x - b.x) / k, ay: (y - b.y) / k };
    }
  }
  return null;
}

export function drawBackdrop(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, LAYOUT.h);
  g.addColorStop(0, '#1a1512');
  g.addColorStop(1, '#0b0908');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, LAYOUT.w, LAYOUT.h);
}

/** The header: the game's name, the fiction, the batch ladder, the remaining count and the dawn. */
export function drawHeader(ctx, state) {
  ctx.save();
  ctx.fillStyle = PAL.card;
  ctx.fillRect(0, 0, LAYOUT.w, LAYOUT.headH);
  const rule = ctx.createLinearGradient(0, 0, LAYOUT.w, 0);
  rule.addColorStop(0, PAL.amberDim);
  rule.addColorStop(0.5, PAL.amber);
  rule.addColorStop(1, PAL.amberDim);
  ctx.fillStyle = rule;
  ctx.fillRect(0, LAYOUT.headH - 3, LAYOUT.w, 3);

  ctx.textAlign = 'left';
  ctx.fillStyle = PAL.cream;
  ctx.font = FONT.title;
  ctx.fillText(TITLE, LAYOUT.pad, 42);
  ctx.fillStyle = PAL.muted;
  ctx.font = FONT.small;
  ctx.fillText(trim(ctx, SUBTITLE, 466), LAYOUT.pad, 64);
  const used = new Set();
  for (const pull of state.pulls) for (const slip of pull) used.add(slip.kind);
  ctx.fillStyle = PAL.dim;
  ctx.font = FONT.caps;
  ctx.fillText(`${PULLS.length} PULLS \u00b7 ${state.totalSlips} SLIPS \u00b7 ${used.size} KINDS OF CHANGE`, LAYOUT.pad, 86);

  drawLadder(ctx, state);
  drawRemaining(ctx, state);
  ctx.restore();
}

function drawLadder(ctx, state) {
  for (let i = 0; i < PULLS.length; i += 1) {
    const x = 512 + i * 104;
    const done = i < state.pull;
    const now = i === state.pull;
    fillRR(ctx, x, 20, 96, 58, 6, now ? '#3a2c1c' : done ? '#241d16' : '#1a1511');
    ctx.strokeStyle = now ? PAL.amber : done ? PAL.amberDim : '#2c2520';
    ctx.lineWidth = now ? 2 : 1;
    rr(ctx, x, 20, 96, 58, 6);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = now ? PAL.amber : done ? PAL.amberDim : PAL.dim;
    ctx.font = '700 22px Georgia, serif';
    ctx.fillText(PULLS[i].numeral, x + 48, 46);
    ctx.font = FONT.caps;
    ctx.fillStyle = now ? PAL.cream : PAL.dim;
    ctx.fillText(`${PULLS[i].hour} \u00b7 ${PULLS[i].slips} SLIPS`, x + 48, 66);
  }
}

function drawRemaining(ctx, state) {
  const x = 848;
  ctx.textAlign = 'left';
  ctx.fillStyle = PAL.dim;
  ctx.font = FONT.caps;
  ctx.fillText('STILL TO FIND', x, 26);
  ctx.fillStyle = state.remaining() === 0 ? PAL.good : PAL.amber;
  ctx.font = FONT.num;
  ctx.fillText(String(state.remaining()), x, 64);
  const nw = ctx.measureText(String(state.remaining())).width;
  ctx.fillStyle = PAL.muted;
  ctx.font = FONT.caps;
  ctx.fillText(`OF ${state.current.length}`, x + nw + 10, 44);
  ctx.fillStyle = PAL.dim;
  ctx.fillText('IN THIS PULL', x + nw + 10, 62);

  const bx = x + 148;
  ctx.fillStyle = PAL.dim;
  ctx.font = FONT.caps;
  ctx.fillText('DAWN', bx, 26);
  const frac = Math.max(0, Math.min(1, state.timeLeft / PULLS[state.pull].seconds));
  fillRR(ctx, bx, 36, 134, 16, 8, '#241d16');
  fillRR(ctx, bx + 2, 38, Math.max(4, 130 * frac), 12, 6, frac < 0.3 ? PAL.bad : '#e8a13c');
  ctx.fillStyle = '#12100c';
  ctx.font = '700 11px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText(`${Math.ceil(state.timeLeft)}s`, bx + 6, 50);
  ctx.fillStyle = PAL.dim;
  ctx.font = FONT.caps;
  ctx.fillText(`${state.hints} HINTS LEFT`, bx, 70);
}

/** One print, framed as a card with its label, its stamp and the slips already marked on it. */
export function drawPanel(ctx, state, side) {
  const b = panelBox(side);
  const k = Math.min(b.w / ART.w, b.h / ART.h);
  const label = side === 1 ? 'FIRST PRINT' : 'SECOND PRINT';
  const stamp = side === 1 ? 'PLATE A' : 'PLATE B';
  fillRR(ctx, b.x - 4, b.y - 4, b.w + 8, b.h + 8, 8, '#2a221b');
  ctx.save();
  rr(ctx, b.x, b.y, b.w, b.h, 4);
  ctx.clip();
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.scale(k, k);
  state.paintPanel(ctx, side);
  ctx.restore();

  for (let i = 0; i < state.foundOrder.length; i += 1) {
    drawMark(ctx, side, state.current[state.foundOrder[i]], i + 1);
  }
  if (state.hintSpot && state.hintLeft > 0) drawHintRing(ctx, side, state.hintSpot);
  if (state.lastMiss && state.missFlash > 0) drawMiss(ctx, side, state.lastMiss, state.missFlash);
  ctx.restore();

  ctx.strokeStyle = side === state.focus ? PAL.amber : '#3a3128';
  ctx.lineWidth = side === state.focus ? 3 : 1.5;
  rr(ctx, b.x - 2, b.y - 2, b.w + 4, b.h + 4, 6);
  ctx.stroke();

  fillRR(ctx, b.x + 8, b.y + 8, 128, 22, 4, 'rgba(12,9,7,0.82)');
  ctx.fillStyle = PAL.cream;
  ctx.font = FONT.caps;
  ctx.textAlign = 'left';
  ctx.fillText(label, b.x + 16, b.y + 23);
  fillRR(ctx, b.x + b.w - 78, b.y + 8, 70, 22, 4, 'rgba(12,9,7,0.82)');
  ctx.fillStyle = PAL.amber;
  ctx.fillText(stamp, b.x + b.w - 70, b.y + 23);
  stitch(ctx, b.x + 3, b.y + 3, b.w - 6, b.h - 6, 'rgba(0,0,0,0.35)');
}

/** The satisfying find mark: a ring, a hairline leader and a numbered tag in the kind's colour. */
export function drawMark(ctx, side, slip, number) {
  const meta = kindMeta(slip.kind);
  const cx = slip.rect[0] + slip.rect[2] / 2;
  const cy = slip.rect[1] + slip.rect[3] / 2;
  const p = artToPanel(side, cx, cy);
  const rx = Math.max(18, (Math.max(slip.rect[2], slip.rect[3]) / 2 + 14) * p.scale);
  ctx.save();
  // A dark halo under a bright ring, so a mark reads on both a pale loaf and a dark oven.
  ctx.strokeStyle = 'rgba(12,9,6,0.72)';
  ctx.lineWidth = 5.2;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, rx, rx * 0.82, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = meta.tint;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, rx, rx * 0.82, 0, 0, Math.PI * 2);
  ctx.stroke();
  const tx = p.x + rx * 0.74;
  const ty = p.y - rx * 0.8;
  fillCircle(ctx, tx, ty, 11.5, 'rgba(12,9,6,0.8)');
  fillCircle(ctx, tx, ty, 9.5, meta.tint);
  ctx.fillStyle = '#12100c';
  ctx.font = '700 12px "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(number), tx, ty + 4);
  ctx.restore();
}

function drawHintRing(ctx, side, slip) {
  const cx = slip.rect[0] + slip.rect[2] / 2;
  const cy = slip.rect[1] + slip.rect[3] / 2;
  const p = artToPanel(side, cx, cy);
  const r = Math.max(24, (Math.max(slip.rect[2], slip.rect[3]) / 2 + 24) * p.scale);
  ctx.save();
  ctx.strokeStyle = PAL.cream;
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 6]);
  ctx.beginPath();
  ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawMiss(ctx, side, spot, flash) {
  const p = artToPanel(side, spot.ax, spot.ay);
  ctx.save();
  ctx.globalAlpha = Math.min(1, flash * 1.6);
  ctx.strokeStyle = PAL.bad;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(p.x - 12, p.y - 12);
  ctx.lineTo(p.x + 12, p.y + 12);
  ctx.moveTo(p.x + 12, p.y - 12);
  ctx.lineTo(p.x - 12, p.y + 12);
  ctx.stroke();
  ctx.restore();
}

/** The footer: the proof book of named finds, the kinds ledger, the hint count and the legend. */
export function drawFooter(ctx, state) {
  const y = LAYOUT.footY;
  const h = LAYOUT.footH;
  // The proof book is a sheet of paper on the dark bench: light, so it reads at any size.
  fillRR(ctx, LAYOUT.pad, y, 620, h, 8, '#e9dcc2');
  ctx.save();
  ctx.globalAlpha = 0.5;
  fillRR(ctx, LAYOUT.pad + 3, y + 3, 614, h - 6, 6, '#f2e7cf');
  ctx.restore();
  ctx.strokeStyle = '#b9a985';
  ctx.lineWidth = 1;
  rr(ctx, LAYOUT.pad + 0.5, y + 0.5, 620, h, 8);
  ctx.stroke();
  fillRR(ctx, LAYOUT.pad + 642, y, LAYOUT.w - LAYOUT.pad * 2 - 642, h, 8, '#1e1813');
  ctx.textAlign = 'left';
  ctx.fillStyle = '#8a5a20';
  ctx.font = FONT.caps;
  ctx.fillText('PROOF BOOK', LAYOUT.pad + 18, y + 26);
  ctx.fillStyle = '#6b5b42';
  ctx.fillText(`${state.found.size} OF ${state.current.length} MARKED`, LAYOUT.pad + 108, y + 26);
  drawProofBook(ctx, state, LAYOUT.pad + 18, y + 46, 584);
  drawPips(ctx, state, LAYOUT.pad + 18, y + h - 24);
  drawLedger(ctx, state, LAYOUT.pad + 664, y + 46);
  drawLegend(ctx, state);
}

/** One numbered pip per slip in the pull: filled in its kind's colour when that slip is found. */
function drawPips(ctx, state, x, y) {
  const slips = state.current;
  const box = Math.min(34, 500 / slips.length);
  ctx.textAlign = 'center';
  for (let i = 0; i < slips.length; i += 1) {
    const cx = x + 16 + i * box;
    const found = state.found.has(i);
    const meta = kindMeta(slips[i].kind);
    if (found) {
      fillCircle(ctx, cx, y, 13, meta.tint);
      ctx.fillStyle = '#241a10';
      ctx.font = '700 12px "Helvetica Neue", Arial, sans-serif';
      ctx.fillText(String(i + 1), cx, y + 4);
    } else {
      ctx.strokeStyle = '#b3a17c';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(cx, y, 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#8a7a5c';
      ctx.font = '700 12px "Helvetica Neue", Arial, sans-serif';
      ctx.fillText(String(i + 1), cx, y + 4);
    }
  }
  ctx.textAlign = 'left';
  ctx.fillStyle = '#8a7a5c';
  ctx.font = '400 13px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('each pip is a slip: it fills when that slip is proved', x + 16 + slips.length * box + 10, y + 5);
}

/** The running line in the footer, where the game tells the player what just happened. */
export function drawNotice(ctx, state) {
  if (!state.message) return;
  ctx.save();
  ctx.textAlign = 'right';
  ctx.fillStyle = '#6b5b42';
  ctx.font = '500 13px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText(trim(ctx, state.message, 400), LAYOUT.pad + 601, LAYOUT.footY + 26);
  ctx.restore();
}
function drawProofBook(ctx, state, x, y, w) {
  if (state.foundOrder.length === 0) {
    ctx.fillStyle = '#6b5b42';
    ctx.font = FONT.body;
    ctx.fillText('Nothing marked yet. The first print is on the left; the second was pulled later.', x, y + 22);
    ctx.fillText('Click a place where the two prints differ. Each mark is written here in words.', x, y + 46);
    return;
  }
  const shown = state.foundOrder.slice(-5);
  for (let i = 0; i < shown.length; i += 1) {
    const number = state.foundOrder.length - shown.length + i + 1;
    const slip = state.current[shown[i]];
    const meta = kindMeta(slip.kind);
    const ry = y + 18 + i * 27;
    fillCircle(ctx, x + 13, ry - 5, 11, meta.tint);
    ctx.fillStyle = '#241a10';
    ctx.font = '700 13px "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(number), x + 13, ry);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#241c12';
    ctx.font = '500 16px "Helvetica Neue", Arial, sans-serif';
    ctx.fillText(trim(ctx, slip.story, w - 108), x + 32, ry);
    ctx.fillStyle = '#7a6136';
    ctx.font = FONT.caps;
    ctx.fillText(meta.label, x + w - 6 - ctx.measureText(meta.label).width, ry);
  }
  if (state.foundOrder.length > shown.length) {
    ctx.fillStyle = '#8a7a5c';
    ctx.font = FONT.small;
    ctx.fillText(`and ${state.foundOrder.length - shown.length} earlier marks above`, x + 32, y + 18 + shown.length * 27);
  }
}

function drawLedger(ctx, state, x, y) {
  ctx.fillStyle = PAL.amber;
  ctx.font = FONT.caps;
  ctx.textAlign = 'left';
  ctx.fillText('WHAT IS STILL HIDING', x, y - 18);
  const total = state.kindsTotalNow();
  const left = state.kindsLeftNow();
  let i = 0;
  for (const [kind, count] of total) {
    const rest = left.get(kind) || 0;
    const meta = kindMeta(kind);
    const kx = x + (i % 2) * 178;
    const ky = y + 4 + Math.floor(i / 2) * 22;
    fillCircle(ctx, kx + 5, ky - 4, 5, rest > 0 ? meta.tint : '#3a332b');
    ctx.fillStyle = rest > 0 ? PAL.cream : '#5c5347';
    ctx.font = '400 13px "Helvetica Neue", Arial, sans-serif';
    ctx.fillText(meta.label, kx + 16, ky);
    ctx.fillStyle = rest > 0 ? meta.tint : '#5c5347';
    ctx.font = '700 13px "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${rest} / ${count}`, kx + 172, ky);
    ctx.textAlign = 'left';
    i += 1;
  }
  const ny = y + 12 + Math.ceil(i / 2) * 22;
  ctx.fillStyle = PAL.dim;
  ctx.font = FONT.small;
  ctx.fillText('A kind counts twice only if two are hidden.', x, ny);
  drawPullLadderSmall(ctx, state, x, ny + 26);
}

/** The three pulls as a row of chips under the ledger, each with its hour, slips and state. */
function drawPullLadderSmall(ctx, state, x, y) {
  for (let i = 0; i < PULLS.length; i += 1) {
    const cx = x + i * 190;
    const done = i < state.pull;
    const now = i === state.pull;
    fillRR(ctx, cx, y, 180, 44, 6, now ? '#3a2c1c' : done ? '#241d16' : '#1a1511');
    ctx.strokeStyle = now ? PAL.amber : done ? PAL.amberDim : '#2c2520';
    ctx.lineWidth = now ? 1.6 : 1;
    rr(ctx, cx, y, 180, 44, 6);
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = done ? PAL.good : now ? PAL.amber : '#6b6156';
    ctx.font = FONT.caps;
    ctx.fillText(`${PULLS[i].hour} ${PULLS[i].name}`, cx + 10, y + 17);
    ctx.fillStyle = done ? PAL.muted : now ? PAL.cream : '#6b6156';
    ctx.font = '400 12px "Helvetica Neue", Arial, sans-serif';
    ctx.fillText(done ? 'proved clean' : now ? `${state.remaining()} of ${PULLS[i].slips} still hiding` : `${PULLS[i].slips} slips, not yet pulled`, cx + 10, y + 34);
  }
}

function drawLegend(ctx, state) {
  const y = LAYOUT.h - 14;
  ctx.textAlign = 'left';
  let x = LAYOUT.pad + 16;
  for (const [key, what] of LEGEND) {
    ctx.fillStyle = PAL.amber;
    ctx.font = FONT.caps;
    ctx.fillText(key, x, y);
    x += ctx.measureText(key).width + 6;
    ctx.fillStyle = PAL.dim;
    ctx.font = '400 11px "Helvetica Neue", Arial, sans-serif';
    ctx.fillText(what, x, y);
    x += ctx.measureText(what).width + 15;
  }
  ctx.fillStyle = state.muted ? PAL.bad : PAL.dim;
  ctx.font = FONT.caps;
  ctx.textAlign = 'right';
  ctx.fillText(state.muted ? 'SOUND OFF' : 'SOUND ON', LAYOUT.w - LAYOUT.pad, y);
}

function trim(ctx, text, max) {
  if (ctx.measureText(text).width <= max) return text;
  let cut = text;
  while (cut.length > 8 && ctx.measureText(`${cut}\u2026`).width > max) cut = cut.slice(0, -2);
  return `${cut}\u2026`;
}

export function spotName(id) {
  return NAMES[id] || id;
}
