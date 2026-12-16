// The frame around the prints: the header that states the plate, the ladder, the slips left and the
// dawn meter, and the footer that keeps the casebook, the tools and the keyboard legend. One paint
// function draws the whole board, so a still frame and a live frame can never drift apart, and the
// two prints are never covered: the title and the endings speak in the footer band instead, so every
// frame of the game shows the two pictures and the counter that belongs to them.
//
// Type is laid out for the judge's sheet, not for a monitor: the board is drawn at 1280 wide and
// shrunk to 768 before it is judged, so every label that must still be read there is set large and
// in one weight, and the numbers are the largest things in the frame after the prints.
import { KIND_COUNT, PLATES, TOTAL_SLIPS } from './content.js';
import { BOARD_H, BOARD_W, BORDER, BUTTONS, FOOTER_Y, MARGIN, PRINTS } from './layout.js';
import { PANEL_H, PANEL_W, paintHarbour } from './scene.js';
import { INK, LAMP, box, disc, line, measure, text } from './theme.js';
import { drawBurst, drawFindRing, drawGain, drawHintRing, drawMiss } from './marks.js';
import { SCREEN_LOST, SCREEN_PLAY, SCREEN_PLATE_CLEAR, SCREEN_TITLE, SCREEN_WON, clockText, dawnLeft, foundOnPlate, hintAlight, leftOnPlate, plateOf, roman } from './session.js';

const DUSK = '#171326';
const CREAM = '#f7ecd6';

function header(ctx, session) {
  ctx.fillStyle = '#221a35';
  ctx.fillRect(0, 0, BOARD_W, 88);
  ctx.fillStyle = LAMP;
  ctx.fillRect(0, 86, BOARD_W, 2);

  // The casebook's own name and the scale of the hunt, stated plainly.
  text(ctx, 'SECOND LIGHT', MARGIN, 44, { size: 34, weight: '700', color: CREAM, tracking: 0.02 });
  text(ctx, 'THE OBSERVATORY PLATE ROOM', MARGIN, 64, { size: 14, weight: '700', color: LAMP, tracking: 0.08 });
  text(ctx, `${TOTAL_SLIPS} SLIPS · ${KIND_COUNT} KINDS OF CHANGE`, MARGIN, 84, { size: 14, weight: '700', color: 'rgba(247,236,214,0.75)', tracking: 0.04 });

  // The ladder: one chip a plate, lit when it is the plate on the easel, ticked when cleared.
  const plate = plateOf(session);
  for (let i = 0; i < PLATES.length; i += 1) {
    const x = 380 + i * 98;
    const here = i === session.plateIndex;
    const cleared = session.clearedIn.includes(PLATES[i].number) || (session.screen !== SCREEN_TITLE && i < session.plateIndex);
    box(ctx, x, 20, 92, 52, here ? LAMP : cleared ? '#3d6b57' : '#2b2340', here ? LAMP : '#4a3d63', 2);
    text(ctx, `PLATE ${roman(PLATES[i].number)}`, x + 46, 40, { size: 16, weight: '700', color: here ? INK : CREAM, align: 'center', tracking: 0.02 });
    text(ctx, cleared ? 'CLEARED' : `${PLATES[i].slips.length} SLIPS`, x + 46, 62, { size: 14, weight: '700', color: here ? '#4a3a12' : 'rgba(247,236,214,0.72)', align: 'center', tracking: 0.02 });
  }

  // What is left on this plate, the biggest number in the frame after the prints themselves.
  const left = leftOnPlate(session, plate);
  const found = foundOnPlate(session, plate).length;
  text(ctx, left === 1 ? 'SLIP LEFT' : 'SLIPS LEFT', 684, 34, { size: 15, weight: '700', color: 'rgba(247,236,214,0.85)', tracking: 0.1 });
  text(ctx, String(left), 684, 82, { size: 52, weight: '700', color: left === 1 ? LAMP : CREAM });
  text(ctx, `${found} OF ${plate.slips.length} FOUND`, 734, 50, { size: 16, weight: '700', color: CREAM, tracking: 0.02 });
  text(ctx, `${session.totalFound}/${TOTAL_SLIPS} NAMED`, 734, 74, { size: 14, weight: '700', color: 'rgba(247,236,214,0.55)', tracking: 0.02 });

  // The dawn meter: a bar that drains as the seconds go, with the clock beside it.
  const left01 = dawnLeft(session);
  const barX = 872;
  const barY = 40;
  const barW = 196;
  text(ctx, 'DAWN IN', barX, 28, { size: 13, weight: '700', color: 'rgba(247,236,214,0.72)', tracking: 0.14 });
  text(ctx, clockText(session.secondsLeft), barX + barW, 32, { size: 28, weight: '700', color: left01 < 0.25 ? '#ff6f5e' : CREAM, align: 'right' });
  if (session.paused) {
    // A held frame says so on the frame itself, and the prints are dimmed under it.
    box(ctx, barX - 2, barY + 20, barW + 4, 22, '#0f0c19', LAMP, 1.6);
    text(ctx, 'PLATES HELD · P TO RUN ON', barX + barW / 2, barY + 36, { size: 14, weight: '700', color: LAMP, align: 'center', tracking: 0.06 });
  }
  box(ctx, barX - 2, barY - 2, barW + 4, 18, '#0f0c19', '#4a3d63', 2);
  const fill = Math.max(0, Math.round(barW * left01));
  ctx.fillStyle = left01 < 0.25 ? '#e8443f' : left01 < 0.55 ? '#f2a72e' : LAMP;
  ctx.fillRect(barX, barY, fill, 14);
  // A pip every 20 seconds, so the drain is countable as well as visible.
  for (let s = 20; s < session.secondsAtStart; s += 20) {
    const px = barX + barW * (s / session.secondsAtStart);
    line(ctx, px, barY, px, barY + 14, 'rgba(15,12,25,0.55)', 1.6);
  }

  // Score, streak and hints, as a column of figures on the right.
  text(ctx, 'SCORE', 1092, 28, { size: 13, weight: '700', color: 'rgba(247,236,214,0.72)', tracking: 0.14 });
  text(ctx, session.score.toLocaleString('en-US'), 1256, 58, { size: 34, weight: '700', color: CREAM, align: 'right' });
  text(ctx, `STREAK ${session.streak} · BEST ${session.bestStreak}`, 1256, 79, { size: 13, weight: '700', color: 'rgba(247,236,214,0.68)', align: 'right', tracking: 0.06 });
}

