// The harbour at first light, drawn once in art units and printed twice.
// Every changeable object carries its own painter; a painter draws in its second palette when `alt` is true.

import { hashId } from './rng.js';

export const ART = { w: 900, h: 660 };

const MID = { x: ART.w / 2, y: ART.h / 2 };
const MOVE_X = 34;
const MOVE_Y = 24;
export const BIG = 1.42;
export const SMALL = 0.66;

// One palette for the first print, one for the recoloured second.
const INK = {
  moon: ['#fdf3d2', '#f7c9c4'],
  moonGlow: ['rgba(253,243,210,0.30)', 'rgba(247,201,196,0.32)'],
  gull: ['#2c3350', '#6b4a58'],
  tower: ['#f0e6d8', '#e9dcc4'],
  towerBand: ['#b8443f', '#2f6f6a'],
  lamp: ['#ffd98a', '#bfe6ff'],
  sail: ['#f6e9d4', '#e8bb86'],
  hull: ['#3c4a63', '#4f6b4a'],
  quay: ['#8e8377', '#7d7a70'],
  awning: ['#c0503f', '#2e7f7a'],
  awningAlt: ['#f3e2c8', '#f4e7c9'],
  flag: ['#d9584b', '#3f8f86'],
  wicker: ['#c39a5f', '#8f7a4a'],
  wood: ['#8a6544', '#5d6b78'],
  fish: ['#c9d6dd', '#e79aa0'],
  cat: ['#3a3238', '#c2823f'],
  leaf: ['#4f7a52', '#6f8f3f'],
  pot: ['#a75c43', '#4d6f8f'],
};

function pick(alt, key) {
  const pair = INK[key];
  return alt ? pair[1] : pair[0];
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

// ---------------------------------------------------------------- the backdrop

// A fixed sky of stars, so the sky is the same ink in both prints.
const STARS = (() => {
  const out = [];
  let h = 0x2545f491;
  for (let i = 0; i < 78; i += 1) {
    h = (Math.imul(h ^ (h >>> 15), 2246822519) + 0x9e3779b9) >>> 0;
    const x = (h % 4000) / 4000 * ART.w;
    h = (Math.imul(h ^ (h >>> 13), 3266489917) + 0x85ebca6b) >>> 0;
    const y = (h % 1000) / 1000 * 250;
    h = (Math.imul(h ^ (h >>> 16), 668265263) + 0x27d4eb2f) >>> 0;
    const r = 0.7 + (h % 100) / 100 * 1.5;
    const alpha = 0.35 + ((h >>> 8) % 100) / 100 * 0.55;
    out.push([x, y, r, alpha]);
  }
  return out;
})();

const HORIZON = 300;
const QUAY = 436;

function paintSky(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, HORIZON + 30);
  sky.addColorStop(0, '#141c38');
  sky.addColorStop(0.36, '#2b3762');
  sky.addColorStop(0.66, '#7a5f7d');
  sky.addColorStop(0.86, '#d99a7c');
  sky.addColorStop(1, '#f6c894');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, ART.w, HORIZON + 30);

  for (const [x, y, r, a] of STARS) {
    ctx.fillStyle = `rgba(255,248,226,${a * (1 - y / 280)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // A pale band of dawn light along the horizon, and the haze that hangs on it.
  const glow = ctx.createLinearGradient(0, HORIZON - 90, 0, HORIZON + 24);
  glow.addColorStop(0, 'rgba(255,214,160,0)');
  glow.addColorStop(1, 'rgba(255,222,176,0.55)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, HORIZON - 90, ART.w, 114);
}

function paintSea(ctx) {
  const sea = ctx.createLinearGradient(0, HORIZON, 0, QUAY + 6);
  sea.addColorStop(0, '#3d5a74');
  sea.addColorStop(0.35, '#33536e');
  sea.addColorStop(1, '#26455f');
  ctx.fillStyle = sea;
  ctx.fillRect(0, HORIZON, ART.w, QUAY - HORIZON + 8);

  // Wave streaks get shorter and denser toward the quay.
  for (let i = 0; i < 26; i += 1) {
    const t = i / 26;
    const y = HORIZON + 8 + t * (QUAY - HORIZON - 6);
    const width = 14 + t * 46;
    const x = ((i * 137) % 840) - 30;
    ctx.strokeStyle = `rgba(226,238,246,${0.10 + t * 0.20})`;
    ctx.lineWidth = 1 + t * 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + width / 2, y - 2 - t * 2, x + width, y);
    ctx.stroke();
  }
  // The moon's broken path on the water.
  for (let i = 0; i < 12; i += 1) {
    const y = HORIZON + 6 + i * 11;
    const w = 30 - i * 1.4;
    ctx.strokeStyle = `rgba(255,232,190,${0.20 - i * 0.012})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(130 - w / 2, y);
    ctx.lineTo(130 + w / 2, y);
    ctx.stroke();
  }
}

