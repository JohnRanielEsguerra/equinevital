const { test, expect } = require("@playwright/test");
const { assertNoHorizontalOverflow, collectConsoleErrors } = require("./helpers");

test.describe("premium hero carousel", () => {
  test("autoplays every three seconds, wraps, and keeps the partner CTA visible", async ({ page }) => {
    await page.clock.install();
    await page.goto("/");
    const hero = page.locator(".hero-carousel");
    const partner = hero.getByRole("link", { name: "Be Our Partner" });
    await expect(hero.locator(".hero-slide")).toHaveCount(3);
    await expect(hero).toHaveAttribute("data-current-slide", "1");
    await expect(partner).toBeVisible();
    await expect(hero.locator('.hero-carousel__indicator.is-active span')).toHaveCSS('animation-duration', '3s');
    await expect(hero.locator('.hero-slide.is-active')).toHaveCSS('transition-duration', '0.6s');

    for (const expectedSlide of ["2", "3", "1", "2"]) {
      await page.clock.fastForward(3000);
      await expect(hero).toHaveAttribute("data-current-slide", expectedSlide);
      await expect(partner).toBeVisible();
      await expect(hero.locator('.hero-slide.is-active .hero-slide__actions .button--partner')).toBeVisible();
    }
  });

  test("live-like build follows the full fifteen-second sequence", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "One real-time browser verification is sufficient.");
    await page.goto("/");
    const hero = page.locator(".hero-carousel");
    const partner = hero.getByRole("link", { name: "Be Our Partner" });
    await expect(hero).toHaveAttribute("data-current-slide", "1");
    for (const expectedSlide of ["2", "3", "1", "2", "3"]) {
      await page.waitForTimeout(3100);
      await expect(hero).toHaveAttribute("data-current-slide", expectedSlide);
      await expect(partner).toBeVisible();
      await expect(hero.locator('.hero-slide.is-active .hero-slide__actions .button--partner')).toBeVisible();
    }
  });

  test("manual controls reset autoplay and hover/focus pause only while active", async ({ page }) => {
    await page.clock.install();
    await page.goto("/");
    const hero = page.locator(".hero-carousel");
    await hero.getByRole("button", { name: "Go to slide 2" }).click();
    await expect(hero).toHaveAttribute("data-current-slide", "2");
    await page.mouse.move(0, 0);
    await page.evaluate(() => document.activeElement?.blur());
    await page.clock.fastForward(1500);
    await expect(hero).toHaveAttribute("data-current-slide", "2");
    await page.clock.fastForward(1700);
    await expect(hero).toHaveAttribute("data-current-slide", "3");

    await hero.hover();
    const hoverSlide = await hero.getAttribute("data-current-slide");
    await page.clock.fastForward(4000);
    await expect(hero).toHaveAttribute("data-current-slide", hoverSlide);
    await page.mouse.move(0, 0);
    await page.clock.fastForward(3000);
    const afterHoverSlide = String((Number(hoverSlide) % 3) + 1);
    await expect(hero).toHaveAttribute("data-current-slide", afterHoverSlide);

    await hero.getByRole("button", { name: "Next hero slide" }).focus();
    const focusSlide = await hero.getAttribute("data-current-slide");
    await page.clock.fastForward(4000);
    await expect(hero).toHaveAttribute("data-current-slide", focusSlide);
    await page.evaluate(() => document.activeElement?.blur());
    await page.clock.fastForward(3000);
    const afterFocusSlide = String((Number(focusSlide) % 3) + 1);
    await expect(hero).toHaveAttribute("data-current-slide", afterFocusSlide);
  });

  test("previous, next, indicators, and mobile swipe remain available", async ({ page, isMobile }) => {
    await page.goto("/");
    const hero = page.locator(".hero-carousel");
    await hero.getByRole("button", { name: "Next hero slide" }).click();
    await expect(hero).toHaveAttribute("data-current-slide", "2");
    await hero.getByRole("button", { name: "Previous hero slide" }).click();
    await expect(hero).toHaveAttribute("data-current-slide", "1");
    await hero.getByRole("button", { name: "Go to slide 3" }).click();
    await expect(hero).toHaveAttribute("data-current-slide", "3");
    if (isMobile) {
      await hero.dispatchEvent("touchstart", { changedTouches: [{ identifier: 1, clientX: 280, clientY: 300 }] });
      await hero.dispatchEvent("touchend", { changedTouches: [{ identifier: 1, clientX: 120, clientY: 304 }] });
      await expect(hero).toHaveAttribute("data-current-slide", "1");
    }
    await assertNoHorizontalOverflow(page);
  });

  test("partner CTA targets and scrolls to the real partnership section", async ({ page }) => {
    await page.goto("/");
    const partner = page.getByRole("link", { name: "Be Our Partner" });
    await expect(partner).toHaveAttribute("href", "#partner");
    await partner.click();
    await expect(page).toHaveURL(/#partner$/);
    await expect(page.locator("#partner")).toBeInViewport();
  });

  test("reduced-motion users retain controls without autoplay", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.clock.install();
    await page.goto("/");
    const hero = page.locator(".hero-carousel");
    await page.clock.fastForward(12000);
    await expect(hero).toHaveAttribute("data-current-slide", "1");
    await expect(hero).toHaveClass(/is-paused/);
    await hero.getByRole("button", { name: "Next hero slide" }).click();
    await expect(hero).toHaveAttribute("data-current-slide", "2");
  });

  for (const width of [320, 375, 390, 430, 768, 1024, 1440]) {
    test(`partner CTA remains accessible without overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: width < 600 ? 844 : 900 });
      const errors = collectConsoleErrors(page);
      await page.goto("/");
      const partner = page.getByRole("link", { name: "Be Our Partner" });
      await expect(partner).toBeVisible();
      await expect(page.locator('.hero-slide.is-active .hero-slide__actions .button--partner')).toHaveCount(1);
      await expect(page.locator('.hero-persistent-actions')).toHaveCount(1);
      const box = await partner.boundingBox();
      expect(box.height).toBeGreaterThanOrEqual(44);
      const buttonHeights = await page.locator('.hero-slide.is-active .hero-slide__actions .button').evaluateAll((buttons) =>
        buttons.map((button) => button.getBoundingClientRect().height)
      );
      expect(buttonHeights).toHaveLength(3);
      expect(Math.max(...buttonHeights) - Math.min(...buttonHeights)).toBeLessThan(1);
      await assertNoHorizontalOverflow(page);
      expect(errors).toEqual([]);
    });
  }
});
