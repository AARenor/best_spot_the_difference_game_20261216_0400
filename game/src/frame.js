// The Twin Glasshouse - the fixed frame: header cards, captions, the two plates, the message band and
// the slip ledger. Drawing only; the game state is never touched.
import { KINDS, SHORT } from './puzzle.js';

export const BOARD_W = 1024, BOARD_H = 640;
export const PLATE_W = 480, PLATE_H = 360;
export const PLATE_AX = 16, PLATE_BX = 528, PLATE_Y = 106;
export const SCENE_W = 480, SCENE_H = 360, PLATE_SCALE = 1;

const INK = '#1d2a24', SOFT = '#6d6353', RED = '#d9452a', AMBER = '#d99b32';
const CREAM = '#fbf6e6', FACE = '#fffdf4', EDGE = '#c3ad84', DARK = '#8d7c58', SAND = '#e3d2ae';
const SERIF = "Georgia, 'Iowan Old Style', 'Times New Roman', serif";
const SANS = "system-ui, -apple-system, 'Segoe UI', Helvetica, sans-serif";
const PLATES = [[0, PLATE_AX], [1, PLATE_BX]];

export function clockText(seconds) {
  const n = Number(seconds);
  const t = Math.max(0, Math.ceil(Number.isFinite(n) ? n : 0));
  return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
}

// Board pixel -> scene pixel on one plate. plateX may be a plate origin or a plate index.
export function scenePoint(boardX, boardY, plateX) {
  const origin = plateX === 0 || plateX === 1 ? (plateX ? PLATE_BX : PLATE_AX) : plateX;
  const lx = (boardX - origin) / PLATE_SCALE, ly = (boardY - PLATE_Y) / PLATE_SCALE;
  if (lx < 0 || ly < 0 || lx > SCENE_W || ly > SCENE_H) return null;
  return { x: lx, y: ly };
}

export function plateXOf(sceneX, index) {
  return (index ? PLATE_BX : PLATE_AX) + sceneX * PLATE_SCALE;
}

function rr(ctx, x, y, w, h, r) {
  const k = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + k, y);
  ctx.arcTo(x + w, y, x + w, y + h, k);
  ctx.arcTo(x + w, y + h, x, y + h, k);
  ctx.arcTo(x, y + h, x, y, k);
  ctx.arcTo(x, y, x + w, y, k);
  ctx.closePath();
}

// Everything drawn on a plate is clipped to it, so a ring near the edge cannot spill onto the sand.
function clipPlate(ctx, k) {
  ctx.beginPath();
  ctx.rect(k ? PLATE_BX : PLATE_AX, PLATE_Y, PLATE_W, PLATE_H);
  ctx.clip();
}

function card(ctx, x, y, w, h, fill, radius) {
  const r = radius == null ? 10 : radius;
  ctx.save();
  ctx.shadowColor = 'rgba(58, 42, 20, 0.18)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = fill || CREAM;
  rr(ctx, x, y, w, h, r);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = EDGE;
  ctx.lineWidth = 1.5;
  rr(ctx, x, y, w, h, r);
  ctx.stroke();
  ctx.strokeStyle = DARK;
  ctx.globalAlpha = 0.4;
  ctx.lineWidth = 1;
  rr(ctx, x + 4, y + 4, w - 8, h - 8, Math.max(2, r - 3));
  ctx.stroke();
  ctx.globalAlpha = 1;
}

// Shrink a line until it fits its band, then - only if the floor is still too wide - lose the tail.
// Every label in the frame goes through here, so nothing can run into a neighbour or off the board.
function fitText(ctx, str, maxW, size, min, weight, family) {
  let text = String(str);
  let s = Math.max(min, size);
  ctx.font = weight + ' ' + s + 'px ' + family;
  while (ctx.measureText(text).width > maxW && s > min) {
    s = Math.max(min, s - 0.5);
    ctx.font = weight + ' ' + s + 'px ' + family;
  }
  if (ctx.measureText(text).width > maxW && text.length > 4) {
    while (ctx.measureText(text + '\u2026').width > maxW && text.length > 4) text = text.slice(0, -1);
    text += '\u2026';
  }
  return { text, font: weight + ' ' + s + 'px ' + family };
}