function paintQuay(ctx) {
  const stone = ctx.createLinearGradient(0, QUAY - 6, 0, ART.h);
  stone.addColorStop(0, '#9d9184');
  stone.addColorStop(0.5, '#877c70');
  stone.addColorStop(1, '#6d6559');
  ctx.fillStyle = stone;
  ctx.fillRect(0, QUAY - 6, ART.w, ART.h - QUAY + 6);

  // The coping stone along the water's edge.
  ctx.fillStyle = '#a89b8c';
  ctx.fillRect(0, QUAY - 6, ART.w, 12);
  ctx.strokeStyle = 'rgba(48,42,36,0.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, QUAY + 6);
  ctx.lineTo(ART.w, QUAY + 6);
  ctx.stroke();

  // Courses of stone with staggered joints, drawn as lines rather than blocks.
  for (let row = 0; row < 6; row += 1) {
    const y = QUAY + 26 + row * 34;
    ctx.strokeStyle = 'rgba(52,46,40,0.24)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(ART.w, y);
    ctx.stroke();
    const offset = (row % 2) * 46;
    for (let x = offset; x < ART.w; x += 92) {
      ctx.strokeStyle = 'rgba(52,46,40,0.20)';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 34);
      ctx.stroke();
    }
  }

  // Wet shadow under the coping, and a scatter of dark grit.
  ctx.fillStyle = 'rgba(30,26,22,0.16)';
  ctx.fillRect(0, QUAY + 6, ART.w, 10);
}

// The two market stalls stand behind the changeable awnings.
function paintStalls(ctx) {
  const booth = (x, w, boardColour) => {
    // Back board and counter.
    ctx.fillStyle = 'rgba(58,44,34,0.30)';
    ctx.fillRect(x + 8, 448, w - 16, 106);
    ctx.fillStyle = boardColour;
    ctx.fillRect(x + 14, 452, w - 28, 96);
    ctx.fillStyle = 'rgba(255,240,214,0.10)';
    for (let i = 0; i < 7; i += 1) {
      ctx.fillRect(x + 22, 460 + i * 12, w - 44, 4);
    }
    // Posts.
    ctx.fillStyle = '#513b2b';
    ctx.fillRect(x + 4, 386, 12, 150);
    ctx.fillRect(x + w - 16, 386, 12, 150);
    // Counter plank with an edge highlight.
    ctx.fillStyle = '#7b5b3f';
    ctx.fillRect(x - 4, 542, w + 8, 16);
    ctx.fillStyle = 'rgba(255,236,206,0.22)';
    ctx.fillRect(x - 4, 542, w + 8, 4);
  };
  booth(96, 236, '#5c4230');
  booth(584, 224, '#5a4133');

  // A lantern hook over each stall, and a hanging rope between the posts.
  ctx.strokeStyle = 'rgba(40,32,26,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(106, 400);
  ctx.quadraticCurveTo(300, 430, 560, 404);
  ctx.stroke();
}

function paintBackdrop(ctx) {
  paintSky(ctx);
  paintSea(ctx);
  paintQuay(ctx);
  paintStalls(ctx);
}

// ---------------------------------------------------------------- the objects

const KIND_STORY = {
  gone: (noun, d) => `${noun} is in the first print and simply absent from the second: ${d}.`,
  moved: (noun, d) => `${noun} has crept toward the middle of the print, ${d}.`,
  colour: (noun, d) => `${noun} is printed in a second palette, ${d}.`,
  size: (noun, d) => `${noun} is drawn at a different size, ${d}.`,
};

// Build the four story/tag pairs for an object, from a noun and one phrase per kind.
function linesFor(noun, detail) {
  const out = {};
  for (const kind of Object.keys(detail)) {
    const phrase = detail[kind];
    if (!phrase) continue;
    out[kind] = [KIND_STORY[kind](noun, phrase), `${kind === 'gone' ? 'GONE' : kind === 'moved' ? 'MOVED' : kind === 'colour' ? 'COLOUR' : 'SIZE'} · ${noun}`];
  }
  return out;
}

