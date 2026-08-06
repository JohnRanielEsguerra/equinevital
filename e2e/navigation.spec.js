const { test, expect } = require("@playwright/test");
const { assertNoHorizontalOverflow } = require("./helpers");

const groups = {
  Solutions: [
    ["For Horses", "horses"],
    ["For Riders", "riders"],
    ["Guidance and Support", "resources"]
  ],
  Products: [
    ["All Products", "products"],
    ["Horse Products", "horse-products"],
    ["Rider Products", "rider-products"]
  ],
  Learn: [
    ["Science and Research", "science"],
    ["Trusted Experiences", "testimonials"],
    ["Frequently Asked Questions", "faq"]
  ]
};

async function assertTargetPosition(page, id) {
  let result;
  await expect.poll(async () => {
    result = await page.locator(`#${id}`).evaluate((target) => {
      const header = document.querySelector(".site-header").getBoundingClientRect();
      const box = target.getBoundingClientRect();
      const heading = target.matches("section") ? target.querySelector("h1,h2") : (target.querySelector("h1,h2") || target.closest("section")?.querySelector("h1,h2"));
      const headingBox = heading?.getBoundingClientRect();
      return { targetTop: box.top, headerBottom: header.bottom, targetBottom: box.bottom, headingBottom: headingBox?.bottom || box.bottom };
    });
    return result.targetTop >= result.headerBottom - 2 && result.headingBottom > result.headerBottom;
  }).toBe(true);
  expect(result.headingBottom).toBeGreaterThan(result.headerBottom);
  expect(result.targetTop).toBeGreaterThanOrEqual(result.headerBottom - 2);
}

async function openDesktopGroup(page, name) {
  const button = page.getByRole("navigation", { name: "Primary" }).getByRole("button", { name: new RegExp(`^${name}`) });
  await button.click();
  await expect(button).toHaveAttribute("aria-expanded", "true");
  return button;
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("desktop header, dropdown destinations, sticky offsets, and active states", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop navigation behavior");
  const primary = page.getByRole("navigation", { name: "Primary" });
  await expect(primary).toBeVisible();
  await expect(page.locator(".site-header")).toHaveCSS("position", "sticky");

  await primary.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page).toHaveURL(/#home$/);

  for (const [group, destinations] of Object.entries(groups)) {
    for (const [label, id] of destinations) {
      await openDesktopGroup(page, group);
      const link = primary.getByRole("link", { name: label, exact: true });
      await link.click();
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await assertTargetPosition(page, id);
      await expect(primary.locator(`[data-nav-section="${id}"]`)).toHaveAttribute("aria-current", "location");
      await expect(primary.getByRole("button", { name: new RegExp(`^${group}`) }).locator("..")).toHaveClass(/is-active/);
    }
  }

  await primary.getByRole("link", { name: "Partner", exact: true }).click();
  await expect(page).toHaveURL(/\/professional-partner\/$/);
  await page.goto("/");

  for (const [label, id] of [["Contact", "contact"]]) {
    const link = primary.getByRole("link", { name: label, exact: true });
    await link.click();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    await assertTargetPosition(page, id);
  }
});

test("desktop disclosures support keyboard, Escape, focus-leave, and outside click", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop navigation behavior");
  const primary = page.getByRole("navigation", { name: "Primary" });
  const solutions = primary.getByRole("button", { name: /^Solutions/ });
  await solutions.focus();
  await page.keyboard.press("Enter");
  await expect(solutions).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(solutions).toHaveAttribute("aria-expanded", "false");
  await expect(solutions).toBeFocused();

  await page.keyboard.press("Space");
  await expect(solutions).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Space");
  await expect(solutions).toHaveAttribute("aria-expanded", "false");
  await solutions.focus();
  await page.keyboard.press("ArrowDown");
  await expect(primary.getByRole("link", { name: "For Horses", exact: true })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(primary.getByRole("link", { name: "For Riders", exact: true })).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(primary.getByRole("link", { name: "For Horses", exact: true })).toBeFocused();
  await page.locator("main").click({ position: { x: 5, y: 5 } });
  await expect(solutions).toHaveAttribute("aria-expanded", "false");
});

