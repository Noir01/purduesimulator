// Purdue Armory: two-storey brick head house on the south (gabled centre pavilion, limestone arched entrance under a
// balcony, Freedom Square piers and flagpole out front) and a long gabled drill hall behind it with a ridge skylight
// monitor and a big arched window in the north gable.
const TILE = 0x9c4b36, DARK = 0x1f2a33, METAL = 0xb4b8bb;
// window/door outline in the facade plane: straight sides up to `h`, then an arch rising `r`
const arch = (w, h, r) => [[-w / 2, 0], [w / 2, 0], ...Array.from({ length: 13 }, (_, i) => [Math.cos(i * Math.PI / 12) * w / 2, h + Math.sin(i * Math.PI / 12) * r])];

export default {
  match: 'Armory',
  style: { wall: 0x8a4636, h: 10.5, floors: 2, win: 4, bay: 4.25, base: 1.4, top: 0.9, roof: 0x6a6d70 },
  build({ at, box, cyl, prism, tris, LIME, GLASS, BRICK }) {
    const W = 0x8a4636;
    const o = at(-187, -37, 0, 1); // centre of the south front; local +x east, +z south, so the hall runs to z = -88.7
    // head house: raised parapet over the south 13 m
    box(o, W, 52, 1.6, 13.4, 0, 10.5, -6.5);
    box(o, LIME, 52.4, 0.35, 13.8, 0, 12.1, -6.5);
    box(o, 0x6a6d70, 51, 0.2, 12.4, 0, 12.3, -6.5);
    // centre pavilion with gable
    box(o, W, 14, 12.1, 1.2, 0, 0, 0.3);
    box(o, LIME, 14.2, 1.3, 1.3, 0, 0, 0.3);
    box(o, LIME, 14.3, 0.4, 1.4, 0, 12.1, 0.3);
    prism(o, LIME, [[-7.6, 0], [7.6, 0], [0, 3.9]], 1.0, 0, 12.5, -0.3);
    prism(o, W, [[-6.7, 0], [6.7, 0], [0, 3.3]], 1.0, 0, 12.5, -0.1);
    // arched limestone entrance, balcony and arched window above it
    prism(o, LIME, arch(5.4, 3.2, 1.6), 0.5, 0, 0, 0.9);
    prism(o, DARK, arch(3.8, 2.6, 1.5), 0.2, 0, 0, 1.3);
    box(o, LIME, 6.4, 0.3, 1.5, 0, 5.3, 1.5);
    box(o, DARK, 6.2, 1.0, 1.3, 0, 5.6, 1.5);
    prism(o, LIME, arch(3.4, 2.5, 0.9), 0.2, 0, 5.6, 0.9);
    prism(o, GLASS, arch(2.8, 2.3, 0.8), 0.2, 0, 5.8, 1.0);
    for (const x of [-4.9, 4.9]) {
      box(o, LIME, 2.6, 0.3, 0.2, x, 1.9, 0.9);
      box(o, GLASS, 2.2, 2.4, 0.2, x, 2.2, 0.85);
      prism(o, LIME, arch(2.6, 2.4, 0.7), 0.2, x, 6.0, 0.8);
      prism(o, GLASS, arch(2.2, 2.2, 0.6), 0.2, x, 6.2, 0.9);
    }
    // Freedom Square: brick piers either side of the walk, flagpole on its plinth
    for (const x of [-3.4, 3.4]) { box(o, LIME, 2, 0.7, 2, x, 0, 24); box(o, BRICK, 1.7, 1.9, 1.7, x, 0.7, 24); box(o, LIME, 1.9, 0.5, 1.9, x, 2.6, 24); }
    box(o, LIME, 1.6, 0.9, 1.6, 0, 0, 11); cyl(o, METAL, 0.09, 13, 0, 0.9, 11);

    // drill hall: gable roof from the eaves (10.5 m) to a 21 m ridge, x/z in world metres
    const x0 = -213, x1 = -161, xm = -187, zs = -50, zn = -125.9, e = 10.5, r = 21;
    tris(TILE, [[x0, e, zs], [xm, r, zs], [xm, r, zn], [x0, e, zs], [xm, r, zn], [x0, e, zn],
      [x1, e, zs], [xm, r, zn], [xm, r, zs], [x1, e, zs], [x1, e, zn], [xm, r, zn]]);
    prism(o, W, [[-25.7, 0], [25.7, 0], [0, 10.4]], 0.6, 0, 10.5, -13.4); // south gable wall above the head house
    // ridge skylight monitor
    box(o, METAL, 12, 3.2, 68, 0, 18.3, -51);
    box(o, GLASS, 12.2, 1.2, 66, 0, 19.9, -51);
    prism(o, METAL, [[-6.5, 0], [6.5, 0], [0, 1.3]], 69, 0, 21.5, -85.5);
    // north gable: limestone coping, stepped top, big arched window
    const n = at(-187, -125.7, 0, -1);
    const gable = (w, h) => [[-w, 0], [w, 0], [w, 1.2], [1.6, h], [1.6, h + 0.9], [-1.6, h + 0.9], [-1.6, h], [-w, 1.2]];
    prism(n, LIME, gable(26.4, 12.1), 0.7, 0, 10.5, -0.6);
    prism(n, W, gable(25.8, 11.4), 0.7, 0, 10.5, -0.4);
    prism(n, LIME, arch(15.6, 1.6, 6.6), 0.3, 0, 9.4, 0.1);
    prism(n, GLASS, arch(14.2, 1.4, 6.0), 0.3, 0, 10, 0.2);
    // east side entrance vestibules (footprint notches at z = -88 and -105)
    const ea = at(-161.6, -96.5, 1, 0);
    for (const x of [-8.2, 8.2]) { box(ea, W, 5, 4.4, 3, x, 0, 1.4); box(ea, LIME, 5.3, 0.35, 3.3, x, 4.4, 1.4); box(ea, DARK, 1.8, 2.6, 0.2, x, 0, 2.85); }
  },
};
