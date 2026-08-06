const { test, expect } = require("@playwright/test");
const { assertNoHorizontalOverflow } = require("./helpers");

async function waitForVideoGuides(page) {
  await page.route("https://player.vimeo.com/**", (route) => route.fulfill({
    contentType: "text/html",
    body: "<!doctype html><title>Mock verified Vimeo player</title>"
  }));
  await page.goto("/");
  const section = page.locator(".video-guides");
  await expect(section).toBeVisible();
  await expect(section.getByRole("button", { name: /Watch Video/ })).toHaveCount(2);
  return section;
}

test("every verified video opens and closes the reusable modal", async ({ page }) => {
  const section = await waitForVideoGuides(page);
  await expect(section).not.toContainText("Coming Soon");
  const buttons = section.getByRole("button", { name: /Watch Video/ });
  const modal = page.locator("#video-modal");
  const iframe = modal.locator("iframe");

  for (let index = 0; index < await buttons.count(); index += 1) {
    const button = buttons.nth(index);
    const provider = await button.getAttribute("data-video-provider");
    const id = await button.getAttribute("data-video-id");
    const title = await button.getAttribute("data-video-title");
    expect(provider).toBe("vimeo");
    expect(id).toMatch(/^\d{6,12}$/);
    expect(title).toBeTruthy();
    await button.click();
    await expect(modal).toBeVisible();
    await expect(modal.locator("#video-modal-title")).toHaveText(title);
    await expect(iframe).toHaveAttribute("src", new RegExp(`player\\.vimeo\\.com/video/${id}`));
    const closeButton = modal.getByRole("button", { name: "Close video" });
    await closeButton.focus();
    await expect(closeButton).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(iframe).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(closeButton).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(modal).toBeHidden();
    await expect(iframe).toHaveAttribute("src", "");
    await expect(button).toBeFocused();
  }
});

test("backdrop closes the modal, stops playback, and restores focus", async ({ page }) => {
  const section = await waitForVideoGuides(page);
  const button = section.getByRole("button", { name: /Watch Video/ }).first();
  await button.click();
  const modal = page.locator("#video-modal");
  await modal.locator(".video-modal__backdrop").click({ position: { x: 2, y: 2 } });
  await expect(modal).toBeHidden();
  await expect(modal.locator("iframe")).toHaveAttribute("src", "");
  await expect(button).toBeFocused();
});

test("invalid and duplicate video records are not rendered", async ({ page }) => {
  await page.route("**/data/video-guides.json", (route) => route.fulfill({
    contentType: "application/json",
    body: JSON.stringify([
      { title: "Valid", provider: "vimeo", videoId: "447980354", publicUrl: "https://vimeo.com/447980354", source: "LifeWave", category: "Education", duration: "4:11", description: "Valid educational overview.", thumbnail: "assets/videos/447980354-thumbnail.jpg" },
      { title: "Duplicate", provider: "vimeo", videoId: "447980354", publicUrl: "https://vimeo.com/447980354", source: "Other", category: "Education", duration: "4:11", description: "Duplicate.", thumbnail: "assets/videos/447980354-thumbnail.jpg" },
      { title: "Fake", provider: "vimeo", videoId: "not-an-id", publicUrl: "#", source: "Unknown", category: "Fake", duration: "0:00", description: "Invalid.", thumbnail: "assets/videos/fake.jpg" }
    ])
  }));
  await page.goto("/");
  await expect(page.locator(".video-guide")).toHaveCount(1);
  await expect(page.locator("[data-video-id='447980354']")).toHaveCount(1);
  await expect(page.locator("body")).not.toContainText("Fake");
});

for (const width of [320, 375, 768, 1024, 1440]) {
  test(`video modal fits without horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width <= 375 ? 700 : 900 });
    const section = await waitForVideoGuides(page);
    await section.getByRole("button", { name: /Watch Video/ }).first().click();
    const panel = page.locator(".video-modal__panel");
    const box = await panel.boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    expect(box.y).toBeGreaterThanOrEqual(0);
    await assertNoHorizontalOverflow(page);
    await page.keyboard.press("Escape");
  });
}
