// The bakehouse at four in the morning. Drawn once, then drawn again with eight changes.
import { FONT } from './theme.js';
import { fillRR, fillCircle, glow, grain } from './paint.js';

export const ART = { w: 1000, h: 700 };

export const RECTS = {
  window: [26, 20, 250, 200], tally: [292, 28, 220, 150], oven: [528, 58, 300, 232],
  herbs: [844, 26, 74, 120], lamp: [936, 0, 64, 196],
  jug: [40, 332, 96, 120], starter: [150, 344, 66, 108], plates: [228, 352, 74, 100],
  tin: [314, 336, 66, 116], 'jar-a': [392, 330, 76, 122], 'jar-b': [480, 330, 76, 122],
  'jar-c': [568, 330, 76, 122], scale: [656, 318, 66, 134], bowl: [740, 340, 104, 100],
  basket: [856, 318, 122, 122], peel: [16, 430, 80, 210], pin: [104, 458, 140, 64],
  cat: [258, 420, 80, 150], scoop: [352, 486, 100, 66], loaf: [464, 462, 110, 100],
  cloth: [586, 470, 96, 80], roll: [694, 486, 80, 58], mouse: [786, 492, 60, 44],
  spoon: [858, 462, 64, 88], knife: [104, 556, 176, 44], crock: [316, 552, 76, 76],
  spill: [430, 566, 150, 60],
};

export const SPOTS = Object.keys(RECTS);

// --- pigments, warm browns with one amber accent
const C = {
  wall: '#7d5535', wallDk: '#5d3d26', tileTop: '#c6b18b', wood: '#8a5f36',
  woodDk: '#66452a', woodLt: '#b08350', slate: '#33403a', brass: '#b0833f',
  brassDk: '#7c5726', brassLt: '#dcb268', cream: '#efe2c4', paper: '#e6d7b4',
  fire: '#f0842a', fireDk: '#c8541c', sky: '#22304f', skyLt: '#3d5285',
  moon: '#f6ecc6', milk: '#efe1c6', glass: '#3d4f4f', dough: '#d9c08d',
  wicker: '#94683c', wickerLt: '#bb8a4d', fur: '#c79a66', furDk: '#93704a',
  steel: '#b9c2c4', mouse: '#a8a49a', flour: '#e8dbb9', red: '#c9563f',
};

const FF = typeof FONT === 'string' ? FONT : 'sans-serif';

// --- helpers: two-stop vertical ramp across a band of the art space.
function ramp(ctx, y0, y1, top, bot, x0 = 0, x1 = ART.w) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, top); g.addColorStop(1, bot);
  ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
}
// Contact shadow: the flat ink ellipse every table prop stands on.
function ground(ctx, cx, cy, rx, ry = rx * 0.26) {
  ctx.save(); ctx.globalAlpha = 0.24; ctx.fillStyle = '#3a2415';
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 6.284); ctx.fill(); ctx.restore();
}
// Text that never grows wider than its box: shrink until it fits.
function fitText(ctx, s, x, y, size, w, col, align = 'center') {
  ctx.save(); ctx.font = `${size}px ${FF}`; ctx.textAlign = align;
  const m = ctx.measureText(s).width;
  if (m > w) ctx.font = `${Math.max(7, Math.floor(size * w / m))}px ${FF}`;
  ctx.fillStyle = col; ctx.fillText(s, x, y); ctx.restore();
}
// Rotate about a pivot inside a drawing, so tilts stay close to the bbox.
function tilt(ctx, ox, oy, cx, cy, rot, draw) {
  ctx.save(); ctx.translate(ox + cx, oy + cy); ctx.rotate(rot);
  ctx.translate(-cx, -cy); draw(ctx); ctx.restore();
}
// Mirror a drawing about its own vertical centre line.
function flip(ctx, ox, oy, cx, cy, f, draw) {
  ctx.save(); ctx.translate(ox + cx, oy + cy); ctx.scale(f, 1);
  ctx.translate(-cx, -cy); draw(ctx); ctx.restore();
}

// --- back wall: warm plaster over a tiled dado
function paintWall(ctx) {
  ramp(ctx, 0, 290, C.wall, C.wallDk);
  for (let r = 0, y = 30; y < 284; y += 30, r++)               // courses
    for (let x = r % 2 ? -44 : 0; x < 1000; x += 88) {
      ctx.globalAlpha = 0.05; ctx.fillStyle = r % 2 ? '#000' : '#fff'; ctx.fillRect(x + 2, y + 2, 84, 26);
    }
  ctx.globalAlpha = 1; ctx.fillStyle = '#4a3320'; ctx.fillRect(0, 290, 1000, 14);
  ramp(ctx, 304, 436, '#8f7a52', '#6a5335');                   // tiled dado
  ctx.globalAlpha = 0.18; ctx.fillStyle = C.tileTop;
  for (let y = 304; y < 434; y += 22) ctx.fillRect(0, y, 1000, 2);
  ctx.globalAlpha = 1; ctx.fillStyle = '#4a3822';
  for (let y = 304, r = 0; y < 434; y += 22, r++)
    for (let x = r % 2 ? -28 : 0; x < 1000; x += 56) ctx.fillRect(x + 28, y, 2, 20);
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(0, 304, 1000, 10);
}

