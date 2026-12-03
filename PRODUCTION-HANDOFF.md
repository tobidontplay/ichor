# Ichor production handoff (Dec 3, 2026)

This document is a lookup-and-commands handoff only. Nothing in it authorizes creating a Vercel project, linking, connecting Git, adding a domain, deploying, merging, or force-pushing. Commands that would do those things are marked DO NOT RUN YET.

Live SHAs and branch presence below were rechecked on Tobi's Mac (account sunless, Tobis-Mac-mini) on Dec 3, 2026, morning, America/Chicago, after `git fetch origin` (remote-tracking refs only; no pull, no merge).

## 1. Vercel findings (lookup only, Dec 3 morning, nothing was created)

- CLI is `/usr/local/bin/vercel` 59.14.0, running on Node 22.20.0. `vercel whoami` is `tobidontplay`. The only team is `tobidontplays-projects`. Login is valid. Do not print any token.
- There are 17 existing projects. None is named ichor, ariadne, or apotheosis. The names are: lineup (www.lineup.buzz), v2-tobi-os (www.tobiverse.com), tobi-os, cms (www.julianaabude.com), emily-portfolio, mom-portfolio, feur, neural-nft, solarenacomingsoon-33vg (www.solarenalabs.info), solarenacomingsoon, solarenacomingsoon-3d6n (www.solarenalabs.com), solarenacomingsoon-k4hr, shayo-culture-vibes-web, floodspyweather, floodspy, d-frames-clean, cyberpunkportfolio.
- There are 5 domains on the account: julianaabude.com, lineup.buzz, solarenalabs.info, solarenalabs.com, tobiverse.com. `apotheosislabs.xyz` is not on the account. `vercel domains inspect apotheosislabs.xyz` returned Domain not found.
- The repo to use is GitHub `tobidontplay/ichor` (`https://github.com/tobidontplay/ichor`), not Ariadne. The Mac checkout `/Users/sunless/repos/ichor-v2` is a local checkout of ichor. `ichor-v2` is not a separate GitHub repo. Do not use `/Users/sunless/repos/ichor` or `/Users/sunless/ariadne/ariadne` as the production checkout.
- `vercel.json` already sets `framework` to null, `installCommand` to `npm ci`, and `buildCommand` to `npm run build` (that script is `vite build`). `vite.config.ts` has `nitro: { preset: "vercel" }`. There is no `engines` field in `package.json`. This morning's production build of the swallow tip used Nitro runtime `nodejs24.x`. Local Node is 22.20.0. A Node version should be set on the Vercel project when it is created. Do not pretend one is already set. CLI 59.14.0 has `vercel project update <project-name> --node-version 22.x` or `24.x` (verified from `vercel project update --help`). That command is later only.
- That production build succeeded (`tsc` and `vite build` exit 0) and was not deployed. Warnings only: a vite-tsconfig-paths suggestion, and `lenses-*.js` at about 879 kB, over Vite's 500 kB chunk warning. Output is `.vercel/output`, which is gitignored.
- MUST NOT connect GitHub `main` as-is. `origin/main` is `9340750`. Swallow branch `rite-v2-swallow-clean` is `a644184`, 47 commits ahead of `origin/main`. A Git-connected project that builds `main` would build that older `main`. `docs/DEPLOY.md` already warns that connecting the GitHub integration deploys every push to `main`, and that using both that integration and the GitHub Actions deploy job would deploy twice. There is also `.github/workflows/build.yml`, whose deploy job runs on `main` when the Vercel secrets `VERCEL_TOKEN`, `VERCEL_ORG_ID`, and `VERCEL_PROJECT_ID` exist.

## 2. Branch map

### Ichor (`tobidontplay/ichor`)

Mac checkout: `/Users/sunless/repos/ichor-v2`.

