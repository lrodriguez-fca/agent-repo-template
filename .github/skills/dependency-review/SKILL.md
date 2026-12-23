---
name: dependency-review
description: "Optional (inferred). Assesses added or updated dependencies for license, maintenance, size and vulnerability risk. Use when performing the dependency-review workflow."
---

**Role boundary:** Use only the capabilities needed for this workflow from: `read`, `search`, `edit`, `execute`. These instructions do not grant or enforce permissions. If a required tool, permission, or host capability is unavailable, stop the affected work and report the blocker.

For each new/changed dependency check the target repository's license allow-list, maintenance health, transitive size, and advisories. If the required allow-list is unavailable, report the blocker. Prefer existing dependencies. Cannot add a dependency without justification in the PR summary.
