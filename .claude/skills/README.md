# Project Skills

Project-scoped skills for this repository. They live in `.claude/skills/` and are shared with everyone who clones the repo.

## Skills

| Skill | Origin | Use when |
| --- | --- | --- |
| `supabase-postgres-best-practices` | [supabase-community/supabase-plugin](https://github.com/supabase-community/supabase-plugin) | Postgres schema, SQL, indexes, migrations, pooling, RLS, locking, diagnostics (vendor-neutral) |
| `vercel-react-best-practices` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | Writing/reviewing React or Next.js code for performance (70 rules, 8 categories) |
| `vercel-composition-patterns` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | Component API design: compound components, render props, context, boolean-prop proliferation |
| `vercel-optimize` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | Auditing a deployed Vercel project for cost/performance (requires Vercel CLI v53+, `vercel login`, linked project) |

### Upstream provenance

| Skill(s) | Repo | Commit copied | License |
| --- | --- | --- | --- |
| `vercel-react-best-practices`, `vercel-composition-patterns`, `vercel-optimize` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | `5a37a6329fbad3666c3207392a6a7c0110e92efb` (2026-11-20) | MIT |
| `supabase-postgres-best-practices` | [supabase-community/supabase-plugin](https://github.com/supabase-community/supabase-plugin) | `016bf5b36670f7ad189ca90223513bd10406392d` (2026-10-16) | MIT |

Vercel skill directories were renamed from upstream `skills/<dir>` to match each skill's frontmatter `name` (e.g. `react-best-practices/` → `vercel-react-best-practices/`). Do not rename directories independently of the `name:` field.

### Updating an upstream skill

```bash
# Vercel skills
curl -L https://codeload.github.com/vercel-labs/agent-skills/tar.gz/refs/heads/main \
  -o /path/to/tmp/vercel-skills.tar.gz
tar -xzf /path/to/tmp/vercel-skills.tar.gz -C /path/to/tmp

# Supabase skill
curl -L https://codeload.github.com/supabase-community/supabase-plugin/tar.gz/refs/heads/main \
  -o /path/to/tmp/supabase-plugin.tar.gz
tar -xzf /path/to/tmp/supabase-plugin.tar.gz -C /path/to/tmp
```

Then remove the target directory under `.claude/skills/`, copy the upstream skill in (renaming where noted above), update the commit hash in the provenance table, and review the diff before committing. Upstream rules change.

## Notes

- Deployment is intentionally not covered by a project skill right now. Upstream `deploy-to-vercel` is available if a generic official deployment flow is wanted later.
- `vercel-optimize` bundles Node.js scripts and reference data; it does not add runtime dependencies to the app.
- For official Postgres guidance, `supabase-postgres-best-practices` (vendor-neutral) and `neon-postgres` (Neon-specific) are the main official options. The Supabase skill does not cover this repo's Next.js `pg` wiring (Pool singleton, `server-only`); add a small project skill if that becomes necessary.
