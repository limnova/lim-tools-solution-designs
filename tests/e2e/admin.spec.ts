import { expect, test, type Page } from "@playwright/test";

const email = process.env.ADMIN_EMAIL ?? "admin@blueprint.local";
const password = process.env.ADMIN_PASSWORD ?? "blueprint-admin";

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
  await page.fill(
    'textarea[spellcheck="false"]',
    "## 测试\n\n如果你看到这段文字，说明发布流程正常。",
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
  await expect(page.getByText("已保存")).toBeVisible();

  const published = await page.goto(`/articles/${slug}`);
  expect(published?.status()).toBe(200);
  await expect(
    page.getByRole("heading", { level: 1, name: title }),
  ).toBeVisible();

  await page.goto(`/admin/documents/${id}`);
  page.once("dialog", (dialog) => dialog.accept());
  await Promise.all([
    page.waitForURL("**/admin"),
    page.getByRole("button", { name: "删除文档" }).click(),
  ]);

  await page.goto(`/articles/${slug}`);
  await expect(page.getByText("这个页面不存在")).toBeVisible();
});

test("admin pages redirect anonymous visitors to login", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/login\?callbackUrl=(%2F|\/)admin/);
});

test("admin console supports dashboard, document filtering, and tag management", async ({
  page,
}) => {
  await login(page);

  await expect(
    page.getByRole("heading", { level: 1, name: "工作台" }),
  ).toBeVisible();

  await page.getByRole("link", { name: /全部文档/ }).first().click();
  await expect(page).toHaveURL(/\/admin\/documents$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "全部文档" }),
  ).toBeVisible();

  await page.getByRole("link", { name: /标签管理/ }).first().click();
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
  page.once("dialog", (dialog) => dialog.accept());
  await tagRow.getByRole("button", { name: "删除" }).click();
  await expect(page.getByText(`已删除标签「${tagName}」。`)).toBeVisible();
});
