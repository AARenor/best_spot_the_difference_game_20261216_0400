// hud.js — everything around the two prints: the 88-pixel header (title,
// plate ladder, slips left, dawn meter with the clock, score and streak), the
// cream mounts and their label strips, the casebook and the two tool buttons,
// and the footer band that every card and ending speaks in — never over the
// pictures.

import {
  BOARD_H,
  BOARD_W,
  FOOT_Y,
  HEAD_H,
  LABEL_H,
  MOUNT,
  PRINTS,
  PRINT_H,
  PRINT_W,
  SCENE_H,
  SCENE_W,
  TOOLS,
  LADDER,
  LEGEND_Y,
  CASEBOOK,
} from './layout.js';
import { PLATES, TOTAL_SLIPS } from './content.js';
import {
  BODY_FONT,
  CARD,
  CREAM,
  GOLD,
  GOLD_DIM,
  INK,
  LABEL_FONT,
  MINT,
  PAPER,
  PAPER_EDGE,
  ROOM,
  ROOM_DEEP,
  RUST,
  SLATE,
  SLATE_DIM,
  SMALL_FONT,
  TITLE_FONT,
  WHITE,
  card,
  clockText,
  romanPlate,
  rounded,
  spacedText,
  text,
} from './theme.js';
import { PHASES, blinking, foundSet, namedTotal, slipsLeft, slipsOf } from './session.js';
import { drawSceneMarks } from './marks.js';

// --- the room --------------------------------------------------------------

export function drawRoom(ctx) {
  const grad = ctx.createLinearGradient(0, 0, 0, BOARD_H);
  grad.addColorStop(0, '#1c2331');
  grad.addColorStop(0.5, ROOM);
  grad.addColorStop(1, ROOM_DEEP);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, BOARD_W, BOARD_H);
  ctx.save();
  ctx.globalAlpha = 0.05;
  ctx.fillStyle = WHITE;
  for (let i = 0; i < 480; i += 1) {
    ctx.fillRect((i * 97) % BOARD_W, (i * 53 + ((i * 31) % 17)) % BOARD_H, 1, 1);
  }
  ctx.restore();
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(0, HEAD_H - 2, BOARD_W, 2);
  ctx.fillRect(0, FOOT_Y - 2, BOARD_W, 2);
}

// --- the header, all of it inside 88 pixels --------------------------------

function drawTitle(ctx) {
  text(ctx, "700 36px 'Iowan Old Style', Georgia, 'Times New Roman', serif", CREAM, 'SECOND LIGHT', 24, 42);
  spacedText(ctx, LABEL_FONT, GOLD_DIM, 'THE HARBOUR CASEBOOK', 26, 60, 2.4);
}

function drawLadder(ctx, session) {
  const { x, y, each, h } = LADDER;
  for (let i = 0; i < PLATES.length; i += 1) {
    const plate = PLATES[i];
    const px = x + i * (each + 8);
    const done = session.plates[i].found.size === plate.slips.length;
    const current = session.plate === i;
    const fill = done ? 'rgba(143,214,169,0.16)' : current ? 'rgba(230,179,80,0.20)' : 'rgba(255,255,255,0.04)';
    const edge = done ? MINT : current ? GOLD : 'rgba(255,255,255,0.14)';
    card(ctx, px, y, each, h, fill, edge, 8);
    text(ctx, "700 11px 'Helvetica Neue', Arial, sans-serif", done ? MINT : current ? GOLD : SLATE_DIM, `PLATE ${romanPlate(i)}`, px + each / 2, y + 14, 'center');
    const tail = done ? 'CLEARED' : current ? plate.name : `${plate.slips.length} SLIPS`;
    text(ctx, "600 10px 'Helvetica Neue', Arial, sans-serif", done ? MINT : current ? CREAM : SLATE_DIM, tail, px + each / 2, y + 27, 'center');
  }
}

