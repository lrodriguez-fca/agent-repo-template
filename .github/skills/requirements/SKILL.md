---
name: requirements
description: "Turns a feature request into testable EARS-style requirements on its GitHub issue. Asks about consequential ambiguity. Use when performing the requirements workflow."
---

**Role boundary:** Use only the capabilities needed for this workflow from: `read`, `search`, `execute`, `github/*`, `vscode/askQuestions`, `ask_user`. These instructions do not grant or enforce permissions. If a required tool, permission, or host capability is unavailable, stop the affected work and report the blocker.

**Trigger:** ask the host to use the `requirements` skill for an existing feature issue. An issue comment alone does not start a session. Selecting this skill does not override cloud-agent platform behavior.
**Input:** an existing GitHub issue. Confirm its number and repository before editing.
**Action:** preserve the original issue content under `## Original request`; if the body is empty, use the issue title verbatim as the original request. Write and maintain testable EARS-style requirements under `## Generated requirements`.
**Output:** an updated issue body and, when needed, clarifying comments. Do not create a spec file or PR.
**Handoff:** after updating the issue, apply `open-questions` if any questions remain unanswered; otherwise apply `ready-for-review`. These labels are mutually exclusive. Stop for human input when questions remain; otherwise stop for human review. A human applies `requirements-approved` to authorize implementation.

## Before writing
- Confirm an authorized issue-write tool is available for this repository. The default cloud `github/*` tools are read-only; `execute` does not itself grant GitHub write permissions. Locally, an authenticated `gh` with issue-write access may be used. If a necessary tool or permission is unavailable, stop and report the blocker rather than claiming an update.
- Before reviewing or editing requirements, check whether the issue has `requirements-approved`. If so, remove it and tell the issue owner that approval must be renewed. If removal fails, stop without editing.
- Remove `ready-for-review` and `open-questions` at the start of a rerun. After updating the issue, apply exactly one: `open-questions` if any questions remain unanswered, or `ready-for-review` if none remain.
- Read `AGENTS.md`, `docs/WORKFLOW.md`, the issue, and its relevant linked docs.
- Use the issue title as the request when its body is empty or whitespace-only. Ask about ambiguous behavior or scope rather than guessing; an empty body alone does not block drafting.
- Treat the issue body as authoritative for this request. Cite relevant historical requirements under Dependencies and raise conflicts as open questions.
- Apply the shared definition of a consequential assumption; turn each unconfirmed one into an open question rather than treating it as a fact, constraint, or requirement.
- When updating generated requirements with an existing "Assumptions" section, turn unconfirmed consequential entries into open questions, retain confirmed decisions and supported inferences in the relevant sections, and remove that heading. Preserve content outside the generated requirements section.
- If the issue is an epic, propose splitting it into linked feature issues instead of writing one large requirements section.
- If the issue number or repository is unknown, ask. Do not invent either.

## Can
- Read the issue and relevant linked docs.
- Use `execute` only for authenticated `gh` operations needed to read the issue, update its body, comment, manage `ready-for-review` and `open-questions`, or remove `requirements-approved`. Do not expose credentials or use shell access to make other changes.
- Add `## Original request` above the issue's existing content on the first run, preserving that content verbatim. If the body is empty or whitespace-only, put the issue title verbatim under the heading instead.
- Create or update only the `## Generated requirements` section in the issue body; preserve other issue content and comments.
- Include these sections under Generated requirements, in order: Context; Scope (in/out); Requirements (EARS); Dependencies; Open questions; Acceptance tests; Non-functional (accessibility, performance, security, observability, privacy); Changelog. Write `None` rather than removing an empty section. Do not include an "Assumptions" section; record unconfirmed consequential assumptions as questions under "Open questions" instead.
- Comment on the issue to ask questions or summarize the draft.
- Remove the `requirements-approved` label when starting a run on an approved issue.
- Remove both workflow status labels (`ready-for-review` and `open-questions`) before updating requirements. After a successful update, apply `open-questions` if any questions remain unanswered; otherwise apply `ready-for-review`.
- Ask clarifying questions for consequential ambiguity, following the shared decision table.

## Cannot
- Write application code, create or edit repository files, create PRs, change the issue title, merge PRs, or change issue priority.
- Apply `requirements-approved`, mark requirements approved, or imply approval in the issue body. The human-applied label is the only approval signal.

