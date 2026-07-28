const fs = require("node:fs");
const vm = require("node:vm");
const html = fs.readFileSync("index.html", "utf8");
const css = fs.readFileSync("styles.css", "utf8");
const shopSource = fs.readFileSync("shop-links.js", "utf8");
const productSource = fs.readFileSync("product-data.js", "utf8");
const required = ["home","who-we-help","investment","challenges","benefits","products","horses","riders","resources","partner","science","faq","contact"];
const missing = required.filter((id) => !html.includes(`id="${id}"`));
if (missing.length) throw new Error(`Missing section IDs: ${missing.join(", ")}`);
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
if (duplicateIds.length) throw new Error(`Duplicate IDs: ${[...new Set(duplicateIds)].join(", ")}`);
const brokenAnchors = [...html.matchAll(/href="#([^"]+)"/g)]
  .map((match) => match[1])
  .filter((id) => !ids.includes(id));
if (brokenAnchors.length) throw new Error(`Broken local anchors: ${[...new Set(brokenAnchors)].join(", ")}`);
if (/user-scalable\s*=\s*no|maximum-scale\s*=\s*1/i.test(html)) throw new Error("Zoom-disabling viewport detected");
if (!css.includes("prefers-reduced-motion")) throw new Error("Reduced motion rules missing");
const productImages = [...html.matchAll(/<img src="assets\/products\/([^"]+)"[^>]+>/g)].map((match) => match[0]);
if (productImages.length < 12) throw new Error(`Expected image-first goal showcase, found ${productImages.length} images`);
for (const image of productImages) {
  if (!/alt="[^"]+ official product packaging\."/.test(image)) throw new Error("Product image alt text is incomplete");
  if (!/\bwidth="\d+"/.test(image) || !/\bheight="\d+"/.test(image)) throw new Error("Product image dimensions are missing");
  if (!/loading="lazy"/.test(image)) throw new Error("Product image lazy loading is missing");
}
if (!css.includes("object-fit:contain")) throw new Error("Product packaging must use object-fit: contain");
const audienceImages = [...html.matchAll(/<img src="assets\/audiences\/([^"]+)"[^>]+>/g)].map((match) => match[0]);
if (audienceImages.length !== 10) throw new Error(`Expected 10 audience photographs, found ${audienceImages.length}`);
for (const image of audienceImages) {
  if (!/\balt="[^"]{20,}"/.test(image)) throw new Error("Audience image alt text is incomplete");
  if (!/\bwidth="\d+"/.test(image) || !/\bheight="\d+"/.test(image)) throw new Error("Audience image dimensions are missing");
  if (!/loading="lazy"/.test(image)) throw new Error("Audience image lazy loading is missing");
}
const configuredLinks = Object.fromEntries(
  [...shopSource.matchAll(/^\s*(\w+):\s*"(https:\/\/lifewave\.com\/joannawhittaker\/[^"]+)"/gm)]
    .map((match) => [match[1], match[2]])
);
const configuredAudiences = Object.fromEntries(
  [...shopSource.matchAll(/^\s*(\w+):\s*"(horses|humans|riders-and-horses)"/gm)]
    .map((match) => [match[1], match[2]])
);
const requiredShopKeys = ["storefront","aculife","icewave","x39","x49","energyEnhancer","aeon","glutathione","carnosine","alavida","sp6Complete","cellergizeMorning","cellergizeEvening"];
const requiredProductKeys = requiredShopKeys.filter((key) => key !== "storefront");
for (const key of requiredShopKeys) {
  if (!configuredLinks[key]) throw new Error(`Missing central shop URL for ${key}`);
  if (!configuredLinks[key].startsWith("https://lifewave.com/joannawhittaker")) throw new Error(`Wrong referrer for ${key}`);
  if (/lifewaveinc|placeholder|product_id|javascript:|#$/.test(configuredLinks[key])) throw new Error(`Invalid shop URL for ${key}`);
}
const shopTags = [...html.matchAll(/<a\b[^>]*\bdata-shop-product="([^"]+)"[^>]*>/g)];
if (!shopTags.length) throw new Error("No shop links found");
for (const match of shopTags) {
  const key = match[1];
  const tag = match[0];
  if (!configuredLinks[key]) throw new Error(`Shop link uses unknown product key: ${key}`);
  if (!/href="https:\/\/lifewave\.com\/joannawhittaker\/[^"]+"/.test(tag)) throw new Error(`Shop link ${key} has an unsafe fallback href`);
  if (!/target="_blank"/.test(tag) || !/rel="noopener noreferrer"/.test(tag)) throw new Error(`Shop link ${key} is missing external-link protection`);
  if (/lifewaveinc|javascript:void|href="#"|href=""/.test(tag)) throw new Error(`Shop link ${key} contains a forbidden destination`);
}
for (const key of requiredProductKeys) {
  if (!configuredAudiences[key]) throw new Error(`Missing audience configuration for ${key}`);
}
if (configuredAudiences.aculife !== "horses" || configuredAudiences.icewave !== "riders-and-horses") throw new Error("Horse-capable products are misclassified");
for (const key of requiredProductKeys.filter((key) => !["aculife","icewave"].includes(key))) if (configuredAudiences[key] !== "humans") throw new Error(`Human product ${key} is misclassified`);
if (!html.includes('data-product-filter="all" aria-pressed="true"')) throw new Error("All Products must be the default filter");
const dataContext = {};
vm.createContext(dataContext);
vm.runInContext(`${shopSource};globalThis.__shopLinks=shopLinks`, dataContext);
vm.runInContext(`${productSource};globalThis.__productDetails=productDetails`, dataContext);
const productData = dataContext.__productDetails;
if (Object.keys(productData).length !== 12) throw new Error("Expected 12 centralized product detail records");
for (const key of requiredProductKeys) {
  const product = productData[key];
  if (!product) throw new Error(`Missing drawer data for ${key}`);
  if (!product.image || !fs.existsSync(product.image[0])) throw new Error(`Missing local packaging image for ${key}`);
  if (product.audience === "humans" && product.publicBadge !== "FOR RIDERS") throw new Error(`Rider badge mismatch for ${key}`);
  for (const field of ["name","audience","description","quickFacts","bestFor","guidance","faqs","shopUrl","shopLabel"]) {
    if (!product[field] || !product[field].length) throw new Error(`Missing ${field} drawer data for ${key}`);
  }
  if (!["placement", "preparation"].includes(product.guidanceType)) throw new Error(`Invalid guidance type for ${key}`);
  if (!product.placementArtwork || !product.approvalStatus) throw new Error(`Missing placement artwork state for ${key}`);
  if (product.guidanceType === "placement" && product.placementArtwork.views.length) throw new Error(`Unapproved exact artwork published for ${key}`);
  if (product.guidanceType === "preparation" && !product.placementArtwork.views.length) throw new Error(`Missing preparation artwork for ${key}`);
  if (!Array.isArray(product.resources)) throw new Error(`Invalid resources drawer data for ${key}`);
  if (product.audience !== configuredAudiences[key]) throw new Error(`Drawer audience mismatch for ${key}`);
  if (!product.shopUrl.startsWith("https://lifewave.com/joannawhittaker")) throw new Error(`Drawer shop referrer mismatch for ${key}`);
  for (const [, url] of product.resources) {
    if (!/^https:\/\/(www\.)?lifewave\.com\//.test(url)) throw new Error(`Unverified resource domain for ${key}`);
  }
}
if (!html.includes('id="product-drawer"') || !html.includes('id="product-drawer-backdrop"')) throw new Error("Reusable product drawer structure is missing");
console.log("Markup and accessibility invariants passed");
