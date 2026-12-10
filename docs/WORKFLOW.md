# Agent workflow

```
feature issue -> requirements agent updates issue body
              -> agent applies `open-questions` if any remain unanswered;
                 otherwise applies `ready-for-review`
              -> [HUMAN reviews and applies `requirements-approved`]
              -> implementer (Copilot cloud agent) builds from that issue, opens PR
              -> optional specialists (dependency-review, design-ui, documentation, coverage, repository-setup)
              -> quality gates, fixed order: testing > accessibility > performance > code-review > security
              -> observability -> deployment (optional)
              -> consolidation-helper summary -> [HUMAN reviews & merges]
(any agent -> applies ambiguity-escalation instructions directly; ci-auto-fix runs on CI failure)
```

The approved issue body is the sole source of truth for new feature requirements.
Existing `docs/specs/` files remain historical/reference material; the requirements
workflow creates no spec PR or repository spec file. The implementation PR remains
the final human review and merge gate.

## Requirements approval

- The requirements agent preserves the issue's original content under `## Original request`
  and maintains a `## Generated requirements` section below it. If the body is empty or
  whitespace-only, it uses the issue title verbatim as the original request and asks
  about any remaining ambiguity.
- After writing a complete draft with no unresolved open questions, the requirements
  agent removes both status labels at the start of a rerun and, after a successful
  update, applies `ready-for-review`. If any questions remain unanswered, it instead
  applies `open-questions` and stops for human input.
- `ready-for-review` and `open-questions` are mutually exclusive status labels.
- `ready-for-review` means requirements were drafted for human review; it is not an
  approval signal. Humans apply `requirements-approved` only after reviewing the draft.
- Every unconfirmed consequential assumption becomes an open question for a human;
  supported inferences and inconsequential implementation choices do not need
  confirmation. The shared decision table defines the distinction. Generated
  requirements have no `Assumptions` section; confirmed answers become decisions in
  the relevant sections. Unconfirmed consequential assumptions block
  `ready-for-review`. On reruns, the agent converts consequential assumptions to
  questions and retains confirmed decisions or supported inferences before removing
  that section, while preserving content outside generated requirements.
- The agent may update the issue body and comment on the issue. It may remove
  `requirements-approved` when rerun on an issue carrying that label, but only a human
  applies it after reviewing the current issue body.
- The issue body is approved only while `requirements-approved` is present. Humans must
  remove the label before editing requirements themselves. If requirements change during
  implementation, pause the implementer and resume only after human review and relabeling.
- A human repository maintainer creates the `ready-for-review`, `open-questions`, and
  `requirements-approved` labels once. The requirements agent may apply or remove
  `ready-for-review` and `open-questions`; only human reviewers apply
  `requirements-approved`. Unresolved open questions block review readiness, approval,
  and implementation.
- The implementer checks the label before starting and before opening/updating its PR.
  If the label is absent, it stops and asks for human review.

## Triggering

On GitHub, assign the feature issue to Copilot and select `requirements` in the
custom-agent dropdown. Alternatively, start an agent session with `requirements`
selected, or select it in CLI/VS Code and provide the repository and issue number.
An `@copilot` issue comment alone does not start the agent; this repository has no
comment-triggered requirements automation.

GitHub documents that issue assignment starts a cloud-agent task that raises a PR,
which conflicts with this workflow's no-spec-PR goal. Prefer a manually started
session for requirements-only work; selecting an agent does not override platform
behavior. See [GitHub's issue-assignment instructions](https://docs.github.com/en/copilot/how-tos/use-copilot-agents/cloud-agent/use-cloud-agent-on-github#assigning-an-issue-to-copilot).

The orchestrator routes feature issues to requirements first and stops for human
approval. In an issue-assigned cloud session, comments added after assignment do not
automatically resume the agent. After answering an open question, start another
session with `requirements` selected.

The `requirements` agent applies the shared ambiguity instructions directly.
In a local interactive session, it asks in the session and waits for an answer
before posting a question to the issue. A missing interactive question tool
does not make the chat non-interactive; the agent can ask in chat instead.
If all questions are answered interactively, it updates the issue, applies
`ready-for-review`, and stops for human review in the same session. If a question
remains unanswered, it saves its draft and answers, lists unresolved questions,
applies `open-questions`, and follows the shared instructions for posting the
question. After investigating, continue the local session or start another
`requirements` session. Neither path applies `requirements-approved`.

For PR work, comment `@copilot use the orchestrator agent` on the PR.
See `.github/agents/orchestrator.agent.md`.

## Ambiguity escalation

`.github/agents/ambiguity-escalation.agent.md` is the source of truth for shared
decision-making and question handling, including when to ask, proceed, or block.
Requirements, implementation, review, and other agents read and
apply its shared section directly; they do not need a specialist handoff to ask.
Each agent retains its own role, tool restrictions, and write permissions.

The requirements agent owns recording requirements questions and answers in the
issue and managing status labels. When the ambiguity agent is used standalone,
it returns a structured handoff and does not edit the issue body or labels. See its
shared approval rules before resuming implementation; issue-assigned cloud sessions
do not automatically resume when a human replies.

## Issue-write access

The requirements agent needs access to read and update issue bodies, post comments,
and apply or remove the `ready-for-review` and `open-questions` labels, as well as remove
`requirements-approved`. In CLI/VS Code, it can use an authenticated `gh`
with issue-write access, subject to the session's tool permissions. It stops and
reports an error if it cannot perform a required operation.

The cloud agent's default `github/*` MCP tools are read-only; selecting the agent
does not grant issue-write access. For cloud use, a repository administrator must
configure and authorize a write-capable tool, and ensure the agent's `tools` list
includes its server/tool name. See GitHub's [MCP configuration guide](https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/configure-mcp-servers).
Grant only the access needed for the workflow and store credentials as Agents
secrets, never in the repository. Write access may also allow applying labels:
the human-only approval rule is an instruction, not a permission boundary.

The ambiguity-escalation agent likewise needs an authorized issue or PR comment
tool to post its question. Its profile alone does not grant write access; if posting
is unavailable or fails, it reports the blocker and question instead of claiming
the comment was posted.

Principles: agents start on execution, humans decide; ask when ambiguous; security runs
last; agent definitions change only via reviewed PRs; swap tool connections (MCP), not agents.

## Required secrets / variables
The requirements agent profile does not configure an issue-write credential. Cloud
issue-write tools may require Agents secrets; follow the provider's setup instructions. The New Relic
(`NEWRELIC_MCP_URL`, `NEWRELIC_API_KEY`) and Figma (`FIGMA_MCP_URL`) MCP connections
are commented out in `observability.agent.md` and `design-ui.agent.md`; add these
secrets when re-enabling them.
