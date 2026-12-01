// Dudley Hall and Lambertus Hall (one OSM outline): the south front on Third Street is a saw-tooth glass curtain wall
// behind terracotta sun-shade louvres, split by full-height zinc fins; a zinc-clad box cantilevers over the glazed
// west entrance; the north wing (Lambertus) is plain red brick with tall window strips.
const FINS = [196.4, 203.3, 210.2, 217.15, 224.15, 231.15, 238.1, 245, 251.95, 258.8, 265.8, 275.6];
const ZINC = 0xb4b9bd, TERRA = 0xa9553c, DARK = 0x1d2126, SMOKE = 0x3d4850, H = 20;

export default {
  match: 'Dudley Hall',
  style: { wall: 0x93483a, trim: 0x3a3d41, roof: 0x8b8d8c, h: H, floors: 5, fh: 4, win: 1, bay: 3.6, base: 0, top: 0.5 },
  build({ at, box, poly, GLASS }) {
    // saw-tooth line of the south front, `d` metres outside the footprint wall (west to east)
    const saw = d => {
      const p = [[189.3, 27.6 + d], [FINS[0] - 0.6, 28.7 + d]];
      for (let i = 0; i + 1 < FINS.length; i++) p.push([FINS[i] + 0.6, 27.1 + d], [FINS[i + 1] - 0.6, 28.6 + d]);
      return p;
    };
    poly(SMOKE, [[189.3, 23], ...saw(0.25), [276.2, 23]], 0, H + 0.2);
    const band = [...saw(0.75), ...saw(0.35).reverse()];
    for (let y = 4.6; y < H; y += 0.75) poly(TERRA, band, y, 0.16);
    for (const x of FINS) poly(ZINC, [[x - 0.65, 26.4], [x + 0.65, 26.4], [x + 0.65, 30.1], [x - 0.65, 30.1]], 0, H + 1.2);

    // west end: glazed ground floor and entrance under the cantilevered zinc box
    poly(GLASS, [[187.1, 2.8], [191, 2.8], [191, 21.2], [187.1, 21.2]], 0, 5.2);
    poly(GLASS, [[192.3, -1.9], [194.8, -1.9], [194.8, 3], [192.3, 3]], 0, H + 0.1);
    poly(ZINC, [[185.7, 2.5], [196.6, 2.5], [196.6, 21.5], [185.7, 21.5]], 5.2, H + 1 - 5.2);
    poly(GLASS, [[185.55, 7.6], [189.4, 7.6], [189.4, 21.65], [185.55, 21.65]], 7.4, 12.4); // west and south glazing
    for (let z = 9.6; z < 21; z += 2) poly(ZINC, [[185.35, z - 0.1], [185.6, z - 0.1], [185.6, z + 0.1], [185.35, z + 0.1]], 7.4, 12.4);
    const e = at(187.1, 12, -1, 0);
    box(e, DARK, 5.2, 3.6, 0.7, 0, 0, 0); box(e, GLASS, 3.6, 2.7, 0.2, 0, 0, 0.35);
    box(e, 0xe6e6e2, 6.5, 0.45, 0.2, 0, 4.1, 0.15);
  },
};
