import { expect, test, type Locator, type Page } from "@playwright/test";

const POST = "/post/ai/llm/agents-tools-post-1";
// Draft that uses every MDX feature (content/blog/dev/blog/mdx-features.mdx); visible in dev only
const FEATURES = "/post/dev/blog/mdx-features";
const PAGES = ["/", "/category", "/category/ai/llm", "/tag/Function%20Calling", POST, FEATURES];


function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  // Not our page's errors: giscus logs a 404 inside its iframe until a post has its first comment, and on
  // localhost the browser blocks giscus.app from reading our theme file (/giscus/*.css), which works once deployed
  page.on("console", (m) => {
    const url = m.location().url;
    if (m.type() === "error" && !url.startsWith("https://giscus.app") && !url.includes("/giscus/")) errors.push(m.text());
  });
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
    // Reading-time estimates were removed: Korean blogs do not show them
    await expect(page.locator("body")).not.toContainText(/분 읽기|MIN READ|분 분량/);
  });
}

test("post page scrolls", async ({ page, browserName, isMobile }) => {
  await page.goto(POST);
  // Mobile WebKit has no mouse wheel in Playwright; scroll the window instead
  if (browserName === "webkit" && isMobile) await page.evaluate(() => scrollBy(0, 800));
  else await page.mouse.wheel(0, 800);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
});

test("unknown post answers 404", async ({ page }) => {
  const res = await page.goto("/post/nope/missing");
  expect(res?.status()).toBe(404);
});

test("footer links to the RSS feed", async ({ page, request }) => {
  await page.goto("/");
  const rss = page.locator("footer").getByRole("link", { name: "RSS 구독" });
  await expect(rss).toHaveAttribute("href", "/rss.xml");
  const res = await request.get("/rss.xml");
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("xml");
});

test("pages send the security headers", async ({ request }) => {
  const res = await request.get("/");
  const h = res.headers();
  expect(h["content-security-policy"]).toContain("frame-src https://giscus.app");
  expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["x-frame-options"]).toBe("DENY");
});

