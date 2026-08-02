const { test, expect } = require("@playwright/test");
const { fillValidContact } = require("./helpers");

test.beforeEach(async ({ page }) => page.goto("/#contact", { waitUntil: "domcontentloaded" }));

test("empty and individually invalid fields show actionable validation", async ({ page }) => {
  await page.getByRole("button", { name: "Send Enquiry" }).click();
  await expect(page.getByRole("alert")).toContainText("Check your enquiry");
  await expect(page.locator('[aria-invalid="true"]')).toHaveCount(7);
  await fillValidContact(page, { name: "123456", email: "user@", phone: "abc", message: "Hi", consent: false });
  await page.getByRole("button", { name: "Send Enquiry" }).click();
  for (const id of ["full-name", "email", "phone", "message", "consent"]) {
    await expect(page.locator(`#${id}`)).toHaveAttribute("aria-invalid", "true");
  }
});

test("mocked success sends expected public fields once, exposes loading, and resets", async ({ page }) => {
  let calls = 0;
  let requestBody;
  let release;
  const gate = new Promise((resolve) => { release = resolve; });
  await page.route("**/api/contact", async (route) => {
    calls += 1;
    requestBody = route.request().postDataJSON();
    await gate;
    await route.fulfill({
      status: 200, contentType: "application/json",
      body: JSON.stringify({ ok: true, code: "EMAIL_SENT", message: "Your enquiry has been sent successfully." })
    });
  });
  await fillValidContact(page);
  await page.getByRole("button", { name: "Send Enquiry" }).click({ noWaitAfter: true });
  await expect(page.locator("#equinevital-contact-form")).toHaveAttribute("aria-busy", "true");
  await expect(page.getByRole("button", { name: "Sending..." })).toBeDisabled();
  await page.locator("#equinevital-contact-form").dispatchEvent("submit");
  release();
  await expect(page.locator("#form-status")).toContainText("Thank you. Your message has been sent.");
  expect(calls).toBe(1);
  expect(requestBody).toMatchObject({
    fullName: "Playwright Tester", email: "playwright@example.org",
    country: "Philippines", visitorType: "Horse Owner",
    helpTopic: "Product Guidance", consent: true, honeypot: ""
  });
  expect(JSON.stringify(requestBody)).not.toMatch(/API_KEY|SMTP|PASSWORD/i);
  await expect(page.getByLabel(/Full Name/)).toHaveValue("");
});

for (const scenario of [
  { name: "server validation", status: 400, code: "CONTACT_VALIDATION_FAILED", fieldErrors: { email: "Enter a valid email address." }, expected: "Check your enquiry" },
  { name: "configuration", status: 503, code: "CONTACT_UNAVAILABLE", message: "Online form submission is temporarily unavailable. Please use one of our other contact options.", expected: "temporarily unavailable" },
  { name: "delivery", status: 502, code: "CONTACT_DELIVERY_FAILED", expected: "email delivery failed" },
  { name: "rate limit", status: 429, code: "CONTACT_RATE_LIMITED", expected: "Too many enquiries" }
]) {
  test(`mocked ${scenario.name} failure is accurate and preserves values`, async ({ page }) => {
    await page.route("**/api/contact", (route) => route.fulfill({
      status: scenario.status, contentType: "application/json",
      body: JSON.stringify({ ok: false, code: scenario.code, message: scenario.message, fieldErrors: scenario.fieldErrors })
    }));
    await fillValidContact(page);
    await page.getByRole("button", { name: "Send Enquiry" }).click();
    await expect(page.locator("#form-status")).toContainText(scenario.expected);
    await expect(page.getByLabel(/Full Name/)).toHaveValue("Playwright Tester");
    await expect(page.getByRole("textbox", { name: "Message *", exact: true })).not.toHaveValue("");
  });
}

test("network failure keeps form data and reports an unavailable server", async ({ page }) => {
  await page.route("**/api/contact", (route) => route.abort("failed"));
  await fillValidContact(page);
  await page.getByRole("button", { name: "Send Enquiry" }).click();
  await expect(page.getByRole("alert")).toContainText(/server is not running|could not be reached/i);
  await expect(page.getByLabel(/Full Name/)).toHaveValue("Playwright Tester");
});

test("browser bundles do not contain server-side secret references", async ({ request }) => {
  for (const file of ["contact-form.js", "script.js", "experiences.js"]) {
    const response = await request.get(`/${file}`);
    expect(response.ok()).toBeTruthy();
    expect(await response.text()).not.toMatch(/SMTP_(?:USER|PASS)|CONTACT_FROM_EMAIL/i);
  }
});
