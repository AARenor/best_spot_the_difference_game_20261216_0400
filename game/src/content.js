export const TITLE = 'THE SECOND PROOF';
export const SUBTITLE = 'Bakehouse on Quay Street, four in the morning. Two prints of the same table, ninety seconds apart.';
export const PULLS = [
  { numeral: 'I', name: 'THE FIRST PULL', hour: '04:00', slips: 8, seconds: 150 },
  { numeral: 'II', name: 'THE SECOND PULL', hour: '04:12', slips: 9, seconds: 138 },
  { numeral: 'III', name: 'THE THIRD PULL', hour: '04:26', slips: 10, seconds: 126 },
];
export const PULL_LIGHT = [
  { top: '#ffd9a8', bottom: '#f0b070', alpha: 0.26 },
  { top: '#f2dcc0', bottom: '#c8a888', alpha: 0.34 },
  { top: '#c2d2ea', bottom: '#9aa8c0', alpha: 0.4 },
];
export const KINDS = {
  gone: { label: 'GONE', tint: '#e0705a' }, extra: { label: 'ARRIVED', tint: '#8fbf5a' },
  moved: { label: 'MOVED', tint: '#f2b53f' }, recolour: { label: 'RECOLOURED', tint: '#c98bd4' },
  lit: { label: 'LIT', tint: '#ffd98a' }, flipped: { label: 'TURNED OVER', tint: '#7fb6d9' },
  turned: { label: 'ANGLED', tint: '#e0a06a' }, count: { label: 'RECOUNTED', tint: '#a9c47f' },
};
export const NAMES = {
  window: 'the moon in the window', tally: 'the night count on the slate', oven: 'the oven fire',
  lamp: 'the hanging lamp', herbs: 'the bunch of thyme', 'jar-a': 'the jar of apricot jam',
  'jar-b': 'the jar of honey', 'jar-c': 'the jar of caraway seed', scale: 'the balance scale',
  jug: 'the milk jug', bowl: 'the proving bowl', starter: 'the starter jar', plates: 'the stack of plates',
  tin: 'the tin of cinnamon', scoop: 'the flour scoop', peel: 'the bread peel', loaf: 'the round loaf',
  basket: 'the basket of baguettes', pin: 'the rolling pin', roll: 'the little proved roll',
  cloth: 'the folded cloth', cat: 'the tabby on the table', mouse: 'a mouse on the table',
  spoon: 'the wooden spoon', knife: 'the bread knife', crock: 'the salt crock', spill: 'the spill of flour',
};
export const HINTS = 3;
export const LEGEND = [
  ['CLICK', 'mark a difference'], ['H', 'spend a hint'], ['ARROWS + SPACE', 'mark by keyboard'],
  ['TAB', 'switch print'], ['P', 'pause'], ['M', 'sound'], ['R', 'pull again']];