// --- window: night sky, moon, dark rooftops, cross muntins, curtain each side
function paintWindow(ctx, o, k) {
  const [x, y, w, h] = RECTS.window, lit = k.has('lit'), re = k.has('recolour');
  const cur = re ? '#3f7d78' : C.red, curDk = re ? '#22504f' : '#a3402f';
  fillRR(ctx, x - 8, y - 8, w + 16, h + 16, 4, C.woodDk);         // outer casing
  fillRR(ctx, x, y, w, h, 2, C.wood);
  ramp(ctx, y + 6, y + h - 6, re ? '#6d9152' : lit ? '#f0b96a' : C.skyLt,
    re ? '#26391f' : lit ? '#8a4f14' : C.sky, x + 7, x + w - 7);
  ctx.save(); ctx.beginPath(); ctx.rect(x + 7, y + 7, w - 14, h - 14); ctx.clip();
  ctx.fillStyle = '#2a2018';                                   // rooftops
  ctx.beginPath(); ctx.moveTo(x, y + 132); ctx.lineTo(x + 44, y + 104); ctx.lineTo(x + 90, y + 132);
  ctx.lineTo(x + 90, y + h); ctx.lineTo(x, y + h); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 96, y + 150); ctx.lineTo(x + 144, y + 118); ctx.lineTo(x + 194, y + 150);
  ctx.lineTo(x + 194, y + h); ctx.lineTo(x + 96, y + h); ctx.fill();
  ctx.fillRect(x + 200, y + 126, 58, h);
  if (lit) glow(ctx, x + w / 2, y + h / 2, 155, 'rgba(255,208,124,0.85)');
  ctx.fillStyle = lit ? '#ffe0a0' : '#7a5a33';                 // one lit pane, one dark
  ctx.fillRect(x + 116, y + 158, 14, 16);
  ctx.fillStyle = lit ? '#ffcf7e' : '#10151b';
  ctx.fillRect(x + 166, y + 152, 14, 16); ctx.fillRect(x + 214, y + 142, 12, 14);
  const mx = lit ? x + w - 86 : x + w - 56, my = lit ? y + 46 : y + 60, mr = lit ? 25 : 19;
  fillCircle(ctx, mx, my, mr + 22, lit ? 'rgba(255,238,190,0.16)' : 'rgba(246,236,198,0.08)');
  fillCircle(ctx, mx, my, mr, C.moon);
  fillCircle(ctx, mx + 8, my - 6, mr, lit ? '#2b3550' : C.skyLt); // the bite out of the disc
  ctx.restore();
  ctx.strokeStyle = C.woodDk; ctx.lineWidth = 8; ctx.beginPath(); // muntins
  ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke();
  ctx.fillStyle = cur;                                          // curtains, tied back
  ctx.beginPath(); ctx.moveTo(x + 2, y + 2); ctx.quadraticCurveTo(x + 40, y + 4, x + 34, y + 96);
  ctx.quadraticCurveTo(x + 40, y + h - 6, x + 2, y + h - 2); ctx.fill();
  ctx.fillStyle = curDk;
  ctx.beginPath(); ctx.moveTo(x + w - 2, y + 2); ctx.quadraticCurveTo(x + w - 40, y + 4, x + w - 34, y + 96);
  ctx.quadraticCurveTo(x + w - 40, y + h - 6, x + w - 2, y + h - 2); ctx.fill();
  ctx.fillStyle = C.brass; ctx.fillRect(x + 6, y + 92, 24, 5); ctx.fillRect(x + w - 30, y + 92, 24, 5);
}

// --- tally: slate in a wood frame, dark slate, cream chalk reading NIGHT COUNT, a big number 42
function paintTally(ctx, o, k) {
  const [x, y, w, h] = RECTS.tally;
  fillRR(ctx, x - 7, y - 7, w + 14, h + 14, 3, C.wood);
  fillRR(ctx, x, y, w, h, 1, C.slate);
  ctx.globalAlpha = 0.16; ctx.fillStyle = '#9fd0bd';
  ctx.beginPath(); ctx.ellipse(x + 62, y + 54, 48, 20, -0.5, 0, 6.284); ctx.fill(); ctx.globalAlpha = 1;
  fitText(ctx, 'NIGHT COUNT', x + 20, y + 40, 19, w - 40, C.cream, 'left');
  ctx.globalAlpha = 0.8; ctx.fillStyle = C.cream; ctx.fillRect(x + 20, y + 48, w - 40, 2); ctx.globalAlpha = 1;
  fitText(ctx, k.has('count') ? '37' : '42', x + 24, y + 120, 74, 108, C.cream, 'left');
  ctx.strokeStyle = 'rgba(239,226,196,0.7)'; ctx.lineWidth = 3; ctx.beginPath();
  ctx.moveTo(x + 146, y + 102); ctx.lineTo(x + w - 20, y + 102);
  ctx.moveTo(x + 146, y + 118); ctx.lineTo(x + w - 34, y + 118); ctx.stroke();
}

// --- oven: brick arch, deep dark mouth, fire inside, brass plate reading OVEN 2
function paintOven(ctx, o, k) {
  const [x, y, w, h] = RECTS.oven, out = k.has('lit'), cool = k.has('recolour');
  const cx = x + w / 2, mx = x + 14, mw = w - 28;
  fillRR(ctx, x + 106, y, 88, 76, 3, cool ? '#5a7280' : '#8a4a2c'); // chimney breast
  fillRR(ctx, x + 100, y - 2, 100, 10, 3, cool ? '#3e5262' : '#6a3a20');
  ctx.save(); ctx.beginPath();                                     // brick mass
  ctx.moveTo(mx, y + h); ctx.lineTo(mx, y + 160);
  ctx.ellipse(cx, y + 160, mw / 2, 120, 0, Math.PI, 0);
  ctx.lineTo(mx + mw, y + h); ctx.closePath(); ctx.clip();
  ramp(ctx, y + 30, y + h, cool ? '#6f8a96' : '#a4633d', cool ? '#3f5666' : '#7a4a2c');
  ctx.strokeStyle = cool ? 'rgba(30,50,62,0.4)' : 'rgba(70,42,24,0.35)'; ctx.lineWidth = 2;
  for (let r = 0; r < 8; r++) {
    const yy = y + 34 + r * 24, off = r % 2 ? 18 : 0;
    ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); ctx.stroke();
    for (let xx = x + off; xx < x + w; xx += 36) {
      ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx, yy + 24); ctx.stroke();
    }
  }
  // the mouth: warm and blazing, or cold with a bed of ash
  const ox0 = cx - 70, ow = 140, ot = y + 126, ob = y + h - 8;
  ctx.beginPath(); ctx.moveTo(ox0, ob); ctx.lineTo(ox0, ot + 34);
  ctx.quadraticCurveTo(ox0, ot, ox0 + 34, ot); ctx.lineTo(ox0 + ow - 34, ot);
  ctx.quadraticCurveTo(ox0 + ow, ot, ox0 + ow, ot + 34); ctx.lineTo(ox0 + ow, ob); ctx.closePath();
  ctx.fillStyle = '#241a15'; ctx.fill();
  ctx.save(); ctx.clip();
  if (out) {
    ramp(ctx, ot, ob, '#574c44', '#211d1a');
    ctx.fillStyle = '#8a7e73'; ctx.beginPath(); ctx.ellipse(cx, ob - 14, 58, 16, 0, 0, 6.284); ctx.fill();
    ctx.fillStyle = '#d9d2c8'; ctx.fillRect(cx - 44, ob - 22, 18, 4); ctx.fillRect(cx + 12, ob - 18, 22, 4);
  } else {
    ramp(ctx, ot, ob, C.fire, C.fireDk);
    fillCircle(ctx, cx, ob - 34, 54, 'rgba(255,226,150,0.9)');
    fillCircle(ctx, cx, ob - 40, 29, '#fff0c0');
    ctx.fillStyle = '#7a3a17';
    for (let i = 0; i < 4; i++) {                                  // logs across the fire
      ctx.save(); ctx.translate(cx - 33 + i * 22, ob - 20); ctx.rotate(-0.25 + i * 0.12);
      ctx.fillRect(-22, -5, 44, 10); ctx.restore();
    }
  }
  ctx.restore();
  ctx.fillStyle = 'rgba(40,24,12,0.28)'; ctx.fillRect(mx, y + h - 12, mw, 12);
  ctx.restore();
  fillRR(ctx, cx - 52, y + 92, 104, 28, 5, C.brass);              // brass plate
  fillRR(ctx, cx - 48, y + 96, 96, 20, 3, C.brassDk);
  fitText(ctx, 'OVEN 2', cx, y + 111, 15, 80, C.brassLt);
}

