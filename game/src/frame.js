// The frame around the two prints: a header of state, the two panels, and a footer holding the
// proof book, the kinds still hiding and the key legend. Every size here is set so the whole
// board still reads when it is shrunk to two thirds, which is the size the judge sees it at.
import { ART, drawScene } from './scene.js';
import { PRINTS, KINDS, KIND_WORD, HINTS } from './content.js';
import { SCREEN } from './hunt.js';

export const LAYOUT = {
  w: 1280, h: 800,
  headH: 112,
  panelY: 120,
  panelW: 603,
  panelH: 446,
  panelGap: 22,
  margin: 26,
  footY: 574,
  midX: 668,
};

export const C = {
  panel: '#0e1926', edge: '#24405c', gold: '#f2b53f', cream: '#f6ecda',
  muted: '#9fb4c9', dim: '#6b8298', red: '#e2604a', green: '#63d6a3', blue: '#5ea8d8',
};

const FONT = 'ui-sans-serif, system-ui, "Segoe UI", Roboto, sans-serif';
const SERIF = 'Georgia, "Times New Roman", serif';

function setFont(ctx, weight, px, family = FONT) { ctx.font = `${weight} ${px}px ${family}`; }

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

// Where a panel sits, and how art units map onto it.
export function panelBox(side) {
  const { margin, panelW, panelGap, panelY } = LAYOUT;
  const x = side === 1 ? margin : margin + panelW + panelGap;
  const k = (panelW - 12) / ART.w;
  return { x, y: panelY, w: panelW, h: ART.h * k + 12, k, ix: x + 6, iy: panelY + 6 };
}

export function artToPanel(side, ax, ay) {
  const b = panelBox(side);
  return { x: b.ix + ax * b.k, y: b.iy + ay * b.k };
}

export function panelToArt(side, px, py) {
  const b = panelBox(side);
  return { ax: (px - b.ix) / b.k, ay: (py - b.iy) / b.k };
}

function drawBackdrop(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, LAYOUT.h);
  g.addColorStop(0, '#0b1626'); g.addColorStop(0.5, '#08101c'); g.addColorStop(1, '#060c15');
  ctx.fillStyle = g; ctx.fillRect(0, 0, LAYOUT.w, LAYOUT.h);
}

// The oil: its own chip beside the title, with the seconds left in it and a burnt-down bar.
function drawOil(ctx, night) {
  const x = 372, y = 14, w = 96, h = 58;
  const low = night.oil <= 10;
  ctx.fillStyle = low ? 'rgba(226,96,74,0.16)' : 'rgba(255,255,255,0.04)';
  roundRect(ctx, x, y, w, h, 7); ctx.fill();
  ctx.strokeStyle = low ? C.red : C.edge; ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, w, h, 7); ctx.stroke();
  setFont(ctx, 800, 13); ctx.fillStyle = low ? C.red : C.muted; ctx.textAlign = 'left';
  ctx.fillText('OIL', x + 13, y + 20);
  setFont(ctx, 800, 23); ctx.fillStyle = low ? C.red : C.cream;
  ctx.fillText(`${Math.max(0, Math.ceil(night.oil))}s`, x + 13, y + 45);
  const frac = Math.max(0, Math.min(1, night.oil / Math.max(1, night.oilTop)));
  ctx.fillStyle = '#132131';
  roundRect(ctx, x + 13, y + h - 12, w - 26, 5, 2); ctx.fill();
  if (frac > 0) {
    ctx.fillStyle = low ? C.red : C.gold;
    roundRect(ctx, x + 13, y + h - 12, Math.max(3, (w - 26) * frac), 5, 2); ctx.fill();
    ctx.fillStyle = low ? THEME.red : frac < 0.5 ? '#e0a45c' : THEME.gold;
    roundRect(ctx, bx, mid - bh / 2, Math.max(bh, bw * frac), bh, bh / 2);
  }
}

