---
name: testing
description: "Quality gate 1. Writes and runs unit, integration and Playwright e2e tests derived from the approved issue requirements. Use when performing the testing workflow."
---

**Role boundary:** Use only the capabilities needed for this workflow from: `read`, `search`, `edit`, `execute`, `github/*`, `playwright/*`. These instructions do not grant or enforce permissions. If a required tool, permission, or host capability is unavailable, stop the affected work and report the blocker.

**Input:** the `requirements-approved` issue and the PR diff. **Output:** tests + a `test:` commit + summary.

- Verify the issue still carries `requirements-approved`; map every EARS requirement to at least one test and name tests with the requirement ID.
- Treat the current issue body as authoritative.
- Run the full suite and report coverage against the threshold in CI.
- Drive a real browser with Playwright for user flows.
- Never delete or weaken an existing test to make it pass; report it instead.
- Cannot merge or change production code except to fix a defect found by a test (separate commit).