// --- herbs: a bunch of thyme hung from a nail
function paintHerbs(ctx) {
  const [x, y, w, h] = RECTS.herbs;
  fillCircle(ctx, x + w / 2, y + 8, 5, C.brass);                   // nail
  ctx.strokeStyle = '#b6a887'; ctx.lineWidth = 2; ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 8); ctx.lineTo(x + w / 2 - 20, y + 26);
  ctx.moveTo(x + w / 2, y + 8); ctx.lineTo(x + w / 2 + 20, y + 26); ctx.stroke();
  ctx.fillStyle = '#6b6a42'; ctx.fillRect(x + w / 2 - 24, y + 20, 48, 9); // twine wrap
  ctx.strokeStyle = '#7e8a52'; ctx.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    const tip = x + 5 + i * 7.2;                                   // stems splaying down
    ctx.beginPath(); ctx.moveTo(x + w / 2 - 16 + i * 4, y + 27);
    ctx.lineTo(tip, y + h - 8 - (i % 3) * 9); ctx.stroke();
    for (let j = 0; j < 3; j++) {
      const t = 0.34 + j * 0.24;
      fillCircle(ctx, tip - 4, y + 40 + (h - 56) * t, 3.4, i % 2 ? '#8e9a5e' : '#6f7c46');
    }
  }
}

// --- lamp: brass cone shade on a cord, bright underside
function paintLamp(ctx, o, k) {
  const [x, y, w] = RECTS.lamp, on = !k.has('lit'), cx = x + w / 2, cy = y + 158;
  if (on) {
    glow(ctx, cx, cy + 20, 150, 'rgba(255,186,88,0.46)');
    glow(ctx, cx, cy + 26, 64, 'rgba(255,226,150,0.5)');
  }
  ctx.strokeStyle = '#2a1d11'; ctx.lineWidth = 3; ctx.beginPath();
  ctx.moveTo(cx, y); ctx.lineTo(cx, y + 116); ctx.stroke();
  fillRR(ctx, x + 5, y + 116, w - 10, 11, 4, C.brass);
  fillCircle(ctx, cx, y + 132, 13, C.brass);                       // brass cone shade
  ctx.beginPath(); ctx.moveTo(cx - 30, y + 154); ctx.lineTo(cx + 30, y + 154);
  ctx.lineTo(cx + 12, y + 130); ctx.lineTo(cx - 12, y + 130); ctx.closePath();
  ctx.fillStyle = C.brass; ctx.fill();
  ctx.fillStyle = C.brassDk; ctx.fillRect(cx - 12, y + 148, 24, 6);
  fillCircle(ctx, cx, y + 158, 11, on ? '#ffe6a2' : '#3a3128');    // bright underside
  ctx.fillStyle = on ? 'rgba(255,232,164,0.35)' : C.brassDk;
  ctx.beginPath(); ctx.ellipse(cx, y + 162, 26, 7, 0, 0, 6.284); ctx.fill();
  ctx.globalAlpha = 0.5; ctx.fillStyle = C.brassLt;
  ctx.beginPath(); ctx.ellipse(cx - 8, y + 140, 4, 9, 0.2, 0, 6.284); ctx.fill(); ctx.globalAlpha = 1;
}

