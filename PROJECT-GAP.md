# PROJECT-GAP

Each row is one capability from `PROJECT-STATE.md`. Goal is the stated or [INFERRED] target. Current is what the tree does. Blocking means this row alone stops the rite, the pages, or the brief from being reachable.

| Dimension | Goal | Current | Gap | Blocking | Confidence |
|---|---|---|---|---|---|
| Void and auto coalesce | README: pure `#020204`, then the birth | `Director` holds void 2.0s (0.5s if reduced motion), then `coalesce` | None in the phase wiring. Pixels not checked | no | [MED] |
| Click to quicken | README: only text is CLICK TO QUICKEN THE RITE | `hurry()` triples time scale during void and coalesce. The hint is in `Instrument.tsx` | None in wiring | no | [HIGH] |
| Birth gesture | README: dust, sphere, wordmark, shatter, droplets, vein, then ascent | Sub-timeline in `Director.tsx`. Vein mesh waits for `bootDone > 0.05`. Next phase is `choice`, not ascent | `ROADMAP.md` still asks whether shatter-to-vein reads as one gesture. Choice sits between vein and ascent. Visual result unverified | no | [MED] |
| Gold appearance | Design law: deep amber, void `#020204`, white-hot only at the flash | Substance, punctual rig, `GoldEnvironment`, and `Post.tsx` exist. Cache key `ichor-*-v16` | No pixel record in `docs/verification.md`. Roadmap visual check still open. This audit did not render | no | [LOW] |
| Path seal | Lovable plan: a path choice before ascent | Two discs, `selectPath`, HUD labels | Choice does not change the journey, the brief lens (`"APEX"`), or pricing | no | [HIGH] |
| Returning visitor | Comment in `Director.tsx`: a saved lens auto-flares | `rite.path` starts `null`. No storage | Feature described in a comment and absent in code | no | [HIGH] |
| Ascent input | README: climb the vein | Wheel, arrows, space, touch, Home, End call `input` or `seek` during ascent and summit | None in wiring. Feel unverified | no | [MED] |
| Magnetic radar capture | `CLAUDE.md`: lock vertical axis, then plunge | `engine.ts` locks only `hasInterior` engines | None in wiring | no | [HIGH] |
| Reveal holds | Copy should be readable as the camera passes | Velocity bleed at 0.28 and 0.50 | None in wiring | no | [HIGH] |
| Product silhouettes | README: sneaker, perfume bottle, jewelry | Sneaker, bottle, ring meshes. Window 0.28 to 0.40 | `CLAUDE.md` says product reveal 0.30. Code says 0.28. Silhouette readability unverified | no | [MED] |
| Interface morph | README: button, card, input, toggle | Four SDF panels in `mShapePlane`. Forge slider stops at button, card, input | Forge has no toggle stop. Whether each SDF reads as that widget is unverified | no | [MED] |
| Reveal copy | Design law: plain-English cards and a case at each revelation | Three cards, including a radar card at literal `0.7` | Radar altitude is not read from `ENGINES`. Terrain has no in-shaft card of its own | no | [HIGH] |
| Persistent CTAs | Design law: persistent CTAs | `CTAStrip` from early ascent through offering | Contact jumps to altitude 0.99. It does not open the brief by itself | no | [HIGH] |
| Six-domain substance | `CLAUDE.md`: one material, six domains | `IchorDomain` union and `onBeforeCompile` branches. Cache key includes domain | Stale-program risk if the key is not bumped. Roadmap wants a source hash. Not a missing domain | no | [HIGH] |
| Radar plunge | README: scan a product layer by layer | Lazy terminal, gold membrane, plunge maps scan depth to `0.05 + plunge * 0.3` | Compositing without a black frame is intended and not observed here | no | [MED] |
| Terrain lenses | README: DEFENSE SWARM, UNDERGROUND GRID, SEISMIC RISK past the product scan | `SPATIAL_PLUNGE` 0.55 switches to `defense`. HUD can select `city` and `seismic` | Store boots on `defense`, so the first frames can disagree with the product act until the bridge runs. Telemetry is fake | no | [HIGH] |
| Chassis product morph | Button label implies a morph | Local `morph` boolean styles the button | Control does not reach the voxel field | no | [HIGH] |
| Forge playground | README: shape Ichor, scan it, then FORGE MY BRIEF | Presets write `rite.forge`. Scan slider writes `rite.forgeSlice` | Slider has no `setState`. Drag sync unverified | no | [LOW] |
| Brief form | Spec 003: four-field offering | Name, domain, desire, channel. Email checked on channel | `lens` is always `"APEX"`, not the sealed path | no | [HIGH] |
| Lead delivery | Brief: POST, or a visible stub | POST if env set. Else 650ms resolve and a DEV `console.info` | Production-unset and dev-unset both look like success on screen. No env file in the repo. Unknown if a host outside the repo sets the var | no | [LOW] |
| Afterimage | README: YOUR BRIEF WAS TAKEN | Phase runs. Copy is THE OFFERING WAS TAKEN | Canonical sentence disagrees | no | [HIGH] |
| `/services` | Spec 002: a page that is not the canvas | Route renders `ENGINES` plus two case blurbs. Import is `engines.ts` only, which does not import `three` | Copy was not signed off (question 7 in `PROJECT-GOALS.md`) | no | [HIGH] |
| `/pricing` | Spec 002, and a way to buy | Three cards. All CTAs link to `/` | No checkout. Prices may be fiction | no | [HIGH] |
| Payments | [INFERRED] a license path that can take money | Absent | Whole commercial close is "enter the story" | no | [HIGH] |
| Analytics | Spec 003: separate optional beacon | Implemented as a no-op without the env var | No endpoint in repo. No tag manager script for `dataLayer` | no | [HIGH] |
| SSR safety | ADR 001: WebGL never reaches the server render of `/` | Lazy `ClientOnly` gate | A future static import of a `three` module from a route would undo it. `/services` importing `engines.ts` is safe today | no | [HIGH] |
| SSR 500 page | A failed server render should be HTML, not a raw h3 JSON body | `src/server.ts` rewrites that case | Untested in this audit | no | [MED] |
| Reduced motion | Honour `prefers-reduced-motion` | Shorter birth, faster shaft follow, fewer offering particles | Shaft length is unchanged. Comment overclaims "shorter travel" | no | [HIGH] |
| Debug drive | README: `window.__drive` for a harness | Object assigned in `GoldenRite` `useEffect` | Harness that would call it is not in git | no | [HIGH] |
| Automated proof | README: `tsc` + lint + build + pixel analysis | Scripts for the first three exist. Verification table is empty. `_scratch/` absent. No CI | Cannot defend "it renders" from the repo alone | no | [HIGH] |
| Deploy | README: Cloudflare via nitro | Dependency and a comment in `vite.config.ts` | No `wrangler.toml`, no workflow | no | [HIGH] |
| Dev port | A single port a monitor can open | `project.yaml` `port: null`. Docs disagree | Monitor cannot know the URL | no | [HIGH] |

