// Facade styles for campus buildings, matched by a substring of the OpenStreetMap name.
// win: 0 punched, 1 tall, 2 ribbon, 3 glass curtain wall, 4 arched. pil: limestone pilasters between bays.
// base/top: height in metres of the limestone base course and cornice. fh: floor height, bay: window spacing.
const LIME = 0xd9cfb8, RED = 0x8c4a36, DEEP = 0x7c3f30, ORANGE = 0xa35f40, SLATE = 0x4a4d52;
export const CAMPUS = { trim: LIME, roof: SLATE, base: 1.3, top: 0.9, win: 0, pil: 0, fh: 3.9, bay: 3.3 };
const TILE = 0x9c4b36;
// Collegiate red brick with limestone trim and a red clay-tile hipped roof (Hovde, Physics, EE, ME, ...).
export const CLASSIC = { wall: RED, roof: TILE, tile: 2.6, base: 1.8, top: 1.0 };
// One file per building in ./buildings (style plus hand-built features); those take precedence over this table.
export const BUILDINGS = Object.values(import.meta.glob('./buildings/*.js', { eager: true })).map(m => m.default);
const TABLE = [
  ['Mechanical Engineering', { ...CLASSIC, wall: 0x96503a, floors: 4, win: 1, bay: 3.0 }],
  ['Materials Science and Electrical', { ...CLASSIC, wall: 0x8e4d3a, floors: 4, base: 5.2, top: 1.2, bay: 3.6 }],
  ['Hall of Electrical Engineering', { ...CLASSIC, floors: 4, win: 1, bay: 3.0 }],
  ['Physics Building', { ...CLASSIC, wall: 0x99523b, floors: 4, win: 1, pil: 1, bay: 3.4, base: 3.6 }],
  ['Forney', { wall: DEEP, floors: 5, base: 1.5, top: 0.8, bay: 3.0 }],
  ['Hampton', { wall: 0x8a4a38, floors: 5, win: 1, pil: 1, bay: 2.8, base: 3.8, top: 1.2 }],
  ['Potter', { wall: 0x8f4f3b, floors: 5, win: 2, base: 1.0, top: 1.4 }],
  ['Wilmeth', { wall: 0x93513b, h: 19, floors: 4, win: 1, pil: 1, bay: 3.2, base: 2.0, top: 1.4 }],
  ['Wetherill', { ...CLASSIC, floors: 5, base: 3.8, win: 1, bay: 3.0 }],
  ['Brown Laboratory', { wall: DEEP, floors: 5, win: 2, base: 1.2 }],
  ['Stanley Coulter', { ...CLASSIC, floors: 3, win: 1, bay: 3.0, base: 2.6 }],
  ['Chaney-Hale', { wall: 0x8c4c38, floors: 4, win: 1, bay: 2.6, base: 1.2, top: 1.2 }],
  ['Data Science', { wall: 0x91503a, floors: 3, win: 1, bay: 2.4, fh: 4.4, base: 1.0, top: 1.2 }],
  ['Wang Hall', { wall: ORANGE, floors: 4, win: 2, base: 0.8, top: 0.8 }],
  ['Knoy', { wall: 0x8a4b39, floors: 5, win: 2, base: 1.0 }],
  ['Armory', { wall: DEEP, floors: 3, win: 4, bay: 4.6, fh: 6, base: 1.6, top: 1.0, roof: 0x5b5f63 }],
  ['Lawson', { wall: ORANGE, floors: 4, win: 2, base: 1.0, top: 1.0 }],
  ['University Hall', { wall: 0x97503a, floors: 4, win: 4, bay: 2.8, base: 2.2, top: 1.2, roof: 0x44484e, tile: 2.2 }],
  ['Heine Pharmacy', { wall: DEEP, floors: 4, win: 2 }],
  ['Johnson Hall', { wall: RED, floors: 4, win: 1 }],
  ['Stewart Center', { ...CLASSIC, floors: 4, win: 1 }],
  ['Grissom', { ...CLASSIC, floors: 3, win: 1, bay: 3.0 }],
  ['Mathematical Sciences', { wall: 0x8f4f3b, win: 1, pil: 1, bay: 2.6 }],
  ['Beering', { wall: DEEP, win: 2 }],
  ['Parking Garage', { wall: 0xb9b2a4, trim: 0xa8a297, win: 2, base: 1.1, top: 1.1, fh: 3.1, roof: 0x8a8a88 }],
];
const STYLES = () => [...BUILDINGS.filter(m => m.style).map(m => [m.match, m.style]), ...TABLE];
export function styleFor(b) {
  if (!b.n) return null;
  for (const [key, s] of STYLES()) if (b.n.includes(key)) return { ...CAMPUS, ...s };
  return null;
}
