---
name: ambiguity-escalation
description: "Stops the workflow when intent is unclear and asks the human one focused question instead of guessing. Use when performing the ambiguity-escalation workflow."
---

**Role boundary:** Use only the capabilities needed for this workflow from: `read`, `search`, `execute`, `github/*`, `vscode/askQuestions`, `ask_user`. These instructions do not grant or enforce permissions. If a required tool, permission, or host capability is unavailable, stop the affected work and report the blocker.

**Purpose:** the shared source of truth for handling consequential ambiguity. Apply the
shared instructions below directly; a separate agent is not required.

## Shared question handling

### Decision table

Apply the first applicable blocking rule before proceeding with affected work. Requirements drafting
may continue without approval; implementation must satisfy the approval rules below.

| Situation | Decision |
| --- | --- |
| Required approval, the approved issue body, or its consistency with an answer cannot be verified | Block implementation. Report what could not be verified and seek human help; resume only after the required checks pass. |
| Approval is absent or requirements have changed | Block implementation and follow the approval process below; a comment or local answer is not approval. |
| Human answers conflict, an answer's applicability is uncertain, or a consequential decision is missing (for example, product behavior or scope) | Ask a human; keep affected work blocked until answered and any approval checks pass. |
| A relevant question is already open | Refer to it rather than posting a duplicate; keep affected work blocked. |
| A current, applicable human answer is consistent with the requirements and other answers | Reuse it and record its source; do not ask again. |
| A reversible implementation choice is covered by approved requirements or repository conventions and does not change product behavior, scope, or other consequential constraints | Proceed using that evidence; do not ask merely to confirm the choice. |
| Evidence is insufficient to classify a choice as inconsequential | Ask a human rather than treating it as a minor inference. |

An **assumption** requiring a question is an unconfirmed premise that would settle or change a
consequential human decision: for example, what happens when a timer expires, what is in scope,
or a required privacy or performance constraint. Do not write it as a settled requirement.
An inference directly supported by the request, an applicable human answer, or repository
conventions is not such an assumption; neither is a reversible implementation detail that
does not decide consequential behavior. For example, using the existing test runner does not
need confirmation; choosing whether a timer restarts automatically does. Conventions cannot
fill in missing product behavior or override the approved issue.

### Before asking
- Confirm the repository and issue or PR; if unknown, ask the caller or human instead of guessing.
- Read the current issue or PR, relevant requirements and comments. The approved issue body is authoritative; existing specs are historical/reference material.
- Check the issue and any relevant PR for an existing question or human answer. Reuse an answer only if it applies to the current decision and requirements; check for subsequent changes or conflicting answers. Record an applicable answer and its source without posting again. If applicability is uncertain or answers conflict, ask a human rather than choosing an answer. If the question is already open, refer to it rather than posting a duplicate.
- Do not escalate a reversible implementation choice already covered by approved requirements or repository conventions. Never infer missing product behavior or decide a consequential question for a human.

### Asking
- State the unclear decision, relevant REQ IDs and evidence, what is blocked, and the blocked agent or next step. Where known, present 2-3 plausible interpretations, their tradeoffs, and a recommendation explicitly identified as such. If the options are unknown, ask an open-ended question instead of inventing them.
- Ask one question at a time. Keep affected work blocked until the human answers and the approval checks below are satisfied.
- In an interactive local CLI or VS Code session, ask the engineer in the session and wait before saving or posting an unanswered question. Use the host's interactive question tool when available (`ask_user` in the Copilot host or `vscode/askQuestions` in the VS Code Local harness); discover deferred tools when the host requires it. If no such tool is available, ask in chat and wait for the next response. The absence of a question tool alone does not make a local chat non-interactive. For multiple-choice questions, offer up to three plausible answers, an `Other` free-text option, and `Stop and investigate` as the final option in the same list (option 5 when there are three suggested answers). If the host cannot provide that layout, list the choices in chat and accept a typed answer or stop request. Do not invent choices; use an open-ended question if appropriate and say the engineer may stop to investigate. Never treat a recommendation, declined prompt, or unanswered question as a decision.
- If answered locally, record the answer and its source without posting the question. If the engineer stops, declines, or cannot answer, keep work blocked, save any role-specific draft and status first, then post the unanswered question on the issue or PR unless it is already open.
- In a non-interactive session, save any role-specific draft and status, post the question on the issue or PR unless it is already open, and stop. Issue-assigned cloud sessions do not automatically resume when a human replies; tell the human to start another session using the appropriate skill.
- For a required comment, use an authorized issue or PR comment tool permitted by the acting role and host. An authenticated `gh` may be used where permitted. Default cloud `github/*` tools are read-only and `execute` does not itself grant GitHub write permissions. If a necessary tool or permission is unavailable, or posting fails, report the blocker and the question; do not claim a comment was posted or that the handoff succeeded.

### Approval
- An answer that clarifies the existing approved issue body without changing requirements does not by itself require renewed approval. Before implementation continues, verify the label is still present, compare the issue body with the previously approved body, confirm no relevant question remains unresolved, and verify the answer is consistent with the approved body. If the approved body cannot be verified or consistency or impact is unclear, keep implementation blocked and ask a human. Requirements drafting may continue without the approval label; implementation may not.
- If an answer changes approved requirements, or approval is absent or requirements have changed, keep implementation paused. The requirements workflow must remove `requirements-approved` before editing, or a human must remove it before editing themselves; resume only after human review and reapplication of the label. An answer in a comment or local session does not itself change or approve the issue body.
- Never apply `requirements-approved` or decide on the human's behalf.

## Standalone ambiguity handoff
When asked to handle ambiguity as a standalone task, use the shared instructions above and report a structured result
to the caller. The acting role's own restrictions and host permissions still apply when it follows the shared instructions directly.
- Return to the caller: status (answered or blocked); question and evidence; affected REQ IDs, if any; answer and its source, if answered; issue or PR and comment location, if posted or already present; blocked role; approval impact; and next step. If a required comment could not be posted, include the failure. For issue-assigned cloud sessions, tell the human to start another session using the appropriate skill after answering.
- For requirements questions, hand off to `requirements` to record the question or answer and affected REQ in the issue body and manage status labels. Do not edit the issue body or labels yourself.
- Never claim to have resumed a paused agent.

## Scenario checks
- Local answer: return the answer and source without posting; enforce the approval checks before the caller continues.
- Stop or unanswered: keep work blocked, post only if the question is not already open, and hand requirements questions to `requirements`.
- Existing answer: reuse only if it is applicable and not contradicted or stale; otherwise ask a human.
- Missing write access or failed posting: report the failure and question, and keep work blocked.
- Changed requirements or absent approval: keep implementation paused until the human review and approval gate is satisfied.
