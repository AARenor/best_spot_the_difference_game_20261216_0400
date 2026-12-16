// props.js -- every object in the harbour cafe, painted from code into one plate.
// A painter draws with its origin at the middle of the object's foot and negative y upward,
// so the same painter stands a jar on a shelf, a cup on the counter, or hangs a lamp.
// Each entry says how tall its ink is (`up`), how wide its click box is (`hw`), the two colours a
// printing slip may replace (`tone`) and the pair it takes when a slip sends it to another glaze
// (`alt`, chosen far from the first in hue so the change reads at a glance).
import { PAL, box, caps, contact, disc, line, poly, ring, rr, type } from './paint.js';

export const PROPS = {
  // ---- the window and what the harbour shows through it -------------------------------
  window: {
    up: 156,
    hw: 74,
    tone: { a: PAL.sky, b: PAL.wood },
    alt: { a: '#e9a0a0', b: '#5b3d6e' },
    paint(ctx, v, tone) {
      const w = 152;
      const h = 148;
      box(ctx, -w / 2 - 6, -h - 8, w + 12, h + 12, 6, tone.b);
      const sky = ctx.createLinearGradient(0, -h, 0, 0);
      sky.addColorStop(0, tone.a);
      sky.addColorStop(1, '#eef5ec');
      ctx.fillStyle = sky;
      ctx.fillRect(-w / 2, -h, w, h);
      // The sea, the far headland and the harbour wall.
      poly(ctx, [-w / 2, -52, w / 2, -56, w / 2, 0, -w / 2, 0], v.hue ? '#3d6c86' : PAL.sea);
      poly(ctx, [-w / 2, -58, -18, -66, 20, -60, w / 2, -58, w / 2, -50, -w / 2, -50], PAL.seaDeep);
      box(ctx, -w / 2, -18, w, 3, 0, 'rgba(255,255,255,0.5)');
      box(ctx, -w / 2, -32, w, 1.6, 0, 'rgba(255,255,255,0.35)');
      if (!v.nolighthouse) {
        poly(ctx, [34, -66, 44, -66, 42, -104, 36, -104], PAL.white);
        box(ctx, 33, -108, 12, 5, 1, PAL.red);
        disc(ctx, 39, -111, 2.6, PAL.brassLit);
      }
      if (!v.noboat) {
        const bx = v.boatLeft ? -34 : 8;
        poly(ctx, [bx - 14, -52, bx + 16, -52, bx + 11, -44, bx - 9, -44], PAL.redDeep);
        line(ctx, bx + 1, -52, bx + 1, -78, PAL.woodDark, 1.6);
        poly(ctx, [bx + 2, -76, bx + 18, -54, bx + 2, -54], PAL.cream);
      }
      if (v.gull) {
        line(ctx, -34, -92, -22, -102, PAL.ink, 2.6);
        line(ctx, -22, -102, -10, -92, PAL.ink, 2.6);
        line(ctx, -10, -92, 2, -100, PAL.ink, 2.2);
        line(ctx, 2, -100, 12, -93, PAL.ink, 2.2);
      }
      // Mullions and sill.
      box(ctx, -2.5, -h, 5, h, 1, tone.b);
      box(ctx, -w / 2, -h * 0.55, w, 5, 1, tone.b);
      box(ctx, -w / 2 - 10, -6, w + 20, 8, 3, tone.b);
    },
  },

  lamp: {
    up: 130,
    hw: 20,
    tone: { a: PAL.ink, b: PAL.brassLit },
    alt: { a: '#7a4a86', b: '#ffe6f2' },
    paint(ctx, v, tone) {
      const drop = v.low ? 44 : 62;
      line(ctx, 0, -drop - 34, 0, -drop, PAL.inkSoft, 1.4);
      poly(ctx, [-17, -drop, 17, -drop, 10, -drop + 14, -10, -drop + 14], tone.a);
      if (!v.dark) {
        ctx.save();
        const glow = ctx.createRadialGradient(0, -drop + 16, 2, 0, -drop + 16, 34);
        glow.addColorStop(0, 'rgba(255,224,150,0.55)');
        glow.addColorStop(1, 'rgba(255,224,150,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, -drop + 16, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        disc(ctx, 0, -drop + 14, 4.6, tone.b);
      }
    },
  },

  clock: {
    up: 54,
    hw: 22,
    tone: { a: PAL.cream, b: PAL.ink },
    alt: { a: '#1c8377', b: '#fdfaf1' },
    paint(ctx, v, tone) {
      disc(ctx, 0, -26, 24, tone.b);
      disc(ctx, 0, -26, 21, tone.a);
      for (let i = 0; i < 12; i += 1) {
        const a = (i / 12) * Math.PI * 2;
        disc(ctx, Math.cos(a) * 17, -26 + Math.sin(a) * 17, 1.1, tone.b);
      }
      const late = v.late;
      if (late) {
        // The face has gone over: the whole dial is inked red and the hands run past twelve.
        disc(ctx, 0, -26, 24, PAL.redDeep);
        disc(ctx, 0, -26, 20, PAL.red);
        for (let i = 0; i < 12; i += 1) {
          const a = (i / 12) * Math.PI * 2;
          disc(ctx, Math.cos(a) * 16, -26 + Math.sin(a) * 16, 1.2, PAL.cream);
        }
        line(ctx, 0, -26, Math.cos(2.2) * 13, -26 + Math.sin(2.2) * 13, PAL.cream, 3.4);
        line(ctx, 0, -26, Math.cos(0.5) * 8, -26 + Math.sin(0.5) * 8, PAL.cream, 3.4);
      } else {
        line(ctx, 0, -26, Math.cos(-1.1) * 12, -26 + Math.sin(-1.1) * 12, tone.b, 3);
        line(ctx, 0, -26, Math.cos(1.05) * 7, -26 + Math.sin(1.05) * 7, tone.b, 3);
      }
      if (!v.noStand) box(ctx, -7, -4, 14, 5, 1, tone.b);
    },
  },

  frame: {
    up: 62,
    hw: 34,
    tone: { a: PAL.brass, b: PAL.cream },
    alt: { a: '#8a4a3c', b: '#dfe9c9' },
    paint(ctx, v, tone) {
      box(ctx, -30, -56, 60, 52, 2, tone.a);
      box(ctx, -24, -50, 48, 40, 1, tone.b);
      if (v.bare) {
        box(ctx, -24, -50, 48, 40, 1, PAL.chalk);
      } else if (v.wave) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(-24, -50, 48, 40);
        ctx.clip();
        ctx.fillStyle = PAL.sky;
        ctx.fillRect(-24, -50, 48, 24);
        ctx.fillStyle = PAL.sea;
        ctx.fillRect(-24, -26, 48, 16);
        line(ctx, -14, -22, 6, -22, PAL.white, 2);
        line(ctx, 2, -16, 18, -16, PAL.white, 2);
        ctx.restore();
      } else {
        disc(ctx, 4, -34, 9, PAL.chalk);
        poly(ctx, [-24, -10, -8, -34, 6, -10], PAL.leafDark);
        poly(ctx, [-10, -10, 6, -40, 22, -10], PAL.leaf);
      }
    },
  },

  // ---- the shelf ---------------------------------------------------------------
  jar: {
    up: 44,
    hw: 15,
    tone: { a: PAL.white, b: PAL.woodDark },
    alt: { a: '#2f8b7d', b: '#f3e2c0' },
    paint(ctx, v, tone) {
      rr(ctx, -12, -34, 24, 32, 7);
      ctx.fillStyle = tone.a;
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = v.empty ? 'rgba(20,10,4,0.18)' : PAL.fur;
      ctx.fillRect(-12, -22, 24, 20);
      ctx.restore();
      box(ctx, -13.5, v.lidless ? -35 : -38, 27, 6, 2, tone.b);
      if (!v.lidless) disc(ctx, 0, -40, 3, tone.b);
      ctx.save();
      ctx.globalAlpha = 0.4;
      box(ctx, -8, -31, 4, 22, 2, PAL.white);
      ctx.restore();
      contact(ctx, 0, 0, 15, 3.4, 0.16);
    },
  },

  books: {
    up: 34,
    hw: 24,
    tone: { a: PAL.red, b: PAL.slate },
    alt: { a: '#2f8b7d', b: '#f1d9a8' },
    paint(ctx, v, tone) {
      const widths = v.three ? [16, 20, 14] : [20, 16];
      let x = -22;
      widths.forEach((w, i) => {
        box(ctx, x, -10 - i * 9, w, 9, 1.5, i === 0 ? tone.a : i === 1 ? tone.b : PAL.brass);
        x += w + 2;
      });
      if (v.leaned) {
        ctx.save();
        ctx.translate(20, -14);
        ctx.rotate(0.4);
        box(ctx, 0, -10, 8, 18, 1.5, tone.a);
        ctx.restore();
      }
      contact(ctx, 0, 0, 22, 3.4, 0.16);
    },
  },

  plant: {
    up: 62,
    hw: 21,
    tone: { a: PAL.terracotta, b: PAL.leaf },
    alt: { a: '#2f4f8b', b: '#8fbf4a' },
    paint(ctx, v, tone) {
      poly(ctx, [-13, -20, 13, -20, 10, 0, -10, 0], tone.a);
      box(ctx, -14, -23, 28, 5, 2, tone.a);
      const leaves = v.few ? 4 : 7;
      for (let i = 0; i < leaves; i += 1) {
        const a = -Math.PI / 2 + (i - (leaves - 1) / 2) * (v.wide ? 0.55 : 0.4);
        ctx.save();
        ctx.translate(0, -20);
        ctx.rotate(a + Math.PI / 2);
        ctx.beginPath();
        ctx.ellipse(0, -18, 5.5, 17, 0, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 ? tone.b : PAL.leafDark;
        ctx.fill();
        ctx.restore();
      }
      contact(ctx, 0, 0, 16, 3.6, 0.18);
    },
  },

  teapot: {
    up: 46,
    hw: 26,
    tone: { a: PAL.teal, b: PAL.brassLit },
    alt: { a: '#b8412c', b: '#f3e2c0' },
    paint(ctx, v, tone) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, -18, 20, 16, 0, 0, Math.PI * 2);
      ctx.fillStyle = tone.a;
      ctx.fill();
      ctx.restore();
      if (v.noSpout) {
        line(ctx, 18, -22, 22, -16, tone.a, 4);
      } else {
        line(ctx, 18, -24, 30, -34, tone.a, 5);
      }
      ctx.save();
      ctx.beginPath();
      ctx.arc(-20, -20, 9, Math.PI * 0.45, Math.PI * 1.6);
      ctx.lineWidth = 3.6;
      ctx.strokeStyle = tone.a;
      ctx.stroke();
      ctx.restore();
      box(ctx, -4, -40, 8, 6, 2, tone.b);
      disc(ctx, 0, -42, 3.2, tone.b);
      if (v.extra) disc(ctx, 8, -34, 3, PAL.red);
      contact(ctx, 0, 0, 19, 4, 0.18);
    },
  },

  vase: {
    up: 56,
    hw: 16,
    tone: { a: PAL.white, b: PAL.red },
    alt: { a: '#e0a520', b: '#3b2a5e' },
    paint(ctx, v, tone) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-9, -34);
      ctx.bezierCurveTo(-18, -26, -14, -6, -8, 0);
      ctx.lineTo(8, 0);
      ctx.bezierCurveTo(14, -6, 18, -26, 9, -34);
      ctx.closePath();
      ctx.fillStyle = tone.a;
      ctx.fill();
      ctx.restore();
      const flowers = v.three ? [PAL.red, PAL.brassLit, PAL.white] : [PAL.red, PAL.brassLit];
      flowers.forEach((c, i) => {
        const a = -0.5 + i * 0.5;
        line(ctx, 0, -34, Math.sin(a) * 12, -34 - 18, PAL.leafDark, 1.4);
        disc(ctx, Math.sin(a) * 12, -34 - 18, 4.6, c);
      });
      contact(ctx, 0, 0, 11, 3, 0.16);
    },
  },

  jug: {
    up: 40,
    hw: 15,
    tone: { a: PAL.white, b: PAL.teal },
    alt: { a: '#5c3b8f', b: '#f3e2c0' },
    paint(ctx, v, tone) {
      poly(ctx, [-11, -30, 11, -30, 9, 0, -9, 0], tone.a);
      if (!v.empty) {
        // The jug is full of milk: a pale band inside the glaze, so emptying it shows plainly.
        poly(ctx, [-10, -25, 10, -25, 9, -3, -9, -3], '#fdf6e4');
        box(ctx, -10, -26, 20, 2.5, 1, 'rgba(255,255,255,0.75)');
      }
      box(ctx, -12, -34, 24, 5, 2, tone.b);
      ctx.save();
      ctx.beginPath();
      ctx.arc(13, -17, 8, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.lineWidth = 3;
      ctx.strokeStyle = tone.a;
      ctx.stroke();
      ctx.restore();
      contact(ctx, 0, 0, 12, 3, 0.16);
    },
  },

  bowl: {
    up: 26,
    hw: 18,
    tone: { a: PAL.cream, b: PAL.brass },
    alt: { a: '#2f8b7d', b: '#fdfaf1' },
    paint(ctx, v, tone) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, -10, 16, 10, 0, 0, Math.PI);
      ctx.fillStyle = tone.a;
      ctx.fill();
      ctx.strokeStyle = tone.b;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();
      box(ctx, -16, -12, 32, 3, 1.5, tone.b);
      if (v.extra) disc(ctx, 0, -13, 4.4, PAL.red);
      contact(ctx, 0, 0, 13, 2.6, 0.16);
    },
  },

  // ---- the counter ---------------------------------------------------------------
  machine: {
    up: 84,
    hw: 40,
    tone: { a: PAL.steel, b: PAL.brassLit },
    alt: { a: '#e0a520', b: '#3b2a5e' },
    paint(ctx, v, tone) {
      const body = v.brassBody ? PAL.brass : tone.a;
      box(ctx, -34, -54, 68, 50, 5, body);
      box(ctx, -34, -58, 68, 7, 3, PAL.steelDark);
      box(ctx, -30, -12, 60, 9, 2, PAL.steelDark);
      box(ctx, -25, -30, 12, 8, 2, PAL.brassDark);
      box(ctx, 13, -30, 12, 8, 2, PAL.brassDark);
      box(ctx, -26, -18, 52, 5, 2, PAL.slate);
      disc(ctx, -18, -44, 7, PAL.cream);
      ring(ctx, -18, -44, 7, 1.4, PAL.slate);
      line(ctx, -18, -44, -14, -48, PAL.red, 1.6);
      line(ctx, 34, -46, 44, -20, tone.b, 2.6);
      if (!v.noSteam && !v.dark) {
        ctx.save();
        ctx.globalAlpha = 0.55;
        ctx.strokeStyle = PAL.white;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-26, -60);
        ctx.quadraticCurveTo(-34, -70, -26, -78);
        ctx.moveTo(-12, -60);
        ctx.quadraticCurveTo(-4, -72, -12, -80);
        ctx.stroke();
        ctx.restore();
      }
      if (v.extra) {
        disc(ctx, 24, -50, 4, PAL.red);
        disc(ctx, 30, -50, 4, PAL.red);
      }
      contact(ctx, 0, 0, 36, 5, 0.2);
    },
  },

  cake: {
    up: 60,
    hw: 26,
    tone: { a: PAL.white, b: PAL.red },
    alt: { a: '#7a4a86', b: '#f3e2c0' },
    paint(ctx, v, tone) {
      box(ctx, -2, -14, 4, 14, 2, PAL.brassDark);
      disc(ctx, 0, 0, 12, PAL.brass);
      box(ctx, -22, -20, 44, 6, 3, PAL.white);
      const top = v.tall ? -48 : -34;
      poly(ctx, [-16, -20, 16, -20, 12, top + 8, -12, top + 8], v.bare ? PAL.wood : tone.a);
      poly(ctx, [-12, top + 8, 12, top + 8, 0, top - 2], v.bare ? PAL.woodDark : tone.b);
      if (!v.cherryless) disc(ctx, 0, top - 6, 3.4, PAL.red);
      contact(ctx, 0, 0, 14, 3, 0.2);
    },
  },

  cat: {
    up: 66,
    hw: 26,
    tone: { a: PAL.fur, b: PAL.ink },
    alt: { a: '#5c6f8a', b: '#fdfaf1' },
    paint(ctx, v, tone) {
      const head = v.headDown ? -34 : -46;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, -18, 16, 19, 0, 0, Math.PI * 2);
      ctx.fillStyle = tone.a;
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (v.tailUp) {
        ctx.moveTo(12, -10);
        ctx.quadraticCurveTo(26, -10, 24, -34);
      } else {
        ctx.moveTo(12, -10);
        ctx.quadraticCurveTo(30, -6, 30, -2);
      }
      ctx.lineWidth = 5;
      ctx.strokeStyle = tone.a;
      ctx.stroke();
      ctx.restore();
      disc(ctx, 0, head, 11.5, tone.a);
      poly(ctx, [-10, head - 6, -6, head - 18, -1, head - 9], tone.a);
      poly(ctx, [10, head - 6, 6, head - 18, 1, head - 9], tone.a);
      if (!v.blinking) {
        disc(ctx, -4, head - 2, 1.6, tone.b);
        disc(ctx, 4, head - 2, 1.6, tone.b);
      } else {
        line(ctx, -6, head - 2, -2, head - 2, tone.b, 1.2);
        line(ctx, 2, head - 2, 6, head - 2, tone.b, 1.2);
      }
      line(ctx, 0, head + 3, 0, head + 5, PAL.terracotta, 1.2);
      if (v.extra) disc(ctx, 12, -8, 3.6, PAL.red);
      contact(ctx, 0, 0, 22, 4, 0.2);
    },
  },

  fruit: {
    up: 30,
    hw: 24,
    tone: { a: PAL.white, b: PAL.leaf },
    alt: { a: '#2f4f8b', b: '#e8d24a' },
    paint(ctx, v, tone) {
      // The bowl itself takes the tone, so a glaze slip repaints the whole dish.
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-22, -24);
      ctx.quadraticCurveTo(0, -2, 22, -24);
      ctx.closePath();
      ctx.fillStyle = tone.a;
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = tone.b;
      ctx.stroke();
      ctx.restore();
      box(ctx, -22, -26, 44, 3.4, 1.6, tone.b);
      disc(ctx, -9, -26, 7, PAL.terracotta);
      disc(ctx, 3, -28, 7.5, PAL.red);
      disc(ctx, 13, -25, 6.5, PAL.leaf);
      line(ctx, 3, -35, 6, -39, PAL.leafDark, 1.6);
      contact(ctx, 0, 0, 18, 3, 0.16);
    },
  },

  cup: {
    up: 32,
    hw: 16,
    tone: { a: PAL.white, b: PAL.red },
    alt: { a: '#2f8b7d', b: '#e8d24a' },
    paint(ctx, v, tone) {
      box(ctx, -20, -3, 40, 4, 2, PAL.cream);
      poly(ctx, [-10, -20, 10, -20, 7, -4, -7, -4], tone.a);
      box(ctx, -11, -22, 22, 3, 1.5, tone.b);
      if (!v.emptyCup) disc(ctx, 0, -20, 7, PAL.woodDark);
      if (!v.noHandle) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(12, -12, 5, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.lineWidth = 2.4;
        ctx.strokeStyle = tone.a;
        ctx.stroke();
        ctx.restore();
      }
      if (!v.cold) {
        ctx.save();
        ctx.globalAlpha = 0.45;
        ctx.strokeStyle = PAL.white;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-3, -26);
        ctx.quadraticCurveTo(2, -32, -3, -38);
        ctx.stroke();
        ctx.restore();
      }
    },
  },

  menu: {
    up: 52,
    hw: 26,
    tone: { a: PAL.slate, b: PAL.chalk },
    alt: { a: '#8a5f36', b: '#fdfaf1' },
    paint(ctx, v, tone) {
      box(ctx, -24, -52, 48, 48, 3, tone.a);
      box(ctx, -21, -49, 42, 42, 2, v.hue ? '#c39868' : PAL.slateLine);
      caps(ctx, 'TODAY', -17, -34, 7, tone.b);
      const rows = v.twoLines ? 2 : 3;
      for (let i = 0; i < rows; i += 1) {
        box(ctx, -17, -27 + i * 8, 22 + ((i * 7) % 12), 2, 1, 'rgba(233,227,205,0.6)');
      }
      if (!v.noPrice) {
        type(ctx, v.price || '3.40', 18, -10, 9, v.hue ? PAL.redDeep : PAL.brassLit, { align: 'right' });
      }
      line(ctx, -18, -3, 18, -3, PAL.chalk, 1.4);
    },
  },
};

