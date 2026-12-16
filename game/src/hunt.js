// The rules of a night, with no canvas and no page: what is found, what the oil has left,
// what a false mark costs and when the night is proved or lost.
import { PRINTS, HINTS, MISS_COST, HINT_COST, KINDS, KIND_WORD } from './content.js';
import { dealNight, kindsHiding } from './puzzle.js';

export const SCREEN = { PLAY: 'play', OVER: 'over', PROVED: 'proved' };

// A click is forgiven up to this far outside a slip's box, so small things stay findable.
function padFor(w, h) {
  return Math.max(15, Math.min(30, 620 / Math.max(24, Math.min(w, h))));
}

export class Night {
  constructor(seed) {
    this.seed = seed;
    this.prints = dealNight(seed);
    this.totalSlips = this.prints.reduce((n, p) => n + p.length, 0);
    this.muted = false;
    this.message = '';
    this.restart();
  }

  // A fresh night from the same seed: nothing found, the first print's oil in the lamp.
  restart(seed) {
    if (seed !== undefined) this.seed = seed;
    this.print = 0;
    this.found = new Set();
    this.order = [];
    this.hints = HINTS;
    this.oil = PRINTS[0].seconds;
    this.oilTop = PRINTS[0].seconds;
    this.paused = false;
    this.screen = SCREEN.PLAY;
    this.marked = this.misses = this.streak = this.bestStreak = 0;
    this.spent = this.elapsed = 0;
    this.ringed = -1;
    this.ringLeft = 0;
    this.missAt = null;
    this.missFlash = 0;
    this.lastFind = null;
    this.message = `${PRINTS[0].name}. ${PRINTS[0].bell}.`;
  }

  get current() { return this.prints[this.print]; }

  remaining() { return this.current.filter((_, i) => !this.found.has(i)); }

  hiding() { return kindsHiding(this.current, this.found); }

  // The kinds this print hides at all, so the frame can show the empty ones as cleared.
  kindsInPrint() {
    const set = new Set(this.current.map((s) => s.kind));
    return KINDS.filter((k) => set.has(k)).map((k) => [k, KIND_WORD[k]]);
  }

  // What the deltas are for the two panels: only the unfound slips still differ, so a proof
  // really does make the two prints agree again.
  deltas() {
    const out = {};
    this.current.forEach((s, i) => { if (!this.found.has(i)) out[s.id] = s.kind; });
    return out;
  }

  // A click at (ax, ay) in the art: the slip claimed, a miss, or 'again' when nothing happens.
  markAt(ax, ay) {
    if (this.paused || this.screen !== SCREEN.PLAY) return 'again';
    let best = -1;
    let bestDist = Infinity;
    this.current.forEach((s, i) => {
      const [x, y, w, h] = s.rect;
      const pad = padFor(w, h);
      if (ax < x - pad || ax > x + w + pad || ay < y - pad || ay > y + h + pad) return;
      const d = (ax - x - w / 2) ** 2 + (ay - y - h / 2) ** 2;
      if (d < bestDist) { bestDist = d; best = i; }
    });
    if (best < 0) { this.penalise(ax, ay); return 'miss'; }
    if (this.found.has(best)) return 'again';
    this.claim(best);
    return 'found';
  }

  claim(index) {
    const slip = this.current[index];
    if (!slip || this.found.has(index) || this.screen !== SCREEN.PLAY) return;
    this.found.add(index);
    this.order.push(index);
    this.marked += 1;
    this.streak += 1;
    if (this.streak > this.bestStreak) this.bestStreak = this.streak;
    this.lastFind = { ...slip, streak: this.streak };
    this.message = `Proved: ${slip.story}.`;
    if (index === this.ringed) this.ringed = -1;
    if (this.remaining().length === 0) this.clearPrint();
  }

  penalise(ax, ay) {
    this.misses += 1;
    this.streak = 0;
    this.missAt = { ax, ay };
    this.missFlash = 0.9;
    this.oil -= MISS_COST;
    this.message = `Nothing changed there. ${MISS_COST} seconds of oil gone.`;
    if (this.oil <= 0) this.burnOut();
  }

  clearPrint() {
    const carry = Math.max(0, Math.floor(this.oil / 4));
    if (this.print >= this.prints.length - 1) {
      this.screen = SCREEN.PROVED;
      this.ringed = -1;
      this.message = 'All three prints proved. The harbour is accounted for.';
      return;
    }
    const carry = Math.floor(this.oil / 4);
    this.print += 1;
    this.found = new Set();
    this.order = [];
    this.ringed = -1;
    this.lastFind = null;
    this.oil = PRINTS[this.print].seconds + carry;
    this.oilTop = PRINTS[this.print].seconds + carry;
    this.missAt = null;
    this.message = `${PRINTS[this.print].name}. ${PRINTS[this.print].bell}.`;
  }

  useHint() {
    if (this.screen !== SCREEN.PLAY || this.paused || this.hints <= 0) return false;
    const spot = this.current.findIndex((_, i) => !this.found.has(i));
    if (spot < 0) return false;
    this.hints -= 1;
    this.ringed = spot;
    this.ringLeft = 15;
    this.oil -= HINT_COST;
    this.message = `The glass shows: ${this.current[spot].tag}.`;
    if (this.oil <= 0) this.burnOut();
    return true;
  }

  burnOut() {
    this.oil = 0;
    this.screen = SCREEN.OVER;
    this.paused = false;
    this.ringed = -1;
    this.message = 'The oil is out. The harbour goes dark.';
  }

  tick(ms) {
    if (this.paused || this.screen !== SCREEN.PLAY) return;
    const d = Math.max(0, ms) / 1000;
    this.oil -= d;
    this.elapsed += d;
    this.spent += d;
    if (this.ringLeft > 0) {
      this.ringLeft -= d;
      if (this.ringLeft <= 0) this.ringed = -1;
    }
    this.missFlash = Math.max(0, this.missFlash - d);
    if (this.oil <= 0) this.burnOut();
  }

  // A one-line verdict for the frame's last card.
  verdict() {
    const t = Math.round(this.spent);
    const grade = this.misses <= 2 ? 'A CLEAN WATCH' : this.misses <= 6 ? 'A STEADY WATCH' : 'A ROUGH WATCH';
    return `${grade}: ${this.marked} slips in ${t}s, ${this.misses} false marks, best streak ${this.bestStreak}`;
  }
}
export function createNight(seed) {
  return new Night(seed);
}
