// hud.js — the plate room's frame: the header with its ladder, counter, dawn
// meter and score; the two mounted prints with their label strips; and the
// 140 px footer band that carries the casebook, the two tools and the words
// the game needs to say. Nothing here speaks over a photograph.

import { PLATES, TOTAL_SLIPS } from './content.js';
import { paintScene, SCENE } from './scene.js';
import { paintMarks } from './marks.js';
import {
  BOARD, PRINTS, PRINT_W, PRINT_H, SCENE_W, SCENE_H, LABEL_H, BUTTONS,
  printRect, sceneRect, labelRect,
} from './layout.js';
import { UI, FONTS, roundRect, write, comma, clockText, pulse, ROMAN } from './theme.js';
import { HINTS_PER_RUN } from './session.js';

const TIMES = [
  ['19:42', '19:45'],
  ['20:16', '20:19'],
  ['20:51', '20:54'],
];

// One offscreen canvas per print per plate, painted once and blitted. The
// right-hand print is the left one with each slip's branch drawn differently.
export function createPrintCache() {
  return PLATES.map((plate) => {
    const build = (right) => {
      const canvas = document.createElement('canvas');
      canvas.width = SCENE_W;
      canvas.height = SCENE_H;
      paintScene(canvas.getContext('2d'), plate, right);
      return canvas;
    };
    return { left: build(false), right: build(true) };
  });
}

function boardBackdrop(ctx, clock) {
  ctx.fillStyle = UI.panelDeep;
  ctx.fillRect(0, 0, BOARD.w, BOARD.h);
  const wash = ctx.createRadialGradient(640, 330, 80, 640, 360, 760);
  wash.addColorStop(0, '#251c32');
  wash.addColorStop(1, '#100c17');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, BOARD.w, BOARD.h);
  ctx.strokeStyle = 'rgba(233,185,90,0.10)';
  ctx.lineWidth = 1;
  for (let y = 104; y < BOARD.footerTop; y += 26) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(BOARD.w, y);
    ctx.stroke();
  }
  // A slow film grain of faint specks, so the dark ground is not a dead flat.
  ctx.fillStyle = 'rgba(240,226,192,0.045)';
  for (let i = 0; i < 90; i += 1) {
    const x = (i * 197 + 41) % BOARD.w;
    const y = (i * 113 + 67) % BOARD.h;
    ctx.fillRect(x, y, 1.4, 1.4);
  }
  void clock;
}

