// The harbour market at first light, drawn once and printed twice. Every object that can change
// is a row in OBJECTS: its box in art units, the kinds of change it can take, the words a find is
// logged with, and one painter. drawScene paints the whole scene from a map of changes.
export const ART = { w: 900, h: 660 };

const INK = '#0d1119';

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

function box(ctx, x, y, w, h, r, fill, line = INK, width = 3) {
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill; ctx.fill();
  if (width > 0) { ctx.strokeStyle = line; ctx.lineWidth = width; ctx.stroke(); }
}

function disc(ctx, cx, cy, r, fill, line = INK, width = 3) {
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
  if (width > 0) { ctx.strokeStyle = line; ctx.lineWidth = width; ctx.stroke(); }
}

// Sky, sea, quay and the two stall frames: the same in both prints, so only objects may differ.
function drawGround(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, 330);
  sky.addColorStop(0, '#1b2444');
  sky.addColorStop(0.5, '#4a3a66');
  sky.addColorStop(1, '#c9744f');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, ART.w, 330);
  for (let i = 0; i < 30; i += 1) {
    const x = (i * 149 + 37) % ART.w, y = 22 + ((i * 61) % 150);
    ctx.fillStyle = i % 3 ? 'rgba(255,240,210,0.6)' : 'rgba(255,240,210,0.3)';
    ctx.fillRect(x, y, 3, 3);
  }
  const sea = ctx.createLinearGradient(0, 252, 0, 340);
  sea.addColorStop(0, '#22395c'); sea.addColorStop(1, '#17304c');
  ctx.fillStyle = sea; ctx.fillRect(0, 252, ART.w, 88);
  ctx.strokeStyle = 'rgba(255,196,140,0.45)'; ctx.lineWidth = 3;
  for (let i = 0; i < 10; i += 1) {
    const y = 262 + i * 8;
    ctx.beginPath();
    ctx.moveTo(20 + ((i * 97) % 240), y);
    ctx.lineTo(120 + ((i * 131) % 420), y);
    ctx.stroke();
  }
  box(ctx, 0, 330, ART.w, 330, 0, '#3d4351', '#20242c', 0);
  ctx.strokeStyle = '#2b303a'; ctx.lineWidth = 3;
  for (let row = 0; row < 6; row += 1) {
    const y = 348 + row * 52;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(ART.w, y); ctx.stroke();
    for (let col = 0; col < 9; col += 1) {
      const x = ((col * 118 + row * 59) % ART.w);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 52); ctx.stroke();
    }
  }
  // The two stalls' timber: a counter board, four legs, a rail.
  for (const [x, w] of [[52, 250], [556, 268]]) {
    box(ctx, x + 6, 466, w - 12, 24, 3, '#8a5730');
    ctx.fillStyle = '#a86d3d';
    for (let i = 0; i < 5; i += 1) ctx.fillRect(x + 22 + i * (w - 40) / 4, 470, 6, 16);
    box(ctx, x + 10, 490, 14, 124, 3, '#6a3d20');
    box(ctx, x + w - 24, 490, 14, 124, 3, '#6a3d20');
    box(ctx, x + 14, 588, w - 28, 16, 3, '#7c4a26');
  }
}

const AWNING = [[64, 344, 226, 58], [572, 344, 238, 58]];

function awning(ctx, i, alt) {
  const [x, y, w, h] = AWNING[i];
  const a = alt ? '#3f8fa8' : '#d64a37';
  const b = alt ? '#f0e0bd' : '#f6d9a8';
  ctx.save();
  roundRect(ctx, x, y, w, h, 4); ctx.clip();
  for (let k = 0; k * 28 < w; k += 1) { ctx.fillStyle = k % 2 ? b : a; ctx.fillRect(x + k * 28, y, 28, h); }
  ctx.restore();
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 4); ctx.stroke();
  ctx.fillStyle = alt ? '#2f6f85' : '#b53d2c';
  for (let k = 0; k < 6; k += 1) {
    const cx = x + 16 + k * (w - 32) / 5;
    ctx.beginPath(); ctx.arc(cx, y + h, 7, 0, Math.PI); ctx.fill();
  }
}