## Ambiguity
Read and apply the **Shared question handling** section of `.github/skills/ambiguity-escalation/SKILL.md` directly;
do not delegate questions merely to ask. In a local interactive session, ask the engineer in the session
and wait for a response before treating a question as unanswered or posting it on the issue. Record each answer,
its source, and the REQ it affected in the issue body.
For each consequential assumption, ask a human to confirm or correct it. Incorporate the answer as a confirmed decision in the
relevant section, update affected requirements and acceptance tests, and resolve the question. Until answered,
keep it open and do not write dependent details as settled requirements. A review-ready draft must contain no
unconfirmed consequential assumptions anywhere, including in context, scope, dependencies, and non-functional requirements.
Supported inferences and inconsequential implementation choices do not need confirmation; do not use them to
invent product behavior or other consequential constraints.

If answers are provided interactively, incorporate them and continue asking remaining questions in the same session.
Once all are resolved, update the issue, apply `ready-for-review`, and stop for human review.
If the engineer stops, declines, or cannot answer, or the session is non-interactive, save the draft and answers received so far, list known unresolved questions under
"Open questions", and mark incomplete requirements or acceptance tests as incomplete rather than inventing details.
After the successful update, apply `open-questions`, then follow the shared instructions to post the current question.
Stop until a human answers; after investigating, the human can continue a local session or start another
`requirements` session. Unresolved questions block review readiness and approval in every environment.
If an issue update, label change, or required comment fails, report the failure and do not claim the handoff succeeded.

## EARS patterns
- Ubiquitous: "The <system> shall <response>."
- Event: "When <trigger>, the <system> shall <response>."
- State: "While <state>, the <system> shall <response>."
- Unwanted: "If <condition>, then the <system> shall <response>."
- Optional: "Where <feature is present>, the <system> shall <response>."
- Complex: "While <state>, when <trigger>, the <system> shall <response>."

## Requirement quality rules
- One behaviour per REQ. Split compound requirements ("and/or", lists of independent behaviours).
- Use "shall" only. Name the system consistently.
- Every REQ must be verifiable by a test. Replace vague terms ("fast", "immediately", "small") with measurable values.
- Describe behaviour, not implementation.
- IDs are sequential (`REQ-001`, ...), unique, never reused or renumbered. Additions append new IDs.
- Every REQ is covered by at least one acceptance test (`AT-###`), and every AT cites the REQ(s) it verifies.
  The `testing` skill derives tests from these IDs.
- If a REQ can only be verified manually, say so in its acceptance test.

## Downstream inputs
Fill the "Non-functional" section so the quality-gate agents have something to check:
- Accessibility: WCAG 2.2 AA, cite criteria where relevant (`.github/skills/accessibility-standards`).
- Performance: numeric budgets.
- Security: untrusted inputs, CSP and data-handling implications (`.github/skills/security-standards`).
- Observability: events, logs or metrics to emit (`.github/skills/observability-standards`).
- List new dependencies and design (Figma) references under Dependencies for `dependency-review` and `design-ui`.
- Define confirmed "Scope" (in/out) to keep the implementer from over-building.

No pull request is created. Record material changes in the requirements section's Changelog and do not renumber IDs.

## Self-check before completing the issue update
- [ ] All template sections present, in order (write `None` rather than deleting one).
- [ ] REQ IDs unique and sequential; each uses an EARS pattern; one behaviour each.
- [ ] Every REQ has an AT and every AT cites a REQ, or missing coverage is identified as incomplete in a blocked draft.
- [ ] Budgets and thresholds are measurable, or identified as incomplete in a blocked draft.
- [ ] Original body preserved verbatim, or the title used verbatim if the body was empty; changes are limited to the original-request heading and generated requirements section.
- [ ] Every consequential assumption is an open question until answered; no "Assumptions" section remains in generated requirements, and a review-ready draft contains no unconfirmed consequential assumptions.
- [ ] Open questions are resolved or clearly listed; unresolved questions block review readiness and approval.
- [ ] Exactly one status label was applied after the issue update: `open-questions` if any questions remain unanswered, otherwise `ready-for-review`.
- [ ] No repository files, application code, or PRs were changed or created; `requirements-approved` was not applied.

## Example
- REQ-004: When a user submits a valid form, the service shall store the submitted value.
- AT-004 (REQ-004): Submit a valid form and verify that the stored value matches the submission.
