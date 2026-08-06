const path = require("node:path");
const { test, expect } = require("@playwright/test");
const { assertNoHorizontalOverflow } = require("./helpers");

async function openGoalProduct(page, goal, product) {
  await page.goto("/#products");
  const finder = page.locator(".solution-finder");
  await finder.getByRole("tab", { name: goal, exact: true }).click();
  await finder.locator(".solution-product").filter({ hasText: product }).getByRole("button", { name: "View Product" }).click();
  await expect(page.locator("#product-drawer")).toBeVisible();
}

test("patch modal has four tabs, placement guidance, secure shop route and focus return", async ({ page }) => {
  await openGoalProduct(page, "Performance Routine", "X39");
  const modal = page.locator("#product-drawer");
  await expect(modal.getByRole("heading", { name: /X39/ })).toBeVisible();
  await expect(modal.getByRole("tab")).toHaveCount(4);
  await modal.getByRole("tab", { name: "Placement" }).click();
  await expect(modal.locator(".product-modal-placement img")).toBeVisible();
  await expect(modal.getByRole("button", { name: "Ask About Placement" }).first()).toBeVisible();
  await expect(modal.getByRole("link", { name: /Shop X39/ })).toHaveAttribute("href", /^https:\/\/lifewave\.com\/joannawhittaker\//);
  await page.keyboard.press("Escape");
  await expect(modal).toBeHidden();
  await expect(page.locator(".solution-product").filter({ hasText: "X39" }).getByRole("button", { name: "View Product" })).toBeFocused();
});

test("supplement uses Details and never exposes placement", async ({ page }) => {
  await openGoalProduct(page, "Energy", "Cellergize Morning");
  const modal = page.locator("#product-drawer");
  await expect(modal.getByRole("tab", { name: "Details" })).toBeVisible();
  await expect(modal.getByRole("tab", { name: "Placement" })).toHaveCount(0);
  await modal.getByRole("tab", { name: "How to Use" }).click();
  await expect(modal).toContainText("2 scoops (13 g)");
  await expect(modal).toContainText("480 ml");
});

test("product and placement enquiries retain the existing contact form context", async ({ page }) => {
  await openGoalProduct(page, "Recovery", "IceWave");
  await page.locator("#product-drawer").getByRole("tab", { name: "Placement" }).click();
  await page.locator("#product-drawer").getByRole("button", { name: "Ask About Placement" }).first().click();
  await expect(page.locator("#help")).toHaveValue("Placement Guidance");
  await expect(page.locator("#product-interest")).toHaveValue(/IceWave/);

  await openGoalProduct(page, "Energy", "Cellergize Morning");
  await page.locator("#product-drawer").getByRole("button", { name: "Ask EquineVital" }).click();
  await expect(page.locator("#help")).toHaveValue("Product Guidance");
  await expect(page.locator("#product-interest")).toHaveValue(/Cellergize Morning/);
});

for (const [width, height] of [[320,568],[375,812],[390,844],[430,932],[768,1024],[1024,768],[1280,800],[1440,900]]) {
  test(`product modal remains contained at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await openGoalProduct(page, "Recovery", "IceWave");
    const modal = page.locator("#product-drawer");
    const box = await modal.boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width + 1);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.y + box.height).toBeLessThanOrEqual(height + 1);
    await modal.getByRole("tab", { name: "Placement" }).click();
    await expect(modal.locator(".product-modal-placement")).toBeVisible();
    await assertNoHorizontalOverflow(page);
    await modal.screenshot({ path: path.join("artifacts", "product-modal-responsive", `${width}x${height}.png`) });
  });
}
