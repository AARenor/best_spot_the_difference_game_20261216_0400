// HUD: the frame around the prints, painted once per board.
//
// An 88 px header (the title and the casebook's name, the plate ladder, the big
// slips-left counter, the dawn meter and the clock, the score and the streak),
// the two prints with their cream mounts and stamped labels, and the footer band
// with the casebook, the two tools and the keyboard legend. The title card, the
// cleared-plate card and both endings speak in that footer band too, so the two
// prints are never covered: every still of this game shows the pictures.

import { PLATES, TOTAL_SLIPS, changesOf } from './content.js';
import { BOARD_H, BOARD_W, CASEBOOK, FOOT_Y, HEAD_H, LEGEND_Y, MOUNT, PRINT_H, PRINT_W, PRINTS, SCENE_H, SCENE_W, TOOLS } from './layout.js';
import { CREAM, GOLD, INK, letter, box, disc, widthOf } from './theme.js';
import { PHASES, blinking, foundSet, plateOf, slipsLeft, slipsOf } from './session.js';
import { drawBurst, drawFindRing, drawGain, drawHintRing, drawMiss } from './marks.js';
import { paintScene } from './scene.js';

const DESK = '#0f0c19';
const PANEL = '#221a35';
const DIM = 'rgba(247,236,214,';

function clockText(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

function paintHeader(ctx, session) {
  ctx.fillStyle = PANEL;
  ctx.fillRect(0, 0, BOARD_W, HEAD_H);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, HEAD_H - 2, BOARD_W, 2);

  letter(ctx, 'SECOND LIGHT', 24, 42, { size: 34, color: CREAM, tracking: 0.02 });
  letter(ctx, 'THE HARBOUR CASEBOOK', 24, 62, { size: 14, color: GOLD, tracking: 0.08 });
  letter(ctx, `${TOTAL_SLIPS} SLIPS · 3 PLATES`, 24, 80, { size: 13, color: DIM + '0.72)', tracking: 0.04 });

  const plate = plateOf(session);
  for (let i = 0; i < PLATES.length; i += 1) {
    const x = 330 + i * 104;
    const here = i === session.plate;
    const done = session.found[i].size === PLATES[i].slips.length;
    box(ctx, x, 20, 96, 48, here ? GOLD : done ? '#3d6b57' : '#2b2340', here ? GOLD : '#4a3d63', 2);
    letter(ctx, `PLATE ${PLATES[i].numeral}`, x + 48, 40, { size: 16, color: here ? INK : CREAM, align: 'center', tracking: 0.02 });
    letter(ctx, done ? 'CLEARED' : `${PLATES[i].slips.length} SLIPS`, x + 48, 60, { size: 13, color: here ? '#4a3a12' : DIM + '0.72)', align: 'center' });
  }

  const left = slipsLeft(session);
  letter(ctx, left === 1 ? 'SLIP LEFT' : 'SLIPS LEFT', 684, 34, { size: 15, color: DIM + '0.85)', tracking: 0.1 });
  letter(ctx, String(left), 684, 80, { size: 52, color: left === 1 ? GOLD : CREAM });
  letter(ctx, `${foundSet(session).size} OF ${slipsOf(session).length} FOUND`, 734, 50, { size: 16, color: CREAM });
  letter(ctx, `${session.foundTotal}/${TOTAL_SLIPS} NAMED`, 734, 74, { size: 14, color: DIM + '0.55)' });

  const share = Math.max(0, Math.min(1, session.seconds / session.secondsAtStart));
  const barX = 872;
  letter(ctx, 'DAWN IN', barX, 28, { size: 13, color: DIM + '0.72)', tracking: 0.14 });
  letter(ctx, clockText(session.seconds), barX + 196, 32, { size: 26, color: share < 0.25 ? '#ff6f5e' : CREAM, align: 'right' });
  box(ctx, barX - 2, 38, 200, 18, DESK, '#4a3d63', 2);
  ctx.fillStyle = share < 0.25 ? '#e8443f' : share < 0.55 ? '#f2a72e' : GOLD;
  ctx.fillRect(barX, 40, Math.round(196 * share), 14);
  if (session.phase === PHASES.HELD) {
    box(ctx, barX - 2, 62, 200, 20, DESK, GOLD, 1.6);
    letter(ctx, 'PLATES HELD · P TO RUN ON', barX + 98, 76, { size: 12, color: GOLD, align: 'center', tracking: 0.04 });
  }

  letter(ctx, 'SCORE', 1092, 28, { size: 13, color: DIM + '0.72)', tracking: 0.14 });
  letter(ctx, session.score.toLocaleString('en-US'), 1256, 58, { size: 32, color: CREAM, align: 'right' });
  letter(ctx, `STREAK ${session.streak} · BEST ${session.bestStreak}`, 1256, 79, { size: 13, color: DIM + '0.68)', align: 'right' });
}