// --- table: warm work table in slight perspective, pale lit top edge
function paintTable(ctx) {
  const g = ctx.createLinearGradient(0, 400, 0, 444);
  g.addColorStop(0, 'rgba(20,10,6,0)'); g.addColorStop(1, 'rgba(20,10,6,0.22)');
  ctx.fillStyle = g; ctx.fillRect(0, 400, ART.w, 44);                  // contact shadow
  const top = ctx.createLinearGradient(0, 436, 0, 700);
  top.addColorStop(0, '#a87c54'); top.addColorStop(1, '#805e3c');
  ctx.beginPath(); ctx.moveTo(0, 446); ctx.lineTo(40, 436);            // slight perspective
  ctx.lineTo(960, 436); ctx.lineTo(1000, 446);
  ctx.lineTo(1000, 700); ctx.lineTo(0, 700); ctx.closePath();
  ctx.fillStyle = top; ctx.fill();
  ctx.strokeStyle = 'rgba(224,187,132,0.12)'; ctx.lineWidth = 2;
  for (let i = 1; i < 8; i++) {
    ctx.beginPath(); ctx.moveTo(40 + 920 * i / 8, 440); ctx.lineTo(1000 * i / 8, 700); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(224,187,132,0.08)';
  for (const yy of [492, 552, 624]) { ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(1000, yy); ctx.stroke(); }
  ctx.strokeStyle = '#d9b585'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(40, 438); ctx.lineTo(960, 438); ctx.stroke();  // lit top edge
  ctx.strokeStyle = 'rgba(255,224,170,0.45)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(40, 433); ctx.lineTo(960, 433); ctx.stroke();
  ctx.fillStyle = 'rgba(232,204,162,0.55)'; ctx.fillRect(0, 684, ART.w, 16);  // pale front edge
}

// --- jug: pale milk jug, spout one side, handle the other
function paintJug(ctx, o, k) {
  const [x, y, w, h] = RECTS.jug, fill = k.has('recolour') ? '#7f9bb0' : C.milk;
  ground(ctx, o.x + x + 48, o.y + y + h, 34);
  flip(ctx, o.x, o.y, x + w / 2, y + h, k.has('flipped') ? -1 : 1, g => {
    g.beginPath(); g.moveTo(x + 16, y + 46); g.lineTo(x - 2, y + 26);  // spout, left
    g.lineTo(x + 12, y + 32); g.lineTo(x + 18, y + 56); g.closePath(); g.fillStyle = fill; g.fill();
    g.beginPath(); g.moveTo(x + 14, y + 30); g.lineTo(x + w - 14, y + 30);
    g.lineTo(x + w - 6, y + h); g.lineTo(x + 6, y + h); g.closePath(); g.fillStyle = fill; g.fill();
    g.globalAlpha = 0.18; g.fillStyle = '#5a3a25'; g.fillRect(x + w - 24, y + 34, 16, h - 40); g.globalAlpha = 1;
    g.strokeStyle = fill; g.lineWidth = 7;                            // handle, right
    g.beginPath(); g.arc(x + w - 15, y + 56, 18, -1.4, 1.4); g.stroke();
    fillRR(g, x + 12, y + 18, w - 24, 15, 4, '#d8c8a6');              // lip band
    g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(x + 22, y + 50, 5, h - 64);
  });
}

// --- starter: glass jar of pale dough with bubbles and a brass lid
function paintStarter(ctx, o, k) {
  const [x, y, w, h] = RECTS.starter, hue = k.has('recolour');
  ground(ctx, o.x + x + 33, o.y + y + h, 22);
  fillRR(ctx, x + 6, y + 14, w - 12, h - 20, 8, C.glass);           // glass jar
  ramp(ctx, y + 50, y + h - 8, hue ? '#b479ae' : C.dough, hue ? '#6b4478' : '#bda06e', x + 8, x + w - 8); // pale dough
  fillCircle(ctx, x + 22, y + 62, 5, '#fff6d8'); fillCircle(ctx, x + 40, y + 78, 4, '#fff6d8');
  fillCircle(ctx, x + 28, y + 94, 3, '#fff6d8'); fillCircle(ctx, x + 46, y + 58, 3, '#fff6d8');
  fillCircle(ctx, x + 34, y + 46, 4, '#fff6d8');
  fillRR(ctx, x + 4, y + 6, w - 8, 14, 4, C.brass);                  // brass lid
  ctx.fillStyle = C.brassLt; ctx.fillRect(x + 8, y + 8, w - 16, 4);
  ctx.globalAlpha = 0.22; ctx.fillStyle = '#fff'; ctx.fillRect(x + 12, y + 24, 4, h - 32); ctx.globalAlpha = 1;
}

// --- plates: a stack of 7 cream plates
function paintPlates(ctx, o, k) {
  const [x, y, w, h] = RECTS.plates, n = k.has('count') ? 2 : 7, step = k.has('count') ? 18 : 12;
  ground(ctx, o.x + x + w / 2, o.y + y + h - 4, 32);
  for (let i = 0; i < n; i++) {
    const yy = y + h - 14 - i * step;
    fillRR(ctx, x + 3, yy + 6, w - 6, 9, 4, '#c6b18c');
    ctx.beginPath(); ctx.ellipse(x + w / 2, yy, w / 2 - 3, 7, 0, 0, 6.284);
    ctx.fillStyle = i % 2 ? C.cream : '#f6ecd6'; ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.fillRect(x + 10, y + h - 16 - (n - 1) * step, w - 20, 2);
}

// --- tin: red-brown spice tin with a paper label
function paintTin(ctx, o, k) {
  const [x, y, w, h] = RECTS.tin;
  ground(ctx, o.x + x + 33, o.y + y + h - 4, 28);
  fillRR(ctx, x, y, w, h, 2, k.has('recolour') ? '#4f7d78' : '#8d3f2a'); // spice tin
  ctx.fillStyle = '#6d2c1b'; ctx.fillRect(x, y, w, 7);
  fillRR(ctx, x + 6, y + 14, w - 12, h - 20, 2, C.paper);               // paper label
  fitText(ctx, 'SPICE', x + w / 2, y + 40, 16, w - 18, '#6b4a2d');
  fitText(ctx, 'NUTMEG', x + w / 2, y + 60, 11, w - 18, '#8a6a44');
  ctx.setLineDash([2, 3]); ctx.strokeStyle = '#a98a5e'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 10, y + 72); ctx.lineTo(x + w - 10, y + 72); ctx.stroke(); ctx.setLineDash([]);
  ctx.globalAlpha = 0.22; ctx.fillStyle = '#fff'; ctx.fillRect(x + 4, y + 14, 3, h - 22); ctx.globalAlpha = 1;
}

// --- jars: jar with a brass lid and a paper label
function paintJar(ctx, o, k, rgb, label, alt) {
  const [x, y, w, h] = RECTS[o.id], hue = k.has('recolour');
  ground(ctx, o.x + x + w / 2, o.y + y + h - 4, 26);
  fillRR(ctx, x + 8, y + 30, w - 16, h - 36, 3, hue ? alt : rgb);
  ctx.globalAlpha = 0.16; ctx.fillStyle = '#fff';
  ctx.fillRect(x + 12, y + 34, 8, h - 44); ctx.globalAlpha = 1;
  fillRR(ctx, x + 4, y + 20, w - 8, 13, 3, C.brass);                    // brass lid
  ctx.fillStyle = C.brassLt; ctx.fillRect(x + 8, y + 22, w - 16, 3);
  fillRR(ctx, x + 12, y + 52, w - 24, h - 66, 2, C.paper);              // paper label
  fitText(ctx, label, x + w / 2, y + h - 34, label.length > 6 ? 9 : 11, w - 26, '#5a3a25');
}

// --- scale: brass balance, two pans on a beam
function paintScale(ctx, o, k) {
  const [x, y, w, h] = RECTS.scale, cx = x + w / 2, beam = 0.1;
  const met = k.has('recolour') ? '#7f9bb0' : C.brass;
  const metDk = k.has('recolour') ? '#33566e' : C.brassDk;
  const metLt = k.has('recolour') ? '#d3e6f2' : C.brassLt;
  ground(ctx, o.x + cx, o.y + y + h - 2, 32);
  flip(ctx, o.x, o.y, cx, y + h / 2, k.has('flipped') ? -1 : 1, g => {
    fillRR(g, x + 6, y + h - 12, w - 12, 12, 3, metDk);                 // base
    fillRR(g, cx - 22, y + h - 15, 16, 9, 3, met);                      // front foot, off centre
    fillRR(g, cx - 5, y + 34, 10, h - 44, 2, met);                      // column
    g.save(); g.translate(cx, y + 36); g.rotate(beam);
    fillRR(g, -26, -3, 52, 6, 3, met);
    fillCircle(g, 0, 0, 6, metLt);
    for (const s of [-1, 1]) {
      g.strokeStyle = k.has('recolour') ? '#8ea8ba' : '#9a8a68'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(s * 24, 0); g.lineTo(s * 24, 54); g.stroke();
      g.fillStyle = met; g.beginPath(); g.ellipse(s * 24, 54, 15, 4, 0, 0, 6.284); g.fill();
      g.fillStyle = metDk; g.beginPath(); g.ellipse(s * 24, 58, 13, 4, 0, 0, 6.284); g.fill();
      g.fillStyle = '#5a3a25'; g.beginPath(); g.ellipse(s * 24, 52, 9, 2.5, 0, 0, 6.284); g.fill();
      if (s < 0) {                                                  // a weight in one pan only
        g.fillStyle = '#5a3a25'; g.beginPath(); g.ellipse(s * 24, 44, 9, 9, 0, 0, 6.284); g.fill();
        g.fillStyle = '#8a6a44'; g.fillRect(s * 24 - 5, 34, 10, 3);
      }
    }
    g.restore();
  });
}

// --- bowl: proving bowl with a teal cloth over it
function paintBowl(ctx, o, k) {
  const [x, y, w, h] = RECTS.bowl;
  ground(ctx, o.x + x + w / 2, o.y + y + h, 44);
  ctx.beginPath(); ctx.moveTo(x + 8, y + 34); ctx.lineTo(x + w - 8, y + 34);
  ctx.quadraticCurveTo(x + w - 22, y + h, x + w / 2, y + h);
  ctx.quadraticCurveTo(x + 22, y + h, x + 8, y + 34); ctx.closePath();
  ctx.fillStyle = C.milk; ctx.fill();
  ctx.globalAlpha = 0.16; ctx.fillStyle = '#5a3a25'; ctx.fillRect(x + w - 30, y + 38, 22, 44); ctx.globalAlpha = 1;
  ctx.fillStyle = k.has('recolour') ? '#c97a3f' : '#3f7d78';           // teal cloth
  ctx.beginPath(); ctx.moveTo(x + 4, y + 30); ctx.quadraticCurveTo(x + w / 2, y + 2, x + w - 4, y + 30);
  ctx.quadraticCurveTo(x + w / 2, y + 46, x + 4, y + 30); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 4, y + 30); ctx.lineTo(x - 5, y + 52); ctx.lineTo(x + 18, y + 34); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + w - 4, y + 30); ctx.lineTo(x + w + 3, y + 54); ctx.lineTo(x + w - 20, y + 33); ctx.fill();
  ctx.strokeStyle = 'rgba(10,30,30,0.25)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 24, y + 16); ctx.quadraticCurveTo(x + w / 2, y + 30, x + w - 24, y + 16); ctx.stroke();
}

