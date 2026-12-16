// The reef, painted flat and bright: water, light shafts, a rock ledge, warm sand, then the
// creatures. Both plates go through this one function with the same scene behind them, so the
// only pixels that can differ are the ones a slip touched.

import { whole, pick } from './rng.js';

export const SCENE_W = 470;
export const SCENE_H = 344;
export const BASE_SIZE = 72;

const INK = '#04222c';
const HUES = [352, 18, 44, 190, 286];

export const CREATURE_NAMES = {
  seaFan: 'sea fan',
  kelp: 'kelp strand',
  sponge: 'sponge',
  anemone: 'anemone',
  shoal: 'shoal',
  boulder: 'boulder',
  urchin: 'urchin',
  starfish: 'starfish',
  shell: 'shell',
  brain: 'brain coral',
};

// Kinds that carry their own hue, so a recolour reads as a colour change.
const OWN_HUE = new Set(['seaFan', 'kelp', 'sponge', 'anemone', 'starfish', 'shell', 'brain']);

function hsla(h, s, l, a = 1) {
  const hue = ((h % 360) + 360) % 360;
  return `hsla(${hue.toFixed(1)}, ${s.toFixed(1)}%, ${Math.max(12, Math.min(86, l)).toFixed(1)}%, ${a})`;
}

export function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, Math.min(w, h) / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

// ---------------------------------------------------------------- background

function buildBackground(site, rng) {
  const deep = site.depth >= 12;
  const midDepth = site.depth >= 8 && !deep;
  const water = deep
    ? ['#3fb6c2', '#12657c', '#062736']
    : midDepth
      ? ['#57d6c4', '#1897aa', '#0a5068']
      : ['#84e8d2', '#25adb9', '#0e6276'];

  const shafts = [];
  const shaftCount = 3 + Math.floor(rng.next() * 2);
  for (let i = 0; i < shaftCount; i += 1) {
    shafts.push({
      x: 34 + (i * (SCENE_W - 40)) / shaftCount + rng.between(-16, 16),
      bottom: rng.between(200, 296),
      w1: rng.between(22, 38),
      w2: rng.between(62, 100),
      lean: rng.between(-34, 34),
      alpha: rng.between(0.05, 0.11),
    });
  }

  // A rock shelf shouldering in from the left, and a low spur on the right.
  const ledge = [];
  const ledgeY = rng.between(58, 84);
  ledge.push([-8, -8], [rng.between(96, 132), -8]);
  let lx = rng.between(96, 132);
  let ly = -8;
  for (let i = 0; i < 4; i += 1) {
    lx += rng.between(22, 40);
    ly = ledgeY + rng.between(-14, 26) + i * 12;
    ledge.push([lx, ly]);
  }
  ledge.push([lx + 16, 168], [-8, 186]);
  const spur = [];
  spur.push([SCENE_W + 8, 120], [SCENE_W - rng.between(52, 84), 150]);
  spur.push([SCENE_W - rng.between(40, 70), 196], [SCENE_W + 8, 214]);

  const floor = [];
  const floorBase = rng.between(288, 300);
  for (let i = 0; i <= 7; i += 1) {
    floor.push([(i * SCENE_W) / 7, floorBase + Math.sin(i * 1.1) * 7 + rng.between(-6, 6)]);
  }

  const pebbles = [];
  for (let i = 0; i < 30; i += 1) {
    pebbles.push({
      x: rng.between(6, SCENE_W - 6),
      y: rng.between(floorBase + 4, SCENE_H - 8),
      rx: rng.between(1.6, 5.2),
      ry: rng.between(1.2, 3.4),
      tone: rng.between(0, 1),
    });
  }

  const weeds = [];
  for (let i = 0; i < 16; i += 1) {
    weeds.push({
      x: rng.between(8, SCENE_W - 8),
      y: rng.between(floorBase + 2, SCENE_H - 10),
      h: rng.between(8, 20),
      lean: rng.between(-7, 7),
      tone: rng.between(0, 1),
    });
  }

  return { water, shafts, ledge, spur, floor, floorBase, pebbles, weeds, deep };
}

