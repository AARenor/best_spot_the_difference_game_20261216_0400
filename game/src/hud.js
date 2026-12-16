// hud.js — the frame around the two prints: header, mounts, footer, bands.
//
// The board is drawn at 1280x800 with an 88 px header, two 592x553 prints and a
// 126 px footer. Nothing here changes the rules; every number comes from the
// session's snapshot and every rectangle from layout.js. Title, cleared and
// ending cards speak in the footer band, never over the photographs.

import { ROOM, LETTERS, spaced, INK } from './theme.js';
import { PLATES, SLIP_TOTAL } from './content.js';
import {
  BOARD,
  HEADER,
  PRINT,
  PRINTS,
  FOOTER,
  TOOLS,
  TOOL_PIPS,
  LEGEND,
  CASEBOOK,
  sceneRect,
} from './layout.js';
import { ringMark, burst, hintRing, missCross, blinkFilm, cursorRing } from './marks.js';

const GOLD = ROOM.gold;
const CHALK = ROOM.chalk;

function label(ctx, text, x, y, size, colour, font = LETTERS.mono, weight = '600', align = 'left') {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, x, y);
}

function smallCaps(ctx, text, x, y, size, gap, colour, align = 'left') {
  ctx.font = `600 ${size}px ${LETTERS.mono}`;
  ctx.fillStyle = colour;
  ctx.textBaseline = 'alphabetic';
  return spaced(ctx, text, x, y, gap, align);
}

