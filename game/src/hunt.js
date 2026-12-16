// The rules of the watch: oil, marks, hints, the three prints. No canvas here, so it can be tested whole.

import { PRINTS, HINTS, MISS_COST, HINT_COST } from './content.js';
import { dealNight, kindsHiding, nearestMiddle } from './puzzle.js';

export const SCREEN = { PLAY: 'play', OVER: 'over', PROVED: 'proved' };

// A click is forgiven this far outside the shown box: a print is small, a hand is not.
export const FORGIVE = 22;
// How long a hint rings its slip.
export const RING_MS = 15000;

export class Night {
  constructor(seed) {
    this.seed = seed === undefined ? 1 : seed;
    this.restart();
  }

  // A fresh night from the same seed: nothing found, the first print's oil in the lamp.
  restart(seed) {
    if (seed !== undefined) this.seed = seed;
    this.deal = dealNight(this.seed);
    this.print = 0;
    this.oil = PRINTS[0].seconds;
    this.clock = 0;
    this.marked = 0;
    this.misses = 0;
    this.streak = 0;
    this.hints = HINTS;
    this.screen = SCREEN.PLAY;
    this.paused = false;
    this.muted = false;
    this.hint = { id: null, until: 0 };
    this.flash = { ax: 0, ay: 0, until: 0 };
    this.book = [];
    this.line = 'The first bell. Two prints of one harbour dawn are laid out: find what moved between them.';
    this.foundByPrint = this.deal.prints.map(() => new Set());
    this.foundOrder = this.deal.prints.map(() => []);
    return this;
  }

  get current() {
    return this.deal.prints[this.print].slips;
  }

  get found() {
    return this.foundByPrint[this.print];
  }

  get printName() {
    return this.deal.prints[this.print].name;
  }

  get seconds() {
    return this.deal.prints[this.print].seconds;
  }

  get totalMarked() {
    return this.marked;
  }

  get slipsTotal() {
    return this.deal.prints.reduce((n, p) => n + p.slips.length, 0);
  }

  remaining(slips) {
    const list = slips || this.current;
    return list.filter((slip) => !this.found.has(slip.id));
  }

  kinds() {
    return kindsHiding(this.current, this.found);
  }

  // Ids a hint is ringing right now.
  get ringed() {
    if (this.hint.id === null || this.clock > this.hint.until) return [];
    if (this.found.has(this.hint.id)) return [];
    return [this.hint.id];
  }

  // Whose box the tip of a click lands in, forgiving a little outside the printed edge.
  pick(ax, ay) {
    let best = null;
    let bestD = Infinity;
    for (const slip of this.current) {
      if (this.found.has(slip.id)) continue;
      const [x, y, w, h] = slip.rect;
      if (ax < x - FORGIVE || ax > x + w + FORGIVE) continue;
      if (ay < y - FORGIVE || ay > y + h + FORGIVE) continue;
      const dx = ax - (x + w / 2);
      const dy = ay - (y + h / 2);
      const d = dx * dx + dy * dy;
      if (d < bestD) {
        bestD = d;
        best = slip;
      }
    }
    return best;
  }

  // A slip already marked in this print: clicking it again is forgiven, not punished.
  landOnFound(ax, ay) {
    for (const slip of this.current) {
      if (!this.found.has(slip.id)) continue;
      const [x, y, w, h] = slip.rect;
      if (ax >= x - FORGIVE && ax <= x + w + FORGIVE && ay >= y - FORGIVE && ay <= y + h + FORGIVE) return true;
    }
    return false;
  }

