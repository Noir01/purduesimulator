// Cary Quadrangle (South, East, West, Northeast, Northwest): Tudor Gothic red brick with limestone trim under steep
// tile gable roofs. Cary South is a U around Spitzer Court, open to the south, with a six-storey gate tower between
// octagonal turrets at the head of the court.
const TILE = 0x7a4a3c, WALL = 0xa2543c, DARK = 0x1f2a33, POT = 0xc56a3c;
export default {
  match: 'Cary Quadrangle',
  style: { wall: WALL, roof: TILE, h: 14, floors: 4, fh: 3.1, base: 1.1, top: 0.5, bay: 3.2 },
  build({ at, put, box, prism, tris, THREE, LIME, GLASS, STEP }) {
    const H = 14, mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    // gable roof over the quad a, b (one end) to c, d (other end), ridge between the end midpoints; g0 / g1 close an end in brick
    const gable = (a, b, c, d, g0, g1, rise = 6) => {
      const m = mid(a, b), n = mid(d, c), P = ([x, z], y = H) => [x, y, z], M = P(m, H + rise), N = P(n, H + rise);
      tris(TILE, [P(a), P(d), N, P(a), N, M, P(b), P(c), N, P(b), N, M]);
      const ends = []; if (g0) ends.push(P(a), P(b), M); if (g1) ends.push(P(d), P(c), N);
      if (ends.length) tris(WALL, ends);
    };
    const chimney = (x, z) => {
      const o = at(x, z, 0, 1);
      box(o, WALL, 1.8, 9.5, 1.3, 0, H, 0); box(o, LIME, 2.1, 0.4, 1.6, 0, H + 9.5, 0);
      for (const dx of [-0.55, 0, 0.55]) put(new THREE.CylinderGeometry(0.2, 0.24, 0.9, 8), POT, o, dx, H + 10.35, 0);
    };
    // Cary South: north bar, the two wings beside the court, the two outer arms
    gable([-373.8, -535.7], [-373.4, -522.1], [-286.2, -520.3], [-285.9, -533.6], true, true);
    gable([-373.9, -492.6], [-360.1, -492.3], [-360.4, -528.5], [-373.6, -528.5], true, false);
    gable([-301.8, -490.8], [-287.3, -490.6], [-286.6, -527], [-300.8, -527], true, false);
    gable([-412, -507.4], [-412, -494.3], [-367, -493.4], [-367, -506.4], true, false);
    gable([-249.5, -503], [-249.6, -490.1], [-294.5, -491], [-294.5, -504], true, false);
    // the four ranges around the north court
    gable([-253, -604.6], [-239.8, -604.6], [-239.7, -522.8], [-253, -522.8], true, true);
    gable([-422.1, -609.5], [-408.6, -609.5], [-408.4, -525.8], [-422, -525.8], true, true);
    gable([-262.5, -606.7], [-262.9, -593.5], [-325.9, -595.1], [-325.6, -608.3], true, true);
    gable([-335.4, -608.8], [-335.7, -595.3], [-400.8, -596.8], [-400.5, -610.3], true, true);
    for (const [x, z] of [[-367, -494.5], [-294.5, -492.7], [-410.5, -500.8], [-251, -496.5], [-246.4, -600], [-415.3, -605]]) chimney(x, z);

    // gate tower at the head of Spitzer Court, facing south
    const o = at(-330, -521, 0, 1), oct = (r, h) => new THREE.CylinderGeometry(r, r, h, 8).rotateY(Math.PI / 8);
    box(o, WALL, 13, 24, 16.4, 0, 0, -6.6);
    box(o, LIME, 13.2, 0.5, 16.6, 0, 22.2, -6.6);
    for (const [z, s] of [[1.2, 1], [-14.4, -1]]) for (const x of [-4.9, 4.9]) {
      put(oct(2, 27), WALL, o, x, 13.5, z);
      for (const y of [4.3, 22.2, 26.6]) put(oct(2.12, 0.5), LIME, o, x, y + 0.25, z);
      for (let i = 0; i < 6; i++) box(o, i ? DARK : LIME, i ? 1.1 : 1.5, i ? 1.7 : 4.3, 0.2, x, i ? 2.1 + i * 3.4 : 0, z + 1.86 * s);
    }
    // stepped limestone parapet with the crest, oriel over a Tudor-arched window
    box(o, LIME, 5.8, 1.6, 0.6, 0, 24, 1.3); box(o, LIME, 2.8, 1.2, 0.6, 0, 25.6, 1.3);
    box(o, LIME, 1.4, 1.4, 0.2, 0, 19.6, 1.65);
    box(o, LIME, 4.6, 8, 1.5, 0, 8.6, 2.2);
    prism(o, LIME, [[-2.3, 0], [2.3, 0], [1, -1.3], [-1, -1.3]], 1.5, 0, 8.6, 1.45);
    for (const y of [9.6, 12.4, 15.2]) box(o, GLASS, 4, 1.6, 0.2, 0, y, 2.9);
    box(o, LIME, 5.8, 6.6, 0.5, 0, 0, 1.7);
    prism(o, GLASS, [[-1.7, 0], [1.7, 0], [1.7, 2.6], [0, 4.2], [-1.7, 2.6]], 0.2, 0, 1.7, 1.85);
    // north face of the tower: plain window stack over a doorway
    for (let i = 0; i < 6; i++) box(o, i ? DARK : LIME, i ? 2.6 : 4.4, i ? 1.7 : 4.3, 0.2, 0, i ? 2.1 + i * 3.4 : 0, -14.85);
    prism(o, DARK, [[-1.3, 0], [1.3, 0], [1.3, 2.3], [0, 3.3], [-1.3, 2.3]], 0.2, 0, 0, -15.15);
    // four-storey battlemented blocks either side, each with an arched doorway
    for (const s of [-1, 1]) {
      const x = s * 10.2;
      box(o, WALL, 7.6, 16, 2.6, x, 0, 0.1); box(o, LIME, 7.8, 4.6, 2.8, x, 0, 0.1);
      box(o, LIME, 7.8, 0.4, 2.8, x, 14.6, 0.1);
      for (const dx of [-3.1, -1.05, 1.05, 3.1]) box(o, LIME, 1.3, 0.8, 0.5, x + dx, 16, 1.25);
      prism(o, DARK, [[-1.3, 0], [1.3, 0], [1.3, 2.3], [0, 3.3], [-1.3, 2.3]], 0.2, x, 1.2, 1.45);
      for (const y of [5.7, 8.8, 11.9]) { box(o, LIME, 3.4, 2.3, 0.2, x, y - 0.3, 1.35); box(o, DARK, 2.6, 1.7, 0.2, x, y, 1.45); }
    }
    // terrace and steps down into the court
    box(o, STEP, 31, 1.2, 5, 0, 0, 3.9); box(o, LIME, 15, 0.9, 0.4, 0, 1.2, 6.2);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) box(o, STEP, 6, 0.9 - i * 0.3, 0.8, s * 10.2, 0, 6.8 + i * 0.8);
  },
};
