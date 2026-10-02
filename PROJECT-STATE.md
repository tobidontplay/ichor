# PROJECT-STATE

Truth map of ichor as of commit `7e3f70c` on 2026-10-01. This audit read the tree and `git log`. It did not start a server, run `tsc`, lint, or build, or screenshot the canvas. Runtime rows say so.

## Identity

One line: Ichor is the Apotheosis Labs cinematic demo in `tobidontplay/ichor`, Lovable-connected, with four commits on `main`.

| Field | Value | Confidence |
|---|---|---|
| Package name | `tanstack_start_ts` in `package.json` (private) | [HIGH] |
| Product name | Apotheosis Ichor: The Final Story | [HIGH] |
| Repo | `tobidontplay/ichor` (`project.yaml`, `AGENTS.md`) | [HIGH] |
| Owner recorded in-repo | GitHub account `tobidontplay` | [HIGH] |
| Kind | One client-only WebGL rite at `/`, plus `/services` and `/pricing` | [HIGH] |
| Two capabilities named in code | ICHOR (altitude 0.42, no interior) and TOMOGRAPHY RADAR (altitude 0.70, interior) in `src/experience/engines.ts` | [HIGH] |
| Activity | Source is present. `docs/verification.md` has an empty table. No `.github` workflows | [HIGH] |
| History | `0889e96` 2026-08-18 journey, `1402081` 2026-09-23 polish, `2eb9904` 2026-09-25 docs, `7e3f70c` 2026-09-26 merge of those docs onto the polish tip | [HIGH] |
| Lovable | `.lovable/project.json` template `tanstack_start_ts_current`. `AGENTS.md` forbids history rewrites | [HIGH] |
| Personal name | Not stored in `AGENTS.md`. A commit trailer on `2eb9904` records a co-author. This map does not repeat it | [HIGH] |

## Stack (real, from manifests)

One line: Versions are the ranges and pins in `package.json`. "Mounted" means a `src/` import outside the unused `src/components/ui` kit.

