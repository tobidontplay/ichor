# ADR 002: One continuous Ichor surface (raymarched SDF)
- Date: 2026-11-29
- Status: Accepted (rite-v2, Acts 0 and 1 landed; later acts migrate in order)
## Context
The Oct 2 build drew Ichor as separate bodies: a `CylinderGeometry` vein (`gl/Vein.tsx`), product meshes and four flat interface plates beside it (`ichor/RevealMorphs.tsx`, `products.ts`), a wordmark slab and droplet swarm for the opening (`gl/Wordmark.tsx`, `ichor/IchorDroplets.tsx`), and a second canvas for the radar (`EngineInterior.tsx`). The Golden Rite plan needs one liquid gold body that becomes the column, the products, the interface, the terrain and the Forge sphere without ever cutting to another object.
## Decision
The Ichor body is a single signed distance field raymarched inside one proxy cylinder in the main scene (`src/experience/surface/`).
- `surface.ts` holds the body's state: per-form weights, anchor, birth, polish, temperature, tint, flow, radius, three swells, fade. It is mutable module state like `rite.ts`.
- `IchorSurface.tsx` renders it: back-face proxy, analytic entry into the bound, up to 110 SDF steps, normal by tetrahedral gradient, Schlick fresnel on gold F0 against a dark amber softbox studio, and `gl_FragDepth` so the body occludes and is occluded like any mesh.
- Forms are shape fields (`fColumn`, `fSphere`, `fRing`, `fPanel` today). The surface is their normalized weighted blend, `d = sum(w_i * d_i) / sum(w_i)`, so a morph is weights moving over time and the skin never breaks.
- Color morphs through `temp` on the frozen gold ramp (core/tokens.ts) and `tint` / `tintAmount`.
- `drive.ts` is the only place that maps the rite onto the body each frame. Later acts add their weights there, keyed off `core/altitude.ts`.
- Act 1 (`act1.ts`) is a pure function of phase time (about 9.7 s, timings in `TIMING.coalesce`). Dust (`IchorDust.tsx`, GPU points) gathers onto a churning sphere; the sphere flattens into the APOTHEOSIS slab (`fBirth` in `IchorSurface.tsx`, an ellipsoid with the previous build's proportions, `SLAB` tokens) and the letters are carved into its face from the restored mask (`surface/wordmarkMask.ts`, poured in one by one in a random order); the slab melts into twelve SDF droplets that hang, then spiral onto the axis and fuse with the column through a smooth minimum. The slab is a shape of the same surface, not a separate mesh, and takes the same liquid gold shading as the vein (`VEIN` tokens).
## How later acts morph it
- Act 4 product: add `fBottle`, `fRing` (exists) and `fSneaker` (a low-poly base SDF plus displacement for laces and stitching), anchored at the camera's level at `ALT.product`; weights rise and fall with `actPresence`.
- Act 5 interface: raise `panel` weight so the column flattens, then subtract carved fields (button, card, field, toggle) from the panel with smooth subtraction.
- Act 6 radar: a heightfield `fTerrain` with the scan plane as a clip, replacing the second canvas; the radar HUD stays DOM.
- Act 7 to 8: `sphere` weight for the Forge, `relief` for the presets; the Forge presets write weights instead of swapping meshes.
- Warrant: trace geometry will be extra fields (or instanced SDF capsules) in the same material, built only from parsed `RunEvent`s (`src/warrant/runEvent.ts`).
## Consequences
- Positive: one material law, one skin, morphs that cannot seam; the whole birth is scrubbable for captures.
- Negative: fill-rate cost scales with the body's screen coverage and the number of active fields; each new field must keep a Lipschitz bound near 1 (the march already steps at 0.7).
- Neutral: the legacy `ichor/substance.ts` material still drives the old reveal meshes and the Forge until those acts migrate; its wordmark code is now unreachable.
## Alternatives Considered
- A single morph-target mesh. Rejected: topology must match across forms, so carving a toggle into a panel or pinching droplets out of a column is not possible without seams.
- Marching cubes per frame. Rejected for cost on phones and for the faceted silhouette.