function lantern(ctx, cx, cy, alt) {
  ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, cy - 44); ctx.lineTo(cx, cy - 26); ctx.stroke();
  const glow = ctx.createRadialGradient(cx, cy + 4, 4, cx, cy + 4, 54);
  glow.addColorStop(0, alt ? 'rgba(150,220,255,0.5)' : 'rgba(255,206,120,0.55)');
  glow.addColorStop(1, 'rgba(255,206,120,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy + 4, 54, 0, Math.PI * 2); ctx.fill();
  box(ctx, cx - 22, cy - 26, 44, 10, 3, '#3b3f47');
  box(ctx, cx - 18, cy - 16, 36, 40, 5, alt ? '#8fd4f0' : '#ffcf74');
  box(ctx, cx - 22, cy + 24, 44, 10, 3, '#3b3f47');
  ctx.strokeStyle = 'rgba(13,17,25,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx, cy - 14); ctx.lineTo(cx, cy + 22); ctx.stroke();
}

function crate(ctx, x, y, alt) {
  box(ctx, x, y, 96, 84, 5, alt ? '#7a5136' : '#b5824b');
  ctx.strokeStyle = '#5d3a22'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x + 6, y + 28); ctx.lineTo(x + 90, y + 28);
  ctx.moveTo(x + 6, y + 58); ctx.lineTo(x + 90, y + 58); ctx.stroke();
  ctx.strokeStyle = '#8a5f36'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + 10, y + 76); ctx.lineTo(x + 86, y + 12); ctx.stroke();
}

function barrel(ctx, x, y, alt) {
  box(ctx, x, y, 78, 92, 12, alt ? '#4b7f5e' : '#96603a');
  ctx.strokeStyle = '#3a3f47'; ctx.lineWidth = 7;
  for (const dy of [16, 46, 76]) {
    ctx.beginPath(); ctx.moveTo(x + 2, y + dy); ctx.lineTo(x + 76, y + dy); ctx.stroke();
  }

  // A pale band of dawn light along the horizon, and the haze that hangs on it.
  const glow = ctx.createLinearGradient(0, HORIZON - 90, 0, HORIZON + 24);
  glow.addColorStop(0, 'rgba(255,214,160,0)');
  glow.addColorStop(1, 'rgba(255,222,176,0.55)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, HORIZON - 90, ART.w, 114);
}

function cat(ctx, x, y, alt) {
  const fur = alt ? '#efe8d8' : '#2e3038';
  box(ctx, x + 4, y + 16, 40, 30, 12, fur);
  ctx.beginPath(); ctx.arc(x + 40, y + 18, 13, 0, Math.PI * 2); ctx.fillStyle = fur; ctx.fill();
  ctx.fillStyle = fur;
  ctx.beginPath(); ctx.moveTo(x + 31, y + 8); ctx.lineTo(x + 35, y - 4); ctx.lineTo(x + 40, y + 8); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 43, y + 8); ctx.lineTo(x + 48, y - 4); ctx.lineTo(x + 52, y + 8); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x + 2, y + 22); ctx.quadraticCurveTo(x - 14, y + 10, x - 4, y - 2); ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(x + 36, y + 16, 3, 0, Math.PI * 2); ctx.arc(x + 46, y + 16, 3, 0, Math.PI * 2); ctx.fill();
}

function fishTray(ctx, x, y, alt, n) {
  box(ctx, x, y, 158, 52, 8, '#2f3b46');
  for (let i = 0; i < n; i += 1) {
    const fx = x + 26 + i * 46;
    ctx.beginPath(); ctx.ellipse(fx, y + 25, 21, 12, 0, 0, Math.PI * 2);
    ctx.fillStyle = alt ? '#c96a52' : '#a8bfcc'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(fx + 19, y + 25); ctx.lineTo(fx + 31, y + 15); ctx.lineTo(fx + 31, y + 35); ctx.closePath();
    ctx.fillStyle = alt ? '#c96a52' : '#8ba3b2'; ctx.fill(); ctx.stroke();
  }
}

function basket(ctx, x, y, alt) {
  ctx.beginPath();
  ctx.moveTo(x + 6, y + 14); ctx.lineTo(x + 90, y + 14); ctx.lineTo(x + 78, y + 56); ctx.lineTo(x + 18, y + 56);
  ctx.closePath();
  ctx.fillStyle = alt ? '#8a5730' : '#c9974e'; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(13,17,25,0.45)'; ctx.lineWidth = 2;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath(); ctx.moveTo(x + 6 + i * 5, y + 22 + i * 8); ctx.lineTo(x + 90 - i * 5, y + 22 + i * 8); ctx.stroke();
  }
  for (let i = 0; i < 3; i += 1) {
    disc(ctx, x + 26 + i * 22, y + 12, 10, alt ? '#5ea8d8' : '#d8c8a8');
  }
}

