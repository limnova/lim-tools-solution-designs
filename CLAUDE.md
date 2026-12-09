# Project guide for Claude Code

Project-level instructions for this repository. User-level rules live in `~/.claude/CLAUDE.md`.

## Project

`solution-designs` (product name **蓝本 / Blueprint**) is a Next.js 16 App Router site for technical solution documents and articles. It has a Base-UI-style docs shell, a public read-only site, and a single-admin writing console.

## Stack and constraints

- Next.js 16.5.1 (App Router, Turbopack, Cache Components), React 19.3, TypeScript strict
- Tailwind CSS 4 via the `@tailwindcss/turbopack` loader
- `@base-ui/react` 1.9 for headless UI (Dialog, Tabs, etc.)
- PostgreSQL through `pg` + Drizzle ORM; zod for validation; zustand is available but unused
- Auth.js / NextAuth v5 (beta) with a Credentials provider and JWT sessions
- Markdown: `react-markdown` + `remark-gfm` + `rehype-pretty-code` (Shiki) + `rehype-slug`
- pnpm 11.18 is pinned in `package.json`; do not switch package managers
- Path alias: `@/*` maps to the repository root

## Commands

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start the dev server |
| `pnpm build` | Production build and TypeScript check |
| `pnpm lint` | ESLint (flat config) |
| `pnpm db:generate` | Generate a SQL migration from `db/schema.ts` |
| `pnpm db:migrate` | Apply pending migrations |
| `pnpm db:seed` | Seed five sample documents (idempotent by slug) |
| `pnpm db:studio` | Open Drizzle Studio |
| `pnpm test` | Vitest unit tests |
| `pnpm test:e2e` | Playwright E2E (starts a dev server unless one is running) |

Run `pnpm lint`, `pnpm test` and `pnpm build` before treating a code change as done. Docs-only changes do not need a rebuild.

## Layout

- `app/` — App Router:
  - `(site)/` — public docs shell; pages export `instant = false` because content reads runtime data and Shiki.
  - `(admin)/` — authenticated writing console; layout calls `io()` before `auth()`.
  - `login/` — standalone login page.
  - `api/search/` — Postgres-backed search.
  - `api/auth/[...nextauth]/` — Auth.js handlers.
  - `sitemap.ts`, `robots.ts`, `error.tsx`, `not-found.tsx`.
- `components/` — `site/` (header, sidebar, TOC, doc list/detail), `admin/` (editor, preview), `auth/`, plus `markdown.tsx`, `code-block.tsx`, `theme-toggle.tsx`.
- `db/` — server-only database access:
  - `db/pool.ts` — `pg` Pool singleton (max 5, connection/statement timeouts). Never create a pool per request.
  - `db/schema.ts` — Drizzle tables (`documents`, `tags`, `document_tags`); source of truth for migrations.
  - `db/index.ts` — `db = drizzle({ client: pool, schema })`.
- `drizzle/` — generated SQL migrations and journal. Commit them.
- `lib/docs.ts` — cached public queries (`use cache`, `cacheTag("docs")`).
- `lib/admin.ts` — uncached admin queries.
- `lib/markdown.ts` — TOC extraction and reading time; `lib/slug.ts` — pinyin-aware slugs.
- `auth.ts` — Auth.js config (single admin from env).
- `scripts/seed.ts` + `scripts/seed-data.ts` — seed data.
- `tests/unit/`, `tests/e2e/` — Vitest and Playwright tests.
- `.github/workflows/ci.yml` — Postgres service, migrate, seed, lint, unit, build, E2E.
- `.claude/skills/` — vendored project skills. See `.claude/skills/README.md`; do not edit vendored skill content unless updating from upstream.
- `AGENTS.md` — written and re-added by `next dev`. Do not hand-edit it.

## Next.js 16 notes

The installed version may differ from training data. Before writing Next.js code, read the relevant guide under `node_modules/next/dist/docs/`.

`next.config.ts` enables:

- `cacheComponents: true`
- `partialPrefetching: true`
- a Turbopack rule that loads `*.css` through `@tailwindcss/turbopack`

Keep these unless the bundled docs say otherwise. Follow the upgrade-reminder workflow in `AGENTS.md`.

Cache Components constraints already handled in this codebase:

- Public pages and admin/login pages export `instant = false`; blocking is intentional.
- `DocDetail` calls `await io()` before rendering Shiki, which reads the current time.
- Admin layout and login call `await io()` before `auth()`, which uses Web Crypto.
- Public data access uses `"use cache"` + `cacheTag("docs")`; publishing calls `updateTag(DOCS_CACHE_TAG)` and `revalidatePath("/", "layout")`.

## Database rules

- Import `server-only` in every module that touches the database (`db/pool.ts`, `db/index.ts`, `lib/docs.ts`, `lib/admin.ts` do).
- Use the pooled `DATABASE_URL` at runtime; keep the unpooled `DIRECT_URL` for migrations.
- Parameterize every query; never interpolate user input into SQL.
- Keep transactions short, and release clients in a `finally` block.
- Define tables in `db/schema.ts`, then run `pnpm db:generate` and review the generated SQL. Do not hand-edit the database schema.
- Load the `supabase-postgres-best-practices` skill before schema, SQL, migration, indexing, or RLS changes.
- IDs use identity bigints; timestamps use `timestamptz`; indexes cover list queries and foreign keys.

## Auth

- Single admin via `ADMIN_EMAIL` and `ADMIN_PASSWORD`; `AUTH_SECRET` signs the JWT session.
- Every admin page is protected by `app/(admin)/layout.tsx`; every mutating Server Action calls `requireAdmin()`.
- Public queries filter on `status = 'published'`; drafts must never appear publicly.
- For multi-author use, replace Credentials with GitHub OAuth and add an author relation.

## Environment

`pnpm dev` reads `.env.local`. Copy `.env.example` and fill in:

- `DATABASE_URL` — pooled connection used by the app (required)
- `DIRECT_URL` — direct/unpooled connection used by drizzle-kit (optional)
- `AUTH_SECRET` — required by Auth.js
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` — the single administrator account
- `NEXT_PUBLIC_SITE_URL` — public origin for metadata, sitemap and robots

Never commit `.env*` except `.env.example`.

## Skills

Project skills in `.claude/skills/`:

- `supabase-postgres-best-practices`
- `vercel-react-best-practices`
- `vercel-composition-patterns`
- `vercel-optimize`

The global workflow skills (`karpathy-guidelines`, `clean-code`, `refactoring-patterns`, `codebase-design`) from the user-level `CLAUDE.md` also apply. Do not invoke `improve-codebase-architecture` unless the user explicitly asks for an architecture scan.

## Git and deployment

- `master` is the main branch. Remote `origin` is `git@github.com:limnova/solution-designs.git`.
- GitHub Actions runs migrate, seed, lint, unit tests, build and E2E on push/PR.
- Deployment is not configured yet. Vercel is the intended target; set the production branch to `master`.
- Run migrations in CI or a release step, not inside request handling. The build reads the database to prerender public pages.
