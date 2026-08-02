const { test, expect } = require("@playwright/test");
const { assertNoHorizontalOverflow } = require("./helpers");

const widths = [320, 360, 375, 390, 430, 768, 1024, 1440];

test("horse and rider product grids use the requested responsive columns", async ({ page }) => {
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");

    const horseGrid = page.locator('[data-product-group="horses"] .product-grid');
    const riderGrid = page.locator("#riders .rider-catalog-grid");
    await expect(horseGrid).toBeVisible();
    await expect(riderGrid).toBeVisible();

    if (width < 900) {
      const expectedColumns = width < 390 ? 1 : 2;
      for (const grid of [horseGrid, riderGrid]) {
        const layout = await grid.evaluate((element) => {
          const cards = [...element.querySelectorAll(":scope > [data-product-card]:not([hidden])")];
          return {
            columns: new Set(cards.slice(0, 2).map((card) => Math.round(card.getBoundingClientRect().left))).size,
            heights: cards.map((card) => Math.round(card.getBoundingClientRect().height))
          };
        });
        expect(layout.columns).toBe(expectedColumns);
        expect(new Set(layout.heights).size).toBe(1);
      }
    }

    await assertNoHorizontalOverflow(page);
  }
});

test("mobile product summaries stay compact and touch accessible", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const card = page.locator("#riders [data-product-card]").first();

  await expect(card.locator(".product-card__category")).toBeHidden();
  await expect(card.locator(".audience-badge")).toBeHidden();
  await expect(card.locator(".product-card__title")).toHaveCSS("font-size", "16px");
  await expect(card.locator(".product-card__summary .product-card__audience")).toHaveCSS("font-size", "13px");
  await expect(card.locator(".product-card__toggle")).toHaveCSS("font-size", "14px");

  const target = await card.locator(".product-card__toggle").evaluate((button) => {
    const rect = button.getBoundingClientRect();
    return { width: rect.width, height: rect.height };
  });
  expect(target.width).toBeGreaterThanOrEqual(44);
  expect(target.height).toBeGreaterThanOrEqual(44);

  await card.locator(".product-card__toggle").click();
  await expect(card.locator(".product-card__toggle")).toHaveAttribute("aria-expanded", "true");
  await expect(card.locator(".product-card__details")).toHaveCSS("visibility", "visible");
});
