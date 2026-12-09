import { expect, test } from "@playwright/test";

test("home lists published documents", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { level: 1, name: "技术方案与文章" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "支付平台重构" }).first(),
  ).toBeVisible();
});

test("solution detail renders the table of contents and code blocks", async ({
  page,
}) => {
  await page.goto("/solutions/payment-platform");

  await expect(
    page.getByRole("heading", { level: 1, name: "支付平台重构" }),
  ).toBeVisible();
  await expect(page.getByRole("navigation", { name: "本页目录" })).toBeVisible();
  await expect(
    page.getByRole("button", { name: "复制代码" }).first(),
  ).toBeVisible();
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
