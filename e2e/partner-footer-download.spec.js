const { test, expect } = require("@playwright/test");

test("partner route is HTML and never auto-downloads the compensation document", async ({ page, request }) => {
  const downloads = [];
  const pdfRequests = [];
  page.on("download", (download) => downloads.push(download.suggestedFilename()));
  page.on("request", (req) => { if (/\.pdf(?:#|\?|$)/i.test(req.url())) pdfRequests.push(req.url()); });
  const response = await page.goto("/professional-partner/");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("text/html");
  expect(response.headers()["content-disposition"]).toBeUndefined();
  await page.waitForTimeout(5000);
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(500);
  expect(downloads).toEqual([]);
  expect(pdfRequests).toEqual([]);
  const head = await request.head("/professional-partner");
  expect(head.status()).toBe(200);
  expect(head.headers()["content-type"]).toContain("text/html");
  expect(head.headers()["content-disposition"]).toBeUndefined();
});

test("partner footer matches homepage content and responsive structure", async ({ page }) => {
  const snapshots = [];
  for (const route of ["/", "/professional-partner/"]) {
    await page.goto(route);
    snapshots.push(await page.locator(".footer").evaluate((footer) => ({
      classes: footer.className,
      groups: [...footer.querySelectorAll(".footer-group")].map((group) => [...group.querySelectorAll("button span:first-child, .footer-group__panel a")].map((item) => item.textContent.replace(/\s+/g, " ").trim())),
      summary: footer.querySelector(".footer-brand__summary").textContent,
      supporting: footer.querySelector(".footer-brand__supporting").textContent,
      socials: [...footer.querySelectorAll(".footer-socials a")].map((link) => link.href),
      logo: footer.querySelector(".footer-brand__logo").getBoundingClientRect().toJSON()
    })));
  }
  expect(snapshots[1].classes).toBe(snapshots[0].classes);
  expect(snapshots[1].groups).toEqual(snapshots[0].groups);
  expect(snapshots[1].summary).toBe(snapshots[0].summary);
  expect(snapshots[1].supporting).toBe(snapshots[0].supporting);
  expect(snapshots[1].socials).toEqual(snapshots[0].socials);
  expect(snapshots[1].logo.width).toBeCloseTo(snapshots[0].logo.width, 1);
});

test("partner mobile footer accordions and Back to Top remain functional", async ({ page, isMobile }) => {
  test.skip(!isMobile, "mobile footer behavior");
  await page.goto("/professional-partner/");
  const toggles = page.locator(".footer-group__toggle");
  await expect(toggles.first()).toHaveAttribute("aria-expanded", "false");
  await toggles.first().click();
  await expect(toggles.first()).toHaveAttribute("aria-expanded", "true");
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight / 2));
  await expect(page.locator(".back-to-top")).toHaveClass(/is-visible/);
});
