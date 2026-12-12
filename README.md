# 蓝本 · Blueprint

技术方案与文章的知识库。版式参考 [Base UI](https://base-ui.com) 文档：顶部栏、左侧分组导航、中间阅读列、右侧页内大纲。

> 个人站和公司站均公开阅读，发布内容不限主题。管理员在同一后台独立选择站点和内容类型。详见[双站方案与后台操作指南](docs/sites.md)。

## 功能

- **技术方案 / 文章**两种内容类型，共用一套文档模型和渲染管线
- 文档式阅读体验：分组侧栏、页内大纲、上一篇/下一篇
- Markdown + GFM，Shiki 代码高亮，代码块一键复制
- 中文友好搜索（`⌘K` / `Ctrl+K` 弹层，以及 `/search` 页面）
- 标签聚合页
- 写作后台支持自动保存、历史版本、回收站、发布复核、操作记录和标签管理
- 需求说明模板、站内方案关联、项目目录、手动排序和失效链接检查
- Markdown 导入、按站点导出 ZIP、图片与附件管理，详见[操作说明](docs/sites.md)
- 移动端抽屉导航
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
pnpm install --frozen-lockfile
cp .env.example .env.local
# 填写 DATABASE_URL、DIRECT_URL、AUTH_SECRET、ADMIN_EMAIL、ADMIN_PASSWORD
pnpm db:migrate
pnpm db:seed
pnpm dev
```

本地打开[个人站](http://localhost:3000)或[公司站](http://company.localhost:3000)。在[后台登录](http://localhost:3000/login)使用 `ADMIN_EMAIL` / `ADMIN_PASSWORD`。默认地址适用于支持 `*.localhost` 的浏览器。使用其他端口时请同步调整两个站点地址。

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
| `pnpm db:seed` | 写入示例文档（按站点和 slug 覆盖，仅用于示例库） |
| `pnpm db:studio` | 打开 Drizzle Studio |
| `pnpm test` | Vitest 单元测试 |
| `pnpm test:e2e` | Playwright 端到端测试（自动启动 dev server） |

端到端测试会创建、发布和删除文档。请在独立测试库执行迁移并导入示例，在运行命令的环境中设置数据库、管理员和两个站点的变量。默认使用本机 3000 端口。若要验证生产构建，先用相同的站点地址执行 `pnpm build`，再设置 `PLAYWRIGHT_PRODUCTION=1` 运行 `pnpm test:e2e`。

## 路由

| 路径 | 说明 |
| --- | --- |
| `/` | 打开首篇已发布方案，无方案时打开首篇文章，无内容时进入方案列表 |
| `/solutions` | 技术方案列表 |
| `/solutions/[slug]` | 方案详情 |
| `/articles` | 文章列表 |
| `/articles/[slug]` | 文章详情 |
| `/tags` | 标签列表 |
| `/projects` | 本站项目目录，支持按项目名筛选 |
| `/tags/[slug]` | 按标签聚合 |
| `/search` | 搜索结果 |
| `/login` | 作者登录 |
| `/admin` | 两站汇总工作台 |
| `/admin/documents` | 文档列表，可用 `?site=personal` 或 `?site=company` 筛选 |
| `/admin/tags` | 共享标签管理 |
| `/admin/recovery` | 自动保存和回收站 |
| `/admin/activity` | 操作记录 |
| `/admin/library` | 导入导出与附件库 |
| `/admin/catalog` | 项目目录和失效链接 |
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

- `documents` 保存站点、标题、路径、正文、类型、状态、排序、关联方案、回收时间和项目元数据
- `working_copies` 和 `document_revisions` 分别保存工作副本和历史版本，`document_activity` 保存操作记录
- `assets` 和 `document_assets` 保存附件数据及其文档引用
- `tags`：标签名与 slug
- `document_tags`：文档与标签的多对多关系

文档的 `site` 为 `personal` 或 `company`，`(site, slug)` 唯一。公开列表有 `(site, status, type, published_at desc)` 索引。中文搜索使用 `ILIKE`。

## 认证

单管理员，账号来自环境变量，会话使用 JWT。后台和写入 Server Action 都会校验会话。

部署前务必修改 `ADMIN_PASSWORD` 和 `AUTH_SECRET`。

## 部署

目标平台是 Vercel，生产分支为 `master`。

需要配置的环境变量：

- `DATABASE_URL`：运行时的连接池地址
- `DIRECT_URL`：迁移用的直连地址
- `AUTH_SECRET`
- `ADMIN_EMAIL` / `ADMIN_PASSWORD`
- `NEXT_PUBLIC_SITE_URL`：个人站完整地址，例如 `https://lim.example.cn`
- `NEXT_PUBLIC_COMPANY_SITE_URL`：公司站完整地址，例如 `https://gongs.example.cn`

在同一个部署项目绑定两个域名，构建前配置上述地址。在 CI 或发布步骤执行 `pnpm db:migrate`。运行时按请求域名读取内容。域名变更后需要重新构建。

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
