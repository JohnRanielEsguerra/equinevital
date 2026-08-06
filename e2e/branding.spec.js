const { test, expect } = require("@playwright/test");
const { assertNoHorizontalOverflow, collectConsoleErrors } = require("./helpers");

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".site-brand__logo")).toBeVisible();
});

test("processed header and footer logos load locally with transparent corners", async ({ page }) => {
  const header = page.locator(".site-brand__logo");
  const footer = page.locator(".footer-brand__logo");
  await expect(header).toHaveAttribute("src", "assets/images/brand/equinevital-logo-header.webp");
  await expect(footer).toHaveAttribute("src", "assets/images/brand/equinevital-logo-full.webp");
  for (const image of [header, footer]) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((node) => node.complete && node.naturalWidth > 0 && node.naturalHeight > 0)).toBe(true);
    const result = await image.evaluate(async (node) => {
      const canvas = document.createElement("canvas");
      canvas.width = node.naturalWidth;
      canvas.height = node.naturalHeight;
      const context = canvas.getContext("2d", { willReadFrequently: true });
      context.drawImage(node, 0, 0);
      return {
        alpha: context.getImageData(0, 0, 1, 1).data[3],
        naturalRatio: node.naturalWidth / node.naturalHeight,
        renderedRatio: node.getBoundingClientRect().width / node.getBoundingClientRect().height,
        objectFit: getComputedStyle(node).objectFit
      };
    });
    expect(result.alpha).toBe(0);
    expect(result.objectFit).toBe("contain");
    expect(Math.abs(result.naturalRatio - result.renderedRatio)).toBeLessThan(.03);
  }
});

test("logo, navigation, and mobile toggle remain separated across breakpoints", async ({ page }) => {
  for (const viewport of [
    { width: 320, height: 568 },
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 1024, height: 768 },
    { width: 1366, height: 768 },
    { width: 1440, height: 900 },
    { width: 1920, height: 1080 }
  ]) {
    await page.setViewportSize(viewport);
    await assertNoHorizontalOverflow(page);
    const logoBox = await page.locator(".site-brand").boundingBox();
    const mobile = page.locator(".menu-toggle");
    if (viewport.width < 900) {
      await expect(mobile).toBeVisible();
      const toggleBox = await mobile.boundingBox();
      expect(logoBox.x + logoBox.width).toBeLessThan(toggleBox.x);
      expect(toggleBox.x + toggleBox.width).toBeGreaterThan(viewport.width * .82);
      expect(await page.locator(".site-header").evaluate((node) => node.getBoundingClientRect().height)).toBeLessThanOrEqual(76);
    } else {
      const nav = page.locator(".desktop-nav");
      await expect(nav).toBeVisible();
      const navBox = await nav.boundingBox();
      expect(logoBox.x + logoBox.width).toBeLessThan(navBox.x);
    }
  }
});

test("footer logo panel is compact and the premium hero branding is present", async ({ page }) => {
  const panel = page.locator(".footer-brand__logo-panel");
  const logo = page.locator(".footer-brand__logo");
  await panel.scrollIntoViewIfNeeded();
  const panelBox = await panel.boundingBox();
  const logoBox = await logo.boundingBox();
  expect(panelBox.width - logoBox.width).toBeLessThanOrEqual(38);
  expect(panelBox.height - logoBox.height).toBeLessThanOrEqual(30);
  await expect(page.locator("#home h1")).toHaveText("Helping Horses and Riders Reach Their Best—Naturally");
  await expect(page.locator("#home .hero-slide")).toHaveCount(3);
  await expect(page.locator("#home .hero-slide").first().locator("img")).toHaveAttribute("src", "assets/hero/equinevital-editorial-hero.png");
});

test("branding introduces no console errors or broken local assets", async ({ page }) => {
  const errors = collectConsoleErrors(page);
  await page.reload();
  for (const path of [
    "/assets/images/brand/equinevital-logo-header.webp",
    "/assets/images/brand/equinevital-logo-full.webp",
    "/assets/images/brand/equinevital-logo-mark.png"
  ]) expect((await page.request.get(path)).ok(), path).toBe(true);
  expect(errors).toEqual([]);
});

test("requested brand screenshots", async ({ page, browserName }, testInfo) => {
  test.skip(browserName !== "chromium", "Brand reference screenshots are generated in Chromium.");
  const cases = [
    ["mobile-header-320", 320, 568, ".site-header"],
    ["mobile-header-390", 390, 844, ".site-header"],
    ["tablet-header-768", 768, 1024, ".site-header"],
    ["laptop-header-1024", 1024, 768, ".site-header"],
    ["laptop-header-1366", 1366, 768, ".site-header"],
    ["desktop-header-1440", 1440, 900, ".site-header"],
    ["footer-mobile", 390, 844, ".footer"],
    ["footer-laptop", 1024, 768, ".footer"],
    ["footer-desktop", 1440, 900, ".footer"]
  ];
  for (const [name, width, height, selector] of cases) {
    await page.setViewportSize({ width, height });
    const target = page.locator(selector);
    await target.scrollIntoViewIfNeeded();
    await target.screenshot({ path: testInfo.outputPath(`${name}.png`) });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator(".menu-toggle").click();
  await page.locator(".mobile-menu").screenshot({ path: testInfo.outputPath("mobile-menu-open.png") });
});
