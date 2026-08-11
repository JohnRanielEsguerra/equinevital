// Vercel injects production configuration through process.env. Loading dotenv is
// useful only for local development and must never participate in production.
if (process.env.NODE_ENV !== "production") require("dotenv").config({ quiet: true });
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const net = require("node:net");
const nodemailer = require("nodemailer");
const { validateContact } = require("./contact-validation.js");

const root = __dirname;
const port = Number(process.env.PORT || 4173);
const types = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml",
  ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".pdf": "application/pdf"
};
const STORE_MAX_ENTRIES = 5000;
const CLEANUP_INTERVAL_MS = 60 * 1000;
const SECURITY_HEADERS = Object.freeze({
  "Content-Security-Policy": [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "frame-src 'self' https://player.vimeo.com https://www.youtube-nocookie.com",
    "form-action 'self'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'"
  ].join("; "),
  "Cross-Origin-Opener-Policy": "same-origin",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY"
});

class ExpiringStore {
  constructor(maxEntries = STORE_MAX_ENTRIES, cleanupIntervalMs = CLEANUP_INTERVAL_MS) {
    this.entries = new Map();
    this.maxEntries = maxEntries;
    this.cleanupIntervalMs = cleanupIntervalMs;
    this.nextCleanup = 0;
  }

  cleanup(now = Date.now(), force = false) {
    if (!force && now < this.nextCleanup && this.entries.size <= this.maxEntries) return;
    for (const [key, entry] of this.entries) if (entry.expiresAt <= now) this.entries.delete(key);
    while (this.entries.size > this.maxEntries) this.entries.delete(this.entries.keys().next().value);
    this.nextCleanup = now + this.cleanupIntervalMs;
  }

  get(key, now = Date.now()) {
    this.cleanup(now);
    const entry = this.entries.get(key);
    if (!entry || entry.expiresAt <= now) {
      if (entry) this.entries.delete(key);
      return undefined;
    }
    return entry.value;
  }

  set(key, value, expiresAt, now = Date.now()) {
    this.cleanup(now);
    if (this.entries.has(key)) this.entries.delete(key);
    this.entries.set(key, { value, expiresAt });
    this.cleanup(now, this.entries.size > this.maxEntries);
  }

  get size() {
    return this.entries.size;
  }
}

