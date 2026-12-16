import { PAL, FONT } from './theme.js';
import { fillRR, fillCircle, rr, stitch } from './paint.js';
import { ART } from './scene.js';
import { TITLE, SUBTITLE, PULLS, KINDS, LEGEND } from './content.js';
import { kindMeta } from './puzzle.js';

export const LAYOUT = { w: 1280, h: 800, headH: 96, pad: 22, gap: 22, panelY: 106, panelW: 605, panelH: 424, footY: 542, footH: 232 };
const K = Math.min(LAYOUT.panelW / ART.w, LAYOUT.panelH / ART.h);
const PLAY = 'play', CLEARED = 'cleared';

export function panelBox(side) {
  return { x: LAYOUT.pad + (side === 2 ? LAYOUT.panelW + LAYOUT.gap : 0), y: LAYOUT.panelY, w: LAYOUT.panelW, h: LAYOUT.panelH };
}

export function artToPanel(side, ax, ay) {
  const b = panelBox(side);
  return { x: b.x + (b.w - ART.w * K) / 2 + ax * K, y: b.y + (b.h - ART.h * K) / 2 + ay * K, k: K };
}

export function panelToArt(x, y) {
  const l = panelBox(1), r = panelBox(2);
  const side = x <= l.x + l.w ? 1 : x >= r.x ? 2 : x - (l.x + l.w) < r.x - x ? 1 : 2;
  const b = panelBox(side);
  return { side, ax: (x - b.x - (b.w - ART.w * K) / 2) / K, ay: (y - b.y - (b.h - ART.h * K) / 2) / K };
}

function text(ctx, str, x, y, font, color, align = 'left') {
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}
function fit(ctx, str, maxW) {
  if (ctx.measureText(str).width <= maxW) return str;
  let s = str;
  while (s.length > 3 && ctx.measureText(s + '…').width > maxW) s = s.slice(0, -1);
  return s + '…';
}

export function drawBackdrop(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, LAYOUT.h);
  g.addColorStop(0, '#0b0907'); g.addColorStop(1, '#191411');
  ctx.fillStyle = g; ctx.fillRect(0, 0, LAYOUT.w, LAYOUT.h);
}
export function drawHeader(ctx, st) {
  ctx.fillStyle = '#12100c'; ctx.fillRect(0, 0, LAYOUT.w, LAYOUT.headH);
  ctx.fillStyle = PAL.amber; ctx.globalAlpha = 0.5; ctx.fillRect(0, LAYOUT.headH - 2, LAYOUT.w, 1.5); ctx.globalAlpha = 1;
  text(ctx, TITLE, LAYOUT.pad, 34, FONT.title, PAL.cream);
  text(ctx, SUBTITLE, LAYOUT.pad, 54, FONT.small, PAL.muted);
  text(ctx, `${PULLS.length} PULLS · ${st.totalSlips} SLIPS · ${Object.keys(KINDS).length} KINDS OF CHANGE`, LAYOUT.pad, 80, FONT.caps, PAL.dim);
  PULLS.forEach((p, i) => {
    const x = 620 + i * 104, y = 54, now = i === st.pull && st.screen === PLAY;
    ctx.globalAlpha = i < st.pull || st.screen === CLEARED ? 0.45 : 1;
    fillRR(ctx, x, y, 96, 30, 5, now ? '#231b12' : '#191510');
    if (now) { ctx.strokeStyle = PAL.amber; ctx.lineWidth = 1.4; rr(ctx, x, y, 96, 30, 5); ctx.stroke(); }
    text(ctx, p.numeral, x + 8, y + 20, FONT.caps, now ? PAL.amber : PAL.cream);
    text(ctx, p.hour, x + 34, y + 20, FONT.caps, PAL.muted);
    text(ctx, String(p.slips), x + 88, y + 20, FONT.num, PAL.cream, 'right');
    ctx.globalAlpha = 1;
  });
  text(ctx, 'STILL TO FIND', 940, 20, FONT.caps, PAL.dim);
  const big = String(st.remaining().length);
  const bigW = (ctx.font = FONT.title, ctx.measureText(big).width);
  text(ctx, big, 940, 54, FONT.title, PAL.amber);
  text(ctx, `OF ${st.current.length} IN THIS PULL`, 940 + bigW + 16, 52, FONT.caps, PAL.muted);
  const frac = Math.max(0, Math.min(1, st.timeLeft / PULLS[st.pull].seconds));
  fillRR(ctx, 940, 64, 318, 13, 6, '#2a2018');
  fillRR(ctx, 940, 64, Math.max(2, 318 * frac), 13, 6, frac < 0.3 ? PAL.bad : PAL.amber);
  text(ctx, `${Math.ceil(st.timeLeft)} SECONDS`, 1099, 74, FONT.caps, PAL.ink, 'center');
  text(ctx, 'DAWN', 940, 91, FONT.caps, PAL.dim);
  text(ctx, `${st.hints} HINTS LEFT`, 1258, 91, FONT.caps, PAL.muted, 'right');
  if (!st.shot) return;
  ctx.strokeStyle = PAL.amber; ctx.lineWidth = 1; ctx.strokeRect(1156, 4, 94, 17);
  text(ctx, 'STAGED', 1203, 16, FONT.caps, PAL.amber, 'center');
}

