# Test results — plain-English release record

Updated: 2026-12-03

## Automated checks

| Check                                                         | Result  | What it proves                                                               |
| ------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------- |
| TypeScript (`npx tsc --noEmit`)                               | PASS    | The application and tests type-check.                                        |
| ESLint (`npx eslint src/experience src/routes tests --quiet`) | PASS    | The changed code follows the repository's lint rules.                        |
| Production build (`npm run build`)                            | PASS    | The application bundles for deployment.                                      |
| Diff check (`git diff --check`)                               | PASS    | No whitespace errors were introduced.                                        |
| Unit tests (`npm test`)                                       | BLOCKED | The repository uses Bun tests, but Bun is not installed in this environment. |

## What the unit suite covers

- The active collection contains exactly Mercury, Radar, and Vault.
- Product and interface beats occur before the engine collection.
- Every engine has founder copy, engineer copy, a plain-language explanation, and practical uses.
- Engine altitudes do not collide with one another.
- The summit occurs after the engines.
- Engine entry, exit, reverse input, reduced motion, and shaft locking are covered by the existing engine tests.

## Manual review status

The local 5173 preview has been opened and refreshed. The final responsive review is still required at the viewport sizes in `RESPONSIVE-RELEASE-CHECKLIST.md`. A passing build is not considered visual approval.

## Deployment readiness

The branch is buildable and pushed. Deployment still requires the account-specific production values documented in `docs/LAUNCH-SETUP.md`, especially the Stripe commission checkout URL, lead delivery endpoint, analytics endpoint, domain, and legal copy.
# Current release pass — 2026-12-03

The unified-surface pass was checked with:

- `npx tsc --noEmit` — passed.
- `npx eslint src/experience --quiet` — passed.
- `npm run build` — passed. Vite produced the production and SSR bundles.
- `git diff --check` — passed.
- `rg -ni "prism" src/experience/engines.ts src/experience/EngineInterior.tsx src/experience/gl/engine-preload.ts` — no active-path matches.
- `npm test` — blocked because Bun is not installed (`bun: command not found`).
- `node scripts/check-responsive.mjs` — blocked because Playwright is not installed. The harness is ready for `1440x900` and `390x844` forward/reverse checks.

The preview command is `npm run dev -- --host 0.0.0.0 --port 5174` and the current local URL is `http://localhost:5174/`.

