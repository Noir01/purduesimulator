// Lyles-Porter Hall: three-storey red-brick clinic and classroom building beside the Harrison Street garage. Two brick
// blocks with red hipped perimeter roofs on deep eaves are joined by a narrow north-south bar whose limestone-and-glass
// ends rise as towers (north: main entrance and canopy on Clinic Drive; south: the courtyard). Finned glass curtain
// walls sit beside both towers.
const WALL = 0x8f4a3a, TILE = 0x98493b, SOFFIT = 0x3b2b25, DECK = 0x9a9892, FIN = 0xcfc6b0, GRILLE = 0xb3aa94, DOOR = 0x20262b;
const EAVE = 14.6, TOWER = 17.2, TX0 = -222.5, TX1 = -214.7, TN = 668.3, TS = 710.8, TC = (TX0 + TX1) / 2;

export default {
  match: 'Lyles-Porter',
  style: { wall: WALL, roof: DECK, h: EAVE, floors: 3, fh: 4.4, win: 1, bay: 3.4, base: 1.0, top: 1.3 },
  build({ poly, tris, LIME, GLASS }) {
    const rect = (hex, x0, x1, z0, z1, y, h) => poly(hex, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y, h);
    // hipped roof on overhanging eaves over the wall rectangle; `w` < half the width leaves a flat deck in the middle
    const hip = (x0, x1, z0, z1, y, w, rise, over) => {
      const a = [x0 - over, x1 + over, z0 - over, z1 + over], b = [x0 + w, x1 - w, z0 + w, z1 - w], t = y + rise;
      const O = [[a[0], y, a[2]], [a[1], y, a[2]], [a[1], y, a[3]], [a[0], y, a[3]]];
      const I = [[b[0], t, b[2]], [b[1], t, b[2]], [b[1], t, b[3]], [b[0], t, b[3]]];
      const p = [];
      for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; p.push(O[i], O[j], I[j], O[i], I[j], I[i]); }
      tris(TILE, p);
      rect(SOFFIT, a[0], a[1], a[2], a[3], y - 0.4, 0.4);
      if (b[1] - b[0] > 0.5 && b[3] - b[2] > 0.5) rect(DECK, b[0], b[1], b[2], b[3], y, rise - 0.6);
    };

    // brick blocks: west block, east wing, low south pavilion of the west block
    hip(-264.3, -229, 666.7, 702.8, EAVE, 7, 3.2, 1.2);
    hip(-207.6, -184, 677.4, 736.6, EAVE, 7.5, 3.2, 1.2);
    hip(-257.9, -241.1, 708, 712.1, EAVE, 2.05, 1.4, 0.6);

    // north-south bar: limestone attic and hipped roof, limestone-clad ends
    rect(LIME, TX0, TX1, TN, TS, EAVE, TOWER - EAVE);
    hip(TX0, TX1, TN, TS, TOWER, 3.9, 2.8, 1.4);
    rect(LIME, TX0, TX1, TN, 677, 0, EAVE);
    rect(LIME, TX0 - 0.2, TX1, 699.7, TS, 0, EAVE);
    for (const [z, d] of [[TN, -1], [TS, 1]]) { // glass strip, mullions, grille panel and doors in each end
      const face = (hex, hw, t, y, h) => rect(hex, TC - hw, TC + hw, Math.min(z, z + d * t), Math.max(z, z + d * t), y, h);
      face(GLASS, 1.7, 0.15, 4.9, 8.6);
      for (const x of [-0.57, 0.57]) rect(FIN, TC + x - 0.1, TC + x + 0.1, Math.min(z, z + d * 0.4), Math.max(z, z + d * 0.4), 4.9, 8.6);
      face(GRILLE, 1.7, 0.2, 13.5, 1.3);
      face(DOOR, 1.3, 0.15, 0, 3);
    }

    // finned curtain walls: north bay east of the tower, courtyard face of the east wing
    rect(GLASS, -212.5, -206.5, 679.85, 680.1, 5, 8.4);
    for (let i = 1; i < 5; i++) rect(FIN, -212.62 + i * 1.2, -212.38 + i * 1.2, 679.5, 680.1, 5, 8.4);
    rect(GLASS, -215.45, -215.2, 712, 729.4, 5, 8.4);
    for (let i = 1; i < 9; i++) rect(FIN, -215.8, -215.2, 711.88 + i * 1.933, 712.12 + i * 1.933, 5, 8.4);

    // main entrance on Clinic Drive: limestone canopy on brick piers in the nook west of the north tower
    rect(LIME, -228.8, TX0, 665.6, 671.1, 4.1, 0.6);
    rect(DOOR, -227, -224, 670.9, 671.1, 0, 3);
    for (const x of [-228.1, -225.6, -223.2]) {
      rect(WALL, x - 0.45, x + 0.45, 665.8, 666.7, 0.9, 3.2);
      rect(LIME, x - 0.55, x + 0.55, 665.7, 666.8, 0, 0.9);
    }
  },
};