test("theme button cycles light → sepia → dark", async ({ page }) => {
  await page.goto("/");
  const btn = page.getByRole("button", { name: "테마 바꾸기" });
  // Wait for hydration: the icon shows the theme only after mount, and an earlier click is lost
  await expect(btn).toHaveAttribute("data-theme", /light|sepia|dark/);
  const order = ["light", "sepia", "dark"];
  const before = (await btn.getAttribute("data-theme"))!;
  await btn.click();
  await expect(btn).toHaveAttribute("data-theme", order[(order.indexOf(before) + 1) % 3]);
  await expect(page.locator("html")).toHaveClass(before === "light" ? /theme-sepia/ : before === "sepia" ? /dark/ : /light/);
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

test("Term shows its explanation on focus", async ({ page }) => {
  await page.goto(FEATURES);
  const tip = page.locator(".term-tip").first();
  const popover = tip.locator(".term-popover");
  await expect(popover).toBeHidden();
  await tip.focus();
  await expect(popover).toBeVisible();
  await expect(popover).toContainText("키와 값으로");
  const box = (await popover.boundingBox())!;
  const width = page.viewportSize()!.width;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(width);
});

test("code blocks: title or language in the header bar, highlighted line, copy button", async ({ page }) => {
  await page.goto(FEATURES);
  const titled = page.locator("figure[data-rehype-pretty-code-figure]", { has: page.locator("figcaption") });
  await expect(titled.locator("[data-rehype-pretty-code-title]")).toHaveText("agent.py");
  const bar = await titled.locator("figcaption").boundingBox();
  const code = await titled.locator("pre").boundingBox();
  expect(bar!.y + bar!.height).toBeLessThanOrEqual(code!.y + 1);
  await expect(titled.locator("[data-highlighted-line]")).toHaveCount(1);
  await expect(titled.getByRole("button", { name: "코드 복사" })).toBeVisible();
  await expect(page.locator('pre[data-language="tsx"]')).toBeVisible();
});

test("Fold opens and closes", async ({ page }) => {
  await page.goto(FEATURES);
  const fold = page.locator("details.fold-box");
  await expect(fold.locator(".fold-content")).toBeHidden();
  await fold.locator("summary").click();
  await expect(fold.locator(".fold-content")).toBeVisible();
});

test("post image is sized, lazy, captioned and opens full size", async ({ page }) => {
  await page.goto(FEATURES);
  const fig = page.locator("figure.post-figure");
  const img = fig.locator("button img");
  await expect(img).toHaveAttribute("src", "/posts/dev/blog/mdx-features/sample.png");
  await expect(img).toHaveAttribute("width", "1600");
  await expect(img).toHaveAttribute("height", "900");
  await expect(img).toHaveAttribute("loading", "lazy");
  await expect(fig.locator("figcaption")).toHaveText("샘플 이미지 (누르면 크게)");
  // Not inside a <p> (a figure there is invalid HTML)
  await expect(page.locator("p figure")).toHaveCount(0);
  await fig.getByRole("button", { name: /크게 보기/ }).click();
  const zoom = fig.locator("dialog.post-figure-zoom");
  await expect(zoom).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(zoom).toBeHidden();
  await fig.getByRole("button", { name: /크게 보기/ }).click();
  await zoom.getByRole("button", { name: "닫기" }).click();
  await expect(zoom).toBeHidden();
});

test("table of contents marks the last heading at the end of the post", async ({ page }) => {
  await page.goto(FEATURES);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(page.locator(".blog-toc a[aria-current]")).toContainText("마지막 소제목");
});

test("series: collapsed episode list above the body, prev/next episode below", async ({ page }) => {
  await page.goto(FEATURES);
  const box = page.locator("details.blog-series");
  await expect(box.locator("summary")).toContainText("MDX 점검");
  await expect(box.locator("summary")).toContainText("1 / 2");
  await expect(box.locator(".blog-series-list")).toBeHidden();
  await box.locator("summary").click();
  await expect(box.locator('a[aria-current="page"]')).toContainText("1화");

  const foot = page.getByRole("navigation", { name: "시리즈 이전 화와 다음 화" });
  await foot.getByRole("link", { name: "다음 화 →" }).click();
  await expect(page).toHaveURL(/mdx-features-2$/);
  await expect(page.locator("details.blog-series summary")).toContainText("2 / 2");
  await expect(page.getByRole("navigation", { name: "시리즈 이전 화와 다음 화" }).getByRole("link", { name: "다음 화 →" })).toHaveCount(0);
});

test("category list shows the series episode", async ({ page }) => {
  await page.goto("/category/dev/blog");
  await expect(page.locator(".blog-row", { hasText: "MDX 기능 모음 2" })).toContainText("📚 MDX 점검 · 2화");
});

test("code block inside Fold keeps its header bar and copy button", async ({ page }) => {
  await page.goto(FEATURES);
  const fold = page.locator("details.fold-box");
  await fold.locator("summary").click();
  const figure = fold.locator("figure[data-rehype-pretty-code-figure]");
  const fig = (await figure.boundingBox())!;
  const btn = (await figure.getByRole("button", { name: "코드 복사" }).boundingBox())!;
  expect(btn.y).toBeGreaterThanOrEqual(fig.y);
  expect(btn.y + btn.height).toBeLessThanOrEqual(fig.y + fig.height);
  expect(await figure.evaluate((el) => getComputedStyle(el).position)).toBe("relative");
});

test("code block without a language gets the same figure and header bar", async ({ page }) => {
  await page.goto(FEATURES);
  const pre = page.locator("pre", { hasText: "pnpm dev" });
  await expect(pre).toHaveAttribute("data-language", "text");
  await expect(pre.locator("xpath=ancestor::figure[@data-rehype-pretty-code-figure]")).toHaveCount(1);
});

test("task list shows checkboxes without bullets", async ({ page }) => {
  await page.goto(FEATURES);
  const item = page.locator("ul.contains-task-list > li").first();
  expect(await item.evaluate((el) => getComputedStyle(el).listStyleType)).toBe("none");
  await expect(item.locator('input[type="checkbox"]')).toBeChecked();
});

test("Alert title takes its type's colour, Stat sits between rules", async ({ page }) => {
  await page.goto(FEATURES);
  const colors = await page.locator('[role="note"] > p').evaluateAll((ps) => ps.map((p) => getComputedStyle(p).color));
  expect(new Set(colors).size).toBe(3);
  const stat = page.locator(".prose-alice .stat-row").first();
  await expect(stat.locator(".stat")).toHaveCount(2);
  expect(await stat.evaluate((el) => getComputedStyle(el).borderTopStyle)).toBe("solid");
});

test("search page lists matching posts and keeps the query in the URL", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "글 검색" }).click();
  await expect(page).toHaveURL(/\/search$/);
  const box = page.getByRole("searchbox");
  await box.fill("MDX 기능");
  await box.press("Enter");
  await expect(page).toHaveURL(/\/search\?q=MDX/);
  await expect(page.locator(".blog-row").first()).toContainText("MDX 기능 모음");
  await box.fill("#Agent");
  await box.press("Enter");
  await expect(page.locator(".blog-row")).toHaveCount(1);
});

