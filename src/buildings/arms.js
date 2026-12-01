// Neil Armstrong Hall of Engineering: brick with ribbon windows, glass atrium at the east corner under a swept-up copper roof.
export default {
  match: 'Armstrong Hall',
  style: { wall: 0x9a5840, floors: 3, win: 2, base: 0.8, top: 1.6, fh: 4.6, roof: 0x5a3a30 },
  build({ poly, tris, GLASS, COPPER }) {
    const tip = [[-17, -427], [2, -401], [4, -398], [-3, -396], [-27, -377]]; // footprint corner, pushed out past the brick
    poly(GLASS, tip.map(([x, z]) => [-9 + (x + 9) * 1.05, -400 + (z + 400) * 1.05]), 0, 15);
    const A = [-44.8, 17, -384.6], B = [-18.4, 17, -369.8], C = [-22, 17.5, -425], T = [6.4, 29, -406.2];
    tris(COPPER, [A, B, T, A, T, C]);
  },
};
