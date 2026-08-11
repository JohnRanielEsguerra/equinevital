const path = require("node:path");
const { test, expect } = require("@playwright/test");
const { assertNoHorizontalOverflow, collectConsoleErrors } = require("./helpers");

for (const viewport of [
  { width: 320, height: 568 }, { width: 360, height: 640 },
  { width: 375, height: 812 }, { width: 390, height: 844 },
  { width: 430, height: 932 }, { width: 768, height: 1024 },
  { width: 820, height: 1180 }, { width: 1024, height: 768 },
  { width: 1280, height: 720 }, { width: 1366, height: 768 },
  { width: 1440, height: 900 }, { width: 1920, height: 1080 }
]) {
  test(`early product journey is contained at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    const errors = collectConsoleErrors(page);
    await page.setViewportSize(viewport);
    await page.goto("/");
    await expect(page.locator("#start-here")).toBeVisible();
    await expect(page.locator("#products-in-use")).toBeVisible();
    await assertNoHorizontalOverflow(page);
    const targets = await page.locator("#start-here button, #products-in-use button").evaluateAll((buttons) =>
      buttons.map((button) => ({ width: button.getBoundingClientRect().width, height: button.getBoundingClientRect().height }))
    );
    expect(targets.every(({ width, height }) => width >= 44 && height >= 44)).toBeTruthy();
    expect(errors).toEqual([]);
  });
}

test("early AcuLife and placement paths open the existing accessible product modal", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const acuLifeTrigger = page.getByRole("button", { name: "See How AcuLife Fits Your Horse" });
  await acuLifeTrigger.click();
  const dialog = page.locator("#product-drawer");
  await expect(dialog).toBeVisible();
  await expect(dialog.locator(".modal-use-gallery figure")).toHaveCount(2);
  await page.keyboard.press("Escape");
  await expect(acuLifeTrigger).toBeFocused();

  await page.getByRole("button", { name: "Open IceWave placement guidance" }).click();
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("tab", { name: "Placement" })).toHaveAttribute("aria-selected", "true");
  await expect(dialog.locator("#product-tab-detail")).toBeVisible();
});

test("placement selector is image-first, audience-specific and keyboard operable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const placement = page.locator("#placement");
  await expect(placement.getByRole("heading", { name: "Find the Right Placement" })).toBeVisible();
  await expect(placement.getByText("Clear guidance first")).toHaveCount(0);
  const x39 = placement.getByRole("option", { name: "X39" });
  await expect(x39).toHaveAttribute("aria-selected", "true");
  await expect(placement.locator("[data-placement-preview] img")).toHaveAttribute("src", "assets/placement/x39/verified-use-method.svg");
  await expect.poll(() => placement.locator("[data-placement-preview] img").evaluate((image) => image.naturalWidth)).toBeGreaterThan(0);
  const zoom = placement.locator("[data-placement-preview-zoom]");
  await zoom.click();
  await expect(zoom).toHaveAttribute("aria-expanded", "true");
  await zoom.press("Escape");
  await expect(zoom).toHaveAttribute("aria-expanded", "false");
  await expect(zoom).toBeFocused();
  const acuLife = placement.getByRole("option", { name: "AcuLife" });
  await acuLife.click();
  await expect(acuLife).toHaveAttribute("aria-selected", "true");
  await expect(placement.locator("[data-placement-preview] .eyebrow")).toHaveText("For horses");
  await expect(placement.locator("[data-placement-preview] img")).toHaveAttribute("src", "assets/products/aculife.webp");
  await acuLife.press("Home");
  await expect(x39).toBeFocused();
  await expect(x39).toHaveAttribute("aria-selected", "true");
  await placement.getByRole("option", { name: "IceWave" }).click();
  await placement.getByRole("button", { name: "View Exact Placement" }).click();
  await expect(page.locator("#product-drawer")).toBeVisible();
  await expect(page.getByRole("tab", { name: "Placement" })).toHaveAttribute("aria-selected", "true");
});

for (const viewport of [{ width: 390, height: 844 }, { width: 430, height: 932 }, { width: 768, height: 1024 }, { width: 1440, height: 900 }]) {
  test(`captures conversion sections at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");
    await page.locator("#start-here").screenshot({ path: path.join("artifacts", "conversion-journey", `start-${viewport.width}x${viewport.height}.png`) });
    await page.locator("#products-in-use").screenshot({ path: path.join("artifacts", "conversion-journey", `use-${viewport.width}x${viewport.height}.png`) });
    await page.locator("#placement").screenshot({ path: path.join("artifacts", "conversion-journey", `placement-${viewport.width}x${viewport.height}.png`) });
  });
}