function label(ctx, str, x, y, o) {
  const fit = fitText(ctx, str, o.maxW || 400, o.size || 13, o.min || 9, o.weight || '600', o.family || SANS);
  ctx.font = fit.font;
  ctx.fillStyle = o.color || INK;
  ctx.textAlign = o.align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(fit.text, x, y);
}

// The ledger's kind word is the one-word form the puzzle exports for exactly this narrow cell
// ("gone", "paint", "move", "grow", "tilt", "swap"), because at 13px five of the six full labels run
// past the 102px cell with at least one place, and three of them (Removed, Repainted, Swapped) run
// past it in every place. The full label, lowercased, is the fallback for a kind with no short form,
// then the raw key.
function kindOf(slip) {
  const type = slip.type;
  let key = typeof type === 'string' ? type : '';
  if (typeof type === 'number' && KINDS && typeof KINDS === 'object') key = Object.keys(KINDS)[type] || '';
  let word = SHORT && key && typeof SHORT[key] === 'string' ? SHORT[key] : '';
  if (!word) {
    const entry = KINDS && key && typeof KINDS === 'object' ? KINDS[key] : null;
    if (entry && typeof entry === 'object' && entry.label) word = String(entry.label).toLowerCase();
  }
  if (!word && key) word = key.replace(/_/g, ' ');
  return word || 'slip';
}

// The bare place a slip stands on. The ledger prints it after the kind on one short line, and the
// pair had to lose its phrasing: "move · on the bench" measures 149.6px against the 102px cell, so
// the article went and only the bare place word is drawn.
function placeOf(slip) {
  const prop = (slip && slip.prop) || {};
  return prop.place || 'bench';
}

// The cell is one line of short kind and bare place, sized to fit the cell width.
function cellText(ctx, slip, x, cy, w, hh) {
  const place = placeOf(slip);
  if (!slip.found) {
    // An unmarked cell takes the same 13px size as a found one, so every cell in a row shares one
    // size: 13px reads "unmarked" at 64% of the 102.4px band, against 74% at 15px. Its weight stays
    // lighter than a found cell's on purpose, so an empty slot reads as empty rather than as a find.
    label(ctx, 'unmarked', x, cy + 4, { size: 13, min: 10, weight: '500', color: SOFT, maxW: w });
  } else if (!(hh >= 27)) {
    // Only reachable with eleven or more slips: one compact line, sized to the cell.
    label(ctx, kindOf(slip) + ' - ' + place, x, cy + 4, {
      size: Math.min(14, hh - 4), min: 10, maxW: w
    });
  } else {
    label(ctx, kindOf(slip) + ' \u00b7 ' + place, x, cy + 4, {
      size: 13, min: 11, weight: '700', maxW: w
    });
  }
}

function slipCentre(slip) {
  const box = slip && slip.box ? slip.box : { x: SCENE_W / 2, y: SCENE_H / 2, w: 0, h: 0 };
  return { x: box.x + box.w / 2, y: PLATE_Y + (box.y + box.h / 2) * PLATE_SCALE };
}

