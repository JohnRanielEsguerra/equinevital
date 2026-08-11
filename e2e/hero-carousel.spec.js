const { test, expect } = require("@playwright/test");
const { assertNoHorizontalOverflow, collectConsoleErrors } = require("./helpers");

test.describe("premium hero carousel", () => {
  test("autoplays every six seconds, wraps, and keeps the partner CTA visible", async ({ page }) => {
    await page.clock.install();
    await page.goto("/");
    const hero = page.locator(".hero-carousel");
    const partner = hero.getByRole("link", { name: "Be Our Partner" });
    await expect(hero.locator(".hero-slide")).toHaveCount(3);
    await expect(hero).toHaveAttribute("data-current-slide", "1");
    await expect(partner).toBeVisible();
    await expect(hero.locator('.hero-carousel__indicator.is-active span')).toHaveCSS('animation-duration', '6s');
    await expect(hero.locator('.hero-slide.is-active')).toHaveCSS('transition-duration', '0.6s');

    for (const expectedSlide of ["2", "3", "1", "2"]) {
      await page.clock.fastForward(6000);
      await expect(hero).toHaveAttribute("data-current-slide", expectedSlide);
      await expect(partner).toBeVisible();
      await expect(hero.locator('.hero-slide.is-active .hero-slide__actions .button--partner')).toBeVisible();
    }
  });

  test("live-like build follows the full eighteen-second sequence", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "One real-time browser verification is sufficient.");
    await page.goto("/");
    const hero = page.locator(".hero-carousel");
    const partner = hero.getByRole("link", { name: "Be Our Partner" });
    await expect(hero).toHaveAttribute("data-current-slide", "1");
    for (const expectedSlide of ["2", "3", "1"]) {
      await page.waitForTimeout(6200);
      await expect(hero).toHaveAttribute("data-current-slide", expectedSlide);
      await expect(partner).toBeVisible();
      await expect(hero.locator('.hero-slide.is-active .hero-slide__actions .button--partner')).toBeVisible();
    }
  });

  test("manual controls reset autoplay and pointer or control focus does not stop it", async ({ page }) => {
    await page.clock.install();
    await page.goto("/");
    const hero = page.locator(".hero-carousel");
    await hero.getByRole("button", { name: "Go to slide 2" }).click();
    await expect(hero).toHaveAttribute("data-current-slide", "2");
    await page.mouse.move(0, 0);
    await page.evaluate(() => document.activeElement?.blur());
    await page.clock.fastForward(3000);
    await expect(hero).toHaveAttribute("data-current-slide", "2");
    await page.clock.fastForward(3200);
    await expect(hero).toHaveAttribute("data-current-slide", "3");

    await hero.hover();
    const hoverSlide = await hero.getAttribute("data-current-slide");
    await page.clock.fastForward(6000);
    const afterHoverSlide = String((Number(hoverSlide) % 3) + 1);
    await expect(hero).toHaveAttribute("data-current-slide", afterHoverSlide);

    await hero.getByRole("button", { name: "Next hero slide" }).focus();
    const focusSlide = await hero.getAttribute("data-current-slide");
    await page.clock.fastForward(6000);
    const afterFocusSlide = String((Number(focusSlide) % 3) + 1);
    await expect(hero).toHaveAttribute("data-current-slide", afterFocusSlide);

    for (const controlName of ["Next hero slide", "Previous hero slide", "Go to slide 1"]) {
      await hero.getByRole("button", { name: controlName }).click();
      const manuallySelected = Number(await hero.getAttribute("data-current-slide"));
      await page.clock.fastForward(5800);
      await expect(hero).toHaveAttribute("data-current-slide", String(manuallySelected));
      await page.clock.fastForward(200);
      await expect(hero).toHaveAttribute("data-current-slide", String((manuallySelected % 3) + 1));
    }
  });

  for (const viewport of [
    { width: 375, height: 812 },
    { width: 390, height: 844 }, { width: 430, height: 932 },
    { width: 768, height: 1024 }, { width: 820, height: 1180 },
    { width: 1024, height: 768 }, { width: 1366, height: 768 },
    { width: 1440, height: 900 }, { width: 1920, height: 1080 }
  ]) {
    test(`autoplay uses one six-second controller at ${viewport.width}x${viewport.height}`, async ({ page }) => {
      await page.clock.install();
      await page.setViewportSize(viewport);
      await page.goto("/");
      const hero = page.locator(".hero-carousel");
      await hero.hover();
      for (const expected of ["2", "3", "1"]) {
        await page.clock.fastForward(6000);
        await expect(hero).toHaveAttribute("data-current-slide", expected);
      }
      await hero.getByRole("button", { name: "Next hero slide" }).click();
      const manual = Number(await hero.getAttribute("data-current-slide"));
      await page.clock.fastForward(5800);
      await expect(hero).toHaveAttribute("data-current-slide", String(manual));
      await page.clock.fastForward(200);
      await expect(hero).toHaveAttribute("data-current-slide", String((manual % 3) + 1));
    });
  }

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

  test("visibility changes resume one fresh timer", async ({ page }) => {
    await page.clock.install();
    await page.goto("/");
    const hero = page.locator(".hero-carousel");
    await page.clock.fastForward(3000);
    await page.evaluate(() => {
      Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await page.clock.fastForward(12000);
    await expect(hero).toHaveAttribute("data-current-slide", "1");
    await page.evaluate(() => {
      Object.defineProperty(document, "hidden", { configurable: true, get: () => false });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await page.clock.fastForward(5800);
    await expect(hero).toHaveAttribute("data-current-slide", "1");
    await page.clock.fastForward(200);
    await expect(hero).toHaveAttribute("data-current-slide", "2");
  });

  test("partner CTA targets the professional partner page", async ({ page }) => {
    await page.goto("/");
    const partner = page.getByRole("link", { name: "Be Our Partner" });
    await expect(partner).toHaveAttribute("href", "/professional-partner/");
    await partner.click();
    await expect(page).toHaveURL(/\/professional-partner\/$/);
    await expect(page.getByRole("heading", { level: 1, name: "Bring More Value to Your Equine Business" })).toBeVisible();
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
