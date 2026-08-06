const { test, expect } = require("@playwright/test");
const { assertNoHorizontalOverflow, collectConsoleErrors } = require("./helpers");

test.describe("professional partner page", () => {
  test("serves both direct route forms and survives refresh", async ({ page }) => {
    for (const route of ["/professional-partner/", "/professional-partner"]) {
      const response = await page.goto(route);
      expect(response.status()).toBe(200);
      await expect(page.getByRole("heading", { name: "Why Become an EquineVital Partner?" })).toBeVisible();
    }
    await page.goto("/professional-partner/");
    await page.reload();
    await expect(page.getByText("How to become a partner", { exact: true })).toBeVisible();
  });

  test("homepage partnership CTA opens the dedicated page and preserves contact flows", async ({ page }) => {
    await page.goto("/");
    const section = page.locator("#partner");
    await expect(section.locator(".partner-background")).toBeVisible();
    await expect(section.getByRole("link", { name: "Apply to Become a Partner" })).toHaveAttribute("href", "#contact");
    await expect(section.getByRole("link", { name: "Speak With Our Team" })).toHaveAttribute("href", "#contact");
    await section.getByRole("link", { name: "See How Partnership Works" }).click();
    await expect(page).toHaveURL(/\/professional-partner\/?$/);
    await expect(page.getByRole("heading", { name: "Grow With EquineVital" })).toBeVisible();
  });

  test("homepage Partner navigation and partner-page Home and Contact links stay connected", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Partner" }).click();
    await expect(page).toHaveURL(/\/professional-partner\/$/);
    await page.getByRole("navigation", { name: "Partner page navigation" }).getByRole("link", { name: "Home" }).click();
    await expect(page).toHaveURL(/\/$/);
    await page.goto("/professional-partner/");
    await page.getByRole("navigation", { name: "Partner page navigation" }).getByRole("link", { name: "Contact" }).click();
    await expect(page).toHaveURL(/\/#contact$/);
  });

  test("shows the requested simple sections without invented stories", async ({ page }) => {
    await page.goto("/professional-partner/");
    for (const heading of ["Why Become an EquineVital Partner?", "You May Already Be Closer to This Than You Think", "You’re Not Building Alone", "Ten Simple Steps", "Simple Tools to Help You Get Started", "How Can a Brand Partner Earn?", "Success Can Look Different for Every Partner", "Could Partnership Be Right for You?", "Interested? Let’s Talk."]) {
      await expect(page.getByRole("heading", { name: heading })).toBeVisible();
    }
    await expect(page.locator(".partner-page-steps > li")).toHaveCount(10);
    await expect(page.locator(".partner-stories")).toBeHidden();
    await expect(page.getByText(/No approved EquineVital partner stories or current partner count/)).toBeVisible();
    await expect(page.getByText(/income is never guaranteed/i)).toBeVisible();
  });

  test("every visitor-facing LifeWave action uses Joanna's verified route", async ({ page }) => {
    await page.goto("/professional-partner/");
    const links = page.locator('a[href*="lifewave.com"]');
    expect(await links.count()).toBeGreaterThan(0);
    for (const link of await links.all()) await expect(link).toHaveAttribute("href", "https://lifewave.com/joannawhittaker/store/products");
  });

  for (const width of [320, 375, 390, 430, 768, 1024, 1280, 1440]) {
    test(`has no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: width < 600 ? 760 : 900 });
      const errors = collectConsoleErrors(page);
      await page.goto("/professional-partner/");
      await assertNoHorizontalOverflow(page);
      expect(errors).toEqual([]);
    });
  }

  test("keeps the official plan local and respects reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/professional-partner/");
    await expect(page.locator(".partner-page-document iframe")).toHaveAttribute("src", /assets\/partner\/lifewave-compensation-plan-us-r01\.pdf#page=4/);
    await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto");
  });
});
