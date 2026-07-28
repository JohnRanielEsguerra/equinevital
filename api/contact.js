"use strict";

const { createContactStores, handleContact } = require("../server.js");

// A warm Vercel function instance can reuse these bounded, expiring stores.
// Limits remain best-effort across multiple serverless instances.
const stores = createContactStores();

module.exports = async function handler(request, response) {
  return handleContact(request, response, stores);
};
