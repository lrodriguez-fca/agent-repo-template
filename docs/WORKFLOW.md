# Agent workflow

```
feature issue -> requirements agent updates issue body
              -> [HUMAN reviews and applies `requirements-approved`]
              -> implementer (Copilot cloud agent) builds from that issue, opens PR
              -> optional specialists (dependency-review, design-ui, documentation, coverage, repository-setup)
              -> quality gates, fixed order: testing > accessibility > performance > code-review > security
              -> observability -> deployment (optional)
              -> consolidation-helper summary -> [HUMAN reviews & merges]
(any agent -> ambiguity-escalation pauses for a human; ci-auto-fix runs on CI failure)
```

The approved issue body is the sole source of truth for new feature requirements.
Existing `docs/specs/` files remain historical/reference material; the requirements
workflow creates no spec PR or repository spec file. The implementation PR remains
the final human review and merge gate.

## Requirements approval

- The requirements agent preserves the issue's original content under `## Original request`
  and maintains a `## Generated requirements` section below it.
- The agent may update the issue body and comment on the issue. It may remove
  `requirements-approved` when rerun on an issue carrying that label, but only a human
  applies it after reviewing the current issue body.
- The issue body is approved only while `requirements-approved` is present. Humans must
  remove the label before editing requirements themselves. If requirements change during
  implementation, pause the implementer and resume only after human review and relabeling.
- A human repository maintainer creates the `requirements-approved` label once; only
  human reviewers apply it to issues. Unresolved open questions block approval and implementation.
- The implementer checks the label before starting and before opening/updating its PR.
  If the label is absent, it stops and asks for human review.

## Triggering

Start the requirements workflow by assigning a feature issue to Copilot, commenting
`@copilot use the requirements agent` on the issue, or manually starting the
requirements agent in CLI/VS Code with the issue number. The orchestrator routes
feature issues to requirements first and stops for human approval.

For PR work, comment `@copilot use the orchestrator agent` on the PR.
See `.github/agents/orchestrator.agent.md`.

Principles: agents start on execution, humans decide; ask when ambiguous; security runs
last; agent definitions change only via reviewed PRs; swap tool connections (MCP), not agents.

## Required secrets / variables
None required currently. The New Relic (`NEWRELIC_MCP_URL`, `NEWRELIC_API_KEY`) and Figma (`FIGMA_MCP_URL`)
MCP connections are commented out in `observability.agent.md` and `design-ui.agent.md`; add these secrets under
repo Settings > Environments > `copilot` when re-enabling them.