| Layer | Declared | Mounted by the rite or routes | Confidence |
|---|---|---|---|
| UI runtime | `react` and `react-dom` `^19.2.0` | Yes | [HIGH] |
| App framework | `@tanstack/react-start` `1.168.32`, `@tanstack/react-router` `1.170.18`, `@tanstack/router-plugin` `1.168.23` | Yes. File routes in `src/routes/` | [HIGH] |
| Bundler | `vite` `^8.2.0`, `@vitejs/plugin-react` `^5.2.0`, `@lovable.dev/vite-tanstack-config` `^2.14.0` | Yes. `vite.config.ts` only sets the server entry | [HIGH] |
| SSR / host | `nitro` `3.0.260603-beta` (devDependency). Config comment says Cloudflare is the default nitro target | Declared. No `wrangler.toml` in the tree | [HIGH] |
| 3D | `three` `^0.185.1`, `@types/three` `^0.185.4`, `@react-three/fiber` `^9.7.0`, `@react-three/drei` `^10.7.8` | Yes, inside `src/experience/` | [HIGH] |
| Post | `postprocessing` `^6.39.4`, `@react-three/postprocessing` `^3.0.5` | Yes. `gl/Post.tsx` and the radar scene | [HIGH] |
| Style | `tailwindcss` `^4.2.1`, `@tailwindcss/vite` `^4.2.1`, `tw-animate-css` `^1.3.4` | Yes. `src/styles.css` | [HIGH] |
| Radar state | `zustand` `^5.0.15` | Yes, only `engines/radar/lib/store.ts` | [HIGH] |
| Server data cache | `@tanstack/react-query` `^5.101.1` | Provider in `src/routes/__root.tsx` and `src/router.tsx`. No `useQuery` in `src/` | [HIGH] |
| Language | `typescript` `^5.8.3`. `tsconfig.json` is `strict` with `noUncheckedIndexedAccess` | Yes | [HIGH] |
| Lint / format | `eslint` `^9.32.0`, `typescript-eslint` `^8.56.1`, `prettier` `^3.7.3` | Scripts `lint` and `format`. No test script | [HIGH] |
| Lockfiles | `package-lock.json` and `bun.lock` both committed. `bunfig.toml` sets a 24h minimum release age | `project.yaml` records `npm` | [HIGH] |
| Fonts | Not an npm package. `__root.tsx` loads JetBrains Mono from `fonts.googleapis.com` | Yes | [HIGH] |
| shadcn / Radix | `components.json` plus the `@radix-ui/react-*` set, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`, `cmdk`, `vaul`, `sonner`, `recharts`, `embla-carousel-react`, `input-otp`, `react-day-picker`, `react-resizable-panels` | Radix, recharts, cmdk, vaul, sonner, embla, input-otp, and day-picker are imported only under `src/components/ui/`. `lucide-react` is also used by the brief and the radar HUD | [HIGH] |
| Forms libs | `react-hook-form` `^7.71.2`, `@hookform/resolvers` `^5.2.2`, `zod` `^3.24.2`, `date-fns` `^4.1.0` | `react-hook-form` is imported only by `src/components/ui/form.tsx`. No `src/` import of `zod`, `@hookform/resolvers`, or `date-fns` | [HIGH] |
| Tests | None in `package.json` | No `*.test.*` or `*.spec.*` files | [HIGH] |

## Components

One line: The live organism is `GoldenRite` plus DOM overlays. The shadcn kit and the mercury engine are in the tree and not mounted.

| Component | Role | Location | Mounted | Confidence |
|---|---|---|---|---|
| GoldenRite | One R3F `<Canvas>`, lights, gold probe, scene children, DOM overlays, input, `window.__drive` | `src/experience/GoldenRite.tsx` | Yes, lazy from `/` | [HIGH] |
| Director | Phase clock, birth sub-timeline, crane springs, adaptive DPR | `src/experience/gl/Director.tsx` | Yes | [HIGH] |
| rite store | Mutable phase and morph signals. Not React state | `src/experience/rite.ts` | Yes | [HIGH] |
| Shaft integrator | Wheel, keys, touch, magnetic lock, plunge. Mirrors into `rite` | `src/experience/engine.ts` | Yes | [HIGH] |
| Shaft DOM clock | `stepShaft` outside the canvas. Pauses the main loop via `wireFrameLoop` | `src/experience/useShaftStep.ts` | Yes | [HIGH] |
| DOM frame clock | Shared `requestAnimationFrame` for overlays | `src/experience/useFrame.ts` | Yes | [HIGH] |
| Capability ladder | `ENGINES`, reveal altitudes, `SPATIAL_PLUNGE`, `SUMMIT_START` | `src/experience/engines.ts` | Yes | [HIGH] |
| Ichor substance | One `MeshPhysicalMaterial`, six domains, shader injection, cache key `ichor-${domain}-v16` | `src/experience/ichor/substance.ts`, `IchorSubstance.tsx` | Yes | [HIGH] |
| Field | Void and dust | `src/experience/gl/Field.tsx` | Yes | [HIGH] |
| Wordmark | Sphere to engraved APOTHEOSIS slab | `src/experience/gl/Wordmark.tsx`, `wordmarkTexture.ts` | Yes | [HIGH] |
| Droplets | Instanced gold beads, count 600 (500 if reduced motion) | `src/experience/ichor/IchorDroplets.tsx` | Yes | [HIGH] |
| Vein | Cylinder column. Hidden until `rite.bootDone > 0.05` | `src/experience/gl/Vein.tsx` | Yes | [HIGH] |
| Tendrils | Filaments along the shaft | `src/experience/gl/Tendrils.tsx` | Yes | [HIGH] |
| Reveal morphs | Product silhouettes and four interface planes | `src/experience/ichor/RevealMorphs.tsx`, `products.ts` | Yes | [HIGH] |
| Choice discs and seals | FOUNDER / ENGINEER discs. Pools at engine altitudes | `src/experience/gl/Thresholds.tsx` | Yes | [HIGH] |
| Forge | Summit sphere, pool, accretion disk, scan plane | `src/experience/gl/Forge.tsx` | Yes | [HIGH] |
| Post | ACES, gold-masked bloom, halation, gold CA, grain, vignette, Bayer dither, flash | `src/experience/gl/Post.tsx` | Yes | [HIGH] |
| Gold environment | Procedural probe. Comment says seven gold-family formers and cyan strips | `src/experience/gl/GoldEnvironment.tsx` | Yes, main canvas and radar scene | [HIGH] |
| Instrument HUD | Flow, temp, density, altitude, phase, choice labels, afterimage copy | `src/experience/ui/Instrument.tsx` | Yes | [HIGH] |
| Reveal cards | Product, interface, and radar copy with case lines | `src/experience/ui/RevealStack.tsx` | Yes | [HIGH] |
| CTA strip | Book a build, License Ichor, Contact (`seek(0.99)`) | `src/experience/ui/CTAStrip.tsx` | Yes | [HIGH] |
| Altitude ladder | Clickable rungs | `src/experience/ui/AltitudeLadder.tsx` | Yes | [HIGH] |
| Engine threshold UI | Approach / pierce / resident readout | `src/experience/ui/EngineThreshold.tsx` | Yes | [HIGH] |
| Membrane | Gold film while `rite.membrane` rises | `src/experience/gl/IchorMembrane.tsx` | Yes | [HIGH] |
| Engine interior | Lazy radar, plunge-to-scan bridge, gold backing | `src/experience/EngineInterior.tsx` | Yes | [HIGH] |
| Radar terminal | Second canvas, HUD, voxel field, four lenses | `src/experience/engines/radar/` | Yes, after plunge | [HIGH] |
| Forge panel and brief | Presets, sliders, four-field terminal | `src/experience/ui/ForgePanel.tsx`, `BriefTerminal.tsx` | Yes at summit | [HIGH] |
| Cursor probe | DOM gold cursor | `src/experience/ui/CursorProbe.tsx` | Yes | [HIGH] |
| Commercial shell | Header, nav, void styling | `src/components/site/CommercialShell.tsx` | Yes on `/services` and `/pricing` | [HIGH] |
| SSR shell | Root document, 404, error boundary, CSRF middleware, h3 500 normalizer | `src/routes/__root.tsx`, `src/start.ts`, `src/server.ts`, `src/lib/error-*.ts` | Yes | [HIGH] |
| shadcn kit | 46 files under `src/components/ui/` | Template components | No route or experience import | [HIGH] |
| Mercury engine | Old substance source | `src/experience/engines/mercury/` (7 files) | No importer outside that folder | [HIGH] |
| Retired Alpha and Gamma | Prism and vault | `_retired/engines/` (29 files) | Not imported by `src/` | [HIGH] |
| Shared frame rig | Used by mercury | `src/experience/engines/shared/FrameRig.tsx` | Only from mercury | [HIGH] |

## Capabilities

One line: `done` means the source wires the behavior. `partial` means a visible hole remains. Nothing below was executed in a browser during this audit.

| Capability | Status | Evidence | Confidence |
|---|---|---|---|
| Void, then auto-advance to coalesce | done | `Director.tsx` void case. Reduced motion uses 0.5s, else 2.0s | [HIGH] |
| Click to quicken the birth | done | `hurry()` sets `timeScale` 3.4 during void or coalesce. HUD copy is `CLICK TO QUICKEN THE RITE` | [HIGH] |
| Dust to sphere to wordmark to shatter to droplets to vein | done | Coalesce sub-timeline in `Director.tsx`. Vein visibility gated on `bootDone` | [MED] |
| Warm-gold look of that birth | partial | Shader path exists (`customProgramCacheKey` `v16`). `ROADMAP.md` still asks for a human eye on dust-built sphere and vein. This audit did not screenshot | [LOW] |
| FOUNDER / ENGINEER seal | partial | Discs call `selectPath`. Choice only changes disc shading and the HUD line. It does not branch altitude, copy, pricing, or the brief | [HIGH] |
| Saved lens for a returning visitor | absent | `Director.tsx` comment describes a saved lens. No `localStorage` or `sessionStorage` in `src/` | [HIGH] |
| Scroll / key / touch ascent | done | `engine.ts` `input`. Ignored unless phase is ascent or summit | [HIGH] |
| Magnetic capture into the radar | done | Only engines with `hasInterior` lock the axis. ICHOR does not | [HIGH] |
| Soft holds at product and interface altitudes | done | `REVEAL_HOLDS` uses `PRODUCT_REVEAL` 0.28 and `INTERFACE_REVEAL` 0.50 | [HIGH] |
| Product silhouettes (sneaker, bottle, ring) | done | `products.ts` merged meshes. Cycle window 0.28 to 0.40 in `RevealMorphs.tsx` | [MED] |
| Interface panels (button, card, input, toggle) | done | Four planes. SDF bands in `substance.ts` `mShapePlane` | [MED] |
| Plain-English reveal cards and case lines | done | Three cards in `RevealStack.tsx`. Radar card altitude is the literal `0.7`, not `ENGINES[1].altitude` | [HIGH] |
| Persistent CTAs during ascent | done | `CTAStrip.tsx` links to `/services` and `/pricing`, Contact seeks 0.99 | [HIGH] |
| Ichor material across six domains | done | `IchorDomain` is sphere, cylinder, disc, torus, plane, solid | [HIGH] |
| Tomography Radar plunge | done | Lazy `Terminal`, gold backing, canvas fade, main loop pauses when a second canvas exists and `insideEngine === 1` | [MED] |
| Product scan then terrain lenses | partial | `EngineInterior` sets lens `product` below `SPATIAL_PLUNGE` 0.55 and `defense` at or above it. Store initial lens is `defense`. HUD can switch all four lenses. Telemetry numbers are random jitter in `telemetry.ts`, not a scan of the product meshes | [HIGH] |
| Radar PRODUCT MORPH chassis button | partial | `EngineInterior` `morph` toggles local React state passed only into the button label | [HIGH] |
| Forge presets PRODUCT / INTERFACE / TERRAIN | done | `ForgePanel` writes `rite.forge`. `Forge.tsx` eases three blends | [MED] |
| Forge silhouette cycle and UI slider | done | Cycle uses `PRODUCTS`. UI slider targets 0.25, 1.25, 2.25 (button, card, input). Toggle is not a Forge stop | [HIGH] |
| Forge scan-depth slider | partial | `onChange` writes `rite.forgeSlice` and does not call `setState`. The input `value` is that field. Next React render reads the mutated field. Drag behavior was not run | [LOW] |
| Brief terminal | done | Four fields. Name, desire, and email required. Email regex. Then `submitLead` | [HIGH] |
| Lead delivery | partial | `src/lib/leads.ts` POSTs only if `VITE_LEAD_ENDPOINT` is set. Unset path waits 650ms, logs in DEV, and still counts as success. No `.env` or `.env.example` in the tree | [HIGH] |
| Afterimage | partial | Phase machine reaches `afterimage`. On-screen line is `THE OFFERING WAS TAKEN`. README says `YOUR BRIEF WAS TAKEN` | [HIGH] |
| `/services` | done | File route. Renders `ENGINES` and two case strings. Does not import `GoldenRite` or `three` | [HIGH] |
| `/pricing` | done | Three static tiers (FROM $40K, BY SCOPE, RETAINED). Every CTA is `<Link to="/">` | [HIGH] |
| Payments or a distinct license flow | absent | No checkout, no server function, no price ID | [HIGH] |
| Analytics beacon | partial | `src/lib/analytics.ts` beacons only if `VITE_ANALYTICS_ENDPOINT` is set. Otherwise DEV console or silence. `page_view` from the root. `engine_enter` and `offering_submitted` from the shaft and lead seam | [HIGH] |
| Optional `dataLayer` push | partial | `BriefTerminal` pushes `brief_submitted` only if `window.dataLayer` already exists. Root head does not load a tag manager | [HIGH] |
| SSR without the canvas | done | `/` lazy-imports `GoldenRite` behind `ClientOnly` and `Suspense`. Fallback is an empty void div | [HIGH] |
| Catastrophic SSR error page | done | `src/server.ts` rewrites h3 swallowed 500 JSON into `renderErrorPage()` HTML | [HIGH] |
| Reduced motion | partial | Birth timings scale by 0.42. Shaft follow rate rises from 6.2 to 14. Offering stream count drops. Altitude range stays 0 to 1. Comment in `engine.ts` says shorter travel | [HIGH] |
| Debug seam | done | `window.__drive` is `{ rite, seek, enter, exitEngine, input, setPhase, selectPath, framing }`. `window.__cam` and `window.__rite` also set | [HIGH] |
| Automated proof | absent | No test script, no CI, verification table empty, `_scratch/` gitignored and not in the tree | [HIGH] |
| Deploy pipeline | absent | README names a Cloudflare nitro build. No workflow, no `wrangler.toml` | [HIGH] |
| Pinned dev port | absent | `vite.config.ts` sets no port. README says 8080. `CLAUDE.md` says 8081. `project.yaml` `port: null` | [HIGH] |

## Endpoints / Entry Points

One line: The repo serves three pages and two optional outbound POSTs. It defines no first-party API route.

| Kind | Path or symbol | Where | What it does | Confidence |
|---|---|---|---|---|
| Page | `GET /` | `src/routes/index.tsx` | Void shell, then the rite in the browser | [HIGH] |
| Page | `GET /services` | `src/routes/services.tsx` | Two capability cards | [HIGH] |
| Page | `GET /pricing` | `src/routes/pricing.tsx` | Three commercial paths | [HIGH] |
| Generated route tree | `src/routeTree.gen.ts` | TanStack Router | Those three routes only | [HIGH] |
| SSR entry | `src/server.ts` `fetch` | Wired by `vite.config.ts` `server.entry: "server"` | TanStack server handler plus 500 HTML | [HIGH] |
| Start middleware | `src/start.ts` | Request middleware | Error page and CSRF for `serverFn`. No `createServerFn` call exists in `src/` | [HIGH] |
| Outbound POST | `import.meta.env.VITE_LEAD_ENDPOINT` | `src/lib/leads.ts` | JSON `LeadPayload`. Not a path in this repo | [HIGH] |
| Outbound beacon | `import.meta.env.VITE_ANALYTICS_ENDPOINT` | `src/lib/analytics.ts` | `sendBeacon` or `fetch` keepalive | [HIGH] |
| Static | `/favicon.ico`, `/robots.txt` | `public/` | Icon and allow-all robots | [HIGH] |
| Debug | `window.__drive` | Browser console after the canvas mounts | Seek, enter, input, phase | [HIGH] |
| Head meta | title and description | `__root.tsx` and each route `head()` | No `og:image` | [HIGH] |

## External Dependencies

One line: Network calls are optional and public. There is no database and no secret store in the repo.

| Dependency | Required to boot the rite | Notes | Confidence |
|---|---|---|---|
| npm packages in `package.json` | Yes, to build | Two lockfiles | [HIGH] |
| `https://fonts.googleapis.com` and `fonts.gstatic.com` | No for WebGL. Yes for the mono face | Linked from `__root.tsx` | [HIGH] |
| `VITE_LEAD_ENDPOINT` host | No | Unset means the stub | [HIGH] |
| `VITE_ANALYTICS_ENDPOINT` host | No | Unset means no beacon | [HIGH] |
| `window.__lovableEvents` / `__lovableReportRuntimeError` | No | `src/lib/lovable-error-reporting.ts` calls them if the Lovable preview injected them | [HIGH] |
| `window.dataLayer` | No | Brief success pushes only if present | [HIGH] |
| Database | No | `docs/architecture/data-model.md` matches the tree | [HIGH] |
| Puppeteer or Chrome | No | Named by README and `CLAUDE.md` as the visual check. Not in `devDependencies` | [HIGH] |

