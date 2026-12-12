# 蓝本 · Blueprint

本仓库是技术方案与文章知识库。访客只读，单管理员负责写作和发布。默认用中文沟通，保留代码中的英文标识符。先查看相关实现与测试，修改范围限定在当前任务内。

## 开发与验证

- 在仓库根目录使用 pnpm，版本以 `package.json` 的 `packageManager` 为准。CI 使用 Node.js 22。执行 `pnpm install --frozen-lockfile` 安装依赖，执行 `pnpm dev` 启动开发服务器。
- 本地按 `.env.example` 配置 `.env.local`。复用已有配置，禁止提交真实凭据或在输出中打印密钥。除 `.env.example` 外不提交环境文件。
- 首次初始化本地开发库时，确认连接目标后运行 `pnpm db:migrate`。需要示例数据时再运行 `pnpm db:seed`，它会覆盖同 slug 的文档。
- 应用代码变更应补充相关测试并运行 `pnpm lint`、`pnpm test`、`pnpm build`。构建可能需要数据库。登录、编辑、发布或公开阅读流程变更时，使用独立测试库运行 `pnpm test:e2e`。CI 参见 `.github/workflows/ci.yml`。
- 纯文档或技能变更检查引用、目录和技能发现即可。配置变更验证对应工具。交付时说明实际运行的检查、失败原因和未验证项。

## 代码约定

- 使用 Next.js App Router、React 19、严格模式 TypeScript、Tailwind CSS 4 与 Base UI。根目录别名为 `@/`。修改 Next.js 代码前查阅本地对应版本的文档，保留下方框架维护的指令块。
- 公开站点在 `app/(site)/`，写作后台在 `app/(admin)/`，登录在 `app/login/`。复用 `components/` 下的现有组件。优先使用服务端组件，将交互限制在必要的客户端边界。
- 保留 `next.config.ts` 的 Cache Components、预取和 Turbopack CSS 配置。调整运行时渲染前核对 `instant = false` 与 `await io()` 的用途，尤其是鉴权与 Shiki 高亮。
- 用 `auth.ts` 中的 Auth.js 配置鉴权。后台布局检查会话，每个修改数据的后台 Server Action 仍须独立调用 `requireAdmin()` 并校验输入。
- 公开查询、搜索、标签和站点地图只允许展示 `published` 文档。公开读取沿用 `lib/docs.ts` 的缓存标签，后台读取沿用 `lib/admin.ts` 的非缓存查询。内容或标签变更后复用 `app/(admin)/admin/actions.ts` 的缓存失效逻辑，同时更新公开站点与后台。
- 数据库访问保留在服务端，应用数据模块导入 `server-only`。运行时用 `DATABASE_URL` 和 `db/pool.ts` 的共享连接池。SQL 使用参数绑定，事务保持简短，手动获取的连接在 `finally` 中释放。
- 表结构以 `db/schema.ts` 为准。沿用 bigint identity 主键、带时区时间戳和外键索引。修改后执行 `pnpm db:generate`，审阅并保留 `drizzle/` 中的 SQL 和元数据。迁移优先使用 `DIRECT_URL`，在开发、CI 或发布步骤执行，禁止在请求中执行。

## 项目技能

按任务选择 `.agents/skills/<名称>/SKILL.md`，只加载相关技能和引用。来源与调用示例见 [技能清单](.agents/skills/README.md)。

| 任务 | 使用的技能 |
| --- | --- |
| 编写、审查代码，明确假设与验收条件 | `karpathy-guidelines` |
| 改善命名、可读性、错误处理和测试质量 | `clean-code` |
| 在测试保护下做保持行为不变的重构 | `refactoring-patterns` |
| 设计模块接口、职责与测试边界 | `codebase-design` |
| 仅在用户明确要求架构扫描时使用 | `improve-codebase-architecture` |
| 修改 PostgreSQL 表结构、SQL、迁移、索引或 RLS 前，或排查数据库问题时 | `supabase-postgres-best-practices` |
| 编写、审查或优化 React 与 Next.js 页面、数据获取和渲染 | `vercel-react-best-practices` |
| 设计可复用组件、组合方式和状态共享接口 | `vercel-composition-patterns` |
| 基于已部署项目的指标分析 Vercel 成本与性能 | `vercel-optimize` |

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
