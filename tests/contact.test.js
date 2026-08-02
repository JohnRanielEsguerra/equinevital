const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const nodemailer = require("nodemailer");
const { validateContact } = require("../contact-validation.js");
const {
  createServer, buildEmail, ExpiringStore, allowAttempt,
  clientIp, requestProtocol, deliverEmail
} = require("../server.js");
const vercelContactHandler = require("../api/contact.js");

const valid = {
  fullName: "Maria Santos",
  email: "maria.santos@example.org",
  phone: "+63 970 123 4567",
  country: "Philippines",
  visitorType: "Horse Owner",
  helpTopic: "Product Guidance",
  message: "I would like more information about your horse wellness products.",
  consent: true,
  honeypot: ""
};

function request(server, body, headers = {}) {
  const address = server.address();
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify(body);
    const req = http.request({
      hostname: "127.0.0.1", port: address.port, path: "/api/contact", method: "POST",
      headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(payload), ...headers }
    }, (response) => {
      let raw = "";
      response.on("data", (chunk) => { raw += chunk; });
      response.on("end", () => resolve({ status: response.statusCode, body: JSON.parse(raw), headers: response.headers }));
    });
    req.on("error", reject);
    req.end(payload);
  });
}

function get(server, path = "/") {
  const address = server.address();
  return new Promise((resolve, reject) => {
    http.get({ hostname: "127.0.0.1", port: address.port, path }, (response) => {
      response.resume();
      response.on("end", () => resolve({ status: response.statusCode, headers: response.headers }));
    }).on("error", reject);
  });
}

function rawRequest(server, { method = "POST", body = "", headers = {} } = {}) {
  const address = server.address();
  return new Promise((resolve, reject) => {
    const req = http.request({
      hostname: "127.0.0.1", port: address.port, path: "/api/contact", method,
      headers
    }, (response) => {
      let raw = "";
      response.on("data", (chunk) => { raw += chunk; });
      response.on("end", () => resolve({ status: response.statusCode, body: JSON.parse(raw) }));
    });
    req.on("error", reject);
    req.end(body);
  });
}

test("shared contact validation enforces every field purpose", () => {
  assert.equal(validateContact(valid).valid, true);
  for (const fullName of ["123456", "<script>alert(1)</script>", "https://example.com", "@@@@"]) {
    assert.ok(validateContact({ ...valid, fullName }).fieldErrors.fullName);
  }
  for (const email of ["user", "user@", "@example.com", "user example@example.com", "example@example.com"]) {
    assert.ok(validateContact({ ...valid, email }).fieldErrors.email);
  }
  for (const phone of ["+63 970 828 4526", "09708284526", "+44 20 7946 0958"]) {
    assert.equal(validateContact({ ...valid, phone }).fieldErrors.phone, undefined);
  }
  for (const phone of ["abcdefg", "123", "+12345678901234567890"]) assert.ok(validateContact({ ...valid, phone }).fieldErrors.phone);
  for (const country of ["Philippines", "United Kingdom", "Côte d’Ivoire"]) assert.equal(validateContact({ ...valid, country }).fieldErrors.country, undefined);
  for (const country of ["12345", "https://country.example", "<script>"]) assert.ok(validateContact({ ...valid, country }).fieldErrors.country);
  for (const message of ["", "Hi", "https://example.com", "aaaaaaaaaa", "x".repeat(2001)]) assert.ok(validateContact({ ...valid, message }).fieldErrors.message);
  assert.ok(validateContact({ ...valid, visitorType: "Injected option" }).fieldErrors.visitorType);
  assert.ok(validateContact({ ...valid, helpTopic: "Injected option" }).fieldErrors.helpTopic);
  assert.ok(validateContact({ ...valid, consent: false }).fieldErrors.consent);
  const context = {
    product: "IceWave",
    selectedArea: "Shoulder and upper back",
    subject: "Placement guidance",
    productAudience: "Riders and horses"
  };
  const normalized = validateContact({ ...valid, ...context });
  assert.equal(normalized.valid, true);
  assert.deepEqual(
    Object.fromEntries(Object.keys(context).map((key) => [key, normalized.value[key]])),
    context
  );
  for (const key of Object.keys(context)) {
    assert.ok(validateContact({ ...valid, [key]: "<script>alert(1)</script>" }).fieldErrors[key]);
  }
  assert.ok(validateContact({ ...valid, product: "x".repeat(81) }).fieldErrors.product);
});