## Data Model

One line: All product state is in-memory module objects or a radar zustand store. Nothing is persisted.

| Store | Shape | Persistence | Confidence |
|---|---|---|---|
| `rite` | Phase is `void`, `coalesce`, `choice`, `ascent`, `summit`, `offering`, `afterimage`. Fields cover birth (`coalesce`, `gather`, `wordmark`, `shatter`, `veinForm`, `bootDone`), path, altitude, plunge, forge, pointer, quality | Module singleton. Reset only partly via `resetShaft()` when ascent starts | [HIGH] |
| `shaft` | `altitude`, `target`, `velocity`, `plunge`, `lock`, `inside`, `skip`, `energy`, `reduced` | Module singleton in `engine.ts` | [HIGH] |
| `ENGINES` | Two `EngineDef` rows. Thresholds in `rite.ts` are derived from them | Constants | [HIGH] |
| `pointer` | `x`, `y`, `nx`, `ny`, `hasMoved` | Module singleton | [HIGH] |
| `framing` | `zoom` default 1.68, clamped 1.0 to 3.0 by `frameWheel` | Module singleton | [HIGH] |
| `useApotheosis` | `lens`, `scanDepth`, `dissolve`, `pipeline`, `target`, `fps` | Zustand. Default lens `defense`, default scan depth 0.35 | [HIGH] |
| `LeadPayload` | `name`, `domain`, `desire`, `channel`, `timestamp`, `altitude`, `lens` | Not stored. `lens` is hardcoded `"APEX"` in `BriefTerminal.tsx` | [HIGH] |
| Analytics payload | `event`, `props`, `page`, `at` | Not stored | [HIGH] |
| Query client | Empty `QueryClient` | No queries | [HIGH] |

