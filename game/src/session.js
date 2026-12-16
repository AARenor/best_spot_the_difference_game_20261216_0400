import { paintBakehouse } from './scene.js';
import { PULLS, PULL_LIGHT, HINTS } from './content.js';
import { buildPull, kindsLeft, kindsTotal } from './puzzle.js';

export const SCREEN = { PLAY: 'play', OVER: 'over', CLEARED: 'cleared' };

export class Run {
  constructor(seed) {
    this.seed = seed;
    this.pulls = PULLS.map((_, i) => buildPull(i, seed));
    this.totalSlips = this.pulls.reduce((n, p) => n + p.length, 0);
    this.muted = false;
    this.message = '';
    this.restart();
  }
  restart() {
    this.pull = 0;
    this.found = new Set();
    this.foundOrder = [];
    this.hints = HINTS;
    this.timeLeft = PULLS[0].seconds;
    this.focus = 1;
    this.paused = false;
    this.message = `${PULLS[0].hour}. The first print is on the table.`;
    this.screen = SCREEN.PLAY;
    this.hintLeft = this.hintSpent = this.missFlash = 0;
    this.hintSpot = this.lastMiss = this.lastStory = null;
    this.elapsed = this.timeSpent = this.totalTime = this.marked = this.misses = this.streak = this.bestStreak = 0;
  }
  get current() { return this.pulls[this.pull]; }
  remaining() { return this.current.filter((_, i) => !this.found.has(i)); }
  kindsLeftNow() { return kindsLeft(this.current, this.found); }
  kindsTotalNow() { return kindsTotal(this.current); }
  paintPanel(ctx, side) {
    const deltas = {};
    for (const s of this.current) deltas[s.id] = s.kind;
    paintBakehouse(ctx, deltas, side === 2, PULL_LIGHT[this.pull]);
  }
  markAt(ax, ay) {
    if (this.paused || this.screen !== SCREEN.PLAY) return 'again';
    let best = -1, bestD = Infinity;
    this.current.forEach((s, i) => {
      const [x, y, w, h] = s.rect;
      const pad = Math.max(16, Math.min(34, 900 / Math.max(1, Math.min(w, h))));
      if (ax < x - pad || ax > x + w + pad || ay < y - pad || ay > y + h + pad) return;
      const d = (ax - x - w / 2) ** 2 + (ay - y - h / 2) ** 2;
      if (d < bestD) { bestD = d; best = i; }
    });
    if (best < 0) { this.penalise(ax, ay); return 'miss'; }
    if (this.found.has(best)) return 'again';
    this.claim(best);
    return 'found';
  }
  claim(index) {
    const slip = this.current[index];
    if (this.screen !== SCREEN.PLAY || !slip || this.found.has(index)) return false;
    this.found.add(index); this.foundOrder.push(index); this.marked++;
    if (++this.streak > this.bestStreak) this.bestStreak = this.streak;
    this.message = this.lastStory = slip.story;
    if (index === this.hintSpot) { this.hintSpot = null; this.hintLeft = 0; }
    if (this.remaining().length === 0) this.clearPull();
    return true;
  }
  penalise(ax, ay) {
    if (this.screen !== SCREEN.PLAY) return;
    this.misses++; this.streak = 0;
    this.lastMiss = { ax, ay }; this.missFlash = 0.9;
    this.timeLeft -= 6;
    this.message = 'Nothing changed there. Six seconds gone.';
    if (this.timeLeft <= 0) this.outOfLight();
  }
  outOfLight() {
    this.timeLeft = 0;
    this.screen = SCREEN.OVER;
    this.paused = false;
    this.hintSpot = null; this.hintLeft = 0;
    this.message = 'The dawn reached the window. Out of light.';
  }
  clearPull() {
    const carry = Math.max(0, Math.floor(this.timeLeft / 3));
    if (this.pull >= this.pulls.length - 1) {
      this.screen = SCREEN.CLEARED;
      this.hintSpot = null; this.hintLeft = 0;
      this.message = 'All three pulls proved. The night is accounted for.';
      return;
    }
    this.pull++;
    this.found = new Set(); this.foundOrder = [];
    this.timeLeft = PULLS[this.pull].seconds + carry;
    this.elapsed = this.timeSpent = 0;
    this.hintSpot = this.lastMiss = null;
    this.hintLeft = this.missFlash = 0;
    this.focus = 1;
    this.message = `${PULLS[this.pull].hour}. ${PULLS[this.pull].name}: ${PULLS[this.pull].slips} slips to prove.`;
  }
  useHint() {
    if (this.screen !== SCREEN.PLAY || this.paused || this.hints <= 0) return false;
    const spot = this.current.findIndex((_, i) => !this.found.has(i));
    if (spot < 0) return false;
    this.hints--; this.hintSpent++;
    this.hintSpot = spot; this.hintLeft = 14; this.timeLeft -= 4;
    this.message = `A hint rings: ${this.current[spot].story}.`;
    if (this.timeLeft <= 0) this.outOfLight();
    return true;
  }
  tick(dt) {
    if (this.paused || this.screen !== SCREEN.PLAY) return;
    const d = Math.max(0, dt) / 1000;
    this.timeLeft -= d; this.elapsed += d; this.timeSpent += d; this.totalTime += d;
    this.hintLeft = Math.max(0, this.hintLeft - d);
    if (this.hintLeft <= 0) this.hintSpot = null;
    this.missFlash = Math.max(0, this.missFlash - d);
    if (this.timeLeft <= 0) this.outOfLight();
  }
  verdict() {
    const t = Math.max(0, Math.round(this.totalTime));
    const claims = Math.min(this.totalSlips, this.marked);
    const grade = this.misses <= 2 ? 'A CLEAN PROOF' : this.misses <= 6 ? 'A GOOD PROOF' : this.misses <= 11 ? 'A ROUGH PROOF' : 'A MUDDLED PROOF';
    return `${grade}: ${claims} slips in ${t}s, ${this.misses} false marks, best streak ${this.bestStreak}`;
  }
}

export function createRun(seed) {
  return new Run(seed);
}
