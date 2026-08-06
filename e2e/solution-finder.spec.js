const { test, expect } = require("@playwright/test");
const { assertNoHorizontalOverflow } = require("./helpers");

const goals = ["Comfort", "Recovery", "Energy", "Rest", "Performance Routine", "Everyday Wellness"];

for (const width of [1440, 1920]) {
  test(`solution finder uses a readable desktop layout at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/");
    const finder = page.locator(".solution-finder");
    await finder.scrollIntoViewIfNeeded();
    const finderBox = await finder.boundingBox();
    const selectorBox = await finder.locator(".solution-goals").boundingBox();
    expect(finderBox.width).toBeGreaterThanOrEqual(1100);
    expect(selectorBox.width).toBeGreaterThanOrEqual(220);
    expect(selectorBox.width).toBeLessThanOrEqual(270);
    expect(finderBox.height).toBeLessThan(760);
    for (const goal of goals) {
      await finder.getByRole("tab", { name: goal, exact: true }).click();
      const cards = finder.locator(".solution-product");
      expect(await cards.count()).toBeGreaterThanOrEqual(2);
      for (let index = 0; index < await cards.count(); index += 1) {
        const box = await cards.nth(index).boundingBox();
        expect(box.width).toBeGreaterThanOrEqual(220);
        await expect(cards.nth(index).locator("img")).toBeVisible();
        await expect(cards.nth(index).getByRole("button", { name: "View Product" })).toBeVisible();
      }
    }
    await assertNoHorizontalOverflow(page);
  });
}

test("solution finder uses goal chips and readable cards on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const finder = page.locator(".solution-finder");
  await finder.scrollIntoViewIfNeeded();
  const finderBox = await finder.boundingBox();
  const selectorBox = await finder.locator(".solution-goals").boundingBox();
  expect(selectorBox.y + selectorBox.height).toBeLessThanOrEqual((await finder.locator(".solution-result").boundingBox()).y + 1);
  expect(finderBox.width).toBeLessThanOrEqual(390);
  await expect(finder.locator(".solution-result__products")).toHaveCSS("grid-template-columns", /.+/);
  for (const goal of goals) {
    await finder.getByRole("tab", { name: goal, exact: true }).click();
    await expect(finder.locator(".solution-product").first()).toBeVisible();
  }
  await assertNoHorizontalOverflow(page);
});