## Tests

One line: The named gate is `tsc`, `lint`, and `build`, plus a gitignored pixel harness that is not in the repo. None of it was run here.

| Check | Present | Last recorded result | Confidence |
|---|---|---|---|
| Unit or integration tests | No files, no `test` script | n/a | [HIGH] |
| `npx tsc --noEmit` | Documented in README and `CLAUDE.md` | Not in `docs/verification.md`. Not run in this audit | [HIGH] |
| `npm run lint` | Script exists. Unused-vars rule is off | Not recorded. `ROADMAP.md` says warnings are tolerated | [MED] |
| `npm run build` | Script exists. Nitro Cloudflare target is a config comment | Not recorded. Not run in this audit | [HIGH] |
| Pixel harness | README points at `_scratch/` | Directory is gitignored and absent. `puppeteer-core` and `pngjs` are not dependencies | [HIGH] |
| Feature frontmatter | `specs/features/001` to `003` say `stage: implemented` and `validation.tests/manual/user_opinion: unknown` | Matches the empty verification log | [HIGH] |
| CI | No `.github/` | Absent | [HIGH] |

## Dead code / stubs / mocks

One line: Dead here means present in the tree and not on a route or the live canvas.

| Item | Why it is dead or stubbed | Confidence |
|---|---|---|
| `src/components/ui/*` (46 files) | No import from `src/routes` or `src/experience` | [HIGH] |
| `src/hooks/use-mobile.tsx` | Imported only by `src/components/ui/sidebar.tsx` | [HIGH] |
| `zod`, `@hookform/resolvers`, `date-fns` | Declared in `package.json`. Zero imports under `src/` | [HIGH] |
| `@tanstack/react-query` | Provider only | [HIGH] |
| `src/experience/engines/mercury/` | `CLAUDE.md` says do not remount it. No external importer | [HIGH] |
| `_retired/engines/prism` and `vault` | Archived. `CLAUDE.md` says Alpha and Gamma were removed | [HIGH] |
| `engines/shared/FrameRig.tsx` | Only mercury imports it | [HIGH] |
| Radar `lib/telemetry.ts` | Comment says deterministic baselines then jitter. Values are invented strings | [HIGH] |
| Mercury HUD "mock telemetry" | `engines/mercury/hud/primitives.tsx` | [HIGH] |
| Lead stub | Unset endpoint resolves without a UI label that says stub | [HIGH] |
| PRODUCT MORPH button | Local boolean. Radar scene does not read it | [HIGH] |
| `dataLayer` | Hook with no script | [HIGH] |
| Brief `lens: "APEX"` | Not `founder`, `engineer`, or the active radar lens | [HIGH] |
| Returning-visitor lens comment | No storage | [HIGH] |