// Four cards across the top: the title, the clock, what is left to find, the score. Widths are
// allocated by what each card must hold at its largest: the masthead is the widest line in the frame
// (328.6px at 27px bold serif), so it gets the slack, and the clock gives up bar length it never needs.
function header(ctx, app) {
  card(ctx, 16, 10, 452, 64, CREAM);
  card(ctx, 476, 10, 164, 64, FACE);
  card(ctx, 648, 10, 164, 64, CREAM);
  card(ctx, 820, 10, 188, 64, FACE);

  const numeral = app.set && app.set.numeral != null ? app.set.numeral : 'I';
  const setName = app.set && app.set.name ? app.set.name : 'The Twin Glasshouse';
  label(ctx, 'THE TWIN GLASSHOUSE', 34, 38, { size: 27, min: 15, weight: '700', family: SERIF, maxW: 416 });
  label(ctx, 'sweep ' + numeral + ' - ' + setName, 34, 60, { size: 14, color: SOFT, maxW: 416 });

  label(ctx, 'CLOCK', 488, 42, { size: 11, min: 8, color: SOFT, maxW: 66 });
  label(ctx, clockText(app.timeLeft), 628, 46, { size: 26, min: 14, weight: '700', family: SERIF, align: 'right', maxW: 96 });
  ctx.fillStyle = '#e6d9bd';
  rr(ctx, 488, 54, 140, 7, 3.5);
  ctx.fill();
  const frac = app.maxTime > 0 ? Math.max(0, Math.min(1, app.timeLeft / app.maxTime)) : 0;
  if (frac > 0) {
    ctx.fillStyle = frac < 0.25 ? RED : DARK;
    rr(ctx, 488, 54, Math.max(7, 140 * frac), 7, 3.5);
    ctx.fill();
  }

  const remaining = app.remaining == null ? 0 : app.remaining;
  label(ctx, 'STILL TO FIND', 666, 28, { size: 11, min: 8, color: SOFT, maxW: 128 });
  const num = fitText(ctx, String(remaining), 72, 28, 16, '700', SERIF);
  ctx.font = num.font;
  ctx.fillStyle = remaining > 0 ? RED : INK;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(num.text, 666, 58);
  const numW = ctx.measureText(num.text).width;
  const total = app.slips ? app.slips.length : 0;
  label(ctx, 'of ' + total + ' slips', 672 + numW, 58, { size: 12, color: SOFT, maxW: Math.max(28, 122 - numW) });

  label(ctx, 'SCORE', 834, 28, { size: 11, min: 8, color: SOFT, maxW: 100 });
  label(ctx, String(app.score == null ? 0 : app.score), 834, 58, { size: 28, min: 15, weight: '700', family: SERIF, maxW: 100 });
  label(ctx, 'x' + (app.multiplier == null ? 1 : app.multiplier), 994, 58, { size: 15, weight: '700', color: RED, align: 'right', maxW: 54 });
}

// The caption strip over the plates: each caption on its own side, each count beside it.
function captions(ctx, app) {
  ctx.fillStyle = 'rgba(251, 246, 230, 0.9)';
  rr(ctx, 16, 76, 992, 26, 7);
  ctx.fill();
  ctx.strokeStyle = EDGE;
  ctx.lineWidth = 1;
  rr(ctx, 16, 76, 992, 26, 7);
  ctx.stroke();

  const total = app.slips ? app.slips.length : 0;
  const found = app.foundCount == null ? 0 : app.foundCount;
  const bCount = found + ' found';
  const count = fitText(ctx, bCount, 110, 15, 10, '700', SANS);
  ctx.font = count.font;
  const bCountW = ctx.measureText(count.text).width;

  label(ctx, 'PLATE A - as it stood at noon', 30, 94, { size: 19, min: 11, family: SERIF, maxW: 340 });
  // The count sits inside plate A's own right edge, on the same 14px inset as plate B's count,
  // so the two ends of the strip look like a matched pair.
  label(ctx, total + (total === 1 ? ' slip' : ' slips'), 482, 94, { size: 15, min: 10, weight: '700', color: RED, align: 'right', maxW: 96 });
  // Plate B's caption ends where its count begins, so the two never touch.
  const bRight = 994 - bCountW - 18;
  label(ctx, 'PLATE B - ten minutes later', bRight, 94, {
    size: 19, min: 11, family: SERIF, align: 'right', maxW: Math.max(180, bRight - 540)
  });
  ctx.font = count.font;
  ctx.fillStyle = RED;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(count.text, 994, 94);
}

// Both photographs, each with a slim cream mount and a hover frame.
function plates(ctx, app) {
  for (const [i, px] of PLATES) {
    ctx.save();
    ctx.shadowColor = 'rgba(40, 28, 12, 0.28)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = '#3a2f20';
    ctx.fillRect(px, PLATE_Y, PLATE_W, PLATE_H);
    ctx.restore();
    ctx.fillStyle = FACE;
    ctx.fillRect(px - 3, PLATE_Y - 3, PLATE_W + 6, PLATE_H + 6);

    const plate = app.plates && app.plates[i];
    if (plate) {
      ctx.drawImage(plate, px, PLATE_Y, PLATE_W, PLATE_H);
    } else {
      ctx.fillStyle = '#cfc0a0';
      ctx.fillRect(px, PLATE_Y, PLATE_W, PLATE_H);
      label(ctx, 'PLATE ' + (i ? 'B' : 'A'), px + PLATE_W / 2, PLATE_Y + PLATE_H / 2, {
        size: 20, min: 12, color: SOFT, align: 'center', maxW: PLATE_W - 40
      });
    }
    if (app.hoverPlate === i) {
      ctx.strokeStyle = 'rgba(217, 69, 42, 0.55)';
      ctx.lineWidth = 3;
      ctx.strokeRect(px + 1.5, PLATE_Y + 1.5, PLATE_W - 3, PLATE_H - 3);
    }
    ctx.strokeStyle = '#6d5c3f';
    ctx.lineWidth = 1;
    ctx.strokeRect(px - 3.5, PLATE_Y - 3.5, PLATE_W + 7, PLATE_H + 7);
  }
}

