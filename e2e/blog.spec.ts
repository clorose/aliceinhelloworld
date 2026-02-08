import { expect, test, type Page } from "@playwright/test";

const POST = "/post/ai/llm/agents-tools-post-1";
const PAGES = ["/", "/category", "/category/ai/llm", POST];

const isMobile = (page: Page) => (page.viewportSize()?.width ?? 1280) < 768;

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  return errors;
}

for (const path of PAGES) {
  test(`${path} loads without errors or horizontal overflow`, async ({ page }) => {
    const errors = collectErrors(page);
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await page.waitForLoadState("networkidle");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}

test("post page scrolls", async ({ page }) => {
  await page.goto(POST);
  await page.mouse.wheel(0, 800);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
});

test("unknown post answers 404", async ({ page }) => {
  const res = await page.goto("/post/nope/missing");
  expect(res?.status()).toBe(404);
});

test("body font button shows the current font and switches it", async ({ page }) => {
  await page.goto(POST);
  const btn = page.getByRole("button", { name: "본문 글꼴 바꾸기" });
  const before = (await btn.innerText()).trim(); // only the current font's label is visible
  expect(["고딕", "명조"]).toContain(before);
  await btn.click();
  await expect.poll(async () => (await btn.innerText()).trim()).toBe(before === "고딕" ? "명조" : "고딕");
  await expect(page.locator("html")).toHaveAttribute("data-body", before === "고딕" ? "serif" : "sans");
});

test("theme control marks the current theme", async ({ page }) => {
  await page.goto("/");
  if (isMobile(page)) {
    const btn = page.getByRole("button", { name: "테마 바꾸기" });
    await expect(btn).toHaveText(/라이트|세피아|다크/);
    const before = await btn.textContent();
    await btn.click();
    await expect(btn).not.toHaveText(before ?? "");
  } else {
    const group = page.getByRole("group", { name: "테마" });
    await group.getByRole("button", { name: "다크" }).click();
    await expect(group.getByRole("button", { name: "다크" })).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("html")).toHaveClass(/dark/);
  }
});

test("link previews point to a PNG card", async ({ page, request }) => {
  for (const path of ["/", "/category/ai", POST]) {
    await page.goto(path);
    const src = await page.locator('meta[property="og:image"]').getAttribute("content");
    expect(src, path).toBeTruthy();
    const res = await request.get(new URL(src!).pathname);
    expect(res.status(), src!).toBe(200);
    expect(res.headers()["content-type"]).toBe("image/png");
  }
});
