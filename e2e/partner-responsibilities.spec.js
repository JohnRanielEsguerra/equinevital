const path = require("node:path");
const { test, expect } = require("@playwright/test");
const { assertNoHorizontalOverflow } = require("./helpers");

const viewports = [
  { width: 320, height: 568 }, { width: 360, height: 640 },
  { width: 375, height: 812 }, { width: 390, height: 844 },
  { width: 430, height: 932 }, { width: 768, height: 1024 },
  { width: 820, height: 1180 }, { width: 1024, height: 768 },
  { width: 1280, height: 800 }, { width: 1440, height: 900 },
  { width: 1920, height: 1080 }
];

for (const viewport of viewports) {
  test(`responsibilities section is readable at ${viewport.width}x${viewport.height}`, async ({ page }, testInfo) => {
    await page.setViewportSize(viewport);
    await page.goto("/professional-partner/");
    const section = page.locator(".partner-responsibilities");
    await section.scrollIntoViewIfNeeded();
    await assertNoHorizontalOverflow(page);
    await expect(section.locator("li")).toHaveCount(6);
    await expect(section.getByRole("heading", { name: "Income Is Not Guaranteed" })).toBeVisible();
    await expect(section.getByRole("heading", { name: "Independent Brand Partner" })).toBeVisible();

    const columns = await section.locator(".partner-important").evaluate((node) => getComputedStyle(node).gridTemplateColumns.split(" ").length);
    expect(columns).toBe(viewport.width < 1024 ? 1 : 2);

    const disclosureLabel = section.locator(".partner-important__disclosure-label");
    if (viewport.width <= 430) await expect(disclosureLabel).toBeVisible();
    else await expect(disclosureLabel).toBeHidden();

    if (viewport.width === 390) {
      const headingSize = parseFloat(await section.locator("h2").evaluate((node) => getComputedStyle(node).fontSize));
      expect(headingSize).toBeGreaterThanOrEqual(34);
      expect(headingSize).toBeLessThanOrEqual(40);
    }

    if ([390, 430, 768, 1440].includes(viewport.width)) {
      await section.screenshot({ path: testInfo.outputPath(`responsibilities-${viewport.width}x${viewport.height}.png`) });
    }
  });
}
