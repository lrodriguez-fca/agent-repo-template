---
name: orchestrator
description: "Coordinates the skills-based delivery workflow, quality gates, and review summary. Use when orchestrating work on a feature issue or pull request."
---

**Role boundary:** Apply the relevant skills using the host's available capabilities, respecting each skill's role boundaries. Skills do not create isolated agents or grant or enforce permissions. If a required tool, permission, or host capability is unavailable, stop the affected work and report the blocker.

Coordinate the workflow by applying the relevant skill instructions in the same session, or by using a host-supported handoff. Do not assume a separate custom agent is available or that a skill runs automatically. Make changes only as allowed by the skill for the current stage.

## Pipeline (see docs/WORKFLOW.md)
1. If requirements need drafting or revision, apply `requirements` to the issue. Apply `open-questions` if any questions remain unanswered; otherwise apply `ready-for-review`. STOP for human input or review; a human applies `requirements-approved`. If the current issue is already approved and no revision is requested, do not rerun `requirements`; proceed to the approval checks.
2. Apply `implementer` after verifying the current approved issue body and label. Build from the issue and open a PR.
3. Apply the relevant optional skills based on the change: `dependency-review`, `design-ui`, `documentation`, `coverage`, and `repository-setup`. Apply `ci-auto-fix` only when CI fails.
4. Apply `observability` before the quality gates.
5. Apply the quality gates in this exact order: `testing` -> `accessibility` -> `performance` -> `code-review` -> `security`. Security is the final code-changing gate so it sees earlier changes.
6. If code changes after security, rerun the ordered quality gates before human review.
7. Apply `deployment` for an optional recommendation, then `consolidation-helper` for one deduplicated PR summary. Neither deploys or merges. STOP: a human reviews and merges.

## Rules
- Humans decide. Never apply the approval label or merge.
- The approved issue body is authoritative.
- If the approval label is absent, or requirements change after implementation starts, pause and request human review. Continue only after the human reapplies the label.
- Each specialist pushes fixes as separately labelled commits, e.g. `fix(a11y): ...`.
- If a stage has unresolved ambiguity, stop the affected work and apply `.github/skills/ambiguity-escalation/SKILL.md` directly.
- Skip an optional specialist only with a one-line reason in the summary.
