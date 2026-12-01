// Knoy Hall of Technology: five-storey brick block with ribbon windows to the south, four diagonal wings stepping
// down towards the entrance court on the east side, stair tower at the north-west, solar array on the roof.
const WALL = 0x8f4c38, BRICK = 0xa35a42, PANE = 0x4f6f88, FH = 4.36; // BRICK is lighter so the extras render like the facade
const U = [0.7, -0.714]; // long axis of the diagonal wings (towards the north-east)

// polygon grown outwards by d
function grow(pts, d) {
  let a = 0; pts.forEach(([x, z], i) => { const [x1, z1] = pts[(i + 1) % pts.length]; a += x * z1 - x1 * z; });
  const s = a > 0 ? d : -d, n = pts.length;
  return pts.map(([x, z], i) => {
    const [px, pz] = pts[(i + n - 1) % n], [qx, qz] = pts[(i + 1) % n];
    let ax = z - pz, az = px - x, bx = qz - z, bz = x - qx;
    const la = Math.hypot(ax, az), lb = Math.hypot(bx, bz); ax /= la; az /= la; bx /= lb; bz /= lb;
    const k = s / (1 + ax * bx + az * bz);
    return [x + (ax + bx) * k, z + (az + bz) * k];
  });
}
// wing whose north-east end is the footprint edge a-b, running len metres back to the south-west
const wing = (a, b, len) => [a, b, [b[0] - U[0] * len, b[1] - U[1] * len], [a[0] - U[0] * len, a[1] - U[1] * len]];

export default {
  match: 'Knoy',
  style: { wall: WALL, h: FH, floors: 1, win: 2, base: 1.0, top: 0.6, roof: 0xd8d4cc },
  build({ at, box, poly, LIME }) {
    // glass core with projecting brick spandrels: ribbon windows on every upper floor, limestone coping on top
    const banded = (pts, floors) => {
      const out = grow(pts, 0.25), top = FH * floors;
      poly(PANE, pts, FH, top - FH);
      poly(BRICK, out, FH, 1.2);
      for (let k = 2; k < floors; k++) poly(BRICK, out, FH * k - 1.5, 2.7);
      poly(BRICK, out, top - 1.5, 2.0);
      poly(LIME, out, top + 0.5, 0.25);
    };
    const plain = (pts, h) => { poly(BRICK, pts, FH, h - FH); poly(LIME, grow(pts, 0.1), h, 0.25); };

    // stepped wings, lowest next to the entrance court, rising towards Northwestern Avenue
    plain(wing([272, -68.6], [265.3, -75.1], 26), 7.0);
    plain(wing([267.9, -77.8], [262, -83.5], 30), 10.7);
    plain(wing([264.3, -85.9], [258.3, -91.7], 30), 14.4);
    // fourth wing and the west spine share one roof, a floor below the main block
    banded([[255.1, -104], [262.9, -96.4], [240.6, -73.6], [240.5, -70], [233, -70], [232.9, -81.1], [239.7, -88.1]], 4);
    // main block
    banded([[233.8, -12.8], [266.9, -12.7], [266.4, -36.1], [259.1, -44.1], [259.3, -52], [240.5, -71], [233, -71]], 5);
    // stair tower at the north-west corner
    plain([[237.2, -85.5], [234.7, -88], [237.2, -90.5], [241, -86.7], [238.5, -84.2]], 25);
    // rooftop solar array at the south end
    box(at(252, -19.5, 0, 1), 0x1c2836, 14, 0.5, 5, 0, FH * 5 + 0.75, 0);

    // east entrance in the corner between the main block and the first wing: brick sign band over glass doors
    const e = at(259.2, -49.8, 1, 0);
    box(e, 0x1f2a33, 10.5, 3.2, 0.4, 0, 0, 0.1);
    box(e, BRICK, 12.6, 1.9, 3.6, 0, 3.2, 1.6);
    box(e, LIME, 8, 0.45, 0.1, 0, 3.9, 3.45);
    for (const x of [-5.8, 5.8]) box(e, BRICK, 1, 3.2, 3.6, x, 0, 1.6);
  },
};
