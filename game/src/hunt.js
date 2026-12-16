// hunt.js — the rules of a watch, with no canvas in sight. Oil is the clock.

import { PRINTS, HINTS, MISS_COST, HINT_COST, RING_SECONDS } from './content.js';
import { dealNight } from './puzzle.js';

export const SCREEN = { PLAY: 'play', OVER: 'over', PROVED: 'proved' };

/** How far outside a slip's shown box a click still counts as on it. */
const FORGIVE = 22;

function centreOf(rect) {
  return [rect[0] + rect[2] / 2, rect[1] + rect[3] / 2];
}

/** The box a slip occupies across both prints: its home box and its drawn box. */
export function slipBox(slip) {
  const [hx, hy, hw, hh] = slip.home;
  const [dx, dy, dw, dh] = slip.rect;
  const x = Math.min(hx, dx);
  const y = Math.min(hy, dy);
  const w = Math.max(hx + hw, dx + dw) - x;
  const h = Math.max(hy + hh, dy + dh) - y;
  return [x, y, w, h];
}

function inside(rect, ax, ay, pad) {
  return ax >= rect[0] - pad && ax <= rect[0] + rect[2] + pad && ay >= rect[1] - pad && ay <= rect[1] + rect[3] + pad;
}

export class Night {
  constructor(seed = 1) {
    this.seed = (Number(seed) >>> 0) || 1;
    this.restart();
  }

  restart() {
    this.deal = dealNight(this.seed);
    this.print = 0;
    this.foundByPrint = this.deal.prints.map(() => []);
    this.screen = SCREEN.PLAY;
    this.oil = PRINTS[0].seconds;
    this.max = PRINTS[0].seconds;
    this.misses = 0;
    this.hints = HINTS;
    this.streak = 0;
    this.bestStreak = 0;
    this.marked = 0;
    this.rings = [];
    this.marks = [];
    this.proof = [];
    this.numbers = {};
    this.line = PRINTS[0].bell;
    this.paused = false;
    this.muted = false;
    this.elapsed = 0;
    this.sinceMark = 0;
    this.carry = 0;
    this.printClears = PRINTS.map(() => false);
    return this;
  }

  get current() {
    return this.deal.prints[this.print];
  }

  get found() {
    return this.foundByPrint[this.print];
  }

  get ringed() {
    return this.rings.map((r) => r.id);
  }

  remaining(slips = this.current) {
    const found = this.found;
    return slips.filter((s) => !found.includes(s.id));
  }

  get oilFraction() {
    return this.max > 0 ? Math.max(0, Math.min(1, this.oil / this.max)) : 0;
  }

  get hiding() {
    return this.remaining().length;
  }

  /** The slip whose shown box holds this point, or the nearest one forgivingly holding it. */
  nearestSlip(ax, ay, pad) {
    let best = null;
    let bestD = Infinity;
    for (const slip of this.current) {
      const box = slipBox(slip);
      if (!inside(box, ax, ay, pad)) continue;
      const [cx, cy] = centreOf(box);
      const d = (cx - ax) ** 2 + (cy - ay) ** 2;
      if (d < bestD) {
        bestD = d;
        best = slip;
      }
    }
    return best;
  }

  /** A click at art units. Returns 'found', 'miss' or 'again'. */
  markAt(ax, ay) {
    if (this.screen !== SCREEN.PLAY || this.paused) return 'again';
    const hit = this.nearestSlip(ax, ay, 0) || this.nearestSlip(ax, ay, FORGIVE);
    if (hit) {
      if (this.found.includes(hit.id)) return 'again';
      return this.claim(hit);
    }
    this.marks.push({ x: ax, y: ay, left: 0.55, kind: 'miss' });
    this.penalise(MISS_COST);
    this.misses += 1;
    this.streak = 0;
    this.line = `a bare patch of quay · ${MISS_COST} seconds of oil gone`;
    return 'miss';
  }

