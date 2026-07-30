const { test, expect } = require("@playwright/test");
const { assertNoHorizontalOverflow } = require("./helpers");

async function openRoutineSection(page, width, height = 900) {
  await page.setViewportSize({ width, height });
  await page.route("https://player.vimeo.com/**", (route) => route.fulfill({
    contentType: "text/html",
    body: "<!doctype html><title>Mock verified Vimeo player</title>"
  }));
  await page.goto("/");
  const section = page.locator("#horses");
  await section.scrollIntoViewIfNeeded();
  await expect(section.locator(".routine-card")).toHaveCount(6);
  return section;
}

test("desktop routine resources use a compact 7/5 upper grid and full-width videos", async ({ page }) => {
  const section = await openRoutineSection(page, 1440, 1000);
  const routinePanel = section.locator(".routine-guidance-panel");
  const placementPanel = section.locator(".placement-guides-panel");
  const videoPanel = section.locator(".video-guides");
  expect(await section.locator(".routine-card-grid").evaluate((node) => getComputedStyle(node).gridTemplateColumns.split(" ").length)).toBe(3);
  expect(await section.locator(".video-guides__list").evaluate((node) => getComputedStyle(node).gridTemplateColumns.split(" ").length)).toBe(2);
  const [routineBox, placementBox, videoBox] = await Promise.all([
    routinePanel.boundingBox(), placementPanel.boundingBox(), videoPanel.boundingBox()
  ]);
  expect(Math.abs(routineBox.y - placementBox.y)).toBeLessThanOrEqual(2);
  expect(routineBox.width / placementBox.width).toBeGreaterThan(1.3);
  expect(videoBox.y).toBeGreaterThan(routineBox.y + routineBox.height);
  expect(Math.abs(videoBox.x - routineBox.x)).toBeLessThanOrEqual(2);
  expect(Math.abs((videoBox.x + videoBox.width) - (placementBox.x + placementBox.width))).toBeLessThanOrEqual(2);
  await assertNoHorizontalOverflow(page);
});

test("routine cards permanently expose descriptions and product links", async ({ page }) => {
  const section = await openRoutineSection(page, 1440);
  await expect(section.locator(".routine-card__details, .routine-card__trigger")).toHaveCount(0);
  const cards = section.locator(".routine-card");
  await expect(cards.locator(":scope > p")).toHaveCount(6);
  await expect(cards.locator(".routine-recommendation")).toHaveCount(6);
  await expect(cards.first().getByRole("button", { name: "AcuLife®" })).toBeVisible();
  await cards.first().getByRole("button", { name: "AcuLife®" }).click();
  await expect(page.locator("#product-drawer")).toHaveClass(/is-open/);
  await page.keyboard.press("Escape");
});

test("routine resources stack correctly at tablet and mobile widths", async ({ page }) => {
  let section = await openRoutineSection(page, 768);
  expect(await section.locator(".routine-card-grid").evaluate((node) => getComputedStyle(node).gridTemplateColumns.split(" ").length)).toBe(2);
  let routineBox = await section.locator(".routine-guidance-panel").boundingBox();
  let placementBox = await section.locator(".placement-guides-panel").boundingBox();
  expect(placementBox.y).toBeGreaterThan(routineBox.y + routineBox.height);
  await assertNoHorizontalOverflow(page);

  section = await openRoutineSection(page, 375, 760);
  expect(await section.locator(".routine-card-grid").evaluate((node) => getComputedStyle(node).gridTemplateColumns.split(" ").length)).toBe(1);
  expect(await section.locator(".video-guides__list").evaluate((node) => getComputedStyle(node).gridTemplateColumns.split(" ").length)).toBe(1);
  await expect(section.locator(".routine-card > p")).toHaveCount(6);
  await section.getByRole("button", { name: /View Guide/ }).first().click();
  await expect(page.locator("#product-drawer")).toHaveClass(/is-open/);
  await page.keyboard.press("Escape");
  const videoButton = section.getByRole("button", { name: /Watch Video/ }).first();
  await videoButton.click();
  await expect(page.locator("#video-modal-iframe")).toHaveAttribute("src", /447980354/);
  await page.keyboard.press("Escape");
  await expect(videoButton).toBeFocused();
  await assertNoHorizontalOverflow(page);
});