// A soft halo, used by moon, lamps and lanterns.
function glowAt(ctx, x, y, r, colour) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(255,214,150,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export const OBJECTS = [
  {
    id: 'moon',
    rect: [96, 132, 74, 74],
    kinds: ['gone', 'moved', 'colour', 'size'],
    lines: linesFor('the moon', {
      gone: 'its glow is gone with it, so only the stars are left in that corner',
      moved: "a hand's width to the right and nearer the mastheads",
      colour: 'pale rose instead of warm cream',
      size: 'a small coin instead of a lamp',
    }),
    draw(ctx, o, alt) {
      const cx = o.x + o.w / 2;
      const cy = o.y + o.h / 2;
      const r = Math.min(o.w, o.h) / 2;
      glowAt(ctx, cx, cy, r * 1.9, pick(alt, 'moonGlow'));
      ctx.fillStyle = pick(alt, 'moon');
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.82, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = alt ? 'rgba(180,120,130,0.28)' : 'rgba(196,168,118,0.26)';
      ctx.beginPath();
      ctx.arc(cx - r * 0.22, cy - r * 0.14, r * 0.20, 0, Math.PI * 2);
      ctx.arc(cx + r * 0.26, cy + r * 0.18, r * 0.14, 0, Math.PI * 2);
      ctx.arc(cx + r * 0.02, cy + r * 0.38, r * 0.10, 0, Math.PI * 2);
      ctx.fill();
    },
  },
  {
    id: 'gull',
    rect: [306, 60, 104, 46],
    kinds: ['gone', 'moved', 'colour', 'size'],
    lines: linesFor('the gull', {
      gone: 'the sky over the second mast is empty',
      moved: 'nearer the bunting, still gliding',
      colour: 'a rusty brown bird where the first print has it slate',
      size: 'a wide-winged gull instead of a speck',
    }),
    draw(ctx, o, alt) {
      const cx = o.x + o.w / 2;
      const cy = o.y + o.h / 2;
      const w = o.w;
      const h = o.h;
      // A dark bird with a pale breast: enough mass that a shift of a few dozen units reads.
      ctx.fillStyle = pick(alt, 'gull');
      ctx.beginPath();
      ctx.moveTo(cx - w / 2, cy + h * 0.10);
      ctx.quadraticCurveTo(cx - w * 0.30, cy - h * 0.46, cx - w * 0.06, cy + h * 0.02);
      ctx.quadraticCurveTo(cx + w * 0.30, cy - h * 0.48, cx + w / 2, cy + h * 0.08);
      ctx.quadraticCurveTo(cx + w * 0.26, cy + h * 0.22, cx + w * 0.04, cy + h * 0.14);
      ctx.quadraticCurveTo(cx - w * 0.24, cy + h * 0.24, cx - w / 2, cy + h * 0.10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = pick(alt, 'gull');
      ctx.beginPath();
      ctx.ellipse(cx, cy + h * 0.22, w * 0.10, h * 0.30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = alt ? '#f0d6ae' : '#e8eef4';
      ctx.beginPath();
      ctx.ellipse(cx, cy + h * 0.20, w * 0.055, h * 0.20, 0, 0, Math.PI * 2);
      ctx.fill();
    },
  },
  {
    id: 'lighthouse',
    rect: [788, 84, 64, 196],
    kinds: ['gone', 'moved', 'colour', 'size'],
    lines: linesFor('the lighthouse', {
      gone: 'the point is bare and no beam crosses the water',
      moved: 'off its rock, closer to the market',
      colour: 'its bands run green instead of red',
      size: "a short squat tower beside the first print's tall one",
    }),
    draw(ctx, o, alt) {
      const cx = o.x + o.w / 2;
      const base = o.y + o.h;
      const tw = o.w * 0.52;
      const top = o.y + o.h * 0.16;
      // Rock and tower.
      ctx.fillStyle = '#4a4640';
      ctx.beginPath();
      ctx.ellipse(cx, base - 4, o.w * 0.62, o.h * 0.045, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pick(alt, 'tower');
      ctx.beginPath();
      ctx.moveTo(cx - tw / 2, top);
      ctx.lineTo(cx + tw / 2, top);
      ctx.lineTo(cx + tw * 0.74, base - 6);
      ctx.lineTo(cx - tw * 0.74, base - 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = pick(alt, 'towerBand');
      for (let i = 0; i < 3; i += 1) {
        const y = top + (base - top) * (0.24 + i * 0.24);
        const t = 0.24 + i * 0.24;
        const w2 = tw + (tw * 0.48) * t;
        ctx.fillRect(cx - w2 / 2, y, w2, o.h * 0.052);
      }
      // Lamp room and beam.
      const lampY = top - o.h * 0.045;
      ctx.fillStyle = pick(alt, 'lamp');
      ctx.fillRect(cx - tw * 0.34, lampY, tw * 0.68, o.h * 0.07);
      glowAt(ctx, cx, lampY + o.h * 0.03, o.w * 0.62, 'rgba(255,224,160,0.40)');
      ctx.fillStyle = pick(alt, 'tower');
      ctx.beginPath();
      ctx.moveTo(cx - tw * 0.42, lampY);
      ctx.lineTo(cx + tw * 0.42, lampY);
      ctx.lineTo(cx, lampY - o.h * 0.075);
      ctx.closePath();
      ctx.fill();
    },
  },
  {
    id: 'sailingboat',
    rect: [196, 236, 132, 120],
    kinds: ['gone', 'moved', 'colour', 'size'],
    lines: linesFor('the sailing boat', {
      gone: 'no sail shows above the quay edge on that side',
      moved: 'further out, nearer the middle of the bay',
      colour: 'ochre sails where the first print has cream',
      size: 'a bigger cutter with a taller mast',
    }),
    draw(ctx, o, alt) {
      const cx = o.x + o.w / 2;
      const waterY = o.y + o.h * 0.82;
      const mastTop = o.y + o.h * 0.06;
      ctx.strokeStyle = '#2f2a26';
      ctx.lineWidth = Math.max(1.6, o.w * 0.018);
      ctx.beginPath();
      ctx.moveTo(cx, mastTop);
      ctx.lineTo(cx, waterY - o.h * 0.10);
      ctx.stroke();
      ctx.fillStyle = pick(alt, 'sail');
      ctx.beginPath();
      ctx.moveTo(cx - 1, mastTop + o.h * 0.04);
      ctx.quadraticCurveTo(cx - o.w * 0.34, o.y + o.h * 0.40, cx - 2, waterY - o.h * 0.14);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = alt ? '#f0d6ae' : '#e8dcc6';
      ctx.beginPath();
      ctx.moveTo(cx + 2, mastTop + o.h * 0.14);
      ctx.quadraticCurveTo(cx + o.w * 0.24, o.y + o.h * 0.48, cx + 2, waterY - o.h * 0.14);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = pick(alt, 'hull');
      ctx.beginPath();
      ctx.moveTo(cx - o.w * 0.40, waterY - o.h * 0.10);
      ctx.lineTo(cx + o.w * 0.40, waterY - o.h * 0.10);
      ctx.quadraticCurveTo(cx + o.w * 0.22, waterY + o.h * 0.02, cx, waterY + o.h * 0.02);
      ctx.quadraticCurveTo(cx - o.w * 0.26, waterY + o.h * 0.02, cx - o.w * 0.40, waterY - o.h * 0.10);
      ctx.fill();
    },
  },
  {
    id: 'skiff',
    rect: [520, 300, 152, 62],
    kinds: ['gone', 'moved', 'colour', 'size'],
    lines: linesFor('the skiff', {
      gone: 'the water in front of the right stall is empty',
      moved: 'nearer the quay steps',
      colour: 'a green hull where the first print has blue',
      size: 'a larger rowing boat, almost to the quay',
    }),
    draw(ctx, o, alt) {
      const y = o.y + o.h * 0.55;
      // A bright hull against dark water, and its own shadow beneath: the boat reads at a glance.
      ctx.fillStyle = 'rgba(8,16,26,0.34)';
      ctx.beginPath();
      ctx.ellipse(o.x + o.w * 0.5, y + o.h * 0.24, o.w * 0.40, o.h * 0.10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pick(alt, 'hull');
      ctx.beginPath();
      ctx.moveTo(o.x + o.w * 0.06, y - o.h * 0.16);
      ctx.lineTo(o.x + o.w * 0.94, y - o.h * 0.16);
      ctx.quadraticCurveTo(o.x + o.w * 0.72, y + o.h * 0.30, o.x + o.w * 0.5, y + o.h * 0.30);
      ctx.quadraticCurveTo(o.x + o.w * 0.24, y + o.h * 0.30, o.x + o.w * 0.06, y - o.h * 0.16);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,238,206,0.72)';
      ctx.fillRect(o.x + o.w * 0.16, y - o.h * 0.13, o.w * 0.68, Math.max(2, o.h * 0.07));
      // Two oars shipped across the gunwale.
      ctx.strokeStyle = '#6b4f36';
      ctx.lineWidth = Math.max(1.6, o.h * 0.05);
      ctx.beginPath();
      ctx.moveTo(o.x + o.w * 0.30, y - o.h * 0.10);
      ctx.lineTo(o.x + o.w * 0.62, y - o.h * 0.34);
      ctx.moveTo(o.x + o.w * 0.48, y - o.h * 0.10);
      ctx.lineTo(o.x + o.w * 0.80, y - o.h * 0.30);
      ctx.stroke();
    },
  },
  {
    id: 'bunting',
    rect: [452, 58, 276, 52],
    kinds: ['gone', 'moved', 'colour', 'size'],
    lines: linesFor('the bunting', {
      gone: 'no string of flags crosses the sky between the masts',
      moved: 'lower over the water, nearer the middle',
      colour: 'teal flags where the first print has red',
      size: 'a longer, lower-hanging string',
    }),
    draw(ctx, o, alt) {
      const top = o.y + o.h * 0.18;
      const sag = o.h * 0.46;
      ctx.strokeStyle = 'rgba(44,36,30,0.75)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(o.x, top);
      ctx.quadraticCurveTo(o.x + o.w / 2, top + sag * 2, o.x + o.w, top);
      ctx.stroke();
      const flags = 9;
      for (let i = 0; i < flags; i += 1) {
        const t = (i + 0.5) / flags;
        const fx = o.x + o.w * t;
        const fy = top + sag * 2 * (2 * t * (1 - t));
        // Alternating colours in the first print; the second print swaps both, so the whole string reads.
        ctx.fillStyle = i % 2 === 0
          ? pick(alt, 'flag')
          : alt ? '#2b4d63' : pick(alt, 'awningAlt');
        ctx.beginPath();
        ctx.moveTo(fx - o.h * 0.19, fy);
        ctx.lineTo(fx + o.h * 0.19, fy);
        ctx.lineTo(fx, fy + o.h * 0.44);
        ctx.closePath();
        ctx.fill();
      }
    },
  },
  {
    id: 'awningleft',
    rect: [78, 372, 232, 78],
    kinds: ['gone', 'moved', 'colour', 'size'],
    lines: linesFor('the left awning', {
      gone: 'the left stall stands under an open frame',
      moved: 'pulled back from the quay edge',
      colour: 'teal and cream instead of red and cream',
      size: 'a deeper canopy, nearly to the counter',
    }),
    draw(ctx, o, alt) {
      // Five broad stripes: a shift of ~34 art units moves the banding by most of a stripe, so a
      // MOVED canopy reads at a glance instead of sliding invisibly over its own pattern.
      const stripes = 5;
      const sw = o.w / stripes;
      for (let i = 0; i < stripes; i += 1) {
        ctx.fillStyle = i % 2 === 0 ? pick(alt, 'awning') : pick(alt, 'awningAlt');
        ctx.fillRect(o.x + i * sw, o.y + o.h * 0.10, sw + 0.6, o.h * 0.62);
      }
      // The scalloped hem.
      for (let i = 0; i < stripes; i += 1) {
        ctx.fillStyle = i % 2 === 0 ? pick(alt, 'awning') : pick(alt, 'awningAlt');
        ctx.beginPath();
        ctx.arc(o.x + i * sw + sw / 2, o.y + o.h * 0.72, sw / 2, 0, Math.PI);
        ctx.fill();
      }
      // Ridge pole and a little shadow beneath.
      ctx.fillStyle = '#3f3229';
      ctx.fillRect(o.x - 3, o.y + o.h * 0.06, o.w + 6, o.h * 0.07);
      ctx.fillStyle = 'rgba(24,18,14,0.18)';
      ctx.fillRect(o.x, o.y + o.h * 0.80, o.w, o.h * 0.16);
      // A hanging plaque off the front edge: an asymmetric landmark, so a shift of the canopy reads.
      ctx.fillStyle = '#2a211a';
      ctx.fillRect(o.x + o.w * 0.17, o.y + o.h * 0.74, 2.4, o.h * 0.10);
      ctx.fillStyle = alt ? '#2f6f6a' : '#8d3f34';
      roundRect(ctx, o.x + o.w * 0.08, o.y + o.h * 0.82, o.w * 0.22, o.h * 0.14, 3);
      ctx.fill();
      ctx.fillStyle = alt ? '#f4e7c9' : '#f6d9a2';
      ctx.fillRect(o.x + o.w * 0.11, o.y + o.h * 0.87, o.w * 0.16, o.h * 0.025);
      ctx.fillRect(o.x + o.w * 0.11, o.y + o.h * 0.91, o.w * 0.10, o.h * 0.025);
    },
  },
  {
    id: 'awningright',
    rect: [566, 372, 232, 78],
    kinds: ['gone', 'moved', 'colour', 'size'],
    lines: linesFor('the right awning', {
      gone: 'the right stall is left bare in the second print',
      moved: 'dragged toward the middle of the market',
      colour: 'the stripes swap to teal on the right stall',
      size: 'a narrow pelmet where the first print has a deep one',
    }),
    draw(ctx, o, alt) {
      // Same canopy, mirrored stripes so the two stalls do not read as one.
      const stripes = 6;
      const sw = o.w / stripes;
      for (let i = 0; i < stripes; i += 1) {
        ctx.fillStyle = i % 2 === 1 ? pick(alt, 'awning') : pick(alt, 'awningAlt');
        ctx.fillRect(o.x + i * sw, o.y + o.h * 0.10, sw + 0.6, o.h * 0.62);
      }
      for (let i = 0; i < stripes; i += 1) {
        ctx.fillStyle = i % 2 === 1 ? pick(alt, 'awning') : pick(alt, 'awningAlt');
        ctx.beginPath();
        ctx.arc(o.x + i * sw + sw / 2, o.y + o.h * 0.72, sw / 2, 0, Math.PI);
        ctx.fill();
      }
      ctx.fillStyle = '#3f3229';
      ctx.fillRect(o.x - 3, o.y + o.h * 0.06, o.w + 6, o.h * 0.07);
      ctx.fillStyle = 'rgba(24,18,14,0.18)';
      ctx.fillRect(o.x, o.y + o.h * 0.80, o.w, o.h * 0.16);
      // A hanging plaque off the other end, so the two canopies are told apart at a glance.
      ctx.fillStyle = '#2a211a';
      ctx.fillRect(o.x + o.w * 0.79, o.y + o.h * 0.74, 2.4, o.h * 0.10);
      ctx.fillStyle = alt ? '#2f6f6a' : '#8d3f34';
      roundRect(ctx, o.x + o.w * 0.70, o.y + o.h * 0.82, o.w * 0.22, o.h * 0.14, 3);
      ctx.fill();
      ctx.fillStyle = alt ? '#f4e7c9' : '#f6d9a2';
      ctx.fillRect(o.x + o.w * 0.73, o.y + o.h * 0.87, o.w * 0.16, o.h * 0.025);
      ctx.fillRect(o.x + o.w * 0.73, o.y + o.h * 0.91, o.w * 0.10, o.h * 0.025);
    },
  },
  {
    id: 'lanternleft',
    rect: [92, 468, 44, 72],
    kinds: ['gone', 'moved', 'colour', 'size'],
    lines: linesFor('the left lantern', {
      gone: 'the left hook hangs empty and the stall loses its glow',
      moved: 'swung nearer the middle of the booth',
      colour: 'a cool blue glass instead of amber',
      size: 'a small lamp where the first print hangs a big one',
    }),
    draw(ctx, o, alt) {
      const cx = o.x + o.w / 2;
      ctx.strokeStyle = 'rgba(40,32,26,0.8)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx, o.y);
      ctx.lineTo(cx, o.y + o.h * 0.22);
      ctx.stroke();
      const gy = o.y + o.h * 0.22;
      glowAt(ctx, cx, gy + o.h * 0.34, o.w * 0.9, alt ? 'rgba(180,220,255,0.34)' : 'rgba(255,206,120,0.42)');
      ctx.fillStyle = '#3c3028';
      roundRect(ctx, cx - o.w * 0.34, gy, o.w * 0.68, o.h * 0.09, 3);
      ctx.fill();
      ctx.fillStyle = pick(alt, 'lamp');
      roundRect(ctx, cx - o.w * 0.28, gy + o.h * 0.09, o.w * 0.56, o.h * 0.44, o.w * 0.2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(60,48,40,0.75)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx, gy + o.h * 0.09);
      ctx.lineTo(cx, gy + o.h * 0.53);
      ctx.stroke();
      ctx.fillStyle = '#3c3028';
      roundRect(ctx, cx - o.w * 0.32, gy + o.h * 0.53, o.w * 0.64, o.h * 0.08, 3);
      ctx.fill();
    },
  },
  {
    id: 'lanternright',
    rect: [744, 468, 44, 72],
    kinds: ['gone', 'moved', 'colour', 'size'],
    lines: linesFor('the right lantern', {
      gone: 'the right post is dark in the second print',
      moved: 'shifted toward the middle of the stall front',
      colour: 'blue glass hangs where the first print has amber',
      size: 'a broad lamp, nearly the width of the post',
    }),
    draw(ctx, o, alt) {
      const cx = o.x + o.w / 2;
      ctx.strokeStyle = 'rgba(40,32,26,0.8)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx, o.y);
      ctx.lineTo(cx, o.y + o.h * 0.20);
      ctx.stroke();
      const gy = o.y + o.h * 0.20;
      glowAt(ctx, cx, gy + o.h * 0.36, o.w, alt ? 'rgba(180,220,255,0.34)' : 'rgba(255,206,120,0.42)');
      ctx.fillStyle = '#3c3028';
      ctx.beginPath();
      ctx.moveTo(cx - o.w * 0.36, gy + o.h * 0.06);
      ctx.lineTo(cx + o.w * 0.36, gy + o.h * 0.06);
      ctx.lineTo(cx + o.w * 0.26, gy);
      ctx.lineTo(cx - o.w * 0.26, gy);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = pick(alt, 'lamp');
      ctx.beginPath();
      ctx.moveTo(cx - o.w * 0.30, gy + o.h * 0.08);
      ctx.lineTo(cx + o.w * 0.30, gy + o.h * 0.08);
      ctx.lineTo(cx + o.w * 0.22, gy + o.h * 0.54);
      ctx.lineTo(cx - o.w * 0.22, gy + o.h * 0.54);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(60,48,40,0.7)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(cx - o.w * 0.30, gy + o.h * 0.08);
      ctx.lineTo(cx + o.w * 0.30, gy + o.h * 0.08);
      ctx.stroke();
      ctx.fillStyle = '#3c3028';
      ctx.fillRect(cx - o.w * 0.26, gy + o.h * 0.54, o.w * 0.52, o.h * 0.07);
    },
  },
  {
    id: 'fishtray',
    rect: [150, 556, 168, 62],
    kinds: ['gone', 'moved', 'colour', 'size'],
    lines: linesFor('the fish tray', {
      gone: 'the left counter is wiped clean',
      moved: 'slid along the counter toward the middle',
      colour: 'pink fish where the first print has silver',
      size: 'a long tray of fish instead of a small one',
    }),
    draw(ctx, o, alt) {
      ctx.fillStyle = '#4a5560';
      roundRect(ctx, o.x, o.y + o.h * 0.34, o.w, o.h * 0.60, 6);
      ctx.fill();
      ctx.fillStyle = '#6f7d88';
      roundRect(ctx, o.x + o.w * 0.03, o.y + o.h * 0.38, o.w * 0.94, o.h * 0.40, 5);
      ctx.fill();
      ctx.fillStyle = pick(alt, 'fish');
      for (let i = 0; i < 4; i += 1) {
        const cx = o.x + o.w * (0.18 + i * 0.21);
        const cy = o.y + o.h * (0.56 + (i % 2) * 0.08);
        ctx.beginPath();
        ctx.ellipse(cx, cy, o.w * 0.085, o.h * 0.11, i % 2 === 0 ? -0.25 : 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(cx + o.w * 0.075, cy);
        ctx.lineTo(cx + o.w * 0.13, cy - o.h * 0.07);
        ctx.lineTo(cx + o.w * 0.13, cy + o.h * 0.07);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(20,24,28,0.35)';
      ctx.fillRect(o.x + o.w * 0.04, o.y + o.h * 0.40, o.w * 0.92, 2);
    },
  },
  {
    id: 'basket',
    rect: [344, 560, 84, 66],
    kinds: ['gone', 'moved', 'colour', 'size'],
    lines: linesFor('the basket', {
      gone: 'the middle of the quay is bare',
      moved: 'set down nearer the right stall',
      colour: 'dark wicker where the first print has pale',
      size: 'a taller creel, filled to the rim',
    }),
    draw(ctx, o, alt) {
      const rx = o.x + o.w * 0.5;
      ctx.fillStyle = pick(alt, 'wicker');
      ctx.beginPath();
      ctx.moveTo(o.x + o.w * 0.12, o.y + o.h * 0.30);
      ctx.lineTo(o.x + o.w * 0.88, o.y + o.h * 0.30);
      ctx.lineTo(o.x + o.w * 0.74, o.y + o.h * 0.94);
      ctx.lineTo(o.x + o.w * 0.26, o.y + o.h * 0.94);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(52,38,24,0.35)';
      ctx.lineWidth = 1.4;
      for (let i = 1; i < 4; i += 1) {
        const y = o.y + o.h * (0.30 + i * 0.16);
        ctx.beginPath();
        ctx.moveTo(o.x + o.w * (0.14 + i * 0.02), y);
        ctx.lineTo(o.x + o.w * (0.86 - i * 0.02), y);
        ctx.stroke();
      }
      ctx.strokeStyle = pick(alt, 'wicker');
      ctx.lineWidth = Math.max(2.4, o.w * 0.055);
      ctx.beginPath();
      ctx.arc(rx, o.y + o.h * 0.32, o.w * 0.32, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
      ctx.fillStyle = 'rgba(28,22,18,0.30)';
      ctx.beginPath();
      ctx.ellipse(rx, o.y + o.h * 0.31, o.w * 0.38, o.h * 0.06, 0, 0, Math.PI * 2);
      ctx.fill();
    },
  },
  {
    id: 'signboard',
    rect: [452, 470, 108, 74],
    kinds: ['gone', 'moved', 'colour', 'size'],
    lines: linesFor('the signboard', {
      gone: 'no board faces the water on the middle post',
      moved: 'swung toward the right stall',
      colour: 'a blue board with pale letters',
      size: 'a wide board across the post',
    }),
    draw(ctx, o, alt) {
      ctx.fillStyle = '#4a3527';
      ctx.fillRect(o.x + o.w * 0.46, o.y + o.h * 0.40, o.w * 0.08, o.h * 0.60);
      ctx.fillStyle = alt ? '#2f5d7a' : '#8d5a2f';
      roundRect(ctx, o.x, o.y + o.h * 0.08, o.w, o.h * 0.48, 5);
      ctx.fill();
      ctx.strokeStyle = alt ? '#e8e2cf' : '#f2e3c4';
      ctx.lineWidth = 2;
      roundRect(ctx, o.x + o.w * 0.05, o.y + o.h * 0.14, o.w * 0.90, o.h * 0.36, 3);
      ctx.stroke();
      ctx.fillStyle = alt ? '#f4efdd' : '#f6ecd2';
      ctx.font = `600 ${Math.round(o.h * 0.24)}px Georgia, "Times New Roman", serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('FISH', o.x + o.w / 2, o.y + o.h * 0.32);
    },
  },
  {
    id: 'crates',
    rect: [470, 566, 150, 74],
    kinds: ['gone', 'moved', 'colour', 'size'],
    lines: linesFor('the crates', {
      gone: 'the right hand of the quay is bare stone',
      moved: 'stacked nearer the barrel',
      colour: 'blue-grey slats where the first print has warm wood',
      size: 'a small single box instead of a stack',
    }),
    draw(ctx, o, alt) {
      const box = (x, y, w, h) => {
        ctx.fillStyle = pick(alt, 'wood');
        roundRect(ctx, x, y, w, h, 3);
        ctx.fill();
        ctx.strokeStyle = 'rgba(38,28,20,0.42)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x + 1, y + h * 0.28, w - 2, h * 0.22);
        ctx.strokeRect(x + 1, y + h * 0.64, w - 2, h * 0.22);
      };
      box(o.x + o.w * 0.04, o.y + o.h * 0.44, o.w * 0.52, o.h * 0.52);
      box(o.x + o.w * 0.56, o.y + o.h * 0.52, o.w * 0.44, o.h * 0.44);
      box(o.x + o.w * 0.16, o.y + o.h * 0.04, o.w * 0.44, o.h * 0.42);
    },
  },
  {
    id: 'barrel',
    rect: [636, 560, 78, 84],
    kinds: ['gone', 'moved', 'colour', 'size'],
    lines: linesFor('the barrel', {
      gone: 'the right corner holds nothing but shadow',
      moved: 'rolled toward the lantern post',
      colour: 'a dark barrel where the first print has a pale one',
      size: 'a small keg beside the crates',
    }),
    draw(ctx, o, alt) {
      const cx = o.x + o.w / 2;
      ctx.fillStyle = pick(alt, 'wood');
      ctx.beginPath();
      ctx.moveTo(cx - o.w * 0.34, o.y + o.h * 0.10);
      ctx.quadraticCurveTo(cx - o.w * 0.56, o.y + o.h * 0.5, cx - o.w * 0.34, o.y + o.h * 0.92);
      ctx.lineTo(cx + o.w * 0.34, o.y + o.h * 0.92);
      ctx.quadraticCurveTo(cx + o.w * 0.56, o.y + o.h * 0.5, cx + o.w * 0.34, o.y + o.h * 0.10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(30,24,18,0.35)';
      for (let i = 1; i < 4; i += 1) {
        ctx.fillRect(cx - o.w * 0.33 + i * o.w * 0.17, o.y + o.h * 0.14, 1.6, o.h * 0.74);
      }
      ctx.strokeStyle = '#3b3630';
      ctx.lineWidth = Math.max(3, o.h * 0.05);
      for (const t of [0.22, 0.5, 0.78]) {
        ctx.beginPath();
        ctx.moveTo(cx - o.w * (0.44 - Math.abs(t - 0.5) * 0.2), o.y + o.h * t);
        ctx.lineTo(cx + o.w * (0.44 - Math.abs(t - 0.5) * 0.2), o.y + o.h * t);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,236,204,0.18)';
      ctx.beginPath();
      ctx.ellipse(cx, o.y + o.h * 0.10, o.w * 0.34, o.h * 0.07, 0, 0, Math.PI * 2);
      ctx.fill();
    },
  },
  {
    id: 'cat',
    rect: [300, 486, 74, 58],
    kinds: ['gone', 'moved', 'colour', 'size'],
    lines: linesFor('the cat', {
      gone: 'the quay edge is empty and the tail has gone with it',
      moved: 'sitting further along the counter',
      colour: 'a ginger cat where the first print has a black one',
      size: 'a small cat, tail curled tight',
    }),
    draw(ctx, o, alt) {
      const cx = o.x + o.w * 0.42;
      const base = o.y + o.h * 0.94;
      ctx.fillStyle = pick(alt, 'cat');
      // Body.
      ctx.beginPath();
      ctx.ellipse(cx, base - o.h * 0.22, o.w * 0.20, o.h * 0.26, 0, 0, Math.PI * 2);
      ctx.fill();
      // Head.
      ctx.beginPath();
      ctx.arc(cx, base - o.h * 0.58, o.w * 0.145, 0, Math.PI * 2);
      ctx.fill();
      // Ears.
      ctx.beginPath();
      ctx.moveTo(cx - o.w * 0.14, base - o.h * 0.66);
      ctx.lineTo(cx - o.w * 0.08, base - o.h * 0.92);
      ctx.lineTo(cx - o.w * 0.01, base - o.h * 0.70);
      ctx.closePath();
      ctx.moveTo(cx + o.w * 0.14, base - o.h * 0.66);
      ctx.lineTo(cx + o.w * 0.08, base - o.h * 0.92);
      ctx.lineTo(cx + o.w * 0.01, base - o.h * 0.70);
      ctx.closePath();
      ctx.fill();
      // Tail.
      ctx.strokeStyle = pick(alt, 'cat');
      ctx.lineWidth = Math.max(2.4, o.w * 0.055);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + o.w * 0.16, base - o.h * 0.10);
      ctx.quadraticCurveTo(cx + o.w * 0.52, base - o.h * 0.06, cx + o.w * 0.44, base - o.h * 0.46);
      ctx.stroke();
      // Eyes, visible because the cat faces us.
      ctx.fillStyle = alt ? '#3a2a18' : '#e8d27a';
      ctx.beginPath();
      ctx.arc(cx - o.w * 0.05, base - o.h * 0.60, 1.7, 0, Math.PI * 2);
      ctx.arc(cx + o.w * 0.05, base - o.h * 0.60, 1.7, 0, Math.PI * 2);
      ctx.fill();
    },
  },
  {
    id: 'plantpot',
    rect: [40, 574, 62, 64],
    kinds: ['gone', 'moved', 'colour', 'size'],
    lines: linesFor('the plant pot', {
      gone: 'the left corner of the quay holds no pot',
      moved: 'brought nearer the left lantern',
      colour: 'a blue pot with greener leaves',
      size: 'a wide pot, brim to the coping',
    }),
    draw(ctx, o, alt) {
      const cx = o.x + o.w / 2;
      // Leaves first, so the pot sits over their stems.
      ctx.strokeStyle = pick(alt, 'leaf');
      ctx.fillStyle = pick(alt, 'leaf');
      for (let i = 0; i < 5; i += 1) {
        const lean = (i - 2) * 0.28;
        const h = o.h * (0.62 - Math.abs(i - 2) * 0.08);
        ctx.beginPath();
        ctx.ellipse(cx + lean * o.w * 0.42, o.y + o.h * 0.42 - h * 0.18, o.w * 0.09, h * 0.42, lean, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = pick(alt, 'pot');
      ctx.beginPath();
      ctx.moveTo(o.x + o.w * 0.22, o.y + o.h * 0.54);
      ctx.lineTo(o.x + o.w * 0.78, o.y + o.h * 0.54);
      ctx.lineTo(o.x + o.w * 0.68, o.y + o.h * 0.96);
      ctx.lineTo(o.x + o.w * 0.32, o.y + o.h * 0.96);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,240,214,0.20)';
      ctx.fillRect(o.x + o.w * 0.20, o.y + o.h * 0.50, o.w * 0.60, o.h * 0.08);
    },
  },
];

export const OBJECT_BY_ID = new Map(OBJECTS.map((o) => [o.id, o]));

// A size-kind change picks one of two scales from the id alone, so a print agrees with itself.
export function sizeFactor(id) {
  return hashId(id) % 2 === 0 ? BIG : SMALL;
}

function clampInside(x, y, w, h) {
  const nx = Math.max(0, Math.min(ART.w - w, x));
  const ny = Math.max(0, Math.min(ART.h - h, y));
  return [nx, ny, w, h];
}

// Where an object is actually printed for a given kind.
export function drawnBox(rect, kind, id) {
  const [x, y, w, h] = rect;
  if (kind === 'moved') {
    const cx = x + w / 2;
    const toward = cx < MID.x ? 1 : cx > MID.x ? -1 : 0;
    return clampInside(x + toward * MOVE_X, y - MOVE_Y, w, h);
  }
  if (kind === 'size') {
    const s = sizeFactor(id);
    const nw = w * s;
    const nh = h * s;
    const cx = x + w / 2;
    const cy = y + h / 2;
    return clampInside(cx - nw / 2, cy - nh / 2, nw, nh);
  }
  return [x, y, w, h];
}

// The union of where a slip is inked in either print: the gold box marks this in both panels.
export function unionBox(rect, kind, id) {
  const shown = drawnBox(rect, kind, id);
  const x = Math.min(rect[0], shown[0]);
  const y = Math.min(rect[1], shown[1]);
  const x2 = Math.max(rect[0] + rect[2], shown[0] + shown[2]);
  const y2 = Math.max(rect[1] + rect[3], shown[1] + shown[3]);
  return [x, y, x2 - x, y2 - y];
}

// Paint one object, applying the transform its kind asks for.
export function paintObject(ctx, object, kind) {
  if (kind === 'gone') return;
  const rect = object.rect;
  const shown = drawnBox(rect, kind, object.id);
  ctx.save();
  if (kind === 'size') {
    const s = sizeFactor(object.id);
    const rc = [rect[0] + rect[2] / 2, rect[1] + rect[3] / 2];
    const nc = [rc[0] - (rect[2] * s) / 2, rc[1] - (rect[3] * s) / 2];
    // Scale about the rect's centre, then slide the ink into its clamped box.
    ctx.translate(shown[0] - nc[0], shown[1] - nc[1]);
    ctx.translate(rc[0], rc[1]);
    ctx.scale(s, s);
    ctx.translate(-rc[0], -rc[1]);
  } else if (kind === 'moved') {
    ctx.translate(shown[0] - rect[0], shown[1] - rect[1]);
  }
  object.draw(ctx, { x: rect[0], y: rect[1], w: rect[2], h: rect[3] }, kind === 'colour');
  ctx.restore();
}

// Paint the whole print. `deltas` maps an object id to the kind it changed by.
export function drawScene(ctx, deltas) {
  paintBackdrop(ctx);
  for (const object of OBJECTS) {
    const kind = deltas ? deltas[object.id] : undefined;
    paintObject(ctx, object, kind);
  }
}
