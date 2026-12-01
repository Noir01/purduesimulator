// Eleanor B. Shreve Residence Hall (1970): an H of two eight-storey red-brick dormitory slabs running north-south,
// joined by a two-storey lounge and dining block. The slabs stand on a limestone ground floor and carry vertical
// window strips with pale spandrel panels; the courtyard faces have a blank brick stretch at the lift and stair
// core, which shows on the roof as a ribbed metal penthouse. Limestone-pier colonnades under a thin flat roof face
// the north terrace either side of a taller brick block.
const WALL = 0xa2553f, DARK = 0x86402f, LIMEST = 0xd5cdbd, PANEL = 0xd8c8be, PANE = 0x34434f, METAL = 0xb7bab6, FLAT = 0xa7a39a;
const G = 3.6, F = 3.1, N = 8, H = G + N * F, LOW = 7.4;
const rect = (x0, z0, x1, z1, g = 0) => [[x0 - g, z0 - g], [x0 - g, z1 + g], [x1 + g, z1 + g], [x1 + g, z0 - g]];
const WEST = [-966.3, 17.9, -953.6, 91.7], EAST = [-892.6, 17.4, -880.2, 91.2];
const range = (a, b, step) => { const r = []; for (let v = a; v <= b + 1e-6; v += step) r.push(v); return r; };

export default {
  match: 'Shreve Hall',
  // the OSM outline (both slabs and the link in one polygon) becomes the low link block; the slabs are built below
  style: { wall: WALL, trim: LIMEST, roof: FLAT, h: LOW, solid: H, floors: 2, fh: 3.7, bay: 3.4, win: 1, base: 1.0, top: 0.5 },
  build({ at, put, box, poly, THREE }) {
    const hole = (x0, y0, x1, y1) => new THREE.Path().moveTo(x0, y0).lineTo(x0, y1).lineTo(x1, y1).lineTo(x1, y0).closePath();
    const screen = (o, hex, w, y0, y1, holes, depth, z) => {
      const s = new THREE.Shape().moveTo(-w / 2, y0).lineTo(w / 2, y0).lineTo(w / 2, y1).lineTo(-w / 2, y1).closePath();
      s.holes.push(...holes);
      put(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }), hex, o, 0, 0, z);
    };
    // one slab face in three layers: glass, a pale panel sheet slotted at each floor's window line, and the brick
    // skin in front with a full-height slot for every window strip (`strips` are offsets along the face)
    const face = (o, len, strips) => {
      box(o, PANE, len, H - G, 0.1, 0, G, 0.1);
      screen(o, PANEL, len, G, H, range(0, N - 1, 1).map(f => hole(-len / 2 + 0.2, G + f * F + 0.95, len / 2 - 0.2, G + f * F + 2.5)), 0.1, 0.15);
      screen(o, WALL, len + 0.9, G, H, strips.map(x => hole(x - 0.65, G + 0.35, x + 0.65, H - 0.45)), 0.2, 0.25);
    };
    const slab = ([x0, z0, x1, z1], inner) => {
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, len = z1 - z0;
      poly(WALL, rect(x0, z0, x1, z1, 0.1), 0, H);
      poly(LIMEST, rect(x0, z0, x1, z1, 0.55), 0, G);                       // limestone ground floor
      poly(LIMEST, rect(x0, z0, x1, z1, 0.6), H, 0.3);                      // coping
      poly(FLAT, rect(x0, z0, x1, z1, -0.4), H + 0.3, 0.1);
      const all = range(-len / 2 + 2.7, len / 2 - 2.7, 3.6);
      // courtyard face: one strip at the north corner, blank brick at the core, strips again to the south
      const court = all.filter(v => v < -len / 2 + 4 || v > -len / 2 + 30);
      face(at(inner > 0 ? x0 : x1, cz, -inner, 0), len, all);                                   // street face
      face(at(inner > 0 ? x1 : x0, cz, inner, 0), len, inner > 0 ? court.map(v => -v) : court);       // courtyard face
      face(at(cx, z0, 0, -1), w, [-4.2, -1.4, 1.4, 4.2]);                    // north end
      face(at(cx, z1, 0, 1), w, [0]);                                        // south end: corridor windows only
      // ribbed metal penthouse over the core
      poly(METAL, rect(cx - 3.4, z0 + 3.5, cx + 3.4, z0 + 36), H + 0.3, 4.8);
      poly(0x8f928f, rect(cx - 3.4, z0 + 3.5, cx + 3.4, z0 + 36, 0.15), H + 5.1, 0.25);
    };
    slab(WEST, 1); slab(EAST, -1);

    // taller brick block in the middle of the north front, on a limestone base, and the raised roof down the spine
    const NB = [-942.7, 26.1, -904, 37];
    poly(LIMEST, rect(...NB, 0.3), 0, 3);
    poly(WALL, rect(...NB, 0.15), 3, 7.5);
    poly(LIMEST, rect(...NB, 0.3), 10.5, 0.3);
    poly(WALL, rect(-932.5, 37, -913.2, 78.4, 0.15), LOW, 1.9);
    poly(FLAT, rect(-932.5, 37, -913.2, 78.4, 0.3), LOW + 1.9, 0.25);
    // entrance off the terrace (position assumed: centre of the north block)
    const door = at(-923.3, 26.1, 0, -1);
    box(door, PANE, 7, 2.9, 0.3, 0, 0, 0.3);
    box(door, LIMEST, 9, 0.35, 3, 0, 3, 1.6);

    // two-storey colonnades either side: limestone piers, glass and pale spandrels, thin overhanging roof
    for (const [x0, x1] of [[-953.6, -942.7], [-904, -892.6]]) {
      const w = x1 - x0 - 0.5, o = at((x0 + x1) / 2, 28.9, 0, -1), n = 8;
      box(o, PANE, w, LOW - 0.6, 0.2, 0, 0, 0.3);
      box(o, PANEL, w, 1.1, 0.25, 0, 3.1, 0.35);
      for (let k = 0; k <= n; k++) box(o, LIMEST, 0.55, LOW - 0.5, 0.7, (k / n - 0.5) * (w - 0.55), 0, 0.75);
      box(o, LIMEST, w + 0.5, 0.45, 2.2, 0, LOW - 0.5, 1.1);
    }
  },
};