- The served folder stays `rite-v2-unified-surface` at `0faeea0` (full SHA `0faeea0a2164fdbd8af2a833dffff0baf4ca3854`). It is clean and 35 commits ahead of `origin/rite-v2-unified-surface` (`f500e12`). Do not check out a different branch in this folder. Do not kill Mac Vite PID 2953 or Ariadne PID 2794. Do not change the `node_modules` symlink (`/Users/sunless/repos/ichor-v2/node_modules` -> `/Users/sunless/repos/ichor/node_modules`).
- `rite-v2-swallow-clean` is at `a644184` (Mac worktree `/Users/sunless/repos/ichor-v2-swallow-wip`). It is already pushed. Merge-tree versus `origin/main` is conflict-free but would DELETE six files still on `main`:
  - `src/experience/gl/Vein.tsx`
  - `src/experience/gl/Wordmark.tsx`
  - `src/experience/gl/wordmarkTexture.ts`
  - `src/experience/ichor/IchorDroplets.tsx`
  - `src/experience/ichor/RevealMorphs.tsx`
  - `src/experience/ichor/products.ts`
  Those deletions come from earlier unified-surface history, not the swallow commit. Do not merge until that is resolved. Merging would also change about 65 files versus `main`. Rechecked live: 47 commits ahead of `origin/main`, 65 paths changed, the same six deletions.
- Slice branches were created mostly off swallow (`669e2a8` / `a644184`), not off `0faeea0`. The product/description branch is supposed to be off `0faeea0`. As of this morning's fetch, none of the slice or plan branches below were on `origin` except `rite-v2-swallow-clean` and `rite-v2-unified-surface`. Local presence on this Mac:

  - `wip-morph-reveal-texts`: not present on this Mac after fetch.
  - `wip-text-readability`: not present on this Mac after fetch.
  - `wip-choice-lens-timing`: local commit in Mac worktree `/Users/sunless/repos/ichor-wip-choice-lens-timing` at `69bcf51`, off swallow. A box copy was also seen at `4c9033d`. Not pushed yet. Do not describe this slice as finished; work was still in progress as of 7:23 AM America/Chicago.
  - `wip-summit-neck-look`: local, Mac worktree `/Users/sunless/repos/ichor-wip-summit-neck-look` at `e7ad4cb`. Not on origin after fetch.
  - `wip-shoe-sole-underside`: not present on this Mac after fetch.
  - `wip-ladder-layout`: local, Mac worktree `/Users/sunless/repos/ichor-wip-ladder-layout` at `da73868`. Not on origin after fetch.
  - `wip-unit-tests`: local, Mac worktree `/Users/sunless/repos/ichor-wip-unit-tests` at `e4120fc`. Not on origin after fetch.
  - `wip-framerate`: not present on this Mac after fetch.
  - Production build: no branch. The build succeeded, no source change, not deployed.
  - `wip-product-desc-off-left`: intended off `0faeea0` / `328a24d`. Moves product description off the left card into light blue text and removes the color selector. Being extended with scroll-reveal, color-walk dwell, and vein-join fix. Bottle and ring are not enabled at the old PRODUCT_FORMS windows because they overlap the color walk, shoe-out, and mess. This branch was not present on this Mac after fetch.

- Plan branches off `0faeea0`. Rechecked on origin just before this file was committed:
  - `plan-scroll-arc` exists on origin at `a97b442` (`docs: scroll-arc plan`), Mac worktree `/Users/sunless/repos/ichor-plan-scroll-arc`. One commit ahead of `0faeea0`.
  - `plan-product-restoration` exists on origin at `d3f1db4` (`docs: product restoration plan`), Mac worktree `/Users/sunless/repos/ichor-plan-product-restoration`. One commit ahead of `0faeea0`.
  - `plan-morph-reveal-texts` exists on origin at `9d36588` (`docs: morph-reveal text plan`), Mac worktree `/Users/sunless/repos/ichor-plan-morph-reveal-texts`. One commit ahead of `0faeea0`.
  - `docs-production-handoff` is this document's branch, created off `0faeea0` in a new worktree, not in the served folder. It did not exist on origin before this push.
- Arc-beat implementation branches are not created yet.

### Ariadne (a different repo)

Ariadne is not the Ichor production repo. Local checkout: `/Users/sunless/repos/ariadne`. Do not touch `/Users/sunless/ariadne/ariadne`.

