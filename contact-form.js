(function initializeContactForm() {
  "use strict";
  const form = document.querySelector("#equinevital-contact-form");
  if (!form) return;
  const status = document.querySelector("#form-status");
  const submitButton = form.querySelector('button[type="submit"]');
  const messageCounter = document.querySelector("#message-count");
  const validation = window.EquineVitalContactValidation;
  const fieldByPayloadKey = {
    fullName: form.elements.name,
    email: form.elements.email,
    phone: form.elements.phone,
    country: form.elements.country,
    visitorType: form.elements.role,
    helpTopic: form.elements.help,
    message: form.elements.message,
    consent: form.elements.consent
  };
  let submissionPending = false;

  function applyContext(topic, product = "", subject = "") {
    if (topic && [...form.elements.help.options].some((option) => option.value === topic)) form.elements.help.value = topic;
    if (product) form.elements.product.value = product;
    if (subject) form.elements.subject.value = subject;
  }

  const query = new URLSearchParams(window.location.search);
  applyContext(query.get("help"), query.get("product"), query.get("subject"));

  function payload() {
    return {
      fullName: form.elements.name.value, email: form.elements.email.value,
      phone: form.elements.phone.value, country: form.elements.country.value,
      visitorType: form.elements.role.value, helpTopic: form.elements.help.value,
      message: form.elements.message.value, consent: form.elements.consent.checked,
      honeypot: form.elements.website.value, product: form.elements.product.value,
      selectedArea: form.elements.selectedArea.value, subject: form.elements.subject.value,
      productAudience: form.elements.productAudience.value
    };
  }

  function clearFieldErrors() {
    Object.values(fieldByPayloadKey).forEach((field) => {
      field.setAttribute("aria-invalid", "false");
      const error = document.querySelector(`#${field.id}-error`);
      if (error) error.textContent = "";
    });
  }

  function showFieldErrors(fieldErrors) {
    const invalidFields = [];
    for (const [key, message] of Object.entries(fieldErrors)) {
      const field = fieldByPayloadKey[key];
      if (!field) continue;
      field.setAttribute("aria-invalid", "true");
      document.querySelector(`#${field.id}-error`).textContent = message;
      invalidFields.push(field);
    }
    if (!invalidFields.length) return;
    status.className = "form-status form-error-summary";
    status.setAttribute("role", "alert");
    status.innerHTML = `<h3>Check your enquiry</h3><p>Please correct the highlighted fields:</p><ul>${invalidFields.map((field) => `<li><a href="#${field.id}">${document.querySelector(`label[for="${field.id}"]`).textContent.replace(" *", "")}</a></li>`).join("")}</ul>`;
    status.focus();
  }

  function validateOneField(field) {
    const result = validation.validateContact(payload());
    const key = Object.entries(fieldByPayloadKey).find(([, candidate]) => candidate === field)?.[0];
    if (!key) return true;
    const message = result.fieldErrors[key] || "";
    field.setAttribute("aria-invalid", String(Boolean(message)));
    document.querySelector(`#${field.id}-error`).textContent = message;
    return !message;
  }

  Object.values(fieldByPayloadKey).forEach((field) => {
    field.addEventListener("blur", () => validateOneField(field));
    field.addEventListener(field.type === "checkbox" || field.tagName === "SELECT" ? "change" : "input", () => {
      if (field.getAttribute("aria-invalid") === "true") validateOneField(field);
    });
  });
  form.elements.message.addEventListener("input", () => {
    messageCounter.textContent = `${form.elements.message.value.length.toLocaleString()} / 2,000`;
  });
  status.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    event.preventDefault();
    document.querySelector(link.getAttribute("href"))?.focus();
  });
  document.addEventListener("click", (event) => {
    const link = event.target.closest("[data-contact-form-link], [data-contact-context]");
    if (!link || !document.documentElement.contains(link)) return;
    event.preventDefault();
    applyContext(link.dataset.contactContext, link.dataset.contactProduct, link.dataset.contactSubject);
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    form.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
    window.setTimeout(() => form.elements.name.focus({ preventScroll: true }), reducedMotion ? 0 : 450);
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submissionPending) return;
    clearFieldErrors();
    status.removeAttribute("role");
    status.innerHTML = "";
    status.className = "form-status";
    const contact = payload();
    if (contact.honeypot) return;
    const result = validation.validateContact(contact);
    if (!result.valid) {
      showFieldErrors(result.fieldErrors);
      return;
    }
    if (!navigator.onLine) {
      status.className = "form-status error-state";
      status.setAttribute("role", "alert");
      status.innerHTML = '<h3 tabindex="-1">Unable to send</h3><p>You appear to be offline. Reconnect and try sending your enquiry again.</p>';
      status.querySelector("h3").focus();
      return;
    }

    submissionPending = true;
    submitButton.disabled = true;
    submitButton.textContent = "Sending...";
    form.setAttribute("aria-busy", "true");
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(contact),
        signal: controller.signal
      });
      const responseBody = await response.json().catch(() => null);
      if (!response.ok || !responseBody?.ok) {
        const error = new Error("Contact request rejected");
        error.code = response.status === 404 ? "CONTACT_ENDPOINT_NOT_FOUND" : responseBody?.code || "CONTACT_INVALID_RESPONSE";
        error.fieldErrors = responseBody?.fieldErrors;
        throw error;
      }
      form.reset();
      messageCounter.textContent = "0 / 2,000";
      status.className = "form-status success-state";
      status.setAttribute("role", "status");
      status.innerHTML = '<h3 tabindex="-1">Message sent</h3><p>Thank you. Your message has been sent.</p>';
      status.querySelector("h3").focus();
    } catch (error) {
      if (error.fieldErrors) {
        showFieldErrors(error.fieldErrors);
      } else {
        if (error instanceof TypeError && !error.code) error.code = "CONTACT_SERVER_UNAVAILABLE";
        const localDevelopment = ["localhost", "127.0.0.1"].includes(location.hostname);
        const developmentMessages = {
          CONTACT_ENDPOINT_NOT_FOUND: "Contact service endpoint was not found. Start the EquineVital Node server with npm run dev.",
          CONTACT_SERVER_UNAVAILABLE: "The local contact server is not running or could not be reached.",
          CONTACT_RECIPIENT_NOT_CONFIGURED: "The website contact recipient has not been configured yet.",
          EMAIL_PROVIDER_NOT_CONFIGURED: "The website email service has not been configured yet. Please contact EquineVital through WhatsApp while this is being completed.",
          EMAIL_SENDER_NOT_CONFIGURED: "The website sender address has not been configured yet.",
          EMAIL_SENDER_NOT_VERIFIED: "The website email sender still requires verification before enquiries can be delivered.",
          EMAIL_PROVIDER_AUTHENTICATION_FAILED: "The website email service could not authenticate. Please contact EquineVital through WhatsApp.",
          EMAIL_PROVIDER_REJECTED: "The email provider rejected the enquiry request.",
          CONTACT_DELIVERY_FAILED: "The contact service reached the backend, but email delivery failed.",
          CONTACT_INVALID_RESPONSE: "The contact service returned an invalid response.",
          ORIGIN_REJECTED: "The request was blocked by the server’s origin policy."
        };
        const message = error.code === "CONTACT_UNAVAILABLE"
          ? "Online form submission is temporarily unavailable. Please use one of our other contact options."
          : error.code === "CONTACT_RATE_LIMITED"
          ? "Too many enquiries were submitted recently. Please wait a few minutes and try again."
          : error.name === "AbortError"
            ? "The email service took too long to respond. Please try again."
            : localDevelopment && developmentMessages[error.code]
              ? developmentMessages[error.code]
              : "Sorry, your message could not be sent. Please try again.";
        status.className = "form-status error-state";
        status.setAttribute("role", "alert");
        status.innerHTML = `<h3 tabindex="-1">Unable to send</h3><p>${message}</p>`;
        status.querySelector("h3").focus();
        console.error(`Contact submission failed: ${error.code || error.name || "REQUEST_FAILED"}`);
      }
    } finally {
      window.clearTimeout(timeout);
      submissionPending = false;
      submitButton.disabled = false;
      submitButton.textContent = "Send Enquiry";
      form.removeAttribute("aria-busy");
    }
  });
})();