test("email templates contain plain and escaped HTML forms", () => {
  const contact = validateContact({ ...valid, product: "IceWave", selectedArea: "Shoulder" }).value;
  const email = buildEmail(contact, "2026-07-27T00:00:00.000Z", "request-test-1");
  assert.match(email.text, /Name:\nMaria Santos/);
  assert.match(email.text, /Consent:\nConfirmed/);
  assert.match(email.html, /New EquineVital Website Enquiry/);
  assert.match(email.html, /Submitted via the EquineVital website\./);
  assert.match(email.text, /Request ID:\nrequest-test-1/);
  assert.match(email.text, /Product:\nIceWave/);
  assert.match(email.text, /Selected Area:\nShoulder/);
  assert.doesNotMatch(buildEmail({ ...contact, message: "<b>unsafe</b>" }, "now").html, /<b>unsafe<\/b>/);
});

test("expiring stores remove stale entries and enforce their maximum size", () => {
  const expiring = new ExpiringStore(2, 10);
  expiring.set("first", [0], 5, 0);
  assert.deepEqual(expiring.get("first", 4), [0]);
  assert.equal(expiring.get("first", 5), undefined);
  expiring.set("one", [], 100, 10);
  expiring.set("two", [], 100, 10);
  expiring.set("three", [], 100, 10);
  assert.equal(expiring.size, 2);
  assert.equal(expiring.get("one", 10), undefined);

  const attempts = new ExpiringStore(2, 10);
  assert.equal(allowAttempt(attempts, "visitor", 1, 5, 0), true);
  assert.equal(allowAttempt(attempts, "visitor", 1, 5, 1), false);
  assert.equal(allowAttempt(attempts, "visitor", 1, 5, 5), true);
});

test("forwarding headers are ignored by default and strictly parsed when trusted", () => {
  const originalTrustProxy = process.env.TRUST_PROXY;
  const originalVercel = process.env.VERCEL;
  const request = {
    headers: { "x-forwarded-for": "192.0.2.10, 198.51.100.2", "x-forwarded-proto": "https" },
    socket: { remoteAddress: "127.0.0.1", encrypted: false }
  };
  delete process.env.TRUST_PROXY;
  delete process.env.VERCEL;
  assert.equal(clientIp(request), "127.0.0.1");
  assert.equal(requestProtocol(request), "http");
  process.env.TRUST_PROXY = "true";
  assert.equal(clientIp(request), "192.0.2.10");
  assert.equal(requestProtocol(request), "https");
  request.headers["x-forwarded-for"] = "not-an-ip";
  request.headers["x-forwarded-proto"] = "javascript";
  assert.equal(clientIp(request), "127.0.0.1");
  assert.equal(requestProtocol(request), "http");
  if (originalTrustProxy === undefined) delete process.env.TRUST_PROXY;
  else process.env.TRUST_PROXY = originalTrustProxy;
  if (originalVercel === undefined) delete process.env.VERCEL;
  else process.env.VERCEL = originalVercel;
});

