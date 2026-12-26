---
name: verify
description: Verifies a One Small AI Workforce change (lint, format, unit tests, Playwright smoke, build, manual keyboard and screen reader passes, and the Vercel deploy); use after any code, content, schema or config change and before opening or merging a pull request.
---

# Verify a change to One Small AI Workforce

Run the steps that apply to the change, from the repo root. Report each as passed, failed or not run (with the reason), quoting the command and its summary line. Never skip or weaken a check to get green. CI (`.github/workflows/ci.yml`, job `lint-test-build`) runs install, lint, unit tests and build on every push and pull request; ModsPack (`.github/workflows/modspack.yml`) adds an advisory release check.

1. **Install:** Node 24 (`.nvmrc`, `engines` `>=24.15.0`). Run `npm ci` (its `postinstall` runs `prisma generate`).
2. **Static checks:**
   - `npm run lint` (ESLint with `eslint-config-next`)
   - `npm run format` (this script is `prettier --check .`; it is not in CI, so run it locally)
   - Type check: there is no separate script; `npm run build` type checks.
3. **Tests:** add or update a test in `src/lib/__tests__/` for changed workflow, simulation or budget logic.
   - `npm run test` (Vitest, jsdom, `vitest.config.ts`)
   - Schema changes: create a migration with `npm run prisma:migrate` against a local database and commit it under `prisma/migrations/`; check `npx prisma migrate deploy` and `npm run db:seed` on a fresh database.
4. **UI and accessibility:**
   - `npx playwright install chromium` once, then `npm run test:e2e` (`e2e/dashboard.spec.ts`, `playwright.config.ts`; starts `npm run dev`, so it needs `DATABASE_URL` pointing at a migrated, seeded local PostgreSQL).
   - No axe suite exists yet; if you add UI, check it with axe in the browser or add `@axe-core/playwright` coverage.
   - Manual keyboard-only pass of the changed flow (Tab order through nav, buttons and forms, visible focus, no traps) and a screen reader pass (NVDA, VoiceOver or TalkBack: page `h2`, button names, table headers). List them as not run if you could not do them.
5. **Build:** `npm run build` (`prebuild` runs `prisma generate`, then `next build`).
6. **Live deployment:**
   - Vercel builds this repo (`vercel.json`: `npm ci`, `npm run build`). A PR gets a Vercel preview deployment linked from the PR's Vercel check or comment, if the Vercel GitHub integration is connected; say so if no preview appears.
   - Previews and production need `DATABASE_URL`, `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, `DEMO_AUTH_USERNAME`, `DEMO_AUTH_PASSWORD` set in Vercel.
   - After merge, watch the `CI` run on `main` and the Vercel production deployment. The production URL is not recorded in the repo: take it from the Vercel project, load `/`, confirm the "Operations Dashboard" heading, sign in, and check `/approvals` and `/observability` render. Do not change production data beyond a simulated workflow unless asked.
   - No separate smoke workflow exists.

## Report format

```
Verify: One Small AI Workforce @ <short sha>
1 Install        passed | failed | not run (<reason>)  `npm ci`: <summary line>
2 Static checks  ...  `npm run lint`: <summary>; `npm run format`: <summary>
3 Tests          ...  `npm run test`: <N passed>
4 UI and a11y    ...  `npm run test:e2e`: <summary>; keyboard: <result>; screen reader: <result>
5 Build          ...  `npm run build`: <summary>
6 Live           ...  preview <url or none>; production <url>: <what was checked>
```
