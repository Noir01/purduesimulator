// Wiley Dining Court: one-storey red brick dining hall with limestone bands under a cross of shingled gable roofs.
// West front: parapet gable above a shallow curved limestone-and-glass bow, doors in the set-back bays either side.
// North and south transept ends: parapet gables with a large three-light arched window. Flat-roofed kitchen to the east.
const WALL = 0x9a4f3c, SHINGLE = 0x4d4947, PANE = 0x2f3d47, DOOR = 0x1f2a33, H = 6.4, SLOPE = 0.5;
export default {
  match: 'Wiley Dining',
  style: { wall: WALL, roof: 0x8d8a84, h: H, floors: 1, fh: 5.4, win: 1, bay: 4.4, base: 1.0, top: 0.9 },
  build({ at, box, prism, poly, LIME }) {
    const tri = (a, r) => [[-a, 0], [a, 0], [0, r]];
    // parapet gable end at frame o: limestone coping and kneelers, brick face
    const gable = (o, a) => {
      prism(o, LIME, tri(a + 0.5, (a + 0.5) * SLOPE + 0.5), 0.7, 0, H, -0.35);
      prism(o, WALL, tri(a - 0.7, (a - 0.7) * SLOPE), 0.2, 0, H, 0.3);
      for (const s of [-1, 1]) box(o, LIME, 1.6, 1.3, 0.9, s * a, H - 0.2, 0);
      box(o, LIME, 0.8, 1.4, 0.9, 0, H + a * SLOPE + 0.2, 0);
    };
    // roofs: nave from the west gable to the transept, transept across the full depth
    const AW = 13.2, AT = 11.2, xt = -575.6, zc = -138.4;
    const w = at(-604, zc, -1, 0), n = at(xt, -161.2, 0, -1), s = at(xt, -115.6, 0, 1);
    prism(w, SHINGLE, tri(AW, AW * SLOPE), 28.2, 0, H, -28.4);
    prism(n, SHINGLE, tri(AT, AT * SLOPE), 45.2, 0, H, -45.4);
    gable(w, AW); gable(n, AT); gable(s, AT);
    box(w, LIME, 1.5, 2.8, 0.25, 0, H + 1.6, 0.5); // plaque in the west gable
    box(w, LIME, 4.6, 0.35, 0.25, 0, H + 2.8, 0.5);

    // west bow: glass between limestone piers under a deep curved limestone band
    const cx = -581.2, cz = -137.3, arc = (r, y0, h, hex) => {
      const pts = [];
      for (let i = 0; i <= 10; i++) { const t = (i / 10 - 0.5) * 0.69; pts.push([cx - r * Math.cos(t), cz + r * Math.sin(t)]); }
      poly(hex, pts, y0, h);
    };
    arc(25.5, 1.0, 3.4, PANE); arc(25.75, 4.4, 2.7, LIME); arc(25.7, 0, 1.0, LIME);
    for (let i = 0; i <= 5; i++) {
      const t = (i / 5 - 0.5) * 0.66;
      box(at(cx - 25.5 * Math.cos(t), cz + 25.5 * Math.sin(t), -Math.cos(t), Math.sin(t)), LIME, 0.9, 3.4, 0.5, 0, 1.0, 0);
    }
    // entrances in the set-back bays beside the bow
    for (const z of [-152.7, -122.7]) {
      const d = at(-599.6, z, -1, 0);
      box(d, LIME, 3.3, 4.6, 0.3, 0, 0, 0); box(d, DOOR, 2.6, 3.0, 0.3, 0, 0, 0.15); box(d, PANE, 2.6, 1.0, 0.3, 0, 3.2, 0.15);
    }

    // transept ends: limestone arch around three tall lights
    const arch = (hw, y0, spring, rise) => {
      const p = [[-hw, y0], [hw, y0]];
      for (let i = 0; i <= 12; i++) { const t = Math.PI * i / 12; p.push([hw * Math.cos(t), spring + rise * Math.sin(t)]); }
      return p;
    };
    for (const o of [at(xt, -161.7, 0, -1), at(xt, -115.1, 0, 1)]) {
      prism(o, LIME, arch(6.3, 0.6, 4.4, 3.9), 0.3, 0, 0, 0);
      prism(o, PANE, arch(5.7, 1.2, 4.4, 3.3), 0.3, 0, 0, 0.12);
      for (const u of [-2.1, 2.1]) box(o, WALL, 1.0, 6.2, 0.4, u, 1.2, 0.3);
    }
    // rooftop plant over the kitchen
    box(at(-548, -139, 0, 1), 0x8a8d90, 11, 1.9, 6, 0, H, 0);
    box(at(-539, -146, 0, 1), 0x7d8185, 4, 1.5, 4, 0, H, 0);
  },
};
