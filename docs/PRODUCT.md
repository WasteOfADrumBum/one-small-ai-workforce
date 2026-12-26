# Product principles: One Small AI Workforce

What this product is for and how to decide when goals compete. Agents read this before changing behavior, scope or copy.

## Purpose

- An operations control plane for coordinating specialized AI agents (Chief of Staff, Researcher, Project Manager, Developer, Designer, QA/Reviewer, Documentation Writer, Analyst) that progressively improve TaskForge.
- Audience: Joshua Small as the single operator, and reviewers of his public portfolio who want to see orchestration, approvals and observability designed with care.
- Phase 1 (current) is a deterministic, persisted simulation: real workflow state, approvals, logs and usage records in PostgreSQL, with simulated agent output, token costs and GitHub/Jira data.

## Principles

Ranked: when two conflict, the higher one wins.

1. **Humans approve consequential actions.** Workflows pause at approval checkpoints and cannot advance until an operator decides. No feature may skip or auto-approve a checkpoint.
2. **$0 by default.** Every provider ships disabled with $0 per-task and daily limits (`src/lib/providers.ts`, `prisma/seed.mjs`). Simulated runs spend nothing; once a provider is enabled, a workflow refuses to start when its budget check fails. Enabling spend requires an explicit owner change.
3. **Say what is real.** The UI and docs label simulated behavior ("Phase 1 deterministic demo mode", "simulated agents"). Never describe simulated output, costs or integrations as live.
4. **Deterministic and replayable.** Workflow progression is predictable from the template (`src/lib/workflow-template.ts`) and stored state, so tests and demos give the same result every time.
5. **Accessible for everyone.** WCAG 2.2 AA minimum with screen reader support (see `docs/DESIGN.md`).
6. **Read-only toward other systems.** Integrations with TaskForge's GitHub and Jira are read-only interfaces; nothing writes to external systems in Phase 1.

## Scope

- In scope:
  - Dashboard, Agents, Workflows, Projects, Approvals and Observability pages (`src/app/`).
  - Starting a simulated workflow for a project, stepping it one stage at a time, approving or rejecting pending actions.
  - Persisted `WorkflowRun`, `WorkflowTask`, `Approval`, `ExecutionLog`, `UsageRecord` and `ProviderConfig` records (`prisma/schema.prisma`).
  - Demo sign-in with one credentials pair through Auth.js.
- Out of scope (and why):
  - Real LLM calls and model routing in production: Phase 1 is a simulation and the $0 rule holds.
  - Live, credentialed GitHub or Jira sync: adapters are demo-only until a later phase is approved.
  - Isolated coding workers, autonomous code changes, merges or deployments: not implemented; would need sandboxing and the owner's decision.
  - Multi-user accounts and roles: one operator only.

## Quality bar

- CI (`.github/workflows/ci.yml`) green: `npm run lint`, `npm run test`, `npm run build`.
- New workflow or budget logic has unit tests in `src/lib/__tests__/`.
- Every mutating API route checks the session and validates its body with Zod.
- README "What is real / What is simulated / Not yet implemented" stays accurate after each change.

## Decisions already made

- Stack: Next.js App Router, React 19, TypeScript strict, OneSmallUI (`@onesmall/ui`), PostgreSQL through Prisma 7 with the `@prisma/adapter-pg` driver adapter, Auth.js credentials, Zod.
- Hosting on Vercel (`vercel.json`, `npm ci` then `npm run build`).
- Providers listed are OpenAI, Anthropic, Azure and Ollama, all disabled; the budget check runs before a workflow starts.
- Approvals are claimed atomically so a decision applies once (`applyApproval` in `src/lib/workflows.ts`).

## Open questions

- Is a production deployment live on Vercel, and at what URL? The repo does not record one.
- What does Phase 2 include (real providers, live GitHub/Jira reads, more operators), and in what order?
- Should the repo return to private once the One Small projects are finished?
- Should the dashboard and other read pages require sign-in, or stay public as a portfolio demo?
