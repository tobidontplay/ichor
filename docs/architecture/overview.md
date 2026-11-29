# System Architecture Overview
## 1. Purpose
Cinematic WebGL product demo for Apotheosis Labs. One canvas from void through the gold vein to the Forge, plus /services and /pricing.
## 2. High-Level Diagram
```mermaid
graph TD
    Visitor --> Home[src/routes/index.tsx]\n    Home --> Rite[src/experience/GoldenRite.tsx]\n    Visitor --> Services[src/routes/services.tsx]\n    Visitor --> Pricing[src/routes/pricing.tsx]\n    Rite --> Leads[src/lib/leads.ts]
```
## 3. Components
| Component | Responsibility | Tech | Location |
|---|---|---|---|
| Golden rite | One canvas, phase timeline, vein, forge | React Three Fiber | src/experience/ |
| Ichor body (rite-v2) | One continuous raymarched SDF surface; forms blend by weight | ShaderMaterial, gl_FragDepth | src/experience/surface/ (ADR 002) |
| Frozen tokens and maps | Colors, type, HUD, timings; act altitude map; on-screen strings | TypeScript modules | src/experience/core/ |
| Warrant seam | RunEvent schema v1 and strict JSONL parser; no fixtures | TypeScript | src/warrant/runEvent.ts |
| Ichor substance (legacy) | Material for the old reveal meshes and Forge until they migrate | onBeforeCompile shaders | src/experience/ichor/substance.ts |
| Radar interior | Scan overlay, lazy-loaded | React Three Fiber | src/experience/EngineInterior.tsx |
| Commercial pages | Services and pricing | TanStack Start file routes | src/routes/services.tsx, pricing.tsx |
| Lead seam | POST when VITE_LEAD_ENDPOINT is set, otherwise a dev stub | fetch | src/lib/leads.ts |
## 4. Data Flow
1. index.tsx lazy-imports GoldenRite behind ClientOnly so the canvas never runs during SSR.
2. Director advances void, coalesce, ascent, summit. The shaft stepper runs outside the canvas because the canvas pauses inside the radar.
3. Forge calls src/lib/leads.ts. With no VITE_LEAD_ENDPOINT the submission resolves as a dev stub.
## 5. Key Decisions
- WebGL stays off the server. See ADR 001.
- rite.ts is a mutable module, not React state. CLAUDE.md states this as a law.
- Retired prism and vault live in _retired and must not be remounted. CLAUDE.md.
## 6. Future Considerations
- Confirm the dev port. Do not pick 8080 or 8081 without a config line.
- Formalize the puppeteer pixel harness the README says lives in gitignored _scratch/.
- Set VITE_LEAD_ENDPOINT in the environment you consider production, or keep calling it a stub.