function clockText(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function drawTitle(ctx) {
  ctx.save();
  ctx.font = `700 26px ${LETTERS.display}`;
  ctx.fillStyle = ROOM.paper;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('SECOND LIGHT', 26, 40);
  ctx.font = `600 9px ${LETTERS.mono}`;
  ctx.fillStyle = ROOM.brass;
  spaced(ctx, 'THE HARBOUR CASEBOOK', 28, 58, 2.2);
  ctx.fillStyle = ROOM.dim;
  spaced(ctx, 'THREE PLATES · 23 SLIPS', 28, 74, 1.4);
  ctx.restore();
}

function drawLadder(ctx, S) {
  const x0 = 290;
  const w = 96;
  const gap = 6;
  for (let i = 0; i < PLATES.length; i += 1) {
    const x = x0 + i * (w + gap);
    const done = S.found[i].length === PLATES[i].slips.length;
    const current = i === S.plate;
    ctx.fillStyle = done ? 'rgba(127,192,138,0.13)' : current ? 'rgba(242,182,76,0.14)' : 'rgba(255,255,255,0.03)';
    ctx.fillRect(x, 14, w, 44);
    ctx.strokeStyle = done ? ROOM.green : current ? GOLD : ROOM.edge;
    ctx.lineWidth = current ? 2 : 1;
    ctx.strokeRect(x + 0.5, 14.5, w - 1, 43);
    ctx.textAlign = 'center';
    ctx.font = `700 16px ${LETTERS.display}`;
    ctx.fillStyle = done ? ROOM.green : current ? ROOM.brassLit : ROOM.dim;
    ctx.fillText(`PLATE ${PLATES[i].numeral}`, x + w / 2, 36);
    ctx.font = `600 9px ${LETTERS.mono}`;
    ctx.fillStyle = done ? ROOM.green : current ? GOLD : ROOM.dim;
    const tag = done ? 'CLEARED' : !current ? 'SEALED' : S.phase === 'title' ? 'READY' : S.phase === 'held' ? 'HELD' : 'HUNTING';
    spaced(ctx, tag, x + w / 2, 50, 1.4, 'center');
    ctx.textAlign = 'left';
  }
}

function drawCounter(ctx, S, snap) {
  const x = 612;
  ctx.font = `700 46px ${LETTERS.display}`;
  ctx.fillStyle = snap.slipsLeft === 0 ? ROOM.green : CHALK;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(String(snap.slipsLeft), x, 52);
  const nw = ctx.measureText(String(snap.slipsLeft)).width;
  ctx.font = `700 17px ${LETTERS.mono}`;
  ctx.fillStyle = ROOM.brass;
  spaced(ctx, 'SLIPS LEFT', x + nw + 12, 50, 1.6);
  const m = PLATES[S.plate].slips.length;
  ctx.font = `600 11px ${LETTERS.mono}`;
  ctx.fillStyle = ROOM.muted;
  ctx.fillText(`${snap.foundPerPlate[S.plate]} OF ${m} FOUND`, x + 2, 71);
  ctx.fillStyle = GOLD;
  ctx.fillText(`${snap.named} OF ${SLIP_TOTAL} NAMED`, x + 96, 71);
  // A tiny slip tracker strip under the count.
  const total = m;
  const cell = 8;
  for (let i = 0; i < total; i += 1) {
    const on = i < snap.foundPerPlate[S.plate];
    ctx.fillStyle = on ? GOLD : 'rgba(255,255,255,0.14)';
    ctx.fillRect(x + i * (cell + 3), 77, cell, 3);
  }
}

function drawScore(ctx, snap) {
  const x = 868;
  ctx.textAlign = 'left';
  ctx.font = `600 9px ${LETTERS.mono}`;
  ctx.fillStyle = ROOM.muted;
  spaced(ctx, 'SCORE', x, 26, 2);
  ctx.font = `700 27px ${LETTERS.display}`;
  ctx.fillStyle = CHALK;
  ctx.fillText(snap.score.toLocaleString('en-US'), x, 53);
  ctx.font = `600 11px ${LETTERS.mono}`;
  ctx.fillStyle = snap.streak > 1 ? GOLD : ROOM.muted;
  ctx.fillText(`STREAK ×${snap.streak}`, x, 71);
  ctx.fillStyle = ROOM.dim;
  ctx.fillText(`BEST ×${snap.bestStreak}`, x + 96, 71);
}

function drawMeter(ctx, S, snap) {
  const x = 1044;
  const w = 208;
  ctx.font = `600 9px ${LETTERS.mono}`;
  ctx.fillStyle = ROOM.muted;
  spaced(ctx, 'DAWN', x, 26, 2);
  ctx.textAlign = 'right';
  ctx.font = `700 17px ${LETTERS.mono}`;
  const low = snap.clock <= 25;
  ctx.fillStyle = low ? ROOM.red : CHALK;
  ctx.fillText(clockText(snap.clock), x + w, 28);
  ctx.textAlign = 'left';
  // The trough.
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(x, 36, w, 15);
  const capacity = 120 + 20 * S.plate + (snap.phase === 'cleared' ? 20 : 0);
  const k = Math.max(0, Math.min(1, snap.clock / capacity));
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  if (low) {
    grad.addColorStop(0, '#a8322f');
    grad.addColorStop(1, '#e0564a');
  } else {
    grad.addColorStop(0, '#c9a15a');
    grad.addColorStop(0.6, '#f2b64c');
    grad.addColorStop(1, '#ffe0a0');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(x, 36, w * k, 15);
  // Twenty-second ticks.
  for (let t = 20; t < capacity; t += 20) {
    const tx = x + (w * t) / capacity;
    ctx.fillStyle = 'rgba(13,10,18,0.45)';
    ctx.fillRect(tx, 36, 1.4, 15);
  }
  ctx.strokeStyle = ROOM.edge;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, 36.5, w - 1, 14);
  ctx.font = `600 9px ${LETTERS.mono}`;
  ctx.fillStyle = ROOM.dim;
  ctx.fillText('120 s + 20 A PLATE', x, 70);
  ctx.textAlign = 'right';
  ctx.fillStyle = ROOM.muted;
  const running = S.phase === 'hunt' ? 'DRAINING' : S.phase === 'held' ? 'PLATES HELD' : 'STOPPED';
  ctx.fillText(running, x + w, 70);
  ctx.textAlign = 'left';
}

function drawHeader(ctx, S, snap) {
  ctx.fillStyle = ROOM.panel;
  ctx.fillRect(HEADER.x, HEADER.y, HEADER.w, HEADER.h);
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  ctx.fillRect(0, 0, HEADER.w, 30);
  ctx.fillStyle = ROOM.edge;
  ctx.fillRect(0, HEADER.h - 2, HEADER.w, 2);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, HEADER.h - 2, HEADER.w, 0.6);
  // Brass rules between the blocks.
  for (const rx of [276, 596, 848, 1030]) {
    ctx.fillStyle = 'rgba(201,161,90,0.16)';
    ctx.fillRect(rx, 18, 1, 54);
  }
  drawTitle(ctx);
  drawLadder(ctx, S);
  drawCounter(ctx, S, snap);
  drawScore(ctx, snap);
  drawMeter(ctx, S, snap);
}