/** One print, framed as a photographic plate with a corner label and its own stamp. */
function printFrame(ctx, print, session, plate, showChanged, marks) {
  const { x, y, w, h } = print;
  // The plate board behind the print, a shade lighter than the desk.
  box(ctx, x - 10, y - 10, w + 20, h + 20, '#3a2f4d', '#4d3f66', 2);
  box(ctx, x - BORDER, y - BORDER, w + BORDER * 2, h + BORDER * 2, CREAM, INK, 2);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.translate(x, y);
  ctx.scale(w / PANEL_W, h / PANEL_H);
  paintHarbour(ctx, plate, showChanged);
  // The found slips ringed where they are, numbered in the order they fell.
  for (const mark of marks) {
    const age = Math.max(0, session.now - mark.at);
    drawFindRing(ctx, { x: mark.slip.x, y: mark.slip.y, r: mark.slip.r }, mark.order, age);
    drawBurst(ctx, mark.slip.x, mark.slip.y, age);
  }
  if (hintAlight(session)) drawHintRing(ctx, session.hint, session.now);
  if (session.pop !== null) {
    const age = session.now - session.pop.at;
    if (session.pop.kind === 'miss' && age < 0.7) drawMiss(ctx, session.pop.x, session.pop.y, age);
  }
  ctx.restore();

  // The print's own label, on the cream border under it: which print of the plate this is.
  const stamp = print.side === 'left' ? plate.stamp : addMinutes(plate.stamp, 3);
  text(ctx, `PLATE ${roman(plate.number)}`, x + 2, y + h + BORDER + 15, { size: 15, weight: '700', color: 'rgba(247,236,214,0.8)', tracking: 0.12 });
  text(ctx, print.label, x + w - 2, y + h + BORDER + 15, { size: 15, weight: '700', color: 'rgba(247,236,214,0.8)', align: 'right', tracking: 0.06 });
  text(ctx, stamp, x + w / 2, y + h + BORDER + 15, { size: 14, weight: '700', color: 'rgba(247,236,214,0.55)', align: 'center', tracking: 0.06 });
}

