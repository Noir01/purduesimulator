// Grant Street Parking Garage (PGG): five open precast decks between capped brick piers on a brick ground floor,
// brick stair towers at the corners, and the tall glazed stair-and-elevator tower with a gabled porch at the
// south-west corner facing Grant Street and the Union.
export default {
  match: 'Grant Street Parking Garage',
  style: { wall: 0xcbc2ae, trim: 0x8e4b38, roof: 0xaeaaa0, h: 16.6, floors: 4, win: 2, bay: 6, base: 3.2, top: 1.3 },
  build({ at, box, prism, poly, LIME }) {
    const RED = 0x8e4b38, DARK = 0x1c2227, H = 16.6;
    // outline scaled about its centroid (keeps tower walls clear of the footprint walls; wider again for lime copings)
    const grow = (pts, k) => {
      const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cz = pts.reduce((s, p) => s + p[1], 0) / pts.length;
      return pts.map(([x, z]) => [cx + (x - cx) * k, cz + (z - cz) * k]);
    };
    const cap = (pts, y) => poly(LIME, grow(pts, 1.07), y, 0.5);
    // brick piers rising past the parapet, shaded ground-floor openings between them
    const side = (o, len, n, capped) => {
      for (let i = 1; i < n; i++) {
        const u = (i / n - 0.5) * len;
        box(o, RED, 1.3, H + 1.4, 0.9, u, 0, 0.2);
        if (capped) box(o, LIME, 1.7, 0.4, 1.3, u, H + 1.4, 0.2);
      }
      box(o, DARK, len - 3, 2.2, 0.2, 0, 0.4, 0.02);
    };
    side(at(330.55, 227.6, -1, 0), 81.6, 8, true); // west, Grant Street
    side(at(366.1, 274.85, 0, 1), 56.8, 4, true); // south, vehicle entrance
    side(at(366, 180, 0, -1), 57.7, 4, true); // north
    side(at(401.15, 226.8, 1, 0), 81.4, 6, false); // east

    // south-west tower: chamfered brick shaft, dark glass on three faces, gabled entrance porch on the diagonal
    const sw = [[338, 268.4], [338, 278.6], [333.6, 278.6], [327.6, 272.6], [327.6, 268.4]], T = 22.5;
    poly(RED, sw, 0, T); cap(sw, T); cap(sw, T - 3.2);
    const d = at(330.6, 275.6, -0.707, 0.707);
    box(d, DARK, 4.6, 12.5, 0.3, 0, 6, 0);
    box(at(327.6, 270.5, -1, 0), DARK, 2.4, 14, 0.3, 0, 4, 0);
    box(at(335.8, 278.6, 0, 1), DARK, 2.4, 14, 0.3, 0, 4, 0);
    box(d, RED, 6.4, 3.6, 3, 0, 0, 1.4);
    box(d, DARK, 4, 2.8, 0.3, 0, 0, 2.8);
    prism(d, LIME, [[-3.7, 0], [3.7, 0], [0, 2.7]], 3.1, 0, 3.6, -0.1);
    prism(d, RED, [[-2.7, 0.35], [2.7, 0.35], [0, 2.1]], 0.2, 0, 3.6, 2.9);

    // north-west and south-east stair towers, stair bay on the north front
    const nw = [[327.3, 186.8], [327.3, 182.7], [328.3, 182.7], [325.6, 179.8], [330.5, 175.2], [333.2, 178.1], [333.2, 176.9], [337.1, 176.9], [337.1, 186.8]];
    poly(RED, grow(nw, 1.03), 0, 20.5); cap(nw, 20.5); cap(nw, 17.8);
    const se = [[394.5, 267.5], [401.3, 267.5], [401.3, 271.6], [403, 273.4], [400.2, 276.3], [398.5, 274.9], [394.5, 274.9]];
    poly(RED, grow(se, 1.04), 0, 20.5); cap(se, 20.5); cap(se, 17.8);

    // roof deck: ramp opening and its low walls
    const r = at(366, 228, 0, 1);
    box(r, DARK, 46, 0.1, 7, 0, H, 0);
    box(r, 0xcbc2ae, 46, 1.1, 0.4, 0, H, -3.7); box(r, 0xcbc2ae, 46, 1.1, 0.4, 0, H, 3.7);
  },
};