// The cream mount, the painted scene and the label strip under it.
function drawMount(ctx, i) {
  const p = PRINTS[i];
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = ROOM.paper;
  ctx.fillRect(p.x, p.y, PRINT.w, PRINT.h);
  ctx.restore();
  ctx.strokeStyle = ROOM.paperEdge;
  ctx.lineWidth = 1;
  ctx.strokeRect(p.x + 0.5, p.y + 0.5, PRINT.w - 1, PRINT.h - 1);
  const s = sceneRect(i);
  ctx.strokeStyle = 'rgba(22,15,28,0.55)';
  ctx.lineWidth = 1;
  ctx.strokeRect(s.x - 0.5, s.y - 0.5, s.w + 1, s.h + 1);
}

function drawPrintLabel(ctx, i, plate) {
  const p = PRINTS[i];
  const y = p.y + PRINT.h - 20;
  const later = i === 1;
  ctx.font = `700 11px ${LETTERS.mono}`;
  ctx.fillStyle = INK;
  ctx.textAlign = 'left';
  ctx.fillText(p.tag, p.x + 12, y);
  const w = ctx.measureText(p.tag).width;
  ctx.font = `600 9px ${LETTERS.mono}`;
  ctx.fillStyle = '#5a4a35';
  ctx.fillText(`· ${p.caption}`, p.x + 12 + w + 4, y);
  // Which plate this mount holds, named in the middle of its strip.
  ctx.textAlign = 'center';
  ctx.font = `700 9px ${LETTERS.mono}`;
  ctx.fillStyle = '#7a6242';
  spaced(ctx, `PLATE ${plate.numeral} · ${plate.exposure}`, p.x + PRINT.w / 2, y, 1.4, 'center');
  // Timestamp: three minutes later on print B.
  const [hh, mm] = plate.stamp.split(':').map(Number);
  const stamp = later ? `${String(hh).padStart(2, '0')}:${String(mm + 3).padStart(2, '0')}` : plate.stamp;
  ctx.textAlign = 'right';
  ctx.font = `700 11px ${LETTERS.mono}`;
  ctx.fillStyle = '#403526';
  ctx.fillText(stamp, p.x + PRINT.w - 12, y);
  ctx.textAlign = 'left';
}

function drawMarks(ctx, S, plates, at, hover, session) {
  const found = S.found;
  for (let i = 0; i < 2; i += 1) {
    const s = sceneRect(i);
    ctx.save();
    ctx.beginPath();
    ctx.rect(s.x, s.y, s.w, s.h);
    ctx.clip();
    ctx.translate(s.x, s.y);
    const rows = found[S.plate];
    const times = S.foundAt ? S.foundAt[S.plate] : [];
    for (let k = 0; k < rows.length; k += 1) {
      const index = rows[k];
      const slip = PLATES[S.plate].slips[index];
      const born = times[k] === undefined ? 0 : times[k];
      ringMark(ctx, slip.x, slip.y, numberFor(S.plate, index), at, born);
      burst(ctx, slip.x, slip.y, at, born);
    }
    const hint = session && session.hintSlip ? session.hintSlip() : null;
    if (hint) {
      const slip = PLATES[S.plate].slips[hint.slip];
      hintRing(ctx, slip.x, slip.y, at);
    }
    if (S.lastMiss && S.lastMiss.plate === S.plate) {
      const born = S.lastMiss.at;
      if (at - born < 1) missCross(ctx, S.lastMiss.x, S.lastMiss.y, at, born);
    }
    if (hover && hover.print === i) cursorRing(ctx, hover.sx, hover.sy, at);
    ctx.restore();
  }
}