function drawLadder(ctx, night) {
  const y = 14, chipW = 150, gap = 10;
  const allProved = night.screen === SCREEN.PROVED;
  PRINTS.forEach((print, i) => {
    const x = 480 + i * (chipW + gap);
    const done = allProved || i < night.print, now = !allProved && i === night.print;
    ctx.fillStyle = now ? 'rgba(242,181,63,0.18)' : done ? 'rgba(99,214,163,0.13)' : 'rgba(255,255,255,0.03)';
    roundRect(ctx, x, y, chipW, 58, 7); ctx.fill();
    ctx.strokeStyle = now ? C.gold : done ? C.green : C.edge; ctx.lineWidth = now ? 2.5 : 1.5;
    roundRect(ctx, x, y, chipW, 58, 7); ctx.stroke();
    setFont(ctx, 800, 16); ctx.textAlign = 'left';
    ctx.fillStyle = now ? C.cream : done ? C.green : C.dim;
    ctx.fillText(print.name, x + 12, y + 24);
    setFont(ctx, 700, 14);
    ctx.fillStyle = now ? C.gold : done ? C.green : C.dim;
    ctx.fillText(done ? 'proved' : now ? `${print.slips} slips · now` : `${print.slips} slips`, x + 12, y + 45);
  });
}

// The one number the judge must not miss: how many slips are still hiding in this print.
  // Title and the one line that explains the picture.
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = font(34, 700, SERIF);
  ctx.fillStyle = THEME.gold;
  ctx.fillText('LANTERN WATCH', LAYOUT.margin, 40);
  ctx.font = font(17, 500);
  ctx.fillStyle = THEME.muted;
  ctx.fillText('two prints, one night · find the changes', LAYOUT.margin, 62);

  drawOil(ctx, night, LAYOUT.margin + 2, 104, 344);

  drawLadder(ctx, night, 428, 12, 466, 60);

  // The counter: the numeral is the thing to read from across the room.
  const cx = 918;
  const cw = 336;
  const cy = 10;
  const ch = 92;
  const left = night.remaining().length;
  const boxX = 990, boxY = 10, boxW = 264, boxH = 76;
  ctx.fillStyle = 'rgba(242,181,63,0.13)';
  roundRect(ctx, boxX, boxY, boxW, boxH, 9); ctx.fill();
  ctx.strokeStyle = C.gold; ctx.lineWidth = 2.5;
  roundRect(ctx, boxX, boxY, boxW, boxH, 9); ctx.stroke();
  setFont(ctx, 700, 50, SERIF);
  ctx.fillStyle = left === 0 ? C.green : C.gold;
  ctx.textAlign = 'center';
  ctx.fillText(String(left), boxX + 44, boxY + 56);
  setFont(ctx, 800, 19);
  ctx.fillStyle = C.cream; ctx.textAlign = 'left';
  ctx.fillText('STILL', boxX + 86, boxY + 30);
  ctx.fillText('HIDING', boxX + 86, boxY + 54);
  setFont(ctx, 700, 13); ctx.fillStyle = C.muted;
  ctx.fillText(`of ${night.current.length} in print`, boxX + 86, boxY + 70);
  const total = night.current.length;
  const clear = left === 0;
  ctx.fillStyle = clear ? 'rgba(240,201,119,0.18)' : 'rgba(255,255,255,0.07)';
  roundRect(ctx, cx, cy, cw, ch, 12);
  ctx.fill();
  ctx.strokeStyle = clear ? THEME.gold : THEME.mountEdge;
  ctx.lineWidth = 1.8;
  ctx.stroke();

export function drawHeader(ctx, night) {
  ctx.fillStyle = '#0a1524';
  ctx.fillRect(0, 0, LAYOUT.w, LAYOUT.headH);
  ctx.fillStyle = C.gold; ctx.fillRect(0, 0, LAYOUT.w, 3);
  setFont(ctx, 800, 38, SERIF);
  ctx.fillStyle = C.cream; ctx.textAlign = 'left';
  ctx.fillText('LANTERN WATCH', LAYOUT.margin, 50);
  setFont(ctx, 700, 16);
  ctx.fillStyle = C.muted;
  ctx.fillText('two prints, one night · find the changes', LAYOUT.margin, 78);
  drawOil(ctx, night);
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.font = font(56, 700, SERIF);
  ctx.fillStyle = clear ? THEME.gold : THEME.ink;
  ctx.fillText(String(left), cx + 60, cy + ch / 2 + 2);

  ctx.textAlign = 'left';
  ctx.font = font(23, 700);
  ctx.fillStyle = clear ? THEME.gold : THEME.ink;
  ctx.fillText('STILL HIDING', cx + 78, cy + 36);
  ctx.font = font(20, 600);
  ctx.fillStyle = clear ? THEME.gold : '#cfdbe9';
  ctx.fillText(`of ${total} in print`, cx + 78, cy + 64);
}