## Three biggest gaps

1. **Nothing in the repo proves the frame.** `docs/verification.md` is an empty table. There is no test script, no CI, and the puppeteer harness the README cites is gitignored and not installed. Feature specs say `implemented` with `verified_by: null`. A gold shader can be one trailing comma away from a black column (`ROADMAP.md` already recorded that failure once). Until a `tsc`, lint, build, and a pixel check are recorded, every visual capability is a claim.

2. **The brief does not yet leave the building, and the screen does not say so.** `submitLead` POSTs only when `VITE_LEAD_ENDPOINT` is set. That variable is not in the repo. The unset path still runs the offering and the afterimage. `specs/project-brief.md` requires the stub to be visible. It is a `console.info` in dev and silence in a production build. The line on screen also disagrees with the README.

3. **The commercial layer describes a sale the product cannot complete.** Pricing shows FROM $40K, BY SCOPE, and RETAINED, and every button returns to `/`. The path discs do not select a tier. The brief's `lens` is the constant `"APEX"`. Radar readouts that look like defense and seismic facts are `Math.random()` jitter. A visitor can feel a finished product and still be inside a demonstration.

## The gap that blocks everything

None.

The rite, `/services`, `/pricing`, and the stub brief are separate paths. An empty verification log does not stop the code from running. An unset lead URL does not stop the canvas. A cosmetic path choice does not stop the shaft. What the empty log blocks is the right to call any of those paths proven.
