// The bakehouse itself, painted twice from one set of shapes. Every object on the table or on the
// wall is drawn by its own named painter, and each painter is given the slip it carries (or none)
// and which print it is drawing, so the two prints stay near-identical except where a slip says
// otherwise. Art space is 1000 by 700, scaled into a panel by the frame.
import { PAL } from './theme.js';
import { circle, fillCircle, fillRR, glow, grain, rr } from './paint.js';

export const ART = { w: 1000, h: 700 };

// Where each object sits in art space: x, y, w, h. A marker is drawn round this on both prints.
export const RECTS = {
  window: [26, 20, 250, 200],
  tally: [292, 28, 220, 150],
  oven: [528, 58, 300, 232],
  herbs: [844, 26, 74, 120],
  lamp: [936, 0, 64, 196],
  jug: [40, 332, 96, 120],
  starter: [150, 344, 66, 108],
  plates: [228, 352, 74, 100],
  tin: [314, 336, 66, 116],
  'jar-a': [392, 330, 76, 122],
  'jar-b': [480, 330, 76, 122],
  'jar-c': [568, 330, 76, 122],
  scale: [656, 318, 66, 134],
  bowl: [740, 340, 104, 100],
  basket: [856, 318, 122, 122],
  peel: [16, 430, 80, 210],
  pin: [104, 458, 140, 64],
  cat: [258, 420, 80, 150],
  scoop: [352, 486, 100, 66],
  loaf: [464, 462, 110, 100],
  cloth: [586, 470, 96, 80],
  roll: [694, 486, 80, 58],
  mouse: [786, 492, 60, 44],
  spoon: [858, 462, 64, 88],
  knife: [104, 556, 176, 44],
  crock: [316, 552, 76, 76],
  spill: [430, 566, 150, 60],
};

/** True when the object is drawn at all on this print. */
function shown(kind, isB) {
  if (kind === 'gone') return !isB;
  if (kind === 'extra') return isB;
  return true;
}

function paintBackWall(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 330);
  g.addColorStop(0, '#836344');
  g.addColorStop(1, '#6b4f38');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, ART.w, 330);
  ctx.save();
  ctx.globalAlpha = 0.09;
  ctx.fillStyle = '#2a1d13';
  for (let x = 0; x < ART.w; x += 46) ctx.fillRect(x, 0, 18, 330);
  ctx.restore();
  // the tiled dado behind the table, in two greys so the wall has a second colour
  ctx.fillStyle = '#7d6a52';
  ctx.fillRect(0, 296, ART.w, 40);
  ctx.save();
  ctx.strokeStyle = 'rgba(52,38,26,0.55)';
  ctx.lineWidth = 2;
  for (let x = 0; x < ART.w; x += 34) {
    ctx.beginPath();
    ctx.moveTo(x, 296);
    ctx.lineTo(x, 336);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = PAL.wood;
  ctx.fillRect(0, 288, ART.w, 12);
  ctx.fillStyle = '#a3763f';
  ctx.fillRect(0, 288, ART.w, 4);
}

/** The work table: a broad top in slight perspective, and its dark front edge below. */
function paintTable(ctx) {
  const top = ctx.createLinearGradient(0, 336, 0, 640);
  top.addColorStop(0, '#9d6d43');
  top.addColorStop(0.3, '#b98a58');
  top.addColorStop(1, '#8e6039');
  ctx.fillStyle = top;
  ctx.beginPath();
  ctx.moveTo(6, 336);
  ctx.lineTo(994, 336);
  ctx.lineTo(1000, 640);
  ctx.lineTo(0, 640);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c79a66';
  ctx.fillRect(4, 330, 992, 10);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(6, 342);
  ctx.lineTo(994, 342);
  ctx.lineTo(1000, 636);
  ctx.lineTo(0, 636);
  ctx.closePath();
  ctx.clip();
  grain(ctx, -20, 380, 1040, 60, '#94643c', 3);
  grain(ctx, -20, 500, 1040, 70, '#94643c', 4);
  grain(ctx, -20, 592, 1040, 44, '#94643c', 2);
  ctx.restore();
  ctx.fillStyle = '#5d3f26';
  ctx.fillRect(0, 640, ART.w, 60);
  ctx.fillStyle = '#7b5533';
  ctx.fillRect(0, 640, ART.w, 8);
}