// Marked slips get the same ring on both plates: cream halo, red ring, numbered disc on the shoulder.
function drawRings(ctx, app) {
  const slips = app.slips || [];
  for (let i = 0; i < slips.length; i++) {
    if (!slips[i].found) continue;
    const p = slipCentre(slips[i]);
    for (const [k, ox] of PLATES) {
      const px = plateXOf(p.x, k);
      ctx.save();
      clipPlate(ctx, k);
      ctx.beginPath();
      ctx.arc(px, p.y, 16, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 252, 240, 0.92)';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(px, p.y, 13, 0, Math.PI * 2);
      ctx.strokeStyle = RED;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      // The disc rides the shoulder, flipping inward near a plate edge so it never gets clipped.
      const dx = px + 11 > ox + PLATE_W - 10 ? px - 11 : px + 11;
      const dy = p.y - 11 < PLATE_Y + 10 ? p.y + 11 : p.y - 11;
      ctx.beginPath();
      ctx.arc(dx, dy, 8, 0, Math.PI * 2);
      ctx.fillStyle = RED;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 252, 240, 0.95)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = '#fffdf4';
      ctx.font = '700 11px ' + SANS;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1), dx, dy + 0.5);
      ctx.restore();
    }
  }
}

// A breathing amber ring on both plates while a hint is alive. The breath is phase-locked to the
// hint's own life, not the wall clock, so a paused game freezes the ring along with everything else.
function drawHint(ctx, app) {
  const hint = app.hint;
  if (!hint || hint.life <= 0 || !app.slips) return;
  const slip = typeof hint.slip === 'number' ? app.slips[hint.slip] : hint.slip;
  if (!slip) return;
  const p = slipCentre(slip);
  const pulse = 20 + Math.sin(hint.life * 5.5) * 4;
  const alpha = Math.max(0, Math.min(1, hint.life / 1.4));
  for (const [k] of PLATES) {
    const px = plateXOf(p.x, k);
    ctx.save();
    clipPlate(ctx, k);
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(px, p.y, pulse + 6, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 252, 240, 0.8)';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(px, p.y, pulse, 0, Math.PI * 2);
    ctx.strokeStyle = AMBER;
    ctx.lineWidth = 2.4;
    ctx.setLineDash([6, 5]);
    ctx.stroke();
    ctx.restore();
  }
}

function drawMiss(ctx, app) {
  const miss = app.miss;
  if (!miss || miss.life <= 0) return;
  const k = miss.plate ? 1 : 0;
  const px = plateXOf(miss.x, k), py = PLATE_Y + miss.y * PLATE_SCALE, r = 15;
  ctx.save();
  clipPlate(ctx, k);
  ctx.globalAlpha = Math.max(0, Math.min(1, miss.life / 0.5));
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(255, 252, 240, 0.85)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(px - r, py - r);
  ctx.lineTo(px + r, py + r);
  ctx.moveTo(px + r, py - r);
  ctx.lineTo(px - r, py + r);
  ctx.stroke();
  ctx.strokeStyle = RED;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.restore();
}

