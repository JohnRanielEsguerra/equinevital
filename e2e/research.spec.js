const { test, expect } = require("@playwright/test");
const { openResearchModal, assertImagesLoaded } = require("./helpers");

test("research categories and evidence labels remain clearly separated", async ({ page }) => {
  await page.goto("/#science");
  await expect(page.getByRole("heading", { name: "The Science Behind Phototherapy" })).toBeVisible();
  for (const name of ["Product-Specific Reports", "Independent Equine PBM/Laser Research", "Evidence Limitations"]) {
    await expect(page.getByRole("heading", { name, exact: true }).first()).toBeVisible();
  }
  await expect(page.getByText(/not AcuLife-specific/i).first()).toBeVisible();
  await expect(page.getByText(/Manufacturer-hosted/i).first()).toBeVisible();
  await assertImagesLoaded(page, "#science");
});

test("research modal is accessible, downloadable, and restores focus and scrolling", async ({ page, request }) => {
  await page.goto("/#science");
  const { opener, dialog } = await openResearchModal(page);
  await expect(dialog.getByRole("button", { name: "Close research dialog", exact: true })).toBeFocused();
  await expect(page.locator("body")).toHaveClass(/research-open/);
  const href = await dialog.getByRole("link", { name: "Download Research Reference Guide" }).getAttribute("href");
  expect((await request.get(href)).ok()).toBeTruthy();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
  await expect(page.locator("body")).not.toHaveClass(/research-open/);
  await opener.click();
  await dialog.getByRole("button", { name: "Close research dialog", exact: true }).click();
  await expect(dialog).toBeHidden();
});