test("premium desktop styling remains stable, unwrapped, focused, and viewport-contained", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop navigation presentation");
  const primary = page.getByRole("navigation", { name: "Primary" });
  const home = primary.getByRole("link", { name: "Home", exact: true });
  const contact = primary.getByRole("link", { name: "Contact", exact: true });
  const before = await contact.boundingBox();
  await home.hover();
  const after = await contact.boundingBox();
  expect(after).toEqual(before);

  const items = primary.locator(":scope > a, :scope > .nav-disclosure");
  const positions = await items.evaluateAll((nodes) => nodes.map((node) => {
    const box = node.getBoundingClientRect();
    return { top: Math.round(box.top), bottom: Math.round(box.bottom) };
  }));
  const itemTops = positions.map(({ top }) => top);
  expect(Math.max(...itemTops) - Math.min(...itemTops)).toBeLessThanOrEqual(2);

  const solutions = primary.getByRole("button", { name: /^Solutions/ });
  await solutions.focus();
  const focusStyle = await solutions.evaluate((node) => {
    const style = getComputedStyle(node);
    return { width: style.outlineWidth, style: style.outlineStyle, color: style.outlineColor };
  });
  expect(focusStyle.style).not.toBe("none");
  expect(parseFloat(focusStyle.width)).toBeGreaterThanOrEqual(2);

  const chevron = solutions.locator(".nav-chevron");
  const closedTransform = await chevron.evaluate((node) => getComputedStyle(node).transform);
  await solutions.click();
  await expect.poll(() => chevron.evaluate((node) => getComputedStyle(node).transform)).not.toBe(closedTransform);
  const panel = page.locator("#desktop-solutions");
  await expect(panel).toBeVisible();
  const panelBox = await panel.boundingBox();
  const viewport = page.viewportSize();
  expect(panelBox.x).toBeGreaterThanOrEqual(0);
  expect(panelBox.x + panelBox.width).toBeLessThanOrEqual(viewport.width);
  await page.keyboard.press("Escape");
  await expect(solutions).toHaveAttribute("aria-expanded", "false");
  await expect(primary.locator(".nav-chevron")).toHaveCount(3);
});