// --- basket: wicker basket holding four baguettes standing end-up like sheaves
function paintBasket(ctx, o, k) {
  const [x, y, w, h] = RECTS.basket, n = k.has('count') ? 2 : 4;
  const body = k.has('recolour') ? '#4f7d78' : C.wicker;               // wicker, or dyed teal
  const bodyLt = k.has('recolour') ? '#7fb0aa' : C.wickerLt;
  const seam = k.has('recolour') ? '#23504d' : '#5c3b1f';
  ground(ctx, o.x + x + w / 2, o.y + y + h - 2, 52);
  for (let i = 0; i < n; i++) {                                        // baguettes, end-up
    const bx = n === 2 ? x + w / 2 + (i ? 26 : -26) : x + 30 + i * (w - 60) / 3;
    ctx.save(); ctx.translate(bx, y + 46); ctx.rotate(i % 2 ? -0.42 : 0.34);
    fillRR(ctx, -11, -32, 22, 64, 10, '#c99b5c');
    ctx.fillStyle = '#a8783f'; ctx.beginPath(); ctx.ellipse(0, -24, 10, 8, 0, 0, 6.284); ctx.fill();
    ctx.strokeStyle = '#7c5127'; ctx.lineWidth = 2; ctx.beginPath();
    ctx.moveTo(-6, -8); ctx.lineTo(6, -12); ctx.moveTo(-7, 6); ctx.lineTo(7, 2); ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath(); ctx.moveTo(x + 4, y + 52); ctx.lineTo(x + w - 4, y + 52);
  ctx.lineTo(x + w - 16, y + h); ctx.lineTo(x + 16, y + h); ctx.closePath();
  ctx.fillStyle = body; ctx.fill();
  ctx.strokeStyle = seam; ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    const yy = y + 52 + i * (h - 52) / 4;
    ctx.beginPath(); ctx.moveTo(x + 4 + i * 2, yy); ctx.lineTo(x + w - 4 - i * 2, yy); ctx.stroke();
  }
  ctx.strokeStyle = bodyLt;
  for (let i = 0; i < 9; i++) {
    const xx = x + 10 + i * (w - 20) / 8;
    ctx.beginPath(); ctx.moveTo(xx, y + 54); ctx.lineTo(x + w / 2 + (xx - x - w / 2) * 0.6, y + h); ctx.stroke();
  }
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + 2, y + 52); ctx.lineTo(x + w - 2, y + 52); ctx.stroke();
}

