# solution-designs

A Next.js 16 App Router application for solution designs.

> **Status:** scaffolding stage. The default page is still in place; tooling, database access, and agent skills are set up, but no product features exist yet.

## Stack

- [Next.js](https://nextjs.org) 16.5 (App Router, Turbopack) and React 19
- TypeScript (strict mode)
- Tailwind CSS 4
- pnpm 11
- PostgreSQL via `pg` and [Drizzle ORM](https://orm.drizzle.team)
- zod for validation, zustand for client state

## Getting started

Prerequisites: Node.js >= 20.9 and pnpm 11.

```bash
pnpm install
cp .env.example .env.local
# fill DATABASE_URL (pooled) and optionally DIRECT_URL (direct, for migrations)
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm build` | Production build and type check |
| `pnpm start` | Start the production server |
| `pnpm lint` | Run ESLint |
| `pnpm db:generate` | Generate a SQL migration from `db/schema.ts` |
| `pnpm db:migrate` | Apply pending migrations |
| `pnpm db:studio` | Open Drizzle Studio |

## Project structure

```
app/                  App Router pages and layouts
db/
  pool.ts             pg Pool singleton (server-only)
  schema.ts           Drizzle table definitions
  index.ts            Drizzle client
drizzle/              Generated SQL migrations and journal
drizzle.config.ts     drizzle-kit configuration
.claude/skills/       Project-level agent skills (see its README)
AGENTS.md             Next.js-managed upgrade reminders (do not hand-edit)
```

## Database workflow

1. Define or change tables in `db/schema.ts`.
2. Run `pnpm db:generate` and review the generated SQL under `drizzle/`.
3. Run `pnpm db:migrate` against the target database.
4. Import `db` from `@/db` in server code only:

```ts
import { db } from "@/db";
import { projects } from "@/db/schema";
```

`db/pool.ts` and `db/index.ts` import `server-only`, so importing them from a client component fails at build time.

Use the pooled `DATABASE_URL` at runtime and the direct `DIRECT_URL` for migrations. See `.env.example`.

## Agent skills

Project-level skills live in `.claude/skills/`:

- `supabase-postgres-best-practices` — Postgres schema, SQL, indexes, migrations, pooling, RLS
- `vercel-react-best-practices` — React and Next.js performance rules
- `vercel-composition-patterns` — React component API design
- `vercel-optimize` — Vercel cost/performance audits (requires the Vercel CLI and a linked project)

`.claude/skills/README.md` records their upstream sources, versions, and update steps.

## Documentation

- Next.js docs: bundled under `node_modules/next/dist/docs/`
- Project rules for Claude Code: `CLAUDE.md`
- Next.js upgrade reminders: `AGENTS.md`

## Deployment

Deployment is not configured yet. The app targets Vercel; when linking the repository, set the production branch to `master`.