function paintBackground(ctx, bg) {
  const grad = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  grad.addColorStop(0, bg.water[0]);
  grad.addColorStop(0.52, bg.water[1]);
  grad.addColorStop(1, bg.water[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);

  for (const s of bg.shafts) {
    ctx.beginPath();
    ctx.moveTo(s.x - s.w1 / 2, -20);
    ctx.lineTo(s.x + s.w1 / 2, -20);
    ctx.lineTo(s.x + s.lean + s.w2 / 2, s.bottom);
    ctx.lineTo(s.x + s.lean - s.w2 / 2, s.bottom);
    ctx.closePath();
    ctx.fillStyle = `rgba(226, 255, 250, ${s.alpha.toFixed(3)})`;
    ctx.fill();
  }

  // Rock shelf.
  ctx.beginPath();
  ctx.moveTo(bg.ledge[0][0], bg.ledge[0][1]);
  for (let i = 1; i < bg.ledge.length; i += 1) ctx.lineTo(bg.ledge[i][0], bg.ledge[i][1]);
  ctx.closePath();
  ctx.fillStyle = bg.deep ? '#0a2836' : '#093442';
  ctx.fill();
  ctx.strokeStyle = bg.deep ? '#1a4f62' : '#155062';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Right spur.
  ctx.beginPath();
  ctx.moveTo(bg.spur[0][0], bg.spur[0][1]);
  for (let i = 1; i < bg.spur.length; i += 1) ctx.lineTo(bg.spur[i][0], bg.spur[i][1]);
  ctx.closePath();
  ctx.fillStyle = bg.deep ? '#082430' : '#0a2e3c';
  ctx.fill();

  // Sand.
  ctx.beginPath();
  ctx.moveTo(0, SCENE_H);
  ctx.lineTo(bg.floor[0][0], bg.floor[0][1]);
  for (let i = 1; i < bg.floor.length; i += 1) {
    const prev = bg.floor[i - 1];
    const mid = (prev[0] + bg.floor[i][0]) / 2;
    ctx.quadraticCurveTo(mid, prev[1], bg.floor[i][0], bg.floor[i][1]);
  }
  ctx.lineTo(SCENE_W, SCENE_H);
  ctx.closePath();
  const sandGrad = ctx.createLinearGradient(0, bg.floorBase - 12, 0, SCENE_H);
  sandGrad.addColorStop(0, bg.deep ? '#bda773' : '#e2cb95');
  sandGrad.addColorStop(1, bg.deep ? '#94804f' : '#c3a771');
  ctx.fillStyle = sandGrad;
  ctx.fill();

  for (const p of bg.pebbles) {
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.tone > 0.55 ? 'rgba(90, 76, 52, 0.5)' : 'rgba(255, 252, 232, 0.4)';
    ctx.fill();
  }

  for (const w of bg.weeds) {
    ctx.beginPath();
    ctx.moveTo(w.x, w.y);
    ctx.quadraticCurveTo(w.x + w.lean, w.y - w.h * 0.6, w.x + w.lean * 1.6, w.y - w.h);
    ctx.strokeStyle = w.tone > 0.5 ? 'rgba(38, 112, 78, 0.85)' : 'rgba(58, 138, 92, 0.85)';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

// ---------------------------------------------------------------- creatures

function fishShape(ctx, x, y, scale, hue, light) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.moveTo(8.5, 0);
  ctx.quadraticCurveTo(2, -5.4, -4.5, -3.4);
  ctx.lineTo(-11, -6.4);
  ctx.lineTo(-9.4, 0);
  ctx.lineTo(-11, 6.4);
  ctx.lineTo(-4.5, 3.4);
  ctx.quadraticCurveTo(2, 5.4, 8.5, 0);
  ctx.closePath();
  ctx.fillStyle = hsla(hue, 74, light);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(4.6, -1.1, 1.35, 0, Math.PI * 2);
  ctx.fillStyle = INK;
  ctx.fill();
  ctx.restore();
}

function paintSeaFan(ctx, el) {
  const hue = el.hue2 === null ? el.hue : el.hue2;
  const fill = hsla(hue, 68, 50 + el.tone * 40);
  const tip = hsla(hue, 74, 60 + el.tone * 40);
  ctx.lineCap = 'round';
  const spine = (path, dark, colour, width) => {
    for (let pass = 0; pass < 2; pass += 1) {
      ctx.strokeStyle = pass === 0 ? INK : colour;
      ctx.lineWidth = pass === 0 ? width + 3.6 : width;
      ctx.beginPath();
      path();
      ctx.stroke();
    }
  };
  spine(() => {
    ctx.moveTo(0, 31);
    ctx.quadraticCurveTo(2, 19, 0, 4);
  }, true, fill, 6);
  const spokes = 9;
  for (let i = 0; i < spokes; i += 1) {
    const a = ((-76 + (152 * i) / (spokes - 1)) * Math.PI) / 180;
    const ex = Math.sin(a) * 26;
    const ey = 4 - Math.cos(a) * 26;
    spine(() => {
      ctx.moveTo(0, 5);
      ctx.quadraticCurveTo(ex * 0.5 + Math.sin(a) * 3, 5 - Math.cos(a) * 15, ex, ey);
    }, true, fill, 3.2);
    ctx.beginPath();
    ctx.arc(ex, ey, 4.4, 0, Math.PI * 2);
    ctx.fillStyle = INK;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ex, ey, 2.7, 0, Math.PI * 2);
    ctx.fillStyle = tip;
    ctx.fill();
  }
}

function paintKelp(ctx, el) {
  const hue = el.hue2 === null ? el.hue : el.hue2;
  const fill = hsla(hue, 62, 44 + el.tone * 40);
  const pts = [];
  for (let i = 0; i <= 8; i += 1) {
    const t = i / 8;
    pts.push([Math.sin(t * 3.4 + 0.5) * 11 * (1 - t * 0.3), 34 - t * 68]);
  }
  const left = [];
  const right = [];
  for (let i = 0; i < pts.length; i += 1) {
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(pts.length - 1, i + 1)];
    const dx = next[0] - prev[0];
    const dy = next[1] - prev[1];
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const w = 9 * (1 - (i / pts.length) * 0.6);
    left.push([pts[i][0] + nx * w, pts[i][1] + ny * w]);
    right.push([pts[i][0] - nx * w, pts[i][1] - ny * w]);
  }
  ctx.beginPath();
  ctx.moveTo(left[0][0], left[0][1]);
  for (let i = 1; i < left.length; i += 1) ctx.lineTo(left[i][0], left[i][1]);
  for (let i = right.length - 1; i >= 0; i -= 1) ctx.lineTo(right[i][0], right[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';
  ctx.stroke();
  for (let i = 1; i < 7; i += 2) {
    const p = pts[i];
    ctx.beginPath();
    ctx.ellipse(p[0] + 9, p[1] - 2, 7.5, 3.6, -0.5, 0, Math.PI * 2);
    ctx.fillStyle = hsla(hue, 58, 40 + el.tone * 40);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }
}

function paintSponge(ctx, el) {
  const hue = el.hue2 === null ? el.hue : el.hue2;
  const tubes = [
    [-11, 42, 11],
    [1, 58, 12],
    [12, 34, 9],
  ];
  for (const [ox, h, w] of tubes) {
    ctx.beginPath();
    ctx.moveTo(ox - w / 2, 26);
    ctx.lineTo(ox - w / 2, -h + w / 2);
    ctx.quadraticCurveTo(ox - w / 2, -h, ox, -h);
    ctx.quadraticCurveTo(ox + w / 2, -h, ox + w / 2, -h + w / 2);
    ctx.lineTo(ox + w / 2, 26);
    ctx.closePath();
    ctx.fillStyle = hsla(hue, 58, 54 + el.tone * 40);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(ox, -h + 2, w * 0.42, 3.6, 0, 0, Math.PI * 2);
    ctx.fillStyle = INK;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(ox, -h + 2, w * 0.28, 2, 0, 0, Math.PI * 2);
    ctx.fillStyle = hsla(hue, 68, 34 + el.tone * 40);
    ctx.fill();
  }
}

function paintAnemone(ctx, el) {
  const hue = el.hue2 === null ? el.hue : el.hue2;
  const body = hsla(hue, 62, 50 + el.tone * 40);
  ctx.beginPath();
  ctx.ellipse(0, 17, 20, 10, 0, 0, Math.PI * 2);
  ctx.fillStyle = hsla(hue, 58, 34 + el.tone * 40);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  const n = 13;
  for (let i = 0; i < n; i += 1) {
    const a = ((-88 + (176 * i) / (n - 1)) * Math.PI) / 180;
    const reach = 26 - Math.abs(i - (n - 1) / 2) * 0.9;
    const ex = Math.sin(a) * reach;
    const ey = 12 - Math.cos(a) * reach;
    for (let pass = 0; pass < 2; pass += 1) {
      ctx.strokeStyle = pass === 0 ? INK : body;
      ctx.lineWidth = pass === 0 ? 6.4 : 3.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 12);
      ctx.quadraticCurveTo(ex * 0.35, 8 - Math.cos(a) * 8, ex, ey);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(ex, ey, 2.6, 0, Math.PI * 2);
    ctx.fillStyle = hsla(hue, 70, 66 + el.tone * 40);
    ctx.fill();
  }
}

function paintShoal(ctx, el) {
  const hue = el.hue2 === null ? el.hue : el.hue2;
  const n = el.fish;
  const span = 22 + 5 * n;
  for (let i = 0; i < n; i += 1) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const fx = -span + t * 2 * span;
    const fy = Math.sin(i * 1.9 + 0.4) * 5.5;
    const light = 58 + el.tone * 40 - Math.abs(i - (n - 1) / 2) * 2.4;
    fishShape(ctx, fx, fy, 1.02 - Math.abs(i - (n - 1) / 2) * 0.04, hue, light);
  }
}

function paintBoulder(ctx, el) {
  ctx.beginPath();
  ctx.moveTo(-25, 24);
  ctx.quadraticCurveTo(-29, 2, -14, -10);
  ctx.quadraticCurveTo(2, -20, 15, -8);
  ctx.quadraticCurveTo(27, 4, 23, 24);
  ctx.closePath();
  ctx.fillStyle = '#66796b';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-16, -6);
  ctx.quadraticCurveTo(0, -16, 13, -6);
  ctx.strokeStyle = '#82958a';
  ctx.lineWidth = 3;
  ctx.stroke();
  for (let i = 0; i < 3; i += 1) {
    const x = -9 + i * 9;
    ctx.beginPath();
    ctx.moveTo(x, -8);
    ctx.quadraticCurveTo(x + 4, -19, x + 1, -27);
    ctx.strokeStyle = i % 2 === 0 ? '#3f8f5a' : '#59a86d';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

function paintUrchin(ctx, el) {
  const n = 18;
  for (let i = 0; i < n; i += 1) {
    const a = (i / n) * Math.PI * 2 + 0.2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 15, Math.sin(a) * 15);
    ctx.lineTo(Math.cos(a) * 29, Math.sin(a) * 29);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.4;
    ctx.stroke();
    ctx.strokeStyle = i % 2 === 0 ? '#8f7ac4' : '#6f5ba6';
    ctx.lineWidth = 1.7;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 16.5, 0, Math.PI * 2);
  ctx.fillStyle = '#3b3052';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-4, -5, 6, 0, Math.PI * 2);
  ctx.fillStyle = '#4d4068';
  ctx.fill();
}

