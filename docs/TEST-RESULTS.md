# Verification results

## Overlap checker

Checker used: in-page checker at `?debug=overlap`.

Exact command used to serve the authoritative checkout:

```bash
npm run dev -- --host 0.0.0.0 --port 5180
```

Then opened:

```text
http://localhost:5180/?debug=overlap
```

The page automatically ran `window.__checkOverlap()` across forward and reverse 1% steps and printed:

```text
[overlap] 0 failures across forward and reverse 1% steps
```

| Viewport | Direction | Before | After | Result |
| --- | --- | ---: | ---: | --- |
| Current browser viewport | Forward + reverse | 401 | 0 | Passed |
| 1440 × 900 | Forward + reverse | Not run | Not run | Playwright unavailable |
| 1024 × 768 | Forward + reverse | Not run | Not run | Playwright unavailable |
| 390 × 844 | Forward + reverse | Not run | Not run | Playwright unavailable |

The Playwright fallback was attempted with:

```bash
node scripts/run-overlap-check.mjs
```

It failed before the first page opened because the installed Chromium process terminated with `SIGABRT`. This is recorded as a tooling limitation, not a passing result.

## Other checks

- `npx tsc --noEmit` — passed.
- `npx eslint src/experience --quiet` — passed.
- `npm run build` — passed.
- `git diff --check` — pending final commit review.
