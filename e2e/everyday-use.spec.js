const { test, expect } = require("@playwright/test");
const { assertNoHorizontalOverflow, collectConsoleErrors } = require("./helpers");

const expectedTitles = [
  "Wellness That Fits Their Routine",
  "Support That Moves With You",
  "From Training to Everyday Care",
  "Simple to Wear. Easy to Add to Your Day."
];

test("everyday-use story is complete without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto("/");
  const section = page.locator("#products-in-use");
  await expect(section.locator(".product-use-photo")).toHaveCount(4);
  for (const title of expectedTitles) await expect(section.getByText(title, { exact: true })).toBeVisible();
  await context.close();
});

test("everyday-use actions use the existing product and placement destinations", async ({ page }) => {
  await page.goto("/");
  const section = page.locator("#products-in-use");
  await section.getByRole("link", { name: "Explore Products" }).click();
  await expect(page).toHaveURL(/#products$/);
  await expect(page.locator("#products")).toBeInViewport();
  await section.getByRole("link", { name: /See Placement Guides/ }).click();
  await expect(page).toHaveURL(/#placement$/);
  await expect(page.locator("#placement")).toBeInViewport();
});

for (const viewport of [
  { width: 1920, height: 1080, columns: "editorial" },
  { width: 1440, height: 900, columns: "editorial" },
  { width: 1366, height: 768, columns: "editorial" },
  { width: 1024, height: 768, columns: 2 },
  { width: 768, height: 1024, columns: 2 },
  { width: 430, height: 932, columns: 1 },
  { width: 390, height: 844, columns: 1 },
  { width: 375, height: 812, columns: 1 }
]) {
  test(`everyday-use mosaic is fully visible at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    const errors = collectConsoleErrors(page);
    await page.setViewportSize(viewport);
    await page.goto("/");
    const section = page.locator("#products-in-use");
    const cards = section.locator(".product-use-photo");
    await expect(cards).toHaveCount(4);
    await expect(section.locator("img")).toHaveCount(4);
    expect(await section.locator("img").evaluateAll((images) => images.every((image) => image.naturalWidth > 0 && image.currentSrc.endsWith(".webp")))).toBeTruthy();
    const boxes = await cards.evaluateAll((nodes) => nodes.map((node) => {
      const box = node.getBoundingClientRect();
      return { x: Math.round(box.x), y: Math.round(box.y), width: box.width, height: box.height };
    }));
    expect(boxes.every(({ width, height }) => width > 0 && height >= 180)).toBeTruthy();
    if (viewport.columns === "editorial") {
      expect(boxes[0].height).toBeGreaterThan(boxes[1].height * 1.8);
      expect(boxes[0].width).toBeGreaterThan(boxes[1].width * 1.3);
    } else {
      expect(new Set(boxes.map(({ x }) => x)).size).toBe(viewport.columns);
    }
    await assertNoHorizontalOverflow(page);
    await expect(section.getByRole("link", { name: "Explore Products" })).toHaveAttribute("href", "#products");
    await expect(section.getByRole("link", { name: /See Placement Guides/ })).toHaveAttribute("href", "#placement");
    expect(errors).toEqual([]);
  });
}
