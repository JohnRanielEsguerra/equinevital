const { test, expect } = require("@playwright/test");
const { assertNoHorizontalOverflow } = require("./helpers");

async function openProducts(page, width, height = 900) {
  await page.setViewportSize({ width, height });
  await page.goto("/");
  await expect(page.locator('[data-product-group="horses"] [data-product-card]')).toHaveCount(2);
  await expect(page.locator("#riders [data-product-card]")).toHaveCount(11);
}

test("product details reveal on desktop hover and keyboard focus", async ({ page }) => {
  await openProducts(page, 1440);
  const horse = page.locator('[data-product-group="horses"] [data-product-card]').first();
  const horseDetails = horse.locator(".product-card__details");
  await expect(horseDetails).toHaveCSS("visibility", "hidden");
  await expect(horseDetails.locator('[data-product-details]').first()).toHaveAttribute("tabindex", "-1");
  await horse.hover();
  await expect(horse).toHaveClass(/is-active/);
  await expect(horseDetails).toHaveCSS("visibility", "visible");
  await expect(horse.locator(".product-card__toggle")).toHaveAttribute("aria-expanded", "true");

  const rider = page.locator("#riders [data-product-card]").first();
  await rider.locator(".product-card__toggle").focus();
  await expect(rider.locator(".product-card__details")).toHaveCSS("visibility", "visible");
  await expect(rider.locator(".product-card__toggle")).toHaveAttribute("aria-expanded", "true");
  await rider.getByRole("button", { name: "View Product" }).click();
  await expect(page.locator("#product-drawer")).toHaveClass(/is-open/);
  await page.keyboard.press("Escape");
});

test("mobile product toggles are exclusive, accessible, and closable", async ({ page }) => {
  await openProducts(page, 375, 800);
  const cards = page.locator("#riders [data-product-card]");
  const first = cards.nth(0);
  const second = cards.nth(1);
  const firstToggle = first.locator(".product-card__toggle");
  await firstToggle.click();
  await expect(firstToggle).toHaveAttribute("aria-expanded", "true");
  await expect(first).toHaveClass(/is-active/);
  await expect(first.locator(".product-card__details")).toHaveCSS("visibility", "visible");
  await second.locator(".product-card__toggle").click();
  await expect(firstToggle).toHaveAttribute("aria-expanded", "false");
  await expect(second).toHaveClass(/is-active/);
  await expect(page.locator("[data-product-card].is-active")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(second).not.toHaveClass(/is-active/);
  await expect(second.locator(".product-card__toggle")).toBeFocused();

  await firstToggle.click();
  await first.getByRole("button", { name: /Close .* details/ }).click();
  await expect(firstToggle).toHaveAttribute("aria-expanded", "false");
  await expect(firstToggle).toBeFocused();
  await assertNoHorizontalOverflow(page);
});

test("product cards have valid controls, unique details, loaded images, and responsive grids", async ({ page }) => {
  test.setTimeout(90000);
  for (const width of [1440, 1024, 768, 375]) {
    await openProducts(page, width);
    const cards = page.locator("[data-product-card]");
    const ids = await cards.locator(".product-card__details").evaluateAll((nodes) => nodes.map((node) => node.id));
    expect(new Set(ids).size).toBe(ids.length);
    await expect(page.locator('a[href=""], a[href="#"], a[href^="javascript:"]')).toHaveCount(0);
    for (const card of await cards.all()) await card.scrollIntoViewIfNeeded();
    await expect.poll(() => cards.locator("img").evaluateAll((images) =>
      images.filter((image) => !image.complete || image.naturalWidth === 0).length
    )).toBe(0);
    const brokenImages = await cards.locator("img").evaluateAll((images) =>
      images.filter((image) => !image.complete || image.naturalWidth === 0).length);
    expect(brokenImages).toBe(0);
    await assertNoHorizontalOverflow(page);
  }
});

test("product reveal respects reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openProducts(page, 1440);
  const durations = await page.locator("[data-product-card]").first().evaluate((card) => [
    getComputedStyle(card).transitionDuration,
    getComputedStyle(card.querySelector(".product-card__details")).transitionDuration,
    getComputedStyle(card.querySelector("img")).transitionDuration
  ]);
  expect(durations.every((value) => value === "0s" || value === "0.01ms")).toBe(true);
});
