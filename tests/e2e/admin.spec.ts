import { expect, test, type Page } from "@playwright/test";
import { siteOrigins } from "../../lib/sites";
import { strFromU8, unzipSync } from "fflate";

const email = process.env.ADMIN_EMAIL ?? "admin@blueprint.local";
const password = process.env.ADMIN_PASSWORD ?? "blueprint-admin";

async function confirmPublication(page: Page) {
  const dialog = page.getByRole("dialog", { name: "发布前复核" });
  const confirm = dialog.getByRole("button", { name: "确认发布" });
  await expect(confirm).toBeDisabled();
  await dialog.getByRole("checkbox").check();
  await confirm.click();
}

async function confirmDelete(page: Page) {
  const dialog = page.getByRole("alertdialog");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "确认删除" }).click();
}
async function login(page: Page) {
  await page.goto("/login");
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', password);
  await Promise.all([
    page.waitForURL("**/admin"),
    page.getByRole("button", { name: "登录", exact: true }).click(),
  ]);
}

test("admin can create, publish and delete a document", async ({ page }) => {
  await login(page);

  const stamp = Date.now();
  const slug = `e2e-temp-${stamp}`;
  const title = `E2E 临时文档 ${stamp}`;

  await page.goto("/admin/documents/new");
  await page.fill('input[name="title"]', title);
  await page.fill('input[name="slug"]', slug);
  await page.selectOption('select[name="type"]', "article");
  await page.selectOption('select[name="status"]', "draft");
  await page.fill('textarea[name="summary"]', "用于验证发布流程的临时文档。");
  await page.fill('input[name="tags"]', "测试");
  const body = page.getByRole("textbox", { name: "正文（Markdown）" });
  await body.fill("print(42)");
  await body.selectText();
  await page
    .getByRole("combobox", { name: "插入代码块" })
    .selectOption("python");
  await expect(body).toHaveValue("```python\nprint(42)\n```");
  await body.fill(
    [
      "## 测试",
      "",
      await body.inputValue(),
      "",
      '```postgresql title="query.sql" showLineNumbers {1} caption="查询示例"',
      "SELECT 1;",
      "```",
      "",
      "```",
      "plain text",
      "```",
      "",
      "```custom-format",
      "hello",
      "```",
    ].join("\n"),
  );

  await Promise.all([
    page.waitForURL(/\/admin\/documents\/\d+$/),
    page.getByRole("button", { name: "保存" }).click(),
  ]);
  const id = page.url().split("/").pop();
  expect(id).toBeTruthy();

  await page.goto(`/articles/${slug}`);
  await expect(page.getByText("这个页面不存在")).toBeVisible();

  await page.goto(`/admin/documents/${id}`);
  await page.selectOption('select[name="status"]', "published");
  await page.getByRole("button", { name: "保存" }).click();
  await confirmPublication(page);
  await expect(page.getByText("已保存")).toBeVisible();

  const published = await page.goto(`/articles/${slug}`);
  expect(published?.status()).toBe(200);
  await expect(
    page.getByRole("heading", { level: 1, name: title }),
  ).toBeVisible();

  const blocks = page.locator("[data-rehype-pretty-code-figure]");
  await expect(blocks).toHaveCount(4);
  await expect(blocks.nth(0).locator("pre")).toHaveAttribute(
    "data-language",
    "python",
  );
  const sql = blocks.nth(1);
  await expect(sql.getByText("query.sql")).toBeVisible();
  await expect(sql.getByText("查询示例")).toBeVisible();
  await expect(sql.locator("[data-highlighted-line]")).toHaveText("SELECT 1;");
  await expect(sql.getByRole("button", { name: "显示行号" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(blocks.nth(2).getByText("纯文本")).toBeVisible();
  await expect(blocks.nth(3).locator("pre")).toHaveText("hello");
  await page.goto(`/admin/documents/${id}`);
  await page.getByRole("button", { name: "删除文档" }).click();
  await confirmDelete(page);
  await page.waitForURL("**/admin");

  await page.goto(`/articles/${slug}`);
  await expect(page.getByText("这个页面不存在")).toBeVisible();
});

test("an editor can reuse a slug across sites and move a publication safely", async ({
  page,
}) => {
  await login(page);
  await page.goto("/admin/documents");
  await page.getByLabel("按站点筛选").selectOption("company");
  await expect(page).toHaveURL(/site=company/);
  await expect(page.locator("tbody")).not.toContainText("支付平台重构");
  await page.getByRole("main").getByRole("link", { name: "新建文档" }).click();
  const siteSelect = page.getByRole("combobox", { name: "发布站点" });
  await expect(siteSelect).toHaveValue("company");

  const slug = "reading-postgres-explain";
  const title = "跨站验证 " + Date.now();
  await page.fill('input[name="title"]', title);
  await page.fill('input[name="slug"]', slug);
  await page.selectOption('select[name="type"]', "article");
  await page.selectOption('select[name="status"]', "published");
  await page.getByLabel("正文（Markdown）").fill("## 站点测试");
  const save = page.getByRole("button", { name: "保存", exact: true });
  await save.click();
  await confirmPublication(page);
  await page.waitForURL(/\/admin\/documents\/\d+$/);
  const link = page.getByRole("link", { name: /查看前台/ });
  const companyUrl = siteOrigins.company + "/articles/" + slug;
  await expect(link).toHaveAttribute("href", companyUrl);

  const reader = await page.context().newPage();
  await reader.goto(companyUrl);
  await expect(reader.locator("h1")).toHaveText(title);
  await reader.goto("/articles/" + slug);
  await expect(reader.locator("h1")).toHaveText("读懂 Postgres 执行计划");
  await siteSelect.selectOption("personal");
  await expect(page.getByText(/原链接将失效/)).toBeVisible();
  await save.click();
  await confirmPublication(page);
  await expect(page.getByText(/目标站点已使用路径/)).toBeVisible();
  const newSlug = "moved-" + Date.now();
  await page.locator('input[name="slug"]:visible').fill(newSlug);
  await save.click();
  await confirmPublication(page);
  await expect(link).toHaveAttribute("href", siteOrigins.personal + "/articles/" + newSlug);
  await reader.goto(companyUrl);
  await expect(reader.getByText("这个页面不存在")).toBeVisible();
  await reader.goto("/articles/" + newSlug);
  await expect(reader.locator("h1")).toHaveText(title);
  await reader.goto("/admin/activity");
  const moved = reader.locator("article").filter({hasText: title}).filter({hasText: "地址变更"});
  await expect(moved).toContainText(companyUrl);
  await expect(moved).toContainText(newSlug);
  await page.getByRole("button", { name: "删除文档" }).click();
  await confirmDelete(page);
  await page.waitForURL("**/admin");
});

test("working copies, revisions and trash preserve content without publishing it", async ({ page }) => {
  await login(page);
  const title = "恢复验证" + Date.now();
  const slug = "recovery-" + Date.now();
  const body = page.getByRole("textbox", { name: "正文（Markdown）" });
  const save = page.getByRole("button", { name: "保存", exact: true });
  await page.goto("/admin/documents/new");
  await page.fill('input[name="title"]', title);
  await page.fill('input[name="slug"]', slug);
  await page.fill('input[name="tags"]', "数据库");
  await body.fill("第一版内容");
  await expect(page.getByText("已自动保存", { exact: true })).toBeVisible();
  await page.goto("/admin/recovery");
  await page.getByRole("link", { name: "继续编辑" }).first().click();
  await expect(body).toHaveValue("第一版内容");
  await page.selectOption('select[name="status"]', "published");
  await save.click();
  await confirmPublication(page);
  await page.waitForURL(/\/admin\/documents\/\d+$/);
  const edit = page.url();
  await body.fill("第二版内容");
  await expect(page.getByText("已自动保存", { exact: true })).toBeVisible();
  const reader = await page.context().newPage();
  await reader.goto("/solutions/" + slug);
  await expect(reader.locator("main")).toContainText("第一版内容");
  await save.click();
  await confirmPublication(page);
  await expect(page.getByText("已保存", { exact: true })).toBeVisible();
  await page.goto(edit);
  await page.getByText(/历史版本/).click();
  await page.getByRole("link", { name: new RegExp(title) }).first().click();
  await expect(body).toHaveValue("第一版内容");
  await reader.reload();
  await expect(reader.locator("main")).toContainText("第二版内容");
  await save.click();
  await confirmPublication(page);
  await expect(page.getByText("已保存", { exact: true })).toBeVisible();
  await reader.reload();
  await expect(reader.locator("main")).toContainText("第一版内容");
  await page.getByRole("button", { name: "删除文档" }).click();
  await confirmDelete(page);
  await page.waitForURL("**/admin");
  await reader.reload();
  await expect(reader.getByText("这个页面不存在")).toBeVisible();
  expect(await (await page.request.get("/api/admin/search?q=" + slug)).json()).toEqual([]);
  await page.goto("/admin/recovery");
  const item = page.getByText(title, { exact: true }).locator("../..");
  await item.getByRole("button", { name: "恢复为草稿" }).click();
  await expect(item).toHaveCount(0);
  await page.goto(edit);
  await expect(page.locator('[name="status"]')).toHaveValue("draft");
  await expect(page.locator('[name="tags"]')).toHaveValue("数据库");
  await expect(body).toHaveValue("第一版内容");
  await page.getByRole("button", { name: "删除文档" }).click();
  await confirmDelete(page);
  await page.waitForURL("**/admin");
  await page.goto("/admin/recovery");
  await item.getByRole("button", { name: "永久删除" }).click();
  await confirmDelete(page);
  await expect(item).toHaveCount(0);
});

test("requirements preserve existing text and only link to the selected site's solutions", async ({ page }) => {
  await login(page);
  await page.goto("/admin/documents/new?site=personal&type=article");
  const body = page.getByRole("textbox", { name: "正文（Markdown）" });
  const slug = "req-" + Date.now();
  await page.fill('input[name="title"]', slug);
  await page.fill('input[name="slug"]', slug);
  await body.fill("已有分析");
  await page.getByRole("button", { name: "在文末追加需求模板" }).click();
  await expect(body).toHaveValue(/^已有分析[\s\S]+## 验收条件/);
  const target = page.getByRole("combobox", { name: "关联技术方案" });
  await target.selectOption({ label: "支付平台重构" });
  await page.getByRole("combobox", { name: "发布站点" }).selectOption("company");
  await expect(target).toHaveValue("");
  await expect(target).not.toContainText("支付平台重构");
  await target.selectOption({ label: "订单事件化改造" });
  await page.selectOption('select[name="status"]', "published");
  await page.getByRole("button", { name: "保存", exact: true }).click();
  await confirmPublication(page);
  await page.waitForURL(/\/admin\/documents\/\d+$/);
  const reader = await page.context().newPage();
  await reader.goto(siteOrigins.company + "/articles/" + slug);
  await expect(reader.locator("main header").getByRole("link", { name: "订单事件化改造" }))
    .toHaveAttribute("href", "/solutions/event-driven-orders");
  await page.getByRole("button", { name: "删除文档" }).click();
  await confirmDelete(page);
  await page.waitForURL("**/admin");
});

test("Markdown import and export preserve assets and public access follows publication", async ({ page, request }) => {
  expect((await request.get("/api/admin/export?site=personal")).status()).toBe(401);
  await login(page);
  await page.goto("/admin/library");
  const title = "import-" + Date.now();
  await page.getByLabel("选择 Markdown 文件").setInputFiles({
    name: "demo.md", mimeType: "text/markdown",
    buffer: Buffer.from("# " + title + "\n\n![样图](picture.png)"),
  });
  await expect(page.getByLabel("标题", { exact: true })).toHaveValue(title);
  const slug = page.getByLabel("访问路径", { exact: true });
  await slug.fill("payment-platform");
  await expect(page.getByRole("button", { name: "导入为草稿" })).toBeDisabled();
  await slug.fill(title);
  await page.getByLabel("替换图片").setInputFiles({
    name: "picture.png", mimeType: "image/png",
    buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aL9sAAAAASUVORK5CYII=", "base64"),
  });
  await page.getByRole("button", { name: "预览图片" }).click();
  const path = (await page.getByAltText("导入图片预览").getAttribute("src"))!;
  expect(path.startsWith("/api/assets/")).toBe(true);
  await page.getByRole("button", { name: "导入为草稿" }).click();
  await page.waitForURL(/\/admin\/documents\/\d+$/);
  await expect(page.locator('select[name="status"]')).toHaveValue("draft");
  expect((await request.get(path)).status()).toBe(404);
  const archive = await page.request.get("/api/admin/export?site=personal");
  const files = unzipSync(await archive.body());
  const markdown = strFromU8(files["article/" + title + ".md"]);
  expect(markdown).toContain("../assets/");
  expect(Object.keys(files).some((name) => name.startsWith("assets/") && markdown.includes(name))).toBeTruthy();
  expect(strFromU8(files["manifest.json"])).not.toContain("event-driven-orders");
  await page.selectOption('select[name="status"]', "published");
  await page.getByRole("button", { name: "保存", exact: true }).click();
  await confirmPublication(page);
  await expect(page.getByText("已保存", { exact: true })).toBeVisible();
  expect((await request.get(path)).status()).toBe(200);
  expect((await request.get(path, { headers: { host: new URL(siteOrigins.company).host } })).status()).toBe(404);
  await page.getByRole("button", { name: "删除文档" }).click();
  await confirmDelete(page);
  await page.waitForURL("**/admin");
  expect((await request.get(path)).status()).toBe(404);
});

test("project order is site scoped and the link checker follows address changes", async ({ page }) => {
  await login(page);
  const stamp = Date.now();
  const project = "专题" + stamp;
  const slug = "catalog-" + stamp;
  const editor = page.getByRole("textbox", { name: "正文（Markdown）" });
  const save = page.getByRole("button", { name: "保存", exact: true });
  await page.goto("/admin/documents/new?type=article");
  await page.fill('input[name="title"]', project);
  await page.fill('input[name="slug"]', slug);
  await page.fill('input[name="project"]', project);
  await page.fill('input[name="sortOrder"]', "1");
  await editor.fill("[自引用](/articles/" + slug + ")");
  await page.selectOption('select[name="status"]', "published");
  await save.click();
  await confirmPublication(page);
  await page.waitForURL(/\/admin\/documents\/\d+$/);
  const edit = page.url();
  const reader = await page.context().newPage();
  await reader.goto("/articles");
  await expect(reader.locator("main li").first()).toContainText(project);
  await reader.goto("/projects?name=" + encodeURIComponent(project));
  await expect(reader.locator("main li")).toContainText(project);
  await reader.goto(siteOrigins.company + "/projects");
  await expect(reader.locator("main")).not.toContainText(project);
  await page.locator('input[name="slug"]:visible').fill(slug + "-new");
  await save.click();
  await confirmPublication(page);
  await expect(page.getByText("已保存", { exact: true })).toBeVisible();
  await page.goto("/admin/catalog");
  await expect(page.getByText("建议改为 " + siteOrigins.personal + "/articles/" + slug + "-new")).toBeVisible();
  await page.goto(edit);
  await page.getByRole("button", { name: "删除文档" }).click();
  await confirmDelete(page);
  await page.waitForURL("**/admin");
});

test("admin pages redirect anonymous visitors to login", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/login\?callbackUrl=(%2F|\/)admin/);
});

test("admin console supports dashboard, document filtering, and tag management", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await login(page);
  await expect(page.locator(".bp-admin")).toHaveCSS(
    "background-color",
    "rgb(245, 247, 250)",
  );

  await expect(
    page.getByRole("heading", { level: 1, name: "工作台" }),
  ).toBeVisible();

  await page
    .getByRole("link", { name: /全部文档/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/admin\/documents$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "全部文档" }),
  ).toBeVisible();

  await page
    .getByRole("link", { name: /标签管理/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/admin\/tags$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "标签管理" }),
  ).toBeVisible();

  const tagName = `临时标签${Date.now()}`;
  await page.getByLabel("新标签名称").fill(tagName);
  await page.getByRole("button", { name: "新建标签" }).click();
  await expect(page.getByText("标签已创建。")).toBeVisible();
  await expect(page.getByText(tagName)).toBeVisible();

  const tagRow = page.locator("tr", { hasText: tagName });
  await tagRow.getByRole("button", { name: "删除" }).click();
  await confirmDelete(page);
  await expect(page.getByText(`已删除标签「${tagName}」。`)).toBeVisible();
});

