// Beering Hall of Liberal Arts and Education: three-storey classroom block with a red hipped roof along University Street,
// a seven-storey office slab running east from it (tall glass strips facing Founders Park), a square hip-roofed tower at the
// slab's west end, a rounded east end under a glazed drum, and a low round lecture hall in the angle between them.
// The OSM footprint is the union of all of these, so it is extruded at the classroom height and the slab is built here.
const WALL = 0x8e4936, TILE = 0x9c4b36, DARK = 0x27343f, FLAT = 0x5d6064, CONC = 0xcfc6b0;
const N = 169.6, S = 189.2, E = -130.6, R = 7; // slab faces (just outside the footprint walls) and corner radius
// slab outline grown by d: straight north face, rounded south-east corner
const slab = d => {
  const p = [[-197, N - d], [E + d, N - d]];
  for (let i = 0; i <= 6; i++) { const a = i * Math.PI / 12; p.push([E - R + (R + d) * Math.cos(a), S - R + (R + d) * Math.sin(a)]); }
  return [...p, [-197, S + d]];
};
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

export default {
  match: 'Beering',
  style: { wall: WALL, h: 13, floors: 3, bay: 3.4, base: 1.6, top: 0.9, roof: 0xcbc6ba },
  build({ at, box, cyl, poly, tris, LIME, GLASS }) {
    // hipped roof with a flat deck: eaves rectangle at y, sloping in by `inset` while rising `rise`
    const hip = (x0, z0, x1, z1, y, inset, rise, deck) => {
      const o = [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]];
      const t = [[x0 + inset, y + rise, z0 + inset], [x1 - inset, y + rise, z0 + inset], [x1 - inset, y + rise, z1 - inset], [x0 + inset, y + rise, z1 - inset]];
      for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; tris(TILE, [o[j], o[i], t[i], o[j], t[i], t[j]]); }
      tris(deck, [t[1], t[0], t[3], t[1], t[3], t[2]]);
    };

    // classroom block roof
    hip(-207, 150.5, -176.3, 226.7, 13, 7, 4.3, FLAT);

    // office slab
    poly(WALL, slab(0), 0, 29);
    poly(LIME, slab(0.2), 0, 1.4);
    for (const y of [4.8, 22.2, 28.5]) poly(LIME, slab(0.18), y, 0.5);
    poly(FLAT, slab(-0.6), 29, 0.15);
    const s = at(0, S, 0, 1), n = at(0, N, 0, -1); // south face: local x = world x; north face: local x = -world x
    for (let i = 0; i < 6; i++) {
      const x = -174.6 + i * 6.5;
      box(s, DARK, 3.3, 15.4, 0.3, x, 6.4, 0);
      for (const y of [23.4, 26]) box(s, DARK, 2.3, 1.8, 0.3, x, y, 0);
    }
    for (let f = 0; f < 6; f++) for (let i = 0; i < 8; i++) box(n, DARK, 2.2, 1.9, 0.3, 137 + i * 5.2, 6.4 + f * 3.55, 0);
    // rounded east end: punched windows following the curve, then the glazed drum on top
    const cx = E - R, cz = S - R;
    for (const a of [0.26, 0.79, 1.31]) {
      const c = at(cx + R * Math.cos(a), cz + R * Math.sin(a), Math.cos(a), Math.sin(a));
      for (let f = 0; f < 6; f++) box(c, DARK, 1.7, 1.9, 0.3, 0, 6.4 + f * 3.55, 0);
    }
    const e = at(E, 175.5, 1, 0);
    for (let f = 0; f < 6; f++) box(e, DARK, 1.9, 1.9, 0.3, 0, 6.4 + f * 3.55, 0);
    const d = at(cx - 0.6, cz - 0.6, 0, 1);
    cyl(d, LIME, 4.6, 0.6, 0, 29, 0);
    cyl(d, GLASS, 4.0, 3.2, 0, 29.6, 0);
    for (let i = 0; i < 12; i++) cyl(d, LIME, 0.22, 3.2, 4.15 * Math.cos(i * Math.PI / 6 + 0.26), 29.6, 4.15 * Math.sin(i * Math.PI / 6 + 0.26));
    cyl(d, LIME, 4.8, 0.8, 0, 32.8, 0);
    cyl(d, 0xb9bcbd, 3.9, 0.5, 0, 33.6, 0);

    // west tower: limestone stripes, glazed top storey under a red hipped roof with wide eaves
    const T = [-198.4, 167.2, -177.6, 191.6];
    poly(WALL, rect(...T), 0, 30);
    poly(LIME, rect(T[0] - 0.2, T[1] - 0.2, T[2] + 0.2, T[3] + 0.2), 29.5, 0.5);
    poly(DARK, rect(T[0] + 0.5, T[1] + 0.5, T[2] - 0.5, T[3] - 0.5), 30, 2.4);
    poly(LIME, rect(T[0] - 1.2, T[1] - 1.2, T[2] + 1.2, T[3] + 1.2), 32.4, 0.5);
    hip(T[0] - 1.4, T[1] - 1.4, T[2] + 1.4, T[3] + 1.4, 32.9, 9.5, 4.6, TILE);
    for (const [o, w] of [[at(-188, T[3], 0, 1), 20.8], [at(-188, T[1], 0, -1), 20.8], [at(T[0], 179.4, -1, 0), 24.4]]) {
      for (const k of [-1, 1]) {
        box(o, LIME, 0.5, 16, 0.3, k * (w / 2 - 5.2), 13.5, 0);
        box(o, LIME, 0.5, 16, 0.3, k * 1.6, 13.5, 0);
        for (let f = 0; f < 4; f++) box(o, DARK, 2.2, 2.2, 0.3, k * (w / 4 - 1.8), 14.6 + f * 3.55, 0);
      }
      box(o, LIME, w + 0.3, 0.5, 0.3, 0, 22.2, 0);
    }

    // round lecture hall: flared concrete fascia and a limestone band around the curved wall
    const hall = [[-165.2, 189.4], [-165.2, 197.6], [-162.6, 199.9], [-160.7, 203], [-159.5, 205.9], [-159.1, 209.6], [-159.6, 213], [-160.5, 216.2], [-162.4, 219.4], [-164.6, 221.6], [-167.2, 223.3], [-171.2, 224.8], [-176.5, 224.8], [-176.5, 189.4]];
    const grow = k => hall.map(([x, z]) => [-175.8 + (x + 175.8) * k, 210.5 + (z - 210.5) * k]);
    poly(CONC, grow(1.035), 10.3, 3);
    poly(LIME, grow(1.012), 5.2, 0.5);

    // entrances: limestone canopies on the south and north ends of the classroom block and beside the lecture hall
    for (const o of [at(-186, 226.1, 0, 1), at(-182, 151.1, 0, -1), at(-165.2, 193.4, 1, 0)]) {
      box(o, LIME, 7, 4.6, 0.5, 0, 0, 0);
      box(o, DARK, 3.4, 3, 0.3, 0, 0, 0.2);
      for (const k of [-1, 1]) box(o, LIME, 0.8, 3.6, 0.8, k * 2.9, 0, 2.6);
      box(o, LIME, 7.4, 0.9, 3.6, 0, 3.6, 1.6);
    }
  },
};
