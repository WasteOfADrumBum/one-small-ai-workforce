# Design principles: One Small AI Workforce

How this product looks, reads and behaves. Agents read this before UI work.

## Principles

1. **Operator console, not a marketing site.** Cards, tables and badges that show status, approvals and spend at a glance. Rules out hero sections, decorative imagery and animation.
2. **OneSmallUI only.** Build from `@onesmall/ui` components and tokens. Rules out a second component library and hand-rolled buttons, inputs or tables.
3. **Simulation is always visible.** The header badge "Phase 1 deterministic demo mode" and copy like "simulated agents" stay on screen while output is simulated. Rules out UI that makes simulated runs look live.
4. **One action, one clear result.** Start, Advance, Approve and Reject each do one thing and refresh the server-rendered page. Rules out multi-step wizards for single decisions.

## Visual language

- **Source of truth:** `@onesmall/ui` (`^0.6.0`): its `styles.css` (imported in `src/app/globals.css`), `--os-*` tokens and `os-*` classes (for example `os-btn os-btn-ghost os-btn-sm` on nav links).
- **Color mode:** OneSmallUI `ThemeProvider` with `defaultMode="system"` and storage key `one-small-ai-workforce-theme` (`src/components/providers.tsx`); `ThemeToggle` in the header. `color-scheme: light dark` on `:root`.
- **Layout:** app-level classes in `src/app/globals.css` (`osaw-shell`, `osaw-nav`, `osaw-nav-links`, `osaw-main`, `osaw-stack`, `osaw-grid`); use `var(--os-*)` for any new color or border.
- **Type:** system stack (`var(--font-geist-sans)`, Inter, system-ui). The Geist variable is referenced but no `next/font` loader sets it, so the fallbacks render today.
- **Motion:** none beyond OneSmallUI defaults.

## Components and patterns

- **Shell:** `src/app/layout.tsx`: site `h1`, primary `nav` (`aria-label="Primary"`), theme toggle, `AuthPanel`, then `<main>`. Page titles are `h2`, card titles `h3`.
- **Data display:** OneSmallUI `Card`, `CardHeader`, `CardBody`, `Table`, `Badge` (see `src/app/page.tsx`).
- **Actions:** `src/components/workflow-controls.tsx` (Start, Advance; the run page disables Advance while paused) and `src/components/approval-controls.tsx` (Approve, Reject). They call the API routes, then `router.refresh()`.
- **Forms:** `src/components/auth-panel.tsx` uses OneSmallUI `Form`, `Field`, `Input`, `Button`.
- **Feedback:** `ToastProvider` is mounted; use OneSmallUI toasts for action results.
- **Known gap:** the action buttons do not yet report API failures to the user (no toast or live region on a failed request).
- **Data loading:** server components read through `src/lib/dashboard-data.ts`; keep Prisma out of client components.

## Content voice

- Plain operator language: "Start Simulated Workflow", "Advance One Step", "Approval granted by human operator."
- Name simulation plainly; never "autonomous", "AI-powered" or cost claims for simulated numbers.
- Short labels, sentence-style descriptions, no exclamation marks.

## Accessibility bar

- WCAG 2.2 AA minimum, including screen reader support: landmarks and heading order, keyboard operation, visible focus, 4.5:1 text contrast (OneSmallUI targets AAA color contrast), 320 px reflow and 200% zoom, reduced motion.
- Content links keep color and underline; only nav button links drop link styling (WCAG F73 note in `src/app/globals.css`).
- How it is checked today:
  - `npm run test:e2e` runs one Playwright smoke (`e2e/dashboard.spec.ts`) that finds headings by role. There is no automated axe sweep in this repo yet.
  - ESLint through `eslint-config-next` (`core-web-vitals`, `typescript`).
  - Manual keyboard-only and screen reader passes on changed flows are required until an axe suite exists.

## Non-goals

- Custom illustration, brand theming beyond OneSmallUI, or a light-only or dark-only design.
- Charts or dashboards that imply real spend or real model output during Phase 1.
- A second UI framework or CSS-in-JS library.
