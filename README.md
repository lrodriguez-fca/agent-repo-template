# Skill-Driven SDLC Repo Template

Reusable skills for an issue-driven workflow built on GitHub Copilot. Click **Use this template**, then:

1. Update `.github/CODEOWNERS` so skill/standards changes require review.
2. Configure any authorized host tools needed for your workflow; see `docs/WORKFLOW.md`.
3. Open an issue and follow `docs/WORKFLOW.md` for the appropriate host and skill.

## Skills (`.github/skills/`)

The orchestrator and 17 specialist workflow skills cover requirements, implementation,
quality gates, and review. Three additional standards skills provide reusable accessibility,
security, and observability guidance. Ask the host to use the relevant repository skill;
see `docs/WORKFLOW.md` for GitHub cloud, VS Code, and CLI usage and tool configuration.

Skills are loaded on demand, not isolated agents or permission boundaries. Figma and
New Relic are not configured by these skills.

## Validation

Requires Node.js 24 or later.

```sh
npm ci
npm run validate
npm test
```

These checks validate this repository's skills and references; they do not
replace testing or quality gates for downstream applications.
