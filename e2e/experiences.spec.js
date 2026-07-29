const { test, expect } = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const { assertNoHorizontalOverflow, collectConsoleErrors } = require("./helpers");

test.beforeEach(async ({ page }) => page.goto("/#testimonials"));

test("every public story has a visible, local, successfully loaded image", async ({ page }) => {
  const slides = page.locator(".experience-slide");
  await expect(slides).toHaveCount(18);
  await expect(page.locator(".experience-story__monogram")).toHaveCount(0);
  const records = await slides.evaluateAll((nodes) => nodes.map((slide) => {
    const image = slide.querySelector("img");
    return { src: image.getAttribute("src"), alt: image.alt, visible: image.getBoundingClientRect().width > 0 };
  }));
  for (const record of records) {
    expect(record.src).not.toMatch(/^https?:/);
    expect(record.src).toMatch(/\.(?:jpe?g|webp|avif)$/i);
    expect(record.src).not.toContain("/artwork/");
    expect((await page.request.get(`/${record.src}`)).ok()).toBe(true);
    expect(record.visible).toBe(true);
    expect(record.alt).not.toBe("");
  }
});

test("filters and search are immediately visible and update the carousel", async ({ page }) => {
  const filters = page.locator("#testimonials .experience-filters");
  const search = page.getByLabel("Search experiences");
  const status = page.locator("#experience-status");
  await expect(filters).toBeVisible();
  await expect(search).toBeVisible();
  for (const name of ["All", "Horse Owners", "Professional Riders", "Veterinarians", "Trainers", "Champions", "AcuLife"]) {
    await expect(filters.getByRole("button", { name, exact: true })).toBeVisible();
  }
  await filters.getByRole("button", { name: "Veterinarians" }).click();
  await expect(status).toContainText("3 experiences");
  await expect(page.locator(".experience-slide")).toHaveCount(3);
  await search.fill("Martha");
  await expect(page.locator(".experience-empty")).toBeVisible();
  await expect(status).toContainText("0 experiences");
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.locator(".experience-slide")).toHaveCount(18);
  await expect(search).toHaveValue("");
});

test("previous, next, pagination, and keyboard controls operate accessibly", async ({ page }) => {
  const viewport = page.locator("#experience-grid");
  const previous = page.getByRole("button", { name: "Previous testimonial" });
  const next = page.getByRole("button", { name: "Next testimonial" });
  await expect(previous).toBeDisabled();
  await expect(next).toBeEnabled();
  await next.click();
  await expect(page.locator(".experience-carousel__position")).toHaveText("2 / 18");
  await viewport.press("ArrowRight");
  await expect(page.locator(".experience-carousel__position")).toHaveText("3 / 18");
  await viewport.press("Home");
  await expect(page.locator(".experience-carousel__position")).toHaveText("1 / 18");
  await page.getByRole("button", { name: /Show testimonial 4:/ }).click();
  await expect(page.locator(".experience-carousel__position")).toHaveText("4 / 18");
});

test("pointer swipe advances without making important content hover-dependent", async ({ page, isMobile }) => {
  const viewport = page.locator("#experience-grid");
  const box = await viewport.boundingBox();
  await viewport.dispatchEvent("pointerdown", { pointerId: 7, clientX: box.x + box.width * .75, clientY: box.y + box.height * .2, pointerType: isMobile ? "touch" : "mouse" });
  await viewport.dispatchEvent("pointerup", { pointerId: 7, clientX: box.x + box.width * .25, clientY: box.y + box.height * .2, pointerType: isMobile ? "touch" : "mouse" });
  await expect(page.locator(".experience-carousel__position")).toHaveText("2 / 18");
  const active = page.locator(".experience-slide.is-active");
  await expect(active.locator(".experience-slide__name")).toBeVisible();
  await expect(active.locator(".experience-slide__quote")).toBeVisible();
  if (isMobile) await expect(active.getByRole("button", { name: "Read full experience" })).toBeVisible();
});

test("full experience dialog restores focus and preserves source attribution", async ({ page }) => {
  const trigger = page.locator(".experience-slide.is-active").getByRole("button", { name: "Read full experience" });
  await trigger.click();
  const dialog = page.locator("#experience-dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("heading")).toHaveText("Martha Josey");
  await expect(dialog.getByRole("link", { name: /original public source/i })).toHaveAttribute("href", /^https:\/\//);
  await dialog.getByRole("button", { name: "Close full experience" }).click();
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("image metadata never misidentifies decorative artwork as the author", async ({ page }) => {
  const manifest = JSON.parse(fs.readFileSync(path.resolve(__dirname, "..", "data", "testimonial-image-manifest.json"), "utf8"));
  expect(manifest).toHaveLength(18);
  expect(manifest.filter(({ isPersonSpecific }) => isPersonSpecific)).toHaveLength(1);
  for (const image of manifest) {
    expect(image.src).not.toMatch(/^https?:/);
    expect(fs.existsSync(path.resolve(__dirname, "..", image.src))).toBe(true);
    if (!image.isPersonSpecific) expect(image.alt).not.toMatch(/portrait of/i);
  }
  const labels = page.locator(".experience-slide__image-label");
  await expect(labels.filter({ hasText: "Verified author photograph" })).toHaveCount(1);
  await expect(labels.filter({ hasText: "Representative equestrian imagery" })).toHaveCount(17);
  expect(manifest.every(({ genderMatchingUsed, genderBasis }) => !genderMatchingUsed && genderBasis === "not-used")).toBe(true);
  expect(manifest.every(({ src, type }) => !src.endsWith(".svg") && !src.includes("/artwork/") && !/(?:illustration|artwork)/i.test(type))).toBe(true);
});

test("carousel remains compact, readable, overflow-free, and reduced-motion safe", async ({ page }) => {
  for (const viewport of [{ width: 320, height: 568 }, { width: 390, height: 844 }, { width: 768, height: 1024 }, { width: 1440, height: 900 }]) {
    await page.setViewportSize(viewport);
    await assertNoHorizontalOverflow(page);
    const active = page.locator(".experience-slide.is-active");
    const box = await active.boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(-1);
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.width + 1);
    if (viewport.width < 768) expect(box.height).toBeLessThan(viewport.height * .8);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await page.locator(".experience-carousel__track").evaluate((node) => getComputedStyle(node).transitionDuration)).toBe("0s");
});

test("carousel creates no runtime errors and review-only portrait candidates stay out of production", async ({ page }) => {
  const errors = collectConsoleErrors(page);
  await page.reload();
  await page.getByRole("button", { name: "Next testimonial" }).click();
  expect(errors).toEqual([]);
  const dist = path.resolve(__dirname, "..", "dist");
  expect(fs.existsSync(path.join(dist, "testimonial-portrait-review.html"))).toBe(false);
  expect(fs.existsSync(path.join(dist, "data", "testimonial-image-manifest.json"))).toBe(true);
  expect(fs.existsSync(path.join(dist, "assets", "images", "testimonials", "artwork"))).toBe(false);
});
