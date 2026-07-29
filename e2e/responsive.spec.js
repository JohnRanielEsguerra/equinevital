const path = require("node:path");
const { test, expect } = require("@playwright/test");
const { assertNoHorizontalOverflow, openResearchModal } = require("./helpers");

for (const width of [320, 360, 375, 390, 412, 430, 768, 820, 1024, 1280, 1366, 1440, 1920]) {
  test(`layout remains usable at ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await assertNoHorizontalOverflow(page);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("button", { name: "Send Enquiry" })).toBeVisible();
    await expect(page.locator("#riders .rider-product-card").first()).toBeVisible();
    await expect(page.locator("#experience-grid")).toBeVisible();
    const { dialog } = await openResearchModal(page);
    const box = await dialog.boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width + 1);
    await page.keyboard.press("Escape");
    if (testInfo.project.name === "chromium" && [375, 768, 1440].includes(width)) {
      await page.screenshot({ path: path.join("test-results", "visual-checks", `${width}.png`), fullPage: true });
    }
  });
}

test("viewport approximation of 200% zoom remains operable", async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 900 });
  await page.goto("/");
  await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
  await assertNoHorizontalOverflow(page);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("button", { name: "Send Enquiry" })).toBeVisible();
});