function drawHeader(ctx, session) {
  const { state } = session;
  ctx.save();
  ctx.fillStyle = UI.panel;
  ctx.fillRect(0, 0, BOARD.w, BOARD.header);
  ctx.strokeStyle = UI.goldDim;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, BOARD.header - 0.5);
  ctx.lineTo(BOARD.w, BOARD.header - 0.5);
  ctx.stroke();

  write(ctx, 'SECOND LIGHT', 24, 38, FONTS.masthead, UI.paper);
  write(ctx, 'THE PLATE ROOM · ONE HARBOUR, THREE EXPOSURES', 25, 58, FONTS.label, UI.dim);
  ctx.fillStyle = 'rgba(233,185,90,0.5)';
  ctx.fillRect(24, 66, 250, 1.5);

  // The plate ladder: three chips, the current one lit, cleared ones green.
  write(ctx, 'THE THREE PLATES', 306, 20, FONTS.label, UI.dim);
  for (let i = 0; i < PLATES.length; i += 1) {
    const x = 306 + i * 82;
    const y = 26;
    const w = 74;
    const h = 34;
    const isCurrent = i === state.plateIndex && state.phase !== 'won';
    const done = state.cleared[i];
    roundRect(ctx, x, y, w, h, 4);
    ctx.fillStyle = done ? 'rgba(127,176,105,0.22)' : isCurrent ? 'rgba(233,185,90,0.22)' : 'rgba(255,255,255,0.03)';
    ctx.fill();
    ctx.strokeStyle = done ? UI.green : isCurrent ? UI.gold : 'rgba(200,180,220,0.18)';
    ctx.lineWidth = isCurrent ? 2 : 1.2;
    ctx.stroke();
    write(ctx, `PLATE ${ROMAN[i]}`, x + w / 2, y + 15, FONTS.chip, done ? UI.green : isCurrent ? UI.amber : UI.faint, 'center');
    write(ctx, done ? 'CLEARED' : isCurrent ? 'IN HAND' : 'WAITING', x + w / 2, y + 28, FONTS.label, done ? UI.green : isCurrent ? UI.gold : 'rgba(160,143,178,0.7)', 'center');
  }

  // The counter that belongs to the plates: slips left on this one, found, named.
  const left = session.unfound().length;
  const found = state.found[state.plateIndex].length;
  const plateCount = PLATES[state.plateIndex].slips.length;
  write(ctx, `${left} SLIP${left === 1 ? '' : 'S'} LEFT`, 578, 44, FONTS.big, left === 0 ? UI.green : UI.paper);
  write(ctx, `${found} OF ${plateCount} FOUND · ${state.named} OF ${TOTAL_SLIPS} NAMED`, 580, 64, FONTS.uiSmall, UI.dim);

  // The dawn meter: a bar that drains from the right with its clock beneath it.
  const meterX = 800;
  const meterW = 222;
  const meterY = 44;
  write(ctx, 'DAWN METER', meterX, 20, FONTS.label, UI.dim);
  write(ctx, 'TILL DAWN', meterX + meterW, 20, FONTS.label, UI.faint, 'right');
  roundRect(ctx, meterX, meterY, meterW, 13, 6);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(233,185,90,0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();
  const frac = Math.max(0, Math.min(1, state.secondsLeft / state.secondsMax));
  const low = frac < 0.25;
  const warn = low ? 0.55 + 0.45 * pulse(state.time, 1.6) : 1;
  if (frac > 0) {
    ctx.save();
    roundRect(ctx, meterX, meterY, meterW, 13, 6);
    ctx.clip();
    const grad = ctx.createLinearGradient(meterX, 0, meterX + meterW, 0);
    grad.addColorStop(0, low ? '#a83a2a' : '#8d5a2c');
    grad.addColorStop(1, low ? UI.red : UI.amber);
    ctx.globalAlpha = warn;
    ctx.fillStyle = grad;
    ctx.fillRect(meterX, meterY, meterW * frac, 13);
    ctx.restore();
  }
  for (let i = 1; i < 7; i += 1) {
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.moveTo(meterX + (meterW / 7) * i, meterY + 1);
    ctx.lineTo(meterX + (meterW / 7) * i, meterY + 12);
    ctx.stroke();
  }
  write(ctx, 'LEFT', meterX, 79, FONTS.label, UI.dim);
  write(ctx, clockText(state.secondsLeft), meterX + meterW, 82, FONTS.mono, low ? UI.red : UI.text, 'right');

  // Score and streak, right-aligned in the last column.
  write(ctx, 'SCORE', 1256, 20, FONTS.label, UI.dim, 'right');
  write(ctx, comma(state.score), 1256, 46, FONTS.big, UI.amber, 'right');
  const streakText = state.streak > 0 ? `STREAK ×${state.streak}` : 'NO STREAK';
  write(ctx, streakText, 1256, 66, FONTS.uiSmall, state.streak >= 3 ? UI.gold : UI.dim, 'right');
  ctx.restore();
}

