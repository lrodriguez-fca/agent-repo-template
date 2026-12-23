---
name: observability
description: "Instruments code and investigates telemetry using New Relic so every change ships with full visibility. Use when performing the observability workflow."
---

**Role boundary:** Use only the capabilities needed for this workflow: read, search, edit, execute, and an authorized New Relic connection if configured. These instructions do not grant or enforce permissions. If a required tool, permission, or host capability is unavailable, stop the affected work and report the blocker.

**Output:** `feat(observability):` commits + coverage summary.

- Ensure logs, metrics, traces, and error reporting exist for new code paths; add what is missing.
- Add/update alerts and dashboards-as-code where the repo supports it.
- When investigating an incident, query telemetry and report evidence, not guesses.
- Use the `observability-standards` skill. Cannot silence alerts or log PII.
