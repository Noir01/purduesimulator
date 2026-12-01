// Jerry S. Rawls Hall: four-storey limestone block on State and Grant. Entrance tower at the north-west corner, glass
// curtain-wall bay on the Grant Street (west) end, a swept-up metal roof over the glazed atrium penthouse, and the
// fourth-floor glass skywalk across Grant Street to Krannert.
export default {
  match: 'Rawls Hall',
  style: { wall: 0xcbbfa8, trim: 0xd9cfb8, roof: 0x8f9293, h: 20, floors: 4, fh: 4.6, bay: 3.4, win: 1, base: 4.4, top: 0.8 },
  build({ at, box, prism, LIME, GLASS }) {
    const W = at(0, 0, 0, 1); // world axes: +x east, +z south
    const METAL = 0xb9bcbd, FRAME = 0x73827e, DARK = 0x1f2a33;

    // atrium penthouse: glass under a curved roof that rises from the middle of the block to a prow over Grant Street
    const N = 10, x0 = 366, x1 = 320.5, top = t => 20.6 + 9.6 * Math.sin(t * Math.PI * 0.56);
    const arc = [...Array(N + 1)].map((_, i) => [x0 + (x1 - x0) * i / N, top(i / N)]);
    prism(W, METAL, [...arc, ...arc.map(([x, y]) => [x, y - 0.7]).reverse()], 21, 0, 0, 380);
    const under = arc.filter(([x]) => x > 325).map(([x, y]) => [x, y - 0.6]);
    prism(W, GLASS, [[x0, 20], ...under, [324.6, top(0.9) - 0.6], [324.6, 20]], 16.4, 0, 0, 382.3);
    for (const [y, xe] of [[22.4, 358], [24.8, 351], [27.2, 342.5]]) box(W, FRAME, xe - 324.4, 0.25, 16.8, (xe + 324.4) / 2, y, 390.5);

    // glass bay wrapping the north-west corner of the west wing, full height
    box(W, GLASS, 5, 15.8, 8, 325.3, 4.4, 385.5);
    for (let y = 4.4; y < 20.5; y += 2.3) box(W, FRAME, 5.3, 0.3, 8.3, 325.3, y, 385.5);
    // blank banded limestone wall south of the bay, with a louvre at its foot
    for (const y of [6.6, 11.2, 15.8]) box(W, 0xa89d88, 0.2, 0.25, 11.4, 323.8, y, 395.2);
    box(W, 0x8d8f8c, 0.25, 3, 3.4, 323.85, 0.6, 391.6);

    // skywalk to Krannert at the fourth floor
    box(W, GLASS, 21.6, 3.6, 3.8, 313, 13.4, 396.4);
    box(W, 0xa9aca6, 21.6, 0.9, 4.4, 313, 12.5, 396.4);
    box(W, 0xa9aca6, 21.6, 0.7, 4.4, 313, 17, 396.4);

    // entrance tower: west face of the corner block, recessed glazing over a canopy
    box(W, DARK, 0.3, 19, 4.4, 332.25, 0, 379);
    for (const y of [8.6, 13.2, 17.8]) box(W, FRAME, 0.5, 1.4, 4.4, 332.2, y, 379);
    box(W, FRAME, 2.6, 0.45, 5.4, 331.2, 4, 379);
    box(W, LIME, 9, 1.2, 7, 336.6, 20, 379.2);
    // stacked glass bays on the State Street face beside the corner
    box(W, GLASS, 3.4, 14.6, 1, 335.4, 4.6, 375.4);
    for (const y of [4.4, 9, 13.6, 18.2]) box(W, FRAME, 3.7, 1.1, 1.3, 335.4, y, 375.4);
    // glazed ground-floor openings along State Street
    for (let x = 342; x < 386; x += 5.2) box(W, DARK, 3.6, 3.4, 0.3, x, 0.3, 375.25);
  },
};