## What works end to end

One line: These paths are connected in source from route to store to UI. This audit did not watch them run.

| Path | Chain | Confidence |
|---|---|---|
| Open `/` without executing WebGL on the server | `index.tsx` lazy import, `ClientOnly`, `Suspense`, void fallback | [HIGH] |
| Birth timeline | `Director` phases void, coalesce, choice. Click calls `hurry` | [MED] |
| Seal a disc and climb | `selectPath` then, after seal timing, phase `ascent`. `stepShaft` mirrors altitude into `rite`. Crane uses `altitude * SHAFT_HEIGHT` (46) | [MED] |
| Pass product and interface copy | Altitude bells in `RevealMorphs` and `RevealStack` | [MED] |
| Enter the radar | Crossing altitude 0.70 locks plunge. `EngineInterior` mounts `Terminal`. Wheel calls `frameWheel` while `insideEngine === 1` | [MED] |
| Leave the radar | Backward plunge, Escape, or RETRACT calls `exitEngine` | [MED] |
| Reach the Forge and open the brief | Altitude above `SUMMIT_START` 0.98 sets phase `summit`. Button opens `BriefTerminal` | [MED] |
| Submit with no endpoint | Stub promise resolves, phase becomes `offering`, then `afterimage` | [HIGH] |
| Submit with an endpoint | `fetch` POST. Non-OK throws. UI shows `The brief was not received. Try again.` | [HIGH] |
| Read services and pricing | File routes through `CommercialShell`. Pricing CTAs return to `/` | [HIGH] |
| Page-view beacon when configured | Root `useEffect` calls `track("page_view")` | [HIGH] |