const ring = (ctx, x, y, r, color, width) => {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
};
export function drawPanel(ctx, st, side) {
  const b = panelBox(side), o = artToPanel(side, 0, 0);
  fillRR(ctx, b.x - 4, b.y - 4, b.w + 8, b.h + 8, 9, PAL.card);
  stitch(ctx, b.x - 1, b.y - 1, b.w + 2, b.h + 2, PAL.dim); ctx.setLineDash([]);
  ctx.save(); rr(ctx, b.x, b.y, b.w, b.h, 4); ctx.clip();
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.k, o.k);
  st.paintPanel(ctx, side);
  ctx.restore(); ctx.restore();
  st.current.forEach((s, i) => {
    if (!st.found.has(i)) return;
    const c = artToPanel(side, s.rect[0] + s.rect[2] / 2, s.rect[1] + s.rect[3] / 2);
    const r = Math.max(13, Math.min(64, Math.max(s.rect[2], s.rect[3]) * 0.55 + 8)) * o.k;
    const tint = kindMeta(s.kind).tint, bx = c.x + r * 0.72, by = c.y - r * 0.72;
    ring(ctx, c.x, c.y, r, 'rgba(8,6,4,0.75)', 7); ring(ctx, c.x, c.y, r, tint, 2.6);
    fillCircle(ctx, bx, by, 10, '#0d0b09'); ring(ctx, bx, by, 10, tint, 1.4);
    text(ctx, String(st.foundOrder.indexOf(i) + 1), bx, by + 3.5, FONT.caps, PAL.cream, 'center');
  });
  const hs = st.hintSpot != null && st.hintLeft > 0 ? st.current[st.hintSpot] : null;
  if (hs) {
    const c = artToPanel(side, hs.rect[0] + hs.rect[2] / 2, hs.rect[1] + hs.rect[3] / 2);
    ctx.save(); ctx.globalAlpha = 0.45 + 0.35 * Math.sin(st.elapsed * 6);
    ctx.strokeStyle = PAL.cream; ctx.lineWidth = 2; ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.arc(c.x, c.y, (Math.max(hs.rect[2], hs.rect[3]) * 0.62 + 20) * o.k, 0, Math.PI * 2);
    ctx.stroke(); ctx.restore(); ctx.setLineDash([]);
  }
  if (st.lastMiss && st.missFlash > 0) {
    const c = artToPanel(side, st.lastMiss.ax, st.lastMiss.ay);
    ctx.save(); ctx.globalAlpha = Math.min(1, st.missFlash); ctx.strokeStyle = PAL.bad; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(c.x - 9, c.y - 9); ctx.lineTo(c.x + 9, c.y + 9);
    ctx.moveTo(c.x + 9, c.y - 9); ctx.lineTo(c.x - 9, c.y + 9); ctx.stroke(); ctx.restore();
  }
  [[b.x + 10, 104, side === 1 ? 'FIRST PRINT' : 'SECOND PRINT', PAL.cream, 'left'],
    [b.x + b.w - 84, 74, side === 1 ? 'PLATE A' : 'PLATE B', PAL.amber, 'center']].forEach(([x, w, label, color, align]) => {
    fillRR(ctx, x, b.y + 10, w, 21, 4, 'rgba(13,11,9,0.72)');
    text(ctx, label, align === 'center' ? x + w / 2 : x + 10, b.y + 25, FONT.caps, color, align);
  });
  if (st.focus !== side) return;
  ctx.strokeStyle = PAL.amber; ctx.lineWidth = 2; ctx.strokeRect(b.x - 3.5, b.y - 3.5, b.w + 7, b.h + 7);
}
export function drawNotice(ctx, st) {
  ctx.font = FONT.small;
  text(ctx, fit(ctx, st.message || '', 340), LAYOUT.pad + 604, LAYOUT.footY + 22, FONT.small, '#5a4938', 'right');
}

