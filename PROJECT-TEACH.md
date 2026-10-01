# PROJECT-TEACH

Curriculum for the owner, the next agent, and a tutor. Claims are specific enough to defend from the files named here. This audit did not run the app.

## 1. Mental model

Ichor is one organism with two organs and a front office.

The organism is a single React Three Fiber canvas (`GoldenRite`) driven by a mutable object called `rite`. The visitor does not scroll a document. They add velocity to a number, `shaft.target`, from 0 to 1. The camera's Y is that altitude times `SHAFT_HEIGHT` (46). Gold on screen is one material pretending to be a sphere, a column, a disc, a ring, a plane, or a solid silhouette.

The two organs are data, not components you swap:

- **ICHOR** is the body. `ENGINES[0]` sits at altitude 0.42 and `hasInterior: false`. Passing it stretches a film. It does not open a second canvas.
- **TOMOGRAPHY RADAR** is the only interior. `ENGINES[1]` sits at 0.70 and `hasInterior: true`. Crossing it locks vertical travel and spends further input on `plunge`.

The front office is two ordinary routes, `/services` and `/pricing`, that must render with no WebGL.

Quiz-ready claims:

- There are three clocks, and they are not the same loop. The Director's `useFrame` (from `@react-three/fiber`) advances the birth and the crane. `useShaftStep` runs `stepShaft` on the DOM clock in `src/experience/useFrame.ts`, because the main canvas is set to frameloop `"never"` while a second canvas is mounted and `rite.insideEngine === 1`. The radar scene has its own fiber `useFrame`.
- `rite` is not React state and not zustand. The only zustand store is `useApotheosis` inside the radar.
- Phase order in code is `void`, `coalesce`, `choice`, `ascent`, `summit`, `offering`, `afterimage`. `CLAUDE.md` omits `choice`. Defend the code.
- Positive input means ascend. `GoldenRite` multiplies wheel `deltaY` by `0.00042` before `input()`.

## 2. Architecture

Numbered data flow for one visit that reaches the afterimage:

1. TanStack Start renders `__root.tsx` on the server. `index.tsx` does not import `GoldenRite` at module top level. It `lazy()`-imports it behind `ClientOnly` and `Suspense`. The server paints a void `div`.
2. In the browser, `GoldenRite` mounts one `<Canvas>`. `onCreated` calls `wireFrameLoop(setFrameloop)` and sets clear color near `#020204` with `NoToneMapping`, because `Post.tsx` applies ACES itself.
3. `Director` (fiber, priority `-1`) adds capped `dt` into `rite.t` and `rite.phaseT` and switches phases. Birth signals (`gather`, `wordmark`, `shatter`, `veinForm`, `bootDone`) are exponential approaches, not CSS tweens.
4. A click calls `hurry()`, which sets `rite.timeScale` to 3.4 only in `void` or `coalesce`.
5. At the end of coalesce, phase becomes `choice`. A disc calls `selectPath("founder" | "engineer")`. When `sealLock` exceeds 0.9 the phase becomes `ascent` and `resetShaft()` runs once.
6. Wheel, touch, and keys call `input(d)` in `engine.ts`. A fixed 1/120s substep integrates velocity. `stepShaft` critically damps `shaft.altitude` toward `shaft.target` and copies altitude, plunge, lock, and `insideEngine` onto `rite`.
7. `RevealMorphs` and `RevealStack` read `rite.altitude`. Product presence is a bell around 0.28. Interface presence is a bell around 0.50.
8. If `shaft.target` crosses 0.70, `lock` becomes the radar index and further positive input increases `plunge`. `EngineInterior` maps plunge to radar `scanDepth` as `0.05 + plunge * 0.3` while the shaft is moving, and at plunge `>= 0.55` sets lens `"defense"`.
9. While resident, wheel calls `frameWheel` (zoom 1 to 3) instead of `input`, until zoom is back near 1.02 and the user wheels up. Then the shaft can retract.
10. `useShaftStep` sees more than one `<canvas>` and `insideEngine === 1`, and pauses the main fiber loop. The DOM clock keeps easing `rite.membrane` so retreat still moves the film.
11. Altitude above 0.98 sets phase `summit`. `ForgePanel` writes `rite.forge`, `rite.forgeCycle`, `rite.forgeUi`, and `rite.forgeSlice`. `Forge.tsx` reads them every fiber frame.
12. `BriefTerminal` builds a `LeadPayload` and calls `submitLead`. On resolve it waits 650ms and `setPhase("offering")`. `Director` advances `rite.offering` and, at 1, sets `afterimage`.
13. `/services` and `/pricing` never enter this chain. They render `CommercialShell`.

Quiz-ready claims:

- Pausing the canvas by the `frameloop` prop would remount the scene. The code uses the store setter from `onCreated` instead. Defend that from the comment in `useShaftStep.ts`.
- `THRESHOLDS` in `rite.ts` is `ENGINES.map(...)`. Altitudes are not copied by hand into the seal list.
- `services.tsx` imports `ENGINES` from `engines.ts`. That module imports nothing. It does not import `three`. The ADR's warning is about importing the WebGL module, not about importing this constant file.

