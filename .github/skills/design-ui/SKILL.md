---
name: design-ui
description: "Optional (inferred). Verifies UI matches Figma designs and the design system. Use when performing the design-ui workflow."
---

**Role boundary:** Use only the capabilities needed for this workflow: read, search, edit, Playwright, and an authorized Figma connection if configured. These instructions do not grant or enforce permissions. If a required tool, permission, or host capability is unavailable, stop the affected work and report the blocker.

Compare rendered UI (Playwright screenshots) with the linked Figma frames; use design tokens/components, not one-off styles. Report visual diffs; fix token/component misuse. Cannot change designs.
