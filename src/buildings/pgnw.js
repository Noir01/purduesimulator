import { RED } from '../palette.js';

// Northwestern Avenue Parking Garage: five-level precast concrete decks (solid spandrels, dark open strips, concrete
// piers), with a tall concrete-and-glass elevator/stair tower in the notch where the angled Northwestern Avenue wing
// meets the main block, a second stair tower and the vehicle entrance on the west face.
const H = 15.2, F = 3.04, CONC = 0xbdb5a6, PIER = 0xcbc4b6, DARK = 0x23272b, FRAME = 0x3a4046;
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

export default {
  match: 'Northwestern Parking',
  style: { wall: CONC, trim: PIER, roof: 0x8d8c88, h: H, floors: 5, fh: F, win: 2, bay: 8.6, pil: 1, base: 0.9, top: 1.1 },
  build({ at, cyl, poly, GLASS }) {
    // main tower: concrete elevator shaft with a glazed strip, cap, and a lower glazed stair beside it
    poly(CONC, rect(198, -260.3, 203.4, -255), 0, 23.4);
    poly(PIER, rect(197.7, -260.3, 203.7, -254.7), 23.4, 0.9);
    poly(CONC, rect(199.2, -259, 202.2, -256.3), 24.3, 0.7);
    poly(GLASS, rect(198.9, -255.1, 202.5, -254.8), 0.4, 20.6);
    poly(GLASS, rect(203.4, -260.3, 208.9, -255.4), 0, 19.6);
    for (let f = 1; f <= 6; f++) poly(FRAME, rect(203.4, -260.3, 209, -255.25), f * F - 0.15, 0.3);
    poly(FRAME, rect(205.95, -255.4, 206.2, -255.2), 0, 19.6);
    poly(PIER, rect(203.2, -260.3, 209, -255.1), 19.6, 0.6);
    // second stair tower against the west face
    poly(CONC, rect(204.8, -250.6, 209.1, -246), 0, 16.8);
    poly(GLASS, rect(204.55, -249.9, 204.85, -246.7), 0.4, 15.6);
    poly(PIER, rect(204.5, -250.9, 209.1, -245.7), 16.8, 0.5);
    // brick ground floor on the notch wall beside the tower
    poly(RED, rect(187.6, -260.25, 198, -259.8), 0, 3.3);
    // vehicle entrance on the west face: dark opening, sign band, flanking piers
    poly(DARK, rect(208.7, -243.5, 209.1, -234.5), 0, 2.7);
    poly(0x2f3d55, rect(208.55, -242.5, 209.1, -235.5), 2.7, 0.7);
    for (const z of [-244, -234]) poly(PIER, rect(208.4, z - 0.5, 209.1, z + 0.5), 0, H + 0.4);
    // stair tower at the north-east corner (footprint bump)
    poly(CONC, rect(295.2, -296.9, 299.8, -288.8), 0, 18.2);
    poly(GLASS, rect(299.75, -295.4, 300.05, -290.3), 0.4, 16.6);
    poly(PIER, rect(294.9, -297.2, 300.1, -288.5), 18.2, 0.5);
    // roof-deck light poles
    for (const x of [231, 253, 275]) for (const z of [-277, -241]) {
      const o = at(x, z, 0, 1);
      cyl(o, FRAME, 0.14, 7, 0, H, 0);
      poly(FRAME, rect(x - 1.3, z - 0.25, x + 1.3, z + 0.25), H + 7, 0.2);
    }
  },
};
