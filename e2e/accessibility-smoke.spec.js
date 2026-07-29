const { test, expect } = require("@playwright/test");
const { openResearchModal } = require("./helpers");

test("critical accessible names, landmarks, IDs, and heading order are valid", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("main")).toHaveCount(1);
  const unlabeled = await page.locator("input, select, textarea, button").evaluateAll((nodes) => nodes
    .filter((node) => {
      if (node.type === "hidden" || node.closest("[hidden]")) return false;
      return !node.labels?.length && !node.getAttribute("aria-label") && !node.getAttribute("aria-labelledby") && !node.textContent.trim();
    }).map((node) => node.outerHTML.slice(0, 120)));
  expect(unlabeled).toEqual([]);
  const missingAlt = await page.locator("img").evaluateAll((images) => images.filter((image) => !image.hasAttribute("alt")).map((image) => image.src));
  expect(missingAlt).toEqual([]);
  const duplicateIds = await page.evaluate(() => {
    const ids = [...document.querySelectorAll("[id]")].map((node) => node.id);
    return ids.filter((id, index) => ids.indexOf(id) !== index);
  });
  expect(duplicateIds).toEqual([]);
  const levels = await page.locator("h1,h2,h3,h4,h5,h6").evaluateAll((nodes) => nodes.filter((node) => !node.closest("[hidden]")).map((node) => Number(node.tagName[1])));
  expect(levels[0]).toBe(1);
  for (let index = 1; index < levels.length; index += 1) expect(levels[index] - levels[index - 1]).toBeLessThanOrEqual(1);
});

test("skip link and dialogs support keyboard focus without leaking hidden focus", async ({ page }, testInfo) => {
  await page.goto("/");
  const skip = page.getByRole("link", { name: "Skip to content" });
  if (testInfo.project.name.includes("webkit") || testInfo.project.name.includes("safari")) await skip.focus();
  else await page.keyboard.press("Tab");
  await expect(skip).toBeFocused();
  await skip.press("Enter");
  await expect(page.locator("#main")).toBeFocused();
  const { dialog } = await openResearchModal(page);
  await expect(dialog).toHaveAccessibleName("Equine Phototherapy Research");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  expect(await page.evaluate(() => Boolean(document.activeElement?.closest("[hidden]")))).toBe(false);
});