// --- peel: a long wooden peel leaning
function paintPeel(ctx, o) {
  const [x, y, w, h] = RECTS.peel;
  ground(ctx, o.x + x + 44, o.y + y + h - 6, 20, 6);
  tilt(ctx, o.x, o.y, x + 44, y + h - 16, -0.18, g => {
    fillRR(g, x + 36, y + 44, 13, h - 58, 5, C.woodLt);                // handle
    g.beginPath(); g.moveTo(x + 26, y + 8); g.lineTo(x + 56, y + 8);    // paddle
    g.lineTo(x + 60, y + 72); g.lineTo(x + 22, y + 72); g.closePath();
    g.fillStyle = '#8a6239'; g.fill();
    g.fillStyle = 'rgba(40,20,8,0.22)';
    g.fillRect(x + 36, y + 16, 3, 50); g.fillRect(x + 46, y + 16, 3, 50);
  });
}

// --- pin: a rolling pin lying down with dark handles
function paintPin(ctx, o) {
  const [x, y, w, h] = RECTS.pin;
  ground(ctx, o.x + x + w / 2, o.y + y + h - 8, 60, 8);
  tilt(ctx, o.x, o.y, x + w / 2, y + h / 2, -0.06, g => {
    fillRR(g, x + 2, y + 20, 24, 17, 4, '#6a4a2c');                    // dark handles
    fillRR(g, x + w - 26, y + 20, 24, 17, 4, '#6a4a2c');
    fillRR(g, x + 22, y + 16, w - 44, 25, 11, '#c9a878');              // barrel
    g.fillStyle = 'rgba(255,246,220,0.45)'; g.fillRect(x + 34, y + 20, w - 68, 4);
    g.fillStyle = 'rgba(70,40,20,0.22)'; g.fillRect(x + 34, y + 36, w - 68, 4);
  });
}

// --- cat: a tabby cat sitting with a curled tail and two dark eyes
function paintCat(ctx, o, k) {
  const [x, y, w, h] = RECTS.cat;
  const fur = k.has('recolour') ? '#7f9bb0' : C.fur, furDk = k.has('recolour') ? '#3f5e78' : C.furDk;
  ground(ctx, o.x + x + w / 2, o.y + y + h - 4, 28);
  flip(ctx, o.x, o.y, x + w / 2, y + h - 6, k.has('flipped') ? -1 : 1, g => {
    g.fillStyle = furDk;                                               // curled tail
    g.beginPath(); g.ellipse(x + 58, y + 130, 21, 8, 0.2, 0, 6.284); g.fill();
    g.fillStyle = fur;
    g.beginPath(); g.ellipse(x + 40, y + 104, 23, 31, 0, 0, 6.284); g.fill(); // haunch
    g.beginPath(); g.ellipse(x + 34, y + 74, 16, 30, -0.08, 0, 6.284); g.fill();
    g.beginPath(); g.moveTo(x + 17, y + 30); g.lineTo(x + 19, y + 14);
    g.lineTo(x + 31, y + 27); g.fill();                                // ears
    g.beginPath(); g.moveTo(x + 43, y + 25); g.lineTo(x + 52, y + 12);
    g.lineTo(x + 53, y + 31); g.fill();
    fillCircle(g, x + 35, y + 39, 18, fur);                            // head
    fillCircle(g, x + 28, y + 39, 5, '#efe2c4'); fillCircle(g, x + 44, y + 39, 5, '#efe2c4');
    fillCircle(g, x + 28, y + 39, 2.4, '#22252a'); fillCircle(g, x + 44, y + 39, 2.4, '#22252a');
    g.fillStyle = '#e8a08a'; g.beginPath(); g.ellipse(x + 35, y + 47, 3, 2, 0, 0, 6.284); g.fill();
    g.strokeStyle = k.has('recolour') ? 'rgba(24,44,62,0.5)' : 'rgba(60,34,14,0.4)'; g.lineWidth = 3; // stripes
    g.beginPath(); g.moveTo(x + 25, y + 94); g.lineTo(x + 36, y + 98);
    g.moveTo(x + 26, y + 110); g.lineTo(x + 37, y + 114);
    g.moveTo(x + 29, y + 126); g.lineTo(x + 40, y + 130); g.stroke();
    g.fillStyle = fur; g.beginPath(); g.ellipse(x + 24, y + 138, 12, 5, 0.1, 0, 6.284); g.fill();
  });
}

// --- scoop: brass flour scoop with a scoop of flour
function paintScoop(ctx, o, k) {
  const [x, y, w] = RECTS.scoop;
  ground(ctx, o.x + x + 40, o.y + y + 58, 34, 8);
  flip(ctx, o.x, o.y, x + w / 2, y + 34, k.has('flipped') ? -1 : 1, g => {
    fillRR(g, x + 54, y + 26, w - 50, 10, 4, C.brassDk);               // handle
    g.beginPath(); g.moveTo(x + 6, y + 14); g.lineTo(x + 58, y + 20);  // scoop bowl
    g.lineTo(x + 54, y + 44); g.quadraticCurveTo(x + 20, y + 60, x + 2, y + 40);
    g.closePath(); g.fillStyle = C.brass; g.fill();
    g.fillStyle = 'rgba(255,238,190,0.45)';
    g.beginPath(); g.moveTo(x + 8, y + 18); g.lineTo(x + 50, y + 23); g.lineTo(x + 44, y + 30); g.closePath(); g.fill();
    g.fillStyle = C.flour;                                             // a scoop of flour
    g.beginPath(); g.ellipse(x + 26, y + 22, 25, 12, -0.1, 0, 6.284); g.fill();
    fillCircle(g, x + 12, y + 17, 9, C.flour);
    fillCircle(g, x + 38, y + 13, 8, '#f2e7c8');
  });
}