test("search finds words that are only in the body, after posts matching by title or tag", async ({ page }) => {
  await page.goto("/search?q=KSampler");
  await expect(page.locator(".blog-row").first()).toBeVisible();
  // "react" is a category and tag of many posts; the first result has to match outside its body
  await page.goto("/search?q=react");
  await expect(page.locator(".blog-row").first()).toContainText(/react/i);
  // a #tag is never looked up in the body
  await page.goto("/search?q=%23KSampler");
  await expect(page.locator(".blog-search-empty")).toBeVisible();
});

test("section number before a long heading stays on one line", async ({ page }) => {
  // On a phone a two-line heading used to squeeze "03" into a column, one digit per line
  await page.goto("/post/dev/react/use-client");
  const h2 = page.locator(".blog-dossier .prose-alice h2").filter({ hasText: "Server Components vs Client Components" });
  const style = await h2.evaluate((el) => {
    const s = getComputedStyle(el, "::before");
    return { shrink: s.flexShrink, wrap: s.whiteSpace };
  });
  expect(style).toEqual({ shrink: "0", wrap: "nowrap" });
});

test("tag under a post opens its tag page with only that tag's posts", async ({ page }) => {
  await page.goto(POST);
  await page.getByRole("link", { name: "#Agent", exact: true }).click();
  await expect(page).toHaveURL(/\/tag\/Agent$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("#Agent (1)");
  // whole-tag match: tags that merely contain "agent" stay out
  await expect(page.locator(".blog-row")).toHaveCount(1);
  await expect(page.locator(".blog-row")).toContainText("LLM 에이전트에 도구 연결하기");
});

test("tag page is paged, 10 posts per page", async ({ page }) => {
  // "stub" is on 39 draft posts (listed in dev)
  await page.goto("/tag/stub");
  await expect(page.locator(".blog-row")).toHaveCount(10);
  await page.getByRole("navigation", { name: "페이지" }).getByRole("link", { name: "2", exact: true }).click();
  await expect(page).toHaveURL(/\/tag\/stub\/page\/2$/);
  await expect(page.locator(".blog-row")).toHaveCount(10);
});

test("category pages have their own address and pages past the end are 404", async ({ page, request }) => {
  await page.goto("/category/page/2");
  await expect(page.locator(".blog-pager .is-current")).toHaveText("2");
  await expect(page.locator(".blog-row").first()).toBeVisible();
  for (const path of ["/category/page/999", "/category/page/1", "/category/ai/nope", "/tag/stub/page/999"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});

test("category strip above a post turns pages in place", async ({ page }) => {
  await page.goto("/post/ai/img/comfyui-nodes-post-1");
  const strip = page.locator(".blog-strip");
  await expect(strip.locator('.blog-srow[aria-current="page"]')).toHaveCount(1);
  const other = strip.locator(".blog-pager button").filter({ hasText: /^\d+$/ }).first();
  const n = await other.innerText();
  await clickUntil(other, strip.locator(".is-current", { hasText: new RegExp(`^${n}$`) }));
  await expect(strip.locator('.blog-srow[aria-current="page"]')).toHaveCount(0);
  await expect(page).toHaveURL(/comfyui-nodes-post-1$/);
});

test("unknown tag answers 404", async ({ page }) => {
  const res = await page.goto("/tag/no-such-tag");
  expect(res?.status()).toBe(404);
});

// The home drawer is a client component: a click that lands before hydration does nothing, so retry it
async function clickUntil(target: Locator, result: Locator, text?: string) {
  await expect(async () => {
    await target.click();
    if (text) await expect(result).toContainText(text, { timeout: 1000 });
    else await expect(result).toBeVisible({ timeout: 1000 });
  }).toPass();
}

test("home desk: the newest post opens from the featured card", async ({ page }) => {
  await page.goto("/");
  const featured = page.locator(".shelf-featured");
  const href = await featured.getAttribute("href");
  expect(href).toMatch(/^\/post\//);
  await featured.click();
  await expect(page).toHaveURL(href!);
  await expect(page.locator(".blog-title")).toBeVisible();
});

test("post page has the giscus comment box under the prev/next ledger", async ({ page }) => {
  await page.goto(POST);
  const box = page.locator(".blog-comments");
  await box.scrollIntoViewIfNeeded();
  await expect(box.locator("giscus-widget")).toBeAttached();
});

test("view counts: only real posts are counted, and no number shows without a store", async ({ page, request }) => {
  // Local dev has no KV_* variables, so the API answers null and the card leaves the row out
  expect((await request.post("/api/views/no/such-post")).status()).toBe(404);
  const ok = await request.post("/api/views/ai/img/comfyui-nodes-post-2");
  expect(ok.status()).toBe(200);
  expect((await ok.json()).views).toBeNull();
  await page.goto("/post/ai/img/comfyui-nodes-post-2");
  await expect(page.locator(".blog-card")).not.toContainText("조회");
});

test("home drawer previews at most 6 posts and hands off to the full list", async ({ page }) => {
  await page.goto("/");
  const cards = page.locator(".shelf-card");
  await expect(cards).toHaveCount(6);
  await expect(page.locator(".shelf-handoff-btn")).toHaveAttribute("href", "/category");

  // AI drawer: only AI posts, still at most 6, and the hand-off goes to the AI list
  await clickUntil(page.getByRole("button", { name: /^000 · AI/ }), page.locator(".shelf-controls h2"), "000 · AI 서고 미리보기");
  const count = await cards.count();
  expect(count).toBeGreaterThan(0);
  expect(count).toBeLessThanOrEqual(6);
  for (const pill of await page.locator(".shelf-card .shelf-pill").allTextContents()) expect(pill).toMatch(/^ai\//);
  await expect(page.locator(".shelf-handoff-btn")).toHaveAttribute("href", "/category/ai");
});

test("home tag list opens the tag page", async ({ page }) => {
  await page.goto("/");
  const tag = page.locator(".shelf-tag").first();
  const href = await tag.getAttribute("href");
  expect(href).toMatch(/^\/tag\//);
  await tag.click();
  await expect(page).toHaveURL(href!);
  await expect(page.locator("h1")).toContainText("#");
});

test("home drawer column and post column end on the same line", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "one column on phones");
  await page.goto("/");
  for (const view of ["카드", "목록"]) {
    await clickUntil(page.getByRole("button", { name: view }), page.getByRole("button", { name: view, pressed: true }));
    const left = await page.locator(".shelf-drawer").boundingBox();
    const right = await page.locator(".shelf-workspace > div").boundingBox();
    expect(Math.abs(left!.y + left!.height - (right!.y + right!.height))).toBeLessThan(2);
    expect(Math.abs(left!.y - right!.y)).toBeLessThan(2);
  }
});

test("home view toggle switches cards to a ledger and back", async ({ page }) => {
  await page.goto("/");
  await clickUntil(page.getByRole("button", { name: "목록" }), page.locator(".shelf-ledger-row").first());
  await expect(page.locator(".shelf-ledger-row")).toHaveCount(6);
  await clickUntil(page.getByRole("button", { name: "카드" }), page.locator(".shelf-card").first());
  await expect(page.locator(".shelf-card")).toHaveCount(6);
});

test("home call-number meter opens that domain's drawer", async ({ page }) => {
  await page.goto("/");
  await clickUntil(page.locator(".shelf-meter").filter({ hasText: "TRPG" }), page.locator(".shelf-controls h2"), "TRPG 서고 미리보기");
});

test("a top-level content folder shows up as a domain by itself", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".shelf-meter").filter({ hasText: "LOG" })).toBeVisible();
});

test("a subfolder sits under its parent, named by its own folder and indented", async ({ page, isMobile }) => {
  test.skip(isMobile, "the sidebar tree is a disclosure on phones");
  await page.goto("/category/trpg");
  const tree = page.locator(".blog-sidebar");
  const parent = tree.locator(".blog-tree-cat").filter({ hasText: /^scenarios/ });
  const child = tree.locator(".blog-tree-cat").filter({ hasText: "component" });
  await expect(child).toContainText("↳ component");
  await expect(child).not.toContainText("scenarios/");
  const left = (l: Locator) => l.evaluate((e) => parseFloat(getComputedStyle(e).paddingLeft));
  expect(await left(child)).toBeGreaterThan(await left(parent));

  await page.goto("/");
  const drawer = page.locator(".shelf-drawer-btn").filter({ hasText: "↳ component" });
  await expect(drawer).toBeVisible();
  expect(await left(drawer)).toBeGreaterThan(await left(page.locator(".shelf-drawer-btn").filter({ hasText: "↳ scenarios" })));
});
