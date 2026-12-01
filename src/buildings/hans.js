// Arthur G. Hansen Life Sciences Research Building (1983): four-storey red-brick laboratory block with a recessed dark
// ground floor, thin ribbon windows set in darker brick bands, and windowless brown metal-clad stair and service
// towers that rise above the roof in the middle of the north and south fronts and at the corners.
const OUT = [[-269.6, 532], [-252.6, 532.5], [-252.5, 529.4], [-246.4, 529.6], [-246.5, 532.8], [-224.7, 533.4],
  [-224.9, 540.9], [-220, 541], [-220.7, 565.9], [-225.9, 565.8], [-226.1, 573.2], [-243.1, 572.7], [-243.2, 575.6],
  [-249.2, 575.5], [-249.1, 572.7], [-280, 571.7], [-279.7, 563.8], [-276.1, 563.9], [-275.3, 539.1], [-269.8, 539.2]];
const H = 17.7, G = 3.7, FH = (H - G) / 3, WALL = 0xa05a48, BAND = 0x86493b, METAL = 0x807266, SLOT = 0x2c2724;

// outline pushed outwards by d (the outline runs clockwise seen from above with +z south)
function grow(d) {
  const n = OUT.length;
  return OUT.map(([x, z], i) => {
    const [ax, az] = OUT[(i + n - 1) % n], [bx, bz] = OUT[(i + 1) % n];
    let l = Math.hypot(x - ax, z - az); const n1 = [(z - az) / l, -(x - ax) / l];
    l = Math.hypot(bx - x, bz - z); const n2 = [(bz - z) / l, -(bx - x) / l];
    const k = d / (1 + n1[0] * n2[0] + n1[1] * n2[1]);
    return [x + (n1[0] + n2[0]) * k, z + (n1[1] + n2[1]) * k];
  });
}

export default {
  match: 'Hansen Hall',
  style: { wall: WALL, trim: METAL, roof: 0xb4b3ad, h: H, floors: 3, win: 2, bay: 3.6, base: G, top: 0 },
  build({ at, box, cyl, poly, GLASS }) {
    // darker brick band under each window strip (also narrows the ribbon to the real slot height), parapet coping
    const ring = grow(0.12);
    for (let f = 0; f < 3; f++) poly(BAND, ring, G + f * FH + FH * 0.34, FH * 0.26);
    poly(METAL, grow(0.2), H, 0.35); poly(0xb4b3ad, grow(-0.5), H + 0.3, 0.1);

    // metal-clad towers: [west, east, north, south, outward x, outward z]
    const towers = [
      [-252.7, -246.3, 529.25, 534, 0, -1], [-249.35, -242.95, 571.5, 575.75, 0, 1], // north and south fronts
      [-280.15, -274.8, 563.65, 571.85, -1, 0], [-275.45, -269.6, 539, 545.5, -1, 0], // south-west, north-west
      [-230.6, -224.55, 533.25, 541.1, 1, 0], [-231.6, -225.75, 565.7, 573.35, 1, 0], // north-east, south-east
    ];
    for (const [w, e, n, s, ox, oz] of towers) {
      poly(METAL, [[w, n], [e, n], [e, s], [w, s]], 0, H + 3.4);
      const o = at(ox ? (ox < 0 ? w : e) : (w + e) / 2, oz ? (oz < 0 ? n : s) : (n + s) / 2, ox, oz);
      for (let f = 0; f < 3; f++) box(o, SLOT, 1.3, 2.3, 0.2, 0, G + f * FH + 1.2, 0);
    }

    // entrances in the recessed ground floor beside the north and south towers
    for (const o of [at(-257.5, 532.4, 0, -1), at(-238, 572.9, 0, 1)]) {
      box(o, GLASS, 6, 2.9, 0.3, 0, 0, 0.1);
      box(o, METAL, 8, 0.4, 2.2, 0, 3.1, 1);
    }

    // rooftop plant: two penthouses and rows of laboratory exhaust stacks
    poly(0x8f8f8a, [[-262, 546], [-246, 546], [-246, 553], [-262, 553]], H, 3);
    poly(0x8f8f8a, [[-244, 556], [-232, 556], [-232, 563], [-244, 563]], H, 2.6);
    const r = at(-250, 552.5, 0, 1);
    for (const [x, z] of [[-19, -12], [-19, 12], [8, -13], [14, -13], [-6, 9], [0, 9], [21, 1], [-16, 0]]) cyl(r, 0xa2a39f, 0.6, 3.2, x, H, z);
  },
};
