const { test, expect } = require("@playwright/test");
const { assertNoHorizontalOverflow, collectConsoleErrors } = require("./helpers");

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.locator(".footer").scrollIntoViewIfNeeded();
});

test("desktop footer has a balanced four-column hierarchy and modern links", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const footer = page.locator(".footer");
  const brand = footer.locator(".footer-brand-block");
  const groups = footer.locator(".footer-group");
  await expect(brand).toBeVisible();
  await expect(groups).toHaveCount(3);
  const brandBox = await brand.boundingBox();
  const groupBoxes = await groups.evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().toJSON()));
  for (const box of groupBoxes) {
    expect(box.left).toBeGreaterThan(brandBox.x + brandBox.width - 2);
    expect(box.width).toBeGreaterThan(100);
  }
  const link = footer.locator(".footer-group__panel a").first();
  await expect(link).toHaveCSS("text-decoration-line", "none");
  await expect(footer.locator('a[href="#home"]')).toHaveCount(1);
  await expect(footer.locator(".footer-group__panel", { hasText: "Back to top" })).toHaveCount(0);
  await assertNoHorizontalOverflow(page);
});

test("footer uses the transparent full logo in a tightly fitted panel", async ({ page }) => {
  const image = page.locator(".footer-brand__logo");
  const panel = page.locator(".footer-brand__logo-panel");
  await expect(image).toHaveAttribute("src", "assets/images/brand/equinevital-logo-full.webp");
  await image.scrollIntoViewIfNeeded();
  await expect.poll(() => image.evaluate((node) => node.complete && node.naturalWidth > 0)).toBe(true);
  const imageBox = await image.boundingBox();
  const panelBox = await panel.boundingBox();
  expect(panelBox.width - imageBox.width).toBeLessThanOrEqual(30);
  expect(panelBox.height - imageBox.height).toBeLessThanOrEqual(24);
  expect(imageBox.width).toBeLessThanOrEqual(280);
});

test("verified connect controls and legal content remain accessible", async ({ page }) => {
  const socials = page.locator(".footer-socials a");
  await expect(socials).toHaveCount(4);
  for (const social of await socials.all()) {
    await expect(social).toHaveAccessibleName(/.+/);
  }
  await expect(page.locator(".footer-disclaimer")).toContainText("not intended to diagnose, treat, cure or prevent disease");
  await expect(page.locator(".footer-copyright")).toContainText("EquineVital Horse Health");
  const disclaimerBox = await page.locator(".footer-disclaimer").boundingBox();
  expect(disclaimerBox.width).toBeLessThanOrEqual(820);
});

test("mobile footer accordions expose only expanded links to keyboard users", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const toggles = page.locator(".footer-group__toggle");
  await expect(toggles).toHaveCount(3);
  await expect(toggles.nth(0)).toHaveAttribute("aria-expanded", "false");
  await expect(toggles.nth(1)).toHaveAttribute("aria-expanded", "false");
  const supportPanel = page.locator("#footer-support");
  await expect(supportPanel).toBeHidden();
  await toggles.nth(1).focus();
  await page.keyboard.press("Enter");
  await expect(toggles.nth(1)).toHaveAttribute("aria-expanded", "true");
  await expect(supportPanel).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(supportPanel).toBeHidden();
  const hiddenLinks = await supportPanel.locator("a").evaluateAll((links) => links.map((link) => ({
    tabIndex: link.tabIndex,
    parentHidden: link.closest("[hidden]") !== null
  })));
  expect(hiddenLinks.every((link) => link.parentHidden && link.tabIndex === 0)).toBe(true);
  await assertNoHorizontalOverflow(page);
  const footerBox = await page.locator(".footer").boundingBox();
  expect(footerBox.height).toBeLessThan(760);
});

test("footer creates no errors and leaves the premium hero intact", async ({ page }) => {
  const errors = collectConsoleErrors(page);
  await page.reload();
  await expect(page.locator("#home h1")).toHaveText("Helping Horses and Riders Reach Their Best—Naturally");
  await expect(page.locator("#home .hero-slide")).toHaveCount(3);
  await expect(page.locator("#home .hero-slide").first().locator("img")).toHaveAttribute("src", "assets/hero/equinevital-editorial-hero.png");
  expect(errors).toEqual([]);
});

test("requested responsive footer screenshots", async ({ page }, testInfo) => {
  const viewports = [
    ["desktop-footer-1920", 1920, 1080],
    ["desktop-footer-1440", 1440, 900],
    ["laptop-footer-1366", 1366, 768],
    ["laptop-footer-1024", 1024, 768],
    ["tablet-footer-768", 768, 1024],
    ["mobile-footer-430", 430, 932],
    ["mobile-footer-390", 390, 844],
    ["mobile-footer-360", 360, 640],
    ["mobile-footer-320", 320, 568]
  ];
  for (const [name, width, height] of viewports) {
    await page.setViewportSize({ width, height });
    const footer = page.locator(".footer");
    await footer.scrollIntoViewIfNeeded();
    await footer.screenshot({ path: testInfo.outputPath(`${name}.png`) });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  const support = page.locator(".footer-group__toggle").nth(1);
  await support.click();
  await page.locator(".footer-navigation").screenshot({ path: testInfo.outputPath("mobile-accordion-open.png") });
  await support.click();
  await page.locator(".footer-navigation").screenshot({ path: testInfo.outputPath("mobile-accordion-closed.png") });
});
