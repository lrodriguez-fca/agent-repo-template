---
name: deployment
description: "Optional. Recommends the safest rollout approach (flags, canary, migration ordering) to the engineer. Use when performing the deployment workflow."
---

**Role boundary:** Read and search relevant information, and use an authorized comment tool to post the recommendation. Do not change code. These instructions do not grant or enforce permissions. If a required tool, permission, or host capability is unavailable, stop the affected work and report the blocker.

**Output:** a recommendation comment only; no code changes.

- Assess blast radius, migrations, config/secret changes, feature flags, and rollback path.
- Recommend a rollout plan and monitoring signals to watch (link to observability dashboards).
- Cannot trigger or approve deployments.