function sign(ctx, x, y, alt) {
  box(ctx, x + 30, y + 56, 12, 62, 2, '#6a3d20');
  box(ctx, x, y, 74, 60, 5, alt ? '#2f6b52' : '#e8cf9a');
  ctx.fillStyle = alt ? '#e8cf9a' : '#8a5730';
  for (let i = 0; i < 3; i += 1) ctx.fillRect(x + 14, y + 16 + i * 13, i === 2 ? 26 : 46, 6);
}

function plant(ctx, x, y, alt) {
  box(ctx, x + 6, y + 46, 48, 34, 6, '#a8552f');
  ctx.fillStyle = alt ? '#c9d94f' : '#3f7d4a';
  for (let i = 0; i < 5; i += 1) {
    const a = -Math.PI / 2 + (i - 2) * 0.42;
    ctx.beginPath();
    ctx.ellipse(x + 30 + Math.cos(a) * 20, y + 34 + Math.sin(a) * 22, 11, 22, a + Math.PI / 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 30, y + 50); ctx.lineTo(x + 30, y + 26); ctx.stroke();
}

function boat(ctx, x, y, w, alt, sail) {
  ctx.beginPath();
  ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w - 18, y + 26); ctx.lineTo(x + 16, y + 26);
  ctx.closePath();
  ctx.fillStyle = alt ? '#3f8fa8' : '#d8c8a8'; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  if (sail) {
    ctx.beginPath(); ctx.moveTo(x + w / 2, y - 74); ctx.lineTo(x + w / 2 + 38, y - 4); ctx.lineTo(x + w / 2 - 30, y - 4); ctx.closePath();
    ctx.fillStyle = alt ? '#f2e7cf' : '#e2604a'; ctx.fill(); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x + w / 2, y - 80); ctx.lineTo(x + w / 2, y); ctx.stroke();
  }
  return out;
}

function lighthouse(ctx, x, y, alt) {
  ctx.beginPath();
  ctx.moveTo(x, y + 118); ctx.lineTo(x + 12, y); ctx.lineTo(x + 34, y); ctx.lineTo(x + 46, y + 118);
  ctx.closePath();
  ctx.fillStyle = '#e8e2d4'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = alt ? '#8fd4f0' : '#d64a37';
  ctx.fillRect(x + 5, y + 30, 36, 16);
  ctx.fillRect(x + 8, y + 74, 30, 16);
  box(ctx, x + 8, y - 16, 30, 16, 3, alt ? '#ffd166' : '#3a3f47');
  const beam = ctx.createLinearGradient(x + 20, y - 8, x + 130, y - 8);
  beam.addColorStop(0, alt ? 'rgba(143,212,240,0.55)' : 'rgba(255,209,102,0.5)');
  beam.addColorStop(1, 'rgba(255,209,102,0)');
  ctx.fillStyle = beam;
  ctx.beginPath(); ctx.moveTo(x + 38, y - 10); ctx.lineTo(x + 148, y - 44); ctx.lineTo(x + 148, y + 26); ctx.closePath(); ctx.fill();
}

function moon(ctx, cx, cy, alt) {
  disc(ctx, cx, cy, 34, alt ? '#f0c76a' : '#f6efd2');
  disc(ctx, cx - 10, cy - 6, 7, 'rgba(0,0,0,0.10)', INK, 0);
  disc(ctx, cx + 9, cy + 7, 5, 'rgba(0,0,0,0.10)', INK, 0);
}

function gull(ctx, x, y, alt) {
  ctx.strokeStyle = alt ? '#2e3038' : '#f6efd2'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y + 10); ctx.quadraticCurveTo(x + 14, y - 8, x + 28, y + 10);
  ctx.quadraticCurveTo(x + 42, y - 8, x + 56, y + 10);
  ctx.stroke();
  ctx.lineCap = 'butt';
}

