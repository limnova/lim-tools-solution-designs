# 蓝本 · Blueprint

一套使用本地示例数据的 Next.js 阅读页面，保留桌面三栏布局、移动端抽屉、页内目录、表格和代码高亮。无需配置数据库、账号或环境变量。

## 启动

使用 Node.js 22 和项目指定的 pnpm 11.18.0。在当前目录运行以下命令。

```bash
pnpm install --frozen-lockfile
pnpm dev
```

打开终端显示的本地地址。默认端口是 3000，也可用 `pnpm dev --port 3217` 指定端口。首次编译时，Next.js 会下载并打包页面字体。

## 替换示例内容

- `/` 打开首篇技术方案。`/solutions` 和 `/articles` 各展示两篇示例。
- [mocks/documents.ts](mocks/documents.ts) 保存分组、链接、标题、摘要、标签和日期，供导航、列表和本地搜索共用。
- 在 [方案目录](app/%28site%29/solutions) 和 [文章目录](app/%28site%29/articles) 下各详情页的 `page.tsx` 中修改 Markdown 正文。修改路径时同步更新对应的 `href`。
- [app/globals.css](app/globals.css) 定义颜色、字体和正文样式。[components/site](components/site) 包含导航、列表和阅读布局。
- 点击搜索图标或按 `Ctrl K` / `⌘ K`，可在浏览器中筛选标题、摘要和标签。

## 验证

```bash
pnpm lint
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

浏览器测试默认自动启动开发服务器。要验证生产构建，可在构建完成后运行 `PLAYWRIGHT_PRODUCTION=1 pnpm test:e2e`。要测试已启动的实例，可设置 `PLAYWRIGHT_BASE_URL` 指向该实例。
