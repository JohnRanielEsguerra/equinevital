const path = require("node:path");
const { test, expect } = require("@playwright/test");
const { assertNoHorizontalOverflow, collectConsoleErrors } = require("./helpers");

const viewports = [
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1366, height: 768 },
  { width: 1920, height: 1080 }
];

async function revealLazyContent(page) {
  await page.evaluate(async () => {
    const step = Math.max(400, window.innerHeight * 0.8);
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 20));
    }
    window.scrollTo(0, 0);
  });
}

for (const route of [
  { path: "/", name: "home" },
  { path: "/professional-partner/", name: "partner" }
]) {
  test(`${route.name} responsive screenshot and overflow audit`, async ({ page }) => {
    test.setTimeout(120000);
    const errors = collectConsoleErrors(page);
    for (const viewport of viewports) {
      await page.setViewportSize(viewport);
      await page.goto(route.path);
      await page.waitForLoadState("networkidle");
      await revealLazyContent(page);
      await page.waitForTimeout(1100);
      await assertNoHorizontalOverflow(page);
      await expect(page.locator(".site-header")).toBeVisible();
      await page.screenshot({
        path: path.join("artifacts", "responsive-audit", `${route.name}-${viewport.width}x${viewport.height}.png`),
        fullPage: true
      });
    }
    expect(errors).toEqual([]);
  });
}
