# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + Tailwind + Framer Motion

## App: AniTrack - Anime Tracker

A Netflix-style anime tracking app with:

- **3D scrolling home page** with parallax effects and anime search (via Jikan API)
- **Anime detail page** with episodes list, season selector, and watch time calculator
- **Watch progress bar** with animated glow effects
- **My List page** showing tracked anime with progress cards
- **Netflix-style Profile page** with stats and donation history
- **Donation page** with preset and custom amounts (₹50, ₹100, ₹200, ₹500)
- **Admin panel** at `/admin` (username: `praveen`, password: `chin2.com`)
  - View all registered users with their name, email, anime tracked count
  - Maintenance mode toggle with custom message
  - View all donations
- **Maintenance mode** - shows maintenance screen to regular users when enabled

## External API

- **Jikan API** (https://api.jikan.moe/v4) - Free MyAnimeList API, no key needed
  - Search: `/anime?q=QUERY&limit=10`
  - Details: `/anime/{id}`
  - Episodes: `/anime/{id}/episodes`

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server (sessions, auth, tracking, admin, donations)
│   └── anime-tracker/      # React + Vite frontend
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
│       └── src/schema/
│           ├── users.ts
│           ├── tracked_anime.ts
│           ├── donations.ts
│           └── settings.ts
```

## Admin Credentials

- Username: `praveen`
- Password: `chin2.com`

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references. This means:

- **Always typecheck from the root** — run `pnpm run typecheck` (which runs `tsc --build --emitDeclarationOnly`). This builds the full dependency graph so that cross-package imports resolve correctly. Running `tsc` inside a single package will fail if its dependencies haven't been built yet.
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck; actual JS bundling is handled by esbuild/tsx/vite...etc, not `tsc`.
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array. `tsc --build` uses this to determine build order and skip up-to-date packages.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references
