// Brown Family Hall of Electrical Engineering: four storeys of red brick under a low red-tile hipped roof with dark
// overhanging eaves. Limestone belt course above the ground floor, wide limestone frieze below the attic storey,
// brick piers between the window bays, and three limestone door surrounds on the Northwestern Avenue front.
const RING = [[130.4, -168.1], [159.4, -191.8], [161.8, -193.8], [174.4, -204.1], [195.9, -178.1], [218.6, -150.8], [196.3, -132.6],
  [199.1, -129.2], [203.1, -124.4], [214.7, -133.9], [226.6, -119.6], [212.2, -107.8], [197.9, -96.1], [185.6, -110.9], [183.5, -109.2],
  [183.5, -108.5], [175.7, -108.3], [171.8, -108.2], [171.7, -112.1], [166.1, -118.9], [169, -121.2], [162.5, -129.2], [163.4, -130],
  [156.3, -138.6], [152.7, -135.7], [141.3, -149.5], [144.9, -152.4], [143, -154.7], [142.1, -153.9], [135.1, -162.4]];
const H = 20.5, BELT = 5.1, FRIEZE = 14.4, EAVE = 0x3b4843, PIER = 0x93503b, DOOR = 0x1c2228;

// footprint pushed outward by d metres (mitred corners)
function grow(d) {
  const n = RING.length, out = [];
  const nor = i => { const [ax, az] = RING[i], [bx, bz] = RING[(i + 1) % n], l = Math.hypot(bx - ax, bz - az); return [(bz - az) / l, -(bx - ax) / l]; };
  for (let i = 0; i < n; i++) {
    const a = nor((i + n - 1) % n), c = nor(i), k = d / Math.max(0.5, 1 + a[0] * c[0] + a[1] * c[1]);
    out.push([RING[i][0] + (a[0] + c[0]) * k, RING[i][1] + (a[1] + c[1]) * k]);
  }
  return out;
}

export default {
  match: 'Hall of Electrical Engineering',
  style: { wall: 0x8e4835, roof: 0x9c4b36, tile: 3.2, h: H, floors: 4, win: 1, bay: 3.0, base: 0.6, top: 0.5 },
  build({ at, box, poly, LIME, STEP }) {
    poly(LIME, grow(0.18), BELT, 0.6);
    poly(LIME, grow(0.18), FRIEZE, 1.3);
    poly(EAVE, grow(1.1), H - 0.5, 0.48);

    // brick piers with limestone caps between the bays of a wall running from (ax, az) to (bx, bz), outward on the left
    const piers = (ax, az, bx, bz, skip = []) => {
      const len = Math.hypot(bx - ax, bz - az), cols = Math.round(len / 3), o = at(ax, az, -(bz - az) / len, (bx - ax) / len);
      for (let i = 0; i <= cols; i++) {
        if (skip.includes(i)) continue;
        const x = Math.min(len - 0.5, Math.max(0.5, i * len / cols));
        box(o, PIER, 1.0, FRIEZE - BELT - 0.6, 0.4, x, BELT + 0.6, 0.2);
      }
      return o;
    };
    piers(218.6, -150.8, 195.9, -178.1); // Northwestern Avenue front, south half
    const o = piers(195.9, -178.1, 174.4, -204.1); // north half; o is the middle of the front, +x towards the north
    piers(174.4, -204.1, 130.4, -168.1); // north-west end

    // entrance: three limestone door surrounds, inscription panel in the frieze, low steps
    for (const x of [-3.05, 0, 3.05]) {
      box(o, LIME, 2.5, 4.3, 0.5, x, 0, 0.25);
      box(o, LIME, 2.9, 0.45, 0.8, x, 4.3, 0.4);
      box(o, DOOR, 1.7, 3.2, 0.12, x, 0.3, 0.52);
    }
    box(o, LIME, 27, 1.7, 0.5, 0, FRIEZE - 0.2, 0.25);
    box(o, STEP, 11, 0.3, 2.6, 0, 0, 1.3);
    box(o, STEP, 12.4, 0.15, 3.6, 0, 0, 1.8);
  },
};
