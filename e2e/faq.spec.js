const { test, expect } = require("@playwright/test");

const queries = ["X39", "IceWave", "placement", "where do I place patches", "horse", "equine", "rider", "buy", "order", "partner", "brand partner", "science", "phototherapy", "returns", "commission", "account", "login"];

test("FAQ loads structured answers without a loading dead state", async ({ page }) => {
  await page.goto("/#faq");
  await expect(page.getByRole("heading", { name: "Find an Answer" })).toBeVisible();
  await expect(page.locator(".faq-result")).toHaveCount(42);
  await expect(page.locator("[data-faq-status]")).toHaveText("42 answers");
  await expect(page.locator("#faq")).not.toContainText("Loading answers");
});

test("FAQ categories filter, preserve search, and expose pressed state", async ({ page }) => {
  await page.goto("/#faq");
  const filters = page.getByRole("group", { name: "Filter answers by category" });
  const products = filters.getByRole("button", { name: "Products", exact: true });
  const placement = filters.getByRole("button", { name: "Placement", exact: true });
  const all = filters.getByRole("button", { name: "All", exact: true });
  await products.click();
  await expect(products).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".faq-result")).toHaveCount(7);
  await placement.click();
  await expect(placement).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".faq-result")).toHaveCount(6);
  await page.getByRole("searchbox", { name: "Search questions" }).fill("placement");
  await all.click();
  await expect(all).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("searchbox", { name: "Search questions" })).toHaveValue("placement");
  await expect(page.locator(".faq-result")).not.toHaveCount(0);
});

test("FAQ accordion uses a full-row button with mouse and keyboard", async ({ page }) => {
  await page.goto("/#faq");
  const toggle = page.locator(".faq-result__toggle").first();
  const answer = page.locator(`#${await toggle.getAttribute("aria-controls")}`);
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(answer).toBeHidden();
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(answer).toBeVisible();
  await expect(toggle.locator(".faq-result__icon")).toHaveText("−");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Space");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
});

for (const query of queries) {
  test(`FAQ returns useful results for ${query}`, async ({ page }) => {
    await page.goto("/#faq");
    await page.getByRole("searchbox", { name: "Search questions" }).fill(query);
    await expect(page.locator(".faq-result")).not.toHaveCount(0);
    await expect(page.locator("[data-faq-status]")).toContainText(`for “${query}”`);
  });
}

test("FAQ combines search and category filtering", async ({ page }) => {
  await page.goto("/#faq");
  const search = page.getByRole("searchbox", { name: "Search questions" });
  await search.fill("placement");
  await page.getByRole("button", { name: "Horses", exact: true }).click();
  await expect(page.locator(".faq-result")).not.toHaveCount(0);
  await search.fill("partner");
  await page.getByRole("button", { name: "Partnership", exact: true }).click();
  await expect(page.locator(".faq-result")).not.toHaveCount(0);
});

test("FAQ fallback remains interactive when JSON fails", async ({ page }) => {
  await page.route("**/data/faqs.json", (route) => route.abort());
  await page.goto("/#faq");
  await expect(page.locator(".faq-result")).toHaveCount(7);
  await expect(page.locator("[data-faq-status]")).toHaveText("Common questions");
  const toggle = page.locator(".faq-result__toggle").first();
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#faq")).not.toContainText("Loading answers");
});

test("FAQ controls are not covered by an overlay", async ({ page }) => {
  await page.goto("/#faq");
  for (const selector of ["#faq-search", "[data-faq-category=products]", ".faq-result__toggle"]) {
    const control = page.locator(selector).first();
    await control.scrollIntoViewIfNeeded();
    const hit = await control.evaluate((node) => {
      const rect = node.getBoundingClientRect();
      const target = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
      return target === node || node.contains(target);
    });
    expect(hit).toBe(true);
  }
});
