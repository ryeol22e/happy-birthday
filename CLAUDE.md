# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

- `npm run dev` — dev server at http://localhost:3000 (Turbopack)
- `npm run build` — production build (also type-checks)
- `npm run start` — serve the production build
- `npm run lint` — ESLint (flat config, `eslint-config-next` core-web-vitals + typescript)
- Type-check only: `npx tsc --noEmit`

No test runner is configured.

## Stack

Next.js 16.5 (App Router) · React 19.3 · TypeScript (strict) · Tailwind CSS 4.3. Currently an unmodified `create-next-app` scaffold: `app/layout.tsx` (root layout, Geist fonts) and `app/page.tsx` (home page) are the only routes.

## Things that differ from older Next.js knowledge

Per `AGENTS.md`, read the bundled docs in `node_modules/next/dist/docs/` (`app/`, `architecture/`, `index.md`, `llms.txt`) before writing Next.js code — APIs may differ from training data.

- `next.config.ts` enables `cacheComponents` and `partialPrefetching` — data fetching/caching follows the Cache Components model (`"use cache"`, Suspense boundaries for dynamic data), not the old `fetch`/`revalidate` defaults.
- Tailwind is wired through a Turbopack loader rule (`@tailwindcss/turbopack` on `*.css`) in `next.config.ts` — there is no `postcss.config` and no `tailwind.config`. Theme tokens live in `app/globals.css` via `@theme inline`.
- Route props use the generated global helper types (e.g. `LayoutProps<"/">`, `PageProps<...>`) from `.next/types` — run `dev` or `build` to regenerate them after adding routes.
- `experimental.agentFeedback` is on: `next dev` rewrites the managed blocks in `AGENTS.md`; commit `AGENTS.md` changes rather than reverting them.
- Path alias `@/*` → repo root.
