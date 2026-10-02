# Concepts Learned
Running glossary. Every new concept gets a row.
Mastery starts at 0 until a quiz in docs/learning/quiz-log.jsonl raises it.

| Concept | Plain-English | Why It Matters | Date | Mastery | Last Reviewed | Next Review | Related Files |
|---|---|---|---|---|---|---|---|
| ClientOnly gate | A wrapper that renders children only in the browser. | It keeps Three.js out of the server render. | 2026-09-25 | 0 | null | null | src/routes/index.tsx |
| Mutable rite store | A module-level object the frame loop writes. | React state on that loop would re-render every frame. | 2026-09-25 | 0 | null | null | src/experience/rite.ts |
| Optional env seam | A function that calls the network only when a URL is configured. | Local work does not need the production endpoint, and the code must say so. | 2026-09-25 | 0 | null | null | src/lib/leads.ts |
| Three clocks | The birth runs on the canvas frame loop, the shaft runs on a DOM frame loop, and the radar has its own canvas loop. | The main canvas pauses inside the radar. If the shaft used that same loop, scroll-out would freeze. | 2026-10-01 | 0 | null | null | src/experience/useShaftStep.ts |
| Capability ladder | One module lists altitudes for Ichor, the radar, the product reveal, and the interface reveal. | Copying those numbers into a second file is how the camera and the copy drift apart. | 2026-10-01 | 0 | null | null | src/experience/engines.ts |
| Implemented vs verified | A spec can say the code is written while the verification log is still empty. | Calling that "done" hides the missing screenshot and the missing lead host. | 2026-10-01 | 0 | null | null | docs/verification.md |
