const { test, expect } = require("@playwright/test");
const { assertNoHorizontalOverflow } = require("./helpers");

test("partner page reuses the complete site navigation", async ({ page, isMobile }) => {
  await page.goto("/professional-partner/");
  const nav = page.getByRole("navigation", { name: isMobile ? "Mobile" : "Primary" });
  if (isMobile) await page.locator(".menu-toggle").click();
  for (const name of ["Home", "Partner", "Contact"]) await expect(nav.getByRole("link", { name, exact: true })).toBeVisible();
  await expect(nav.getByRole("button", { name: /^Solutions/ })).toBeVisible();
  await expect(nav.getByRole("button", { name: /^Products/ })).toBeVisible();
  await expect(nav.getByRole("button", { name: /^Learn/ })).toBeVisible();
  await expect(nav.getByRole("link", { name: "Partner", exact: true })).toHaveAttribute("aria-current", "page");
  await expect(nav.getByRole("link", { name: "Home", exact: true })).not.toHaveAttribute("aria-current", "page");
  await expect(page.locator(".site-brand")).toHaveAttribute("href", "/");
  const shop = isMobile ? nav.locator("a.button") : page.locator(".site-header > .nav-wrap > .shop-link");
  await expect(shop).toHaveAttribute("href", "https://lifewave.com/joannawhittaker/store/products");
  await expect(nav.getByRole("link", { name: "Contact", exact: true })).toHaveAttribute("href", "/#contact");
  await assertNoHorizontalOverflow(page);
});

test("both routes have matching header geometry", async ({ page }) => {
  const sizes = [];
  for (const route of ["/", "/professional-partner/"]) {
    await page.goto(route);
    sizes.push(await page.locator(".site-header").evaluate((header) => ({ height: header.getBoundingClientRect().height, logo: header.querySelector("img").getBoundingClientRect().toJSON() })));
  }
  expect(sizes[1].height).toBe(sizes[0].height);
  expect(sizes[1].logo.width).toBeCloseTo(sizes[0].logo.width, 1);
  expect(sizes[1].logo.height).toBeCloseTo(sizes[0].logo.height, 1);
});

test("original Back to Top behavior works on both routes", async ({ page }) => {
  for (const route of ["/", "/professional-partner/"]) {
    await page.goto(route);
    const button = page.locator(".back-to-top");
    await expect(button).toHaveAttribute("aria-hidden", "true");
    await page.evaluate(() => scrollTo(0, Math.min(1400, document.documentElement.scrollHeight / 2)));
    await expect(button).toHaveClass(/is-visible/);
    await expect(button).toHaveAttribute("tabindex", "0");
    await button.click();
    await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(5);
  }
});

test("homepage retains original static navbar structure", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("body > .site-header")).toHaveCount(1);
  await expect(page.locator("[data-site-navigation]")).toHaveCount(0);
  await expect(page.locator(".site-header .nav-wrap .site-brand + .desktop-nav")).toHaveCount(1);
  await expect(page.locator(".nav-disclosure")).toHaveCount(3);
});