Live state, rechecked this morning:

- The checkout is currently on `main` at `46d30ac`, 8 commits behind `origin/main` (`9be2e41`). It is not currently checked out on the WIP branch.
- Branch `wip-live-scan-oct13` exists locally and on origin at `e020aaa`, off `46d30ac`, and is already pushed.
- Merge-tree of `origin/main` and `wip-live-scan-oct13` is not clean. There are 17 conflicts (10 changed in both, 7 added in both):
  - DASHBOARD.md
  - dashboard.json
  - docs/ai-log/index.md
  - docs/architecture/overview.md
  - docs/content/ideas.md
  - docs/current-state.md
  - docs/implementation-plan.md
  - docs/learning/questions.md
  - scan.py
  - web/server/live/checkouts.ts
  - web/server/live/github.ts
  - web/server/live/machine.ts
  - web/server/live/runtime.ts
  - web/server/live/store.ts
  - web/server/room.ts
  - web/src/App.tsx
  - web/vite.config.ts
- Do not merge. Do not resolve those conflicts from this handoff.

## 3. Standing constraints

- No Forge word in any Ichor UI section, copy, or label. That word is reserved for Tobi's MVC framework.
- No offering language.
- No em dashes.
- Performance work must not drop any visual. Do not lower resolution. Do not turn adaptive DPR on. Do not use `?march=relaxed`.
- Radar mesh / scan-plane integration is excluded. Do not touch it.
- Do not merge to main. Do not deploy. Do not force-push. Do not delete branches, files, or history.
- Do not rewrite wall wording ("14 rows. Room for 6." and the rest). Do not invent a product name or price. Current placeholder product copy stays until Tobi approves real copy.
- Copy lives in `src/experience/core/strings.ts`.

## 4. Still open on Tobi's side

- Morph-reveal wording past the two-line direction. Direction already given, not a new voice rewrite:
  - Shoe: "The same material does not stay a column." / "Next it becomes a product."
  - Orders: "Ichor can take this in." / "What comes out is an interface, still joined to the body."
  - Summit: one pair before the three switches: "You can try the material here." / "The same Ichor can be a product, an interface, or a place."
  - Do not use preset. Do not name Scan. Do not use the reserved Forge word. Do not replace "WHAT MOST TEAMS START WITH". Flag if windows must move.
- Choice lens target time. No exact grow target was agreed. Remeasure is in progress.
- Domain attachment for apotheosislabs.xyz (not on the Vercel account; DNS at the registrar is still needed after the domain is added).
- Also still open:
  - Whether bottle and ring may be restored, since the old windows would overwrite the color walk, shoe-out, and orders pour.
  - Summit replacement is not to be implemented from this handoff.
  - A Web3Forms real key must not be committed.
  - "From sheet" and other unapproved swallow copy.
  - Whether to push `rite-v2-unified-surface` itself.

## 5. Order to tackle production

1. Create the Vercel project from the ichor repo, not from `main` as the production branch, and not from Ariadne.
2. Attach apotheosislabs.xyz (and www if wanted) and set DNS.
3. Merge slices only after conflicts are resolved, including the six-file deletion warning on swallow into main, and the seventeen Ariadne conflicts. Do not merge first.

## 6. Commands

Every command below has a `cd` target. Anything that would create a project, link, connect Git, add a domain, merge, or deploy is marked **DO NOT RUN YET** and should be run only when Tobi is ready. Command shapes were checked against Vercel CLI 59.14.0 (`vercel --help` and subcommand help) on this Mac. Flags that do not appear in that help are not invented here.

Mac Ichor checkout: `/Users/sunless/repos/ichor-v2`

GitHub repo: `https://github.com/tobidontplay/ichor`

Existing `docs/DEPLOY.md` already describes dashboard import as Framework Other, install/build from `vercel.json`, and an empty output directory (Nitro writes `.vercel/output`, which Vercel picks up).

### 6.1 Inspect (safe to run)

These are read-only lookups plus a fetch of remote-tracking refs. They do not create a project, link, deploy, or merge.

