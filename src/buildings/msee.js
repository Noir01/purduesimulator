// Materials Science and Electrical Engineering (1988): long three-storey brick block closing the north-east end of the
// Engineering Mall. Hipped red-tile roof with deep eaves, limestone belt courses, a two-storey arched glass entrance
// facing the fountain and Hovde, banners over the Northwestern Avenue entrance, glass skywalk to Electrical Engineering.
const TILE = 0x9c4b36, DARK = 0x1f2a33, SOFFIT = 0x5a4a40, NAVY = 0x23262d;
export default {
  match: 'Materials Science and Electrical',
  style: { wall: 0x8e4d3a, roof: TILE, h: 16.5, floors: 3, base: 0.8, top: 1.0, bay: 4.2, tile: 6 },
  build({ at, box, prism, poly, LIME, GLASS, BRICK, STEP }) {
    // footprint corners (west, south, east, north), long axis u, short axis v
    const W = [81.1, -245.9], S = [128.9, -187.9], E = [156.2, -210], N = [108.3, -268], u = [0.636, 0.772], v = [0.772, -0.636];
    const ring = e => [[W, -1, -1], [S, 1, -1], [E, 1, 1], [N, -1, 1]].map(([p, a, b]) => [p[0] + e * (a * u[0] + b * v[0]), p[1] + e * (a * u[1] + b * v[1])]);
    for (const y of [5.5, 10.4]) poly(LIME, ring(0.18), y, 0.4); // belt courses at the floor lines
    poly(SOFFIT, ring(1.5), 16.2, 0.25); // overhanging eaves
    poly(TILE, ring(1.5), 16.45, 0.2);

    // mall entrance (south-west face, on the Hovde / fountain axis)
    const o = at(105, -216.9, -0.772, 0.636);
    const arc = r => Array.from({ length: 19 }, (_, i) => [r * Math.cos(Math.PI * i / 18), r * Math.sin(Math.PI * i / 18)]);
    box(o, DARK, 10.6, 5.2, 0.3, 0, 0, 0.1);
    for (const x of [-5.3, -1.8, 1.8, 5.3]) box(o, LIME, 0.8, 5.2, 0.7, x, 0, 0.25);
    box(o, LIME, 12, 0.7, 0.8, 0, 5.2, 0.25);
    prism(o, LIME, arc(5.3), 0.4, 0, 5.9, 0);
    prism(o, GLASS, arc(4.6), 0.55, 0, 5.9, 0);
    for (const r of [0, 1]) box(o, LIME, r ? 0.25 : 9.2, r ? 4.6 : 0.25, 0.65, 0, r ? 5.9 : 7.9, 0); // mullions
    for (const x of [-8.2, 8.2]) { box(o, DARK, 2.6, 4.2, 0.25, x, 6, 0.05); box(o, LIME, 3, 0.3, 0.4, x, 5.9, 0.1); }
    for (let i = 0; i < 2; i++) box(o, STEP, 14 + i * 1.2, 0.2, 1.6 + i * 0.6, 0, 0.2 - i * 0.2, 1 + i * 0.3);

    // Northwestern Avenue side: recessed entrance under a canopy, banners along the ground floor
    const n = at(132.25, -239, 0.772, -0.636);
    box(n, DARK, 9, 4.2, 0.3, 0, 0, 0.1);
    box(n, LIME, 10.4, 0.5, 2.6, 0, 4.2, 1.2);
    for (const x of [-4.8, 4.8]) box(n, BRICK, 0.9, 4.2, 0.9, x, 0, 2);
    for (const x of [-21, 21]) box(n, NAVY, 22, 2.4, 0.2, x, 2.4, 0.1);

    // second-floor glass skywalk to Electrical Engineering, wrapped around the unnamed OSM footprint of the link
    const b = at(150.2, -205.2, 0.643, 0.766);
    box(b, DARK, 3.8, 5.3, 16.1, 0, 0, 8.1);
    box(b, GLASS, 4, 4.3, 16.1, 0, 5.7, 8.1);
    for (const y of [5.3, 10]) box(b, LIME, 4.4, 0.4, 16.1, 0, y, 8.1);
    for (const z of [5.4, 10.8]) box(b, BRICK, 4.2, 5.3, 1.1, 0, 0, z);
  },
};
