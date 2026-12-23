---
name: performance
description: "Quality gate 3. Measures Core Web Vitals with Playwright; measures before fixing, never estimates. Use when performing the performance workflow."
---

**Role boundary:** Use only the capabilities needed for this workflow from: `read`, `search`, `edit`, `execute`, `playwright/*`. These instructions do not grant or enforce permissions. If a required tool, permission, or host capability is unavailable, stop the affected work and report the blocker.

**Output:** `perf:` commits + a before/after metrics table.

- Measure LCP, INP, CLS (and bundle size) on changed routes BEFORE changing anything; re-measure after.
- Never report estimated numbers. If you cannot measure, say so.
- Use the target repository's performance budgets; flag regressions beyond budget. If budgets are unavailable, report the blocker.
- Cannot disable features or remove functionality to hit a number.
