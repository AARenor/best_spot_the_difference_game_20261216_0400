// content.js — the words of the night: the slips that can happen, and the three watches.
//
// A slip is one thing the headland truly does in the forty minutes between the two looks, so
// every difference has a reason a keeper could write down. The slips come in three bands, from
// the shouts of the first watch to the quiet ones of the last, and each band holds six so the
// watch that deals them never has to use the same object twice. Each slip's change is sized to
// leave a mark a player can find at a glance: nothing here is a one-pixel tell.

export const KINDS = [
  { key: 'gone', word: 'GONE' },
  { key: 'added', word: 'ARRIVED' },
  { key: 'moved', word: 'MOVED' },
  { key: 'tinted', word: 'REPAINTED' },
  { key: 'sized', word: 'RESIZED' },
];

/** The night's scale, printed on the header line. */
export const NIGHT = { slips: 15, watches: 3, kinds: 5 };

export const WATCHES = [
  { roman: 'I', slips: 4, seconds: 38, hour: '11:40' },
  { roman: 'II', slips: 5, seconds: 34, hour: '12:00' },
  { roman: 'III', slips: 6, seconds: 30, hour: '12:20' },
];

/** The most oil a watch can carry in from the one before it, in seconds. */
export const CARRY = 8;

/**
 * Every slip, by band. `prop` names an object the scene painter knows how to draw, `kind` says
 * what happens to it, and `story` is the line the watch log writes when it is proved.
 */
export const SLIPS = [
  { id: 'a1', band: 0, prop: 'boat', kind: 'added', story: 'a boat came in from the west' },
  { id: 'a2', band: 0, prop: 'gullPerch', kind: 'gone', story: 'the gull left the fence' },
  { id: 'a3', band: 0, prop: 'buoy', kind: 'moved', dx: 22, dy: 6, story: 'the buoy drifted east' },
  { id: 'a4', band: 0, prop: 'crate', kind: 'gone', story: 'the crate went back to the store' },
  { id: 'a5', band: 0, prop: 'rocks', kind: 'sized', scale: 0.66, story: 'the tide took the top off the rocks' },
  { id: 'a6', band: 0, prop: 'flowers', kind: 'sized', scale: 1.34, story: 'the flowers opened in the warmth' },

  { id: 'b1', band: 1, prop: 'moon', kind: 'moved', dx: -20, dy: 11, story: 'the moon slid down towards the sea' },
  { id: 'b2', band: 1, prop: 'towerBand', kind: 'tinted', story: 'the tower band was repainted' },
  { id: 'b3', band: 1, prop: 'fencePost', kind: 'gone', story: 'a fence post came out' },
  { id: 'b4', band: 1, prop: 'gullFly', kind: 'moved', dx: 36, dy: -20, story: 'the gull crossed the sky' },
  { id: 'b5', band: 1, prop: 'window', kind: 'tinted', story: 'the keeper turned the lamp low' },
  { id: 'b6', band: 1, prop: 'smoke', kind: 'gone', story: 'the chimney smoke cleared' },

  { id: 'c1', band: 2, prop: 'moon', kind: 'sized', scale: 1.24, story: 'the moon swelled as it set' },
  { id: 'c2', band: 2, prop: 'crate', kind: 'moved', dx: -30, dy: 6, story: 'the crate was dragged to the door' },
  { id: 'c3', band: 2, prop: 'pots', kind: 'tinted', story: 'the pots were dipped in a new colour' },
  { id: 'c4', band: 2, prop: 'cloud', kind: 'moved', dx: 34, dy: 9, story: 'the cloud drifted north' },
  { id: 'c5', band: 2, prop: 'bench', kind: 'moved', dx: -24, dy: 8, story: 'the bench was dragged along the cliff' },
  { id: 'c6', band: 2, prop: 'lamp', kind: 'tinted', story: 'the lamp burned a colder light' },
];

/** The one line the game shows when a look opens with nothing proved yet. */
export const PROMPT = 'click a change in either look';

/** Words for the footer legend, left to right: the key, then what it does. */
export const KEYS = [
  ['CLICK', 'prove a change'],
  ['H', 'hint (3 a night)'],
  ['G', 'lens'],
  ['R', 'restart the night'],
  ['M', 'sound'],
];
