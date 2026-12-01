# Buildings

One file per building. Each default-exports `{ match, style, build }`:

- `match`: substring of the building's OpenStreetMap name in `public/data/world.json` (`buildings[].n`).
- `style`: facade of the extruded footprint. Keys (all optional, defaults in `CAMPUS` in `../palette.js`):
  `wall`, `trim`, `roof` (hex colours), `h` (height override, m), `floors`, `fh` (floor height), `bay` (window spacing),
  `base` / `top` (limestone base course / cornice height), `win` (0 punched, 1 tall, 2 ribbon, 3 glass curtain wall, 4 arched),
  `pil` (1 = limestone pilasters between bays), `tile` (hipped clay-tile roof, inset in metres), `solid` (collision height when `build` supplies taller volumes than `h`). Spread `CLASSIC` for
  the red-brick, limestone, red-tile-roof look.
- `build(kit)`: optional hand-built extras, merged into one mesh (visual only, no collision). Kit:
  - `at(x, z, ox, oz)`: local frame at world point `(x, z)` whose +z points along the outward direction `(ox, oz)`; +x runs along the facade.
  - `box(o, hex, w, h, d, x, y, z)`: box centred at local `(x, z)`, bottom at `y`.
  - `cyl(o, hex, r, h, x, y, z)`: vertical cylinder, bottom at `y`.
  - `prism(o, hex, [[x, y], ...], depth, x, y, z)`: profile drawn in the facade plane, extruded `depth` along local +z.
  - `poly(hex, [[x, z], ...], y0, h)`: world-space footprint extruded from `y0` up by `h`.
  - `tris(hex, [[x, y, z], ...])`: flat triangles from world-space points (sloped roofs, canopies).
  - `put(geometry, hex, o, x, y, z)`: any three.js geometry; `THREE`, and colours `LIME`, `GLASS`, `COPPER`, `BRICK`, `STEP`.

World units are metres: +x east, +z south, origin at the Bell Tower. `world.json` coordinates are tenths of a metre.
See `hovd.js`, `ellt.js`, `arms.js`. Check the result with `tools/shot.mjs`.

## Collision (known limitation)

Building collision comes only from the OpenStreetMap footprint, as one solid prism per building from the ground to a single
height: `style.h` (or the map height), plus the tile-roof rise, or `style.solid` when set. Nothing made in `build(kit)`
collides. Tree trunks collide; shrubs and crowns do not. Consequences:

- Open space inside a footprint is solid. Players cannot walk under canopies, arcades or bridges that the map outline
  includes (for example the Hawkins Hall drop-off canopy).
- Volumes taller than the footprint height can be walked through from on top of it (for example Hillenbrand Hall's
  towers from the commons roof, reachable with a charged jump). Set `solid` to block this, at the cost of making the
  whole outline solid to that height.
- Features placed outside the footprint (porticos, steps, glass corners) can be walked through.

Supporting these needs per-volume collision for hand-built geometry, which does not exist yet.
