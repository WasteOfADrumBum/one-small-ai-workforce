# Prisma 8

`prisma` (the CLI package) is on 8.x. The app's database code still runs on the Prisma 7 client, through the
compatibility path Prisma ships for 7 users.

## Why not the Prisma 8 client yet

Prisma 8 is a new ORM, not an upgrade of the old one: a contract (`prisma contract emit`) and a `postgres(url)` client
from `@prisma/orm-postgres`, with no `prisma generate` and no `@prisma/client`. Moving to it means rewriting every query
(about 45 call sites in 13 files, plus `$transaction`, `groupBy`, enums and the test mocks). `@prisma/client` itself has
no 8.x release; its latest is 7.10.1. Prisma 8's own message offers `@prisma/prisma7` and `prisma7 generate` to stay on 7.

## What runs on which version

- **Prisma 8** (`prisma`): installed and kept current. Nothing in this repo calls it yet.
- **Prisma 7** (`@prisma/prisma7`, which runs the 7.10.1 CLI): `npm run prisma:generate`, `npm run prisma:migrate`,
  `prebuild` and `postinstall` call `prisma7`. Use `npx prisma7 ...` for any other CLI command
  (`npx prisma7 migrate deploy`, `npx prisma7 studio`).
- `@prisma/client`, `@prisma/adapter-pg` and `@prisma/config` stay on 7.x and move together (Dependabot group
  `prisma-7`). `prisma.config.ts` imports `defineConfig` from `@prisma/config`, because `prisma/config` now resolves to
  the 8.x package, which does not export it.
- Overrides: `tar` ^8.2.3 under `prisma` (Prisma 8 pulls node-tar 7.x through `@vercel/nft`, which has open advisories),
  and `minimatch` ^11.0.31 under `@typescript-eslint/typescript-estree`. `npm audit` is clean.

## How it was checked (2026-12-30)

Lint, the TypeScript 7 type check, unit tests and `next build` pass. Against a real PostgreSQL 16, main and this setup
were each migrated and seeded, then signed in and exercised end to end (every page, start a workflow, step it to its
approval, approve, step on). Schema, row counts, API answers and final run, task and approval states were identical.

## Recheck periodically

```bash
npm view @prisma/client dist-tags.latest
npm view @prisma/prisma7 version
```

Move the data layer to the Prisma 8 ORM as its own reviewed piece of work once there is a database in CI to test it
against. Until then, keep the `prisma7` scripts and the Dependabot ignores for the 7.x packages.
