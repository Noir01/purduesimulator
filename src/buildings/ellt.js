// Elliott Hall of Music: rounded auditorium with limestone pilasters, tall brick stage house behind it.
export default {
  match: 'Elliott Hall',
  style: { wall: 0x8a4633, h: 21, floors: 3, win: 1, pil: 1, bay: 4.2, base: 4.5, top: 1.4, roof: 0x8d4a3a },
  build({ at, box, LIME, BRICK }) {
    const o = at(-58, -88, 0.78, -0.62);
    box(o, BRICK, 44, 34, 17, 0, 0, -6);
    box(o, LIME, 44.4, 1.2, 17.4, 0, 34, -6);
    for (const y of [14, 24]) box(o, LIME, 44.3, 0.6, 17.3, 0, y, -6);
  },
};