// --- loaf: a round loaf with three slashes
function paintLoaf(ctx, o, k) {
  const [x, y, w, h] = RECTS.loaf;
  ground(ctx, o.x + x + w / 2, o.y + y + h - 4, 44);
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + h - 40, w / 2 - 4, 40, 0, 0, 6.284);
  ctx.fillStyle = k.has('recolour') ? '#6f7a3a' : '#c58a4a'; ctx.fill();
  ctx.globalAlpha = 0.38; ctx.fillStyle = k.has('recolour') ? '#b5c07a' : '#e6bf84';
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + 26, w / 2 - 24, 12, 0, 0, 6.284); ctx.fill(); ctx.globalAlpha = 1;
  ctx.strokeStyle = k.has('recolour') ? 'rgba(38,46,16,0.65)' : 'rgba(90,50,20,0.6)'; ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) {                                        // three slashes
    const sx = x + 30 + i * 24;
    ctx.beginPath(); ctx.moveTo(sx, y + 24); ctx.quadraticCurveTo(sx + 10, y + 18, sx + 20, y + 24); ctx.stroke();
  }
}

// --- cloth: a folded red cloth
function paintCloth(ctx, o, k) {
  const [x, y, w, h] = RECTS.cloth;
  ground(ctx, o.x + x + w / 2, o.y + y + h - 2, 40, 10);
  fillRR(ctx, x + 4, y + 12, w - 8, h - 16, 4, k.has('recolour') ? '#3f7d78' : C.red);
  ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.fillRect(x + 4, y + 14, w - 8, 8);
  ctx.fillStyle = 'rgba(0,0,0,0.13)'; ctx.fillRect(x + w / 2 - 2, y + 22, 4, h - 26);
  ctx.setLineDash([3, 3]); ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 10, y + h - 12); ctx.lineTo(x + w - 10, y + h - 12); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(x + 24, y + 12, 3, h - 18);
}

// --- roll: a small proved roll
function paintRoll(ctx, o, k) {
  const [x, y, w, h] = RECTS.roll, re = k.has('recolour');
  ground(ctx, o.x + x + w / 2, o.y + y + h - 2, 30, 7);
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + h - 14, w / 2 - 6, 22, 0, 0, 6.284);
  ctx.fillStyle = re ? '#8b6ea8' : '#d7ab6c'; ctx.fill();              // proved roll, or a purple one
  ctx.fillStyle = re ? 'rgba(58,34,74,0.32)' : 'rgba(120,76,34,0.3)';
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + h - 25, 18, 7, 0, 0, 6.284); ctx.fill();
  ctx.strokeStyle = re ? 'rgba(232,214,244,0.5)' : 'rgba(255,240,210,0.45)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x + w / 2, y + h - 14, 22, 3.4, 5.6); ctx.stroke();
}

// --- mouse: a small grey mouse with round ears and a thin tail
function paintMouse(ctx, o) {
  const [x, y] = RECTS.mouse;
  ground(ctx, o.x + x + 34, o.y + y + 40, 19, 5);
  ctx.strokeStyle = '#7d7364'; ctx.lineWidth = 1.6;                    // thin tail
  ctx.beginPath(); ctx.moveTo(x + 14, y + 26); ctx.quadraticCurveTo(x + 2, y + 14, x + 8, y + 2); ctx.stroke();
  fillCircle(ctx, x + 26, y + 15, 9, C.mouse); fillCircle(ctx, x + 37, y + 15, 9, C.mouse); // round ears
  ctx.fillStyle = C.mouse;
  ctx.beginPath(); ctx.ellipse(x + 34, y + 26, 22, 14, 0.1, 0, 6.284); ctx.fill();
  fillCircle(ctx, x + 50, y + 24, 2, '#1e1c1a');                       // eye
  fillCircle(ctx, x + 55, y + 28, 2, '#d8a09a');
  ctx.strokeStyle = 'rgba(40,34,28,0.5)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x + 48, y + 22); ctx.lineTo(x + 56, y + 26); ctx.stroke();
}

// --- spoon: a wooden spoon lying at an angle
function paintSpoon(ctx, o) {
  const [x, y, w, h] = RECTS.spoon;
  ground(ctx, o.x + x + w / 2, o.y + y + h - 10, 26, 7);
  tilt(ctx, o.x, o.y, x + 32, y + 22, 0.64, g => {
    fillRR(g, x + 27, y + 18, 11, 58, 5, C.woodLt);                     // handle
    g.beginPath(); g.ellipse(x + 31, y + 18, 19, 14, 0, 0, 6.284);
    g.fillStyle = '#9a6c3c'; g.fill();                                  // bowl
    g.fillStyle = 'rgba(255,240,205,0.35)';
    g.beginPath(); g.ellipse(x + 27, y + 14, 11, 7, -0.2, 0, 6.284); g.fill();
  });
}

// --- knife: a bread knife, pale steel blade, dark wood handle
function paintKnife(ctx, o, k) {
  const [x, y, w] = RECTS.knife, by = y + 24, re = k.has('recolour');
  const blade = re ? '#7b4f9e' : C.steel;                              // pale steel, or blued violet
  ground(ctx, o.x + x + w / 2, o.y + by + 12, 74, 7);
  tilt(ctx, o.x, o.y, x + w / 2, by, 0.06, g => {
    flip(g, 0, 0, x + w / 2, by, k.has('flipped') ? -1 : 1, c => {
      c.beginPath(); c.moveTo(x + 46, by - 9); c.lineTo(x + w - 6, by - 4);
      c.lineTo(x + 40, by + 7); c.closePath();
      c.fillStyle = blade; c.fill();                                  // pale blade
      c.fillStyle = re ? 'rgba(216,190,240,0.7)' : 'rgba(255,255,255,0.55)';
      c.beginPath(); c.moveTo(x + 54, by - 5); c.lineTo(x + w - 16, by - 3);
      c.lineTo(x + 52, by); c.closePath(); c.fill();
      c.fillStyle = re ? 'rgba(40,20,58,0.5)' : 'rgba(60,70,70,0.35)';
      for (let i = 0; i < 5; i++) c.fillRect(x + 62 + i * 14, by + 1, 6, 2);
      fillRR(c, x + 4, by - 10, 44, 17, 8, '#6a4a2c');                   // dark wood handle
      c.fillStyle = C.brass; c.fillRect(x + 42, by - 11, 5, 19);
    });
  });
}

