const { test, expect } = require("@playwright/test");
const { assertNoHorizontalOverflow, collectConsoleErrors } = require("./helpers");

const products = [
  ["X39", "X39®", 2, "Apply to clean, dry skin in the morning"],
  ["Aeon", "Y-Age Aeon®", 5, "5 to 7 days per week"],
  ["Carnosine", "Y-Age Carnosine", 5, "1 to 3 days per week"],
  ["Glutathione", "Y-Age Glutathione", 5, "5 to 7 days per week"],
  ["IceWave", "IceWave®", 6, "WHITE PATCH"],
  ["AcuLife", "AcuLife®", 0, "TAN on the horse's LEFT"],
  ["X49", "X49™", 2, "Place one X49 patch"],
  ["Energy Enhancer", "Energy Enhancer®", 6, "WHITE on the RIGHT"],
  ["SP6 Complete", "SP6 Complete®", 3, "Place one patch"],
  ["Alavida", "Alavida®", 2, "Apply one patch each night"]
];
const placementIds = { X39:"x39", Aeon:"aeon", Carnosine:"carnosine", Glutathione:"glutathione", IceWave:"icewave", AcuLife:"aculife", X49:"x49", "Energy Enhancer":"energyEnhancer", "SP6 Complete":"sp6Complete", Alavida:"alavida" };

test("all placement products render their own current guidance and actions", async ({ page }) => {
  const errors = collectConsoleErrors(page);
  await page.goto("/#placement");
  await expect(page.locator("[data-placement-selector] button")).toHaveCount(10);
  for (const [chip, title, markerCount, instruction] of products) {
    await page.locator(`[data-placement-product="${placementIds[chip]}"]`).click();
    const panel = page.locator("[data-placement-preview]");
    await expect(panel.getByRole("heading", { name: title, exact: true })).toBeVisible();
    await expect(panel.locator("[data-placement-point]")).toHaveCount(markerCount);
    if (chip === "AcuLife") await expect(panel.locator("iframe[title*='Official LifeWave AcuLife']")).toBeVisible();
    await expect(panel).toContainText(instruction);
    await expect(panel.getByRole("link", { name: /View (Official Guide|IceWave Instructions)/ })).toHaveAttribute("target", "_blank");
    await expect(panel.getByRole("link", { name: "Ask About Placement" })).toBeVisible();
    await expect(panel.getByRole("button", { name: /View Product/ })).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test("markers, disclosures, contact context, modal and Escape behavior work", async ({ page }) => {
  await page.goto("/#placement");
  const firstMarker = page.locator("[data-placement-point]").first();
  await firstMarker.focus();
  await expect(page.locator("[data-placement-location]")).toContainText("Official LifeWave placement 1");
  await expect(firstMarker).toHaveClass(/is-active/);
  await page.keyboard.press("Escape");
  await expect(firstMarker).not.toHaveClass(/is-active/);
  await page.getByText("Cautions & Important Information", { exact: true }).click();
  await expect(page.locator(".placement-disclosure").last()).toHaveAttribute("open", "");
  await page.getByRole("link", { name: "Ask About Placement" }).click();
  await expect(page.locator("#help")).toHaveValue("Placement Guidance");
  await expect(page.locator("#product-interest")).toHaveValue("X39");
  await page.locator("#placement").scrollIntoViewIfNeeded();
  await page.locator("#placement").getByRole("button", { name: /View Product/ }).click();
  await expect(page.locator("#product-drawer")).toBeVisible();
  await expect(page.locator("#product-drawer-title")).toContainText("X39");
});

for (const viewport of [
  { width: 1440, height: 1000 }, { width: 1280, height: 900 }, { width: 1024, height: 900 },
  { width: 768, height: 1024 }, { width: 430, height: 932 }, { width: 390, height: 844 }, { width: 360, height: 800 }
]) {
  test(`placement layout has no page overflow at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/#placement");
    await page.locator("#placement").scrollIntoViewIfNeeded();
    await expect(page.locator("[data-placement-point]").first()).toBeVisible();
    const featureBox = await page.locator(".placement-feature").boundingBox();
    expect(featureBox.x).toBeGreaterThanOrEqual(0);
    expect(featureBox.x + featureBox.width).toBeLessThanOrEqual(viewport.width + 1);
    for (const chip of Object.keys(placementIds)) {
      await page.locator(`[data-placement-product="${placementIds[chip]}"]`).click();
      if (chip === "AcuLife") await expect(page.locator(".official-ifu iframe")).toBeVisible();
      else await expect(page.locator(".placement-diagram__canvas").first()).toBeVisible();
      const box = await page.locator(".placement-feature").boundingBox();
      expect(box.x + box.width).toBeLessThanOrEqual(viewport.width + 1);
    }
  });
}
