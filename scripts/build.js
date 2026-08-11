const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const out = path.join(root, "dist");
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const file of ["index.html", "styles.css", "drawer-guidance.css", "navigation.js", "navigation-scroll.js", "footer-controller.js", "shop-links.js", "product-data.js", "experiences-data.js", "experiences.js", "faq-search.js", "faq-knowledge.js", "contact-validation.js", "script.js", "research-library.js", "contact-form.js"]) fs.copyFileSync(path.join(root, file), path.join(out, file));
fs.cpSync(path.join(root, "assets"), path.join(out, "assets"), { recursive: true });
fs.cpSync(path.join(root, "downloads"), path.join(out, "downloads"), { recursive: true });
fs.cpSync(path.join(root, "professional-partner"), path.join(out, "professional-partner"), { recursive: true });
fs.mkdirSync(path.join(out, "data"), { recursive: true });
fs.copyFileSync(path.join(root, "data", "testimonial-image-manifest.json"), path.join(out, "data", "testimonial-image-manifest.json"));
fs.copyFileSync(path.join(root, "data", "video-guides.json"), path.join(out, "data", "video-guides.json"));
fs.copyFileSync(path.join(root, "data", "faqs.json"), path.join(out, "data", "faqs.json"));
fs.copyFileSync(path.join(root, "data", "research-studies.json"), path.join(out, "data", "research-studies.json"));
fs.copyFileSync(path.join(root, "data", "product-photo-library.json"), path.join(out, "data", "product-photo-library.json"));
fs.copyFileSync(path.join(root, "data", "product-image-manifest.json"), path.join(out, "data", "product-image-manifest.json"));
fs.copyFileSync(path.join(root, "data", "placement-guides.json"), path.join(out, "data", "placement-guides.json"));
fs.copyFileSync(path.join(root, "data", "placement-asset-inventory.json"), path.join(out, "data", "placement-asset-inventory.json"));
fs.copyFileSync(path.join(root, "data", "everyday-use-assets.json"), path.join(out, "data", "everyday-use-assets.json"));
// Draft anatomical artwork is not shipped. Verified use-method references and
// official LifeWave placement-guide assets are retained for product education.
// Original EquineVital guidance artwork is required by the interactive placement guide.
fs.rmSync(path.join(out, "assets", "diagram-sources"), { recursive: true, force: true });
fs.rmSync(path.join(out, "assets", "images", "testimonials", "people", "roy-cooper-source.jpg"), { force: true });
fs.rmSync(path.join(out, "assets", "images", "testimonials", "artwork"), { recursive: true, force: true });
fs.rmSync(path.join(out, "assets", "placement", "aculife"), { recursive: true, force: true });
console.log("Built dist/");
