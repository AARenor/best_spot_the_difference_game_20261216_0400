// content.js — the three plates and the twenty-three slips.
//
// A slip is one thing the later print does differently: `key` names the painter
// branch in scene.js that draws it, `name` is what the casebook writes in plain
// English, `kind` is the sort of change, and x/y/r say where on the 572x510
// scene a click counts. Plate I carries seven slips, plates II and III eight
// each, twenty-three named changes over twelve kinds.

export const SLIP_TOTAL = 23;

export const PLATES = [
  {
    numeral: 'I',
    palette: 'dusk',
    exposure: 'DUSK',
    stamp: '19:42',
    note: 'The harbour at dusk, the lamps just lit.',
    slips: [
      { key: 'sailMoved', name: 'Sloop drifted off her mooring', kind: 'a thing moved', x: 138, y: 310, r: 40 },
      { key: 'windowDark', name: 'Warehouse window went dark', kind: 'a window dark', x: 68, y: 212, r: 26 },
      { key: 'rowboatGone', name: 'Rowboat slipped away', kind: 'a thing gone', x: 356, y: 344, r: 34 },
      { key: 'stallPrice', name: 'Fish stall price re-chalked', kind: 'a price rewritten', x: 197, y: 463, r: 30 },
      { key: 'lampOut', name: 'Quay lamp went out', kind: 'a lamp out', x: 306, y: 300, r: 28 },
      { key: 'buoyColour', name: 'Right buoy changed colour', kind: 'a colour swapped', x: 430, y: 312, r: 26 },
      { key: 'fishShort', name: 'One fish short on the slab', kind: 'a count short', x: 152, y: 422, r: 30 },
    ],
  },
  {
    numeral: 'II',
    palette: 'blueHour',
    exposure: 'BLUE HOUR',
    stamp: '20:17',
    note: 'Blue hour: the sky still holds some colour.',
    slips: [
      { key: 'clockTurned', name: 'Clock hand turned', kind: 'a thing turned', x: 241, y: 196, r: 24 },
      { key: 'smokeGone', name: 'Chimney stopped smoking', kind: 'a haze gone', x: 126, y: 106, r: 34 },
      { key: 'haloGone', name: 'Moon halo gone', kind: 'a haze gone', x: 462, y: 62, r: 34 },
      { key: 'catMoved', name: 'Cat left the barrel for the crates', kind: 'a thing moved', x: 455, y: 447, r: 48 },
      { key: 'potShort', name: 'One lobster pot short', kind: 'a count short', x: 352, y: 446, r: 30 },
      { key: 'houseWindowDark', name: 'House window went dark', kind: 'a window dark', x: 173, y: 231, r: 25 },
      { key: 'chalkPrice', name: 'Herring board repriced', kind: 'a price rewritten', x: 278, y: 473, r: 30 },
      { key: 'gullGone', name: 'Gull flew off the bollard', kind: 'a thing gone', x: 557, y: 340, r: 28 },
    ],
  },
  {
    numeral: 'III',
    palette: 'lastLight',
    exposure: 'LAST LIGHT',
    stamp: '20:49',
    note: 'Last light: one copper band left on the water.',
    slips: [
      { key: 'beamGone', name: 'Lighthouse beam out', kind: 'a lamp out', x: 436, y: 152, r: 36 },
      { key: 'towerLampOut', name: 'Clock tower lamp out', kind: 'a lamp out', x: 241, y: 224, r: 24 },
      { key: 'netCut', name: 'Float net cut short', kind: 'a shape cut', x: 222, y: 410, r: 24 },
      { key: 'awningStripe', name: 'Awning stripe recoloured', kind: 'a colour swapped', x: 126, y: 370, r: 30 },
      { key: 'crateAdded', name: 'Crate added at the corner', kind: 'a thing added', x: 529, y: 478, r: 30 },
      { key: 'flagTurned', name: 'Pennant turned in the wind', kind: 'a thing turned', x: 188, y: 172, r: 24 },
      { key: 'catGone', name: 'Cat left the barrel', kind: 'a thing gone', x: 418, y: 428, r: 30 },
      { key: 'buoyAdded', name: 'Extra buoy in the channel', kind: 'a thing added', x: 278, y: 303, r: 24 },
    ],
  },
];

export function plateSlipCount(i) {
  return PLATES[i].slips.length;
}

export function findSlip(plateIndex, x, y) {
  const slips = PLATES[plateIndex].slips;
  for (let i = 0; i < slips.length; i += 1) {
    const s = slips[i];
    if (Math.hypot(x - s.x, y - s.y) <= s.r) return i;
  }
  return -1;
}