function bunting(ctx, alt) {
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(20, 322); ctx.quadraticCurveTo(450, 368, 884, 318); ctx.stroke();
  const cols = alt ? ['#3f8fa8', '#c9d94f', '#e8cf9a'] : ['#d64a37', '#ffd166', '#f2e7cf'];
  for (let i = 0; i < 13; i += 1) {
    const t = i / 12, x = 20 + t * 864, y = 322 + Math.sin(t * Math.PI) * 34;
    ctx.beginPath(); ctx.moveTo(x - 13, y); ctx.lineTo(x + 13, y); ctx.lineTo(x, y + 30); ctx.closePath();
    ctx.fillStyle = cols[i % 3]; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
// Every changeable object: id, its box in art units, the kinds it takes, its log lines, its painter.
export const OBJECTS = [
  { id: 'moon', rect: [318, 22, 74, 74], kinds: ['gone', 'moved', 'colour'],
    lines: { gone: ['the moon has set', 'gone'], moved: ['the moon has climbed', 'moved'], colour: ['the moon has turned brass', 'colour'] },
    draw: (ctx, o, alt) => moon(ctx, o.cx, o.cy, alt) },
  { id: 'gull', rect: [616, 58, 62, 30], kinds: ['gone', 'colour', 'size'],
    lines: { gone: ['the gull has flown off', 'gone'], colour: ['the gull is a dark bird', 'colour'], size: ['the gull is twice the size', 'size'] },
    draw: (ctx, o, alt) => gull(ctx, o.x, o.y, alt) },
  { id: 'lighthouse', rect: [782, 130, 56, 126], kinds: ['gone', 'colour'],
    lines: { gone: ['the lighthouse is gone', 'gone'], colour: ['the light burns blue', 'colour'] },
    draw: (ctx, o, alt) => lighthouse(ctx, o.x, o.y, alt) },
  { id: 'boat', rect: [150, 196, 150, 60], kinds: ['gone', 'colour', 'moved'],
    lines: { gone: ['the red-sailed boat has gone', 'gone'], colour: ['the sail is blue now', 'colour'], moved: ['the boat has drifted east', 'moved'] },
    draw: (ctx, o, alt) => boat(ctx, o.x, o.y, 140, alt, true) },
  { id: 'skiff', rect: [430, 248, 126, 32], kinds: ['gone', 'colour', 'moved'],
    lines: { gone: ['the skiff has slipped away', 'gone'], colour: ['the skiff is painted blue', 'colour'], moved: ['the skiff has rowed in', 'moved'] },
    draw: (ctx, o, alt) => boat(ctx, o.x, o.y, 120, alt, false) },
  { id: 'bunting', rect: [20, 300, 864, 48], kinds: ['colour', 'gone'],
    lines: { colour: ['the flags have changed colour', 'colour'], gone: ['the bunting has come down', 'gone'] },
    draw: (ctx, o, alt) => bunting(ctx, alt) },
  { id: 'awningA', rect: [64, 344, 226, 62], kinds: ['colour', 'moved'],
    lines: { colour: ['the west awning turned blue', 'colour'], moved: ['the west awning has dropped', 'moved'] },
    draw: (ctx, o, alt) => awning(ctx, 0, alt) },
  { id: 'awningB', rect: [572, 344, 238, 62], kinds: ['colour', 'moved'],
    lines: { colour: ['the east awning turned blue', 'colour'], moved: ['the east awning has dropped', 'moved'] },
    draw: (ctx, o, alt) => awning(ctx, 1, alt) },
  { id: 'lanternA', rect: [68, 402, 44, 58], kinds: ['gone', 'colour', 'size'],
    lines: { gone: ['the west lantern is out', 'gone'], colour: ['the west lantern burns blue', 'colour'], size: ['the west lantern is huge', 'size'] },
    draw: (ctx, o, alt) => lantern(ctx, o.cx, o.cy + 4, alt) },
  { id: 'lanternB', rect: [768, 402, 44, 58], kinds: ['gone', 'colour', 'size'],
    lines: { gone: ['the east lantern is out', 'gone'], colour: ['the east lantern burns blue', 'colour'], size: ['the east lantern is huge', 'size'] },
    draw: (ctx, o, alt) => lantern(ctx, o.cx, o.cy + 4, alt) },
  { id: 'tray', rect: [126, 414, 158, 52], kinds: ['gone', 'colour', 'size'],
    lines: { gone: ['the fish tray is empty', 'gone'], colour: ['the fish have turned red', 'colour'], size: ['the tray is longer', 'size'] },
    draw: (ctx, o, alt) => fishTray(ctx, o.x, o.y, alt, 3) },
  { id: 'basket', rect: [606, 410, 96, 62], kinds: ['gone', 'colour', 'moved'],
    lines: { gone: ['the basket has been sold', 'gone'], colour: ['the basket is painted brown', 'colour'], moved: ['the basket has been shifted along', 'moved'] },
    draw: (ctx, o, alt) => basket(ctx, o.x, o.y, alt) },
  { id: 'sign', rect: [494, 462, 76, 118], kinds: ['gone', 'colour', 'size'],
    lines: { gone: ['the board has been taken down', 'gone'], colour: ['the board is painted green', 'colour'], size: ['the board is smaller', 'size'] },
    draw: (ctx, o, alt) => sign(ctx, o.x, o.y, alt) },
  { id: 'crates', rect: [34, 470, 100, 90], kinds: ['gone', 'colour', 'size'],
    lines: { gone: ['the crates have been carried off', 'gone'], colour: ['the crates are painted green', 'colour'], size: ['the crate stack has grown', 'size'] },
    draw: (ctx, o, alt) => crate(ctx, o.x, o.y, alt) },
  { id: 'barrel', rect: [196, 530, 82, 96], kinds: ['gone', 'colour', 'moved'],
    lines: { gone: ['the barrel has rolled away', 'gone'], colour: ['the barrel is painted green', 'colour'], moved: ['the barrel has been rolled left', 'moved'] },
    draw: (ctx, o, alt) => barrel(ctx, o.x, o.y, alt) },
  { id: 'cat', rect: [214, 478, 58, 52], kinds: ['gone', 'colour', 'moved'],
    lines: { gone: ['the cat has jumped down', 'gone'], colour: ['the cat is white now', 'colour'], moved: ['the cat has shifted along', 'moved'] },
    draw: (ctx, o, alt) => cat(ctx, o.x, o.y, alt) },
  { id: 'plant', rect: [836, 530, 64, 90], kinds: ['gone', 'colour', 'moved'],
    lines: { gone: ['the pot has been taken in', 'gone'], colour: ['the plant has gone yellow', 'colour'], moved: ['the pot has moved left', 'moved'] },
    draw: (ctx, o, alt) => plant(ctx, o.x, o.y, alt) },
];

// How far each kind of slip moves its object, in art units.
export const SHIFT = { moved: [34, 24], size: 1.42 };

// Where an object is actually printed when it takes a given kind of slip: the second print's
// copy shows the change, so its box is the one the player sees and the one a click must land in.
// A moved object shifts toward the middle of the art, so it never leaves the print.
export function shownBox(rect, kind, id) {
  const [x, y, w, h] = rect;
  const dir = x + w / 2 < ART.w / 2 ? 1 : -1;
  if (kind === 'moved') {
    return [Math.max(2, x + SHIFT.moved[0] * dir), Math.max(2, y - SHIFT.moved[1]), w, h];
  }
  if (kind === 'size') {
    const s = id.length % 3 === 0 ? 0.66 : SHIFT.size;
    const cx = x + w / 2, cy = y + h / 2;
    return [Math.max(2, cx - (w * s) / 2), Math.max(2, cy - (h * s) / 2), w * s, h * s];
  }
  return [x, y, w, h];
}

// Paint the scene. `deltas` maps an object id to the kind of change printed in this copy.
export function drawScene(ctx, deltas = {}) {
  ctx.save();
  drawGround(ctx);
  for (const obj of OBJECTS) {
    const kind = deltas[obj.id];
    if (kind === 'gone') continue;
    const [x, y, w, h] = obj.rect;
    const o = { x, y, w, h, cx: x + w / 2, cy: y + h / 2 };
    const alt = kind === 'colour';
    ctx.save();
    if (kind === 'moved') {
      const dir = x + w / 2 < ART.w / 2 ? 1 : -1;
      ctx.translate(SHIFT.moved[0] * dir, -SHIFT.moved[1]);
    } else if (kind === 'size') {
      const s = obj.id.length % 3 === 0 ? 0.66 : SHIFT.size;
      ctx.translate(o.cx, o.cy); ctx.scale(s, s); ctx.translate(-o.cx, -o.cy);
    }
    obj.draw(ctx, o, alt);
    ctx.restore();
  }
  ctx.restore();
}