## 3. Key decisions

### Decision: WebGL stays off the server

- Why: TanStack Start renders routes on the server. Three.js and a canvas do not belong in that render.
- Evidence: `src/routes/index.tsx` lazy import. ADR `docs/architecture/decisions/001-client-only-webgl.md`.
- Defense prompt: What single import would put Three back on the server, and which current route import is still safe?

### Decision: `rite` is a mutable module

- Why: A `useState` write inside a frame loop re-renders the React tree every frame.
- Evidence: `src/experience/rite.ts` header comment. `Instrument.tsx` writes `textContent` from `requestAnimationFrame` instead of rendering the numbers as React children.
- Defense prompt: Name one field that is React state on purpose (`ForgePanel`'s `phase`) and one field that must not be (`rite.altitude`). What breaks if altitude becomes state?

### Decision: The shaft clock lives outside the canvas

- Why: The main canvas stops drawing inside the radar. Scroll-out must keep integrating or the visitor is trapped.
- Evidence: `useShaftStep.ts` calls `stepShaft` on the DOM `useFrame`. `GoldenRite` pauses via `wireFrameLoop`.
- Defense prompt: Which two conditions must both be true before the main loop pauses? Why is "inside the engine" not enough?

### Decision: One substance, six domains, one program cache key per domain

- Why: The gold look is the product. Six meshes should not be six materials that drift apart.
- Evidence: `createIchorMaterial` in `substance.ts`. `customProgramCacheKey` returns `` `ichor-${domain}-v16` ``.
- Defense prompt: Why is a manual version suffix in that key a bug waiting to happen? What did `ROADMAP.md` say the trailing comma did?

### Decision: ICHOR has no interior

- Why: The shaft is the interior of the material. A second ICHOR room would duplicate the body.
- Evidence: `engines.ts` `hasInterior: false` and the comment above `ENGINES`. `enter()` seeks past ICHOR instead of locking.
- Defense prompt: If someone sets `hasInterior: true` on ICHOR, which function starts locking the scroll, and what UI copy currently says "THIS IS THE BODY / CONTINUE ASCENDING"?

### Decision: Leads are an env seam, not a server function

- Why: The repo has no database. The client should boot without a backend.
- Evidence: `src/lib/leads.ts`. No `createServerFn` in `src/`. `start.ts` still installs CSRF for server functions that do not exist.
- Defense prompt: Why must the endpoint URL be a `VITE_` variable, and why is that also the reason it cannot hold a secret?

### Decision: Springs and exponential blends, not linear tweens, on the rite

- Why: Design law in `CLAUDE.md`: no hard cuts.
- Evidence: `expo` and `spring` in `rite.ts`. Director camera uses `spring(...)`.
- Defense prompt: Where does the radar violate that law on purpose? Cite `easeInOut` in `engines/radar/scene.tsx`. Is a smoothstep still a cut?

## 4. Technologies

| Name | What it is here | Why it is here | Defense |
|---|---|---|---|
| TanStack Start | File routes, SSR, `src/server.ts` entry | One app for the canvas and the commercial pages | Why is the canvas a lazy child of `/` instead of a second deployable? ADR 001 answers this. |
| React 19 | UI for routes and for R3F components | The Lovable template and the experience are both React | Which hot path avoids React renders? |
| React Three Fiber | Declarative Three scene | The rite is a scene graph plus a clock | What does `useFrame` from `fiber` subscribe to, as opposed to `src/experience/useFrame.ts`? |
| drei `Environment` | Gold probe | A metalness-1 surface with no environment reflects black | Why is `GoldEnvironment` mounted twice? |
| postprocessing | Finish pass and radar composer | ACES, bloom, aberration, vignette live in the frame, not in CSS | Why is the renderer `toneMapping` set to `NoToneMapping`? |
| Tailwind v4 | Utilities and the void / ichor / instrument tokens in `styles.css` | Commercial pages and HUD chrome | Where is the real void color enforced in WebGL, not only in CSS? |
| zustand | Radar lens, scan depth, pipeline | The radar was written as its own instrument | Why is the shaft not in that store? |
| Vite 8 + nitro beta | Dev and the Cloudflare-shaped build | Lovable's `vite-tanstack-config` | What file would you expect for a real Cloudflare app that this repo does not contain? |
| TypeScript strict | `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` | The experience indexes arrays constantly (`ENGINES[i]!`) | What does the `!` after `ENGINES[i]` admit? |
| JetBrains Mono via Google Fonts | The only display face | Design law | What fails closed if the font request is blocked? The WebGL gold, or the HUD letters? |

## 5. Failure modes

- **Stale shader program.** `customProgramCacheKey` is a static string ending in `v16`. Edit GLSL and forget to bump it, and HMR can keep the old program. `ROADMAP.md`: a trailing comma once compiled no substance shader, so the analytic gold probe never ran and the vein disappeared.
- **Black pierce.** A fresh WebGL canvas is black. `EngineInterior` holds content at opacity 0 until `document.querySelectorAll("canvas").length > 1`, then fades over 300ms on a gold backing. If that count is wrong, the visitor sees void or a pop.
- **Trapped inside the radar.** If `stepShaft` ran only on the fiber clock, pausing the main loop would freeze plunge. Escape and RETRACT call `exitEngine`, which zeros plunge target but does not seek. Backward input has to keep integrating.
- **Silent lost lead.** Unset `VITE_LEAD_ENDPOINT` resolves. The UI then plays the taking. A failed POST is the path that shows "The brief was not received." Success and stub look the same.
- **Open tab, old program.** Roadmap caveat: a live tab keeps the old compiled program until reload. A cache-key bump does not refresh a tab that never recompiled.
- **SSR regression.** Importing `GoldenRite`, `three`, or `substance.ts` from a route module pulls WebGL into the server graph. `engines.ts` is the allowed slice.
- **Reduced motion overclaim.** `shaft.reduced` changes damping (14 vs 6.2) and birth durations. It does not shorten the 0 to 1 altitude. A motion-sensitive visitor still crosses the whole shaft.
- **Fake certainty.** Radar telemetry jitters threat level, fault depth, and swarm count. A tutor should treat those strings as theater. The voxel field is the real geometry. The numbers are not measurements of it.
- **Two lockfiles.** `package-lock.json` and `bun.lock` can diverge. `project.yaml` says npm. A bun install can resolve a different tree than the lock the last npm install wrote.
- **Doc drift as a defect.** `PRODUCT_REVEAL` is 0.28 in code and 0.30 in `CLAUDE.md`. An agent who "fixes" the code to match the doc moves the silhouettes.

## 6. Conventions

- Gold is the only warm light. Cyan is instrumentation. Void is `#020204` in the README and the clear color in `GoldenRite` (`0.0018, 0.0018, 0.004` in linear, comment says it reads `#020204` after ACES). White-hot is the flash (`uFlash` in `Post.tsx`).
- JetBrains Mono, wide tracking, small type. HUD ink is the instrument token, not white body copy. The afterimage line uses the class `ichor-line`.
- No em dashes in product copy. This teaching file follows that rule.
- Motion on the rite uses `expo` and `spring` from `rite.ts`. Do not add a linear `t += dt` fade for a new rite beat. The radar dissolve is the existing exception (`easeInOut` in `scene.tsx`).
- Add a signal by adding a field on `rite` (or `shaft`), driving it from a frame loop, and reading it in the mesh. Do not put it in React state if it changes every frame.
- Altitudes are edited in `engines.ts` only. `THRESHOLDS` derives from `ENGINES`. Reveal constants `PRODUCT_REVEAL`, `INTERFACE_REVEAL`, `SPATIAL_PLUNGE`, and `SUMMIT_START` live beside `ENGINES`.
- The main canvas pause is imperative. Do not pass a changing `frameloop` prop.
- Do not import mercury. Do not remount `_retired`.
- `window.__drive` is the supported way to seek during a headless check. Do not invent a second debug global.
- Feature status for Ariadne lives in spec frontmatter, not in a prose "Status: Done" line alone. Those prose lines still exist and they disagree with `verified_by: null`. Trust the frontmatter validation block.
- Commercial pages stay free of `three`. They may import `engines.ts`.

## 7. Open questions

A tutor can grade an answer against `PROJECT-GOALS.md` questions with the same numbers.

1. The listen port is not in config. Any numeric answer that is not pinned in `vite.config.ts` is a guess.
2. Production env vars are not in the repo. "It posts to Apotheosis" is a bluff unless the student can point at a host.
3. A visible stub is a product decision. The code currently hides it. Defending the code means admitting the brief's second checkbox is unmet.
4. Path choice is cosmetic. A good answer cites `selectPath` and shows that no ascent branch reads `rite.path`.
5. Afterimage copy is a one-line dispute between `README.md` and `Instrument.tsx`. The screen follows the component.
6. The pixel harness is specified and not committed. Saying "we have visual tests" is a bluff. `_scratch/` is gitignored and absent.
7. Case-study sentences are string literals. Nothing in git marks them as client-approved.
8. `$40K` is a string in `pricing.tsx`. There is no price object and no charge call.
9. Every pricing CTA is `<Link to="/">`. There is no license route.
10. `src/components/ui` is the Lovable or shadcn template. Deleting it is a dependency decision, not a rite decision. It is unused by routes.
11. Mercury is reference source in the live tree. `CLAUDE.md` forbids mounting it. Moving it is a hygiene choice the docs have not made.
12. The visual sign-off in `ROADMAP.md` is dated 2026-08-18 and still open. The shader key has since moved. Whether the note is stale is exactly the question a screenshot would close.
