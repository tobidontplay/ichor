# ADR 001: WebGL module never reaches SSR
- Date: 2026-09-25
- Status: Accepted
## Context
TanStack Start renders on the server. Three.js and the canvas throw or bloat that render. CLAUDE.md says the WebGL module must never reach SSR.
## Decision
src/routes/index.tsx lazy-imports GoldenRite behind ClientOnly and Suspense. Commercial pages are ordinary file routes.
## Consequences
- Positive: The server render stays a shell. The canvas boots only in the browser.
- Negative: A static import of src/experience from a route will put WebGL back on the server.
- Neutral: Services and pricing do not need the canvas.
## Alternatives Considered
- Alternative A: Render the canvas during SSR with a mock GL. Rejected because CLAUDE.md already forbids the module on the server.
- Alternative B: Split the rite into a second deployable. Rejected because the commercial pages and the rite are one TanStack app today.
