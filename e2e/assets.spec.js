const { test, expect } = require("@playwright/test");
const { assertImagesLoaded } = require("./helpers");

test("visible image and source assets load", async ({ page }) => {
  test.setTimeout(90000);
  await page.goto("/");
  await assertImagesLoaded(page);
  const emptySources = await page.locator("source").evaluateAll((nodes) => nodes.filter((node) => !node.src && !node.srcset).length);
  expect(emptySources).toBe(0);
});

test("unique same-origin links and downloads do not return server errors", async ({ page, request, baseURL }) => {
  await page.goto("/");
  const origin = new URL(baseURL).origin;
  const hrefs = await page.locator("a[href]").evaluateAll((links) => [...new Set(links.map((link) => link.href))]);
  const internal = hrefs.filter((href) => {
    const url = new URL(href);
    return url.origin === origin && url.pathname !== "/" && !url.hash;
  });
  for (const href of internal) {
    const response = await request.get(href);
    expect(response.status(), `${href} returned ${response.status()}`).toBeLessThan(400);
  }
});