function paintPrint(ctx, session, index) {
  const print = PRINTS[index];
  const plate = plateOf(session);
  const found = foundSet(session);
  const blinkingNow = blinking(session);
  box(ctx, print.x - 5, print.y - 5, PRINT_W + 10, PRINT_H + 10, '#3a2f4d', '#4d3f66', 2);
  box(ctx, print.x, print.y, PRINT_W, PRINT_H, CREAM, INK, 2);
  ctx.save();
  ctx.beginPath();
  ctx.rect(print.x + MOUNT, print.y + MOUNT, SCENE_W, SCENE_H);
  ctx.clip();
  ctx.translate(print.x + MOUNT, print.y + MOUNT);
  const changes = index === 0 || blinkingNow ? new Set() : changesOf(plate);
  paintScene(ctx, plate, changes);
  for (const slip of slipsOf(session)) {
    if (!found.has(slip.key)) continue;
    const order = session.casebook.find((entry) => entry.key === slip.key);
    drawFindRing(ctx, { x: slip.x, y: slip.y, r: slip.r }, order ? order.number : 1, 1);
  }
  if (session.hint) drawHintRing(ctx, session.hint, session.elapsed);
  if (session.burst && session.burst.age < 0.5) drawBurst(ctx, session.burst.x, session.burst.y, session.burst.age);
  if (session.missMark) drawMiss(ctx, session.missMark.x, session.missMark.y, session.missMark.age);
  ctx.restore();

  const stamp = print.letter === 'A' ? plate.stamp : addMinutes(plate.stamp, 3);
  letter(ctx, `PRINT ${print.letter}`, print.x + 4, print.y + PRINT_H - 8, { size: 14, color: DIM + '0.78)', tracking: 0.1 });
  letter(ctx, print.caption, print.x + PRINT_W - 4, print.y + PRINT_H - 8, { size: 14, color: DIM + '0.78)', align: 'right', tracking: 0.04 });
  letter(ctx, stamp, print.x + PRINT_W / 2, print.y + PRINT_H - 8, { size: 13, color: DIM + '0.5)', align: 'center' });

  if (session.burst && index === 0 && session.burst.age < 0.85) {
    drawGain(ctx, print.x + MOUNT + session.burst.x, print.y + MOUNT + session.burst.y, `+${session.burst.points}`, session.burst.age);
  }
}