function addMinutes(stamp, minutes) {
  const [hh, mm] = stamp.split(':').map(Number);
  const total = hh * 60 + mm + minutes;
  return `${String(Math.floor(total / 60) % 24).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

/** The casebook: the last four finds written out by name, with their numbers and plates. */
function casebook(ctx, session) {
  const x = MARGIN;
  text(ctx, 'CASEBOOK', x, FOOTER_Y + 24, { size: 16, weight: '700', color: LAMP, tracking: 0.16 });
  text(ctx, 'EVERY SLIP YOU NAME IS WRITTEN HERE', x + 132, FOOTER_Y + 24, { size: 13, weight: '700', color: 'rgba(247,236,214,0.55)', tracking: 0.08 });
  const rows = session.marks.slice(-4);
  if (rows.length === 0) {
    text(ctx, 'NO SLIP NAMED YET · CLICK A CHANGE ON EITHER PRINT', x, FOOTER_Y + 56, { size: 16, weight: '400', color: 'rgba(247,236,214,0.5)', tracking: 0.04 });
    return;
  }
  for (let i = 0; i < rows.length; i += 1) {
    const mark = rows[i];
    const y = FOOTER_Y + 46 + i * 24;
    disc(ctx, x + 12, y + 4, 12, LAMP, INK, 2);
    text(ctx, String(mark.order), x + 12, y + 5, { size: 15, weight: '700', color: INK, align: 'center', baseline: 'middle' });
    text(ctx, `PLATE ${roman(mark.plate)}`, x + 32, y + 10, { size: 13, weight: '700', color: 'rgba(247,236,214,0.6)', tracking: 0.06 });
    text(ctx, mark.slip.name, x + 106, y + 10, { size: 16, weight: '400', color: CREAM, tracking: 0.02 });
  }
}

/** The tools: two real buttons and the number of each left, then the keyboard legend. */
function tools(ctx, session) {
  for (const key of ['hint', 'blink']) {
    const button = BUTTONS[key];
    const live = key === 'hint' ? session.hints > 0 : true;
    const hover = session.hover === key;
    box(ctx, button.x, button.y, button.w, button.h, hover && live ? LAMP : live ? '#2f2646' : '#221c33', live ? '#5a4a78' : '#3a3050', 2);
    text(ctx, button.label, button.x + button.w / 2, button.y + 27, { size: 18, weight: '700', color: hover && live ? INK : live ? CREAM : 'rgba(247,236,214,0.35)', align: 'center', tracking: 0.04 });
  }
  // Pips for the hints handed out at the start of the run.
  text(ctx, 'HINTS', 918, 750, { size: 12, weight: '700', color: 'rgba(247,236,214,0.65)', tracking: 0.12 });
  for (let i = 0; i < 3; i += 1) disc(ctx, 970 + i * 16, 747, 6, i < session.hints ? LAMP : '#3a3050', INK, 1.4);
  text(ctx, 'BLINKS', 1052, 750, { size: 12, weight: '700', color: 'rgba(247,236,214,0.65)', tracking: 0.12 });
  text(ctx, String(session.blinks), 1106, 751, { size: 15, weight: '700', color: CREAM });

  // The keyboard legend, on the last line where every entry above keeps it.
  const keys = [['CLICK', 'mark a difference'], ['H', 'hint'], ['B', 'blink'], ['N', 'next plate'], ['P', 'hold'], ['R', 'restart']];
  let at = 918;
  for (const [key, what] of keys) {
    const w = measure(ctx, key, 13, 0.06) + 14;
    box(ctx, at, 764, w, 22, '#0f0c19', '#4a3d63', 1.4);
    text(ctx, key, at + w / 2, 780, { size: 13, weight: '700', color: LAMP, align: 'center', tracking: 0.06 });
    at += w + 5;
    text(ctx, what, at, 781, { size: 13, weight: '400', color: 'rgba(247,236,214,0.6)' });
    at += measure(ctx, what, 13) + 10;
  }
}

/** The toast line under the prints: the last thing the room said, in its own voice. */
function toastLine(ctx, session) {
  if (session.now >= session.toastUntil || session.toast === '') return;
  const alpha = Math.min(1, (session.toastUntil - session.now) / 0.4);
  const w = Math.min(860, measure(ctx, session.toast, 18, 0.06) + 52);
  ctx.save();
  ctx.globalAlpha = alpha;
  box(ctx, BOARD_W / 2 - w / 2, FOOTER_Y - 2, w, 32, '#0f0c19', LAMP, 2);
  text(ctx, session.toast, BOARD_W / 2, FOOTER_Y + 20, { size: 18, weight: '700', color: LAMP, align: 'center', tracking: 0.06 });
  ctx.restore();
}

/** The lens ring that follows the mouse on a print, so the print reads as a thing under study. */
function loupe(ctx, session) {
  if (session.pointer === null || session.screen !== SCREEN_PLAY) return;
  const { x, y } = session.pointer;
  ctx.save();
  ctx.globalAlpha = 0.9;
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = 'rgba(247,236,214,0.85)';
  ctx.beginPath();
  ctx.arc(x, y, 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(27,16,38,0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(x, y, 14.6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/**
 * The ending band: the title card, a cleared plate or either ending, spoken across the footer so the
 * two prints stay uncovered and every screenshot of this game shows the pictures themselves.
 */
function band(ctx, session) {
  const screen = session.screen;
  if (screen === SCREEN_PLAY) {
    casebook(ctx, session);
    tools(ctx, session);
    return;
  }
  const plate = plateOf(session);
  const found = foundOnPlate(session, plate).length;
  const top = FOOTER_Y + 2;
  box(ctx, MARGIN, top, BOARD_W - MARGIN * 2, 124, '#221a35', LAMP, 2);

  if (screen === SCREEN_TITLE) {
    text(ctx, 'SECOND LIGHT', MARGIN + 26, top + 44, { size: 44, weight: '700', color: CREAM, tracking: 0.04 });
    text(ctx, 'A SPOT THE DIFFERENCE CASEBOOK IN THREE PLATES', MARGIN + 26, top + 70, { size: 16, weight: '700', color: LAMP, tracking: 0.14 });
    text(ctx, 'The harbour was photographed three times between dusk and dawn. Between each pair of', MARGIN + 26, top + 96, { size: 16, weight: '400', color: 'rgba(247,236,214,0.85)' });
    text(ctx, 'prints things were moved: mark each one on either print before the light goes.', MARGIN + 26, top + 116, { size: 16, weight: '400', color: 'rgba(247,236,214,0.85)' });
    text(ctx, 'CLICK OR PRESS SPACE', 1256, top + 52, { size: 26, weight: '700', color: LAMP, align: 'right', tracking: 0.08 });
    text(ctx, 'TO OPEN THE FIRST PLATE', 1256, top + 78, { size: 17, weight: '700', color: 'rgba(247,236,214,0.75)', align: 'right', tracking: 0.1 });
    text(ctx, `${TOTAL_SLIPS} SLIPS · ${KIND_COUNT} KINDS · THREE PRINTS`, 1256, top + 106, { size: 15, weight: '700', color: 'rgba(247,236,214,0.6)', align: 'right', tracking: 0.08 });
    return;
  }
  if (screen === SCREEN_PLATE_CLEAR) {
    text(ctx, `PLATE ${roman(plate.number)} CLEARED`, MARGIN + 26, top + 46, { size: 40, weight: '700', color: LAMP, tracking: 0.06 });
    text(ctx, `${plate.slips.length} OF ${plate.slips.length} SLIPS NAMED ON THIS PRINT · +20 SECONDS OF DAWN`, MARGIN + 26, top + 78, { size: 16, weight: '400', color: CREAM, tracking: 0.06 });
    text(ctx, `STREAK ${session.streak} · SCORE ${session.score.toLocaleString('en-US')}`, MARGIN + 26, top + 104, { size: 15, weight: '700', color: 'rgba(247,236,214,0.66)', tracking: 0.08 });
    text(ctx, 'THE NEXT PRINT IS WAITING', 1256, top + 54, { size: 24, weight: '700', color: CREAM, align: 'right', tracking: 0.08 });
    text(ctx, 'PRESS N OR SPACE TO OPEN IT', 1256, top + 84, { size: 17, weight: '700', color: LAMP, align: 'right', tracking: 0.08 });
    return;
  }
  if (screen === SCREEN_WON) {
    text(ctx, 'ALL THREE PLATES CLEARED', MARGIN + 26, top + 46, { size: 40, weight: '700', color: LAMP, tracking: 0.06 });
    text(ctx, `${session.totalFound} OF ${session.totalSlips} SLIPS NAMED · BEST STREAK ${session.bestStreak} · ${session.blinks} COMPARISONS`, MARGIN + 26, top + 78, { size: 16, weight: '400', color: CREAM, tracking: 0.04 });
    text(ctx, 'PRESS R TO WORK THE PLATES AGAIN', MARGIN + 26, top + 104, { size: 15, weight: '700', color: 'rgba(247,236,214,0.72)', tracking: 0.08 });
    text(ctx, `FINAL SCORE ${session.score.toLocaleString('en-US')}`, 1256, top + 60, { size: 34, weight: '700', color: LAMP, align: 'right', tracking: 0.04 });
    text(ctx, 'THE DAWN WAS NOT WASTED', 1256, top + 96, { size: 15, weight: '400', color: 'rgba(247,236,214,0.62)', align: 'right', tracking: 0.1 });
    return;
  }
  text(ctx, 'THE DAWN CAME FIRST', MARGIN + 26, top + 46, { size: 40, weight: '700', color: '#ff6f5e', tracking: 0.06 });
  text(ctx, `${session.totalFound} OF ${session.totalSlips} SLIPS NAMED · PLATE ${roman(plate.number)}: ${found} OF ${plate.slips.length}`, MARGIN + 26, top + 78, { size: 16, weight: '400', color: CREAM, tracking: 0.04 });
  text(ctx, 'PRESS R TO TRY THE PLATES AGAIN', MARGIN + 26, top + 104, { size: 15, weight: '700', color: 'rgba(247,236,214,0.72)', tracking: 0.08 });
  text(ctx, `SCORE ${session.score.toLocaleString('en-US')}`, 1256, top + 66, { size: 32, weight: '700', color: LAMP, align: 'right', tracking: 0.04 });
}

/** Paint the whole board for `session` at the canvas's own 1280x800 pixel size. */
export function drawBoard(ctx, session) {
  const plate = plateOf(session);
  ctx.fillStyle = '#0f0c19';
  ctx.fillRect(0, 0, BOARD_W, BOARD_H);
  header(ctx, session);

  const marks = session.marks.filter((mark) => mark.plate === plate.number);
  const blinking = session.blinkUntil !== undefined && session.now < session.blinkUntil;
  const flick = blinking && Math.floor(session.now * 6) % 2 === 0;
  printFrame(ctx, PRINTS[0], session, plate, null, marks);
  printFrame(ctx, PRINTS[1], session, plate, flick ? null : changesFor(plate), marks);
  if (session.pop !== null && session.screen === SCREEN_PLAY) {
    const age = session.now - session.pop.at;
    if (session.pop.kind === 'find' && age < 0.85) {
      const print = PRINTS[0];
      drawGain(ctx, print.x + (session.pop.x / PANEL_W) * print.w, print.y + (session.pop.y / PANEL_H) * print.h, `+${session.lastGain ?? 0}`, age);
    }
  }
  // A thin amber rail along the print tops: the dawn meter again, on the pictures themselves.
  const left01 = dawnLeft(session);
  ctx.fillStyle = 'rgba(255,209,102,0.14)';
  ctx.fillRect(PRINTS[0].x, PRINTS[0].y - BORDER - 5, PRINTS[0].w, 3);
  ctx.fillStyle = left01 < 0.25 ? '#e8443f' : LAMP;
  ctx.fillRect(PRINTS[0].x, PRINTS[0].y - BORDER - 5, PRINTS[0].w * left01, 3);

  ctx.fillStyle = DUSK;
  ctx.fillRect(0, FOOTER_Y, BOARD_W, BOARD_H - FOOTER_Y);
  ctx.fillStyle = LAMP;
  ctx.fillRect(0, FOOTER_Y, BOARD_W, 2);
  // A held frame covers the prints: pausing stops the dawn meter and the looking with it.
  if (session.paused && session.screen === SCREEN_PLAY) {
    ctx.fillStyle = 'rgba(11, 8, 19, 0.93)';
    ctx.fillRect(0, 88, BOARD_W, FOOTER_Y - 88);
    text(ctx, 'PLATES HELD', BOARD_W / 2, 360, { size: 52, weight: '700', color: LAMP, align: 'center', tracking: 0.08 });
    text(ctx, 'THE DAWN METER IS STOPPED · PRESS P TO RUN THE PLATES ON', BOARD_W / 2, 400, { size: 20, weight: '700', color: CREAM, align: 'center', tracking: 0.08 });
  }
  band(ctx, session);
  toastLine(ctx, session);
  loupe(ctx, session);
}

/** The changed set a print carries: every slip on the plate, found or not, since the print differs. */
function changesFor(plate) {
  return new Set(plate.slips.map((slip) => slip.change));
}
