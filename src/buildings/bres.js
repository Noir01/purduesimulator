// Brees Student-Athlete Academic Center / Holloway Gymnasium (1982): a nearly windowless dark red-brick box between
// Mackey Arena and Mollenkopf. Dark bronze metal fascia along the top of the west and north walls, taller brick
// stair blocks at the south-west corner and on the north side, ivy and slit windows on the John R. Wooden Dr side.
export default {
  match: 'Brees',
  style: { wall: 0x7d3d2f, trim: 0x6a3327, roof: 0x3b3b3d, h: 10.4, floors: 2, fh: 5.2, bay: 999, base: 0, top: 0.5 },
  build({ poly }) {
    const BRICK = 0x7d3d2f, DARK = 0x463c36, IVY = 0x3f6b33, CONC = 0xb9b3a6, UNIT = 0x55585c;
    // south-west stair block (footprint steps out 3 m here), taller than the gym roof, with a lower shoulder
    poly(BRICK, [[-246.4, -734.3], [-236, -734.3], [-236, -720.7], [-245.4, -720.7]], 0, 12.8);
    poly(DARK, [[-236, -728], [-229, -728], [-229, -721.4], [-236, -721.2]], 7.6, 3.2);
    // west front: bronze fascia over the brick, slit windows in pairs, ivy at the north end
    poly(DARK, [[-245.45, -777.8], [-245.0, -777.8], [-243.1, -734.3], [-243.55, -734.3]], 8.1, 2.35);
    for (const z of [-771, -765.5, -755, -749.5, -739]) {
      const x = -245.2 + (z + 778) * 0.0437;
      poly(DARK, [[x - 0.12, z - 1.1], [x, z - 1.1], [x, z - 0.7], [x - 0.12, z - 0.7]], 5.2, 2.4);
      poly(DARK, [[x - 0.12, z + 0.7], [x, z + 0.7], [x, z + 1.1], [x - 0.12, z + 1.1]], 5.2, 2.4);
    }
    poly(IVY, [[-245.35, -777.6], [-245.1, -777.6], [-244.4, -761], [-244.65, -761]], 0, 7.4);
    poly(IVY, [[-244.65, -761], [-244.4, -761], [-244.15, -755], [-244.4, -755]], 0, 4.2);
    // north-west corner pier and north stair block rise above the parapet
    poly(BRICK, [[-248.5, -782.3], [-244.8, -782.3], [-244.8, -777.8], [-248.5, -777.8]], 0, 11.6);
    poly(BRICK, [[-226.2, -792], [-215.8, -792], [-215.8, -786], [-226.2, -786]], 0, 12.2);
    // north front: fascia either side of the stair block
    poly(DARK, [[-240, -786.4], [-226.2, -787.3], [-226.2, -786.8], [-240, -785.9]], 8.1, 2.35);
    poly(DARK, [[-215.8, -788.5], [-178.3, -789.6], [-178.3, -789.1], [-215.8, -788]], 8.1, 2.35);
    // concrete ramp walls along the drive on the west side
    poly(CONC, [[-250.6, -768], [-250.1, -768], [-248.6, -741], [-249.1, -741]], 0, 1.3);
    poly(CONC, [[-249.1, -741.5], [-246.4, -741.5], [-246.4, -741], [-249.1, -741]], 0, 1.3);
    // rooftop units seen on aerial imagery
    poly(UNIT, [[-194.5, -778], [-191.5, -778], [-191.5, -771], [-194.5, -771]], 10.4, 1.4);
    poly(UNIT, [[-194, -753], [-191.5, -753], [-191.5, -747], [-194, -747]], 10.4, 1.2);
    poly(UNIT, [[-234, -746], [-229, -746], [-229, -741], [-234, -741]], 10.4, 1.1);
  },
};
