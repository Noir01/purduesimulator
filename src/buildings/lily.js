// Lilly Hall of Life Sciences: long three-storey brick wings with ribbon windows; on the north (State Street) side a taller
// brick entrance block framed in limestone, five tall glazed bays between six piers, above a wide flight of steps.
const WALL = 0x8a4a37, PANEL = 0xe6e1d6, DARK = 0x1f2a33;
export default {
  match: 'Lilly Hall',
  style: { wall: WALL, h: 13.5, floors: 3, win: 2, fh: 4.3, base: 0.8, top: 0.9, roof: 0x55565a },
  build({ at, box, LIME, GLASS, STEP }) {
    const o = at(-325.3, 394.1, 0, -1); // centre of the projecting entrance block, facing north
    box(o, WALL, 28.4, 19.5, 14, 0, 0, -6.8);
    box(o, LIME, 28.8, 0.4, 14.4, 0, 19.5, -6.8);
    // limestone frame: glass behind, piers and lintel in front, pale spandrel panels between the window rows
    box(o, GLASS, 21.5, 15.8, 0.2, 0, 1.2, 0.3);
    box(o, LIME, 21.5, 1.1, 0.7, 0, 16, 0.55);
    const piers = [-9.8, -5.7, -1.9, 1.9, 5.7, 9.8];
    piers.forEach((x, i) => box(o, LIME, i % 5 ? 1.3 : 1.9, 16, 0.7, x, 0, 0.55));
    for (let i = 0; i < 5; i++) {
      const x = -7.6 + i * 3.8;
      box(o, DARK, 2.5, 2.7, 0.1, x, 1.2, 0.42);
      for (let k = 0; k < 4; k++) box(o, PANEL, 2.5, 1.1, 0.15, x, 3.9 + k * 3, 0.45);
    }
    // podium, steps and cheek walls
    box(o, STEP, 24, 1.2, 3.2, 0, 0, 1.8);
    for (let i = 0; i < 4; i++) box(o, STEP, 20.6, 0.9 - i * 0.3, 0.5, 0, 0, 3.65 + i * 0.5);
    for (const x of [-11.2, 11.2]) box(o, LIME, 1.6, 1.6, 5.4, x, 0, 2.9);
    // tall stair window where the west wing meets the block, roof vents on the wing
    box(at(-342.6, 396.9, 0, -1), GLASS, 2.4, 9.6, 0.25, 0, 2.6, 0);
    for (const x of [-356, -372, -388, -404]) box(at(x, 414, 0, 1), 0x9a9a96, 1.6, 1.8, 1.6, 0, 13.5, 0);
  },
};
