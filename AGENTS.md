# AGENTS.md

## Project
Reusable GitHub Copilot workflow and standards skills.
- Install validation dependencies: `npm ci`
- Validate skills and references: `npm run validate`
- Test the validator: `npm test`

## Conventions
- Issue-driven: no feature implementation until the GitHub issue has human-applied
  `requirements-approved`. The approved issue body is authoritative.
- Requirements use EARS syntax; each requirement has an ID (e.g. `REQ-001`).
- Agents execute; humans decide. Two human gates: requirements approval on the issue
  and review/merge of the implementation PR.
- For consequential ambiguity, read and apply the shared question-handling instructions
  in `.github/skills/ambiguity-escalation/SKILL.md` directly; do not delegate merely to ask.
- Run observability before the quality gates. Quality gate order (always): testing,
  accessibility, performance, code-review, security. If code changes after security,
  rerun the ordered gates before human review.

## Skills
See `docs/WORKFLOW.md` and `.github/skills/`. Skills do not grant permissions or
guarantee execution; report missing tools, permissions, and capabilities.

## Boundaries
- Never commit secrets. Never disable CI checks. Never merge.