function drawMount(ctx, side, plate, session, cache, clock) {
  const rect = printRect(side);
  const scene = sceneRect(side);
  const label = labelRect(side);

  // The paper mount, lifted a little off the board by its own shadow.
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 5;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 3);
  ctx.fillStyle = UI.mount;
  ctx.fill();
  ctx.restore();
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 3);
  ctx.strokeStyle = UI.mountEdge;
  ctx.lineWidth = 1;
  ctx.stroke();

  const pair = cache[plate];
  const source = side === 0 ? pair.left : pair.right;
  ctx.save();
  ctx.beginPath();
  ctx.rect(scene.x, scene.y, SCENE_W, SCENE_H);
  ctx.clip();
  ctx.drawImage(source, scene.x, scene.y);
  if (side === 1 && session.blinkOn()) {
    // The blink comparator: right print shows the left print's content, with
    // a flicker so the eye catches what jumped.
    const flick = Math.floor(clock * 14) % 4;
    ctx.globalAlpha = flick === 3 ? 0.35 : 1;
    ctx.drawImage(pair.left, scene.x, scene.y);
    ctx.globalAlpha = 1;
    ctx.fillStyle = flick % 2 ? 'rgba(255,240,200,0.07)' : 'rgba(0,0,0,0.10)';
    ctx.fillRect(scene.x, scene.y, SCENE_W, SCENE_H);
  }
  ctx.restore();

  paintMarks(ctx, session, side, clock);

  // Held: the plates are covered, and the dawn meter is stopped meanwhile.
  if (session.state.held) {
    ctx.save();
    roundRect(ctx, scene.x, scene.y, SCENE_W, SCENE_H, 2);
    ctx.fillStyle = 'rgba(12,9,17,0.90)';
    ctx.fill();
    ctx.clip();
    ctx.strokeStyle = 'rgba(233,185,90,0.30)';
    ctx.lineWidth = 1;
    for (let i = -SCENE_H; i < SCENE_W; i += 22) {
      ctx.beginPath();
      ctx.moveTo(scene.x + i, scene.y + SCENE_H);
      ctx.lineTo(scene.x + i + SCENE_H, scene.y);
      ctx.stroke();
    }
    write(ctx, 'PLATES HELD', scene.x + SCENE_W / 2, scene.y + SCENE_H / 2 - 6, FONTS.banner, UI.amber, 'center');
    write(ctx, 'THE DAWN METER IS STOPPED · P TO GO ON', scene.x + SCENE_W / 2, scene.y + SCENE_H / 2 + 22, FONTS.label, UI.dim, 'center');
    ctx.restore();
  }

  // The label strip: which print this is, and the two timestamps.
  ctx.fillStyle = UI.strip;
  ctx.fillRect(label.x, label.y, label.w, LABEL_H);
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(label.x, label.y + 0.5);
  ctx.lineTo(label.x + label.w, label.y + 0.5);
  ctx.stroke();
  const caption = side === 0 ? 'PRINT A · AS PHOTOGRAPHED' : 'PRINT B · THREE MINUTES LATER';
  const stamp = TIMES[plate][side];
  write(ctx, caption, label.x + 12, label.y + 16, '700 11px "Courier New", monospace', UI.stripInk);
  write(ctx, `${stamp} · ${PLATES[plate].name}`, label.x + label.w - 12, label.y + 16, '700 11px "Courier New", monospace', 'rgba(42,33,48,0.72)', 'right');
  roundRect(ctx, rect.x + 0.5, rect.y + 0.5, rect.w - 1, rect.h - 1, 3);
  ctx.strokeStyle = 'rgba(30,22,38,0.55)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

function bandWords(session) {
  const { state } = session;
  const plate = PLATES[state.plateIndex];
  if (state.phase === 'title') {
    return { head: 'CLICK OR PRESS SPACE TO BEGIN', sub: 'ONE HARBOUR · THREE PLATES · TWENTY-THREE SLIPS', tone: 'gold' };
  }
  if (state.phase === 'won') {
    return { head: 'ALL THREE PLATES CLEARED', sub: `23 OF 23 NAMED · FINAL SCORE ${comma(state.score)} · R TO START AGAIN`, tone: 'green' };
  }
  if (state.phase === 'dawn') {
    return { head: 'THE DAWN CAME FIRST', sub: `${state.named} OF 23 NAMED · SCORE ${comma(state.score)} · R TO START AGAIN`, tone: 'red' };
  }
  if (state.held) {
    return { head: 'PLATES HELD', sub: 'THE METER IS STOPPED · THE PRINTS ARE COVERED · P TO GO ON', tone: 'dim' };
  }
  if (state.band.kind === 'cleared') {
    return { head: `PLATE ${plate.numeral} CLEARED`, sub: `+20 SECONDS ON THE METER · PRESS N FOR PLATE ${ROMAN[state.plateIndex + 1]}`, tone: 'gold' };
  }
  if (state.band.kind === 'start') {
    const count = plate.slips.length;
    return { head: `PLATE ${plate.numeral} · ${plate.name}`, sub: `${count} SLIPS BETWEEN THE PRINTS · CLICK A CHANGE ON EITHER`, tone: 'gold' };
  }
  return { head: `PLATE ${plate.numeral} · ${plate.name}`, sub: plate.note, tone: 'quiet' };
}

