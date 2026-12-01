// University Street Parking Garage: four open decks over a ground level, read as beige precast spandrel bands with
// dark gaps. The 1989 south half has brick piers and brick-and-glass stair towers chamfered across its two street
// corners; the 1969 north half has plain concrete columns and brick stair towers on the west, east and north faces.
const DECK = 12.7, TOP = 13.5, CONC = 0xcbbfa6, COL = 0xb3a892, BRICK = 0x7d4335, DARK = 0x2c2f33, SIGN = 0x1b1d20;
// outline in metres, clockwise from the north-west corner (stair notches and corner diamonds left out)
const OUT = [[-312.6, 14.4], [-231.1, 16.9], [-231.3, 24.8], [-232.1, 51.5], [-232.4, 58.4], [-233.7, 100.7], [-233.9, 106.2],
  [-311.0, 105.0], [-312.7, 98], [-311.5, 56.1], [-313.6, 49.4], [-313.4, 41], [-312.9, 23.1]];
const CX = -272.5, CZ = 60, grow = k => OUT.map(([x, z]) => [CX + (x - CX) * k, CZ + (z - CZ) * k]);

export default {
  match: '(PGU)',
  // the footprint is the shadowed interior up to the roof deck; spandrels, parapet and towers are built below
  style: { wall: DARK, trim: CONC, roof: 0x54575b, h: DECK, floors: 4, fh: 3.1, bay: 999, base: 0.9, top: 0 },
  build({ THREE, at, put, box, cyl, poly, LIME, GLASS }) {
    const ring = (hex, outer, inner, y0, h) => {
      const s = new THREE.Shape(), hole = new THREE.Path();
      outer.forEach(([x, z], i) => i ? s.lineTo(x, -z) : s.moveTo(x, -z));
      inner.forEach(([x, z], i) => i ? hole.lineTo(x, -z) : hole.moveTo(x, -z)); s.holes.push(hole);
      put(new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }).rotateX(-Math.PI / 2), hex, { x: 0, z: 0, ang: 0 }, 0, y0, 0);
    };
    const outer = grow(1.007), inner = grow(0.997);
    for (const y of [2.6, 5.7, 8.8]) ring(CONC, outer, inner, y, 1.3);
    ring(CONC, outer, inner, 11.9, TOP - 11.9); // top band doubles as the roof parapet

    // n evenly spaced piers between two wall points, standing proud along the outward direction (ox, oz)
    const row = (ax, az, bx, bz, ox, oz, n, hex, w, d, h) => {
      for (let i = 1; i <= n; i++) { const t = i / (n + 1); box(at(ax + (bx - ax) * t, az + (bz - az) * t, ox, oz), hex, w, h, d, 0, 0, d / 2 - 0.3); }
    };
    // 1989 south half: brick piers
    row(-311.9, 56.4, -313.1, 98, -1, 0, 3, BRICK, 1.1, 1.0, TOP + 0.1);
    row(-232.2, 58.6, -233.6, 98, 1, 0, 3, BRICK, 1.1, 1.0, TOP + 0.1);
    row(-304.5, 105.4, -241.3, 106.4, 0, 1, 4, BRICK, 1.1, 1.0, TOP + 0.1);
    // 1969 north half: slim concrete columns
    row(-314.0, 49.2, -313.0, 17.5, -1, 0, 4, COL, 0.6, 0.7, TOP - 0.2);
    row(-231.6, 51.3, -230.8, 17.5, 1, 0, 4, COL, 0.6, 0.7, TOP - 0.2);
    row(-301.7, 14.4, -241.8, 16.3, 0, -1, 5, COL, 0.6, 0.7, TOP - 0.2);

    // plain brick stair towers: mid west, mid east, two on the north face
    for (const [x0, x1, z0, z1] of [[-314.6, -308.2, 49.2, 56.6], [-235.4, -231.2, 51.2, 58.7], [-307.2, -301.5, 11.2, 17.6], [-242, -236.3, 11.4, 17.8]])
      poly(BRICK, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], 0, 14.7);

    // corner stair towers of the addition: brick block chamfered across the corner, glass bay in the chamfer
    for (const [cx, cz, s] of [[-313.4, 105.7, 1], [-232.7, 106.9, -1]]) { // s: +1 when the building lies to the east of the corner
      const sh = (a, b) => [cx + s * a, cz - b];
      poly(BRICK, [sh(0, 7.5), sh(0, 4), sh(4, 0), sh(7.5, 0), sh(7.5, 7.5)], 0, 14.1);
      poly(BRICK, [sh(0.8, 6.6), sh(0.8, 4), sh(4, 0.8), sh(6.6, 0.8), sh(6.6, 6.6)], 14.1, 2.6);
      const o = at(cx + s * 2, cz - 2, -s, 1);
      box(o, 0x2b3a46, 5.4, 15, 1.6, 0, 0.3, 0.4); // recessed side lights
      box(o, GLASS, 3.4, 15, 1.2, 0, 0.3, 1.4); // projecting centre bay
      box(o, BRICK, 3.8, 3.2, 4.2, 0, 15.3, 0);
      box(o, LIME, 3.9, 0.3, 4.3, 0, 16.9, 0);
      box(o, SIGN, 5.6, 0.25, 1.6, 0, 2.7, 1.8); // door canopy
      box(o, BRICK, 6.5, 0.7, 2, 0, 0, 4.4); box(o, 0x9a8f5a, 6.1, 0.35, 1.6, 0, 0.7, 4.4); // planter
    }

    // vehicle entrances: west face beside the mid tower, south face near the east end
    const w = at(-312.6, 66.5, -1, 0), so = at(-248, 106.35, 0, 1);
    for (const u of [-4.8, 4.8]) box(w, SIGN, 2.6, 0.9, 0.2, u, 2.8, 0.1);
    box(so, SIGN, 2.6, 0.9, 0.2, 0, 2.8, 0);
    // roof-deck light poles
    for (const [x, z] of [[-292, 36], [-252, 36], [-292, 82], [-252, 82]]) cyl(at(x, z, 0, 1), 0x6b6f73, 0.14, 7, 0, DECK, 0);
  },
};
