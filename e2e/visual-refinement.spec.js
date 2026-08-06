const { test, expect } = require("@playwright/test");
const { assertNoHorizontalOverflow, collectConsoleErrors } = require("./helpers");

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#home")).toBeVisible();
});

test("premium hero content and treatment remain intact", async ({ page }) => {
  const hero = page.locator("#home");
  await expect(hero).toHaveClass(/hero/);
  await expect(hero.locator("h1")).toHaveText("Helping Horses and Riders Reach Their Best—Naturally");
  await expect(hero.locator(".hero-slide")).toHaveCount(3);
  await expect(hero.locator(".hero-slide").first().locator("img")).toHaveAttribute("src", "assets/hero/equinevital-editorial-hero.png");
  await expect(hero.getByRole("link", { name: "Explore Solutions" })).toBeVisible();
  await expect(hero.getByRole("link", { name: "Shop LifeWave products through Joanna Whittaker’s official store" })).toBeVisible();
  await expect(hero.getByRole("button", { name: "Next hero slide" })).toBeVisible();
  await expect(hero.locator('[src*="/decor/"]')).toHaveCount(0);
});

test("back to top is accessible, appears after scrolling, and returns to the true top", async ({ page }) => {
  const button = page.getByRole("button", { name: "Back to top", includeHidden: true });
  await expect(button).toHaveAttribute("aria-hidden", "true");
  await page.locator("#science").scrollIntoViewIfNeeded();
  await expect(button).toHaveClass(/is-visible/);
  await expect(button).toHaveAttribute("aria-hidden", "false");
  await button.press("Enter");
  await expect.poll(() => page.evaluate(() => scrollY), { timeout: 4000 }).toBeLessThan(3);
});

test("back to top respects reduced motion and avoids protected controls", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.locator("#science").scrollIntoViewIfNeeded();
  const button = page.getByRole("button", { name: "Back to top", includeHidden: true });
  await expect(button).toHaveClass(/is-visible/);
  await page.evaluate(() => {
    window.__backToTopBehavior = null;
    window.scrollTo = (options) => { window.__backToTopBehavior = options.behavior; };
  });
  await button.click();
  await expect.poll(() => page.evaluate(() => window.__backToTopBehavior)).toBe("auto");

  await page.locator(".submit-button").scrollIntoViewIfNeeded();
  await expect(button).not.toHaveClass(/is-visible/);
  await expect(button).toHaveAttribute("tabindex", "-1");
});

test("decorative assets are lightweight, non-interactive, and never overflow", async ({ page }) => {
  for (const asset of ["equine-profile-line.svg", "horse-rider-motion.svg", "wellness-wave.svg"]) {
    const response = await page.request.get(`/assets/decor/${asset}`);
    expect(response.ok(), asset).toBe(true);
    expect((await response.body()).byteLength, asset).toBeLessThan(5000);
  }
  for (const width of [320, 375, 768, 1024, 1180, 1366, 1440, 1920]) {
    await page.setViewportSize({ width, height: width < 768 ? 667 : 800 });
    await assertNoHorizontalOverflow(page);
  }
});

test("laptop navigation stays balanced and dropdowns remain in the viewport", async ({ page }) => {
  for (const width of [1024, 1180, 1280, 1366, 1440]) {
    await page.setViewportSize({ width, height: 820 });
    const nav = page.locator(".desktop-nav");
    await expect(nav).toBeVisible();
    const items = nav.locator(":scope > *");
    const tops = await items.evaluateAll((nodes) => nodes.map((node) => Math.round(node.getBoundingClientRect().top)));
    expect(Math.max(...tops) - Math.min(...tops), `${width}px navigation wrapped`).toBeLessThan(4);
    await nav.getByRole("button", { name: "Learn", exact: true }).click();
    const panel = page.locator("#desktop-learn");
    const box = await panel.boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    await page.keyboard.press("Escape");
  }
});

test("refinement creates no runtime errors", async ({ page }) => {
  const errors = collectConsoleErrors(page);
  await page.reload();
  await page.locator("#contact").scrollIntoViewIfNeeded();
  expect(errors).toEqual([]);
});

test("requested refinement screenshots", async ({ page, browserName }, testInfo) => {
  test.skip(browserName !== "chromium", "Reference screenshots are generated once in Chromium.");
  const cases = [
    ["mobile-header", 375, 667, ".site-header"],
    ["smartphone-products", 390, 844, "#products"],
    ["smartphone-guidance", 390, 844, "#resources"],
    ["tablet-layout", 768, 1024, "#science"],
    ["laptop-header-1024", 1024, 768, ".site-header"],
    ["laptop-header-1280", 1280, 800, ".site-header"],
    ["decorated-science", 1366, 768, "#science"],
    ["decorated-testimonials", 1440, 900, "#testimonials"],
    ["footer", 1440, 900, ".footer"],
    ["unchanged-hero", 1440, 900, "#home"]
  ];
  for (const [name, width, height, selector] of cases) {
    await page.setViewportSize({ width, height });
    const target = page.locator(selector);
    await target.scrollIntoViewIfNeeded();
    await target.screenshot({ path: testInfo.outputPath(`${name}.png`) });
  }
  await page.setViewportSize({ width: 375, height: 667 });
  await page.locator(".menu-toggle").click();
  await page.locator(".mobile-menu").screenshot({ path: testInfo.outputPath("mobile-menu-open.png") });
  await page.locator(".menu-toggle").click();
  await page.locator("#science").scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath("back-to-top-visible.png") });
});