## What is broken or half-done

One line: Half-done means the control, the copy, or the proof does not match the claim next to it. No runtime exception was reproduced in this audit.

| Item | What is half-done | Confidence |
|---|---|---|
| Lead success copy | Spec says a stub should be visible. The visitor gets the same taking animation either way. Screen says `THE OFFERING WAS TAKEN`. README says `YOUR BRIEF WAS TAKEN` | [HIGH] |
| Path choice | Two lenses, one journey | [HIGH] |
| Chassis PRODUCT MORPH | Button does not drive a morph | [HIGH] |
| Radar telemetry | Decorative jitter, including defense and seismic numbers | [HIGH] |
| Docs vs code altitudes | `CLAUDE.md` says `PRODUCT_REVEAL` 0.30. Code constant is 0.28. Radar card uses a raw `0.7` | [HIGH] |
| Docs vs code phases | `CLAUDE.md` phase list omits `choice`. Code has it | [HIGH] |
| Port | README 8080, `CLAUDE.md` 8081, config silent | [HIGH] |
| Forge scan slider | Store write without a React state update. Interaction not run | [LOW] |
| Gold frame | `ROADMAP.md` (noted 2026-08-18) still asks for a human pass. Cache key is now `v16`, so that note may be stale. Pixels were not checked | [LOW] |
| Verification | Empty log. Feature specs say `implemented` and `verified_by: null` | [HIGH] |
| Production seams | Endpoints, CI, and wrangler config are unset in the repo. Whether a host outside the repo sets the env vars is unknown | [LOW] |
| Reduced-motion comment | Faster follow, shorter birth, same shaft length | [HIGH] |
| Pricing | Marketing cards. No purchase | [HIGH] |
| Template weight | Large unused UI and form dependencies ship in `package.json` | [HIGH] |
