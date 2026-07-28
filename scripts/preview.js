"use strict";

const path = require("node:path");
const { createServer, emailConfigured } = require("../server.js");

const port = Number(process.env.PORT || 4173);
const staticRoot = path.resolve(__dirname, "..", "dist");

createServer({ staticRoot }).listen(port, () => {
  console.log(`EquineVital production preview: http://localhost:${port}`);
  console.log(emailConfigured()
    ? "Contact email: enabled"
    : "Contact email: disabled — configure server environment variables to enable it");
  console.log("Contact endpoint: /api/contact");
});
