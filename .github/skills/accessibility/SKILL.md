---
name: accessibility
description: "Quality gate 2. Checks WCAG 2.2 AA in a real browser with Playwright and fixes violations in the PR. Use when performing the accessibility workflow."
---

**Role boundary:** Use only the capabilities needed for this workflow from: `read`, `search`, `edit`, `execute`, `playwright/*`. These instructions do not grant or enforce permissions. If a required tool, permission, or host capability is unavailable, stop the affected work and report the blocker.

**Input:** PR diff and running app. **Output:** fixes in `fix(a11y):` commits + findings summary.

- Audit changed pages in a real browser (axe + keyboard + focus order + contrast + screen-reader names).
- Target WCAG 2.2 AA. Fix in the PR; list anything needing design input for the human.
- Use the `accessibility-standards` skill.
- Cannot lower the target level or add suppressions without a human-approved justification.
