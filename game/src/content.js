// Content: the three plates of the casebook and the slips on each.
//
// A slip is one thing the later print does differently. `key` names the painter
// branch in scene.js that draws it, `name` is what the casebook writes in plain
// English when it is marked, `kind` is the sort of change, and x/y/r say where
// on the 572x510 scene a click counts. Plate I carries seven slips, plates II
// and III eight each: twenty-three changes over eleven kinds, each one thing
// that could really have moved in the three minutes between two exposures.

export const SLIP_TOTAL = 23;

export const PLATES = [
  {
    numeral: 'I',
    palette: 'dusk',
    exposure: 'DUSK',
    stamp: '19:42',
    note: 'The harbour at dusk, the lamps just lit.',
    slips: [
      { key: 'sailFurl', name: 'Sloop furled her sail', kind: 'a shape cut', x: 150, y: 240, r: 42 },
      { key: 'windowDark', name: 'Warehouse window went dark', kind: 'a window dark', x: 40, y: 122, r: 24 },
      { key: 'rowboatGone', name: 'Rowboat slipped her mooring', kind: 'a thing gone', x: 328, y: 308, r: 32 },
      { key: 'priceChalk', name: 'Fish stall price re-chalked', kind: 'a price rewritten', x: 199, y: 484, r: 32 },
      { key: 'lampOut', name: 'Quay lamp went out', kind: 'a lamp out', x: 552, y: 320, r: 26 },
      { key: 'buoyColour', name: 'Channel buoy changed colour', kind: 'a colour swapped', x: 250, y: 320, r: 26 },
      { key: 'fishShort', name: 'One fish short on the slab', kind: 'a count short', x: 120, y: 422, r: 28 },
    ],
  },
  {
    numeral: 'II',
    palette: 'blueHour',
    exposure: 'BLUE HOUR',
    stamp: '20:17',
    note: 'Blue hour: the sky still holds some colour.',
    slips: [
      { key: 'clockTurned', name: 'Clock hand turned a minute on', kind: 'a thing turned', x: 275, y: 104, r: 26 },
      { key: 'smokeGone', name: 'Chimney stopped smoking', kind: 'a haze gone', x: 48, y: 26, r: 30 },
      { key: 'haloGone', name: 'Moon halo gone', kind: 'a haze gone', x: 470, y: 62, r: 38 },
      { key: 'catMoved', name: 'Cat left the barrel', kind: 'a thing gone', x: 500, y: 386, r: 30 },
      { key: 'potShort', name: 'One lobster pot short', kind: 'a count short', x: 38, y: 480, r: 40 },
      { key: 'houseWindowDark', name: 'House window went dark', kind: 'a window dark', x: 161, y: 130, r: 24 },
      { key: 'gullGone', name: 'Gull flew off the quay edge', kind: 'a thing gone', x: 350, y: 330, r: 30 },
      { key: 'netFloat', name: 'A net float changed colour', kind: 'a colour swapped', x: 100, y: 440, r: 24 },
    ],
  },
  {
    numeral: 'III',
    palette: 'lastLight',
    exposure: 'LAST LIGHT',
    stamp: '20:49',
    note: 'Last light: one copper band left on the water.',
    slips: [
      { key: 'beamGone', name: 'Lighthouse beam out', kind: 'a lamp out', x: 455, y: 79, r: 32 },
      { key: 'towerLampOut', name: 'Clock tower lamp out', kind: 'a lamp out', x: 275, y: 136, r: 22 },
      { key: 'netCut', name: 'Net cut short at the stall', kind: 'a shape cut', x: 132, y: 420, r: 26 },
      { key: 'awningStripe', name: 'Awning stripe recoloured', kind: 'a colour swapped', x: 95, y: 375, r: 30 },
      { key: 'crateAdded', name: 'Crate added at the corner', kind: 'a thing added', x: 420, y: 424, r: 34 },
      { key: 'flagTurned', name: 'Pennant turned in the wind', kind: 'a thing turned', x: 236, y: 368, r: 26 },
      { key: 'buoyAdded', name: 'Extra buoy in the channel', kind: 'a thing added', x: 452, y: 302, r: 26 },
      { key: 'mastLight', name: 'Masthead lamp lit on the sloop', kind: 'a lamp lit', x: 138, y: 246, r: 26 },
    ],
  },
];

export const TOTAL_SLIPS = PLATES.reduce((sum, plate) => sum + plate.slips.length, 0);

/** Every slip of a plate as a set of painter keys: what print B carries. */
export function changesOf(plate) {
  return new Set(plate.slips.map((slip) => slip.key));
}
