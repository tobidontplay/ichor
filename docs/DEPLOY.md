# Deploying Ichor (Vercel, apotheosislabs.xyz)

The site is a TanStack Start app built by Vite 8 and Nitro. Builds target
Vercel through Nitro's `vercel` preset (set in `vite.config.ts`), which writes
Vercel's Build Output API folder `.vercel/output`. Local development is
untouched: `npm run dev` never runs Nitro.

## One-time setup

1. Vercel: New Project, import `tobidontplay/ichor`. Framework preset: Other.
   Install and build commands come from `vercel.json` (`npm ci`,
   `npm run build`). Leave the output directory empty; the Nitro preset writes
   `.vercel/output`, which Vercel picks up on its own.
2. Domain: Project Settings, Domains, add `apotheosislabs.xyz` and
   `www.apotheosislabs.xyz`, then set the DNS records Vercel shows at the
   registrar (an A record for the apex, a CNAME for `www`).
3. Environment variables (Project Settings, Environment Variables, for
   Production and Preview). All are public build-time values (`VITE_` prefix),
   so never put a server secret in them. Every one is optional; the app shows
   a clear not-configured state (or hides the feature) when one is missing.
   For local development put the same names in `.env.local` (git-ignored).

   | Variable                                      | Purpose                                                        |
   | --------------------------------------------- | -------------------------------------------------------------- |
   | `VITE_LEAD_ENDPOINT`                          | where the brief terminal posts leads                           |
   | `VITE_ANALYTICS_ENDPOINT`                     | optional analytics collector                                   |
   | `VITE_WARRANT_LOG_URL`                        | a real Warrant JSONL run log for the trace (hidden when unset) |
   | `VITE_WARRANT_API_URL`, `VITE_WARRANT_RUN_ID` | alternative: the Warrant service's `/v1/runs/{id}/events` feed |

## Deploying

Either connect the Vercel GitHub integration (every push to `main` deploys),
or use the GitHub Actions workflow in `.github/workflows/build.yml`:

- every push and pull request runs typecheck, lint and build;
- the `deploy` job runs only on `main`, and only when the repository has the
  secrets `VERCEL_TOKEN`, `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID` (from
  `vercel link`, file `.vercel/project.json`). Without them it skips.

Use one path, not both, or each push deploys twice.

## Building locally

`npm run build` produces `.vercel/output` (ignored by git). `npx vercel build`
and `npx vercel deploy --prebuilt` work from there if the Vercel CLI is linked.
