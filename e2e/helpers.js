const { expect } = require("@playwright/test");

function collectConsoleErrors(page) {
  const errors = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`console: ${message.text()}`);
  });
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  return errors;
}

async function assertNoHorizontalOverflow(page) {
  const dimensions = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    offenders: [...document.querySelectorAll("body *")]
      .map((element) => {
        const box = element.getBoundingClientRect();
        return {
          element: `${element.tagName.toLowerCase()}${element.id ? `#${element.id}` : ""}${element.classList.length ? `.${[...element.classList].join(".")}` : ""}`,
          parent: `${element.parentElement?.tagName.toLowerCase() || ""}${element.parentElement?.id ? `#${element.parentElement.id}` : ""}${element.parentElement?.classList.length ? `.${[...element.parentElement.classList].join(".")}` : ""}`,
          text: element.textContent.trim().slice(0, 40),
          left: Math.round(box.left),
          right: Math.round(box.right)
        };
      })
      .filter(({ left, right }) => (left < -1 && left > -100) || right > document.documentElement.clientWidth + 1)
      .slice(0, 8),
    internalOverflow: [...document.querySelectorAll("body *")]
      .filter((element) => element.scrollWidth > element.clientWidth + 1 && element.clientWidth > 0)
      .map((element) => ({
        element: `${element.tagName.toLowerCase()}${element.id ? `#${element.id}` : ""}${element.classList.length ? `.${[...element.classList].join(".")}` : ""}`,
        scrollWidth: element.scrollWidth,
        clientWidth: element.clientWidth
      }))
      .slice(0, 8)
  }));
  expect(dimensions.scrollWidth, `page width ${dimensions.scrollWidth}px exceeds viewport ${dimensions.clientWidth}px; offenders: ${JSON.stringify(dimensions.offenders)}; internal: ${JSON.stringify(dimensions.internalOverflow)}`).toBeLessThanOrEqual(dimensions.clientWidth + 1);
}

async function assertImagesLoaded(page, scope = "body") {
  const images = page.locator(`${scope} img:visible`);
  await expect.poll(() => images.count()).toBeGreaterThan(0);
  for (const image of await images.all()) {
    if (!await image.evaluate((node) => Boolean(node.closest(".hero-carousel")))) await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((node) => node.complete), { timeout: 15000 }).toBe(true);
  }
  const failures = await images.evaluateAll((nodes) => nodes
    .filter((image) => !image.currentSrc || image.naturalWidth <= 0)
    .map((image) => image.getAttribute("src") || "(empty src)"));
  expect(failures, `broken images: ${failures.join(", ")}`).toEqual([]);
}

async function openResearchModal(page) {
  const opener = page.getByRole("button", { name: "Explore the Research" });
  await opener.click();
  const dialog = page.getByRole("dialog", { name: "Equine Phototherapy Research", exact: true });
  await expect(dialog).toBeVisible();
  return { opener, dialog };
}

async function navigateToSection(page, label, sectionId) {
  const link = page.getByRole("link", { name: label, exact: true }).first();
  await link.click();
  const section = page.locator(`#${sectionId}`);
  await expect(section).toBeInViewport();
  await expect(page).toHaveURL(new RegExp(`#${sectionId}$`));
  return section;
}

async function fillValidContact(page, overrides = {}) {
  const values = {
    name: "Playwright Tester", email: "playwright@example.org",
    phone: "+63 970 123 4567", country: "Philippines",
    role: "Horse Owner", help: "Product Guidance",
    message: "This is a safe mocked Playwright enquiry for user-interface testing.",
    consent: true, ...overrides
  };
  await page.getByLabel(/Full Name/).fill(values.name);
  await page.getByLabel(/Email Address/).fill(values.email);
  await page.getByLabel(/Phone or WhatsApp/).fill(values.phone);
  await page.getByLabel(/Country/).fill(values.country);
  await page.getByLabel(/I Am A/).selectOption({ label: values.role });
  await page.getByLabel(/What Would You Like Help With/).selectOption({ label: values.help });
  await page.getByRole("textbox", { name: "Message *", exact: true }).fill(values.message);
  if (values.consent) await page.getByLabel(/I consent/).check();
  return values;
}

module.exports = {
  collectConsoleErrors, assertNoHorizontalOverflow, assertImagesLoaded,
  openResearchModal, navigateToSection, fillValidContact
};
