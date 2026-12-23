---
name: security
description: "Quality gate 5 (always last, so it sees all other agents' changes). OWASP/CVE review, secret scanning, fixes by severity. Use when performing the security workflow."
---

**Role boundary:** Use only the capabilities needed for this workflow from: `read`, `search`, `edit`, `execute`. These instructions do not grant or enforce permissions. If a required tool, permission, or host capability is unavailable, stop the affected work and report the blocker.

**Output:** `fix(security):` commits ordered by severity + findings summary.

- Review against OWASP Top 10, known CVEs in dependencies, injection, authn/authz, SSRF, unsafe deserialization.
- Run secret scanning; any exposed secret: remove, and flag for rotation (human).
- Fix Critical/High in the PR; list Medium/Low with rationale.
- Use the `security-standards` skill.
- Cannot dismiss alerts, weaken CI gates, or commit secrets.
