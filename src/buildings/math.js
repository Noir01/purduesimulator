// Mathematical Sciences Building: ten-storey red-brick slab raised on concrete piers above a low limestone podium;
// the long east and west faces carry four pairs of full-height window strips split by limestone fins.
const W = -156.7, E = -130.6, N = 100.5, S = 141.4, GAPS = [112.1, 118.1, 124.1, 130.2];
const POD = 5.2, SILL = 6.6, EAVE = 33.4, TOP = 36.3, WALL = 0x8f4f3b, DARK = 0x262b30;

export default {
  match: 'Mathematical Sciences',
  // the OSM footprint (podium, plaza wings and tower in one outline) becomes the low podium; the tower is built below
  style: { wall: 0xcfc8b6, trim: 0xd9cfb8, roof: 0xa9a59b, h: POD, floors: 1, win: 0, bay: 5.2, base: 0.5, top: 0.7 },
  build({ at, box, poly, LIME, GLASS }) {
    // tower outline with a shallow notch at every window pair
    const west = [], east = [];
    for (const z of GAPS) {
      west.push([W, z - 1.3], [W + 0.9, z - 1.3], [W + 0.9, z + 1.3], [W, z + 1.3]);
      east.unshift([E, z + 1.3], [E - 0.9, z + 1.3], [E - 0.9, z - 1.3], [E, z - 1.3]);
    }
    poly(LIME, [[W - 0.3, N - 0.3], [W - 0.3, S + 0.3], [E + 0.3, S + 0.3], [E + 0.3, N - 0.3]], POD, SILL - POD);
    poly(WALL, [[W, N], ...west, [W, S], [E, S], ...east, [E, N]], SILL, EAVE - SILL);
    poly(LIME, [[W - 0.25, N - 0.25], [W - 0.25, S + 0.25], [E + 0.25, S + 0.25], [E + 0.25, N - 0.25]], EAVE, TOP - EAVE);
    poly(WALL, [[W + 5, N + 8], [W + 5, S - 8], [E - 5, S - 8], [E - 5, N + 8]], TOP, 2.8); // mechanical penthouse

    for (const [x, out] of [[E, 1], [W, -1]]) {
      const o = at(x, (N + S) / 2, out, 0), dz = z => (z - (N + S) / 2) * -out; // local x along the face
      for (const z of GAPS) {
        box(o, GLASS, 2.5, EAVE - SILL, 0.2, dz(z), SILL, -0.75);
        box(o, LIME, 0.4, EAVE - SILL, 0.9, dz(z), SILL, -0.45);
      }
      // punched windows in the plain brick at both ends
      for (const z of [N + 2.6, S - 2.6]) for (let f = 0; f < 8; f++) box(o, GLASS, 1.1, 1.7, 0.2, dz(z), SILL + 2.2 + f * 3.05, 0);
      // open ground level: shadowed recess behind square piers
      box(o, DARK, 29, POD - 1.2, 0.3, dz(121), 0.2, 0);
      for (const z of [107, 114, 121, 128, 135]) box(o, LIME, 1.3, POD, 1.3, dz(z), 0, 0.3);
    }
    // short north and south faces: one window strip each
    box(at((W + E) / 2, N, 0, -1), GLASS, 1.2, EAVE - SILL, 0.2, 0, SILL, 0);
    box(at((W + E) / 2, S, 0, 1), GLASS, 1.2, EAVE - SILL, 0.2, 0, SILL, 0);
  },
};
