const path = require("node:path");
const { test, expect } = require("@playwright/test");
const { assertNoHorizontalOverflow, collectConsoleErrors, openResearchModal } = require("./helpers");

const phones = [
  { name: "small-320", width: 320, height: 568 },
  { name: "standard-375", width: 375, height: 667 },
  { name: "modern-390", width: 390, height: 844 },
  { name: "large-430", width: 430, height: 932 }
];

for (const device of phones) {
  test(`${device.name} uses compact content-driven mobile proportions`, async ({ page }) => {
    await page.setViewportSize({ width: device.width, height: device.height });
    const errors = collectConsoleErrors(page);
    await page.goto("/");
    await assertNoHorizontalOverflow(page);

    const header = await page.locator(".site-header").boundingBox();
    expect(header.height).toBeLessThanOrEqual(72);

    const hero = await page.locator("#home").boundingBox();
    expect(hero.height).toBeLessThan(device.height * 1.35);

    const horseCard = page.locator('[data-product-group="horses"] .product-card').first();
    await horseCard.scrollIntoViewIfNeeded();
    const cardBox = await horseCard.boundingBox();
    const imageBox = await horseCard.locator(".product-image").boundingBox();
    expect(cardBox.height).toBeLessThan(device.height * .85);
    expect(imageBox.height).toBeGreaterThan(device.width >= 390 ? 140 : 250);
    expect(imageBox.width).toBeLessThanOrEqual(cardBox.width + 2);

    const wellnessGoal = page.locator(".goal-card").first();
    await wellnessGoal.scrollIntoViewIfNeeded();
    const wellnessGoalBox = await wellnessGoal.boundingBox();
    expect(wellnessGoalBox.height).toBeLessThan(device.height * .85);
    expect(["auto", "0px"]).toContain(await wellnessGoal.evaluate((node) => getComputedStyle(node).minHeight));

    for (const selector of [".menu-toggle", ".experience-filter", "#faq summary", ".field input", ".submit-button"]) {
      const control = page.locator(selector).first();
      await control.scrollIntoViewIfNeeded();
      const box = await control.boundingBox();
      expect(Math.max(box.width, box.height), `${selector} has an adequate effective target`).toBeGreaterThanOrEqual(44);
      expect(box.height, `${selector} is not vertically undersized`).toBeGreaterThanOrEqual(44);
    }
    expect(errors).toEqual([]);
  });
}

test("mobile drawer, research modal, FAQ, contact, testimonials, and menu fit the viewport", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/");

  await page.locator(".menu-toggle").click();
  const mobileMenu = page.locator("#mobile-menu");
  const menuBox = await mobileMenu.boundingBox();
  expect(menuBox.height).toBeLessThanOrEqual(667 - 68);
  await page.keyboard.press("Escape");

  await page.locator("#riders").scrollIntoViewIfNeeded();
  const x39Card = page.locator("#riders .rider-product-card").filter({ hasText: "X39" }).first();
  await x39Card.getByRole("button", { name: /View details/ }).click();
  const productButton = x39Card.getByRole("button", { name: "View Product" });
  await productButton.click();
  const drawer = page.locator("#product-drawer");
  const drawerBox = await drawer.boundingBox();
  expect(drawerBox.height).toBeLessThanOrEqual(667 * .93);
  await expect(drawer.getByRole("button", { name: "Close product details" })).toBeVisible();
  await page.keyboard.press("Escape");

  const { dialog } = await openResearchModal(page);
  const dialogBox = await dialog.boundingBox();
  expect(dialogBox.width).toBeLessThanOrEqual(367);
  expect(dialogBox.height).toBeLessThanOrEqual(659);
  await expect(dialog.getByRole("button", { name: "Close research dialog" })).toBeVisible();
  await page.keyboard.press("Escape");

  await page.locator("#faq summary").first().click();
  await expect(page.locator("#faq details").first()).toHaveAttribute("open", "");
  await expect(page.locator("#experience-grid")).toBeVisible();
  await expect(page.getByLabel(/Full Name/)).toHaveCSS("font-size", "16px");
  await assertNoHorizontalOverflow(page);
});

test("mobile landscape remains usable without an oversized hero or menu", async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await page.goto("/");
  await assertNoHorizontalOverflow(page);
  const hero = await page.locator("#home").boundingBox();
  expect(hero.height).toBeLessThan(650);
  await page.locator(".menu-toggle").click();
  const menu = await page.locator("#mobile-menu").boundingBox();
  expect(menu.height).toBeLessThanOrEqual(315);
});

test("tablet proportions stay compact while retaining multi-column structure", async ({ page }) => {
  for (const viewport of [{ width: 768, height: 1024 }, { width: 820, height: 1180 }]) {
    await page.setViewportSize(viewport);
    await page.goto("/");
    await assertNoHorizontalOverflow(page);
    await expect(page.locator(".goal-showcase")).toHaveCSS("grid-template-columns", /.+ .+/);
    const image = page.locator('[data-product-group="horses"] .product-image').first();
    await image.scrollIntoViewIfNeeded();
    const box = await image.boundingBox();
    expect(box.height).toBeGreaterThan(250);
  }
});

test("desktop regression geometry remains outside the mobile redesign", async ({ page }) => {
  for (const viewport of [
    { width: 1024, height: 768 }, { width: 1280, height: 800 },
    { width: 1366, height: 768 }, { width: 1440, height: 900 }, { width: 1920, height: 1080 }
  ]) {
    await page.setViewportSize(viewport);
    await page.goto("/");
    await expect(page.getByRole("navigation", { name: "Primary" })).toBeVisible();
    await expect(page.locator(".site-header")).toHaveCSS("height", "84px");
    const columns = await page.locator(".goal-showcase").evaluate((node) => getComputedStyle(node).gridTemplateColumns.split(" ").length);
    expect(columns).toBe(3);
    await assertNoHorizontalOverflow(page);
  }
});

test("mobile visual evidence covers requested widths and major sections", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "Desktop Chromium supplies the visual evidence set");
  for (const viewport of [
    { width: 320, height: 568 }, { width: 375, height: 667 }, { width: 390, height: 844 },
    { width: 430, height: 932 }, { width: 768, height: 1024 },
    { width: 1024, height: 768 }, { width: 1440, height: 900 }
  ]) {
    await page.setViewportSize(viewport);
    await page.goto("/");
    await page.screenshot({ path: testInfo.outputPath(`full-${viewport.width}.png`), fullPage: true });
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const sections = {
    hero: "#home", products: "#products", wellness: "#riders",
    guidance: "#resources", science: "#science", testimonials: "#testimonials",
    faq: "#faq", contact: "#contact", footer: ".footer"
  };
  for (const [name, selector] of Object.entries(sections)) {
    await page.locator(selector).screenshot({ path: testInfo.outputPath(`section-${name}.png`) });
  }
  await page.locator(".menu-toggle").click();
  await page.screenshot({ path: testInfo.outputPath("open-mobile-menu.png"), fullPage: false });
  await page.keyboard.press("Escape");
  const { dialog } = await openResearchModal(page);
  await dialog.screenshot({ path: testInfo.outputPath("open-research-modal.png") });
});