/** The window: night over the quay, a moon, rooftops and a curtain each side. */
function paintWindow(ctx, kind, isB) {
  const [x, y, w, h] = RECTS.window;
  fillRR(ctx, x - 10, y - 10, w + 20, h + 20, 5, PAL.woodDark);
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  if (kind === 'recolour' && isB) {
    sky.addColorStop(0, '#32456c');
    sky.addColorStop(1, '#56688a');
  } else {
    sky.addColorStop(0, '#1e2c4a');
    sky.addColorStop(1, '#2f3f5e');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  ctx.save();
  ctx.globalAlpha = 0.8;
  ctx.fillStyle = '#151d2f';
  for (let i = 0; i < 8; i += 1) {
    const bx = x + 4 + i * 27;
    const bh = 28 + ((i * 41) % 46);
    ctx.fillRect(bx, y + h - bh, 23, bh);
  }
  ctx.restore();
  const moonOut = kind === 'lit' && isB;
  if (moonOut) {
    fillCircle(ctx, x + w * 0.32, y + h * 0.6, 20, PAL.moon);
    ctx.save();
    ctx.globalAlpha = 0.4;
    fillCircle(ctx, x + w * 0.32, y + h * 0.6, 40, PAL.moon);
    ctx.globalAlpha = 1;
    // The moon has come out from behind the chimney: a hard bright disc, no halo.
    ctx.strokeStyle = 'rgba(244,231,189,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + w * 0.32, y + h * 0.6, 30, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else if (!(kind === 'gone' && isB)) {
    fillCircle(ctx, x + w * 0.32, y + h * 0.6, 20, PAL.moon);
    ctx.save();
    ctx.globalAlpha = 0.15;
    fillCircle(ctx, x + w * 0.32, y + h * 0.6, 32, PAL.moon);
    ctx.restore();
  }
  ctx.fillStyle = '#2a211a';
  ctx.fillRect(x + w / 2 - 4, y, 8, h);
  ctx.fillRect(x, y + h * 0.5 - 4, w, 8);
  ctx.fillStyle = PAL.woodDark;
  ctx.fillRect(x - 16, y + h + 4, w + 32, 12);
  const swing = kind === 'turned' && isB ? 46 : 0;
  ctx.save();
  ctx.fillStyle = PAL.clothAlt;
  ctx.globalAlpha = 0.95;
  ctx.beginPath();
  ctx.moveTo(x - 26 + swing, y - 14);
  ctx.lineTo(x + 34 + swing, y - 14);
  ctx.quadraticCurveTo(x + 10 + swing, y + h * 0.6, x + 40 + swing, y + h + 12);
  ctx.lineTo(x - 26 + swing, y + h + 12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** The slate tally: the night's count in chalk. The one slip that changes a written number. */
function paintSlateTally(ctx, kind, isB) {
  const [x, y, w, h] = RECTS.tally;
  fillRR(ctx, x + 5, y + 7, w, h, 4, 'rgba(0,0,0,0.4)');
  fillRR(ctx, x, y, w, h, 4, PAL.woodDark);
  fillRR(ctx, x + 9, y + 9, w - 18, h - 18, 2, '#26302e');
  ctx.save();
  ctx.globalAlpha = 0.3;
  ctx.fillStyle = '#6b7873';
  ctx.fillRect(x + 9, y + 9, w - 18, 3);
  ctx.restore();
  ctx.fillStyle = PAL.cream;
  ctx.font = '700 13px "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('NIGHT COUNT', x + 22, y + 34);
  ctx.font = '700 56px Georgia, serif';
  ctx.fillText(kind === 'count' && isB ? '37' : '42', x + 22, y + 92);
  ctx.font = '600 14px Georgia, serif';
  ctx.globalAlpha = 0.8;
  ctx.fillText('loaves proved', x + 24, y + 116);
  ctx.fillText('oven at 232', x + 24, y + 136);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#cfd6cd';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    const t = i * 7;
    ctx.beginPath();
    ctx.moveTo(x + w - 62 + t, y + 36 + t);
    ctx.lineTo(x + w - 36 + t, y + 30 + t);
    ctx.stroke();
  }
}

/** A string of dried herbs hung on the wall, one of the few things that can simply be absent. */
function paintHerbs(ctx, kind, isB) {
  if (!shown(kind, isB)) return;
  const [x, y, w, h] = RECTS.herbs;
  ctx.save();
  ctx.strokeStyle = '#c9b98d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h * 0.6);
  ctx.stroke();
  const sway = kind === 'turned' && isB ? 0.44 : 0;
  ctx.translate(x + w / 2, y + h * 0.55);
  ctx.rotate(sway);
  for (const s of [-1, 1]) {
    ctx.fillStyle = s < 0 ? '#6f7a46' : '#5d6b3d';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(s * 26, h * 0.18, s * 12, h * 0.46);
    ctx.lineTo(0, h * 0.4);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** One jar on the table: apricot, honey and caraway, each with its own lid and label. */
function paintJar(ctx, id, kind, isB) {
  const [x, y, w, h] = RECTS[id];
  if (!shown(kind, isB)) return;
  const shift = kind === 'moved' && isB ? 34 : 0;
  const fills = { 'jar-a': '#c8663f', 'jar-b': '#c69a3c', 'jar-c': '#6d7a4a' };
  let hue = fills[id];
  if (kind === 'recolour' && isB) hue = id === 'jar-a' ? '#7a4a86' : '#3f7d78';
  ctx.save();
  ctx.translate(shift, 0);
  ctx.fillStyle = 'rgba(0,0,0,0.24)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h - 2, w / 2, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  fillRR(ctx, x + 6, y + 26, w - 12, h - 26, 8, hue);
  const gloss = ctx.createLinearGradient(x, y, x + w, y);
  gloss.addColorStop(0, 'rgba(255,255,255,0.22)');
  gloss.addColorStop(0.4, 'rgba(255,255,255,0.03)');
  gloss.addColorStop(1, 'rgba(0,0,0,0.26)');
  fillRR(ctx, x + 6, y + 26, w - 12, h - 26, 8, gloss);
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.fillRect(x + 12, y + 34, 6, h - 46);
  ctx.fillStyle = PAL.brassDark;
  fillRR(ctx, x + 2, y + 12, w - 4, 16, 5, PAL.brassDark);
  ctx.fillStyle = PAL.brass;
  ctx.fillRect(x + 10, y + 15, w - 20, 4);
  ctx.fillStyle = PAL.paper;
  fillRR(ctx, x + 15, y + 50, w - 30, 28, 3, PAL.paper);
  ctx.fillStyle = PAL.ink;
  ctx.font = '700 11px "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'center';
  const label = { 'jar-a': 'APRICOT', 'jar-b': 'HONEY', 'jar-c': 'CARAWAY' }[id];
  ctx.fillText(label, x + w / 2, y + 68);
  ctx.restore();
}

/** The balance scale: two pans on a beam that can be left at another tilt. */
function paintBalanceScale(ctx, kind, isB) {
  if (!shown(kind, isB)) return;
  const [x, y, w, h] = RECTS.scale;
  const tilt = kind === 'flipped' && isB ? 0.18 : 0;
  const beam = kind === 'recolour' && isB ? PAL.brassDark : PAL.brass;
  ctx.save();
  ctx.translate(x + w / 2, y + h - 4);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  fillRR(ctx, -24, -10, 48, 12, 3, PAL.woodDark);
  ctx.fillStyle = beam;
  ctx.fillRect(-3, -92, 6, 84);
  ctx.translate(0, -92);
  ctx.rotate(tilt);
  fillRR(ctx, -42, -4, 84, 8, 4, beam);
  for (const s of [-1, 1]) {
    ctx.strokeStyle = beam;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(s * 38, 2);
    ctx.lineTo(s * 38, 26);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(s * 38, 28, 20, 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = kind === 'moved' && isB && s < 0 ? PAL.cloth : beam;
    ctx.fill();
  }
  ctx.restore();
}

/** The hanging lamp: the one thing whose going out changes the whole light of the print. */
function paintHangingLamp(ctx, kind, isB) {
  if (!shown(kind, isB)) return;
  const [x, y, w, h] = RECTS.lamp;
  const cx = x + w / 2;
  const sway = kind === 'turned' && isB ? 52 : 0;
  const lit = !(kind === 'lit' && isB);
  ctx.save();
  ctx.strokeStyle = '#241c15';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, y);
  ctx.lineTo(cx + sway, y + 92);
  ctx.stroke();
  ctx.fillStyle = lit ? PAL.brass : PAL.brassDark;
  ctx.beginPath();
  ctx.moveTo(cx + sway - 46, y + 148);
  ctx.lineTo(cx + sway + 46, y + 148);
  ctx.lineTo(cx + sway + 13, y + 84);
  ctx.lineTo(cx + sway - 13, y + 84);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = lit ? '#ffd489' : '#6a5a44';
  ctx.beginPath();
  ctx.ellipse(cx + sway, y + 152, 42, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  if (lit) {
    glow(ctx, cx + sway, y + 160, 140, 'rgba(255,196,96,0.9)', 0.7);
    glow(ctx, cx + sway, y + 160, 330, 'rgba(255,170,70,0.32)', 0.4);
  }
  ctx.restore();
}

/** The oven: brick arch, arched mouth, and the fire in it that dies between the prints. */
function paintOvenMouth(ctx, kind, isB) {
  const [x, y, w, h] = RECTS.oven;
  fillRR(ctx, x, y, w, h, 10, '#54423a');
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.strokeStyle = '#2b201a';
  ctx.lineWidth = 2;
  for (let r = 0; r < 5; r += 1) {
    const yy = y + 24 + r * 26;
    ctx.beginPath();
    ctx.moveTo(x + 6, yy);
    ctx.lineTo(x + w - 6, yy);
    ctx.stroke();
  }
  ctx.restore();
  const mx = x + w / 2;
  const my = y + h - 16;
  ctx.fillStyle = '#191210';
  ctx.beginPath();
  ctx.moveTo(mx - 92, my);
  ctx.lineTo(mx - 92, my - 58);
  ctx.quadraticCurveTo(mx, my - 132, mx + 92, my - 58);
  ctx.lineTo(mx + 92, my);
  ctx.closePath();
  ctx.fill();
  const fireOut = kind === 'lit' && isB;
  const cooled = kind === 'recolour' && isB;
  if (!fireOut && !cooled) {
    const fg = ctx.createLinearGradient(0, my, 0, my - 74);
    fg.addColorStop(0, PAL.fire);
    fg.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(mx - 74, my);
    ctx.quadraticCurveTo(mx - 50, my - 58, mx - 14, my);
    ctx.quadraticCurveTo(mx + 4, my - 80, mx + 32, my);
    ctx.quadraticCurveTo(mx + 56, my - 46, mx + 74, my);
    ctx.closePath();
    ctx.fill();
    fillCircle(ctx, mx - 4, my - 18, 12, PAL.fireCore);
    glow(ctx, mx, my - 30, 160, 'rgba(255,150,60,0.85)', 0.65);
  } else {
    ctx.fillStyle = '#241b16';
    ctx.fillRect(mx - 74, my - 10, 148, 10);
    for (let i = 0; i < 5; i += 1) fillCircle(ctx, mx - 58 + i * 29, my - 4, 3, '#4a3a2e');
  }
  ctx.fillStyle = '#6b4a34';
  fillRR(ctx, mx - 100, my - 2, 200, 12, 4, '#6b4a34');
  ctx.fillStyle = PAL.brassDark;
  fillRR(ctx, x + 14, y + 12, 48, 20, 4, PAL.brassDark);
  ctx.fillStyle = PAL.brass;
  ctx.font = '700 11px "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('OVEN 2', x + 38, y + 27);
}

/** The bread peel leaning against the table, handle up. */
function paintBreadPeel(ctx, kind, isB) {
  if (!shown(kind, isB)) return;
  const [x, y, w, h] = RECTS.peel;
  const lean = kind === 'turned' && isB ? -0.34 : 0.1;
  ctx.save();
  ctx.translate(x + w / 2, y + h);
  ctx.rotate(lean);
  ctx.fillStyle = PAL.woodLight;
  fillRR(ctx, -6, -h + 44, 12, h - 44, 4, PAL.woodLight);
  fillRR(ctx, -w / 2, -h, w, 66, 9, PAL.woodLight);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  fillRR(ctx, -w / 2 + 6, -h + 6, 11, 54, 4, 'rgba(255,255,255,0.16)');
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  fillRR(ctx, w / 2 - 18, -h + 6, 12, 54, 4, 'rgba(0,0,0,0.16)');
  ctx.restore();
}

/** The milk jug, its spout one way and its handle the other, so it can be turned round. */
function paintMilkJug(ctx, kind, isB) {
  if (!shown(kind, isB)) return;
  const [x, y, w, h] = RECTS.jug;
  const turn = kind === 'flipped' && isB ? -1 : 1;
  const shift = kind === 'moved' && isB ? 26 : 0;
  const body = kind === 'recolour' && isB ? '#cfd8d2' : '#eee6d6';
  ctx.save();
  ctx.translate(x + w / 2 + shift, y + h);
  ctx.scale(turn, 1);
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 30, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.lineTo(-32, -64);
  ctx.quadraticCurveTo(-8, -78, 8, -80);
  ctx.lineTo(28, -80);
  ctx.lineTo(24, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.14)';
  ctx.fillRect(8, -76, 16, 66);
  fillRR(ctx, -42, -78, 20, 50, 9, body);
  ctx.fillStyle = '#2a2118';
  ctx.beginPath();
  ctx.ellipse(18, -80, 15, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PAL.cloth;
  ctx.fillRect(-10, -46, 28, 9);
  ctx.restore();
}

/** The proving bowl with the cloth over it. */
function paintProvingBowl(ctx, kind, isB) {
  if (!shown(kind, isB)) return;
  const [x, y, w, h] = RECTS.bowl;
  const shift = kind === 'moved' && isB ? 26 : 0;
  ctx.save();
  ctx.translate(shift, 0);
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h - 2, w / 2, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PAL.clothAlt;
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + 18, w / 2 - 3, 22, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = PAL.paper;
  ctx.beginPath();
  ctx.moveTo(x + 4, y + 18);
  ctx.quadraticCurveTo(x + w / 2, y + h + 14, x + w - 4, y + 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.13)';
  ctx.beginPath();
  ctx.moveTo(x + w - 28, y + 18);
  ctx.quadraticCurveTo(x + w - 18, y + h - 4, x + w - 4, y + 18);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PAL.clothAlt;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 14, y + 24);
  ctx.quadraticCurveTo(x + w / 2, y + 36, x + w - 14, y + 24);
  ctx.stroke();
  ctx.restore();
}

/** The starter jar: live dough, its level and its bubbles. */
function paintStarterJar(ctx, kind, isB) {
  if (!shown(kind, isB)) return;
  const [x, y, w, h] = RECTS.starter;
  const shift = kind === 'moved' && isB ? 24 : 0;
  const level = kind === 'recolour' && isB ? 0.34 : 0.66;
  ctx.save();
  ctx.translate(shift, 0);
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h - 2, w / 2, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  fillRR(ctx, x + 4, y + 14, w - 8, h - 14, 10, 'rgba(220,230,226,0.32)');
  ctx.fillStyle = kind === 'recolour' && isB ? '#b9873f' : '#d8c48c';
  ctx.fillRect(x + 7, y + 14 + (h - 20) * (1 - level), w - 14, (h - 20) * level);
  ctx.save();
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 5; i += 1) fillCircle(ctx, x + 16 + ((i * 13) % (w - 24)), y + 34 + ((i * 11) % 40), 2.6, '#f2e7c4');
  ctx.restore();
  fillRR(ctx, x + 2, y + 2, w - 4, 15, 5, PAL.brassDark);
  ctx.strokeStyle = 'rgba(255,255,255,0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 12, y + 22);
  ctx.lineTo(x + 12, y + h - 12);
  ctx.stroke();
  ctx.restore();
}

/** The stack of plates beside the counter. */
function paintPlateStack(ctx, kind, isB) {
  if (kind === 'gone' && isB) return;
  const [x, y, w, h] = RECTS.plates;
  const shift = kind === 'moved' && isB ? 22 : 0;
  const count = kind === 'count' && isB ? 2 : 7;
  ctx.save();
  ctx.translate(shift, 0);
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h - 2, w / 2, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < count; i += 1) {
    const yy = y + h - 8 - i * 9;
    ctx.fillStyle = i % 2 === 0 ? PAL.paper : '#dbcbae';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, yy, w / 2 - 4, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.16)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();
}

/** The tin of cinnamon, lid and label. */
function paintSpiceTin(ctx, kind, isB) {
  if (!shown(kind, isB)) return;
  const [x, y, w, h] = RECTS.tin;
  const shift = kind === 'moved' && isB ? 24 : 0;
  const tilt = kind === 'turned' && isB ? -0.62 : 0;
  ctx.save();
  ctx.translate(x + w / 2 + shift, y + h);
  ctx.rotate(tilt);
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(0, 2, w / 2, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  const body = kind === 'recolour' && isB ? PAL.clothAlt : '#a8523a';
  fillRR(ctx, -w / 2 + 6, -h + 16, w - 12, h - 18, 4, body);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(-w / 2 + 11, -h + 22, 7, h - 30);
  ctx.fillStyle = PAL.brassDark;
  fillRR(ctx, -w / 2 + 3, -h + 2, w - 6, 16, 4, PAL.brassDark);
  ctx.fillStyle = PAL.paper;
  fillRR(ctx, -w / 2 + 12, -h + 40, w - 24, 32, 2, PAL.paper);
  ctx.fillStyle = PAL.ink;
  ctx.font = '700 9px "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CINNA', 0, -h + 54);
  ctx.fillText('MON', 0, -h + 66);
  ctx.restore();
}

/** The flour scoop, lying by the bowl, its handle to one side. */
function paintFlourScoop(ctx, kind, isB) {
  if (!shown(kind, isB)) return;
  const [x, y, w, h] = RECTS.scoop;
  const flip = kind === 'flipped' && isB ? -1 : 1;
  const turn = kind === 'turned' && isB ? 0.6 : 0;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(turn);
  ctx.scale(flip, 1);
  ctx.fillStyle = PAL.brass;
  ctx.beginPath();
  ctx.moveTo(-w / 2, 10);
  ctx.quadraticCurveTo(-w / 2 + 10, -18, -w / 2 + 40, -14);
  ctx.lineTo(-w / 2 + 40, 12);
  ctx.quadraticCurveTo(-w / 2 + 14, 16, -w / 2, 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PAL.brassDark;
  fillRR(ctx, w / 2 - 50, -3, 50, 10, 5, PAL.brassDark);
  ctx.fillStyle = '#f4ecd8';
  ctx.beginPath();
  ctx.ellipse(-w / 2 + 21, -7, 17, 7, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The round loaf on the table, slashed across the top. */
function paintRoundLoaf(ctx, kind, isB) {
  if (!shown(kind, isB)) return;
  const [x, y, w, h] = RECTS.loaf;
  const shift = kind === 'moved' && isB ? 30 : 0;
  const crust = kind === 'recolour' && isB ? '#8d5a2c' : '#cf9a5c';
  const slashes = kind === 'flipped' && isB ? 2 : 3;
  ctx.save();
  ctx.translate(shift, 0);
  ctx.fillStyle = 'rgba(0,0,0,0.26)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h - 2, w / 2 - 2, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  const body = ctx.createLinearGradient(0, y, 0, y + h);
  body.addColorStop(0, crust);
  body.addColorStop(1, '#9a6a3c');
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h / 2, w / 2 - 4, h / 2 - 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.fillStyle = 'rgba(255,240,210,0.42)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2 - 12, y + 20, 19, 8, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f0d8ab';
  ctx.lineWidth = 4;
  for (let i = 0; i < slashes; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 26 + i * 19, y + 20);
    ctx.quadraticCurveTo(x + 34 + i * 19, y + 38, x + 44 + i * 19, y + 52);
    ctx.stroke();
  }
  ctx.restore();
}

/** The basket of baguettes, standing end up like sheaves. */
function paintBaguetteBasket(ctx, kind, isB) {
  if (!shown(kind, isB)) return;
  const [x, y, w, h] = RECTS.basket;
  const lean = kind === 'turned' && isB ? 0.4 : 0;
  const sticks = kind === 'count' && isB ? 2 : 4;
  ctx.save();
  ctx.translate(x + w / 2, y + h);
  ctx.fillStyle = 'rgba(0,0,0,0.24)';
  ctx.beginPath();
  ctx.ellipse(0, -2, w / 2 - 6, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.rotate(lean);
  for (let i = 0; i < sticks; i += 1) {
    const t = (i - (sticks - 1) / 2) * 18;
    ctx.save();
    ctx.translate(t, -26);
    ctx.rotate(t * 0.007);
    ctx.fillStyle = kind === 'recolour' && isB && i === 1 ? '#8d5a2c' : '#d9a55f';
    fillRR(ctx, -9, -76, 18, 84, 9, ctx.fillStyle);
    ctx.fillStyle = 'rgba(255,240,210,0.45)';
    fillRR(ctx, -4, -70, 4, 60, 2, 'rgba(255,240,210,0.45)');
    ctx.restore();
  }
  ctx.fillStyle = PAL.wood;
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 4, -30);
  ctx.lineTo(w / 2 - 4, -30);
  ctx.lineTo(w / 2 - 12, 2);
  ctx.lineTo(-w / 2 + 12, 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PAL.woodDark;
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 6, -30 + i * 9);
    ctx.lineTo(w / 2 - 6, -30 + i * 9);
    ctx.stroke();
  }
  ctx.restore();
}

/** The rolling pin, lying across the table. */
function paintRollingPin(ctx, kind, isB) {
  if (!shown(kind, isB)) return;
  const [x, y, w, h] = RECTS.pin;
  const turn = kind === 'turned' && isB ? 0.72 : 0;
  const shift = kind === 'moved' && isB ? 20 : 0;
  ctx.save();
  ctx.translate(x + w / 2 + shift, y + h / 2);
  ctx.rotate(turn);
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  fillRR(ctx, -w / 2, 4, w, 16, 8, 'rgba(0,0,0,0.2)');
  ctx.fillStyle = PAL.woodLight;
  fillRR(ctx, -w / 2, -10, w, 20, 10, PAL.woodLight);
  ctx.fillStyle = PAL.woodDark;
  fillRR(ctx, -w / 2, -10, 22, 20, 10, PAL.woodDark);
  fillRR(ctx, w / 2 - 22, -10, 22, 20, 10, PAL.woodDark);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  fillRR(ctx, -w / 2 + 26, -6, w - 52, 4, 2, 'rgba(255,255,255,0.22)');
  ctx.restore();
}

/** The folded cloth at the end of the table. */
function paintFoldedCloth(ctx, kind, isB) {
  if (!shown(kind, isB)) return;
  const [x, y, w, h] = RECTS.cloth;
  const color = kind === 'recolour' && isB ? PAL.clothAlt : PAL.cloth;
  const lean = kind === 'turned' && isB ? 0.4 : 0;
  ctx.save();
  ctx.translate(x + w / 2, y + h);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 0, w / 2, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.rotate(lean);
  fillRR(ctx, -w / 2, -h + 10, w, h - 12, 4, color);
  ctx.fillStyle = 'rgba(0,0,0,0.17)';
  ctx.fillRect(-w / 2 + 6, -h + 38, w - 12, 6);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(-w / 2 + 6, -h + 18, w - 12, 5);
  ctx.restore();
}

/** A small proved roll, the kind that would still be warm on the table. */
function paintFlourRoll(ctx, kind, isB) {
  if (!shown(kind, isB)) return;
  const [x, y, w, h] = RECTS.roll;
  const shift = kind === 'moved' && isB ? 24 : 0;
  ctx.save();
  ctx.translate(shift, 0);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h - 2, w / 2 - 2, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  const crust = kind === 'recolour' && isB ? '#8d5a2c' : '#cf9a5c';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h / 2 - 2, w / 2 - 3, h / 2 - 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = crust;
  ctx.fill();
  ctx.fillStyle = 'rgba(255,240,210,0.45)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2 - 8, y + 14, 11, 5, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The tabby on the table end, tail curled. */
function paintTabbyCat(ctx, kind, isB) {
  if (!shown(kind, isB)) return;
  const [x, y, w, h] = RECTS.cat;
  const face = kind === 'flipped' && isB ? -1 : 1;
  const shift = kind === 'moved' && isB ? -14 : 0;
  const body = kind === 'recolour' && isB ? '#9aa2a8' : PAL.cat;
  ctx.save();
  ctx.translate(x + w / 2 + shift, y + h);
  ctx.fillStyle = 'rgba(0,0,0,0.24)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 30, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.scale(face, 1);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-20, 0);
  ctx.quadraticCurveTo(-30, -50, -7, -70);
  ctx.lineTo(7, -84);
  ctx.quadraticCurveTo(29, -86, 29, -56);
  ctx.quadraticCurveTo(29, -20, 18, 0);
  ctx.closePath();
  ctx.fill();
  fillCircle(ctx, 4, -90, 17, body);
  ctx.beginPath();
  ctx.moveTo(-9, -100);
  ctx.lineTo(-4, -116);
  ctx.lineTo(5, -103);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(9, -103);
  ctx.lineTo(18, -116);
  ctx.lineTo(20, -98);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PAL.catDark;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-16, -6);
  ctx.quadraticCurveTo(16, -14, 34, -4);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(40,30,20,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-6 + i * 10, -56 - i * 6);
    ctx.lineTo(-2 + i * 10, -38 - i * 6);
    ctx.stroke();
  }
  fillCircle(ctx, -2, -92, 2.6, 'rgba(30,24,18,0.9)');
  fillCircle(ctx, 12, -92, 2.6, 'rgba(30,24,18,0.9)');
  ctx.fillStyle = '#b07a6a';
  ctx.beginPath();
  ctx.moveTo(4, -86);
  ctx.lineTo(8, -86);
  ctx.lineTo(6, -83);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** A mouse on the table: the one thing that can arrive between the prints. */
function paintMouse(ctx, kind, isB) {
  if (!shown(kind, isB)) return;
  const [x, y, w, h] = RECTS.mouse;
  ctx.save();
  ctx.translate(x + w / 2, y + h);
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a29788';
  ctx.beginPath();
  ctx.ellipse(0, -14, 20, 12, -0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b8ad9c';
  fillCircle(ctx, 5, -25, 5, '#b8ad9c');
  fillCircle(ctx, 15, -27, 5, '#b8ad9c');
  ctx.fillStyle = '#b3a89a';
  ctx.beginPath();
  ctx.ellipse(14, -18, 9, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a7f74';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-18, -12);
  ctx.quadraticCurveTo(-30, -8, -26, 0);
  ctx.stroke();
  fillCircle(ctx, 18, -19, 1.9, '#231c16');
  ctx.restore();
}

/** A wooden spoon laid down: one of the small things that can arrive on the table. */
function paintWoodenSpoon(ctx, kind, isB) {
  if (!shown(kind, isB)) return;
  const [x, y, w, h] = RECTS.spoon;
  ctx.save();
  ctx.translate(x + w / 2, y + h);
  ctx.rotate(-0.62);
  ctx.fillStyle = 'rgba(0,0,0,0.24)';
  fillRR(ctx, -6, 2, 13, 74, 6, 'rgba(0,0,0,0.24)');
  ctx.fillStyle = '#d9b481';
  fillRR(ctx, -7, -62, 14, 68, 6, '#d9b481');
  ctx.beginPath();
  ctx.ellipse(0, -72, 18, 23, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#e2c092';
  ctx.fill();
  ctx.fillStyle = 'rgba(120,80,40,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, -72, 10, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The bread knife, blade and dark handle, lying in front of the loaves. */
function paintBreadKnife(ctx, kind, isB) {
  if (!shown(kind, isB)) return;
  const [x, y, w, h] = RECTS.knife;
  const turn = kind === 'turned' && isB ? 0.6 : 0;
  const shift = kind === 'moved' && isB ? 22 : 0;
  ctx.save();
  ctx.translate(x + w / 2 + shift, y + h - 6);
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  fillRR(ctx, -w / 2, 2, w, 7, 3, 'rgba(0,0,0,0.2)');
  ctx.rotate(turn);
  const blade = kind === 'recolour' && isB ? '#8e9aa6' : '#ccd3d8';
  ctx.fillStyle = blade;
  ctx.beginPath();
  ctx.moveTo(-w / 2, -3);
  ctx.lineTo(w / 2 - 40, -3);
  ctx.quadraticCurveTo(w / 2 - 30, 5, w / 2 - 44, 6);
  ctx.lineTo(-w / 2, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  fillRR(ctx, -w / 2 + 6, -1, w - 58, 2, 1, 'rgba(255,255,255,0.5)');
  ctx.fillStyle = PAL.woodDark;
  fillRR(ctx, w / 2 - 42, -6, 42, 13, 6, PAL.woodDark);
  ctx.fillStyle = PAL.brassDark;
  fillCircle(ctx, w / 2 - 30, 0, 2.2, PAL.brassDark);
  ctx.restore();
}

/** The salt crock: a squat pot with a wooden lid, in the foreground. */
function paintSaltCrock(ctx, kind, isB) {
  if (!shown(kind, isB)) return;
  const [x, y, w, h] = RECTS.crock;
  const shift = kind === 'moved' && isB ? 20 : 0;
  const body = kind === 'recolour' && isB ? '#7fa6a0' : '#c9bda3';
  ctx.save();
  ctx.translate(shift, 0);
  ctx.fillStyle = 'rgba(0,0,0,0.24)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h - 2, w / 2, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(x + 8, y + h);
  ctx.quadraticCurveTo(x - 2, y + h * 0.4, x + 14, y + 20);
  ctx.lineTo(x + w - 14, y + 20);
  ctx.quadraticCurveTo(x + w + 2, y + h * 0.4, x + w - 8, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.beginPath();
  ctx.moveTo(x + w - 26, y + 20);
  ctx.quadraticCurveTo(x + w - 6, y + h * 0.5, x + w - 8, y + h);
  ctx.lineTo(x + w - 22, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PAL.wood;
  fillRR(ctx, x + 8, y + 8, w - 16, 16, 5, PAL.wood);
  ctx.fillStyle = PAL.woodDark;
  fillCircle(ctx, x + w / 2, y + 12, 5, PAL.woodDark);
  ctx.fillStyle = PAL.ink;
  ctx.font = '700 9px "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SALT', x + w / 2, y + h - 18);
  ctx.restore();
}

/** A pat of flour spilt on the table: a scatter of pale grains, cheap to draw and easy to see. */
function paintFlourSpill(ctx, kind, isB) {
  if (!shown(kind, isB)) return;
  const [x, y, w, h] = RECTS.spill;
  ctx.save();
  ctx.globalAlpha = kind === 'recolour' && isB ? 0.5 : 0.85;
  const g = ctx.createRadialGradient(x + w / 2, y + h / 2, 2, x + w / 2, y + h / 2, w / 2);
  g.addColorStop(0, '#f6eeda');
  g.addColorStop(1, 'rgba(246,238,218,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Everything standing on the table, back row first so overlaps read right. */
const TABLE = [
  ['peel', paintBreadPeel],
  ['jug', paintMilkJug],
  ['bowl', paintProvingBowl],
  ['starter', paintStarterJar],
  ['plates', paintPlateStack],
  ['tin', paintSpiceTin],
  ['scoop', paintFlourScoop],
  ['jar-a', (ctx, kind, isB) => paintJar(ctx, 'jar-a', kind, isB)],
  ['jar-b', (ctx, kind, isB) => paintJar(ctx, 'jar-b', kind, isB)],
  ['jar-c', (ctx, kind, isB) => paintJar(ctx, 'jar-c', kind, isB)],
  ['scale', paintBalanceScale],
  ['loaf', paintRoundLoaf],
  ['basket', paintBaguetteBasket],
  ['pin', paintRollingPin],
  ['roll', paintFlourRoll],
  ['cloth', paintFoldedCloth],
  ['cat', paintTabbyCat],
  ['roll', paintFlourRoll],
  ['mouse', paintMouse],
  ['spoon', paintWoodenSpoon],
  ['spill', paintFlourSpill],
  ['knife', paintBreadKnife],
  ['crock', paintSaltCrock],
];

/**
 * Draw the whole bakehouse. `deltas` maps an object id to the kind of slip it carries on this
 * print (or omits it), `isB` says which print this is drawing, and `light` is the pull's hour.
 */
export function paintBakehouse(ctx, deltas, isB, light = null) {
  paintBackWall(ctx);
  paintWindow(ctx, deltas.window, isB);
  paintSlateTally(ctx, deltas.tally, isB);
  paintOvenMouth(ctx, deltas.oven, isB);
  paintHerbs(ctx, deltas.herbs, isB);
  paintTable(ctx);
  for (const [id, painter] of TABLE) painter(ctx, deltas[id], isB);
  paintHangingLamp(ctx, deltas.lamp, isB);
  if (deltas.lamp !== 'gone') {
    ctx.save();
    ctx.globalAlpha = deltas.lamp === 'lit' && isB ? 0.08 : 0.16;
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = '#4a2c10';
    ctx.fillRect(0, 0, ART.w, ART.h);
    ctx.restore();
  }
  if (light) {
    // The hour's own light, multiplied over the paint: one tint for both prints of a pull, a
    // different tint for each pull, so the ladder reads as three hours and not three copies.
    const wash = ctx.createLinearGradient(0, 0, ART.w * 0.35, ART.h);
    wash.addColorStop(0, light.top);
    wash.addColorStop(1, light.bottom);
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = light.alpha;
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, ART.w, ART.h);
    ctx.restore();
  }
  // A little light lifted back in, so the dark end of the table never reads as an empty hole.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.1;
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(0, 0, ART.w, ART.h);
  ctx.restore();
  ctx.save();
  const vig = ctx.createRadialGradient(500, 340, 300, 500, 340, 720);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.34)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, ART.w, ART.h);
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = '#f0d2a0';
  ctx.fillRect(0, 0, ART.w, 3);
  ctx.restore();
}

export const SPOTS = Object.keys(RECTS);
export const _primitives = { rr, circle, glow };
