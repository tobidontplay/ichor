# PROJECT-GOALS

## Stated goal

From `README.md`:

> A cinematic WebGL product demonstration for Apotheosis Labs. One unbroken journey from void, through the birth of a golden wordmark and the formation of the Ichor vein, up that solid liquid-gold vein as it morphs into products and interfaces, paired with a Tomography Radar that reveals what is inside, ending in The Forge: a hands-on playground where the visitor shapes Ichor, scans it, and submits a brief. Commercial layer at `/services` and `/pricing`.

From `specs/project-brief.md`:

> Ichor sells two capabilities: liquid gold that adopts a form, and a tomography radar that scans it. The commercial pages are separate routes. The rite is client-only WebGL.

## Inferred goal [INFERRED]

The repo is a sales room that has to feel like a material, not a brochure. A visitor should watch one gold substance become a product, an interface, and a terrain, then look inside it with the radar, then leave a brief at the summit. `/services` and `/pricing` exist so the same story can be read without a GPU. A second job, added in the 2026-09-25 docs pass, is to make that room legible to Ariadne and to a student who wants to sound like the person who built it. The code is ahead of the proof: the journey is written, and the verification log is empty.

## Success criteria

Quoted from `specs/project-brief.md` (both boxes are unchecked):

1. "The rite plays from void to the Forge on one canvas, and /services and /pricing render without WebGL."
2. "A brief either hits VITE_LEAD_ENDPOINT or is visibly a stub. Both states are already in src/lib/leads.ts."

[PROPOSED] A third criterion the brief does not state, taken from `ROADMAP.md` and `docs/verification.md`: a recorded `tsc`, lint, and build, plus one committed or otherwise repeatable look at the gold frame, before any feature spec moves from `implemented` to `verified`.

## Non-goals

Quoted or tight paraphrases of what the repo already refuses:

- Remounting `_retired/engines`. `specs/project-brief.md` and `CLAUDE.md`: Alpha (prism) and Gamma (vault) stay archived.
- Remounting `src/experience/engines/mercury/`. `CLAUDE.md`: the live substance is `src/experience/ichor/substance.ts`.
- A unit-test suite as the definition of done. `specs/project-brief.md` lists that as out of scope. The README names `tsc`, lint, build, and a pixel pass instead.
- Guessing a dev port. `specs/project-brief.md`: "A guessed dev port." `project.yaml` leaves `port: null`.
- Putting a secret in `VITE_*`. `docs/architecture/security.md`.
- Rewriting published git history. Lovable block in `AGENTS.md`.
- A dashboard product. `/services` copy says the environments are not dashboards.

Not stated, and not built: accounts, a database, checkout, or a real scan of a customer's geometry.

## Target user

Quoted from `specs/project-brief.md`:

> A prospective client of Apotheosis Labs, and the author running the rite.

The commercial copy adds a buyer who might license the framework, commission a build, or retain the authors (`src/routes/pricing.tsx`). The FOUNDER disc says "I COMMISSION ENVIRONMENTS". The ENGINEER disc says "I BUILD WITH THE FRAMEWORK". Those labels are the only split. The shaft after the click is the same for both.

## Stage

**polished**

The journey, the two commercial pages, and the brief UI are implemented, and commit `1402081` is an experience-polish pass, but `docs/verification.md` is empty and the lead, analytics, and deploy seams are unset in the repo, so this is a polished demo and not a production system.

## Questions for the user

1. Which listen port should `project.yaml` record, and should `vite.config.ts` pin it so README (8080) and `CLAUDE.md` (8081) cannot drift?
2. Is there a host you call production, and are `VITE_LEAD_ENDPOINT` and `VITE_ANALYTICS_ENDPOINT` set there?
3. When the lead endpoint is unset, should the visitor see the words "this was not sent", or is the silent taking (same afterimage as a real POST) the demo you want?
4. Should FOUNDER and ENGINEER change the shaft, the case-study copy, the pricing path, or the brief's `lens` field, or should they stay a ceremonial seal?
5. Which afterimage line is canonical: README's "YOUR BRIEF WAS TAKEN", or `Instrument.tsx`'s "THE OFFERING WAS TAKEN"?
6. Should the pixel harness move out of gitignored `_scratch/` into the repo, and is adding `puppeteer-core` acceptable?
7. Are the case lines (footwear, flight deck, luxury objects) approved stories or placeholder fiction?
8. Is "FROM $40K" an offer you will honor, or demo copy on the pricing cards?
9. Should pricing CTAs stay as links back into the rite, or become separate license, commission, and retainer flows?
10. Is the unused `src/components/ui` kit, plus `zod`, `recharts`, and React Query, intentional Lovable template weight or something you want removed later?
11. Should `src/experience/engines/mercury/` stay beside the live substance as reference, or move under `_retired/`?
12. Who is the human (or the capture script) that closes the open visual check in `ROADMAP.md`?