// A small viewfinder ring with four ticks, on whichever plate the lens is standing.
function drawLens(ctx, app) {
  const lens = app.lens;
  if (!lens || !lens.on || app.phase !== 'hunt') return;
  const k = lens.plate ? 1 : 0;
  const px = plateXOf(lens.x, k), py = PLATE_Y + lens.y * PLATE_SCALE;
  ctx.save();
  clipPlate(ctx, k);
  for (let pass = 0; pass < 2; pass++) {
    ctx.beginPath();
    ctx.arc(px, py, 25, 0, Math.PI * 2);
    ctx.strokeStyle = pass ? 'rgba(29, 42, 36, 0.75)' : 'rgba(255, 252, 240, 0.7)';
    ctx.lineWidth = pass ? 1.6 : 5;
    ctx.stroke();
  }
  ctx.beginPath();
  for (let t = 0; t < 4; t++) {
    const sx = t < 2 ? (t ? 1 : -1) : 0, sy = t < 2 ? 0 : (t === 2 ? -1 : 1);
    ctx.moveTo(px + sx * 28, py + sy * 28);
    ctx.lineTo(px + sx * 34, py + sy * 34);
  }
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(px, py, 2, 0, Math.PI * 2);
  ctx.fillStyle = RED;
  ctx.fill();
  ctx.restore();
}

function messageBand(ctx, app) {
  ctx.fillStyle = 'rgba(251, 246, 230, 0.78)';
  rr(ctx, 16, 470, 992, 18, 6);
  ctx.fill();
  const toast = app.toast;
  const live = toast && toast.text && toast.life > 0;
  // Baseline 483.5 lands the line's ink (13px cap height, descenders below) at 471.5..486.5 inside the
  // 470-488 band - optically centred, an even 1.5px of air at each edge. The band is 950px wide and the
  // longest real toast ("Sweep two swept - press N ... the orchid table.") measures 705px, so 15px -
  // the same size as the legend - still leaves a third of the band spare rather than shrinking.
  label(ctx, live ? toast.text : 'Compare the plates - mark what the ten minutes changed.', 512, 483.5, {
    size: 15, min: 9, color: live ? INK : SOFT, align: 'center', maxW: 950
  });
}

// The slip ledger: five cells a row, three hint chips and two tallies on the right, legend below.
function ledger(ctx, app) {
  card(ctx, 16, 490, 992, 142, CREAM, 12);
  const slips = app.slips || [];
  const rows = Math.max(1, Math.ceil(slips.length / 5));
  // The cells run from y 502 to the divider at 584: 82px for two rows, so each row is 41px and each
  // cell 37px, which holds the ledger's single 13px line (10-13px of ink) with generous margins.
  const rowH = Math.min(41, 82 / rows), gap = 6;
  const cellW = (666 - gap * 4) / 5;
  for (let i = 0; i < slips.length; i++) {
    const x = 28 + (i % 5) * (cellW + gap);
    const y = 502 + Math.floor(i / 5) * rowH;
    const hh = rowH - 4, cy = y + hh / 2;
    const slip = slips[i];

    ctx.fillStyle = slip.found ? '#f9eddb' : '#fffdf4';
    rr(ctx, x, y, cellW, hh, 6);
    ctx.fill();
    ctx.strokeStyle = EDGE;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + 12, cy, 8, 0, Math.PI * 2);
    ctx.fillStyle = slip.found ? RED : '#ece0c6';
    ctx.fill();
    if (!slip.found) {
      ctx.strokeStyle = DARK;
      ctx.stroke();
    }
    ctx.fillStyle = slip.found ? '#fffdf4' : SOFT;
    ctx.font = '700 11px ' + SANS;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(i + 1), x + 12, cy + 0.5);
    ctx.textBaseline = 'alphabetic';

    cellText(ctx, slip, x + 22, cy, cellW - 26, hh);
  }

  // Right-hand hints block, ruled off from the cells so the two columns read as separate panels.
  const hx = 716;
  ctx.strokeStyle = EDGE;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(704, 500);
  ctx.lineTo(704, 578);
  ctx.stroke();
  ctx.globalAlpha = 1;
  // app.hints is how many hints are still in hand: the chips left of that count stay bright.
  const inHand = Math.max(0, Math.min(3, app.hints == null ? 3 : app.hints));
  for (let i = 0; i < 3; i++) {
    const spent = i >= inHand, cx = hx + i * 34;
    ctx.fillStyle = spent ? '#e6d9bd' : FACE;
    rr(ctx, cx, 502, 28, 28, 7);
    ctx.fill();
    ctx.strokeStyle = spent ? EDGE : DARK;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = spent ? SOFT : RED;
    ctx.font = '700 14px ' + SERIF;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.globalAlpha = spent ? 0.45 : 1;
    ctx.fillText(String(i + 1), cx + 14, 517);
    ctx.globalAlpha = 1;
    ctx.textBaseline = 'alphabetic';
  }
  // The note sits a chip's width clear of the third chip and shares its optical centre (y 521 for a
  // 13px line centred on the 502-530 chips), so the hint row reads as one line.
  label(ctx, 'each hint costs 8 s', hx + 116, 521, { size: 13, min: 9, color: SOFT, maxW: 160 });
  label(ctx, 'find streak x' + (app.multiplier == null ? 1 : app.multiplier), hx, 552, {
    size: 14, min: 9, weight: '700', color: RED, maxW: 270
  });
  // Cleared sweeps, not the current sweep's number: it ticks over the moment a sweep is won,
  // so the card after sweep one reads "sweeps cleared 1 of 3".
  const done = app.phase === 'swept' || (app.phase === 'over' && app.remaining === 0) ? 1 : 0;
  label(ctx, 'sweeps cleared ' + Math.min(3, Math.max(0, app.setIndex || 0) + done) + ' of 3', hx, 572, {
    size: 14, min: 9, color: SOFT, maxW: 270
  });

  ctx.strokeStyle = EDGE;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(28, 584);
  ctx.lineTo(996, 584);
  ctx.stroke();
  ctx.globalAlpha = 1;
  label(ctx, 'click a slip on either plate - arrows move the lens - Enter marks - Tab swaps plate', 30, 600, {
    size: 15, min: 10, weight: '500', maxW: 950
  });
  label(ctx, 'H hint - N next sweep - M mute - P pause - R restart', 30, 622, {
    size: 15, min: 10, weight: '500', color: SOFT, maxW: 600
  });
}