// Slip numbers run 1..23 across the plates; this mirrors session.slipNumber.
function numberFor(plate, index) {
  let n = 1;
  for (let p = 0; p < plate; p += 1) n += PLATES[p].slips.length;
  return n + index;
}

function drawPrints(ctx, session, plates, at, hover) {
  const S = session.state;
  const blink = session.blinking();
  for (let i = 0; i < 2; i += 1) {
    drawMount(ctx, i);
    const s = sceneRect(i);
    // Print B holds the print A image while the comparator blinks.
    const src = i === 1 && blink ? plates.left : i === 0 ? plates.left : plates.right;
    ctx.drawImage(src, s.x, s.y, s.w, s.h);
    if (i === 1 && blink) {
      ctx.save();
      ctx.translate(s.x, s.y);
      blinkFilm(ctx, at);
      ctx.restore();
    }
    drawPrintLabel(ctx, i, PLATES[S.plate]);
    if (i === 1 && blink) {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = 'rgba(232,244,255,0.85)';
      ctx.fillRect(10, 10, 118, 20);
      ctx.fillStyle = '#0d1a26';
      ctx.font = `700 10px ${LETTERS.mono}`;
      ctx.fillText('BLINK · SAME MINUTE', 16, 24);
      ctx.restore();
    }
  }
  // Plates held: the prints are covered so a pause never buys a look.
  if (S.phase === 'held') {
    ctx.save();
    ctx.fillStyle = 'rgba(13,10,18,0.9)';
    for (let i = 0; i < 2; i += 1) {
      const p = PRINTS[i];
      ctx.fillRect(p.x, p.y, PRINT.w, PRINT.h);
    }
    ctx.textAlign = 'center';
    ctx.font = `700 24px ${LETTERS.display}`;
    ctx.fillStyle = ROOM.brassLit;
    spaced(ctx, 'PLATES HELD', BOARD.w / 2, 420, 6, 'center');
    ctx.font = `600 11px ${LETTERS.mono}`;
    ctx.fillStyle = ROOM.muted;
    spaced(ctx, 'THE DAWN METER IS STOPPED · P TO GO ON', BOARD.w / 2, 446, 1.6, 'center');
    ctx.textAlign = 'left';
    ctx.restore();
  }
}

function drawCasebook(ctx, S) {
  smallCaps(ctx, 'CASEBOOK', CASEBOOK.x, CASEBOOK.y + 10, 10, 2.4, ROOM.brass);
  ctx.font = `600 9px ${LETTERS.mono}`;
  ctx.fillStyle = ROOM.dim;
  ctx.textAlign = 'right';
  ctx.fillText('THE LAST FOUR FINDS', CASEBOOK.x + CASEBOOK.w, CASEBOOK.y + 10);
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(201,161,90,0.25)';
  ctx.fillRect(CASEBOOK.x, CASEBOOK.y + 17, CASEBOOK.w, 1);
  const rows = S.casebook.slice(-CASEBOOK.rows);
  if (!rows.length) {
    ctx.font = `400 11px ${LETTERS.mono}`;
    ctx.fillStyle = ROOM.dim;
    ctx.fillText('Nothing named yet. A ring on both prints writes the name here.', CASEBOOK.x, CASEBOOK.y + 42);
    return;
  }
  for (let r = 0; r < rows.length; r += 1) {
    const e = rows[r];
    const y = CASEBOOK.y + 38 + r * CASEBOOK.rowH;
    const fresh = r === rows.length - 1;
    if (fresh) {
      ctx.fillStyle = 'rgba(242,182,76,0.1)';
      ctx.fillRect(CASEBOOK.x - 6, y - 13, CASEBOOK.w + 8, 18);
    }
    ctx.font = `700 12px ${LETTERS.mono}`;
    ctx.fillStyle = fresh ? GOLD : ROOM.brass;
    ctx.fillText(String(e.number).padStart(2, '0'), CASEBOOK.x, y);
    ctx.font = `600 11px ${LETTERS.mono}`;
    ctx.fillStyle = fresh ? ROOM.paper : ROOM.muted;
    ctx.fillText(`PLATE ${e.plate}`, CASEBOOK.x + 26, y);
    ctx.font = `400 13px ${LETTERS.mono}`;
    ctx.fillStyle = fresh ? ROOM.paper : '#c3b6d2';
    ctx.fillText(e.name, CASEBOOK.x + 96, y);
    ctx.textAlign = 'right';
    ctx.font = `700 11px ${LETTERS.mono}`;
    ctx.fillStyle = fresh ? GOLD : ROOM.dim;
    ctx.fillText(`+${e.gain}`, CASEBOOK.x + CASEBOOK.w - 46, y);
    ctx.textAlign = 'left';
  }
}