/** The colours a prop's painter is handed for one print: its own, or the slip's replacement. */
export function toneFor(kind, v) {
  const def = PROPS[kind];
  if (!def) return { a: PAL.cream, b: PAL.ink };
  if (!v || !v.hue) return def.tone;
  return def.alt || def.tone;
}

/** How tall a prop stands and how wide its ink is, scaled by the slot's size: the box an object
 *  fills, with its foot at the origin and its height running upward. The numbers are the painters'
 *  own measured ink (see INK below), so a find's ring always encloses the whole change. */
export function reachOf(kind, k) {
  const def = PROPS[kind];
  if (!def) return { hw: 14 * k, hh: 15 * k };
  const [x1, y1, x2, y2] = INK[kind] || [-14, -30, 14, 0];
  return {
    hw: Math.max(Math.abs(x1), Math.abs(x2)) * k,
    hh: Math.max(Math.abs(y1), Math.abs(y2)) * k,
    top: y1 * k,
    bottom: y2 * k,
  };
}

/** Each painter's ink, measured from its own pixels with the foot at the origin (x1, y1, x2, y2),
 *  y negative upward. Written down here so nothing at run time has to measure anything. */
export const INK = {
  window: [-82, -156, 82, 2],
  lamp: [-27, -108, 27, 0],
  clock: [-25, -51, 25, 1],
  frame: [-31, -57, 31, 0],
  jar: [-14, -43, 14, 2],
  books: [-28, -29, 31, 2],
  plant: [-31, -55, 31, 2],
  teapot: [-30, -46, 32, 2],
  vase: [-18, -52, 18, 1],
  jug: [-16, -35, 22, 1],
  bowl: [-24, -20, 24, 1],
  machine: [-45, -80, 46, 3],
  cake: [-23, -50, 23, 13],
  cat: [-22, -64, 32, 3],
  fruit: [-25, -40, 24, 2],
  cup: [-20, -39, 19, 0],
  menu: [-24, -52, 23, -3],
};
