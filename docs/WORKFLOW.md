# Skills workflow

```
feature issue -> requirements skill updates issue body
              -> applies `open-questions` if any remain unanswered;
                 otherwise applies `ready-for-review`
              -> [HUMAN reviews and applies `requirements-approved`]
              -> implementer skill builds from that issue, opens PR
              -> optional specialists (dependency-review, design-ui, documentation, coverage, repository-setup)
              -> observability
              -> quality gates, fixed order: testing > accessibility > performance > code-review > security
              -> deployment recommendation (optional)
              -> consolidation-helper summary -> [HUMAN reviews & merges]
(apply ambiguity-escalation instructions directly when needed; ci-auto-fix runs on CI failure)
```

Security is the final code-changing quality gate. If code changes after security,
rerun the ordered gates before human review. Deployment and consolidation are
recommendation and summary steps; neither authorizes deployment or merge.

The orchestrator applies the relevant skill instructions in the same session or
uses a host-supported handoff. Skills do not create isolated agents, enforce
tool scopes, configure MCP servers, grant permissions, or guarantee automatic
selection. Follow the active role's boundaries and host permissions. If a
required tool, permission, or host capability is unavailable, stop the affected
work and report the blocker instead of claiming success.

The approved issue body is the sole source of truth for new feature requirements.
The requirements workflow creates no spec PR or repository spec file. The implementation PR remains
the final human review and merge gate.

## Requirements approval

- The requirements skill preserves the issue's original content under `## Original request`
  and maintains a `## Generated requirements` section below it. If the body is empty or
  whitespace-only, it uses the issue title verbatim as the original request and asks
  about any remaining ambiguity.
- After writing a complete draft with no unresolved open questions, the requirements
  workflow removes both status labels at the start of a rerun and, after a successful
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
- The requirements workflow may update the issue body and comment on the issue. It may remove
  `requirements-approved` when rerun on an issue carrying that label, but only a human
  applies it after reviewing the current issue body.
- The issue body is approved only while `requirements-approved` is present. Humans must
  remove the label before editing requirements themselves. If requirements change during
  implementation, pause the implementer and resume only after human review and relabeling.
- A human repository maintainer creates the `ready-for-review`, `open-questions`, and
  `requirements-approved` labels once. The requirements workflow may apply or remove
  `ready-for-review` and `open-questions`; only human reviewers apply
  `requirements-approved`. Unresolved open questions block review readiness, approval,
  and implementation.
- The implementer checks the label before starting and before opening/updating its PR.
  If the label is absent, it stops and asks for human review.

## Discovery and triggering

The project skills live in `.github/skills/<name>/SKILL.md`. Hosts may choose a
skill based on its description and the prompt, so automatic selection is not a
guarantee. Ask explicitly for the repository skill and its path when a host has
another skill with the same name (for example `code-review`). Confirm the
intended instructions were loaded before relying on them.

- **GitHub cloud:** start a Copilot cloud session and ask it to use the
  repository's `.github/skills/requirements/SKILL.md`, providing the repository
  and issue number. For PR work, ask for
  `.github/skills/orchestrator/SKILL.md` in an available PR session.
  An `@copilot` issue comment alone does not start a requirements session; this
  repository has no comment-triggered requirements automation.
- **VS Code:** open the repository in a skill-capable Copilot session and ask
  for the skill by name or repository path. Use **Chat: Open Customizations** >
  **Skills** to inspect available skills; slash selection is host-dependent.
- **Copilot CLI:** start a session in the repository, run `/skills list` or
  `/skills get requirements` to inspect skills, and ask for
  `/requirements`. After adding skills in an active session, use
  `/skills reload`. If names collide, explicitly identify the repository path
  and verify the loaded skill.

