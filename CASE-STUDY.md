# Case Study: Ichor
## Problem
A WebGL product demo and two commercial pages have to live in one SSR app without crashing the server render.
## Approach
TanStack Start file routes. The canvas is lazy and client-only. Phase state is a mutable module. Leads are an env-gated fetch.
## Result
The experience tree, commercial routes, and lead seam are in the repo. There is no test script. The dev port is not in config and the two docs disagree.
## What I'd do differently
I would put the port in vite.config.ts so the README and CLAUDE.md cannot drift. I would commit a minimal visual check or stop citing a gitignored one as verification.
## Metrics
- Time to first working version: Two commits on main. Latest 2026-09-23. History before that is not on this branch tip.
- Total AI spend: Not recorded.
- Features shipped: Rite, services, pricing, and an env-gated brief are in the tree.