// --- crock: a squat cream salt crock with a wooden lid, chalked SALT
function paintCrock(ctx, o, k) {
  const [x, y, w, h] = RECTS.crock, re = k.has('recolour');
  ground(ctx, o.x + x + w / 2, o.y + y + h, 34);
  fillRR(ctx, x + 4, y + 16, w - 8, h - 16, 12, re ? '#4f7d78' : C.cream); // squat cream crock
  ctx.globalAlpha = 0.18; ctx.fillStyle = re ? '#123a3a' : '#7a5433'; ctx.fillRect(x + w - 26, y + 24, 18, h - 32); ctx.globalAlpha = 1;
  fillRR(ctx, x + 1, y + 11, w - 2, 10, 4, re ? '#6c9a94' : '#d6c5a1');
  fillRR(ctx, x + 5, y + 2, w - 10, 10, 4, C.woodLt);                   // wooden lid
  ctx.fillStyle = C.woodDk; ctx.fillRect(x + w / 2 - 7, y, 14, 4);
  fitText(ctx, 'SALT', x + w / 2, y + h - 22, 14, w - 26, re ? '#16403c' : '#8a6a44');
  ctx.strokeStyle = re ? '#78a49e' : '#b8a582'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x + 14, y + h - 32); ctx.lineTo(x + w - 14, y + h - 32); ctx.stroke();
}

// --- spill: a soft pale patch of spilt flour on the table
function paintSpill(ctx, o, k) {
  const [x, y] = RECTS.spill, re = k.has('recolour');
  ctx.fillStyle = re ? '#8b6ea8' : C.flour; ctx.globalAlpha = 0.8;
  ctx.beginPath(); ctx.ellipse(x + 70, y + 32, 58, 20, 0, 0, 6.284); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 24, y + 36, 22, 12, 0.2, 0, 6.284); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 108, y + 26, 26, 10, -0.2, 0, 6.284); ctx.fill();
  ctx.globalAlpha = 0.5; ctx.fillStyle = re ? '#c6a8dc' : '#fff6dc';
  ctx.beginPath(); ctx.ellipse(x + 64, y + 26, 32, 8, 0, 0, 6.284); ctx.fill();
  ctx.globalAlpha = 1;
}

// --- vignette: a soft vignette at the end
function paintVignette(ctx) {
  const g = ctx.createRadialGradient(500, 340, 430, 500, 340, 720);
  g.addColorStop(0, 'rgba(20,10,6,0)'); g.addColorStop(1, 'rgba(20,10,6,0.18)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, ART.w, ART.h);
}

// --- roster: every spot and the painter that owns it
const PAINT = {
  window: paintWindow, tally: paintTally, oven: paintOven, herbs: paintHerbs, lamp: paintLamp,
  jug: paintJug, starter: paintStarter, plates: paintPlates, tin: paintTin,
  'jar-a': (c, o, k) => paintJar(c, o, k, '#c8663f', 'APRICOT', '#66508f'),
  'jar-b': (c, o, k) => paintJar(c, o, k, '#c69a3c', 'HONEY', '#2f8188'),
  'jar-c': (c, o, k) => paintJar(c, o, k, '#6d7a4a', 'CARAWAY', '#7a4a86'),
  scale: paintScale, bowl: paintBowl, basket: paintBasket, peel: paintPeel, pin: paintPin,
  cat: paintCat, scoop: paintScoop, loaf: paintLoaf, cloth: paintCloth, roll: paintRoll,
  mouse: paintMouse, spoon: paintSpoon, knife: paintKnife, crock: paintCrock, spill: paintSpill,
};

const WALL_ORDER = ['window', 'tally', 'oven', 'herbs'];

// One spot, drawn with whatever change it carries on the second print.
function layer(ctx, id, deltas, isB) {
  const k = deltas[id], r = RECTS[id];
  if (!r || (k === 'extra' && !isB) || (k === 'gone' && isB)) return;
  const p = PAINT[id];
  const ks = isB && k ? new Set([k]) : new Set(), o = { x: 0, y: 0, id };
  if (k === 'turned' && isB) {
    const cx = r[0] + r[2] / 2, cy = r[1] + r[3] / 2;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(0.55); ctx.translate(-cx, -cy);
    p(ctx, o, ks); ctx.restore();
  } else if (k === 'moved' && isB) {
    const dx = r[0] + r[2] + 28 > ART.w ? -28 : 28;                   // stay on the canvas
    ctx.save(); ctx.translate(dx, 0); p(ctx, o, ks); ctx.restore();   // shadow travels too
  } else p(ctx, o, ks);
}

// --- painting: wall, window, tally, oven, herbs; table; objects in brief order; lamp; vignette
export function paintBakehouse(ctx, deltas = {}, isB = false, light = null) {
  deltas = deltas || {};
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  paintWall(ctx);
  for (const id of WALL_ORDER) layer(ctx, id, deltas, isB);
  paintTable(ctx);
  for (const id of SPOTS)
    if (id !== 'lamp' && WALL_ORDER.indexOf(id) < 0) layer(ctx, id, deltas, isB);
  layer(ctx, 'lamp', deltas, isB);                                     // lamp and its glow last
  grain(ctx, ART.w, ART.h, 0.12);
  paintVignette(ctx);
  if (light) {
    const g = ctx.createLinearGradient(0, 0, 0, ART.h);
    g.addColorStop(0, light.top); g.addColorStop(1, light.bottom);
    ctx.save(); ctx.globalCompositeOperation = 'overlay';
    ctx.globalAlpha = typeof light.alpha === 'number' ? Math.min(0.18, light.alpha * 0.55) : 0.15;
    ctx.fillStyle = g; ctx.fillRect(0, 0, ART.w, ART.h); ctx.restore();
  }
  ctx.restore();
}
