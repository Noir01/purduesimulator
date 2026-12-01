// Martin C. Jischke Hall of Biomedical Engineering: grey metal panels with punched windows, green glass curtain
// walls over a brick ground floor, tall brick piers. West entrance pier, curved west wall, 2020 east wing with a
// glass corner bay at the south-east.
const PANEL = 0xc6c9cb, GLAZE = 0x62999b, DARK = 0x263842, MECH = 0xa4a8ab;
export default {
  match: 'Jischke',
  style: { wall: PANEL, trim: 0xdfe1e2, roof: 0x8f9396, h: 15, floors: 3, win: 0, bay: 4.2, base: 0.5, top: 0.7 },
  build({ at, box, poly, BRICK }) {
    // west entrance block (faces Martin Jischke Drive): brick name pier between two glass bays
    const w = at(-621.7, 581.1, -1, 0); // +x runs south
    box(w, BRICK, 4.6, 17.2, 2.6, -1.6, 0, 0.6);
    box(w, GLAZE, 6.6, 9.6, 2.2, 4.3, 5, 0.5);
    box(w, PANEL, 6.9, 0.9, 2.5, 4.3, 4.1, 0.5);
    box(w, DARK, 5, 3.6, 0.4, 4.3, 0, 0.1);
    box(w, GLAZE, 4.2, 10.4, 0.5, -6, 3.6, 0.2);
    // curved west wall: curtain wall above a brick ground floor
    const arc = [[-611.1, 571.8], [-611.4, 567.7], [-611.9, 562], [-612.9, 556.2], [-614.5, 550], [-616.2, 544.6]];
    const skin = d => [...arc.map(([x, z]) => [x - d, z]), ...arc.map(([x, z]) => [x + 1, z]).reverse()];
    poly(BRICK, skin(0.25), 0, 4.6);
    poly(GLAZE, skin(0.4), 4.6, 9.7);
    poly(PANEL, skin(0.5), 9.2, 0.5);
    // brick blocks: north-west corner, south facade piers, east end of the new wing
    poly(BRICK, [[-621.6, 534.9], [-615.8, 534.9], [-615.8, 545], [-621.6, 545]], 0, 16.4);
    poly(BRICK, [[-595.8, 589.5], [-595.8, 592.7], [-605.1, 592.7], [-605.1, 589.5]], 0, 16.4);
    poly(BRICK, [[-565, 589.5], [-565, 591.2], [-572.5, 591.2], [-572.5, 589.5]], 0, 15.8);
    poly(BRICK, [[-545.2, 562.6], [-540.6, 561.9], [-537.7, 584.2], [-542.3, 584.8]], 0, 16.4);
    // north wing, east face: curtain wall over brick, brick pier at the north end
    const e = at(-582.55, 551.1, 0.992, -0.123); // +x runs north
    box(e, GLAZE, 21.6, 9.7, 0.4, 0.6, 4.6, 0.15);
    box(e, PANEL, 21.6, 0.5, 0.5, 0.6, 9.2, 0.15);
    box(e, BRICK, 21.6, 4.6, 0.3, 0.6, 0, 0.1);
    for (let i = 0; i < 6; i++) box(e, DARK, 1.5, 2.1, 0.2, -8.2 + i * 3.5, 1.3, 0.2);
    box(e, BRICK, 5.5, 16.4, 1, 14.1, 0, 0.3);
    // panel tower in the corner between the two wings, door at its foot
    poly(PANEL, [[-584.2, 561.6], [-580.6, 561.2], [-579.6, 568.2], [-574.2, 567.5], [-573.9, 570], [-584.9, 571]], 0, 16.8);
    const n = at(-562.6, 565.65, -0.114, -0.993); // new wing, north face; +x runs west
    for (const x of [13.6, 16]) for (const y of [6, 10.8]) box(n, DARK, 1.2, 2.5, 0.2, x, y, 0.72);
    box(n, DARK, 3.6, 3.2, 0.3, 14.8, 0, 0.75);
    box(n, GLAZE, 28.4, 9.7, 0.5, -2.4, 5, 0.5);
    box(n, GLAZE, 28.4, 3.7, 0.5, -2.4, 0.5, 0.5);
    box(n, PANEL, 28.4, 0.5, 0.6, -2.4, 9.6, 0.5);
    // single-storey panel and glass box at the north-east corner
    box(n, PANEL, 9, 5.4, 5, -16.5, 0, 2.4);
    box(n, GLAZE, 7.4, 3.6, 0.3, -16.5, 0.7, 4.9);
    box(at(-539.3, 573, 0.992, -0.129), GLAZE, 1.4, 11, 0.3, 0, 3.4, 0.1);
    // south-east corner: glass bay oversailing the east entrance, panel fin beside it
    const s = at(-542.9, 590.6, 0, 1);
    box(s, GLAZE, 11.4, 9.6, 7.4, 0, 5.2, -2.3);
    box(s, PANEL, 11.7, 1, 7.7, 0, 4.2, -2.3);
    box(s, PANEL, 11.7, 0.5, 7.7, 0, 14.8, -2.3);
    box(s, PANEL, 11.5, 0.4, 7.5, 0, 9.8, -2.3);
    box(s, DARK, 9.2, 4.2, 6.4, -0.3, 0, -2.7);
    box(s, PANEL, 1.7, 16.6, 2, -6.6, 0, -0.3);
    // rooftop plant room
    poly(MECH, [[-612, 573], [-560, 573], [-560, 584], [-612, 584]], 15, 3.4);
  },
};
