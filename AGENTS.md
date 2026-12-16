# 蓝本 · Blueprint

本仓库是使用本地 mock 数据的 Next.js 阅读页面。默认用中文沟通，保留代码中的英文标识符。先查看相关实现与测试，修改范围限定在当前任务内。

## 开发与验证

- 在仓库根目录使用 pnpm，版本以 `package.json` 的 `packageManager` 为准。CI 使用 Node.js 22。执行 `pnpm install --frozen-lockfile` 安装依赖，执行 `pnpm dev` 启动开发服务器。
- 页面无需数据库和环境变量。禁止提交真实凭据或在输出中打印密钥。
- 应用代码变更应补充相关测试并运行 `pnpm lint`、`pnpm test`、`pnpm build`。导航、搜索或阅读流程变更时运行 `pnpm test:e2e`。CI 参见 `.github/workflows/ci.yml`。
- 纯文档或技能变更检查引用、目录和技能发现即可。配置变更验证对应工具。交付时说明实际运行的检查、失败原因和未验证项。

## 代码约定

- 使用 Next.js App Router、React 19、严格模式 TypeScript、Tailwind CSS 4 与 Base UI。根目录别名为 `@/`。修改 Next.js 代码前查阅本地对应版本的文档，保留下方框架维护的指令块。
- 页面位于 `app/(site)/`。分组和文档摘要由 `mocks/documents.ts` 提供，正文直接写在详情页中。新增页面时核对目录路径、链接和相邻导航。
- 复用 `components/` 下的现有组件。优先使用服务端组件，将交互限制在必要的客户端边界。保留 `next.config.ts` 的 Cache Components、预取和 Turbopack CSS 配置。Markdown 和 Shiki 高亮在构建时预渲染。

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
