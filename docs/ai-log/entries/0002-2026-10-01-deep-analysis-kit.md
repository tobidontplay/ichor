# Entry 0002 — Deep analysis and teaching kit
- Date: 2026-10-01 19:38
- Agent: Cursor
- Model: Grok 4.7
- Session Goal: Write a five-file audit and teaching kit for ichor without changing application code.
- Duration: one cloud-agent session
## Prompt(s) Sent
> 1. TASK: Deep analysis and teaching kit for one project.
>
> You are a senior engineer performing a full audit of a single codebase.
> Your output is not application code. It is a layered documentation kit for three readers: the owner (CS student learning to sound senior), a future AI agent, and a Tutor who will quiz from these docs.
>
> The repo is ichor at the repository root (GitHub tobidontplay/ichor).
>
> Produce five files at the repo root. Additive docs only. Do not modify application code. Allowed: create PROJECT-STATE.md, PROJECT-GOALS.md, PROJECT-GAP.md, PROJECT-TEACH.md, PROJECT-CONTEXT.yaml; append Project Analysis Artifacts section to AGENTS.md; create ai-log entry and update index.
>
> READ FIRST (do not skim):
> - Every file in the repo
> - git log --oneline -100
> - specs/, docs/, README, CHANGELOG, CASE-STUDY, TODO if present
>
> FILE 1 — PROJECT-STATE.md: Truth map. Tables only. No prose beyond one line per table.
> Sections: Identity | Stack (real, from manifests) | Components | Capabilities (status: done|partial|broken|planned|absent) | Endpoints / Entry Points | External Dependencies | Data Model | Tests | Dead code / stubs / mocks | What works end to end | What is broken or half-done.
> Every claim: [HIGH]/[MED]/[LOW] confidence.
>
> FILE 2 — PROJECT-GOALS.md: Stated goal (quote brief/README or say none); Inferred goal [INFERRED]; Success criteria (quote or 3 [PROPOSED]); Non-goals; Target user; Stage (skeleton|prototype|working|polished|production|abandoned) with one-sentence justify; Questions for the user (numbered).
>
> FILE 3 — PROJECT-GAP.md: Table Dimension|Goal|Current|Gap|Blocking|Confidence for every capability from STATE. Then three biggest gaps ranked; the one gap that blocks everything (or say none).
>
> FILE 4 — PROJECT-TEACH.md: Seven sections with short prose and quiz-ready claims: 1 Mental model 2 Architecture (numbered data flow) 3 Key decisions (Decision/Why/Evidence/Defense prompt) 4 Technologies (Name/What/Why/Defense) 5 Failure modes 6 Conventions 7 Open questions. Claims must be specific enough to defend.
>
> FILE 5 — PROJECT-CONTEXT.yaml: Exact schema with project, purpose, stage, maturity 0-100, last_analysis ISO8601, confidence, analysis_version: 1, goals, capabilities, stack, architecture, risks, decisions, open_questions, roadmap, links (readme/brief/state/goals/gap/teach), teaching_hooks. Every field required; use null not missing.
>
> STEP 6: Append to AGENTS.md:
> ## Project Analysis Artifacts
> This repo maintains five analysis files at its root:
> - PROJECT-STATE.md — what exists now
> - PROJECT-GOALS.md — what this is meant to be
> - PROJECT-GAP.md — the delta
> - PROJECT-TEACH.md — the curriculum
> - PROJECT-CONTEXT.yaml — machine-readable state for Ariadne
>
> STEP 7: New ai-log entry from template if present; fill every section; reference this prompt.
>
> DO NOT: modify app code, delete files, reorganize, add deps, run tests unless known+safe, start servers, touch Ariadne.
>
> DONE: PR with commit "docs: deep analysis and teaching kit for ichor". Final report: line counts; paragraph what project is; 3 biggest gaps; blocking gap; all [LOW] claims; numbered user questions; defend-this-project paragraph.
## Reply Summary
> Read the tree, the four-commit history, specs, and docs. Did not start the dev server or run tsc, lint, or build. Wrote PROJECT-STATE.md, PROJECT-GOALS.md, PROJECT-GAP.md, PROJECT-TEACH.md, and PROJECT-CONTEXT.yaml. Appended the Project Analysis Artifacts section to AGENTS.md. Logged this entry. Stage recorded as polished, maturity 62. No application file under src/ was edited. project.yaml, feature frontmatter, docs/verification.md, and the quiz log were left alone.
## Full Reply / Key Excerpts
> Ichor is a client-only WebGL sales room: one canvas from void through a gold vein to a Forge brief, plus /services and /pricing. The source wires that journey. The verification log does not.
>
> Three biggest gaps: no recorded proof, a lead stub that looks like success, and pricing that cannot take a sale.
>
> Blocking gap: none. Those holes do not stop the separate paths from being reachable.
>
> Low-confidence claims are the gold pixels, the forge scan slider while dragging, and whether any host outside the repo sets the Vite endpoints.
## Considerations
- Status and confidence are different columns. A path can be done in source and still unproven at runtime.
- The brief's second success criterion ("visibly a stub") is unmet. The code resolves the unset endpoint and then plays the offering.
- CLAUDE.md and the code disagree on PRODUCT_REVEAL (0.30 vs 0.28) and on whether a choice phase exists. The teaching kit defends the code.
- AGENTS.md required an ai-log entry, a concepts row, a content idea, and a cost note. Those doc appends are not application code. Ariadne contract files (project.yaml, feature frontmatter, verification.md, quiz-log) were not edited.
- No em dashes were added in the five analysis files. The AGENTS.md section uses the em dashes the task text required.
## Alternatives Considered
- Alternative A: mark the rite broken because pixels were not checked. Rejected because the wiring is present and no exception was reproduced. Visual doubt is a confidence tag, not a broken status.
- Alternative B: call the stage production because the commercial pages exist. Rejected because the lead, analytics, CI, and wrangler seams are unset and the verification table is empty.
- Alternative C: start the dev server and screenshot. Rejected because the task said not to start servers.
## Learning Notes (For the Human)
- Concept introduced: three clocks. The birth uses the canvas frame loop. The shaft uses a DOM frame loop. The radar has a second canvas.
- Why it matters: the main canvas is paused on purpose inside the radar. If scroll math lived only on that canvas, the visitor could not leave.
- Where to read more: PROJECT-TEACH.md sections 1 and 2, src/experience/useShaftStep.ts, src/experience/gl/Director.tsx.
## Content Angles
> At least one. This feeds /docs/content/ideas.md.
- Type: teaching
- Idea: the scroll loop lives outside the canvas
- Hook: The canvas stops drawing on purpose, so the thing that listens to the wheel cannot live inside it.
## Files Changed
- PROJECT-STATE.md: truth map, tables only
- PROJECT-GOALS.md: stated goal, inferred goal, questions
- PROJECT-GAP.md: capability delta and ranked gaps
- PROJECT-TEACH.md: seven-section curriculum
- PROJECT-CONTEXT.yaml: machine-readable state, analysis_version 1
- AGENTS.md: Project Analysis Artifacts section appended
- docs/ai-log/entries/0002-2026-10-01-deep-analysis-kit.md: this entry
- docs/ai-log/index.md: row 0002
- docs/learning/concepts.md: three clocks, capability ladder, implemented vs verified
- docs/content/ideas.md: two hooks from this pass
- docs/workflow/cost-log.md: subscription row, not over $1
- docs/workflow/prompt-patterns.md: confidence-tagged truth map
## Verification
> YAML parsed with PyYAML. Line counts taken with wc. No tsc, lint, build, or browser run. Application code was not modified. Docs-only diff.
## Follow-ups / Open Questions
- [ ] Pin the dev port or leave project.yaml port null.
- [ ] Confirm whether any host sets VITE_LEAD_ENDPOINT and VITE_ANALYTICS_ENDPOINT.
- [ ] Decide if the unset lead path must be visible.
- [ ] Decide if founder and engineer should branch the journey.
- [ ] Pick the canonical afterimage sentence.
- [ ] Decide whether to commit the pixel harness.
- [ ] Confirm case-study lines and the $40K price.
- [ ] Decide the fate of unused shadcn files and mercury.
