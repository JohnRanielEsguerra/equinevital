const { test, expect } = require("@playwright/test");
const { assertImagesLoaded } = require("./helpers");

test.beforeEach(async ({ page }) => page.goto("/#riders"));

test("horse and rider product cards render with valid images and unique identities", async ({ page }) => {
  const horseCards = page.locator('[data-product-group="horses"] .product-card');
  await expect(horseCards).toHaveCount(2);
  const riderCards = page.locator("#riders .rider-product-card");
  await expect(riderCards).toHaveCount(11);
  const ids = await riderCards.evaluateAll((cards) => cards.map((card) => card.dataset.productId));
  expect(new Set(ids).size).toBe(ids.length);
  await assertImagesLoaded(page, '[data-product-group="horses"]');
  await assertImagesLoaded(page, "#riders");
});

test("filtering changes both the count and the actually visible cards", async ({ page }) => {
  const cards = page.locator("#riders .rider-product-card");
  await page.getByRole("button", { name: "Travel & Stress" }).click();
  await expect(page.locator("#rider-filter-status")).toContainText("2 rider products");
  await expect(cards.filter({ visible: true })).toHaveCount(2);
  await expect(page.locator("#riders .rider-product-card[hidden]")).toHaveCount(9);
  await expect(page.locator("#rider-filter-announcement")).toContainText("2 rider products");
  const visibleIds = await cards.evaluateAll((items) => items.filter((card) => !card.hidden).map((card) => card.dataset.productId).sort());
  expect(visibleIds).toEqual(["aeon", "glutathione"]);
});

test("product detail drawer closes with Escape and keeps its originating card available", async ({ page }) => {
  const card = page.locator("#riders .rider-product-card").filter({ hasText: "X39" }).first();
  await card.getByRole("button", { name: /View details/ }).click();
  const opener = card.getByRole("button", { name: "View Product" });
  await opener.click();
  const drawer = page.locator("#product-drawer");
  await expect(drawer).toBeVisible();
  await expect(drawer.getByRole("button", { name: "Close product details" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(card).toHaveClass(/is-active/);
  await expect(opener).toBeVisible();
});

test("external product links are secure", async ({ page }) => {
  const hrefs = await page.locator("[data-shop-product]").evaluateAll((links) => links.map((link) => link.href));
  expect(hrefs.length).toBeGreaterThan(0);
  for (const href of hrefs) expect(href).toMatch(/^https:\/\//);
});