function paintStarfish(ctx, el) {
  const hue = el.hue2 === null ? el.hue : el.hue2;
  const arms = 5;
  const outer = 27;
  const inner = 10.5;
  ctx.beginPath();
  for (let i = 0; i < arms * 2; i += 1) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (-Math.PI / 2) + (i * Math.PI) / arms;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = hsla(hue, 66, 54 + el.tone * 40);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';
  ctx.stroke();
  for (let i = 0; i < 5; i += 1) {
    const a = (-Math.PI / 2) + (i * Math.PI * 2) / 5;
    for (let k = 1; k <= 3; k += 1) {
      const d = 5 + k * 5.4;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * d, Math.sin(a) * d, 1.5, 0, Math.PI * 2);
      ctx.fillStyle = hsla(hue, 70, 74 + el.tone * 40);
      ctx.fill();
    }
  }
  ctx.beginPath();
  ctx.arc(-2, 1, 2.6, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fill();
}

function paintShell(ctx, el) {
  const hue = el.hue2 === null ? el.hue : el.hue2;
  const apex = [0, 20];
  ctx.beginPath();
  ctx.moveTo(apex[0], apex[1]);
  ctx.arc(apex[0], apex[1], 25, (-142 * Math.PI) / 180, (-38 * Math.PI) / 180);
  ctx.closePath();
  ctx.fillStyle = hsla(hue, 52, 72 + el.tone * 30);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';
  ctx.stroke();
  for (let i = 1; i < 7; i += 1) {
    const a = ((-142 + (104 * i) / 7) * Math.PI) / 180;
    ctx.beginPath();
    ctx.moveTo(apex[0], apex[1]);
    ctx.lineTo(apex[0] + Math.cos(a) * 25, apex[1] + Math.sin(a) * 25);
    ctx.strokeStyle = hsla(hue, 46, 52 + el.tone * 30);
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(apex[0], apex[1], 4.6, 0, Math.PI * 2);
  ctx.fillStyle = hsla(hue, 56, 60 + el.tone * 30);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function paintBrain(ctx, el) {
  const hue = el.hue2 === null ? el.hue : el.hue2;
  ctx.beginPath();
  ctx.moveTo(-24, 18);
  ctx.quadraticCurveTo(-27, -6, -9, -15);
  ctx.quadraticCurveTo(4, -22, 15, -12);
  ctx.quadraticCurveTo(26, -2, 22, 18);
  ctx.closePath();
  ctx.fillStyle = hsla(hue, 52, 50 + el.tone * 40);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.lineJoin = 'round';
  ctx.stroke();
  for (let i = 0; i < 4; i += 1) {
    const y = -8 + i * 7;
    ctx.beginPath();
    ctx.moveTo(-19 + i * 1.5, y);
    ctx.bezierCurveTo(-9, y - 6, -1, y + 6, 10, y - 2);
    ctx.bezierCurveTo(14, y - 4, 17, y + 2, 18 - i, y + 1);
    ctx.strokeStyle = hsla(hue, 44, 34 + el.tone * 40);
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }
}

const PAINTERS = {
  seaFan: paintSeaFan,
  kelp: paintKelp,
  sponge: paintSponge,
  anemone: paintAnemone,
  shoal: paintShoal,
  boulder: paintBoulder,
  urchin: paintUrchin,
  starfish: paintStarfish,
  shell: paintShell,
  brain: paintBrain,
};

export function paintElement(ctx, el) {
  if (!el.alive) return;
  const paint = PAINTERS[el.kind];
  if (!paint) return;
  ctx.save();
  ctx.translate(el.x, el.y);
  ctx.rotate(el.rot + (el.turn ? Math.PI : 0));
  ctx.scale(el.s, el.s);
  ctx.lineJoin = 'round';
  paint(ctx, el);
  ctx.restore();
}

export function paintScene(ctx, scene, elements, options = {}) {
  ctx.save();
  ctx.clearRect(0, 0, SCENE_W, SCENE_H);
  paintBackground(ctx, scene.background);
  for (const el of elements) paintElement(ctx, el);
  ctx.restore();
}

// ---------------------------------------------------------------- the scene

// Creatures stand on a jittered 6x3 lattice. The spacing is deliberate: a slip needs 66px of air
// from every other slip and a click ring that sits whole inside the plate, so the lattice is laid
// 69.6px across and 82px down with only a hand's width of jitter.
export const LATTICE = { x0: 60, y0: 96, colStep: 69.6, rowStep: 82, cols: 6, rows: 3 };
export const BAND = {
  get x0() {
    return LATTICE.x0;
  },
  get x1() {
    return LATTICE.x0 + (LATTICE.cols - 1) * LATTICE.colStep;
  },
  get y0() {
    return LATTICE.y0;
  },
  get y1() {
    return LATTICE.y0 + (LATTICE.rows - 1) * LATTICE.rowStep;
  },
};

const POOLS = {
  I: ['kelp', 'kelp', 'kelp', 'seaFan', 'seaFan', 'anemone', 'sponge', 'starfish', 'shell',
    'shoal', 'boulder', 'brain', 'urchin', 'seaFan'],
  II: ['sponge', 'sponge', 'sponge', 'sponge', 'anemone', 'anemone', 'seaFan', 'seaFan', 'kelp',
    'shoal', 'shell', 'starfish', 'boulder', 'brain'],
  III: ['brain', 'brain', 'seaFan', 'seaFan', 'sponge', 'sponge', 'anemone', 'urchin', 'urchin',
    'shoal', 'shoal', 'starfish', 'shell', 'kelp'],
};

const EXTRAS = ['anemone', 'starfish', 'shell', 'sponge', 'seaFan', 'brain'];

function sizeFor(kind, rng, hidden) {
  // A shoal is a wide row and a late arrival carries an extra click margin, so both stay small
  // enough that their ring fits inside the reef.
  if (kind === 'shoal') return rng.between(0.92, 0.98);
  if (hidden) return rng.between(0.92, 1.0);
  return rng.between(0.92, 1.2);
}

function makeElement(kind, cell, s, rng, hidden) {
  return {
    kind,
    x: cell.x,
    y: cell.y,
    s,
    rot: rng.between(-0.16, 0.16),
    turn: false,
    hue: pick(rng, HUES),
    hue2: null,
    fish: kind === 'shoal' ? whole(rng, 3, 5) : 0,
    ownHue: OWN_HUE.has(kind),
    alive: !hidden,
    extra: Boolean(hidden),
    tone: rng.between(-0.16, 0.16),
  };
}

export function buildScene(site, rng) {
  const background = buildBackground(site, rng);
  const cells = [];
  for (let row = 0; row < LATTICE.rows; row += 1) {
    for (let col = 0; col < LATTICE.cols; col += 1) {
      cells.push({
        col,
        row,
        x: Math.round((LATTICE.x0 + col * LATTICE.colStep + rng.between(-1.5, 1.5)) * 10) / 10,
        y: Math.round((LATTICE.y0 + row * LATTICE.rowStep + rng.between(-6.5, 6.5)) * 10) / 10,
      });
    }
  }

  const spots = rng.shuffled(cells.map((_, i) => i));
  const pool = rng.shuffled(POOLS[site.numeral] ?? POOLS.I);
  const elements = [];

  pool.forEach((kind, i) => {
    const cell = cells[spots[i]];
    elements.push(makeElement(kind, cell, sizeFor(kind, rng, false), rng, false));
  });

  const extraCell = cells[spots[pool.length]];
  const extraKind = EXTRAS[whole(rng, 0, EXTRAS.length - 1)];
  elements.push(makeElement(extraKind, extraCell, sizeFor(extraKind, rng, true), rng, true));

  return { site: site.numeral, background, elements, cells };
}
