"use strict";

const fs = require("node:fs");
const path = require("node:path");

const dist = path.resolve(__dirname, "..", "dist");
const textFiles = [];

function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(file);
    else if (/\.(?:html|css|js)$/i.test(entry.name)) textFiles.push(file);
  }
}

walk(dist);
const missing = [];
const localReference = /(?:src|href)=["']([^"'#]+)["']|url\(\s*["']?([^"')]+)|["']((?:assets|downloads)\/[^"']+)["']/gi;

for (const file of textFiles) {
  const source = fs.readFileSync(file, "utf8");
  for (const match of source.matchAll(localReference)) {
    const reference = match[1] || match[2] || match[3];
    if (!reference || reference.includes("${") || /^(?:https?:|mailto:|tel:|data:|javascript:|\/api\/)/i.test(reference)) continue;
    if (!reference.includes("/") && !/\.[a-z0-9]{2,5}(?:[?#]|$)/i.test(reference)) continue;
    const references = reference.includes(", assets/")
      ? reference.split(",").map((candidate) => candidate.trim().split(/\s+/, 1)[0])
      : [reference];
    for (const candidate of references) {
      const withoutQuery = candidate.split(/[?#]/, 1)[0];
      const target = candidate.startsWith("/")
        ? path.join(dist, withoutQuery.replace(/^\/+/, ""))
        : path.resolve(path.dirname(file), withoutQuery);
      if (!fs.existsSync(target)) missing.push(`${path.relative(dist, file)} -> ${candidate}`);
    }
  }
}

if (missing.length) throw new Error(`Missing production assets:\n${missing.join("\n")}`);
console.log(`Production asset check passed (${textFiles.length} text files scanned)`);
