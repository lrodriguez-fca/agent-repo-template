# Copilot instructions

Read `AGENTS.md` first. Key rules:
- For feature work, use the current body of the GitHub issue carrying the human-applied
  `requirements-approved` label. That issue body is authoritative.
- If requirements are ambiguous, or the approval label is absent or removed, stop and ask before building.
- Humans approve and merge; never merge your own PR.
- Commit fixes in small, labelled commits (`feat:`, `fix(a11y):`, `fix(security):`, `perf:`, `test:`).
- Run the repository's validation and tests before pushing. Do not weaken tests or CI gates.
- Workflow and standards skills live in `.github/skills/`; see `docs/WORKFLOW.md`.
- Run observability before the ordered testing, accessibility, performance, code-review,
  and security gates. Rerun the gates if code changes after security.
- Skills do not grant permissions; report unavailable tools or capabilities.
