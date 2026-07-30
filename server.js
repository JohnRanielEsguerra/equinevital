require("dotenv").config();
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const net = require("node:net");
const { validateContact } = require("./contact-validation.js");

const root = __dirname;
const port = Number(process.env.PORT || 4173);
const types = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml",
  ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg"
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
    "frame-src https://player.vimeo.com https://www.youtube-nocookie.com",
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
  return String(process.env.TRUST_PROXY || "").trim().toLowerCase() === "true";
}

function forwardedValues(header) {
  const values = String(header || "").split(",").map((value) => value.trim()).filter(Boolean);
  return values.length > 0 && values.length <= 20 ? values : [];
}

function clientIp(request) {
  if (trustProxyEnabled()) {
    const forwarded = forwardedValues(request.headers["x-forwarded-for"]);
    if (forwarded.length && forwarded.every((value) => net.isIP(value))) return forwarded[0];
  }
  return request.socket.remoteAddress || "unknown";
}

function requestProtocol(request) {
  if (trustProxyEnabled()) {
    const forwarded = forwardedValues(request.headers["x-forwarded-proto"]);
    if (forwarded.length === 1 && ["http", "https"].includes(forwarded[0].toLowerCase())) return forwarded[0].toLowerCase();
  }
  return request.socket.encrypted ? "https" : "http";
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

function emailConfigured() {
  return Boolean(
    process.env.CONTACT_RECIPIENT_EMAIL &&
    process.env.CONTACT_FROM_EMAIL &&
    (process.env.EMAIL_PROVIDER_API_KEY || process.env.RESEND_API_KEY)
  );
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
    ["Full Name", value.fullName],
    ["Email Address", value.email],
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
    ["Source", "EquineVital Website Contact Form"],
    ["Request ID", requestId]
  ];
  const text = fields.map(([label, content]) => `${label}:\n${content}`).join("\n\n");
  const html = fields.map(([label, content]) => `<p><strong>${escapeHtml(label)}:</strong><br>${escapeHtml(content).replace(/\r?\n/g, "<br>")}</p>`).join("");
  return { text, html };
}

async function deliverEmail(value, requestId) {
  const apiKey = process.env.EMAIL_PROVIDER_API_KEY || process.env.RESEND_API_KEY;
  const recipient = process.env.CONTACT_RECIPIENT_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!recipient || !apiKey || !from) throw Object.assign(new Error("Contact email is disabled"), { code: "CONTACT_EMAIL_DISABLED" });
  const submittedAt = new Date().toISOString();
  const content = buildEmail(value, submittedAt, requestId);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const providerResponse = await fetch(process.env.EMAIL_PROVIDER_URL || "https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [recipient],
        reply_to: value.email,
        subject: `New EquineVital Website Enquiry — ${value.helpTopic}`,
        text: content.text,
        html: content.html
      }),
      signal: controller.signal
    });
    if (!providerResponse.ok) {
      const providerBody = await providerResponse.text().catch(() => "");
      const senderRejected = /sender|domain|verify|verification/i.test(providerBody);
      const authenticationRejected = providerResponse.status === 401 || providerResponse.status === 403 ||
        /unauthori[sz]ed|authentication|api.?key|permission/i.test(providerBody);
      const code = senderRejected ? "EMAIL_SENDER_NOT_VERIFIED"
        : authenticationRejected ? "EMAIL_PROVIDER_AUTHENTICATION_FAILED"
          : "EMAIL_PROVIDER_REJECTED";
      throw Object.assign(new Error("Provider rejected request"), { code, providerStatus: providerResponse.status });
    }
    const providerBody = await providerResponse.json().catch(() => ({}));
    if (!providerBody.id) throw Object.assign(new Error("Provider response lacked acceptance ID"), { code: "INVALID_PROVIDER_RESPONSE" });
    return providerBody.id;
  } finally {
    clearTimeout(timeout);
  }
}

async function handleContact(request, response, stores) {
  const requestId = crypto.randomUUID();
  const development = process.env.NODE_ENV !== "production";
  const debug = (message) => { if (development) console.info(`[contact:${requestId}] ${message}`); };
  if (request.method !== "POST") return json(response, 405, { ok: false, code: "METHOD_NOT_ALLOWED" }, requestId);
  if (!String(request.headers["content-type"] || "").toLowerCase().startsWith("application/json")) return json(response, 415, { ok: false, code: "UNSUPPORTED_MEDIA_TYPE" }, requestId);
  if (!originAllowed(request)) return json(response, 403, { ok: false, code: "ORIGIN_REJECTED" }, requestId);
  try {
    debug("request received");
    const body = await readJsonBody(request);
    const result = validateContact(body);
    if (result.value.honeypot) return json(response, 202, { ok: true, message: "Enquiry accepted" }, requestId);
    if (!result.valid) {
      debug("validation failed; response 400");
      return json(response, 400, { ok: false, code: "CONTACT_VALIDATION_FAILED", fieldErrors: result.fieldErrors }, requestId);
    }
    debug("validation passed");
    if (!emailConfigured()) {
      debug("CONTACT_EMAIL_DISABLED; provider not called; response 503");
      console.error(JSON.stringify({ timestamp: new Date().toISOString(), requestId, code: "CONTACT_EMAIL_DISABLED" }));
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
    if (previous && Date.now() - previous < 2 * 60 * 1000) return json(response, 202, { ok: true, message: "Enquiry accepted" }, requestId);

    debug("email provider request started");
    await deliverEmail(result.value, requestId);
    debug("email provider accepted");
    const acceptedAt = Date.now();
    stores.recentSubmissions.set(duplicateKey, acceptedAt, acceptedAt + 2 * 60 * 1000, acceptedAt);
    console.info(JSON.stringify({ timestamp: new Date().toISOString(), requestId, code: "CONTACT_ACCEPTED", emailDomain: result.value.email.split("@")[1] }));
    debug("response 202");
    return json(response, 202, { ok: true, message: "Enquiry accepted" }, requestId);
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
    console.error(JSON.stringify({ timestamp: new Date().toISOString(), requestId, code }));
    const publicCode = code === "CONTACT_EMAIL_DISABLED" ? "CONTACT_UNAVAILABLE"
      : process.env.NODE_ENV === "production" && status >= 500 ? "CONTACT_DELIVERY_FAILED"
        : code;
    const publicMessage = status === 503
      ? "Online form submission is temporarily unavailable. Please use one of our other contact options."
      : "We could not send your enquiry at this time.";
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
    "index.html", "styles.css", "drawer-guidance.css", "shop-links.js",
    "product-data.js", "experiences-data.js", "experiences.js",
    "contact-validation.js", "script.js", "contact-form.js", "data/video-guides.json"
  ]);
  return http.createServer(async (request, response) => {
    const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    if (pathname === "/api/contact") return handleContact(request, response, stores);
    if (!["GET", "HEAD"].includes(request.method)) return response.writeHead(405).end("Method not allowed");
    const requested = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
    if (!publicFiles.has(requested) && !requested.startsWith("assets/") && !requested.startsWith("downloads/")) {
      return response.writeHead(404).end("Not found");
    }
    const file = path.resolve(staticRoot, requested);
    const relative = path.relative(staticRoot, file);
    if (relative.startsWith("..") || path.isAbsolute(relative) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      return response.writeHead(404).end("Not found");
    }
    response.writeHead(200, {
      ...SECURITY_HEADERS,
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
