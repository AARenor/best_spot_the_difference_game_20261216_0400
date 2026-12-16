// The rules: one run, three pulls, a clock, three hints and a book of marks. Everything the frame
// and the screenshot stager need is a method here, so both play the same game the player does.
import { PAL } from './theme.js';
import { paintBakehouse } from './scene.js';
import { PULLS, PULL_LIGHT, HINTS } from './content.js';
import { buildPull, kindsLeft, kindsTotal } from './puzzle.js';

export const SCREEN = { PLAY: 'play', OVER: 'over', CLEARED: 'cleared' };

/**
 * How far a click can land from a spot's edge, in art units. Bigger for the small things on the
 * table, because a mouse on a 56-unit mouse is a hard target and the game should not punish a
 * player who saw the change and missed the object by a hair.
 */
function hitPadding(rect) {
  return Math.max(16, Math.min(34, 900 / Math.max(40, Math.min(rect[2], rect[3]))));
}

/** The seconds a false mark costs, and the seconds a hint costs. */
export const MISS_COST = 6;
export const HINT_COST = 4;

export function createRun(seed) {
  const pulls = PULLS.map((pull, index) => buildPull(index, seed));
  return new Run(seed, pulls);
}

class Run {
  constructor(seed, pulls) {
    this.seed = seed;
    this.pulls = pulls;
    this.totalSlips = pulls.reduce((sum, pull) => sum + pull.length, 0);
    this.pull = 0;
    this.found = new Set();
    this.foundOrder = [];
    this.hints = HINTS;
    this.timeLeft = PULLS[0].seconds;
    this.timeSpent = 0;
    this.elapsed = 0;
    this.misses = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.screen = SCREEN.PLAY;
    this.focus = 1;
    this.hintSpot = null;
    this.hintLeft = 0;
    this.hintSpent = '';
    this.lastMiss = null;
    this.missFlash = 0;
    this.paused = false;
    this.message = 'Mark every slip between the two prints before the dawn reaches the window.';
    this.muted = false;
    this.totalTime = 0;
    this.events = [];
  }

  get current() {
    return this.pulls[this.pull];
  }

  remaining() {
    return Math.max(0, this.current.length - this.found.size);
  }

  kindsLeftNow() {
    return kindsLeft(this.current, this.found);
  }

  kindsTotalNow() {
    return kindsTotal(this.current);
  }

  /** Draw one print into a panel context already scaled to art space. */
  paintPanel(ctx, side) {
    const deltas = {};
    for (const slip of this.current) deltas[slip.id] = slip.kind;
    paintBakehouse(ctx, deltas, side === 2, PULL_LIGHT[this.pull]);
  }

  begin() {
    this.screen = SCREEN.PLAY;
    this.timeLeft = PULLS[this.pull].seconds;
    this.say('Mark every slip between the two prints before the dawn reaches the window.');
  }

  say(text) {
    this.message = text;
  }

