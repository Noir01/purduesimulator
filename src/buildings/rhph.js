// Robert E. Heine Pharmacy Building (1970): five-storey red-brick block set diagonally to the campus grid, windowless
// except for narrow full-height window slits with a limestone panel near the top, under a plain concrete coping.
// Limestone arcades of round arches mark the entrances (north-east end, south-east side). Lower wings on the west
// and south-west; the south-west one sits in a concave curve of the main block.
const WALL = 0x8c4a36, STONE = 0xd2c9b4, DARK = 0x33485a, ROOF = 0x55585c;
const TALL = 18.5, COPE = 17.6, ARC = 6.2; // roof and coping heights of the main block, height of the arcades

// offset a polygon outwards by d (negative: inwards)
const grow = (p, d) => {
  let a = 0; const n = p.length;
  for (let i = 0; i < n; i++) { const q = p[(i + 1) % n]; a += p[i][0] * q[1] - q[0] * p[i][1]; }
  const s = a > 0 ? 1 : -1, en = i => { const q = p[(i + 1) % n], x = q[0] - p[i][0], z = q[1] - p[i][1], l = Math.hypot(x, z); return [z / l * s, -x / l * s]; };
  return p.map((v, i) => { const e = en((i + n - 1) % n), f = en(i), k = d / Math.max(0.5, 1 + e[0] * f[0] + e[1] * f[1]); return [v[0] + (e[0] + f[0]) * k, v[1] + (e[1] + f[1]) * k]; });
};
// arcade elevation as one outline: n round arches between piers, open to the ground
const arcade = (w, n, pier = 0.45) => {
  const span = (w - (n + 1) * pier) / n, r = span / 2, spring = ARC - 0.9 - r, pts = [[-w / 2, 0], [-w / 2, ARC], [w / 2, ARC], [w / 2, 0]];
  for (let i = n - 1; i >= 0; i--) {
    const cx = -w / 2 + pier + r + i * (span + pier);
    pts.push([cx + r, 0]);
    for (let k = 0; k <= 8; k++) pts.push([cx + r * Math.cos(Math.PI * k / 8), spring + r * Math.sin(Math.PI * k / 8)]);
    pts.push([cx - r, 0]);
  }
  return pts;
};
// limestone string course with a raised panel at every slit, as one outline
const course = (half, xs) => {
  const pts = [[-half, 13.9], [half, 13.9], [half, 14.1]];
  for (const x of [...xs].sort((a, b) => b - a)) pts.push([x + 0.5, 14.1], [x + 0.5, 15.6], [x - 0.5, 15.6], [x - 0.5, 14.1]);
  return [...pts, [-half, 14.1]];
};

export default {
  match: 'Heine Pharmacy',
  // the footprint is only a paving-height plinth (it shows as the arcade floors); the volumes are built below
  style: { wall: 0xbdb6a8, trim: 0xbdb6a8, roof: 0xbdb6a8, h: 0.4, floors: 1, base: 0, top: 0, solid: TALL },
  build({ at, box, prism, poly }) {
    const main = [[-185.3, -285.7], [-171.7, -285.7], [-147.3, -306], [-126, -280.6], [-162.3, -250.4],
      [-164.2, -253], [-166.5, -254.9], [-169.4, -255.8], [-172.6, -256], [-185.3, -256]];
    const west = [[-196.1, -285], [-185.3, -285], [-185.3, -249.8], [-196.1, -249.8]];
    const south = [[-188.3, -257], [-188.3, -242.7], [-176.9, -242.6], [-174.9, -242.2], [-173, -241.1], [-170.9, -238.9],
      [-160.1, -247.9], [-162.3, -250.4], [-166.5, -256.5]];
    poly(WALL, grow(main, 0.05), 0, COPE); poly(STONE, grow(main, 0.25), COPE, TALL - COPE); poly(ROOF, grow(main, -0.5), TALL, 0.15);
    poly(WALL, grow(west, 0.05), 0, 7.7); poly(STONE, grow(west, 0.2), 7.7, 0.5); poly(ROOF, grow(west, -0.4), 8.2, 0.1);
    poly(WALL, grow(south, 0.05), 0, 8.9); poly(STONE, grow(south, 0.2), 8.9, 0.5); poly(ROOF, grow(south, -0.4), 9.4, 0.1);

    // slit windows; `low` ones run down to the ground, the rest stop above an arcade or a wing roof
    const slits = (o, xs, y0, low = []) => { for (const x of xs) { const y = low.includes(x) ? 1 : y0; box(o, DARK, 0.8, 17 - y, 0.3, x, y, 0.05); } };
    const bands = (o, half, xs) => { prism(o, STONE, course(half, xs), 0.3, 0, 0, 0); box(o, STONE, 2 * half, 0.2, 0.25, 0, 15.5, 0.1); };
    const ne = at(-136.65, -293.3, 0.767, -0.643), se = at(-144.2, -265.5, 0.64, 0.769), nw = at(-159.5, -295.85, -0.64, -0.769);
    const xne = [-7.5, -4.5, -1.5, 1.5, 4.5, 7.5], xse = [-11, -6.8, -2.6, 1.6, 5.8, 10, 14.2, 18.4], xnw = [-10.5, -6.3, -2.1, 2.1, 6.3, 10.5];
    slits(ne, xne, ARC + 0.4, [-7.5, 7.5]); bands(ne, 16.5, xne);
    slits(se, xse, 1); bands(se, 23.6, xse);
    slits(nw, xnw, 1); bands(nw, 15.8, xnw);
    slits(at(-185.3, -270.6, -1, 0), [-7.4, 0, 7.4], 9.6);
    for (const [x, z] of [[-164.2, -253], [-166.5, -254.9], [-169.4, -255.8]]) box(at(x, z, -0.478, 0.878), DARK, 0.8, 6.8, 0.3, 0, 10.2, 0);
    box(ne, 0x9a9289, 9, 2.3, 6, -1, TALL, -8); // mechanical penthouse

    // entrance arcades stand on the footprint's projections: five arches on the north-east end, four on the south-east
    const porch = (o, w, n, d, sides) => {
      prism(o, STONE, arcade(w, n), 0.5, 0, 0, d - 0.5);
      box(o, STONE, w - 0.2, 0.4, d - 0.4, 0, ARC - 0.4, (d - 0.5) / 2);
      box(o, DARK, n > 4 ? 5.6 : 3.8, 2.7, 0.2, 0, 0.4, 0.1);
      for (const s of sides) box(o, STONE, 0.5, ARC, d - 0.5, s * (w - 0.5) / 2, 0, (d - 0.5) / 2);
    };
    porch(ne, 11.4, 5, 2.5, [-1, 1]);
    porch(at(-158.8, -253.3, 0.64, 0.769), 9.2, 4, 2.1, [1]);

    // lower wings: tall windows on the south-west wing, entrance canopy on the west wing, service dock on the north
    for (const x of [-3.4, 0, 3.4]) { box(at(-182.6, -242.65, 0, 1), DARK, 1.2, 5.2, 0.3, x, 2.2, 0); box(at(-165.5, -243.4, 0.64, 0.769), DARK, 1.2, 5.2, 0.3, x * 1.2, 2.2, 0); }
    const w = at(-196.1, -267.5, -1, 0);
    box(w, STONE, 5, 0.4, 2.6, 0, 3, 1.3); box(w, DARK, 3.4, 2.6, 0.2, 0, 0.4, 0.1);
    box(at(-180, -285.7, 0, -1), 0xa39d92, 17, 2.8, 3, 0, 0, 1.5);
  },
};