test("mobile menu and accordions are complete, keyboard safe, and close after navigation", async ({ page, isMobile }) => {
  test.skip(!isMobile, "mobile navigation behavior");
  const toggle = page.locator(".menu-toggle");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
  const mobile = page.getByRole("navigation", { name: "Mobile" });
  await expect(mobile.getByRole("link", { name: "Home", exact: true })).toBeFocused();

  for (const [group, destinations] of Object.entries(groups)) {
    const groupButton = mobile.getByRole("button", { name: new RegExp(`^${group}`) });
    await groupButton.click();
    await expect(groupButton).toHaveAttribute("aria-expanded", "true");
    for (const [label] of destinations) await expect(mobile.getByRole("link", { name: label, exact: true })).toBeVisible();
  }

  await mobile.getByRole("link", { name: "Trusted Experiences", exact: true }).click();
  await expect(page).toHaveURL(/#testimonials$/);
  await assertTargetPosition(page, "testimonials");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");

  await toggle.click();
  await page.keyboard.press("Escape");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toBeFocused();
});

test("navigation anchors resolve uniquely, are visible, and use safe destinations", async ({ page }) => {
  const audit = await page.evaluate(() => {
    const anchors = [...document.querySelectorAll(".site-header a[href]")];
    const internal = anchors.filter((anchor) => anchor.hash && anchor.origin === location.origin && anchor.pathname === location.pathname);
    return {
      missing: internal.filter((anchor) => !document.getElementById(anchor.hash.slice(1))).map((anchor) => anchor.textContent.trim()),
      hiddenTargets: internal.filter((anchor) => {
        const target = document.getElementById(anchor.hash.slice(1));
        return target && getComputedStyle(target).display === "none";
      }).map((anchor) => anchor.hash),
      duplicateIds: [...document.querySelectorAll("[id]")].map((node) => node.id)
        .filter((id, index, ids) => ids.indexOf(id) !== index),
      unsafe: anchors.map((anchor) => anchor.getAttribute("href"))
        .filter((href) => /^javascript:|^http:\/\//i.test(href) || href === "#"),
      shop: anchors.filter((anchor) => anchor.textContent.trim() === "Shop Now")
        .map((anchor) => ({ href: anchor.href, target: anchor.target, rel: anchor.rel }))
    };
  });
  expect(audit.missing).toEqual([]);
  expect(audit.hiddenTargets).toEqual([]);
  expect(audit.duplicateIds).toEqual([]);
  expect(audit.unsafe).toEqual([]);
  expect(audit.shop.length).toBe(2);
  for (const shop of audit.shop) {
    expect(shop.href).toBe("https://lifewave.com/joannawhittaker/store/products");
    expect(shop.target).toBe("_blank");
    expect(shop.rel).toContain("noopener");
    expect(shop.rel).toContain("noreferrer");
  }
});

test("navigation has no horizontal overflow and honors reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const mobile = await page.getByRole("button", { name: /Open menu/i }).isVisible();
  if (mobile) {
    await page.getByRole("button", { name: /Open menu/i }).click();
    const nav = page.getByRole("navigation", { name: "Mobile" });
    await nav.getByRole("button", { name: /^Learn/ }).click();
    await nav.getByRole("link", { name: "Trusted Experiences", exact: true }).click();
  } else {
    await openDesktopGroup(page, "Learn");
    await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Trusted Experiences", exact: true }).click();
  }
  await expect(page).toHaveURL(/#testimonials$/);
  await assertNoHorizontalOverflow(page);
});

test("requested navigation screenshots", async ({ page, browserName, isMobile }, testInfo) => {
  test.skip(browserName !== "chromium", "one rendering engine is sufficient for visual evidence");
  if (isMobile) {
    await page.getByRole("button", { name: /Open menu/i }).click();
    await page.screenshot({ path: testInfo.outputPath("mobile-menu.png"), fullPage: false });
    await page.getByRole("navigation", { name: "Mobile" }).getByRole("button", { name: /^Learn/ }).click();
    await page.screenshot({ path: testInfo.outputPath("mobile-expanded-dropdown.png"), fullPage: false });
    return;
  }
  await page.screenshot({ path: testInfo.outputPath("desktop-closed.png"), fullPage: false });
  for (const group of Object.keys(groups)) {
    await openDesktopGroup(page, group);
    await page.screenshot({ path: testInfo.outputPath(`desktop-${group.toLowerCase()}-dropdown.png`), fullPage: false });
  }
  const learn = page.getByRole("navigation", { name: "Primary" }).getByRole("button", { name: /^Learn/ });
  if (await learn.getAttribute("aria-expanded") !== "true") await openDesktopGroup(page, "Learn");
  await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Trusted Experiences", exact: true }).click();
  await page.screenshot({ path: testInfo.outputPath("testimonials-after-navigation.png"), fullPage: false });
});

test("requested navigation viewport comparisons", async ({ page, browserName }, testInfo) => {
  test.skip(browserName !== "chromium", "Chromium supplies the visual comparison set");
  for (const width of [1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.getByRole("navigation", { name: "Primary" })).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath(`navigation-${width}.png`), fullPage: false });
  }
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.locator(".menu-toggle").click();
  await page.screenshot({ path: testInfo.outputPath("navigation-375.png"), fullPage: false });
});
