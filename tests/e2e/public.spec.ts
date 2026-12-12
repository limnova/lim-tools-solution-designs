import { expect, test } from "@playwright/test";
import { siteOrigins } from "../../lib/sites";

test("each hostname serves its own navigation, search, tags and metadata", async ({
  page,
  request,
}) => {
  const { company, personal } = siteOrigins;
  await page.goto(company);
  await page.waitForURL(company + "/solutions/event-driven-orders");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("订单事件化改造");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", page.url());
  await expect(page).toHaveTitle(/公司站/);
  await expect(page.getByRole("link", { name: "支付平台重构" })).toHaveCount(0);
  await page.goto(company + "/solutions/payment-platform");
  await expect(page.getByText("这个页面不存在")).toBeVisible();
  await page.goto(personal + "/tags/frontend");
  await expect(page.getByText("这个页面不存在")).toBeVisible();
  await page.goto(company + "/tags/frontend");
  await expect(page.locator("main")).toContainText("Next.js 缓存组件实践");
  await page.goto(company + "/search?q=支付平台重构");
  await expect(page.getByText("没有找到匹配的内容。")).toBeVisible();

  for (const [origin, own, other] of [
    [company, "event-driven-orders", "payment-platform"],
    [personal, "payment-platform", "event-driven-orders"],
  ]) {
    const headers = { host: new URL(origin).host };
    const sitemap = await (await request.get("/sitemap.xml", { headers })).text();
    expect(sitemap).toContain(origin + "/solutions/" + own);
    expect(sitemap).not.toContain(other);
    const robots = await (await request.get("/robots.txt", { headers })).text();
    expect(robots).toContain(origin + "/sitemap.xml");
    const search = await request.get("/api/search?q=订单事件化改造", { headers });
    const { hits } = await search.json();
    expect(hits.map((hit: { slug: string }) => hit.slug)).toEqual(
      origin === company ? ["event-driven-orders"] : [],
    );
  }
});

test("root opens the first published solution", async ({ page }) => {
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

test("search API matches Chinese keywords", async ({ request }) => {
  const response = await request.get("/api/search?q=支付");

  expect(response.ok()).toBeTruthy();
  const payload = (await response.json()) as {
    hits: Array<{ title: string; slug: string }>;
  };
  expect(payload.hits[0]?.title).toContain("支付");
  expect(payload.hits[0]?.slug).toBe("payment-platform");
});

test("unknown documents render the not-found page", async ({ page }) => {
  // With Cache Components, a streamed notFound keeps the 200 shell status but
  // renders the not-found UI and adds a noindex tag.
  await page.goto("/solutions/does-not-exist");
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
