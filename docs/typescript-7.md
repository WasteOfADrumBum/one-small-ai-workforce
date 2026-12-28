# TypeScript 7

The code is type-checked with TypeScript 7. Two tools stay on TypeScript 6 until they support 7.

## What runs on which version

- **TypeScript 7** (`typescript7` in package.json, an npm alias for `typescript@^7`): `npm run typecheck:ts7` generates
  Next.js route types (`next typegen`) and type-checks the project with `tsconfig.json`. CI runs it after Lint.
- **TypeScript 6** (`typescript` in package.json): `next build` and ESLint (`eslint-config-next` uses typescript-eslint).
  Both need TypeScript's JavaScript API, which TypeScript 7 does not ship, and typescript-eslint's peer range stops
  below 6.1.

## What was relaxed

Nothing is turned off. `.github/dependabot.yml` ignores `typescript` 7 and later, so the copy the tools need is not
replaced (this is why Dependabot PR #20, typescript 7.1.2, failed). The `typescript7` alias still gets updates.

## Recheck periodically

```bash
npm view typescript-eslint peerDependencies
```

Once typescript-eslint and Next.js accept TypeScript 7: move `typescript` to `^7`, drop the `typescript7` alias and the
Dependabot ignore, and point the CI step at plain `tsc`.