export function drawFooter(ctx, st) {
  const fx = LAYOUT.pad, fy = LAYOUT.footY, cw = 620;
  fillRR(ctx, fx, fy, cw, LAYOUT.footH, 6, PAL.paper);
  ctx.strokeStyle = 'rgba(34,26,20,0.22)'; ctx.lineWidth = 1; ctx.strokeRect(fx + 0.5, fy + 0.5, cw - 1, LAYOUT.footH - 1);
  drawNotice(ctx, st);
  text(ctx, 'PROOF BOOK', fx + 16, fy + 22, FONT.caps, PAL.ink);
  text(ctx, `${st.found.size} OF ${st.current.length} MARKED`, fx + 16, fy + 42, FONT.small, '#5a4938');
  const recent = st.foundOrder.slice(-5).reverse();
  recent.forEach((idx, row) => {
    const s = st.current[idx];
    if (!s) return;
    const y = fy + 66 + row * 17, meta = kindMeta(s.kind), n = st.foundOrder.indexOf(idx) + 1;
    fillCircle(ctx, fx + 24, y - 4, 7, meta.tint);
    text(ctx, String(n), fx + 24, y - 1, FONT.caps, PAL.ink, 'center');
    ctx.font = FONT.small;
    text(ctx, fit(ctx, s.story, 380), fx + 40, y, FONT.small, PAL.ink);
    text(ctx, meta.label, fx + cw - 16, y, FONT.caps, meta.tint, 'right');
  });
  if (!recent.length) text(ctx, 'Nothing proved yet. Mark a change on either print.', fx + 24, fy + 66, FONT.small, '#7a6752');
  const gap = Math.min(26, 520 / Math.max(1, st.current.length));
  st.current.forEach((s, i) => {
    const px = fx + 30 + i * gap, py = fy + 172, on = st.found.has(i);
    if (on) fillCircle(ctx, px, py, 8, kindMeta(s.kind).tint); else ring(ctx, px, py, 7.5, '#9c8a74', 1);
    text(ctx, String(i + 1), px, py + 3, FONT.caps, on ? PAL.ink : '#8a7862', 'center');
  });
  text(ctx, 'each pip is a slip: it fills when that slip is proved', fx + 16, fy + 202, FONT.small, '#7a6752');
  const rx = fx + cw + LAYOUT.gap, rw = LAYOUT.w - LAYOUT.pad - rx;
  fillRR(ctx, rx, fy, rw, LAYOUT.footH, 6, PAL.card);
  text(ctx, 'WHAT IS STILL HIDING', rx + 16, fy + 24, FONT.caps, PAL.cream);
  const left = st.kindsLeftNow(), total = st.kindsTotalNow();
  Object.keys(KINDS).filter((k) => total.get(k)).forEach((kind, i) => {
    const x = rx + 16 + (i < 4 ? 0 : rw / 2), y = fy + 48 + (i % 4) * 18, l = left.get(kind) || 0, meta = kindMeta(kind);
    text(ctx, `${meta.label} ${l} / ${total.get(kind)}`, x, y, FONT.caps, l ? meta.tint : PAL.dim);
  });
  text(ctx, 'A kind counts twice only if two are hidden.', rx + 16, fy + 128, FONT.small, PAL.muted);
  PULLS.forEach((p, i) => {
    const cx = rx + 12 + i * 186, proved = i < st.pull || st.screen === CLEARED, live = i === st.pull && st.screen === PLAY;
    fillRR(ctx, cx, fy + 142, 180, 76, 5, live ? '#241c13' : '#15110d');
    if (live) { ctx.strokeStyle = PAL.amberDim; ctx.lineWidth = 1; rr(ctx, cx, fy + 142, 180, 76, 5); ctx.stroke(); }
    text(ctx, p.hour, cx + 10, fy + 160, FONT.caps, live ? PAL.amber : PAL.dim);
    text(ctx, p.name, cx + 10, fy + 180, FONT.caps, proved ? PAL.muted : PAL.cream);
    const status = proved ? 'proved clean' : live ? `${st.remaining().length} of ${st.current.length} still hiding` : `${p.slips} slips, not yet pulled`;
  text(ctx, status, cx + 10, fy + 200, FONT.small, proved ? PAL.good : PAL.muted);
  });
}
export function drawLegend(ctx, st) {
  let x = LAYOUT.pad;
  for (const [key, what] of LEGEND) {
    text(ctx, key, x, 789, FONT.caps, PAL.amber); x += ctx.measureText(key).width + 6;
    text(ctx, what, x, 789, FONT.small, PAL.dim); x += ctx.measureText(what).width + 20;
  }
  text(ctx, st.muted ? 'SOUND OFF' : 'SOUND ON', LAYOUT.w - LAYOUT.pad, 789, FONT.caps, st.muted ? PAL.dim : PAL.good, 'right');
}
