import { expect, test } from "@playwright/test";

// Desktop UI (/desktop): a simulated macOS desktop, checked on the desktop browser only
test.beforeEach(({}, info) => test.skip(info.project.name !== "desktop", "desktop UI is for wide screens"));

test("every domain folder has its own app, including log", async ({ page }) => {
  await page.goto("/desktop");
  const icons = page.getByRole("button", { name: /^Open / });
  for (const name of ["AI Research", "Dev Log", "TRPG Scenarios", "Log"]) await expect(icons.getByText(name, { exact: true })).toBeVisible();
  await expect(async () => {
    await page.getByRole("button", { name: "Open Log", exact: true }).click();
    await expect(page.getByRole("dialog", { name: "Log" })).toBeVisible({ timeout: 1000 });
  }).toPass();
  // opens on the log folder: its subfolders are listed
  await expect(page.getByRole("dialog", { name: "Log" }).getByRole("row").filter({ hasText: "diary" })).toBeVisible();
});

test("a tag in a post window opens a list of that tag's posts", async ({ page }) => {
  await page.goto("/desktop#post-log/diary/til-2025-01-22");
  const post = page.getByRole("dialog", { name: "til-2025-01-22" });
  await expect(post).toBeVisible();
  await post.getByRole("button", { name: "#TIL", exact: true }).click();
  const list = page.getByRole("dialog", { name: "#TIL" });
  await expect(list).toBeVisible();
  await expect(list).toContainText("2025년 1월 22일의 기록");
  // another tag reuses the same list window (it opens on top of the post, so minimise it first)
  await page.getByRole("button", { name: "Minimize #TIL" }).click();
  await post.getByRole("button", { name: "#Development", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "#Development" })).toBeVisible();
  await expect(page.getByRole("dialog", { name: "#TIL" })).toHaveCount(0);
});
