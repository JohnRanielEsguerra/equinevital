const { test, expect } = require("@playwright/test");
const { collectConsoleErrors, assertNoHorizontalOverflow } = require("./helpers");

test("homepage loads its primary content without browser errors", async ({ page, isMobile }) => {
  const errors = collectConsoleErrors(page);
  const response = await page.goto("/");
  expect(response?.ok()).toBeTruthy();
  await expect(page).toHaveTitle(/EquineVital/i);
  await expect(page.getByRole("heading", { level: 1, name: /Helping Horses and Riders/ })).toBeVisible();
  if (isMobile) await expect(page.getByRole("button", { name: "Open menu" })).toBeVisible();
  else await expect(page.getByRole("navigation", { name: "Primary" })).toBeVisible();
  await expect(page.getByRole("main")).toHaveCount(1);
  for (const id of ["products", "science", "testimonials", "faq", "contact"]) {
    await expect(page.locator(`#${id}`), `${id} section`).toBeAttached();
  }
  expect(errors).toEqual([]);
  await assertNoHorizontalOverflow(page);
});
