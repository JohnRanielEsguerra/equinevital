const { test, expect } = require("@playwright/test");

test("FAQ questions open, close, and expose their expanded state", async ({ page }) => {
  await page.goto("/#faq");
  await expect(page.getByRole("heading", { name: "Frequently Asked Questions" })).toBeVisible();
  const question = page.getByText("What is phototherapy?", { exact: true });
  const details = question.locator("..");
  await expect(question).toHaveAttribute("aria-expanded", "false");
  await question.click();
  await expect.poll(() => details.evaluate((element) => element.open)).toBe(true);
  await expect(question).toHaveAttribute("aria-expanded", "true");
  await expect(details.locator("p")).toBeVisible();
  await question.click();
  await expect.poll(() => details.evaluate((element) => element.open)).toBe(false);
  await expect(question).toHaveAttribute("aria-expanded", "false");
});

test("FAQ supports keyboard activation and independent multiple-open behavior", async ({ page }) => {
  await page.goto("/#faq");
  const first = page.getByText("What is AcuLife?", { exact: true });
  const second = page.getByText("What is IceWave?", { exact: true });
  await first.focus();
  await page.keyboard.press("Enter");
  await expect(first).toHaveAttribute("aria-expanded", "true");
  await second.focus();
  await page.keyboard.press("Space");
  await expect(second).toHaveAttribute("aria-expanded", "true");
  await expect(first).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Space");
  await expect(second).toHaveAttribute("aria-expanded", "false");
});