  /** A click, in art space, on either print. Returns 'found', 'miss' or 'again'. */
  markAt(ax, ay) {
    if (this.screen !== SCREEN.PLAY || this.paused) return 'again';
    let best = -1;
    let bestDist = Infinity;
    for (let i = 0; i < this.current.length; i += 1) {
      const rect = this.current[i].rect;
      const pad = hitPadding(rect);
      const [x, y, w, h] = rect;
      if (ax < x - pad || ax > x + w + pad || ay < y - pad || ay > y + h + pad) continue;
      const d = Math.hypot(ax - (x + w / 2), ay - (y + h / 2));
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
    if (best < 0) return this.penalise(ax, ay);
    return this.claim(best);
  }

  /** Claim spot `index` of the current pull; the only way a find is ever recorded. */
  claim(index) {
    if (this.found.has(index)) return 'again';
    this.found.add(index);
    this.foundOrder.push(index);
    this.streak += 1;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    if (this.hintSpot === this.current[index]) this.hintLeft = 0;
    this.events.push({ type: 'found', index, kind: this.current[index].kind });
    if (this.remaining() === 0) this.clearPull();
    else this.say(`${this.current[index].story}.`);
    return 'found';
  }

  penalise(ax, ay) {
    this.misses += 1;
    this.streak = 0;
    this.timeLeft = Math.max(0, this.timeLeft - MISS_COST);
    this.lastMiss = { ax, ay };
    this.missFlash = 0.9;
    this.say('Nothing changed there. Six seconds gone.');
    this.events.push({ type: 'miss' });
    if (this.timeLeft === 0) this.endRun();
    return 'miss';
  }

  clearPull() {
    const bonus = Math.round(this.timeLeft / 3);
    // Only the seconds the clock really ran count: a pull cleared by a script in one instant
    // is a pull that took no time, so the verdict never reads a negative.
    this.totalTime += this.elapsed;
    this.timeSpent += this.elapsed;
    this.events.push({ type: 'clear', pull: this.pull, bonus });
    if (this.pull + 1 >= this.pulls.length) {
      this.screen = SCREEN.CLEARED;
      return;
    }
    this.pull += 1;
    this.found = new Set();
    this.foundOrder = [];
    this.elapsed = 0;
    this.timeLeft = PULLS[this.pull].seconds + bonus;
    this.hintSpot = null;
    this.hintLeft = 0;
    this.say(`${PULLS[this.pull - 1].name} proves clean, ${bonus}s carried over. ${PULLS[this.pull].name}: ${PULLS[this.pull].slips} slips and less light.`);
  }

  endRun() {
    this.screen = SCREEN.OVER;
    this.totalTime = this.timeSpent + this.elapsed;
    this.events.push({ type: 'over' });
  }

  /** Spend a hint: a ring round one unfound slip for a while, never the mark itself. */
  useHint() {
    if (this.screen !== SCREEN.PLAY || this.paused || this.hints === 0) return false;
    const unfound = [];
    for (let i = 0; i < this.current.length; i += 1) if (!this.found.has(i)) unfound.push(i);
    if (unfound.length === 0) return false;
    this.hints -= 1;
    const pick = unfound[Math.floor(unfound.length / 2)];
    this.hintSpot = this.current[pick];
    this.hintLeft = 14;
    this.hintSpent = this.current[pick].story;
    this.timeLeft = Math.max(0, this.timeLeft - HINT_COST);
    this.events.push({ type: 'hint' });
    return true;
  }

  /** Advance the clock; `dt` is in seconds. Called by the loop and by the shot stager alike. */
  tick(dt) {
    if (this.paused || this.screen !== SCREEN.PLAY) return;
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.elapsed += dt;
    if (this.hintLeft > 0) this.hintLeft = Math.max(0, this.hintLeft - dt);
    if (this.missFlash > 0) this.missFlash = Math.max(0, this.missFlash - dt);
    if (this.timeLeft === 0) this.endRun();
  }

  restart() {
    this.pull = 0;
    this.found = new Set();
    this.foundOrder = [];
    this.hints = HINTS;
    this.timeLeft = PULLS[0].seconds;
    this.timeSpent = 0;
    this.totalTime = 0;
    this.elapsed = 0;
    this.misses = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.screen = SCREEN.PLAY;
    this.hintSpot = null;
    this.hintLeft = 0;
    this.lastMiss = null;
    this.missFlash = 0;
    this.say('A fresh proof: the same night, printed again.');
  }

  /** The verdict line the cleared frame prints. */
  verdict() {
    const grade = this.misses <= 3 ? 'A CLEAN PROOF' : this.misses <= 8 ? 'A FAIR PROOF' : 'A SCRAPPED PROOF';
    return `${grade}: ${this.totalSlips} slips in ${Math.round(this.totalTime)}s, ${this.misses} false marks, best streak ${this.bestStreak}`;
  }
}

export { Run };
export const ACCENT = PAL.amber;
