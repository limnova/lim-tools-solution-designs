# Project guide for Claude Code

Project-level instructions for this repository. User-level rules live in `~/.claude/CLAUDE.md`.

## Project

`solution-designs` is a Next.js 16 App Router app. It is at the scaffolding stage: the default page is still in place; tooling, database access, and agent skills are set up, but no product features exist yet.

## Stack and constraints

- Next.js 16.5.1 (App Router, Turbopack), React 19.3, TypeScript strict mode
- Tailwind CSS 4 via the `@tailwindcss/turbopack` loader
- pnpm 11.18 is pinned in `package.json`; do not switch package managers
- PostgreSQL through `pg` + Drizzle ORM; zod for validation; zustand for client state
- Path alias: `@/*` maps to the repository root

## Commands

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start the dev server |
| `pnpm build` | Production build and TypeScript check |
| `pnpm lint` | ESLint (flat config) |
| `pnpm db:generate` | Generate a SQL migration from `db/schema.ts` |
| `pnpm db:migrate` | Apply pending migrations |
| `pnpm db:studio` | Open Drizzle Studio |

Run `pnpm lint` and `pnpm build` before treating a code change as done. Docs-only changes do not need a rebuild.

## Layout

- `app/` — App Router pages and layouts. `app/page.tsx` is still the default template.
- `db/` — server-only database access:
  - `db/pool.ts` — `pg` Pool singleton (max 5, connection/statement timeouts). Never create a pool per request.
  - `db/schema.ts` — Drizzle table definitions; the source of truth for migrations.
  - `db/index.ts` — `db = drizzle({ client: pool, schema })`.
- `drizzle/` — generated SQL migrations and journal. Commit them.
- `drizzle.config.ts` — drizzle-kit config. Loads `.env.local` / `.env` through `@next/env` and uses `DIRECT_URL ?? DATABASE_URL`.
- `.claude/skills/` — vendored project skills. See `.claude/skills/README.md` for sources and update steps; do not edit vendored skill content unless updating from upstream.
- `AGENTS.md` — written and re-added by `next dev` for upgrade reminders. Do not hand-edit it.

## Next.js 16 notes

The installed version may differ from training data. Before writing Next.js code, read the relevant guide under `node_modules/next/dist/docs/`.

`next.config.ts` currently enables:

- `cacheComponents: true`
- `partialPrefetching: true`
- a Turbopack rule that loads `*.css` through `@tailwindcss/turbopack`

Keep these unless the bundled docs say otherwise. Follow the upgrade-reminder workflow described in `AGENTS.md` while respecting explicit user decisions.

## Database rules

- Import `server-only` in every module that touches the database (`db/pool.ts` and `db/index.ts` already do).
- Use the pooled `DATABASE_URL` at runtime; keep the unpooled `DIRECT_URL` for migrations.
- Parameterize every query; never interpolate user input into SQL.
- Keep transactions short, and release clients in a `finally` block.
- Define tables in `db/schema.ts`, then run `pnpm db:generate` and review the generated SQL. Do not hand-edit the database schema.
- Load the `supabase-postgres-best-practices` skill before schema, SQL, migration, indexing, or RLS changes.

## Environment

`pnpm dev` reads `.env.local`. Copy `.env.example` and fill in:

- `DATABASE_URL` — pooled connection used by the app (required)
- `DIRECT_URL` — direct/unpooled connection used by drizzle-kit (optional)

Never commit `.env*` except `.env.example`.

## Skills

Project skills in `.claude/skills/`:

- `supabase-postgres-best-practices`
- `vercel-react-best-practices`
- `vercel-composition-patterns`
- `vercel-optimize`

The global workflow skills (`karpathy-guidelines`, `clean-code`, `refactoring-patterns`, `codebase-design`) from the user-level `CLAUDE.md` also apply. Do not invoke `improve-codebase-architecture` unless the user explicitly asks for an architecture scan.

## Git and deployment

- Only `master` exists; it is the main branch. No remote is configured yet.
- Deployment is not configured. Vercel is the intended target; when linking, set the production branch to `master`.
