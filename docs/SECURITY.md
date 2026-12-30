# Threat model: One Small AI Workforce

What this project protects, from whom, and how. Agents use it to calibrate security work: keep every control listed here, and do not add friction for threats marked accepted or out of scope. This repository is public: no secrets, environment values or details of unfixed weaknesses belong here.

## Reporting

There is no root `SECURITY.md` yet. Report a vulnerability privately through GitHub private vulnerability reporting on this repository, or email the owner (Joshua Small) through his GitHub profile. Do not open a public issue.

## System summary

- Next.js App Router app (server components plus three API routes and the Auth.js route) built for Vercel (`vercel.json`). A production URL is not recorded in the repo.
- PostgreSQL through Prisma 7 and `@prisma/adapter-pg` (`src/lib/prisma.ts`, `prisma/schema.prisma`, migrations in `prisma/migrations/`).
- Auth.js (`next-auth` v4) credentials provider with one demo operator and JWT sessions (`src/lib/auth.ts`).
- No outbound calls: agent output, costs and GitHub/Jira data are simulated (`src/lib/simulation.ts`, `src/lib/integrations/`). All providers are disabled.

## Assets

| Asset                                       | Why it matters                                           |
| ------------------------------------------- | -------------------------------------------------------- |
| Workflow, approval, log and usage records   | Integrity of the approval trail is the product's point   |
| Operator session and demo credentials       | Anyone signed in can start, advance and decide workflows |
| `NEXTAUTH_SECRET`                           | Signs session tokens; leaking it allows forged sessions  |
| `DATABASE_URL`                              | Full read and write access to the database               |
| Provider budget settings (`ProviderConfig`) | Guard against future spend                               |
| Repo, CI and Vercel deploys                 | A malicious merge reaches production                     |

## Actors

- **Anonymous visitor:** can read every page (dashboard, agents, workflows, projects, approvals, observability) and reach the sign-in form.
- **Signed-in operator:** can start and step workflows and approve or reject pending actions.
- **Compromised dependency or action:** npm package or GitHub Action in CI or the Vercel build.
- **Future untrusted content:** model output and GitHub/Jira text once integrations go live (not present in Phase 1).

## Entry points and trust boundaries

- `POST /api/workflows/start` (body `projectSlug`), `POST /api/workflows/[id]/step`, `POST /api/approvals/[id]/decision` (body `decision`).
- `/api/auth/[...nextauth]` (credentials sign-in, session, sign-out).
- Server-rendered pages that read the database through `src/lib/dashboard-data.ts`.
- CI on every push and pull request; Vercel builds on push.

## Threats and controls

| Threat                                              | Control                                                                                                                                                                                                                  | Enforced in                                                                             | Status                                                      |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Unauthenticated workflow or approval changes        | `getServerSession` check returns 401 on every mutating route                                                                                                                                                             | `src/app/api/**/route.ts`                                                               | in place                                                    |
| Malformed or hostile request bodies                 | Zod schemas; invalid JSON answers 400                                                                                                                                                                                    | `src/app/api/workflows/start/route.ts`, `src/app/api/approvals/[id]/decision/route.ts`  | in place                                                    |
| Double or replayed approval decisions               | Decision claimed atomically from `PENDING` with `updateMany`; later calls are no-ops                                                                                                                                     | `src/lib/workflows.ts` (`applyApproval`)                                                | in place                                                    |
| Advancing past a checkpoint without approval        | Run pauses and task blocks until an approval is granted; stepping a paused run is refused server-side (the run page also disables Advance)                                                                               | `src/lib/workflows.ts`, `src/lib/simulation.ts`, `src/components/workflow-controls.tsx` | in place                                                    |
| Cross-site request forgery                          | Auth.js session cookie defaults to `SameSite=Lax` and HttpOnly; JSON bodies                                                                                                                                              | `next-auth` defaults via `src/lib/auth.ts`                                              | in place (framework default, unverified on the live deploy) |
| Weak or default production configuration            | `parseEnv` refuses to start on Vercel production while `NEXTAUTH_SECRET` or the demo credentials still hold their public development defaults (names only in the error)                                                  | `src/lib/env.ts`, `src/lib/__tests__/env.test.ts`                                       | in place                                                    |
| Credential guessing on the demo sign-in             | Single demo account; no rate limit on sign-in                                                                                                                                                                            | `src/lib/auth.ts`                                                                       | planned                                                     |
| Unexpected spend on a model provider                | All providers disabled with $0 limits; budget check before a workflow starts once a provider is enabled                                                                                                                  | `src/lib/providers.ts`, `prisma/seed.mjs`, `src/lib/workflows.ts`                       | in place                                                    |
| Prompt injection from model output or external text | Not applicable in Phase 1 (no model calls, adapters return fixed demo data). Before Phase 2: treat all model and GitHub/Jira text as data, keep integrations read-only, keep approval checkpoints                        | `src/lib/integrations/`                                                                 | planned                                                     |
| SQL injection                                       | Prisma query builder only; no raw SQL in app code                                                                                                                                                                        | `src/lib/*.ts`                                                                          | in place                                                    |
| Secrets in the client bundle                        | Secrets read only on the server; no `NEXT_PUBLIC_` secrets                                                                                                                                                               | `src/lib/env.ts`                                                                        | in place                                                    |
| Malicious dependency or action                      | `npm ci` from lockfile; actions pinned to SHAs; `permissions: contents: read` (CI) and `{}` with job-level read (ModsPack); `persist-credentials: false`; Dependabot weekly; `overrides` for patched transitive packages | `.github/workflows/*.yml`, `.github/dependabot.yml`, `package.json`                     | in place                                                    |
| Secret committed to the repo                        | `.env*` git-ignored except `.env.example`; ModsPack secret scan over history (advisory)                                                                                                                                  | `.gitignore`, `.github/workflows/modspack.yml`                                          | partial (scan is advisory)                                  |
| Missing browser security headers                    | None configured (`next.config.ts` is empty)                                                                                                                                                                              | `next.config.ts`                                                                        | planned                                                     |

## Secrets and configuration

- **Vercel (production and preview):** `DATABASE_URL`, `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, `DEMO_AUTH_USERNAME`, `DEMO_AUTH_PASSWORD`. All five must be set explicitly in production; the code defaults exist only for local development.
- **Local:** the same names in `.env` (template `.env.example`); `prisma.config.ts` and `npm run db:seed` read `DATABASE_URL` from it.
- **GitHub Actions:** CI needs no repository secrets (`npm run build` runs `prisma7 generate` without a database).

## Accepted risks

- **Read pages are public.** Phase 1 data is simulated demo data and the app is a portfolio piece; only actions need sign-in. Revisit before any real data or live integration. Review 2027-03.
- **One shared operator identity.** Approvals record `session.user.email`, which is the same demo address for everyone; the audit trail cannot tell operators apart. Acceptable for a single-owner demo.

## Out of scope

- Vercel or database host compromise.
- Denial of service against free-tier hosting.
- Multi-tenant isolation (there is one operator and one data set).

## Guidance for agents

- Free to change without extra review: page layout and copy, simulated data and templates, tests, docs, Dependabot updates that pass CI.
- Never weaken: the session check on every mutating route, Zod body validation, the atomic approval claim, approval pauses in workflow stepping, providers disabled at $0 by default, read-only integrations, CI pinning and least-privilege permissions. Do not add live provider calls, external writes or `NEXT_PUBLIC_` secrets without the owner's decision.

## Review log

- 2026-12-26: first version, written from the code at `7056947`.