function json(response, status, body, requestId) {
  response.writeHead(status, {
    ...SECURITY_HEADERS,
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Request-Id": requestId
  });
  response.end(JSON.stringify(body));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function allowAttempt(store, key, maximum, windowMs, now = Date.now()) {
  const attempts = (store.get(key, now) || []).filter((time) => now - time < windowMs);
  if (attempts.length >= maximum) return false;
  attempts.push(now);
  store.set(key, attempts, now + windowMs, now);
  return true;
}

function trustProxyEnabled() {
  return process.env.VERCEL === "1" ||
    String(process.env.TRUST_PROXY || "").trim().toLowerCase() === "true";
}

function forwardedValues(header) {
  const values = String(header || "").split(",").map((value) => value.trim()).filter(Boolean);
  return values.length > 0 && values.length <= 20 ? values : [];
}

function clientIp(request) {
  if (trustProxyEnabled()) {
    const headers = request?.headers || {};
    const forwardedIp = forwardedValues(headers["x-forwarded-for"]).find((value) => net.isIP(value));
    if (forwardedIp) return forwardedIp;
    const realIp = forwardedValues(headers["x-real-ip"]).find((value) => net.isIP(value));
    if (realIp) return realIp;
  }
  const socketIp = request?.socket?.remoteAddress;
  if (socketIp && net.isIP(socketIp)) return socketIp;
  const connectionIp = request?.connection?.remoteAddress;
  if (connectionIp && net.isIP(connectionIp)) return connectionIp;
  return "unknown";
}

function requestProtocol(request) {
  if (trustProxyEnabled()) {
    const forwarded = forwardedValues(request.headers["x-forwarded-proto"]);
    if (forwarded.length === 1 && ["http", "https"].includes(forwarded[0].toLowerCase())) return forwarded[0].toLowerCase();
  }
  return request?.socket?.encrypted || request?.connection?.encrypted ? "https" : "http";
}

function originAllowed(request) {
  const origin = request.headers.origin;
  if (!origin) return true;
  const allowed = new Set(String(process.env.CONTACT_ALLOWED_ORIGINS || "").split(",").map((item) => item.trim()).filter(Boolean));
  try {
    return new URL(origin).host === request.headers.host || allowed.has(origin);
  } catch {
    return false;
  }
}

const SMTP_ENV_NAMES = Object.freeze([
  "SMTP_HOST", "SMTP_PORT", "SMTP_SECURE", "SMTP_USER", "SMTP_PASS",
  "CONTACT_TO_EMAIL", "CONTACT_FROM_EMAIL"
]);

function smtpEnvironmentPresence() {
  return Object.fromEntries(SMTP_ENV_NAMES.map((name) => [name, Boolean(process.env[name])]));
}

function smtpConfig() {
  const presence = smtpEnvironmentPresence();
  const port = Number(String(process.env.SMTP_PORT || "").trim());
  const secureValue = String(process.env.SMTP_SECURE || "").trim().toLowerCase();
  const valid = Object.values(presence).every(Boolean) &&
    Number.isInteger(port) && port > 0 && port <= 65535 &&
    ["true", "false"].includes(secureValue);
  return {
    valid,
    presence,
    transport: {
      host: String(process.env.SMTP_HOST || "").trim(),
      port,
      secure: secureValue === "true",
      auth: {
        user: String(process.env.SMTP_USER || "").trim(),
        // Keep the password byte-for-byte as configured; never trim or log it.
        pass: process.env.SMTP_PASS
      }
    },
    from: String(process.env.CONTACT_FROM_EMAIL || "").trim(),
    to: String(process.env.CONTACT_TO_EMAIL || "").trim()
  };
}

function emailConfigured() {
  return smtpConfig().valid;
}

function contactLog(level, requestId, code, details = {}) {
  // Diagnostics are deliberately fail-closed: logging must never affect delivery.
  try {
    const method = typeof console[level] === "function" ? console[level] : console.log;
    if (typeof method !== "function") return;
    method.call(console, JSON.stringify({ timestamp: new Date().toISOString(), requestId, code, ...details }));
  } catch {
    // Never throw from observability code.
  }
}

function sanitizeDiagnosticText(value, fallback) {
  let message;
  try { message = String(value || fallback); } catch { message = fallback; }
  message = message.replace(/[\r\n\t]+/g, " ").slice(0, 500);
  for (const name of SMTP_ENV_NAMES) {
    const value = process.env[name];
    if (value) message = message.split(value).join(`[${name}_REDACTED]`);
  }
  return message
    .replace(/(auth(?:entication)?|password|pass|credential|token)\s*[:=]\s*[^\s,;]+/gi, "$1=[REDACTED]")
    .replace(/(?:user|username)\s*[:=]\s*[^\s,;]+/gi, "user=[REDACTED]");
}

function safeErrorProperty(error, property) {
  try { return error && error[property] || null; } catch { return null; }
}

function safeErrorDetails(error) {
  const stack = safeErrorProperty(error, "stack");
  const stackLocation = stack && String(stack).split(/\r?\n/).slice(1).find((line) => line.trim().startsWith("at "));
  return {
    name: safeErrorProperty(error, "name"),
    code: safeErrorProperty(error, "code"),
    command: safeErrorProperty(error, "command"),
    responseCode: safeErrorProperty(error, "responseCode"),
    message: sanitizeDiagnosticText(safeErrorProperty(error, "message"), "Contact delivery failed"),
    stackLocation: stackLocation ? sanitizeDiagnosticText(stackLocation.trim(), "unavailable") : null
  };
}

async function readJsonBody(request) {
  const declaredLength = Number(request.headers["content-length"] || 0);
  if (declaredLength > 20 * 1024) throw Object.assign(new Error("Body too large"), { status: 413 });
  let raw = "";
  for await (const chunk of request) {
    raw += chunk;
    if (Buffer.byteLength(raw) > 20 * 1024) throw Object.assign(new Error("Body too large"), { status: 413 });
  }
  try {
    return JSON.parse(raw || "{}");
  } catch {
    throw Object.assign(new Error("Invalid JSON"), { status: 400 });
  }
}

function buildEmail(value, submittedAt, requestId = "Not available") {
  const fields = [
    ["Name", value.fullName],
    ["Email", value.email],
    ["Phone or WhatsApp", value.phone || "Not provided"],
    ["Country", value.country],
    ["I Am A", value.visitorType],
    ["What Would You Like Help With?", value.helpTopic],
    ...(value.product ? [["Product", value.product]] : []),
    ...(value.selectedArea ? [["Selected Area", value.selectedArea]] : []),
    ...(value.subject ? [["Enquiry Subject", value.subject]] : []),
    ...(value.productAudience ? [["Product Audience", value.productAudience]] : []),
    ["Message", value.message],
    ["Consent", "Confirmed"],
    ["Submission Time", submittedAt],
    ["Source", "Submitted via the EquineVital website."],
    ["Request ID", requestId]
  ];
  const text = fields.map(([label, content]) => `${label}:\n${content}`).join("\n\n");
  const html = `<h2>New EquineVital Website Enquiry</h2>${fields.map(([label, content]) => `<p><strong>${escapeHtml(label)}:</strong><br>${escapeHtml(content).replace(/\r?\n/g, "<br>")}</p>`).join("")}`;
  return { text, html };
}

async function deliverEmail(value, requestId) {
  contactLog("info", requestId, "CONTACT_DELIVER_EMAIL_ENTERED");
  const config = smtpConfig();
  if (!config.valid) throw Object.assign(new Error("Contact email is disabled"), { code: "CONTACT_EMAIL_DISABLED" });
  contactLog("info", requestId, "CONTACT_SMTP_CONFIG_VALID");
  const submittedAt = new Date().toISOString();
  const content = buildEmail(value, submittedAt, requestId);
  contactLog("info", requestId, "CONTACT_SMTP_CONNECTING");
  contactLog("info", requestId, "CONTACT_TRANSPORT_CREATE_START");
  const transporter = nodemailer.createTransport(config.transport);
  contactLog("info", requestId, "CONTACT_TRANSPORT_CREATE_SUCCESS");
  contactLog("info", requestId, "CONTACT_SMTP_SEND_ATTEMPT");
  contactLog("info", requestId, "CONTACT_SENDMAIL_START");
  try {
    const result = await transporter.sendMail({
      // Nodemailer supports both a bare address and `Display Name <address>` here.
      from: config.from,
      to: config.to,
      replyTo: value.email,
      subject: value.subject ? `EquineVital Website Enquiry: ${value.subject}` : `New EquineVital enquiry from ${value.fullName}`,
      text: content.text,
      html: content.html
    });
    contactLog("info", requestId, "CONTACT_SENDMAIL_SUCCESS");
    contactLog("info", requestId, "CONTACT_SMTP_SEND_SUCCESS");
    return result;
  } catch (error) {
    contactLog("error", requestId, "CONTACT_SMTP_SEND_FAILED", {
      error: safeErrorDetails(error),
      smtpEnvironment: config.presence
    });
    throw error;
  }
}

async function handleContact(request, response, stores) {
  const requestId = crypto.randomUUID();
  const development = process.env.NODE_ENV !== "production";
  const debug = (message) => { if (development) console.info(`[contact:${requestId}] ${message}`); };
  contactLog("info", requestId, "CONTACT_HANDLER_STARTED");
  try {
    if (request.method !== "POST") return json(response, 405, { ok: false, code: "METHOD_NOT_ALLOWED" }, requestId);
    if (!String(request.headers["content-type"] || "").toLowerCase().startsWith("application/json")) return json(response, 415, { ok: false, code: "UNSUPPORTED_MEDIA_TYPE" }, requestId);
    if (!originAllowed(request)) return json(response, 403, { ok: false, code: "ORIGIN_REJECTED" }, requestId);
    debug("request received");
    const body = await readJsonBody(request);
    const result = validateContact(body);
    if (result.value.honeypot) return json(response, 200, { ok: true, success: true, message: "Your message has been sent successfully." }, requestId);
    if (!result.valid) {
      debug("validation failed; response 400");
      return json(response, 400, { ok: false, code: "CONTACT_VALIDATION_FAILED", fieldErrors: result.fieldErrors }, requestId);
    }
    debug("validation passed");
    contactLog("info", requestId, "CONTACT_REQUEST_VALIDATED");
    contactLog("info", requestId, "CONTACT_EMAIL_CONFIG_CHECK", { smtpEnvironment: smtpEnvironmentPresence() });
    const configured = emailConfigured();
    contactLog("info", requestId, "CONTACT_EMAIL_CONFIG_RESULT", { configured, smtpEnvironment: smtpEnvironmentPresence() });
    if (!configured) {
      debug("CONTACT_EMAIL_DISABLED; provider not called; response 503");
      contactLog("error", requestId, "CONTACT_EMAIL_DISABLED", { smtpEnvironment: smtpEnvironmentPresence() });
      return json(response, 503, { ok: false, code: "CONTACT_UNAVAILABLE", message: "Online form submission is temporarily unavailable. Please use one of our other contact options." }, requestId);
    }

    const ip = clientIp(request);
    const emailKey = crypto.createHash("sha256").update(result.value.email).digest("hex");
    if (!allowAttempt(stores.ipAttempts, ip, 3, 15 * 60 * 1000) || !allowAttempt(stores.emailAttempts, emailKey, 5, 60 * 60 * 1000)) {
      debug("rate limited; response 429");
      return json(response, 429, { ok: false, code: "CONTACT_RATE_LIMITED" }, requestId);
    }
    const duplicateKey = crypto.createHash("sha256").update(JSON.stringify(result.value)).digest("hex");
    const previous = stores.recentSubmissions.get(duplicateKey);
    if (previous && Date.now() - previous < 2 * 60 * 1000) return json(response, 200, { ok: true, success: true, message: "Your message has been sent successfully." }, requestId);

    debug("email provider request started");
    await deliverEmail(result.value, requestId);
    debug("email provider accepted");
    const acceptedAt = Date.now();
    stores.recentSubmissions.set(duplicateKey, acceptedAt, acceptedAt + 2 * 60 * 1000, acceptedAt);
    console.info(JSON.stringify({ timestamp: new Date().toISOString(), requestId, code: "CONTACT_ACCEPTED", emailDomain: result.value.email.split("@")[1] }));
    debug("response 200");
    return json(response, 200, { ok: true, success: true, message: "Your message has been sent successfully." }, requestId);
  } catch (error) {
    const code = error.status === 413 ? "CONTACT_PAYLOAD_TOO_LARGE"
      : error.status === 400 ? "CONTACT_INVALID_JSON"
        : error.name === "AbortError" ? "CONTACT_DELIVERY_TIMEOUT"
          : [
              "CONTACT_EMAIL_DISABLED", "EMAIL_SENDER_NOT_VERIFIED",
              "EMAIL_PROVIDER_AUTHENTICATION_FAILED", "EMAIL_PROVIDER_REJECTED"
            ].includes(error.code) ? error.code
            : "CONTACT_DELIVERY_FAILED";
    const status = error.status || (code === "CONTACT_EMAIL_DISABLED" ? 503 : code === "CONTACT_DELIVERY_TIMEOUT" ? 504 : 502);
    debug(`${code}; provider status ${error.providerStatus || "not-called"}; response ${status}`);
    contactLog("error", requestId, code, {
      error: safeErrorDetails(error),
      smtpEnvironment: smtpEnvironmentPresence()
    });
    const publicCode = code === "CONTACT_EMAIL_DISABLED" ? "CONTACT_UNAVAILABLE"
      : process.env.NODE_ENV === "production" && status >= 500 ? "CONTACT_DELIVERY_FAILED"
        : code;
    const publicMessage = status === 503
      ? "Online form submission is temporarily unavailable. Please use one of our other contact options."
      : "Sorry, your message could not be sent. Please try again.";
    return json(response, status, { ok: false, code: publicCode, message: publicMessage }, requestId);
  }
}

function createContactStores() {
  return {
    ipAttempts: new ExpiringStore(),
    emailAttempts: new ExpiringStore(),
    recentSubmissions: new ExpiringStore()
  };
}

function createServer(options = {}) {
  const stores = createContactStores();
  const staticRoot = path.resolve(options.staticRoot || root);
  const publicFiles = new Set([
    "index.html", "styles.css", "drawer-guidance.css", "navigation.js", "navigation-scroll.js", "footer-controller.js", "shop-links.js",
    "product-data.js", "experiences-data.js", "experiences.js", "faq-search.js", "faq-knowledge.js",
    "contact-validation.js", "script.js", "research-library.js", "contact-form.js", "data/video-guides.json", "data/faqs.json", "data/research-studies.json", "data/placement-guides.json", "data/placement-asset-inventory.json"
  ]);
  return http.createServer(async (request, response) => {
    const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    if (pathname === "/api/contact") return handleContact(request, response, stores);
    if (!["GET", "HEAD"].includes(request.method)) return response.writeHead(405).end("Method not allowed");
    const requested = pathname === "/" ? "index.html"
      : /^\/professional-partner\/?$/.test(pathname) ? "professional-partner/index.html"
      : pathname.replace(/^\/+/, "");
    if (!publicFiles.has(requested) && !requested.startsWith("assets/") && !requested.startsWith("downloads/") && !requested.startsWith("professional-partner/")) {
      return response.writeHead(404).end("Not found");
    }
    const file = path.resolve(staticRoot, requested);
    const relative = path.relative(staticRoot, file);
    if (relative.startsWith("..") || path.isAbsolute(relative) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      return response.writeHead(404).end("Not found");
    }
    const headers = requested === "assets/placement/official/aculife-ifu-AL02IB-UNI1-R01.pdf"
      ? { ...SECURITY_HEADERS, "Content-Security-Policy": "default-src 'self'; frame-ancestors 'self'", "X-Frame-Options": "SAMEORIGIN" }
      : SECURITY_HEADERS;
    response.writeHead(200, {
      ...headers,
      "Content-Type": types[path.extname(file)] || "application/octet-stream",
      "Cache-Control": "no-cache"
    });
    if (request.method === "HEAD") return response.end();
    fs.createReadStream(file).pipe(response);
  });
}

if (require.main === module) createServer().listen(port, () => {
  console.log(`EquineVital: http://localhost:${port}`);
  console.log(emailConfigured()
    ? "Contact email: enabled"
    : "Contact email: disabled — configure .env to enable it");
  console.log("Contact endpoint: /api/contact");
});

module.exports = {
  createServer, createContactStores, handleContact, buildEmail, escapeHtml, allowAttempt, deliverEmail,
  ExpiringStore, clientIp, requestProtocol, emailConfigured, SECURITY_HEADERS
};
