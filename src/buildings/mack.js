// Mackey Arena: round brick drum divided by limestone piers with tall window strips in alternate bays, a wide tan
// fascia ring under a shallow bronze-coloured standing-seam dome, and the canopied southwest entrance.
// (The one-storey concourse ring around the drum is a separate, unnamed map footprint.)
export default {
  match: 'Mackey Arena',
  style: { wall: 0x9a5a42, roof: 0x94714c, h: 20, floors: 1, bay: 999, base: 1.0, top: 0.6 },
  build({ at, put, box, THREE, LIME, GLASS }) {
    const CX = -178.05, CZ = -668.25, R = 47.6, H = 20, N = 28, TAN = 0xcbb893, SEAM = 0x94714c, DARK = 0x1f2a33;
    const c = at(CX, CZ, 0, 1), face = (a, r = R) => at(CX + r * Math.cos(a), CZ + r * Math.sin(a), Math.cos(a), Math.sin(a));
    const ring = (hex, r, h, y, open = true) => put(new THREE.CylinderGeometry(r, r, h, 56, 1, open), hex, c, 0, y + h / 2, 0);
    for (let i = 0; i < N; i++) {
      const a = (i + 0.5) / N * 2 * Math.PI;
      box(face(a), LIME, 1.3, H, 1.3, 0, 0, 0);
      if (i % 2) box(face(a + Math.PI / N, R * Math.cos(Math.PI / N)), GLASS, 4.6, 8.2, 0.5, 0, 10.4, 0);
    }
    ring(LIME, R + 0.35, 0.8, 8.4); // band under the window strips
    ring(TAN, R + 2.4, 2.6, H - 0.4, false); // fascia ring at the eave
    // dome: spherical cap, 56 flat facets for the standing seams; tall enough to enclose the plain dome that
    // landmarks.js still places on this footprint (radius 45.9, rise 13.8, from 0.2 m below the roof)
    const a = R + 2.4, s = 13, rs = (a * a + s * s) / (2 * s), pts = [];
    for (let i = 0; i <= 8; i++) { const r = a * i / 8; pts.push(new THREE.Vector2(r, Math.sqrt(rs * rs - r * r) - (rs - s))); }
    const dome = new THREE.LatheGeometry(pts.reverse(), 56).toNonIndexed(); dome.computeVertexNormals();
    put(dome, SEAM, c, 0, H + 2.2, 0);
    ring(0x6f6a62, 1.6, 0.9, H + 2.2 + s - 0.2, false); // vent cap at the apex
    // southwest entrance on the concourse ring: limestone frame, glass doors, flat canopy on brick piers
    const e = face(Math.PI * 0.75, 54.7);
    box(e, LIME, 22, 6.2, 0.7, 0, 0, 0.1);
    box(e, DARK, 18, 3.4, 0.4, 0, 0, 0.45);
    box(e, GLASS, 18, 1.6, 0.4, 0, 3.6, 0.45);
    box(e, TAN, 24, 0.7, 6.5, 0, 5.4, 3.3);
    for (const u of [-10.5, -3.5, 3.5, 10.5]) box(e, 0x9a5a42, 1.2, 5.4, 1.2, u, 0, 5.6);
  },
};
