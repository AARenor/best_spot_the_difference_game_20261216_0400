// The three prints of one night at the harbour, and the words the frame uses for them.
// Each print names how many slips it hides and how long its share of the oil lasts.

// Three prints of one harbour dawn. Each bell gives a print a set of slips and a pail of oil.
export const PRINTS = [
  { name: 'FIRST BELL', slips: 5, seconds: 30, bell: 'Five slips between the two prints' },
  { name: 'SECOND BELL', slips: 6, seconds: 35, bell: 'Six slips, and the oil is lower' },
  { name: 'THIRD BELL', slips: 7, seconds: 40, bell: 'Seven slips, the last of the oil' },
];

export const KINDS = ['gone', 'moved', 'colour', 'size'];

export const KIND_WORD = { gone: 'GONE', moved: 'MOVED', colour: 'COLOUR', size: 'SIZE' };

// How many hints a night carries.
export const HINTS = 3;

// What a false mark costs, in seconds of oil.
export const MISS_COST = 5;

// Seconds of oil lost to a hint.
export const HINT_COST = 4;