  /** Claim a slip: it becomes found in this print, or the print is cleared. */
  claim(slipOrId) {
    if (this.screen !== SCREEN.PLAY) return 'again';
    const id = typeof slipOrId === 'string' ? slipOrId : slipOrId.id;
    const slip = this.current.find((s) => s.id === id);
    if (!slip || this.found.includes(id)) return 'again';
    this.found.push(id);
    this.marked += 1;
    this.numbers[id] = this.marked;
    this.streak += 1;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    this.sinceMark = 0;
    this.rings = this.rings.filter((r) => r.id !== id);
    this.proof.unshift({ ...slip, number: this.marked, streak: this.streak });
    if (this.proof.length > 6) this.proof.length = 6;
    this.marks.push({
      x: slip.rect[0] + slip.rect[2] / 2,
      y: slip.rect[1] + slip.rect[3] / 2,
      left: 0.7,
      kind: 'found',
    });
    this.line = slip.story;
    if (this.remaining().length === 0) this.clearPrint();
    return 'found';
  }

  /** Take seconds off the oil; zero ends the watch. */
  penalise(seconds) {
    this.oil = Math.max(0, this.oil - seconds);
    if (this.oil <= 0) this.burnOut();
    return this.oil;
  }

  burnOut() {
    this.oil = 0;
    this.screen = SCREEN.OVER;
    this.paused = false;
    this.line = 'the oil is out and the harbour goes dark';
    return SCREEN.OVER;
  }

  /** Clear the whole print: bank a quarter of the oil as the next print's carry. */
  clearPrint() {
    this.printClears[this.print] = true;
    const carry = Math.floor(this.oil / 4);
    this.carry = carry;
    if (this.print >= PRINTS.length - 1) {
      this.screen = SCREEN.PROVED;
      this.line = `all three prints proved with ${Math.round(this.oil)} seconds of oil to spare`;
      return { carry, proved: true };
    }
    this.print += 1;
    this.oil = PRINTS[this.print].seconds + carry;
    this.max = this.oil;
    this.line = `${PRINTS[this.print].bell} · ${carry} seconds carried over`;
    return { carry, proved: false };
  }

  /** Spend HINT_COST seconds and ring the unfound slip nearest the middle of the art. */
  useHint() {
    if (this.screen !== SCREEN.PLAY || this.paused) return null;
    if (this.hints <= 0) return null;
    const open = this.remaining();
    if (!open.length) return null;
    let best = open[0];
    let bestD = Infinity;
    for (const slip of open) {
      const [cx, cy] = centreOf(slipBox(slip));
      const d = (cx - 450) ** 2 + (cy - 330) ** 2;
      if (d < bestD) {
        bestD = d;
        best = slip;
      }
    }
    this.hints -= 1;
    this.penalise(HINT_COST);
    this.rings = this.rings.filter((r) => r.id !== best.id);
    this.rings.push({ id: best.id, left: RING_SECONDS });
    this.line = `a blue ring: ${best.kindWord.toLowerCase()} still hiding`;
    return best;
  }

  /** Advance the clock. */
  tick(ms) {
    if (this.screen !== SCREEN.PLAY || this.paused) return this.screen;
    const seconds = Math.max(0, ms) / 1000;
    this.elapsed += ms;
    this.sinceMark += ms;
    this.oil -= seconds;
    for (const ring of this.rings) ring.left -= seconds;
    this.rings = this.rings.filter((r) => r.left > 0);
    for (const mark of this.marks) mark.left -= seconds;
    this.marks = this.marks.filter((m) => m.left > 0);
    if (this.oil <= 0) this.burnOut();
    return this.screen;
  }

  verdict() {
    if (this.screen === SCREEN.PROVED) return 'proved';
    if (this.screen === SCREEN.OVER) return 'over';
    return 'play';
  }

  get slipsTotal() {
    return this.deal.prints.reduce((n, list) => n + list.length, 0);
  }
}

export { PRINTS };
