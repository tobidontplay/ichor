# Roadmap and known gaps

Working list of what is still missing, unverified, or known-broken. Work off this file: fix an item, then strike it out. Each item is dated when noted.

## Pending visual confirmation (priority)

- [ ] The two just-shipped visual fixes need a human (or vision-capable model) pass to confirm they actually look right. Both were shader-verified, but no human eye has checked them yet. Noted 2026-08-18.
  - **Sphere read as built from golden dust.** Field dust brightened and enlarged during the birth (Field.tsx), plus a surface grain term `uGrain` carrying bright motes on the sphere body while it assembles (substance.ts, Wordmark.tsx).
  - **Ichor vein visibility.** Root cause was a GLSL trailing comma that failed to compile every substance shader, so the analytic gold probe never ran. Fixed; the vein renders as a warm-gold column. Caveat: an open browser tab keeps the old compiled WebGL program, so hard-reload or restart `npm run dev` to see it. `customProgramCacheKey` was bumped to `-v3` for exactly this.

## The vein

- [ ] The vein mesh only appears once `rite.bootDone > 0.05` (after the birth completes). During the coalesce phase the column is hidden by design. Confirm the shatter-to-vein beat reads as one continuous gesture.
- [ ] Ascent dust bend and vein dust interplay could use an aesthetic pass.

## Verification tooling

- [ ] No test suite. The current gate is `tsc` + `lint` + `build`, plus ad-hoc headless puppeteer captures. Capture/analyze scripts live in `_scratch/` (gitignored) and need `puppeteer-core`, which is not in devDependencies.
- [ ] Formalize a committed verification harness (a `tools/` dir) using the established puppeteer-core + pngjs pixel-classification pattern, so regressions are catchable by anyone, not just ad-hoc scripts.

## Technical debt

- [ ] THREE.Clock deprecation warnings in the dev log: migrate to THREE.Timer.
- [ ] `customProgramCacheKey` is a static per-domain string. Every shader edit needs a manual version bump or stale HMR programs reappear. Automate it by hashing the shader source.
- [ ] eslint: a handful of pre-existing warnings are tolerated; drive to zero.
- [ ] A code-review pass ran over the experience layer during the 2026-08-18 fix session. Findings have not yet been triaged or applied.

## Production readiness

- [ ] `VITE_LEAD_ENDPOINT` and `VITE_ANALYTICS_ENDPOINT` are unset (dev stubs). Configure real endpoints for brief submission and the analytics beacon.
- [ ] Deployment: the build targets Cloudflare via nitro (wrangler config is generated), but no CI or deploy pipeline is configured yet.
- [ ] Analytics is opt-in and a silent no-op without `VITE_ANALYTICS_ENDPOINT`.

## Content and commercial layer

- [ ] `/services` and `/pricing` are file routes with lead capture (`src/lib/leads.ts`). Confirm copy, CTAs, and the case-study cards.
- [ ] Design laws require plain-English demo copy with persistent CTAs and case-study cards at each product revelation. Audit the shaft copy against that.