test("clientIp safely resolves trusted headers and nullable Vercel request fields", () => {
  const originalTrustProxy = process.env.TRUST_PROXY;
  const originalVercel = process.env.VERCEL;
  process.env.TRUST_PROXY = "true";
  delete process.env.VERCEL;
  try {
    assert.equal(clientIp({ headers: { "x-forwarded-for": "192.0.2.10" }, socket: null }), "192.0.2.10");
    assert.equal(clientIp({ headers: { "x-forwarded-for": "bad, 198.51.100.4, 203.0.113.5" }, socket: null }), "198.51.100.4");
    assert.equal(clientIp({ headers: { "x-forwarded-for": "bad", "x-real-ip": "203.0.113.8" }, socket: null }), "203.0.113.8");
    assert.equal(clientIp({ headers: {}, socket: { remoteAddress: "127.0.0.1" } }), "127.0.0.1");
    assert.equal(clientIp({ headers: {}, socket: null, connection: { remoteAddress: "2001:db8::1" } }), "2001:db8::1");
    assert.equal(clientIp({ headers: {}, socket: null, connection: null }), "unknown");
    assert.equal(clientIp({}), "unknown");
    assert.equal(clientIp(null), "unknown");
    assert.doesNotThrow(() => clientIp({ headers: null, socket: null, connection: null }));

    process.env.TRUST_PROXY = "false";
    process.env.VERCEL = "1";
    assert.equal(clientIp({ headers: { "x-forwarded-for": "198.51.100.7" }, socket: null }), "198.51.100.7");
  } finally {
    if (originalTrustProxy === undefined) delete process.env.TRUST_PROXY;
    else process.env.TRUST_PROXY = originalTrustProxy;
    if (originalVercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = originalVercel;
  }
});

test("contact API validates, blocks honeypots, rate limits, and checks provider acceptance", async (t) => {
  const originalCreateTransport = nodemailer.createTransport;
  const originalEnv = { ...process.env };
  let providerCalls = 0;
  let providerRequest;
  let rejectDelivery = false;
  nodemailer.createTransport = (transportOptions) => ({ sendMail: async (mailOptions) => {
    providerCalls += 1;
    providerRequest = { transportOptions, mailOptions };
    if (rejectDelivery) throw new Error("Mock SMTP rejection");
    return { messageId: "accepted_test_123" };
  } });
  Object.assign(process.env, {
    SMTP_HOST: "smtp.test.example",
    SMTP_PORT: "587",
    SMTP_SECURE: "false",
    SMTP_USER: "contact@verified.example",
    SMTP_PASS: "test-secret",
    CONTACT_TO_EMAIL: "equinevitalhealth@gmail.com",
    CONTACT_FROM_EMAIL: "EquineVital Website <contact@verified.example>",
    TRUST_PROXY: "true"
  });
  const server = createServer().listen(0);
  t.after(() => {
    server.close();
    nodemailer.createTransport = originalCreateTransport;
    process.env = originalEnv;
  });

  const invalid = await request(server, { ...valid, email: "user@" }, { "X-Forwarded-For": "192.0.2.1" });
  assert.equal(invalid.status, 400);
  assert.equal(invalid.body.code, "CONTACT_VALIDATION_FAILED");

  const bot = await request(server, { ...valid, honeypot: "spam" }, { "X-Forwarded-For": "192.0.2.2" });
  assert.equal(bot.status, 200);
  assert.equal(providerCalls, 0);

  const accepted = await request(server, valid, { "X-Forwarded-For": "192.0.2.3" });
  assert.equal(accepted.status, 200);
  assert.equal(accepted.body.ok, true);
  assert.equal(providerCalls, 1);
  assert.equal(providerRequest.mailOptions.to, "equinevitalhealth@gmail.com");
  assert.equal(providerRequest.mailOptions.replyTo, valid.email);
  assert.equal(providerRequest.mailOptions.from, "EquineVital Website <contact@verified.example>");
  assert.notEqual(providerRequest.mailOptions.from, valid.email);
  assert.deepEqual(providerRequest.transportOptions, {
    host: "smtp.test.example", port: 587, secure: false,
    auth: { user: "contact@verified.example", pass: "test-secret" }
  });

  const requiredSettings = ["SMTP_HOST", "SMTP_PORT", "SMTP_SECURE", "SMTP_USER", "SMTP_PASS", "CONTACT_TO_EMAIL", "CONTACT_FROM_EMAIL"];
  for (const [index, setting] of requiredSettings.entries()) {
    const configuredValue = process.env[setting];
    delete process.env[setting];
    const callsBeforeDisabled = providerCalls;
    const unconfigured = await request(server, valid, { "X-Forwarded-For": `192.0.2.${4 + index}` });
    assert.equal(unconfigured.status, 503);
    assert.equal(unconfigured.body.code, "CONTACT_UNAVAILABLE");
    assert.equal(unconfigured.body.message, "Online form submission is temporarily unavailable. Please use one of our other contact options.");
    assert.equal(providerCalls, callsBeforeDisabled);
    process.env[setting] = configuredValue;
  }

  rejectDelivery = true;
  process.env.NODE_ENV = "production";
  const authRejected = await request(server, { ...valid, email: "auth@valid.example" }, { "X-Forwarded-For": "192.0.2.8" });
  assert.equal(authRejected.status, 502);
  assert.equal(authRejected.body.code, "CONTACT_DELIVERY_FAILED");

  const senderRejected = await request(server, { ...valid, email: "sender@valid.example" }, { "X-Forwarded-For": "192.0.2.9" });
  assert.equal(senderRejected.status, 502);
  assert.equal(senderRejected.body.code, "CONTACT_DELIVERY_FAILED");
  assert.ok(senderRejected.headers["content-security-policy"].includes("script-src 'self'"));
  assert.equal(senderRejected.headers["x-frame-options"], "DENY");
  rejectDelivery = false;

  for (let index = 0; index < 3; index += 1) {
    await request(server, { ...valid, email: `rate${index}@valid.example`, message: `A meaningful rate limit enquiry number ${index}.` }, { "X-Forwarded-For": "192.0.2.10" });
  }
  const limited = await request(server, { ...valid, email: "rate4@valid.example", message: "A meaningful fourth rate limit enquiry." }, { "X-Forwarded-For": "192.0.2.10" });
  assert.equal(limited.status, 429);
  assert.equal(limited.body.code, "CONTACT_RATE_LIMITED");
});

test("SMTP failure diagnostics are useful and redact credentials", async (t) => {
  const originalCreateTransport = nodemailer.createTransport;
  const originalEnv = { ...process.env };
  const originalError = console.error;
  const originalInfo = console.info;
  const logs = [];
  Object.assign(process.env, {
    SMTP_HOST: " smtp.gmail.com ", SMTP_PORT: " 465 ", SMTP_SECURE: " TRUE ",
    SMTP_USER: "owner@example.com", SMTP_PASS: "super-secret-app-password",
    CONTACT_TO_EMAIL: "inbox@example.com",
    CONTACT_FROM_EMAIL: " EquineVital Website <owner@example.com> "
  });
  nodemailer.createTransport = (options) => ({
    sendMail: async (mail) => {
      assert.deepEqual(options, {
        host: "smtp.gmail.com", port: 465, secure: true,
        auth: { user: "owner@example.com", pass: "super-secret-app-password" }
      });
      assert.equal(mail.from, "EquineVital Website <owner@example.com>");
      throw Object.assign(new Error("Authentication failed for super-secret-app-password"), {
        code: "EAUTH", command: "AUTH PLAIN", responseCode: 535
      });
    }
  });
  console.info = () => { throw new Error("simulated logging failure"); };
  console.error = (line) => logs.push(JSON.parse(line));
  t.after(() => {
    nodemailer.createTransport = originalCreateTransport;
    console.error = originalError;
    console.info = originalInfo;
    process.env = originalEnv;
  });

  await assert.rejects(() => deliverEmail(valid, "safe-log-test"), { code: "EAUTH" });
  const failure = logs.find((entry) => entry.code === "CONTACT_SMTP_SEND_FAILED");
  assert.equal(failure.error.name, "Error");
  assert.equal(failure.error.code, "EAUTH");
  assert.equal(failure.error.command, "AUTH PLAIN");
  assert.equal(failure.error.responseCode, 535);
  assert.equal(failure.error.message, "Authentication failed for [SMTP_PASS_REDACTED]");
  assert.match(failure.error.stackLocation, /^at /);
  assert.deepEqual(Object.values(failure.smtpEnvironment), [true, true, true, true, true, true, true]);
  assert.doesNotMatch(JSON.stringify(failure), /super-secret-app-password/);
});

test("spoofed forwarding headers cannot bypass the default IP limit", () => {
  const originalTrustProxy = process.env.TRUST_PROXY;
  const originalVercel = process.env.VERCEL;
  delete process.env.TRUST_PROXY;
  delete process.env.VERCEL;
  const attempts = new ExpiringStore();
  for (let index = 0; index < 3; index += 1) {
    const simulatedRequest = {
      headers: { "x-forwarded-for": `192.0.2.${20 + index}` },
      socket: { remoteAddress: "127.0.0.1" }
    };
    assert.equal(allowAttempt(attempts, clientIp(simulatedRequest), 3, 1000, index), true);
  }
  const fourthRequest = {
    headers: { "x-forwarded-for": "192.0.2.23" },
    socket: { remoteAddress: "127.0.0.1" }
  };
  assert.equal(allowAttempt(attempts, clientIp(fourthRequest), 3, 1000, 3), false);
  if (originalTrustProxy === undefined) delete process.env.TRUST_PROXY;
  else process.env.TRUST_PROXY = originalTrustProxy;
  if (originalVercel === undefined) delete process.env.VERCEL;
  else process.env.VERCEL = originalVercel;
});

test("static pages include the required restrictive security headers", async (t) => {
  const server = createServer().listen(0);
  t.after(() => server.close());
  const response = await get(server);
  assert.equal(response.status, 200);
  assert.match(response.headers["content-security-policy"], /default-src 'self'/);
  assert.match(response.headers["content-security-policy"], /script-src 'self'/);
  assert.match(response.headers["content-security-policy"], /connect-src 'self'/);
  assert.match(response.headers["content-security-policy"], /frame-ancestors 'none'/);
  assert.equal(response.headers["x-content-type-options"], "nosniff");
  assert.equal(response.headers["x-frame-options"], "DENY");
  assert.equal(response.headers["cross-origin-opener-policy"], "same-origin");
  assert.match(response.headers["permissions-policy"], /camera=\(\)/);
});

test("contact endpoint rejects unsupported methods, malformed JSON, and oversized bodies", async (t) => {
  const server = createServer().listen(0);
  t.after(() => server.close());

  const method = await rawRequest(server, { method: "GET" });
  assert.equal(method.status, 405);
  assert.equal(method.body.code, "METHOD_NOT_ALLOWED");

  const malformed = await rawRequest(server, {
    body: "{",
    headers: { "Content-Type": "application/json", "Content-Length": "1" }
  });
  assert.equal(malformed.status, 400);
  assert.equal(malformed.body.code, "CONTACT_INVALID_JSON");

  const oversized = await rawRequest(server, {
    body: JSON.stringify({ message: "x".repeat(21 * 1024) }),
    headers: { "Content-Type": "application/json" }
  });
  assert.equal(oversized.status, 413);
  assert.equal(oversized.body.code, "CONTACT_PAYLOAD_TOO_LARGE");
});

test("static server never exposes configuration or backend source files", async (t) => {
  const server = createServer().listen(0);
  t.after(() => server.close());
  for (const path of ["/.env", "/.env.example", "/server.js", "/package.json", "/api/contact.js"]) {
    assert.equal((await get(server, path)).status, 404, `${path} must not be public`);
  }
});

test("Vercel contact function exports a directly runnable Node handler", async (t) => {
  const server = http.createServer(vercelContactHandler).listen(0);
  t.after(() => server.close());
  const response = await rawRequest(server, { method: "GET" });
  assert.equal(response.status, 405);
  assert.equal(response.body.code, "METHOD_NOT_ALLOWED");
});

test("frontend delivery remains domain-independent and contains no SMTP credentials", () => {
  const fs = require("node:fs");
  const html = fs.readFileSync(require.resolve("../index.html"), "utf8");
  const frontend = ["contact-form.js", "script.js", "index.html"]
    .map((file) => fs.readFileSync(require.resolve(`../${file}`), "utf8")).join("\n");
  assert.match(frontend, /fetch\("\/api\/contact"/);
  assert.doesNotMatch(frontend, /https?:\/\/[^\s"']*vercel\.app/i);
  assert.doesNotMatch(frontend, /SMTP_(?:USER|PASS)|CONTACT_FROM_EMAIL/);
  assert.equal((html.match(/<form\b/g) || []).length, 1);
  assert.match(html, /class="form-honeypot"/);
  assert.match(html, /aria-live="polite"/);
});