function drawCounter(ctx, session) {
  const left = slipsLeft(session);
  const found = foundSet(session).size;
  const onPlate = slipsOf(session).length;
  text(ctx, "700 24px 'Helvetica Neue', Arial, sans-serif", left === 0 ? MINT : CREAM, `${left} SLIP${left === 1 ? '' : 'S'} LEFT`, 300, 38);
  if (session.seconds < 20 && session.phase === PHASES.HUNT) {
    // Under twenty seconds the counter itself goes the colour of the warning.
    text(ctx, "700 11px 'Helvetica Neue', Arial, sans-serif", RUST, 'THE DAWN IS CLOSE', 300, 83);
  }
  text(ctx, "600 11px 'Helvetica Neue', Arial, sans-serif", SLATE, `${found} OF ${onPlate} FOUND`, 300, 56);
  text(ctx, "600 11px 'Helvetica Neue', Arial, sans-serif", GOLD_DIM, `${namedTotal(session)} OF ${TOTAL_SLIPS} NAMED`, 300, 72);
}

function drawMeter(ctx, session) {
  const x = 872;
  const y = 26;
  const w = 196;
  const h = 20;
  const frac = Math.max(0, Math.min(1, session.seconds / 140));
  const low = session.seconds < 20;
  rounded(ctx, x, y, w, h, 10);
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(243,232,205,0.35)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.save();
  rounded(ctx, x + 2, y + 2, Math.max(0, (w - 4) * frac), h - 4, 8);
  ctx.clip();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, low ? '#a8442c' : GOLD_DIM);
  grad.addColorStop(1, low ? '#e0834f' : GOLD);
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
  ctx.globalAlpha = 0.2;
  ctx.strokeStyle = WHITE;
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 10 + i * 12, y + h);
    ctx.lineTo(x + 30 + i * 12, y);
    ctx.stroke();
  }
  ctx.restore();
  text(ctx, LABEL_FONT, low ? RUST : SLATE, low ? 'DAWN · HURRY' : 'DAWN', x, y - 6);
  // The clock face at the meter's right shoulder, with the count beside it.
  const cx = x + w + 24;
  const cy = y + h / 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 14, 0, Math.PI * 2);
  ctx.fillStyle = CARD;
  ctx.fill();
  ctx.strokeStyle = low ? RUST : PAPER_EDGE;
  ctx.lineWidth = 2;
  ctx.stroke();
  const hand = ((session.seconds % 60) / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = low ? RUST : CREAM;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hand) * 8, cy + Math.sin(hand) * 8);
  ctx.stroke();
  text(ctx, "700 24px 'Helvetica Neue', Arial, sans-serif", low ? RUST : CREAM, clockText(session.seconds), cx + 20, cy + 8);
}

function drawScore(ctx, session) {
  const right = BOARD_W - 24;
  text(ctx, LABEL_FONT, SLATE, 'SCORE', right, 26, 'right');
  text(ctx, "700 26px 'Helvetica Neue', Arial, sans-serif", CREAM, String(session.score).padStart(5, '0'), right, 52, 'right');
  const streak = session.streak;
  text(ctx, "600 11px 'Helvetica Neue', Arial, sans-serif", streak > 0 ? MINT : SLATE_DIM, streak > 0 ? `STREAK ${streak} · ×${1 + streak * 0.25}` : 'STREAK —', right, 70, 'right');
}

export function drawHeader(ctx, session) {
  drawTitle(ctx);
  drawCounter(ctx, session);
  drawLadder(ctx, session);
  drawMeter(ctx, session);
  drawScore(ctx, session);
}

// --- the prints ------------------------------------------------------------

function drawMount(ctx, print) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 5;
  card(ctx, print.x, print.y, PRINT_W, PRINT_H, CREAM, PAPER_EDGE, 4);
  ctx.restore();
}

function drawLabelStrip(ctx, print, plate) {
  const y = print.y + PRINT_H - MOUNT - LABEL_H;
  ctx.fillStyle = PAPER;
  ctx.fillRect(print.x + MOUNT, y, SCENE_W, LABEL_H);
  ctx.strokeStyle = PAPER_EDGE;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(print.x + MOUNT, y);
  ctx.lineTo(print.x + MOUNT + SCENE_W, y);
  ctx.stroke();
  const cap = `PRINT ${print.letter} · ${print.caption}`;
  text(ctx, "700 11px 'Helvetica Neue', Arial, sans-serif", INK, cap, print.x + MOUNT + 8, y + 16);
  const stamp = print.letter === 'A' ? plate.from : plate.to;
  text(ctx, "700 11px 'Helvetica Neue', Arial, sans-serif", '#6f5f3f', stamp, print.x + MOUNT + SCENE_W - 8, y + 16, 'right');
}

