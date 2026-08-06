const { test, expect } = require("@playwright/test");
const { assertImagesLoaded } = require("./helpers");
const path = require("node:path");

test("unified science section presents three compact topics", async ({ page }) => {
  await page.goto("/#science");
  await expect(page.getByRole("heading", { name: "Explore the Science Behind the Products" })).toBeVisible();
  for (const name of ["Phototherapy", "Acupressure", "Light Science"]) await expect(page.getByRole("heading", { name, exact: true }).first()).toBeVisible();
  await expect(page.locator("section#research-library")).toHaveCount(0);
  await assertImagesLoaded(page, "#science");
});

test("research search, product filter, drawer, and PDF viewer work", async ({ page }) => {
  await page.goto("/#science");
  await expect(page.locator("#research-count")).toHaveText("14 studies");
  await page.locator("#research-search").fill("GHK-Cu");
  await expect(page.locator(".study-row")).toHaveCount(2);
  await page.locator("#research-search").fill("");
  await page.locator("#research-product").selectOption({ label: "IceWave" });
  await expect(page.locator(".study-row")).toHaveCount(1);
  const toggle = page.locator(".study-row__toggle").first();
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(".study-drawer").getByText("What Was Studied")).toBeVisible();
  await expect(page.locator("#study-viewer iframe")).toHaveAttribute("src", "about:blank");
  await page.getByRole("button", { name: "View Study" }).click();
  await expect(page.locator("#study-viewer")).toBeVisible();
  await expect(page.getByRole("button", { name: "Close study viewer" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator("#study-viewer")).toBeHidden();
  await expect(page.locator("#study-viewer iframe")).toHaveAttribute("src", "about:blank");
});

test("study type filter, view more, empty state, and viewport width work", async ({ page }) => {
  await page.goto("/#science");
  await expect(page.locator(".study-row")).toHaveCount(6);
  await page.getByRole("button", { name: /View More Studies/ }).click();
  await expect(page.locator(".study-row")).toHaveCount(14);
  await page.locator("#research-evidence").selectOption("pilot");
  await expect(page.locator(".study-row")).toHaveCount(4);
  await page.locator("#research-search").fill("zz-no-study");
  await expect(page.getByText("No matching studies found.")).toBeVisible();
  await page.getByRole("button", { name: "Clear Filters" }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBeTruthy();
});

for (const [width,height] of [[320,568],[375,812],[390,844],[430,932],[768,1024],[1024,768],[1280,800],[1440,900],[1920,1080]]) {
  test(`science layout is readable and contained at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/#science");
    await expect(page.locator("#research-count")).toHaveText("14 studies");
    const audit = await page.evaluate(() => {
      const images = [...document.querySelectorAll(".science-image")].map((item) => item.getBoundingClientRect());
      const heading = document.querySelector("#science-title").getBoundingClientRect();
      const header = document.querySelector(".site-header").getBoundingClientRect();
      const back = document.querySelector(".back-to-top");
      const row = document.querySelector(".study-row__toggle");
      const styles = getComputedStyle(document.querySelector("#science"));
      return {
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        imageHeights: images.map((item) => Math.round(item.height)),
        headingVisible: heading.top >= header.bottom - 2,
        background: styles.backgroundColor,
        rowHeight: row.getBoundingClientRect().height,
        bodyFont: parseFloat(getComputedStyle(row).fontSize),
        backBorder: getComputedStyle(back).borderTopColor,
        backColor: getComputedStyle(back).color
      };
    });
    expect(audit.overflow).toBeFalsy();
    expect(Math.max(...audit.imageHeights) - Math.min(...audit.imageHeights)).toBeLessThanOrEqual(1);
    expect(audit.headingVisible).toBeTruthy();
    expect(audit.background).toBe("rgb(23, 63, 50)");
    expect(audit.rowHeight).toBeGreaterThanOrEqual(68);
    expect(audit.bodyFont).toBeGreaterThanOrEqual(15);
    expect(audit.backBorder).not.toBe("rgba(0, 0, 0, 0)");
    expect(audit.backColor).toBe("rgb(255, 253, 246)");
    await page.locator("#science").screenshot({ path: path.join("artifacts","science-responsive",`${width}x${height}.png`) });
  });
}