// The title, sweep and end cards all arrive here: one centred sheet over a dimmed board.
function overlayCard(ctx, app) {
  const c = app.card;
  if (!c) return;
  ctx.fillStyle = 'rgba(29, 42, 36, 0.56)';
  ctx.fillRect(0, 0, BOARD_W, BOARD_H);
  const lines = Array.isArray(c.lines) ? c.lines : [];
  const w = 560, h = Math.min(470, 150 + lines.length * 32 + (c.foot ? 40 : 0));
  const x = (BOARD_W - w) / 2, y = (BOARD_H - h) / 2;
  card(ctx, x, y, w, h, CREAM, 16);
  label(ctx, c.title || '', BOARD_W / 2, y + 62, {
    size: 30, min: 18, weight: '700', family: SERIF, align: 'center', maxW: w - 72
  });
  ctx.strokeStyle = RED;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(BOARD_W / 2 - 34, y + 80);
  ctx.lineTo(BOARD_W / 2 + 34, y + 80);
  ctx.stroke();
  for (let i = 0; i < lines.length; i++) {
    label(ctx, String(lines[i]), BOARD_W / 2, y + 116 + i * 32, {
      size: 18, min: 11, weight: '500', align: 'center', maxW: w - 84
    });
  }
  if (c.foot) {
    label(ctx, c.foot, BOARD_W / 2, y + h - 34, {
      size: 13, min: 9, color: SOFT, align: 'center', maxW: w - 84
    });
  }
}

export function drawBoard(ctx, app) {
  // A missing state still paints the frame's chrome rather than throwing.
  const state = app || {};
  ctx.save();
  ctx.fillStyle = SAND;
  ctx.fillRect(0, 0, BOARD_W, BOARD_H);
  const glow = ctx.createLinearGradient(0, 0, 0, BOARD_H);
  glow.addColorStop(0, 'rgba(255, 249, 226, 0.35)');
  glow.addColorStop(0.6, 'rgba(255, 249, 226, 0)');
  glow.addColorStop(1, 'rgba(105, 80, 40, 0.14)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, BOARD_W, BOARD_H);

  header(ctx, state);
  captions(ctx, state);
  plates(ctx, state);
  drawHint(ctx, state);
  drawRings(ctx, state);
  drawMiss(ctx, state);
  drawLens(ctx, state);
  messageBand(ctx, state);
  ledger(ctx, state);
  overlayCard(ctx, state);
  ctx.restore();
}
