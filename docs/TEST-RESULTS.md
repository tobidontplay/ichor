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
