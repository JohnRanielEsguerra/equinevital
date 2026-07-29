const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const manifestPath = path.join(root, "data", "testimonial-image-manifest.json");
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const required = ["testimonialId", "src", "srcset", "alt", "type", "credit", "creator", "source", "license", "discipline", "isPersonSpecific", "isRepresentative", "genderMatchingUsed", "genderBasis", "focalPosition", "modifications", "dateAccessed"];
const allowedTypes = new Set(["verified-author-photo", "verified-author-with-horse", "verified-horse-photo", "representative-discipline-photo", "representative-role-photo", "representative-equine-wellness-photo", "horse-only-discipline-photo"]);
const usage = new Map();

if (!Array.isArray(manifest) || manifest.length !== 18) throw new Error(`Expected 18 public testimonial image records, received ${manifest.length}.`);
for (const entry of manifest) {
  for (const field of required) {
    if (entry[field] === undefined || entry[field] === null || entry[field] === "") throw new Error(`${entry.testimonialId || "Unknown testimonial"} is missing image.${field}.`);
  }
  if (!allowedTypes.has(entry.type)) throw new Error(`${entry.testimonialId} has unsupported image type ${entry.type}.`);
  if (/^(?:https?:)?\/\//i.test(entry.src)) throw new Error(`${entry.testimonialId} hotlinks an external image.`);
  if (/\.svg(?:$|\?)/i.test(entry.src) || /\/(?:artwork|illustrations)\//i.test(entry.src) || /(?:illustration|artwork)/i.test(entry.type)) throw new Error(`${entry.testimonialId} uses artwork instead of photography.`);
  if (!fs.existsSync(path.join(root, entry.src))) throw new Error(`${entry.testimonialId} references missing local image ${entry.src}.`);
  if (typeof entry.isPersonSpecific !== "boolean") throw new Error(`${entry.testimonialId} must declare image.isPersonSpecific.`);
  if (typeof entry.isRepresentative !== "boolean") throw new Error(`${entry.testimonialId} must declare image.isRepresentative.`);
  if (entry.isRepresentative && entry.isPersonSpecific) throw new Error(`Representative photograph cannot be person-specific: ${entry.testimonialId}.`);
  if (!entry.isPersonSpecific && /\bportrait of\b/i.test(entry.alt)) throw new Error(`${entry.testimonialId} uses portrait-style alt text for non-person-specific imagery.`);
  if (entry.isPersonSpecific && !/^Portrait of /i.test(entry.alt)) throw new Error(`${entry.testimonialId} has a person-specific image without factual portrait alt text.`);
  if (entry.genderMatchingUsed && entry.genderBasis !== "verified-source") throw new Error(`${entry.testimonialId} claims gender matching without a verified-source basis.`);
  if (!entry.genderMatchingUsed && entry.genderBasis !== "not-used") throw new Error(`${entry.testimonialId} must use genderBasis not-used when gender matching is disabled.`);
  usage.set(entry.src, (usage.get(entry.src) || 0) + 1);
}
for (const [src, count] of usage) {
  if (count > 2) throw new Error(`${src} is reused ${count} times; the maximum is two.`);
}
if (new Set(manifest.slice(0, 6).map(({ src }) => src)).size !== 6) throw new Error("The first six testimonial stories must use distinct imagery.");
for (let index = 1; index < manifest.length; index += 1) {
  if (manifest[index - 1].src === manifest[index].src) throw new Error(`Adjacent testimonials ${manifest[index - 1].testimonialId} and ${manifest[index].testimonialId} share a photograph.`);
}
console.log(`Validated ${manifest.length} local testimonial image assignments across ${usage.size} assets.`);
