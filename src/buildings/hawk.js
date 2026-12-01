// Hawkins Hall (graduate residence, Wood Street): two 13-storey red-brick slabs offset north-west / south-east and
// joined by a taller elevator core. Paired windows between slim brick piers, a concrete band above the ground floor
// and another below the top (mechanical) floor with its row of light vent hoods, and a curved concrete drop-off
// canopy on flared columns sweeping round the entrance court in the south-west angle.
const WALL = 0x8f4a37, CONC = 0xcfc7b6, HOOD = 0xdcd6c8, PANE = 0x2b3a47, ROOF = 0x6f6b66;
const G = 4.0, F = 3.0, N = 11, BAND = 0.5, TOP = G + BAND + N * F, EAVE = TOP + BAND + 3.4, BAY = 4.6;
const rect = (x0, z0, x1, z1, g = 0) => [[x0 - g, z0 - g], [x0 - g, z1 + g], [x1 + g, z1 + g], [x1 + g, z0 - g]];
const A = [181.5, 446.2, 198.8, 492.5], B = [214.1, 477.8, 229.6, 541.7], C = [198.8, 476.1, 214.1, 493.6];

export default {
  match: 'Hawkins Hall',
  // the OSM outline (both slabs, link and canopy in one polygon) becomes a low paved plinth; the volumes are built below
  // known limitation: `solid` applies to the whole outline, so the open drop-off canopy cannot be walked under
  style: { wall: CONC, trim: CONC, roof: 0xb5afa3, h: 0.6, solid: EAVE, floors: 1, bay: 999, base: 0, top: 0 },
  build({ at, box, poly, put, THREE }) {
    for (const r of [A, B, C]) {
      poly(WALL, rect(...r), 0, G);
      poly(CONC, rect(...r, 0.15), G, BAND);
      poly(WALL, rect(...r), G + BAND, N * F);
      poly(CONC, rect(...r, 0.15), TOP, BAND);
      poly(WALL, rect(...r), TOP + BAND, 3.4);
      poly(CONC, rect(...r, 0.1), EAVE, 0.3);
      poly(ROOF, rect(...r, -0.5), EAVE, 0.35);
    }
    // elevator and stair core rising above the link, stepped
    poly(WALL, rect(200.5, 473.1, 212.4, 490), EAVE, 3.2);
    poly(WALL, rect(203.1, 473.1, 209.4, 476.2), 0, EAVE);
    poly(WALL, rect(202.5, 474.5, 210.4, 486), EAVE + 3.2, 2.6);
    poly(CONC, rect(200.5, 473.1, 212.4, 490, 0.1), EAVE + 3.2, 0.25);

    // one facade: window strips per floor cut into paired windows by brick piers, vent hoods on the top floor
    const face = (x, z, ox, oz, len, n = Math.floor((len - 1.6) / BAY)) => {
      const o = at(x, z, ox, oz), w = n * BAY;
      box(o, PANE, w, 2.0, 0.1, 0, 1.1, 0.03);
      for (let f = 0; f < N; f++) box(o, PANE, w, 1.5, 0.1, 0, G + BAND + f * F + 0.9, 0.03);
      for (let k = 0; k <= n; k++) {
        const px = k * BAY - w / 2;
        box(o, WALL, 1.3, TOP, 0.3, px, 0, 0.1);
        if (k < n) {
          box(o, WALL, 0.5, TOP, 0.3, px + BAY / 2, 0, 0.1);
          for (const s of [0.25, 0.75]) box(o, HOOD, 1.1, 0.8, 0.45, px + BAY * s, TOP + BAND + 1.5, 0.2);
        }
      }
      box(o, CONC, w + 1.3, BAND, 0.4, 0, G, 0.12); box(o, CONC, w + 1.3, BAND, 0.4, 0, TOP, 0.12);
    };
    const mid = (a, b) => (a + b) / 2;
    face(A[0], mid(A[1], A[3]), -1, 0, A[3] - A[1]);          // north-west slab: west, east (north of the link), ends
    face(A[2], mid(A[1], C[1]), 1, 0, C[1] - A[1]);
    face(mid(A[0], A[2]), A[1], 0, -1, A[2] - A[0], 2);
    face(mid(A[0], A[2]), A[3], 0, 1, A[2] - A[0], 2);
    face(B[2], mid(B[1], B[3]), 1, 0, B[3] - B[1]);           // south-east slab: east, west (south of the link), ends
    face(B[0], mid(C[3], B[3]), -1, 0, B[3] - C[3]);
    face(mid(B[0], B[2]), B[1], 0, -1, B[2] - B[0], 2);
    face(mid(B[0], B[2]), B[3], 0, 1, B[2] - B[0], 2);
    face(mid(C[0], C[2]), C[3], 0, 1, C[2] - C[0], 2);        // link, court side

    // drop-off canopy: quarter ring round the court, spur to the lobby doors, flared columns
    const cx = 189.5, cz = 517, arc = [], inner = [];
    for (let i = 0; i <= 12; i++) {
      const t = (-2 + i * 8) * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
      arc.push([cx + 22.4 * c, cz - 22.4 * s]); inner.unshift([cx + 17 * c, cz - 17 * s]);
    }
    poly(CONC, [...arc, ...inner], 3.3, 0.4);
    poly(CONC, [[203.2, 493.6], [203.2, 499], [209.8, 501], [209.8, 493.6]], 3.3, 0.4);
    const col = (x, z) => {
      const o = at(x, z, 0, 1);
      put(new THREE.CylinderGeometry(0.38, 0.38, 2.3, 10), CONC, o, 0, 1.15, 0);
      put(new THREE.CylinderGeometry(1.5, 0.38, 1.0, 10), CONC, o, 0, 2.8, 0);
    };
    for (const d of [6, 27, 48, 69, 90]) { const t = d * Math.PI / 180; col(cx + 19.7 * Math.cos(t), cz - 19.7 * Math.sin(t)); }
    col(206.5, 496.4);
    box(at(206.5, C[3], 0, 1), 0x1c2329, 5.4, 2.8, 0.2, 0, 0.2, 0.3); // lobby doors
    // planted island inside the drive
    put(new THREE.CylinderGeometry(7, 7, 0.5, 24), 0x3f6b35, at(cx, cz, 0, 1), 0, 0.25, 0);
  },
};
