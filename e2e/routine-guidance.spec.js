const { test, expect } = require("@playwright/test");
const { assertNoHorizontalOverflow } = require("./helpers");

async function openGuidance(page, width, height = 900) {
  await page.setViewportSize({ width, height });
  await page.goto("/");
  const section = page.locator("#horses");
  await section.scrollIntoViewIfNeeded();
  await expect(section.locator("[data-routine]")).toHaveCount(6);
  return section;
}

test("routine guidance reveals one concise selected journey", async ({ page }) => {
  const section = await openGuidance(page, 1440);
  const tabs = section.locator("[data-routine]");
  await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
  await tabs.nth(1).click();
  await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
  await expect(section.locator("[data-routine-detail]")).toContainText("After Training");
  await expect(section.locator("[data-routine-detail]")).toContainText("IceWave");
  await section.getByRole("button", { name: "View IceWave" }).click();
  await expect(page.locator("#product-drawer")).toHaveClass(/is-open/);
  await page.keyboard.press("Escape");
});

test("placement selector opens the matching guide", async ({ page }) => {
  await openGuidance(page, 1024);
  const placement = page.locator("#placement");
  await expect(placement.locator("[data-drawer-target='placement']")).toHaveCount(6);
  await placement.getByRole("button", { name: /IceWave/ }).click();
  await expect(page.locator("#product-drawer")).toHaveClass(/is-open/);
  await expect(page.locator("#product-drawer-title")).toContainText("IceWave");
});

for (const width of [320, 375, 390, 430, 768, 1024, 1440]) {
  test(`guidance has no horizontal overflow at ${width}px`, async ({ page }) => {
    await openGuidance(page, width, width < 500 ? 760 : 900);
    await assertNoHorizontalOverflow(page);
  });
}