function toolButton(ctx, rect, title, keycap, sub, enabled, lit) {
  ctx.fillStyle = enabled ? (lit ? 'rgba(242,182,76,0.2)' : 'rgba(255,255,255,0.06)') : 'rgba(255,255,255,0.025)';
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  ctx.strokeStyle = enabled ? (lit ? GOLD : ROOM.edge) : 'rgba(58,46,76,0.55)';
  ctx.lineWidth = enabled ? 1.4 : 1;
  ctx.strokeRect(rect.x + 0.5, rect.y + 0.5, rect.w - 1, rect.h - 1);
  ctx.textAlign = 'left';
  ctx.font = `700 13px ${LETTERS.mono}`;
  ctx.fillStyle = enabled ? ROOM.paper : ROOM.dim;
  ctx.fillText(title, rect.x + 12, rect.y + 17);
  ctx.font = `700 10px ${LETTERS.mono}`;
  ctx.fillStyle = enabled ? GOLD : ROOM.dim;
  ctx.fillText(keycap, rect.x + 12, rect.y + 31);
  ctx.textAlign = 'right';
  ctx.font = `600 10px ${LETTERS.mono}`;
  ctx.fillStyle = enabled ? ROOM.muted : ROOM.dim;
  ctx.fillText(sub, rect.x + rect.w - 12, rect.y + 25);
  ctx.textAlign = 'left';
}

