# Provenance ledger: One Small AI Workforce

Who made each merged change, and why. Append-only: the agent that makes a pull request adds one line in the same PR, and nobody edits or removes earlier lines. On a merge conflict, keep every line from both sides, in date order. Reviews, approvals and merges are recorded in each PR's Provenance section.

Rules: `.ai/shared/provenance.md` (One Small AI Engineering Standards). Agent ids: `claude-duet`, `claude-code`, `chatgpt-codex`, `chatgpt`, `grok-bulma`, `copilot`, `gemini`, `joshua`.

One line per pull request, oldest first: `- <date, UTC> | <#PR or branch> | <agent>: <role> | <why>`.

- 2026-12-28 | #17 | claude-duet: made | adopt AI provenance (ai-standards 1.3.0): agent instructions, PR template, this ledger and an advisory check
- 2026-12-28 | #23 | claude-duet: made | type-check with TypeScript 7 via an alias while Next.js and typescript-eslint stay on 5.x, so Dependabot stops opening failing TS 7 PRs
- 2026-12-28 | #26 | claude-duet: made | docs say typescript stays on 6.x now that #24 moved it from 5.9 to 6.0.3
- 2026-12-30 | #27 | claude-duet: made | Prisma 8 CLI with the app on the Prisma 7 client via prisma7; supersedes red Dependabot #25
- 2026-12-30 | #28 | claude-duet: made | prevention: Dependabot auto-merge for non-major updates once required checks pass;CodeQL scanning (JavaScript/TypeScript and workflows)