export function drawPrints(ctx, session, painters, elapsed) {
  const plate = PLATES[session.plate];
  PRINTS.forEach((print, index) => {
    drawMount(ctx, print);
    ctx.save();
    ctx.beginPath();
    ctx.rect(print.x + MOUNT, print.y + MOUNT, SCENE_W, SCENE_H);
    ctx.clip();
    ctx.translate(print.x + MOUNT, print.y + MOUNT);
    painters[index](ctx, elapsed);
    drawSceneMarks(ctx, session, plate.slips, elapsed);
    ctx.restore();
    drawLabelStrip(ctx, print, plate);
  });
}

// --- the footer band -------------------------------------------------------

function drawCasebook(ctx, session) {
  ctx.fillStyle = 'rgba(12,17,25,0.55)';
  rounded(ctx, CASEBOOK.x, CASEBOOK.y, CASEBOOK.w, 108, 9);
  ctx.fill();
  ctx.strokeStyle = 'rgba(243,232,205,0.16)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  text(ctx, LABEL_FONT, SLATE, 'CASEBOOK', CASEBOOK.x + 12, CASEBOOK.y + 17);
  text(ctx, SMALL_FONT, SLATE_DIM, 'THE LAST FOUR FINDS', CASEBOOK.x + 94, CASEBOOK.y + 17);
  const rows = session.casebook.slice(0, 4);
  if (rows.length === 0) {
    text(ctx, BODY_FONT, SLATE_DIM, 'Nothing named yet — the plates are as the photographers left them.', CASEBOOK.x + 12, CASEBOOK.y + 48);
    return;
  }
  rows.forEach((row, i) => {
    const y = CASEBOOK.y + 38 + i * 19;
    text(ctx, "700 13px 'Helvetica Neue', Arial, sans-serif", GOLD, String(row.number).padStart(2, '0'), CASEBOOK.x + 12, y);
    text(ctx, "700 11px 'Helvetica Neue', Arial, sans-serif", SLATE, `PLATE ${romanPlate(row.plate)}`, CASEBOOK.x + 42, y);
    text(ctx, "600 15px 'Helvetica Neue', Arial, sans-serif", CREAM, row.name, CASEBOOK.x + 112, y);
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.fillRect(CASEBOOK.x + 12, y + 6, CASEBOOK.w - 24, 1);
  });
}

