import { expect, test } from "@playwright/test";
import { sections } from "../../mocks/documents";

test("removed routes return 404 without redirecting", async ({ request }) => {
  for (const path of [
    "/admin",
    "/admin/documents",
    "/login",
    "/api/auth/session",
    "/api/admin/export",
    "/api/admin/search",
    "/api/search?q=test",
    "/api/assets/123",
    "/projects",
    "/tags",
    "/search",
  ]) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status(), path).toBe(404);
  }
  for (const path of ["/login", "/admin", "/api/auth/callback/credentials"]) {
    const response = await request.post(path, { maxRedirects: 0 });
    expect(response.status(), path).toBe(404);
  }
});

test("each list links to its mock details and adjacent pages", async ({ page }) => {
  for (const section of sections) {
    await page.goto(section.href);
    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { level: 1 })).toHaveText(section.title);
    await expect(main.getByRole("link")).toHaveCount(section.docs.length);
    const [first, second] = section.docs;
    await main.getByRole("link").filter({ hasText: first.title }).click();
    await expect(page).toHaveURL(first.href);
    await expect(main.getByRole("heading", { level: 1 })).toHaveText(first.title);
    await main.getByRole("link", { name: /下一篇/ }).click();
    await expect(page).toHaveURL(second.href);
    await expect(main.getByRole("heading", { level: 1 })).toHaveText(second.title);
    await main.getByRole("link", { name: /上一篇/ }).click();
    await expect(page).toHaveURL(first.href);
  }
});

test("mobile navigation and local search work without an API", async ({ page }) => {
  const apiRequests: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith("/api/")) {
      apiRequests.push(request.url());
    }
  });
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/");
  await page.getByRole("button", { name: "打开导航" }).click();
  const drawer = page.getByRole("dialog", { name: "站点导航" });
  await drawer.getByRole("link", { name: "文章", exact: true }).click();
  await expect(page).toHaveURL("/articles");
  await expect(drawer).toBeHidden();
  await page.getByRole("button", { name: "搜索文档" }).click();
  const input = page.getByRole("combobox", { name: "搜索关键词" });
  await input.fill("不会匹配的内容");
  await expect(page.getByText("没有找到匹配的内容")).toBeVisible();
  await input.fill("  POSTGRES ");
  await page.getByRole("option", { name: /执行计划/ }).click();
  await expect(page).toHaveURL("/articles/reading-postgres-explain");
  expect(apiRequests).toEqual([]);
});

test("root opens the first mock solution", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/solutions\/payment-platform$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "支付平台重构" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "首页" })).toHaveCount(0);
});

test("solution detail renders the table of contents and code blocks", async ({
  page,
}) => {
  await page.goto("/solutions/payment-platform");

  await expect(
    page.getByRole("heading", { level: 1, name: "支付平台重构" }),
  ).toBeVisible();
  await expect(
    page.getByRole("navigation", { name: "本页目录" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "复制代码" }).first(),
  ).toBeVisible();
});

test("the reader and syntax highlighting stay light with a dark system preference", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/solutions/payment-platform");
  await expect(page.locator("body")).toHaveCSS(
    "background-color",
    "rgb(255, 255, 255)",
  );
  const code = page.locator("pre code").first();
  await expect(code).toHaveAttribute("data-theme", "github-light-default");
  await expect(code.locator("span[style*='color:']").first()).toBeVisible();
});

test("unknown documents render the not-found page", async ({ page }) => {
  const response = await page.goto("/solutions/does-not-exist");
  expect(response?.status()).toBe(404);
  await expect(page.getByText("这个页面不存在")).toBeVisible();
});

test("site navigation shows both collections without a toggle", async ({
  page,
}) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "站点导航" });
  await expect(nav.getByRole("link", { name: "支付平台重构" })).toBeVisible();
  await expect(
    nav.getByRole("link", { name: "读懂 Postgres 执行计划" }),
  ).toBeVisible();
  await expect(nav.getByRole("button")).toHaveCount(0);
  await nav.getByRole("link", { name: "技术方案", exact: true }).click();
  await expect(page).toHaveURL(/\/solutions$/);
});

test("table of contents follows anchor jumps including the last section", async ({
  page,
}) => {
  await page.goto("/solutions/payment-platform");
  const toc = page.getByRole("navigation", { name: "本页目录" });
  for (const name of ["方案设计", "上线计划", "取舍"]) {
    const link = toc.getByRole("link", { name });
    await link.click();
    await expect(link).toHaveAttribute("aria-current", "location");
  }
  await toc.getByRole("link", { name: "回到顶部" }).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test("mobile readers jump to headings without opening a menu", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/solutions/payment-platform");
  const toc = page.getByRole("navigation", { name: "本页目录" });
  await toc.getByRole("link", { name: "方案设计" }).click();
  const heading = page.getByRole("heading", { name: "方案设计" });
  await expect
    .poll(() =>
      heading.evaluate((node) =>
        Math.abs(node.getBoundingClientRect().top - 64),
      ),
    )
    .toBeLessThan(2);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(375);
});

test("search respects IME confirmation and resets on shortcut close", async ({
  page,
}) => {
  await page.goto("/articles");
  await page.getByRole("button", { name: "搜索文档" }).click();
  const input = page.getByRole("combobox", { name: "搜索关键词" });
  await expect(input).toBeFocused();
  await input.fill("支付");
  await expect(
    page.getByRole("option", { name: /支付平台重构/ }),
  ).toBeVisible();
  await input.dispatchEvent("keydown", { key: "Enter", isComposing: true });
  await expect(input).toBeVisible();
  await page.keyboard.press("Control+k");
  await expect(input).toBeHidden();
  await page.keyboard.press("Control+k");
  await expect(input).toHaveValue("");
  await input.fill("支付");
  await expect(
    page.getByRole("option", { name: /支付平台重构/ }),
  ).toBeVisible();
  await input.press("Enter");
  await expect(page).toHaveURL(/\/solutions\/payment-platform$/);
});

test("wrapping and line numbers preserve the copied source on narrow screens", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/solutions/payment-platform");
  const block = page.locator("[data-rehype-pretty-code-figure]").first();
  await expect(block.getByText("TypeScript")).toBeVisible();
  const pre = block.locator("pre");
  const source = await pre.textContent();
  expect(source).toContain("};\n\ntype PaymentResult");
  await block.getByRole("button", { name: "显示行号" }).click();
  await block.getByRole("button", { name: "自动换行" }).click();
  expect(
    await pre.evaluate((node) => node.scrollWidth <= node.clientWidth),
  ).toBe(true);
  await block.getByRole("button", { name: "复制代码" }).click();
  await expect(block.getByRole("status")).toHaveText("已复制");
  const clipboard = await page.evaluate(() => navigator.clipboard.readText());
  expect(clipboard.replaceAll("\r\n", "\n")).toBe(source);
});
