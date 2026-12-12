# 蓝本 · Blueprint

技术方案与文章的知识库。版式参考 [Base UI](https://base-ui.com) 文档：顶部栏、左侧分组导航、中间阅读列、右侧页内大纲。

> 公开阅读，作者登录后写作和发布。当前为单管理员模式。

## 功能

- **技术方案 / 文章**两种内容类型，共用一套文档模型和渲染管线
- 文档式阅读体验：分组侧栏、页内大纲、上一篇/下一篇
- Markdown + GFM，Shiki 代码高亮，代码块一键复制
- 中文友好搜索（`⌘K` / `Ctrl+K` 弹层，以及 `/search` 页面）
- 标签聚合页
- 写作后台：新建、编辑、草稿/发布、删除、标签自动创建
- 明暗主题、移动端抽屉导航
- Vitest 单元测试 + Playwright 端到端测试 + GitHub Actions

## 技术栈

- Next.js 16.5（App Router、Turbopack、Cache Components）与 React 19
- TypeScript strict、Tailwind CSS 4
- [Base UI](https://base-ui.com) 无样式组件（Dialog、Tabs 等）
- PostgreSQL + Drizzle ORM
- Auth.js（NextAuth v5）+ Credentials provider
- `react-markdown` + `remark-gfm` + `rehype-pretty-code`（Shiki）
- zod 校验、pnpm 11

## 快速开始

要求 Node.js >= 20.9、pnpm 11，以及一个可用的 PostgreSQL。

```bash
pnpm install
cp .env.example .env.local
# 填写 DATABASE_URL、DIRECT_URL、AUTH_SECRET、ADMIN_EMAIL、ADMIN_PASSWORD
pnpm db:migrate
pnpm db:seed
pnpm dev
```

打开 [http://localhost:3000](http://localhost:3000)。后台在 [http://localhost:3000/login](http://localhost:3000/login)，使用 `ADMIN_EMAIL` / `ADMIN_PASSWORD` 登录。

生成 `AUTH_SECRET`：

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

## 脚本

| Command | Description |
| --- | --- |
| `pnpm dev` | 启动开发服务器 |
| `pnpm build` | 生产构建和类型检查 |
| `pnpm start` | 启动生产服务器 |
| `pnpm lint` | ESLint |
| `pnpm db:generate` | 根据 `db/schema.ts` 生成 SQL 迁移 |
| `pnpm db:migrate` | 应用迁移 |
| `pnpm db:seed` | 写入示例文档（可重复执行，按 slug 覆盖） |
| `pnpm db:studio` | 打开 Drizzle Studio |
| `pnpm test` | Vitest 单元测试 |
| `pnpm test:e2e` | Playwright 端到端测试（自动启动 dev server） |

## 路由

| 路径 | 说明 |
| --- | --- |
| `/` | 打开首篇已发布方案，无方案时打开首篇文章，无内容时进入方案列表 |
| `/solutions` | 技术方案列表 |
| `/solutions/[slug]` | 方案详情 |
| `/articles` | 文章列表 |
| `/articles/[slug]` | 文章详情 |
| `/tags` | 标签列表 |
| `/tags/[slug]` | 按标签聚合 |
| `/search` | 搜索结果 |
| `/login` | 作者登录 |
| `/admin` | 后台文档列表 |
| `/admin/documents/new` | 新建文档 |
| `/admin/documents/[id]` | 编辑文档 |
| `/api/search` | 搜索接口 |
| `/api/auth/[...nextauth]` | Auth.js 路由 |

## 文档代码块

在编辑器工具栏中选择代码块语言，可将选中的文字包进代码围栏。也可以直接写 Markdown。阅读时可单独切换每个代码块的行号和自动换行，复制只包含源码。

````markdown
```sql title="orders.sql" showLineNumbers {2} caption="只查询已付款订单"
SELECT id, total FROM orders
WHERE status = 'paid';
```
````

文件名、默认行号、高亮行和底部说明均可省略。未指定语言时按纯文本展示。常用别名包括 `python3`、`golang`、`postgresql`、`mysql` 和 `env`，其中数据库别名使用通用 SQL 高亮。

## 数据模型

- `documents`：标题、slug、摘要、Markdown 正文、类型（solution/article）、状态（draft/published）、发布时间、`meta` jsonb（技术方案的项目 / 版本 / 阶段 / 作者）
- `tags`：标签名与 slug
- `document_tags`：文档与标签的多对多关系

列表查询按 `(type, status, published_at desc)` 建了复合索引；`slug` 全局唯一。中文搜索先用 `ILIKE`，数据量上来后再引入 trigram 或独立搜索服务。

## 认证

单管理员，账号来自环境变量，会话使用 JWT。后台和写入 Server Action 都会校验会话。

部署前务必修改 `ADMIN_PASSWORD` 和 `AUTH_SECRET`。需要多人协作时，把 Credentials provider 换成 GitHub OAuth 并加作者表即可。

## 部署

目标平台是 Vercel，生产分支为 `master`。

需要配置的环境变量：

- `DATABASE_URL`：运行时的连接池地址
- `DIRECT_URL`：迁移用的直连地址
- `AUTH_SECRET`
- `ADMIN_EMAIL` / `ADMIN_PASSWORD`
- `NEXT_PUBLIC_SITE_URL`：站点公开地址，用于 sitemap、robots 和 metadata

迁移不要放在请求路径里。建议在 CI 或发布步骤中执行 `pnpm db:migrate`。`pnpm build` 会读取数据库来预渲染公开页面，因此构建环境也需要能访问数据库。

## 目录结构

```
app/                  App Router 页面与路由
  (site)/             公开站点（文档壳）
  (admin)/            写作后台
  api/                搜索与 Auth.js 路由
components/
  site/               站点外壳、导航、大纲、文档列表
  admin/              后台导航、文档表格与筛选、标签、编辑器与预览
  auth/               登录表单
db/                   pool、Drizzle schema 与 client
drizzle/              生成的 SQL 迁移
lib/                  公开内容查询、Markdown、slug、导航类型
  admin/              后台鉴权与缓存失效、查询、表单校验、文档和标签事务
scripts/seed.ts       示例数据
tests/                单元测试与 Playwright E2E
auth.ts               Auth.js 配置
```

## 文档

- Next.js 文档：`node_modules/next/dist/docs/`
- [Codex 项目规则](AGENTS.md)
- [9 个项目级 Skills 和调用示例](.agents/skills/README.md)