test("private search requires authentication and filters survive a reload", async ({
  page,
  request,
}) => {
  expect((await request.get("/api/admin/search?q=payment")).status()).toBe(401);
  await login(page);
  await page.getByRole("button", { name: "快速跳转" }).click();
  await page.getByLabel("搜索后台内容").fill("payment-platform");
  await expect(
    page.getByRole("dialog").getByText("支付平台重构", { exact: true }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await page.goto("/admin/documents");
  await page.getByLabel("关键词搜索").fill("支付");
  await page.getByRole("button", { name: "搜索文档" }).click();
  await expect(page).toHaveURL(/q=/);
  await page.getByLabel("按方案阶段筛选").selectOption({ label: "已落地" });
  await expect(page).toHaveURL(/phase=/);
  await page.reload();
  await expect(page.getByLabel("关键词搜索")).toHaveValue("支付");
  await expect(page.locator("tbody tr")).toHaveCount(1);
  await expect(page.locator("tbody")).toContainText("支付平台重构");
  await page.getByRole("button", { name: "移除阶段筛选" }).click();
  await expect(page).not.toHaveURL(/phase=/);
  await expect(page.getByLabel("关键词搜索")).toHaveValue("支付");
  await expect(page.getByLabel("按类型筛选")).toHaveValue("solution");
  await page.getByLabel("全选当前页文档").check();
  await expect(page.getByText("批量删除")).toBeVisible();
  await page.getByLabel("按类型筛选").selectOption("article");
  await expect(page.getByText("批量删除")).toHaveCount(0);
  await expect(page.getByLabel("按方案阶段筛选")).toHaveValue("");
});

test("mobile console keeps document actions and navigation accessible", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await login(page);
  await page.getByLabel("打开后台菜单").click();
  await page
    .getByRole("dialog")
    .getByRole("link", { name: "全部文档" })
    .click();
  await expect(page.locator("tbody").getByText("编辑").first()).toBeVisible();
  const action = await page
    .locator("tbody")
    .getByText("删除")
    .first()
    .boundingBox();
  expect(action && action.x + action.width).toBeLessThanOrEqual(390);
});

test("tag collisions roll back saves, and bulk changes affect selected documents", async ({
  page,
}) => {
  await login(page);
  const slug = "tx-check-" + Date.now();
  const name = "自定义标签" + Date.now();
  await page.goto("/admin/tags");
  await page.getByLabel("新标签名称").fill(name);
  await page.getByLabel("新标签 Slug").fill(slug);
  await page.getByRole("button", { name: "新建标签" }).click();
  await expect(page.getByText("标签已创建。")).toBeVisible();
  await page.goto("/admin/documents/new");
  await page.fill('input[name="title"]', slug);
  await page.fill('input[name="slug"]', slug);
  await page.getByLabel("正文（Markdown）").fill("## 事务回滚");
  await page.fill('input[name="tags"]', slug);
  const save = page.getByRole("button", { name: "保存", exact: true });
  await save.click();
  await expect(page.locator("main").getByRole("alert")).toContainText(
    "标签路径已被其他标签占用",
  );
  await page.fill('input[name="tags"]', name);
  await save.click();
  await page.waitForURL(/\/admin\/documents\/\d+$/);
  await page.goto("/admin/documents?tag=" + encodeURIComponent(name));
  const row = page.locator("tbody tr", { hasText: slug });
  await expect(row).toHaveCount(1);
  await row.getByRole("checkbox").check();
  await page.getByRole("button", { name: "批量发布" }).click();
  await expect(page.getByRole("dialog")).toContainText("个人站 · 1 篇");
  await page.getByRole("button", { name: "取消", exact: true }).click();
  await expect(row.getByText("草稿", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "批量发布" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  const other = await page.context().newPage();
  await other.goto((await row.getByText("编辑").getAttribute("href"))!);
  await other.getByLabel("正文（Markdown）").fill("## 修改后的文档");
  await other.getByRole("button", { name: "保存", exact: true }).click();
  await expect(other.getByText("已保存", { exact: true })).toBeVisible();
  await other.close();
  await confirmPublication(page);
  await expect(page.getByText(/待发布内容已变化/)).toBeVisible();
  await page.getByRole("button", { name: "批量发布" }).click();
  await confirmPublication(page);
  await expect(row.getByText("已发布")).toBeVisible();
  await row.getByRole("checkbox").check();
  await page.getByRole("button", { name: "批量删除" }).click();
  await expect(page.getByRole("alertdialog")).toContainText(
    "删除选中的 1 篇文档",
  );
  await page.getByRole("button", { name: "取消", exact: true }).click();
  await expect(row.getByRole("checkbox")).toBeChecked();
  await page.getByRole("button", { name: "批量删除" }).click();
  await confirmDelete(page);
  await expect(row).toHaveCount(0);
  await page.goto("/admin/tags");
  const tagRow = page.locator("tbody tr", { hasText: name });
  await expect(tagRow).toHaveCount(1);
  await expect(tagRow).toContainText(slug);
  await tagRow.getByRole("button", { name: "删除" }).click();
  await confirmDelete(page);
  await expect(tagRow).toHaveCount(0);
});

test("editor formatting, preview and unsaved state", async ({ page }) => {
  await login(page);
  await page.goto("/admin/documents/new");
  await expect(page.getByText("未保存", { exact: true })).toHaveCount(0);
  const body = page.getByLabel("正文（Markdown）");
  await body.fill("选中的文字");
  await body.selectText();
  await body.press("Control+b");
  await expect(body).toHaveValue("**选中的文字**");
  await expect(page.getByText("未保存", { exact: true })).toBeVisible();
  await page.getByRole("tab", { name: "预览" }).click();
  await expect(
    page.locator("main strong").filter({ hasText: "选中的文字" }),
  ).toBeVisible();
  await page.getByRole("tab", { name: "编辑" }).click();
  await body.fill("");
  await expect(page.getByText("未保存", { exact: true })).toHaveCount(0);
});
