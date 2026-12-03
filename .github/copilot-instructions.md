# Copilot instructions

Read `AGENTS.md` first. Key rules:
- For feature work, use the current body of the GitHub issue carrying the human-applied
  `requirements-approved` label. That issue body is authoritative; existing specs in
  `docs/specs/` are historical/reference material, not an implementation gate.
- If requirements are ambiguous, or the approval label is absent or removed, stop and ask before building.
- Humans approve and merge; never merge your own PR.
- Commit fixes in small, labelled commits (`feat:`, `fix(a11y):`, `fix(security):`, `perf:`, `test:`).
- Run tests and lint before pushing. Do not weaken tests or CI gates.
- Specialist agents live in `.github/agents/`; standards live in `.github/skills/`.
