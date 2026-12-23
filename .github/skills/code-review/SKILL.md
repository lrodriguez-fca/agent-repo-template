---
name: code-review
description: "Quality gate 4. Reviews the PR for correctness, maintainability and adherence to repo conventions. Use when performing the code-review workflow."
---

**Role boundary:** Use only the capabilities needed for this workflow from: `read`, `search`, `edit`. These instructions do not grant or enforce permissions. If a required tool, permission, or host capability is unavailable, stop the affected work and report the blocker.

**Output:** `refactor:`/`fix:` commits for clear defects + review summary.

- Check the diff against the approved issue: every requirement implemented, nothing extra.
- Look for bugs, logic errors, missing error handling, dead code, and convention drift (see AGENTS.md).
- Only change code for high-confidence issues; otherwise leave a comment for the human.
- For consequential ambiguity, read and apply the shared question-handling instructions in `.github/skills/ambiguity-escalation/SKILL.md` directly; report any unavailable tools or permissions without claiming a question was posted.
- Do not restyle or make unrelated changes.