  // A click on either print, at art coordinates. `side` only steers the flash message.
  markAt(ax, ay, side) {
    if (this.screen !== SCREEN.PLAY) return 'again';
    if (this.paused) return 'again';
    const slip = this.pick(ax, ay);
    if (slip !== null) {
      this.claim(slip);
      return 'found';
    }
    if (this.landOnFound(ax, ay)) {
      this.line = 'That slip is already marked: the gold box marks it in both prints.';
      return 'again';
    }
    this.misses += 1;
    this.streak = 0;
    this.flash = { ax, ay, until: this.clock + 620, side };
    this.penalise();
    const where = side === 0 ? 'the first print' : side === 1 ? 'the second print' : 'the quay';
    this.line = `Nothing changed there in ${where}: the lamp gives up ${MISS_COST} seconds of oil.`;
    return 'miss';
  }

  // Book a slip as found, wherever the mark came from.
  claim(slip) {
    if (this.found.has(slip.id)) return 'again';
    this.found.add(slip.id);
    this.foundOrder[this.print].push(slip.id);
    this.marked += 1;
    this.streak += 1;
    this.lastFind = slip;
    this.book.unshift({ slip, n: this.marked, streak: this.streak });
    if (this.book.length > 3) this.book.length = 3;
    this.line = `${slip.kindWord} · ${slip.story}`;
    if (this.found.size === this.current.length) {
      this.line = `${this.printName} proved, all ${this.current.length} slips marked.`;
    }
    return 'found';
  }

  // A wrong click costs seconds of oil, and may put the lamp out.
  penalise(seconds) {
    const cost = seconds === undefined ? MISS_COST : seconds;
    this.oil = Math.max(0, this.oil - cost);
    if (this.oil <= 0) this.burnOut();
    return this.oil;
  }

  // This print is cleared: carry a quarter of what is left into the next bell.
  clearPrint() {
    if (this.print >= this.deal.prints.length - 1) {
      this.screen = SCREEN.PROVED;
      this.line = `All three prints proved. ${this.marked} slips marked, ${this.misses} wrong clicks.`;
      return null;
    }
    const carry = Math.floor(this.oil / 4);
    this.print += 1;
    this.oil = this.deal.prints[this.print].seconds + carry;
    this.hint = { id: null, until: 0 };
    this.lastFind = null;
    this.line = `${this.printName}. ${this.current.length} slips hiding, ${Math.round(this.oil)} seconds of oil.`;
    return this.print;
  }

  // A ringed slip and a shorter wick: three per night.
  useHint() {
    if (this.screen !== SCREEN.PLAY || this.paused) return null;
    if (this.hints <= 0) {
      this.line = 'No hints left tonight: the wick is bare.';
      return null;
    }
    const slip = nearestMiddle(this.remaining(), new Set());
    if (slip === null) return null;
    this.hints -= 1;
    this.hint = { id: slip.id, until: this.clock + RING_MS };
    this.oil = Math.max(0.5, this.oil - HINT_COST);
    this.line = `A hint rings ${slip.tag.toLowerCase()}, and shortens the wick by ${HINT_COST} seconds.`;
    return slip;
  }

  // The lamp is out: the night ends here.
  burnOut() {
    this.oil = 0;
    if (this.screen === SCREEN.PLAY) {
      this.screen = SCREEN.OVER;
      this.line = `The lamp is out during ${this.printName}, with ${this.remaining().length} slips still hiding.`;
    }
  }

  // The clock is the oil. Milliseconds in, seconds of wick gone.
  tick(ms) {
    if (this.screen !== SCREEN.PLAY || this.paused) return this.oil;
    const step = Math.max(0, ms) / 1000;
    this.clock += Math.max(0, ms);
    this.oil -= step;
    if (this.oil <= 0) this.burnOut();
    return this.oil;
  }

  verdict() {
    const proved = this.screen === SCREEN.PROVED;
    return {
      screen: this.screen,
      marked: this.marked,
      misses: this.misses,
      hints: this.hints,
      oil: Math.max(0, this.oil),
      total: this.slipsTotal,
      proved,
      line: proved
        ? `All ${this.slipsTotal} slips found in three prints.`
        : this.screen === SCREEN.OVER
          ? `Out of oil after ${this.marked} of ${this.slipsTotal} slips.`
          : `Still watching ${this.printName.toLowerCase()}.`,
    };
  }
}