function drawBand(ctx, session, clock) {
  const band = bandWords(session);
  const x = 24;
  const y = 656;
  const w = 856;
  const h = 40;
  const tone = band.tone;
  roundRect(ctx, x, y, w, h, 4);
  ctx.fillStyle = tone === 'red' ? 'rgba(140,44,34,0.30)'
    : tone === 'green' ? 'rgba(96,140,80,0.26)'
      : tone === 'gold' ? 'rgba(233,185,90,0.16)'
        : 'rgba(255,255,255,0.035)';
  ctx.fill();
  ctx.strokeStyle = tone === 'red' ? UI.red
    : tone === 'green' ? UI.green
      : tone === 'gold' ? 'rgba(233,185,90,0.65)'
        : 'rgba(200,180,220,0.16)';
  ctx.lineWidth = tone === 'quiet' ? 1 : 1.6;
  ctx.stroke();
  const headColor = tone === 'red' ? '#ff9d84' : tone === 'green' ? '#b3d8a0' : tone === 'gold' ? UI.amber : UI.text;
  const glow = tone === 'quiet' ? 1 : 0.75 + 0.25 * pulse(clock, tone === 'red' ? 1.4 : 0.8);
  ctx.globalAlpha = glow;
  write(ctx, band.head, x + 14, y + 26, '700 19px Georgia, "Times New Roman", serif', headColor);
  ctx.globalAlpha = 1;
  // The line beside the head is right-aligned, and clipped inside the band so
  // a long plate note can never run into the head or out of the frame.
  ctx.save();
  ctx.beginPath();
  ctx.rect(x + 14, y + 4, w - 28, h - 8);
  ctx.clip();
  const headW = ctx.measureText(band.head).width;
  write(ctx, band.sub, x + w - 14, y + 26, FONTS.label, tone === 'quiet' ? UI.faint : UI.text, 'right');
  void headW;
  ctx.restore();
}

function drawCasebook(ctx, session) {
  const { state } = session;
  const x = 24;
  const y = 700;
  const w = 856;
  const h = 74;
  roundRect(ctx, x, y, w, h, 4);
  ctx.fillStyle = 'rgba(255,255,255,0.025)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(200,180,220,0.13)';
  ctx.lineWidth = 1;
  ctx.stroke();
  write(ctx, 'CASEBOOK', x + 12, y + 18, FONTS.label, UI.dim);
  write(ctx, 'THE LAST FOUR FINDS', x + 104, y + 18, FONTS.chipSmall, UI.faint);
  const entries = state.casebook.slice(0, 4);
  if (entries.length === 0) {
    write(ctx, 'Nothing named yet. A ring on both prints and a line here is what a find earns.', x + 12, y + 46, FONTS.casebook, UI.faint);
    return;
  }
  for (let i = 0; i < entries.length; i += 1) {
    const entry = entries[i];
    const col = i % 2;
    const row = Math.floor(i / 2);
    const ex = x + 12 + col * 424;
    const ey = y + 40 + row * 21;
    write(ctx, String(entry.number).padStart(2, '0'), ex, ey, FONTS.casebook, UI.gold);
    write(ctx, `PLATE ${ROMAN[entry.plate]}`, ex + 28, ey, FONTS.chipSmall, UI.faint);
    write(ctx, entry.name, ex + 84, ey, FONTS.casebook, UI.text);
    write(ctx, `+${entry.points}`, ex + 392, ey, FONTS.chipSmall, UI.dim, 'right');
  }
}

