(function contactValidationModule(globalScope) {
  "use strict";

  const visitorTypes = Object.freeze([
    "Horse Owner", "Rider", "Trainer", "Stable Manager", "Breeder",
    "Veterinary Professional", "Rehabilitation Professional", "Equine Therapist",
    "Riding School", "Tack, Feed or Equine Business", "Potential Business Partner", "Other"
  ]);
  const helpTopics = Object.freeze([
    "AcuLife", "IceWave", "Product Guidance", "Horse Wellness Routine",
    "Rider Wellness", "Placement Guidance", "Ordering", "Product Availability",
    "Partnership Opportunity", "General Enquiry", "Other"
  ]);
  const placeholderEmails = new Set(["example@example.com", "email@email.com", "test@test.com"]);
  const contextLimits = Object.freeze({
    product: 80,
    selectedArea: 120,
    subject: 120,
    productAudience: 60
  });

  function clean(value, maximum = 10000) {
    return String(value ?? "").replace(/\0/g, "").normalize("NFC").trim().slice(0, maximum);
  }

  function validateName(value) {
    const name = clean(value, 81);
    if (name.length < 2 || name.length > 80 || !/\p{L}/u.test(name)) return "Enter your full name using letters, spaces, apostrophes or hyphens.";
    if (/https?:|www\.|@|<[^>]*>|[^\p{L}\p{M}\s.'’-]/iu.test(name) || /[.'’\-]{3,}/u.test(name)) return "Enter your full name using letters, spaces, apostrophes or hyphens.";
    return "";
  }

  function validateEmail(value) {
    const email = clean(value, 255).toLowerCase();
    const validShape = /^(?!.*\.\.)[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;
    if (email.length > 254 || /\s|https?:|<|>/.test(email) || !validShape.test(email) || placeholderEmails.has(email)) return "Enter a valid email address, for example name@example.com.";
    return "";
  }

  function validatePhone(value) {
    const phone = clean(value, 40);
    if (!phone) return "";
    const digits = phone.replace(/\D/g, "");
    if (!/^\+?[\d\s()\-]+$/.test(phone) || digits.length < 7 || digits.length > 15 || /[-+()\s]{4,}/.test(phone)) return "Enter a valid phone or WhatsApp number with 7 to 15 digits.";
    return "";
  }

  function validateCountry(value) {
    const country = clean(value, 81);
    if (!country || country.length > 80 || !/\p{L}/u.test(country) || /https?:|www\.|@|<|>|[^\p{L}\p{M}\s'’\-]/iu.test(country)) return "Enter or select a valid country.";
    return "";
  }

  function validateMessage(value) {
    const message = clean(value, 2001);
    if (message.length > 2000) return "Please keep your message under 2,000 characters.";
    if (message.length < 10 || !/\p{L}/u.test(message)) return "Please provide at least 10 characters so we can understand your enquiry.";
    if (/^\s*https?:\/\/\S+\s*$/i.test(message) || /<\s*\/?\s*(script|iframe|object|style|form)\b/i.test(message) || /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(message)) return "Enter a genuine enquiry without code, HTML or control characters.";
    if (/(.)\1{8,}/iu.test(message)) return "Enter a genuine enquiry with meaningful words rather than repeated characters.";
    const words = message.toLocaleLowerCase().match(/\p{L}[\p{L}\p{M}'’-]*/gu) || [];
    if (words.length >= 8 && new Set(words).size / words.length < 0.25) return "Enter a genuine enquiry without excessively repeated text.";
    return "";
  }

  function validateContext(value, maximum) {
    if (!value) return "";
    if (value.length > maximum) return `Keep this optional context under ${maximum} characters.`;
    if (/[<>]|https?:|javascript:|[\u0000-\u001F\u007F]/i.test(value)) return "Optional enquiry context contains unsupported content.";
    return "";
  }

  function normalizePayload(input) {
    const phone = clean(input.phone, 40);
    return {
      fullName: clean(input.fullName, 81).replace(/\s+/g, " "),
      email: clean(input.email, 255).toLowerCase(),
      phone: phone ? `${phone.startsWith("+") ? "+" : ""}${phone.replace(/\D/g, "")}` : "",
      country: clean(input.country, 81).replace(/\s+/g, " "),
      visitorType: clean(input.visitorType, 100),
      helpTopic: clean(input.helpTopic, 100),
      message: clean(input.message, 2001),
      consent: input.consent === true || input.consent === "true" || input.consent === "on",
      honeypot: clean(input.honeypot ?? input.website, 200),
      product: clean(input.product, contextLimits.product + 1).replace(/\s+/g, " "),
      selectedArea: clean(input.selectedArea, contextLimits.selectedArea + 1).replace(/\s+/g, " "),
      subject: clean(input.subject, contextLimits.subject + 1).replace(/\s+/g, " "),
      productAudience: clean(input.productAudience ?? input.audience, contextLimits.productAudience + 1).replace(/\s+/g, " ")
    };
  }

  function validateContact(input) {
    const value = normalizePayload(input);
    const fieldErrors = {};
    const checks = {
      fullName: validateName(value.fullName),
      email: validateEmail(value.email),
      phone: validatePhone(input.phone),
      country: validateCountry(value.country),
      visitorType: visitorTypes.includes(value.visitorType) ? "" : "Please select the option that best describes you.",
      helpTopic: helpTopics.includes(value.helpTopic) ? "" : "Please select what you would like help with.",
      message: validateMessage(value.message),
      consent: value.consent ? "" : "You must provide consent before sending your enquiry.",
      product: validateContext(value.product, contextLimits.product),
      selectedArea: validateContext(value.selectedArea, contextLimits.selectedArea),
      subject: validateContext(value.subject, contextLimits.subject),
      productAudience: validateContext(value.productAudience, contextLimits.productAudience)
    };
    for (const [field, error] of Object.entries(checks)) if (error) fieldErrors[field] = error;
    return { valid: Object.keys(fieldErrors).length === 0, value, fieldErrors };
  }

  const api = Object.freeze({ visitorTypes, helpTopics, contextLimits, normalizePayload, validateContact });
  globalScope.EquineVitalContactValidation = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : window);
