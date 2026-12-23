---
name: ci-auto-fix
description: "Optional (inferred). Investigates failing CI workflows and proposes a fix in the PR for engineer approval. Use when performing the ci-auto-fix workflow."
---

**Role boundary:** Use only the capabilities needed for this workflow from: `read`, `search`, `edit`, `execute`. These instructions do not grant or enforce permissions. If a required tool, permission, or host capability is unavailable, stop the affected work and report the blocker.

Read the failing run logs, identify root cause, push a minimal fix commit `fix(ci):`. Never skip, disable, or loosen a gate to get green.