function addMinutes(stamp, minutes) {
  const [hh, mm] = stamp.split(':').map(Number);
  const total = hh * 60 + mm + minutes;
  return `${String(Math.floor(total / 60) % 24).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

function paintCasebook(ctx, session) {
  letter(ctx, 'CASEBOOK', CASEBOOK.x, CASEBOOK.y + 20, { size: 15, color: GOLD, tracking: 0.16 });
  letter(ctx, 'THE LAST FOUR FINDS', CASEBOOK.x + 132, CASEBOOK.y + 20, { size: 12, color: DIM + '0.55)', tracking: 0.08 });
  const rows = session.casebook.slice(0, 4);
  if (rows.length === 0) {
    letter(ctx, 'NO SLIP NAMED YET · CLICK A CHANGE ON EITHER PRINT', CASEBOOK.x, CASEBOOK.y + 48, { size: 15, color: DIM + '0.5)' });
    return;
  }
  rows.forEach((entry, i) => {
    const y = CASEBOOK.y + 42 + i * 21;
    disc(ctx, CASEBOOK.x + 11, y - 4, 11, GOLD, INK, 1.8);
    letter(ctx, String(entry.number), CASEBOOK.x + 11, y - 3, { size: 14, color: INK, align: 'center', baseline: 'middle' });
    letter(ctx, `PLATE ${PLATES[entry.plate].numeral}`, CASEBOOK.x + 28, y + 1, { size: 12, color: DIM + '0.6)', tracking: 0.04 });
    letter(ctx, entry.name, CASEBOOK.x + 96, y + 1, { size: 15, color: CREAM });
    letter(ctx, entry.kind, CASEBOOK.x + 380, y + 1, { size: 12, color: DIM + '0.45)' });
  });
}

function paintTools(ctx, session) {
  for (const tool of TOOLS) {
    const live = tool.id !== 'hint' || session.hintsLeft > 0;
    box(ctx, tool.x, tool.y, tool.w, tool.h, live ? '#2f2646' : '#221c33', live ? '#5a4a78' : '#3a3050', 2);
    letter(ctx, tool.label, tool.x + tool.w / 2, tool.y + 25, { size: 17, color: live ? CREAM : DIM + '0.35)', align: 'center', tracking: 0.04 });
  }
  letter(ctx, 'HINTS', 900, 750, { size: 12, color: DIM + '0.65)', tracking: 0.1 });
  for (let i = 0; i < 3; i += 1) disc(ctx, 950 + i * 16, 747, 6, i < session.hintsLeft ? GOLD : '#3a3050', INK, 1.4);
  letter(ctx, 'BLINKS', 1052, 750, { size: 12, color: DIM + '0.65)', tracking: 0.1 });
  letter(ctx, String(session.blinks), 1106, 751, { size: 15, color: CREAM });

  const keys = [['CLICK', 'mark a difference'], ['H', 'hint'], ['B', 'blink'], ['N', 'next plate'], ['P', 'hold'], ['R', 'restart']];
  let at = 900;
  for (const [key, what] of keys) {
    const w = widthOf(ctx, key, 13, 0.06) + 14;
    box(ctx, at, LEGEND_Y - 4, w, 22, DESK, '#4a3d63', 1.4);
    letter(ctx, key, at + w / 2, LEGEND_Y + 12, { size: 13, color: GOLD, align: 'center', tracking: 0.06 });
    at += w + 5;
    letter(ctx, what, at, LEGEND_Y + 12, { size: 13, color: DIM + '0.6)' });
    at += widthOf(ctx, what, 13) + 10;
  }
}

/** The title, the cleared card and both endings, spoken across the footer band. */
function paintBand(ctx, session) {
  if (session.phase === PHASES.HUNT || session.phase === PHASES.HELD) {
    paintCasebook(ctx, session);
    paintTools(ctx, session);
    return;
  }
  const top = FOOT_Y + 2;
  box(ctx, 24, top, BOARD_W - 48, 122, PANEL, GOLD, 2);
  if (session.phase === PHASES.TITLE) {
    letter(ctx, 'SECOND LIGHT', 50, top + 42, { size: 40, color: CREAM, tracking: 0.04 });
    letter(ctx, 'A SPOT THE DIFFERENCE CASEBOOK IN THREE PLATES', 50, top + 66, { size: 15, color: GOLD, tracking: 0.1 });
    letter(ctx, 'The harbour was photographed three times between dusk and dawn. Between each pair of', 50, top + 92, { size: 16, color: DIM + '0.85)' });
    letter(ctx, 'prints things were moved: mark each one on either print before the light goes.', 50, top + 112, { size: 16, color: DIM + '0.85)' });
    letter(ctx, 'CLICK OR PRESS SPACE', 1256, top + 50, { size: 25, color: GOLD, align: 'right', tracking: 0.06 });
    letter(ctx, 'TO OPEN THE FIRST PLATE', 1256, top + 76, { size: 16, color: DIM + '0.75)', align: 'right', tracking: 0.08 });
    letter(ctx, `${TOTAL_SLIPS} SLIPS · THREE PRINTS`, 1256, top + 104, { size: 14, color: DIM + '0.55)', align: 'right' });
    return;
  }
  if (session.phase === PHASES.CLEARED) {
    letter(ctx, `PLATE ${plateOf(session).numeral} CLEARED`, 50, top + 44, { size: 38, color: GOLD, tracking: 0.06 });
    letter(ctx, `EVERY SLIP ON THIS PRINT NAMED · +20 SECONDS OF DAWN`, 50, top + 74, { size: 16, color: CREAM });
    letter(ctx, `SCORE ${session.score.toLocaleString('en-US')} · STREAK ${session.streak}`, 50, top + 100, { size: 15, color: DIM + '0.7)' });
    letter(ctx, 'THE NEXT PRINT IS WAITING', 1256, top + 54, { size: 22, color: CREAM, align: 'right' });
    letter(ctx, 'PRESS N OR SPACE TO OPEN IT', 1256, top + 84, { size: 16, color: GOLD, align: 'right' });
    return;
  }
  if (session.phase === PHASES.WON) {
    letter(ctx, 'ALL THREE PLATES CLEARED', 50, top + 44, { size: 38, color: GOLD, tracking: 0.06 });
    letter(ctx, `${session.foundTotal} OF ${TOTAL_SLIPS} SLIPS NAMED · BEST STREAK ${session.bestStreak} · ${session.blinks} COMPARISONS`, 50, top + 74, { size: 16, color: CREAM });
    letter(ctx, 'PRESS R TO WORK THE PLATES AGAIN', 50, top + 100, { size: 15, color: DIM + '0.72)' });
    letter(ctx, `FINAL SCORE ${session.score.toLocaleString('en-US')}`, 1256, top + 62, { size: 32, color: GOLD, align: 'right' });
    return;
  }
  letter(ctx, 'THE DAWN CAME FIRST', 50, top + 44, { size: 38, color: '#ff6f5e', tracking: 0.06 });
  letter(ctx, `${session.foundTotal} OF ${TOTAL_SLIPS} SLIPS NAMED · PLATE ${plateOf(session).numeral}: ${foundSet(session).size} OF ${slipsOf(session).length}`, 50, top + 74, { size: 16, color: CREAM });
  letter(ctx, 'PRESS R TO TRY THE PLATES AGAIN', 50, top + 100, { size: 15, color: DIM + '0.72)' });
  letter(ctx, `SCORE ${session.score.toLocaleString('en-US')}`, 1256, top + 64, { size: 30, color: GOLD, align: 'right' });
}

/** Paint the whole board for `session` at the canvas's own 1280x800 pixel size. */
export function drawBoard(ctx, session) {
  ctx.fillStyle = DESK;
  ctx.fillRect(0, 0, BOARD_W, BOARD_H);
  paintHeader(ctx, session);
  paintPrint(ctx, session, 0);
  paintPrint(ctx, session, 1);
  ctx.fillStyle = '#171326';
  ctx.fillRect(0, FOOT_Y, BOARD_W, BOARD_H - FOOT_Y);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, FOOT_Y, BOARD_W, 2);
  paintBand(ctx, session);
  if (session.phase === PHASES.HUNT) {
    const share = Math.max(0, Math.min(1, session.seconds / session.secondsAtStart));
    ctx.fillStyle = DIM + '0.14)';
    ctx.fillRect(PRINTS[0].x, PRINTS[0].y - MOUNT - 6, PRINT_W, 3);
    ctx.fillStyle = share < 0.25 ? '#e8443f' : GOLD;
    ctx.fillRect(PRINTS[0].x, PRINTS[0].y - MOUNT - 6, PRINT_W * share, 3);
  }
}