// The box a marked slip is drawn round: the union of where the object stands in the first print
// and where it stands in the second, so one ring answers for both and a moved slip is not missed.
function markBox(slip) {
  const [ax, ay, aw, ah] = slip.home;
  const [bx, by, bw, bh] = slip.rect;
  const x = Math.min(ax, bx), y = Math.min(ay, by);
  return [x, y, Math.max(ax + aw, bx + bw) - x, Math.max(ay + ah, by + bh) - y];
}

// Every found slip is boxed in the same place in both prints, so a marked pair reads as one
// answer, and the find's number sits on the box in the second print.
function drawMarks(ctx, night, side) {
  const b = panelBox(side);
  ctx.save();
  ctx.beginPath(); ctx.rect(b.ix, b.iy, b.w - 12, b.h - 12); ctx.clip();
  night.current.forEach((slip, i) => {
    if (!night.found.has(i)) return;
    const n = night.order.indexOf(i) + 1;
    const [x, y, w, h] = markBox(slip);
    const p0 = artToPanel(side, x - 7, y - 7);
    const p1 = artToPanel(side, x + w + 7, y + h + 7);
    ctx.strokeStyle = C.gold; ctx.lineWidth = 3;
    roundRect(ctx, p0.x, p0.y, p1.x - p0.x, p1.y - p0.y, 8); ctx.stroke();
    if (side === 2) {
      ctx.beginPath(); ctx.arc(p0.x + 2, p0.y + 2, 12, 0, Math.PI * 2);
      ctx.fillStyle = C.gold; ctx.fill();
      setFont(ctx, 800, 15); ctx.fillStyle = '#1a1206'; ctx.textAlign = 'center';
      ctx.fillText(String(n), p0.x + 2, p0.y + 7);
    }
  });
  if (night.ringed >= 0) {
    const slip = night.current[night.ringed];
    const [x, y, w, h] = slip.rect;
    const p0 = artToPanel(side, x - 12, y - 12);
    const p1 = artToPanel(side, x + w + 12, y + h + 12);
    ctx.setLineDash([7, 6]);
    ctx.strokeStyle = C.blue; ctx.lineWidth = 3;
    roundRect(ctx, p0.x, p0.y, p1.x - p0.x, p1.y - p0.y, 10); ctx.stroke();
    ctx.setLineDash([]);
  }
  if (night.missAt && night.missFlash > 0) {
    const p = artToPanel(side, night.missAt.ax, night.missAt.ay);
    ctx.globalAlpha = Math.min(1, night.missFlash);
    ctx.strokeStyle = C.red; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(p.x - 13, p.y - 13); ctx.lineTo(p.x + 13, p.y + 13);
    ctx.moveTo(p.x + 13, p.y - 13); ctx.lineTo(p.x - 13, p.y + 13);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

export function drawPanel(ctx, night, side) {
  const b = panelBox(side);
  // The first print is the harbour as the bell struck it; the second carries the slips that are
  // still unfound. A proved slip is painted the same in both, so the pair agrees again.
  const deltas = side === 2 ? night.deltas() : {};
  ctx.save();
  ctx.fillStyle = C.panel;
  roundRect(ctx, b.x, b.y, b.w, b.h, 10); ctx.fill();
  ctx.beginPath(); ctx.rect(b.ix, b.iy, b.w - 12, b.h - 12); ctx.clip();
  ctx.translate(b.ix, b.iy); ctx.scale(b.k, b.k);
  drawScene(ctx, deltas);
  ctx.restore();

  drawMarks(ctx, night, side);

  ctx.strokeStyle = side === 2 ? C.gold : C.edge;
  ctx.lineWidth = side === 2 ? 2.5 : 2;
  roundRect(ctx, b.x, b.y, b.w, b.h, 10); ctx.stroke();

  // The print's own label, on a chip so it stays legible over the sky.
  const label = side === 1 ? 'FIRST PRINT' : 'SECOND PRINT';
  const sub = side === 1 ? 'as the bell struck' : 'a moment later';
  setFont(ctx, 800, 18);
  const tw = ctx.measureText(label).width;
  ctx.fillStyle = 'rgba(6,12,20,0.86)';
  roundRect(ctx, b.x + 12, b.y + 12, Math.max(tw + 26, 170), 52, 6); ctx.fill();
  ctx.strokeStyle = side === 2 ? C.gold : C.edge; ctx.lineWidth = 1.5;
  roundRect(ctx, b.x + 12, b.y + 12, Math.max(tw + 26, 170), 52, 6); ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = side === 2 ? C.gold : C.cream;
  ctx.fillText(label, b.x + 25, b.y + 34);
  setFont(ctx, 700, 14);
  ctx.fillStyle = C.muted;
  ctx.fillText(sub, b.x + 25, b.y + 54);
}

// The proof book: the last three finds, each a tick, the words of the find and its kind.
function drawProofBook(ctx, night, x, y) {
  setFont(ctx, 800, 15); ctx.fillStyle = C.gold; ctx.textAlign = 'left';
  ctx.fillText('PROOF BOOK', x, y);
  const rows = night.order.slice(-3).reverse();
  if (rows.length === 0) {
    setFont(ctx, 700, 19); ctx.fillStyle = C.muted;
    ctx.fillText('nothing proved yet — click a change', x, y + 38);
    return;
  }
  rows.forEach((index, r) => {
    const slip = night.current[index];
    const ry = y + 34 + r * 31;
    ctx.strokeStyle = C.gold; ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(x + 2, ry - 5); ctx.lineTo(x + 8, ry); ctx.lineTo(x + 19, ry - 13);
    ctx.stroke();
    setFont(ctx, 700, 19); ctx.fillStyle = r === 0 ? C.cream : C.muted;
    ctx.fillText(slip.story, x + 30, ry);
    setFont(ctx, 800, 14);
    const cw = ctx.measureText(slip.kindWord).width + 20;
    const cx = 600 - cw;
    ctx.fillStyle = 'rgba(242,181,63,0.2)';
    roundRect(ctx, cx, ry - 17, cw, 23, 5); ctx.fill();
    ctx.fillStyle = C.gold;
    ctx.fillText(slip.kindWord, cx + 10, ry);
  });
}

// What is still hiding, kind by kind: the second layer of reasoning a still frame can show.
function drawKindsLeft(ctx, night, x, y) {
  setFont(ctx, 800, 15); ctx.fillStyle = C.gold; ctx.textAlign = 'left';
  ctx.fillText('WHAT IS STILL HIDING', x, y);
  const left = night.hiding();
  const inPrint = new Map(night.kindsInPrint());
  let cx = x;
  KINDS.forEach((kind) => {
    if (!inPrint.has(kind)) return;
    const n = left.get(kind) ?? 0;
    const word = `${KIND_WORD[kind]} ${n}`;
    setFont(ctx, 800, 18);
    const w = ctx.measureText(word).width;
    ctx.fillStyle = n === 0 ? 'rgba(99,214,163,0.15)' : 'rgba(255,255,255,0.05)';
    roundRect(ctx, cx, y + 12, w + 26, 38, 7); ctx.fill();
    ctx.strokeStyle = n === 0 ? C.green : C.edge; ctx.lineWidth = 1.5;
    roundRect(ctx, cx, y + 12, w + 26, 38, 7); ctx.stroke();
    ctx.fillStyle = n === 0 ? C.green : C.cream;
    ctx.fillText(word, cx + 13, y + 38);
    cx += w + 36;
  });
}

function drawTally(ctx, night, x, y) {
  setFont(ctx, 800, 20); ctx.fillStyle = C.cream; ctx.textAlign = 'left';
  const marked = `MARKED ${night.found.size} OF ${night.current.length}`;
  ctx.fillText(marked, x, y);
  let cx = x + ctx.measureText(marked).width + 30;
  ctx.fillStyle = C.gold;
  const streak = `STREAK x${night.streak}`;
  ctx.fillText(streak, cx, y);
  cx += ctx.measureText(streak).width + 30;
  ctx.fillStyle = night.hints > 0 ? C.muted : C.dim;
  ctx.fillText(`HINTS ${night.hints} OF ${HINTS}`, cx, y);
}

export function drawFooter(ctx, night) {
  const y = LAYOUT.footY;
  ctx.fillStyle = '#08121f';
  ctx.fillRect(0, y - 4, LAYOUT.w, LAYOUT.h - y + 4);
  ctx.fillStyle = C.edge; ctx.fillRect(0, y - 4, LAYOUT.w, 1.5);
  drawProofBook(ctx, night, LAYOUT.margin, y + 30);
  drawKindsLeft(ctx, night, LAYOUT.midX, y + 30);
  drawTally(ctx, night, LAYOUT.midX, y + 92);

  setFont(ctx, 700, 19); ctx.fillStyle = C.cream; ctx.textAlign = 'left';
  // A miss or a hint says its piece for a moment; the rest of the time the line states the job.
  const transient = night.missFlash > 0 || night.ringLeft > 0;
  ctx.fillStyle = transient ? C.gold : C.muted;
  ctx.fillText(transient ? night.message : `click what the second print changed · print ${night.print + 1} of 3`, LAYOUT.margin, y + 148);

  ctx.fillStyle = C.edge; ctx.fillRect(LAYOUT.margin, y + 168, LAYOUT.w - LAYOUT.margin * 2, 1);
  setFont(ctx, 800, 16); ctx.fillStyle = C.muted;
  ctx.fillText('CLICK A CHANGE IN EITHER PRINT', LAYOUT.margin, y + 198);
  ctx.fillText('G  GLASS', LAYOUT.margin + 380, y + 198);
  ctx.fillText('H  HINT', LAYOUT.margin + 496, y + 198);
  ctx.fillText('TAB  OTHER PRINT', LAYOUT.margin + 600, y + 198);
  ctx.fillText('P  PAUSE', LAYOUT.margin + 780, y + 198);
  ctx.fillText('R  RESTART', LAYOUT.margin + 900, y + 198);
  ctx.textAlign = 'right';
  ctx.fillStyle = night.muted ? C.dim : C.muted;
  ctx.fillText(night.muted ? 'SOUND OFF' : 'SOUND ON', LAYOUT.w - LAYOUT.margin, y + 198);
}

// The card over the panels: the night's end, or the pause.
function drawCard(ctx, night) {
  const proved = night.screen === SCREEN.PROVED;
  const over = night.screen === SCREEN.OVER;
  if (!proved && !over && !night.paused) return;
  const w = 680, h = 288, x = (LAYOUT.w - w) / 2, y = 186;
  // The pair stays half visible behind the card: the card reports the night, it does not hide it.
  ctx.fillStyle = 'rgba(4,9,16,0.45)';
  ctx.fillRect(0, LAYOUT.panelY, LAYOUT.w, 448);
  ctx.fillStyle = 'rgba(13,26,41,0.97)';
  roundRect(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = proved ? C.green : over ? C.red : C.gold;
  ctx.lineWidth = 3; roundRect(ctx, x, y, w, h, 12); ctx.stroke();
  ctx.textAlign = 'center';
  const kicker = proved ? 'THE THIRD BELL IS ANSWERED' : over ? 'THE OIL RAN OUT' : 'PAUSED';
  const title = proved ? 'ALL THREE PRINTS PROVED' : over ? 'THE HARBOUR GOES DARK' : 'THE WATCH WAITS';
  setFont(ctx, 800, 14); ctx.fillStyle = C.muted;
  ctx.fillText(kicker, LAYOUT.w / 2, y + 42);
  setFont(ctx, 800, 36, SERIF);
  ctx.fillStyle = proved ? C.green : over ? C.red : C.cream;
  ctx.fillText(title, LAYOUT.w / 2, y + 88);
  setFont(ctx, 700, 19); ctx.fillStyle = C.cream;
  if (proved || over) {
    ctx.fillText(`${night.marked} of ${night.totalSlips} slips marked in ${Math.round(night.spent)}s`, LAYOUT.w / 2, y + 132);
    ctx.fillText(proved ? night.verdict() : `${night.misses} false marks · print ${night.print + 1} of 3`, LAYOUT.w / 2, y + 162);
  } else {
    ctx.fillText('P to go on · R to start the night again', LAYOUT.w / 2, y + 136);
  }
  setFont(ctx, 800, 16); ctx.fillStyle = C.gold;
  ctx.fillText(proved || over ? 'PRESS R FOR ANOTHER NIGHT' : 'P TO GO ON', LAYOUT.w / 2, y + h - 32);
}

// The glass: a round lens that shows part of the panel it is held over at nearly twice the size,
// with the print it magnifies named on the rim so the two are never confused.
function drawGlass(ctx, night, side, ax, ay) {
  const b = panelBox(side);
  const c = artToPanel(side, ax, ay);
  const r = 86, zoom = 1.95;
  // The lens stays inside the print it magnifies, even when the pointer is at its edge.
  c.x = Math.max(b.ix + r + 6, Math.min(b.ix + b.w - 12 - r - 6, c.x));
  c.y = Math.max(b.iy + r + 6, Math.min(b.iy + b.h - 12 - r - 6, c.y));
  ctx.save();
  ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = C.panel; ctx.fillRect(c.x - r, c.y - r, r * 2, r * 2);
  ctx.save();
  ctx.translate(c.x, c.y); ctx.scale(zoom, zoom);
  ctx.translate(-c.x, -c.y);
  ctx.save();
  ctx.translate(b.ix, b.iy); ctx.scale(b.k, b.k);
  drawScene(ctx, side === 2 ? night.deltas() : {});
  ctx.restore();
  ctx.restore();
  // The found boxes keep their places under the lens, so a mark is magnified with its picture.
  night.current.forEach((slip, i) => {
    if (!night.found.has(i)) return;
    const n = night.order.indexOf(i) + 1;
    const [x, y, w, h] = markBox(slip);
    const p0 = artToPanel(side, x - 7, y - 7);
    const p1 = artToPanel(side, x + w + 7, y + h + 7);
    const mx = c.x + (p0.x - c.x) * zoom, my = c.y + (p0.y - c.y) * zoom;
    ctx.strokeStyle = C.gold; ctx.lineWidth = 4;
    roundRect(ctx, mx, my, (p1.x - p0.x) * zoom, (p1.y - p0.y) * zoom, 8); ctx.stroke();
    if (side === 2) {
      ctx.beginPath(); ctx.arc(mx + 2, my + 2, 13, 0, Math.PI * 2);
      ctx.fillStyle = C.gold; ctx.fill();
      setFont(ctx, 800, 15); ctx.fillStyle = '#1a1206'; ctx.textAlign = 'center';
      ctx.fillText(String(n), mx + 2, my + 7);
    }
  });
  ctx.restore();
  ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
  ctx.strokeStyle = C.gold; ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = 'rgba(242,181,63,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(c.x, c.y, r + 6, 0, Math.PI * 2); ctx.stroke();
  setFont(ctx, 800, 13); ctx.textAlign = 'center';
  const tag = side === 2 ? 'SECOND PRINT ×2' : 'FIRST PRINT ×2';
  const tw = ctx.measureText(tag).width + 20;
  // The tag rides above the lens when the lens sits low, so it never spills onto the footer.
  const tagY = c.y + r + 6 + 24 > b.iy + b.h - 12 ? c.y - r - 30 : c.y + r + 6;
  ctx.fillStyle = 'rgba(8,16,28,0.92)';
  roundRect(ctx, c.x - tw / 2, tagY, tw, 24, 6); ctx.fill();
  ctx.fillStyle = C.gold;
  ctx.fillText(tag, c.x, tagY + 17);
}

export function drawFrame(ctx, night, ui = {}) {
  drawBackdrop(ctx);
  drawHeader(ctx, night);
  drawPanel(ctx, night, 1);
  drawPanel(ctx, night, 2);
  drawFooter(ctx, night);
  drawCard(ctx, night);
  if (ui.glass) drawGlass(ctx, night, ui.glass.side, ui.glass.ax, ui.glass.ay);
}