```
cd /Users/sunless/repos/ichor-v2
git remote -v
git fetch origin
git rev-parse HEAD origin/main origin/rite-v2-swallow-clean origin/rite-v2-unified-surface
vercel whoami
vercel project list
vercel domains ls
vercel domains inspect apotheosislabs.xyz
```

`vercel project list` is the subcommand documented in CLI 59.14.0 `vercel project --help`. Confirm the remotes point at `tobidontplay/ichor`. After fetch, expect the served HEAD to stay `0faeea0` if you ran this in the served folder and did not check out another branch.

### 6.2 Create the Vercel project later (DO NOT RUN YET)

Do not run these until Tobi is ready to create the project. Do not run them from Ariadne, and do not run them from `/Users/sunless/repos/ichor`. The root directory for this checkout is the repo root (where `vercel.json` and `vite.config.ts` live), not a subdirectory.

Verified CLI shape from `vercel project add --help` and `vercel link --help`:

```
cd /Users/sunless/repos/ichor-v2
vercel project add <project-name>
vercel link --yes --team tobidontplays-projects --project <project-name>
```

Framework is already `null` in `vercel.json` (Other). Install is `npm ci`. Build is `npm run build`. Leave the output directory empty, as `docs/DEPLOY.md` says.

Set a Node version on the project after it exists. CLI 59.14.0 documents this (DO NOT RUN YET):

```
cd /Users/sunless/repos/ichor-v2
vercel project update <project-name> --node-version 22.x
```

Use `24.x` instead if that is the chosen runtime. This morning's local swallow production build used Nitro runtime `nodejs24.x`; the Mac Node is 22.20.0. Pick deliberately. `package.json` has no `engines` field.

There is no safe non-interactive CLI flag in 59.14.0 for setting the Git production branch away from `main`. `vercel project update --help` has no production-branch option, and `vercel git connect --help` does not take a branch. Set Production Branch in the Vercel project Git settings to something other than `main` before connecting the repo. Do not invent a click path beyond that settings control.

Then, only after the project's production branch is not `main` (DO NOT RUN YET):

```
cd /Users/sunless/repos/ichor-v2
vercel git connect https://github.com/tobidontplay/ichor
```

Warning: connecting Git while the production branch is still `main` would build `9340750`, the current `origin/main`, not the swallow tip and not the served unified-surface tip. Also remember `docs/DEPLOY.md`: the GitHub integration deploys every push to the production branch, and combining that with the Actions deploy job in `.github/workflows/build.yml` would deploy twice.

Do not run `vercel deploy` or `vercel --prod` as part of this handoff.

### 6.3 Attach the domain later (DO NOT RUN YET)

Do not run this until the project exists and Tobi is ready to attach the domain. Verified shape from `vercel domains add --help`: `vercel domains add domain [project]`.

```
cd /Users/sunless/repos/ichor-v2
vercel domains add apotheosislabs.xyz <project-name>
```

If www is wanted, add that too, later only:

```
cd /Users/sunless/repos/ichor-v2
vercel domains add www.apotheosislabs.xyz <project-name>
```

Then set the DNS records Vercel shows at the registrar. `docs/DEPLOY.md` says an A record for the apex and a CNAME for `www`.

### 6.4 Fetch and inspect Ichor branches (safe to run)

Run these in the served checkout. They do not merge and they do not check out another branch there.

```
cd /Users/sunless/repos/ichor-v2
git fetch origin
git log --oneline origin/main..origin/rite-v2-swallow-clean
git merge-tree $(git merge-base origin/main origin/rite-v2-swallow-clean) origin/main origin/rite-v2-swallow-clean | head
git diff --name-status origin/main...origin/rite-v2-swallow-clean --diff-filter=D
```

Expect the six deletions listed in section 2.

Once a slice branch is pushed, use the same pattern with the full branch name, for example:

```
cd /Users/sunless/repos/ichor-v2
git fetch origin
git log --oneline origin/main..origin/wip-choice-lens-timing
git merge-tree $(git merge-base origin/main origin/wip-choice-lens-timing) origin/main origin/wip-choice-lens-timing | head
git diff --name-status origin/main...origin/wip-choice-lens-timing --diff-filter=D
```