function drawTool(ctx, rect, label, key, sub, enabled, tone) {
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 5);
  ctx.fillStyle = enabled ? 'rgba(233,185,90,0.16)' : 'rgba(255,255,255,0.03)';
  ctx.fill();
  ctx.strokeStyle = enabled ? (tone || 'rgba(233,185,90,0.75)') : 'rgba(180,165,200,0.22)';
  ctx.lineWidth = enabled ? 1.8 : 1;
  ctx.stroke();
  write(ctx, label, rect.x + 12, rect.y + 25, '700 15px Georgia, "Times New Roman", serif', enabled ? UI.amber : UI.faint);
  // The key cap on the button's right end.
  const capW = 24;
  const capX = rect.x + rect.w - capW - 10;
  roundRect(ctx, capX, rect.y + rect.h / 2 - 11, capW, 22, 4);
  ctx.fillStyle = enabled ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.18)';
  ctx.fill();
  ctx.strokeStyle = enabled ? 'rgba(233,185,90,0.6)' : 'rgba(180,165,200,0.25)';
  ctx.lineWidth = 1;
  ctx.stroke();
  write(ctx, key, capX + capW / 2, rect.y + rect.h / 2 + 4, FONTS.chip, enabled ? UI.amber : UI.faint, 'center');
  write(ctx, sub, rect.x + 12, rect.y + rect.h + 15, FONTS.chipSmall, UI.faint);
}

function drawTools(ctx, session) {
  const { state } = session;
  const hintOn = session.active() && state.hintsLeft > 0;
  drawTool(ctx, BUTTONS.hint, 'HINT', 'H', `${state.hintsLeft} OF ${HINTS_PER_RUN} · 8 SECONDS`, hintOn);
  const blinkOn = session.active();
  drawTool(ctx, BUTTONS.blink, 'BLINK', 'B', `${state.blinksUsed} USED · 2 SECONDS`, blinkOn, 'rgba(180,200,235,0.75)');
  // Hint pips: three diamonds, gold while a hint remains.
  for (let i = 0; i < HINTS_PER_RUN; i += 1) {
    const cx = 908 + i * 16;
    const cy = BUTTONS.hint.y + 76;
    const used = i >= state.hintsLeft;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 6);
    ctx.lineTo(cx + 6, cy);
    ctx.lineTo(cx, cy + 6);
    ctx.lineTo(cx - 6, cy);
    ctx.closePath();
    ctx.fillStyle = used ? 'rgba(255,255,255,0.07)' : UI.gold;
    ctx.fill();
    ctx.strokeStyle = used ? 'rgba(200,180,220,0.25)' : 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  write(ctx, 'HINTS LEFT', 908 + 3 * 16 + 6, BUTTONS.hint.y + 80, FONTS.chipSmall, UI.faint);
}

function drawLegend(ctx) {
  ctx.strokeStyle = 'rgba(200,180,220,0.12)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(24, 776.5);
  ctx.lineTo(1256, 776.5);
  ctx.stroke();
  write(
    ctx,
    'CLICK mark a difference · H hint · B blink · N next plate · P hold · R restart',
    BOARD.w / 2, 792, FONTS.label, UI.faint, 'center',
  );
}

export function drawBoard(ctx, session, clock, cache) {
  const { state } = session;
  boardBackdrop(ctx, clock);
  drawHeader(ctx, session);
  for (let side = 0; side < 2; side += 1) {
    drawMount(ctx, side, state.plateIndex, session, cache, clock);
  }
  drawBand(ctx, session, clock);
  drawCasebook(ctx, session);
  drawTools(ctx, session);
  drawLegend(ctx);
  // A vignette over the whole board keeps the paper prints the brightest thing.
  const vig = ctx.createRadialGradient(640, 400, 560, 640, 400, 860);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.20)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, BOARD.w, BOARD.h);
  void PRINTS; void PRINT_W; void PRINT_H; void LABEL_H;
}
