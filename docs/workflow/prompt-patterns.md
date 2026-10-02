# Prompt Patterns (Meta)
## XML Sandwich
**When:** complex instructions with multiple concerns.
**Example:**
<context>...</context>
<task>...</task>
<constraints>...</constraints>
## Perfection Loop
**When:** first answer isn't good enough.
**How:** ask for critique, then refactor.
## Decomposition
**When:** task too big for one prompt.
**How:** plan first, then implement step by step.
## Role Anchoring
**When:** need consistent voice or standards.
**How:** assign a persona (see agent-rules.md).
## Confidence-tagged truth map
**When:** an audit must separate "the file says this" from "we watched it run".
**How:** one status word (done, partial, broken, planned, absent) and a separate HIGH, MED, or LOW on every row. Do not promote a source-complete feature to verified while the verification log is empty.