Repeat with `origin/wip-morph-reveal-texts`, `origin/wip-text-readability`, `origin/wip-summit-neck-look`, `origin/wip-shoe-sole-underside`, `origin/wip-ladder-layout`, `origin/wip-unit-tests`, `origin/wip-framerate`, and `origin/wip-product-desc-off-left` only after each exists on origin.

For local-only slice branches, inspect the worktree or compare against the correct base. Swallow-based slices (most of the nine) are not based on `0faeea0`. Product/description work is based on `0faeea0`.

```
cd /Users/sunless/repos/ichor-wip-choice-lens-timing
git log --oneline origin/rite-v2-swallow-clean..HEAD
git status -sb
```

```
cd /Users/sunless/repos/ichor-wip-summit-neck-look
git log --oneline origin/rite-v2-swallow-clean..HEAD
```

```
cd /Users/sunless/repos/ichor-wip-ladder-layout
git log --oneline origin/rite-v2-swallow-clean..HEAD
```

```
cd /Users/sunless/repos/ichor-wip-unit-tests
git log --oneline origin/rite-v2-swallow-clean..HEAD
```

If `wip-product-desc-off-left` is present locally later:

```
cd /Users/sunless/repos/ichor-v2
git log --oneline 0faeea0..wip-product-desc-off-left
```

Do not combine or merge the nine slice branches from this handoff. Combining them later will likely conflict on `src/experience/ui/Middle.tsx`, `src/experience/core/strings.ts`, and possibly `AltitudeLadder.tsx` / `IchorSurface.tsx`.

### 6.5 Swallow into main later (DO NOT RUN YET)

Do not run any merge now. Do not create the throwaway worktree until Tobi is ready, and never merge inside the served folder `/Users/sunless/repos/ichor-v2`. Only after the six-file deletion warning is resolved would a merge look like this, in a throwaway worktree:

```
cd /Users/sunless/repos/ichor-v2
git worktree add /Users/sunless/repos/ichor-merge-check origin/main
cd /Users/sunless/repos/ichor-merge-check
git switch -c merge-check-swallow
git merge --no-commit --no-ff origin/rite-v2-swallow-clean
# inspect the six deletions, resolve, only then would anyone commit
git merge --abort
```

Do not actually run this merge. Do not leave a merge-check worktree in place from this handoff.

### 6.6 Ariadne later (DO NOT RUN YET for merge; inspect is safe)

Ariadne is a different repo. Inspect is safe. A merge is only after the 17 conflicts are resolved, and even then do not run it now. Never use `/Users/sunless/ariadne/ariadne`. The live checkout `/Users/sunless/repos/ariadne` is on `main` at `46d30ac`; inspect the WIP branch by name without checking it out unless Tobi wants that.

Safe inspect:

```
cd /Users/sunless/repos/ariadne
git fetch origin
git log --oneline origin/main..wip-live-scan-oct13
git merge-tree $(git merge-base origin/main wip-live-scan-oct13) origin/main wip-live-scan-oct13
```

Later form only, after the 17 conflicts are resolved, in a new worktree, not in a way that disturbs an unexpected checkout, with abort. DO NOT RUN YET:

```
cd /Users/sunless/repos/ariadne
git worktree add /Users/sunless/repos/ariadne-merge-check origin/main
cd /Users/sunless/repos/ariadne-merge-check
git switch -c merge-check-live-scan
git merge --no-commit --no-ff wip-live-scan-oct13
# inspect and resolve the 17 conflict paths listed in section 2, only then would anyone commit
git merge --abort
```

The 17 conflict paths are: DASHBOARD.md, dashboard.json, docs/ai-log/index.md, docs/architecture/overview.md, docs/content/ideas.md, docs/current-state.md, docs/implementation-plan.md, docs/learning/questions.md, scan.py, web/server/live/checkouts.ts, web/server/live/github.ts, web/server/live/machine.ts, web/server/live/runtime.ts, web/server/live/store.ts, web/server/room.ts, web/src/App.tsx, web/vite.config.ts.