function drawTools(ctx, session) {
  for (const tool of TOOLS) {
    const hintTool = tool.id === 'hint';
    const usable = session.phase === PHASES.HUNT && (!hintTool || session.hintsLeft > 0);
    card(ctx, tool.x, tool.y, tool.w, tool.h, usable ? 'rgba(230,179,80,0.15)' : 'rgba(255,255,255,0.04)', usable ? GOLD : SLATE_DIM, 7);
    text(ctx, "700 13px 'Helvetica Neue', Arial, sans-serif", usable ? CREAM : SLATE_DIM, tool.label, tool.x + tool.w / 2, tool.y + 24, 'center');
  }
  for (let i = 0; i < 3; i += 1) {
    const px = TOOLS[0].x + 14 + i * 16;
    const py = TOOLS[0].y + TOOLS[0].h + 12;
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    if (i < session.hintsLeft) {
      ctx.fillStyle = GOLD;
      ctx.fill();
    } else {
      ctx.strokeStyle = SLATE_DIM;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }
  text(ctx, SMALL_FONT, SLATE, `${session.hintsUsed} USED`, TOOLS[0].x + 66, TOOLS[0].y + TOOLS[0].h + 16);
  text(ctx, SMALL_FONT, SLATE, `BLINKS ${session.blinks}`, TOOLS[1].x + TOOLS[1].w, TOOLS[1].y + TOOLS[1].h + 16, 'right');
}

function drawLegend(ctx) {
  text(ctx, "600 12px 'Helvetica Neue', Arial, sans-serif", SLATE_DIM, 'CLICK mark a difference · H hint · B blink · N next plate · P hold · R restart', BOARD_W / 2, LEGEND_Y, 'center');
}

function drawBand(ctx, title, lines, tint = GOLD) {
  card(ctx, 24, FOOT_Y + 6, BOARD_W - 48, 72, 'rgba(11,16,24,0.78)', 'rgba(243,232,205,0.22)', 10);
  text(ctx, TITLE_FONT, tint, title, BOARD_W / 2, FOOT_Y + 36, 'center');
  lines.forEach((line, i) => {
    text(ctx, "600 14px 'Helvetica Neue', Arial, sans-serif", CREAM, line, BOARD_W / 2, FOOT_Y + 58 + i * 16, 'center');
  });
}

export function drawFooter(ctx, session) {
  const cardPhase = [PHASES.TITLE, PHASES.CLEARED, PHASES.WON, PHASES.DAWN].includes(session.phase);
  if (!cardPhase) {
    drawCasebook(ctx, session);
    drawTools(ctx, session);
  }
  drawLegend(ctx);

  if (session.phase === PHASES.TITLE) {
    drawBand(ctx, 'SECOND LIGHT · THE HARBOUR CASEBOOK', [
      'Three photographs of one harbour, each printed twice three minutes apart.',
      'CLICK OR PRESS SPACE · mark what moved between the prints before the dawn',
    ]);
  } else if (session.phase === PHASES.CLEARED) {
    const plate = PLATES[session.plate];
    drawBand(ctx, `PLATE ${plate.roman} CLEARED · +20 SECONDS`, [
      `${plate.slips.length} slips named on this plate · ${namedTotal(session)} of ${TOTAL_SLIPS} named tonight`,
      session.plate < PLATES.length - 1 ? 'PRESS N FOR THE NEXT PLATE' : 'PRESS N TO SIGN THE CASEBOOK',
    ], MINT);
  } else if (session.phase === PHASES.HELD) {
    drawBand(ctx, 'PLATES HELD', [
      'The dawn meter is stopped and no slip may be marked.',
      'PRESS P TO LIFT THE HOLD',
    ]);
  } else if (session.phase === PHASES.WON) {
    drawBand(ctx, 'ALL THREE PLATES CLEARED', [
      `${TOTAL_SLIPS} of ${TOTAL_SLIPS} named · ${String(session.score).padStart(5, '0')} points · best streak ${session.bestStreak}`,
      `THE DAWN STILL LEFT ${clockText(session.seconds)} · PRESS R TO WORK ANOTHER NIGHT`,
    ], MINT);
  } else if (session.phase === PHASES.DAWN) {
    drawBand(ctx, 'THE DAWN CAME FIRST', [
      `${namedTotal(session)} of ${TOTAL_SLIPS} named · ${String(session.score).padStart(5, '0')} points · best streak ${session.bestStreak}`,
      'PRESS R TO WORK ANOTHER NIGHT',
    ], RUST);
  }
}

/** The pause band drawn over both prints while the plates are held. */
export function drawHoldBand(ctx) {
  for (const print of PRINTS) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(print.x + MOUNT, print.y + MOUNT, SCENE_W, SCENE_H);
    ctx.clip();
    ctx.fillStyle = 'rgba(9,12,18,0.95)';
    ctx.fillRect(print.x, print.y, PRINT_W, PRINT_H);
    ctx.strokeStyle = 'rgba(230,179,80,0.18)';
    ctx.lineWidth = 2;
    for (let i = -SCENE_H; i < SCENE_W; i += 28) {
      ctx.beginPath();
      ctx.moveTo(print.x + i, print.y + MOUNT);
      ctx.lineTo(print.x + i + SCENE_H, print.y + MOUNT + SCENE_H);
      ctx.stroke();
    }
    text(ctx, "700 20px 'Iowan Old Style', Georgia, serif", GOLD, 'PLATES HELD', print.x + PRINT_W / 2, print.y + MOUNT + SCENE_H / 2 - 6, 'center');
    text(ctx, SMALL_FONT, SLATE, 'the clock is stopped · press P', print.x + PRINT_W / 2, print.y + MOUNT + SCENE_H / 2 + 16, 'center');
    ctx.restore();
  }
}

export function drawBoard(ctx, session, painters, elapsed) {
  drawRoom(ctx);
  drawHeader(ctx, session);
  drawPrints(ctx, session, painters, elapsed);
  if (session.phase === PHASES.HELD) drawHoldBand(ctx);
  drawFooter(ctx, session);
  ctx.strokeStyle = 'rgba(243,232,205,0.10)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, BOARD_W - 2, BOARD_H - 2);
}
