// Every word the frame prints, in one place: the fiction, the pulls, the names of the objects,
// the names of the eight kinds of change, the hints and the legend.
export const TITLE = 'THE SECOND PROOF';
export const SUBTITLE = 'Bakehouse on Quay Street, four in the morning. Two prints of the same table, ninety seconds apart.';

export const PULLS = [
  { numeral: 'I', name: 'THE FIRST PULL', hour: '04:00', slips: 8, seconds: 150 },
  { numeral: 'II', name: 'THE SECOND PULL', hour: '04:12', slips: 9, seconds: 138 },
  { numeral: 'III', name: 'THE THIRD PULL', hour: '04:26', slips: 10, seconds: 126 },
];

/**
 * The light of each pull, multiplied over the painted scene: the lamp's warmth at four, the oven
 * settling at twelve past, and the cold grey of a coming dawn at twenty-six past. The three
 * frames the screenshots take therefore read as three different hours, not three copies.
 */
export const PULL_LIGHT = [
  { top: '#ffd9a8', bottom: '#f0b070', alpha: 0.26, note: 'the lamp is the only light' },
  { top: '#f2dcc0', bottom: '#c8a888', alpha: 0.34, note: 'the fire has settled' },
  { top: '#c2d2ea', bottom: '#9aa8c0', alpha: 0.4, note: 'the window is going grey' },
];

export const KINDS = {
  gone: { label: 'GONE', tint: '#e0705a', line: 'a thing that is not in the second print' },
  extra: { label: 'ARRIVED', tint: '#8fbf5a', line: 'a thing the first print never held' },
  moved: { label: 'MOVED', tint: '#f2b53f', line: 'a thing that has shifted on the table' },
  recolour: { label: 'RECOLOURED', tint: '#c98bd4', line: 'a thing that has changed colour' },
  lit: { label: 'LIT', tint: '#ffd98a', line: 'a light that has gone up or down' },
  flipped: { label: 'TURNED OVER', tint: '#7fb6d9', line: 'a thing whose facing has been reversed' },
  turned: { label: 'ANGLED', tint: '#e0a06a', line: 'a thing left at another angle' },
  count: { label: 'RECOUNTED', tint: '#a9c47f', line: 'a number chalked up differently' },
};

/** The object names the proof book writes beside each find. */
export const NAMES = {
  window: 'the moon in the window',
  tally: 'the night count on the slate',
  oven: 'the oven fire',
  lamp: 'the hanging lamp',
  herbs: 'the bunch of thyme',
  'jar-a': 'the jar of apricot jam',
  'jar-b': 'the jar of honey',
  'jar-c': 'the jar of caraway seed',
  scale: 'the balance scale',
  jug: 'the milk jug',
  bowl: 'the proving bowl',
  starter: 'the starter jar',
  plates: 'the stack of plates',
  tin: 'the tin of cinnamon',
  scoop: 'the flour scoop',
  peel: 'the bread peel',
  loaf: 'the round loaf',
  basket: 'the basket of baguettes',
  pin: 'the rolling pin',
  roll: 'the little proved roll',
  cloth: 'the folded cloth',
  cat: 'the tabby on the table',
  mouse: 'a mouse on the table',
  spoon: 'the wooden spoon',
  knife: 'the bread knife',
  crock: 'the salt crock',
  spill: 'the spill of flour',
};

export const HINTS = 3;
export const HINT_SECONDS = 14;
export const MISS_SECONDS = 6;

export const LEGEND = [
  ['CLICK', 'mark a difference'],
  ['H', 'spend a hint'],
  ['ARROWS+SPACE', 'mark by keyboard'],
  ['TAB', 'switch print'],
  ['P', 'pause'],
  ['M', 'sound'],
  ['R', 'pull again'],
];
