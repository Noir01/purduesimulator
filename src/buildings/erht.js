// Amelia Earhart Residence Hall (1964): two eight-storey red-brick slabs (east and west) with vertical strips of
// windows over light spandrel panels and metal rooftop penthouses, joined by a low commons and dining block. The
// south front is a limestone colonnade with dark glazing; the Earhart Dining Court entrance projects from its west
// end under a flat canopy, with the bronze Amelia Earhart statue in the forecourt.
const WALL = 0x8a4636, SPAN = 0xc9c0b8, PANE = 0x46586a, ROOF = 0xd6d4cd, METAL = 0xb5b3ab, STONE = 0xd9cfb8;
const H = 25.2, FH = 2.95, LOW = 4.6, MID = 8.6, FRONT = 7;
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

export default {
  match: 'Earhart Hall',
  // the OSM outline (towers and commons together) becomes the one-storey service wings; the rest is built below
  style: { wall: WALL, trim: STONE, roof: ROOF, h: LOW, floors: 1, fh: LOW, bay: 4, win: 0, base: 0.6, top: 0.4, solid: H },
  build({ at, box, cyl, poly }) {
    const O = at(0, 0, 0, 1); // world axes
    // window strips on a long tower face at x (outward sign s): brick piers over a light panel crossed by glass bands
    const strips = (x, s, z0, n, blank = []) => {
      const len = n * 3.5, zc = z0 + len / 2;
      box(O, SPAN, 0.2, H - 1.2, len, x + s * 0.05, 0.6, zc);
      for (let f = 0; f < 8; f++) box(O, PANE, 0.3, 1.6, len, x + s * 0.05, 1.3 + f * FH, zc);
      for (let k = 0; k <= n; k++) {
        const z = z0 + k * 3.5;
        if (blank.length && z > blank[0] && z < blank[1]) continue;
        box(O, WALL, 0.5, H - 1, 2, x + s * 0.05, 0.5, z);
      }
      if (blank.length) box(O, WALL, 0.5, H - 1, blank[1] - blank[0] + 2, x + s * 0.05, 0.5, (blank[0] + blank[1]) / 2);
    };
    const tower = (x0, x1, inner) => {
      const z0 = 125.3, z1 = 195.8, xc = (x0 + x1) / 2;
      poly(WALL, rect(x0, z0, x1, z1), 0, H);
      poly(STONE, rect(x0 - 0.15, z0 - 0.15, x1 + 0.15, z1 + 0.15), H, 0.3);
      poly(ROOF, rect(x0 + 0.4, z0 + 0.4, x1 - 0.4, z1 - 0.4), H + 0.3, 0.08);
      poly(METAL, rect(xc - 3.3, 153, xc + 3.3, 177), H, 4.5); // lift and plant penthouse
      strips(inner > 0 ? x0 : x1, -inner, 127.5, 19);
      strips(inner > 0 ? x1 : x0, inner, 127.5, 19, [141.5, 162.5]); // blank core above the commons
      for (const [z, s] of [[z0, -1], [z1, 1]]) box(O, PANE, 1.4, H - 4, 0.3, xc, 3, z + s * 0.05); // stair windows in the ends
    };
    tower(-966, -953.1, 1);
    tower(-892, -879.4, -1);

    // commons: two-storey band between the towers with a raised centre block and penthouse
    poly(WALL, rect(-953.2, 157.5, -891.9, 173.6), 0, MID);
    poly(WALL, rect(-931.6, 133.2, -912.6, 157.6), 0, MID);
    poly(ROOF, [[-952.8, 157.9], [-932, 157.9], [-932, 133.6], [-913, 133.6], [-913, 157.9], [-892.3, 157.9], [-892.3, 173.6], [-952.8, 173.6]], MID, 0.1);
    poly(METAL, rect(-925, 137, -918.7, 167), MID, 3.4);
    // south front: brick ends and the recessed colonnade bay
    poly(WALL, [[-953.2, 173.5], [-891.9, 173.5], [-891.9, 184.1], [-903.1, 184.1], [-903.1, 185.4], [-941.9, 185.4], [-941.9, 184.5], [-953.2, 184.5]], 0, FRONT);
    poly(ROOF, rect(-952.8, 173.6, -892.3, 183.9), FRONT, 0.1);
    const S = at(-918.2, 185.4, 0, 1); // colonnade: x -933.2 .. -903.2
    box(S, 0xcfc6b4, 30, 2.5, 0.3, 0, 0.5, 0.1);
    box(S, PANE, 30, 3.2, 0.3, 0, 3, 0.1);
    for (let i = 0; i <= 9; i++) box(S, STONE, 0.75, FRONT, 0.8, -15 + i * 30 / 9, 0, 0.35);
    box(S, STONE, 31.4, 0.9, 1.6, 0, FRONT - 0.6, 0.3);

    // Earhart Dining Court entrance pavilion: limestone piers, glazing on both levels, flat canopy on round columns
    const D = at(-937.6, 190.5, 0, 1);
    box(D, STONE, 8.2, FRONT, 5.4, 0, 0, -2.6);
    box(D, PANE, 6.6, 2.7, 0.3, 0, 0, 0.05);
    box(D, PANE, 6.6, 2.4, 0.3, 0, 4, 0.05);
    for (const x of [-1.1, 1.1]) box(D, STONE, 0.5, 2.6, 0.5, x, 3.9, 0.1);
    box(D, STONE, 9.6, 0.55, 3.4, 0, 3.05, 1.4);
    box(D, STONE, 9, 0.5, 6.2, 0, FRONT, -2.4);
    for (const x of [-4.2, 4.2]) cyl(D, STONE, 0.4, 3.05, x, 0, 2.5);
    // residence entrance beside it: lower canopy on limestone fins, towards the west tower
    const R = at(-947.5, 184.5, 0, 1);
    box(R, STONE, 11.4, 0.5, 3.6, 0, 3.6, 1.6);
    for (let i = 0; i < 4; i++) box(R, STONE, 0.5, 3.6, 2.2, -4.6 + i * 2.6, 0, 1.8);
    box(R, PANE, 9, 3, 0.3, 0, 0.3, 0.1);
    // Amelia Earhart statue holding a propeller, on a round limestone pedestal in the forecourt
    cyl(D, STONE, 1, 0.9, 0, 0, 5);
    box(D, 0x3a2f28, 0.5, 1.9, 0.4, 0.1, 0.9, 5);
    box(D, 0x3a2f28, 0.14, 2.3, 0.14, -0.35, 0.9, 5);
  },
};