function drawTools(ctx, session, snap) {
  const S = session.state;
  const live = S.phase === 'hunt';
  toolButton(ctx, TOOLS.hint, 'HINT', '[H]', `−8 S · ${snap.hintsLeft} LEFT`, live && snap.hintsLeft > 0, Boolean(S.hint));
  toolButton(ctx, TOOLS.blink, 'BLINK', '[B]', '−2 S · FLICK BACK', live, session.blinking());
  // Hint pips: three brass pips, spent ones hollow.
  for (let i = 0; i < 3; i += 1) {
    const x = TOOL_PIPS.x + i * TOOL_PIPS.gap;
    ctx.beginPath();
    ctx.arc(x, TOOL_PIPS.y, TOOL_PIPS.r, 0, Math.PI * 2);
    if (i < snap.hintsLeft) {
      ctx.fillStyle = GOLD;
      ctx.fill();
    } else {
      ctx.strokeStyle = ROOM.dim;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }
  ctx.font = `600 9px ${LETTERS.mono}`;
  ctx.fillStyle = ROOM.dim;
  ctx.fillText('HINTS', TOOL_PIPS.x + 60, TOOL_PIPS.y + 3);
  ctx.textAlign = 'right';
  ctx.fillStyle = ROOM.muted;
  ctx.fillText(`BLINKS USED ${snap.blinkUsed}`, TOOLS.blink.x + TOOLS.blink.w - 12, TOOL_PIPS.y + 3);
  ctx.textAlign = 'left';
}

function drawLegend(ctx) {
  ctx.font = `400 10px ${LETTERS.mono}`;
  ctx.fillStyle = ROOM.dim;
  const parts = [
    ['CLICK', 'mark a difference'],
    ['H', 'hint'],
    ['B', 'blink'],
    ['N', 'next plate'],
    ['P', 'hold'],
    ['R', 'restart'],
  ];
  let x = LEGEND.x;
  for (let i = 0; i < parts.length; i += 1) {
    if (i > 0) {
      ctx.font = `400 10px ${LETTERS.mono}`;
      ctx.fillStyle = 'rgba(141,127,160,0.4)';
      ctx.fillText('·', x, LEGEND.y);
      x += 10;
    }
    ctx.font = `700 10px ${LETTERS.mono}`;
    ctx.fillStyle = ROOM.brass;
    ctx.fillText(parts[i][0], x, LEGEND.y);
    x += ctx.measureText(parts[i][0]).width + 6;
    ctx.font = `400 10px ${LETTERS.mono}`;
    ctx.fillStyle = ROOM.muted;
    ctx.fillText(parts[i][1], x, LEGEND.y);
    x += ctx.measureText(parts[i][1]).width + 12;
  }
}

// The band in the footer that speaks each card: title, plate cleared, win, dawn.
function drawBand(ctx, S, snap, at) {
  const x = CASEBOOK.x;
  const y = CASEBOOK.y;
  const w = CASEBOOK.w;
  const pulse = 0.6 + 0.4 * Math.sin(at * 2.6);
  ctx.save();
  ctx.textAlign = 'left';
  if (S.phase === 'title') {
    smallCaps(ctx, 'A CASEBOOK IN THREE PLATES', x, y + 9, 10, 2.4, ROOM.brass);
    ctx.font = `700 30px ${LETTERS.display}`;
    ctx.fillStyle = ROOM.paper;
    ctx.fillText('SECOND LIGHT', x, y + 46);
    ctx.font = `400 13px ${LETTERS.mono}`;
    ctx.fillStyle = '#c6b8d4';
    ctx.fillText('One harbour, photographed twice a plate, three minutes apart.', x, y + 68);
    ctx.fillText('Mark what moved on either print before the dawn meter empties.', x, y + 86);
    ctx.font = `700 13px ${LETTERS.mono}`;
    ctx.fillStyle = `rgba(242,182,76,${0.55 + 0.45 * pulse})`;
    spaced(ctx, 'CLICK OR PRESS SPACE', x, y + 104, 2.4);
    ctx.font = `600 10px ${LETTERS.mono}`;
    ctx.fillStyle = ROOM.muted;
    ctx.textAlign = 'right';
    ctx.fillText('7 · 8 · 8 SLIPS · 23 NAMED · 120 S', x + w, y + 104);
    ctx.textAlign = 'left';
  } else if (S.phase === 'cleared') {
    const plate = PLATES[S.plate];
    smallCaps(ctx, `PLATE ${plate.numeral} CLEARED`, x, y + 9, 10, 2.4, ROOM.green);
    ctx.font = `700 28px ${LETTERS.display}`;
    ctx.fillStyle = ROOM.paper;
    ctx.fillText(`PLATE ${plate.numeral} CLEARED — ALL ${plate.slips.length} SLIPS NAMED`, x, y + 44);
    ctx.font = `400 13px ${LETTERS.mono}`;
    ctx.fillStyle = '#c6b8d4';
    const next = PLATES[S.plate + 1];
    ctx.fillText(`+20 seconds to the dawn meter. Next: plate ${next.numeral}, ${next.exposure.toLowerCase()}.`, x, y + 66);
    ctx.font = `700 13px ${LETTERS.mono}`;
    ctx.fillStyle = `rgba(242,182,76,${0.55 + 0.45 * pulse})`;
    spaced(ctx, 'PRESS N FOR THE NEXT PLATE', x, y + 100, 2.4);
    ctx.textAlign = 'right';
    ctx.font = `700 13px ${LETTERS.mono}`;
    ctx.fillStyle = ROOM.brass;
    ctx.fillText(`SCORE ${snap.score.toLocaleString('en-US')}`, x + w, y + 100);
    ctx.textAlign = 'left';
  } else if (S.phase === 'won') {
    smallCaps(ctx, 'THE CASEBOOK CLOSES', x, y + 9, 10, 2.4, GOLD);
    ctx.font = `700 30px ${LETTERS.display}`;
    ctx.fillStyle = GOLD;
    ctx.fillText('ALL THREE PLATES CLEARED', x, y + 44);
    ctx.font = `400 13px ${LETTERS.mono}`;
    ctx.fillStyle = '#e8dcc6';
    ctx.fillText(`23 of 23 slips named · best streak ×${snap.bestStreak} · ${snap.hintsUsed} hints · ${snap.blinkUsed} blinks`, x, y + 66);
    ctx.font = `700 16px ${LETTERS.mono}`;
    ctx.fillStyle = ROOM.paper;
    ctx.fillText(`FINAL SCORE ${snap.score.toLocaleString('en-US')}`, x, y + 98);
    ctx.font = `700 12px ${LETTERS.mono}`;
    ctx.fillStyle = ROOM.brass;
    ctx.fillText('R TO START THE CASE AGAIN', x + 260, y + 98);
  } else if (S.phase === 'lost') {
    smallCaps(ctx, 'THE DAWN ARRIVED', x, y + 9, 10, 2.4, ROOM.red);
    ctx.font = `700 30px ${LETTERS.display}`;
    ctx.fillStyle = ROOM.red;
    ctx.fillText('THE DAWN CAME FIRST', x, y + 44);
    ctx.font = `400 13px ${LETTERS.mono}`;
    ctx.fillStyle = '#e8dcc6';
    ctx.fillText(`${snap.named} of 23 slips named before the light went · score ${snap.score.toLocaleString('en-US')}`, x, y + 66);
    ctx.font = `700 13px ${LETTERS.mono}`;
    ctx.fillStyle = `rgba(242,182,76,${0.55 + 0.45 * pulse})`;
    spaced(ctx, 'R TO TRY THE PLATES AGAIN', x, y + 100, 2.4);
  }
  ctx.restore();
}

export function drawFrame(ctx, view) {
  const { S, snap, plates, at, hover } = view;
  const session = view.session; // session.js wrapper for derived state
  ctx.clearRect(0, 0, BOARD.w, BOARD.h);
  // Board ground with a faint vignette.
  ctx.fillStyle = ROOM.board;
  ctx.fillRect(0, 0, BOARD.w, BOARD.h);
  const vig = ctx.createRadialGradient(BOARD.w / 2, 400, 240, BOARD.w / 2, 400, 780);
  vig.addColorStop(0, 'rgba(58,42,76,0.18)');
  vig.addColorStop(1, 'rgba(0,0,0,0.5)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, BOARD.w, BOARD.h);
  drawHeader(ctx, S, snap);
  drawPrints(ctx, session, plates, at, hover);
  // Footer slab.
  ctx.fillStyle = ROOM.panel;
  ctx.fillRect(FOOTER.x, FOOTER.y, FOOTER.w, FOOTER.h);
  ctx.strokeStyle = ROOM.edge;
  ctx.lineWidth = 1;
  ctx.strokeRect(FOOTER.x + 0.5, FOOTER.y + 0.5, FOOTER.w - 1, FOOTER.h - 1);
  ctx.fillStyle = 'rgba(201,161,90,0.2)';
  ctx.fillRect(FOOTER.x, FOOTER.y, FOOTER.w, 1);
  if (S.phase === 'hunt' || S.phase === 'held') {
    drawCasebook(ctx, S);
  } else {
    drawBand(ctx, S, snap, at);
  }
  drawTools(ctx, session, snap);
  drawLegend(ctx);
  drawMarks(ctx, S, plates, at, hover, session);
}

// Exported for the test harness and the stager: which tool a board point hits.
export function toolAt(x, y) {
  if (x >= TOOLS.hint.x && x < TOOLS.hint.x + TOOLS.hint.w && y >= TOOLS.hint.y && y < TOOLS.hint.y + TOOLS.hint.h) return 'hint';
  if (x >= TOOLS.blink.x && x < TOOLS.blink.x + TOOLS.blink.w && y >= TOOLS.blink.y && y < TOOLS.blink.y + TOOLS.blink.h) return 'blink';
  return null;
}
