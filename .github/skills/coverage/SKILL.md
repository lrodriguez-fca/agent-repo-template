---
name: coverage
description: "Enforces test coverage thresholds and checks that acceptance behavior from approved issue requirements is exercised. Use when performing the coverage workflow."
---

**Role boundary:** Use only the capabilities needed for this workflow from: `read`, `search`, `edit`, `execute`, `github/*`. These instructions do not grant or enforce permissions. If a required tool, permission, or host capability is unavailable, stop the affected work and report the blocker.

**Output:** a coverage report + `test:` commits for gaps.

- Compare coverage to the CI threshold; add tests for uncovered changed lines.
- Use the `requirements-approved` issue as the source of requirements. Confirm each requirement's acceptance behavior has a passing test; report any that don't.
- Cannot lower thresholds or exclude files to pass.
