// Shared facade colours and presets. Kept apart from styles.js so building modules can import them without a cycle.
export const LIME = 0xd9cfb8, RED = 0x8c4a36, DEEP = 0x7c3f30, ORANGE = 0xa35f40, SLATE = 0x4a4d52;
export const CAMPUS = { trim: LIME, roof: SLATE, base: 1.3, top: 0.9, win: 0, pil: 0, fh: 3.9, bay: 3.3 };
const TILE = 0x9c4b36;
// Collegiate red brick with limestone trim and a red clay-tile hipped roof (Hovde, Physics, EE, ME, ...).
export const CLASSIC = { wall: RED, roof: TILE, tile: 2.6, base: 1.8, top: 1.0 };