Use a current host version and check its documentation for supported locations
and permissions: [GitHub cloud skills](https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/customize-cloud-agent/add-skills),
[VS Code skills](https://code.visualstudio.com/docs/agent-customization/agent-skills),
and [Copilot CLI skills](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-skills).

GitHub documents that issue assignment starts a cloud-agent task that raises a PR,
which conflicts with this workflow's no-spec-PR goal. Prefer a manually started
session for requirements-only work; skill instructions do not override platform
behavior. See [GitHub's issue-assignment instructions](https://docs.github.com/en/copilot/how-tos/use-copilot-agents/cloud-agent/use-cloud-agent-on-github#assigning-an-issue-to-copilot).

The orchestrator applies requirements first and stops for human approval. In an
issue-assigned cloud session, comments added after assignment do not automatically
resume the agent. After answering an open question, start another session and
ask for the `requirements` skill. When the current issue is already approved and
no requirements revision is requested, proceed to the implementer's approval
checks rather than rerunning requirements and removing approval.

The `requirements` skill applies the shared ambiguity instructions directly.
In a local interactive session, it asks in the session and waits for an answer
before posting a question to the issue. A missing interactive question tool
does not make the chat non-interactive; the agent can ask in chat instead.
If all questions are answered interactively, it updates the issue, applies
`ready-for-review`, and stops for human review in the same session. If a question
remains unanswered, it saves its draft and answers, lists unresolved questions,
applies `open-questions`, and follows the shared instructions for posting the
question. After investigating, continue the local session or start another
session using `requirements`. Neither path applies `requirements-approved`.

## Ambiguity escalation

`.github/skills/ambiguity-escalation/SKILL.md` is the source of truth for shared
decision-making and question handling, including when to ask, proceed, or block.
Requirements, implementation, review, and other workflows apply its shared
section directly; they do not need a specialist handoff to ask. Each role
retains its own behavioral restrictions and is subject to host permissions.

The requirements workflow owns recording requirements questions and answers in the
issue and managing status labels. When the ambiguity skill is used standalone,
it returns a structured handoff and does not edit the issue body or labels. See its
shared approval rules before resuming implementation; issue-assigned cloud sessions
do not automatically resume when a human replies.

## Issue-write access

The requirements workflow needs access to read and update issue bodies, post comments,
and apply or remove the `ready-for-review` and `open-questions` labels, as well as remove
`requirements-approved`. In CLI/VS Code, it can use an authenticated `gh`
with issue-write access, subject to the session's tool permissions. It stops and
reports an error if it cannot perform a required operation.

The cloud agent's default `github/*` MCP tools are read-only; using a skill
does not grant issue-write access. For cloud use, a repository administrator must
configure and authorize a write-capable host tool. See GitHub's
[MCP configuration guide](https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/configure-mcp-servers).
Allowlist only needed tools and store credentials as Agents secrets, never in
the repository. Cloud MCP tools can run autonomously once configured. Write access may also allow applying labels:
the human-only approval rule is an instruction, not a permission boundary.

The ambiguity-escalation workflow likewise needs an authorized issue or PR comment
tool to post its question. Its skill does not grant write access; if posting
is unavailable or fails, it reports the blocker and question instead of claiming
the comment was posted.

## Browser and optional integrations

Testing, accessibility, performance, and design workflows need an authorized
Playwright-capable browser tool. GitHub documents Playwright MCP as enabled by
default for cloud use; confirm it is available in the actual session. For VS Code
and CLI, configure and authorize a compatible browser tool in that host if one is
not already available. In VS Code use **MCP: Add Server** or the MCP Servers
customization editor; in Copilot CLI use `copilot mcp` to manage server
configuration. Review the server's publisher, command, permissions, and
authentication before enabling it. See [VS Code MCP setup](https://code.visualstudio.com/docs/agent-customization/mcp-servers)
and the [Copilot CLI command reference](https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-command-reference).
A skill does not configure or install the server.

Figma and New Relic integrations remain disabled unless an administrator
explicitly configures and authorizes them at the host level. Follow the
provider's MCP setup for the relevant host and keep API keys in the host's
secret store. For GitHub cloud MCP, use the required `COPILOT_MCP_` prefix for
referenced Agents secrets or variables. Do not copy credentials into skill
files. Missing connections block work that requires them; report the missing
capability rather than inventing results.

Principles: humans decide; ask when ambiguous; security is the final
code-changing gate; skill definitions change only via reviewed PRs.
