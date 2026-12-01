// Facade styles for campus buildings, matched by a substring of the OpenStreetMap name.
// win: 0 punched, 1 tall, 2 ribbon, 3 glass curtain wall, 4 arched. pil: limestone pilasters between bays.
// base/top: height in metres of the limestone base course and cornice. fh: floor height, bay: window spacing.
import { RED, DEEP, ORANGE, CAMPUS, CLASSIC } from './palette.js';
export { CAMPUS, CLASSIC };
// One file per building in ./buildings (style plus hand-built features); those take precedence over this table.
export const BUILDINGS = Object.values(import.meta.glob('./buildings/*.js', { eager: true })).map(m => m.default);
const TABLE = [
  ['Brown Laboratory', { wall: DEEP, floors: 5, win: 2, base: 1.2 }],
  ['Wang Hall', { wall: ORANGE, floors: 4, win: 2, base: 0.8, top: 0.8 }],
  ['Heine Pharmacy', { wall: DEEP, floors: 4, win: 2 }],
  ['Johnson Hall', { wall: RED, floors: 4, win: 1 }],
  ['Grissom', { ...CLASSIC, floors: 3, win: 1, bay: 3.0 }],
  ['Parking Garage', { wall: 0xb9b2a4, trim: 0xa8a297, win: 2, base: 1.1, top: 1.1, fh: 3.1, roof: 0x8a8a88 }],
];
const STYLES = () => [...BUILDINGS.filter(m => m.style).map(m => [m.match, m.style]), ...TABLE];
export function styleFor(b) {
  if (!b.n) return null;
  for (const [key, s] of STYLES()) if (b.n.includes(key)) return { ...CAMPUS, ...s };
  return null;
}
