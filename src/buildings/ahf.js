// Animal Holding Facility: single-storey, flat-roofed, largely windowless animal-housing block in the veterinary
// service yard. Pale metal-coloured roof on the square north block, slightly taller south wing (L-shaped) with a dark
// gravel roof, small entrance vestibule in the west nook, brown-roofed lean-to on the south end, fenced runs on the east.
const WALL = 0x8f4f3b, PALE = 0xbcc0c1, GRAVEL = 0x5f605b, METAL = 0x8d9296, DARK = 0x23272b, BROWN = 0x6a4636;
const LOW = 4.6, HIGH = 5.8; // north block, south wing

export default {
  match: 'Animal Holding',
  style: { wall: WALL, trim: 0xcfc8b6, roof: PALE, h: LOW, solid: HIGH, floors: 1, bay: 999, base: 0.5, top: 0.35 },
  build({ at, box, cyl, poly, GLASS }) {
    const W = at(0, 0, 0, 1); // world-aligned frame: +x east, +z south
    // south wing: parapet rising above the north block, gravel roof inside it
    poly(WALL, [[-7.1, 978], [6.7, 978], [5.7, 1013.4], [-24.8, 1012.6], [-24.3, 993.3], [-10.7, 993.7], [-10.3, 979.7], [-7.2, 979.7]], LOW, HIGH - LOW);
    poly(GRAVEL, [[-6.7, 978.4], [6.3, 978.4], [5.3, 1013], [-24.4, 1012.2], [-23.9, 993.7], [-10.3, 994.1], [-9.9, 980.1], [-6.8, 980.1]], HIGH, 0.06);
    // rooftop plant: exhaust stacks and a unit on the north block, air handler with a flue on the south wing
    for (const x of [-12.4, -10.8, -9.9]) cyl(W, METAL, 0.22, 1.1, x, LOW, 958.4);
    cyl(W, METAL, 0.3, 2.2, -11.9, LOW, 965.8);
    box(W, METAL, 2.6, 1.1, 2.8, -8.9, LOW, 962.6);
    box(W, METAL, 4.4, 1.6, 5.2, -19.6, HIGH, 999.6);
    cyl(W, METAL, 0.3, 3.4, -18.2, HIGH, 1000.6);
    cyl(W, METAL, 0.35, 0.9, -14, HIGH, 1001.8);
    // entrance vestibule in the nook between the two parts (west side), doors facing the car park
    box(W, WALL, 3.2, 3, 4.4, -8.9, 0, 977.6);
    box(W, DARK, 3.6, 0.25, 4.8, -8.9, 3, 977.6);
    box(W, GLASS, 0.2, 2.3, 2.2, -10.55, 0.1, 977.4);
    // service doors: roll-up dock door and a personnel door on the west face, one door on the east face
    box(W, METAL, 0.2, 3.2, 3.6, -31.05, 0.3, 963.6);
    box(W, DARK, 0.2, 2.2, 1.1, -31.1, 0.1, 958.6);
    box(W, DARK, 0.2, 2.2, 1.1, 6.95, 0.1, 970);
    box(W, DARK, 0.2, 2.2, 1.8, -24.6, 0.1, 1003);
    // lean-to store against the south end
    box(W, 0xb7ab97, 9.6, 2.5, 5.6, -20.5, 0, 1015.9);
    box(W, BROWN, 10.2, 0.25, 6.4, -20.5, 2.5, 1016.1);
    // fenced outdoor runs along the east wall
    for (const y of [0.55, 1.25]) {
      box(W, DARK, 0.08, 0.08, 25.5, 13.3, y, 956.2);
      for (const z of [943.5, 947, 956.5, 968.9]) box(W, DARK, 5.9, 0.08, 0.08, 10.35, y, z);
    }
    for (const z of [943.5, 947, 951.8, 956.5, 962.7, 968.9]) box(W, DARK, 0.12, 1.4, 0.12, 13.3, 0, z);
  },
};
