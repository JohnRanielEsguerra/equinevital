const { test, expect } = require("@playwright/test");
const { assertNoHorizontalOverflow } = require("./helpers");

test("partner journey presents five clear stages and existing contact CTAs", async ({ page }) => {
  await page.goto("/professional-partner/");
  const section = page.locator("#how-to-join");
  await expect(section.getByRole("heading", { name: "A Simple Way to Get Started" })).toBeVisible();
  const steps = section.locator(".partner-journey__step");
  await expect(steps).toHaveCount(5);
  for (const heading of ["Start the Conversation", "Get Set Up", "Learn the Products", "Start Sharing", "Keep Growing"]) await expect(section.getByRole("heading", { name: heading })).toBeVisible();
  await expect(steps.last().locator(".partner-journey__label")).toHaveText("Ongoing");
  await expect(section.getByRole("link", { name: "Become a Partner" })).toHaveAttribute("href", "/?help=Partnership%20Opportunity#contact");
  await expect(section.getByRole("link", { name: "Talk to Our Team" })).toHaveAttribute("href", "/?help=Partnership%20Opportunity#contact");
});

test("journey reveals once and reduced motion removes transitions", async ({ page }) => {
  await page.goto("/professional-partner/");
  const section = page.locator("#how-to-join");
  await section.scrollIntoViewIfNeeded();
  await expect(section).toHaveClass(/is-revealed/);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(section).toHaveClass(/is-revealed/);
  expect(parseFloat(await section.locator(".partner-journey__step").first().evaluate((node) => getComputedStyle(node).transitionDuration))).toBeLessThan(.001);
});

test("journey stays readable without overflow at requested widths", async ({ page }, testInfo) => {
  for (const viewport of [{ width:1440,height:900 },{ width:1280,height:800 },{ width:1024,height:800 },{ width:768,height:1024 },{ width:390,height:844 }]) {
    await page.setViewportSize(viewport);
    await page.goto("/professional-partner/");
    const section = page.locator("#how-to-join");
    await section.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1600);
    await expect(section.locator(".partner-journey__step")).toHaveCount(5);
    await assertNoHorizontalOverflow(page);
    await section.screenshot({ path: testInfo.outputPath(`partner-journey-${viewport.width}.png`) });
  }
});

test("partner editorial sections use available space without forced viewport heights", async ({ page }) => {
  for (const viewport of [{ width:1440,height:900 },{ width:1280,height:800 },{ width:768,height:1024 },{ width:390,height:844 }]) {
    await page.setViewportSize(viewport);
    await page.goto("/professional-partner/");
    await assertNoHorizontalOverflow(page);
    const hero = await page.locator(".partner-page-hero").boundingBox();
    expect(hero.height).toBeLessThanOrEqual(650);
    for (const selector of [".partner-editorial", ".partner-audience__grid", ".partner-community__grid", ".partner-tools__layout", ".partner-success__layout"]) await expect(page.locator(selector)).toBeVisible();
    const images = page.locator(".partner-page-hero img,.partner-audience img,.partner-community img");
    await expect(images).toHaveCount(3);
    for (let index=0;index<3;index+=1) expect(await images.nth(index).evaluate((image) => image.complete && image.naturalWidth > 0)).toBe(true);
  }
});
