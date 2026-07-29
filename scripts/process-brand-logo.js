const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");

const root = path.resolve(__dirname, "..");
const brandDir = path.join(root, "assets", "images", "brand");
const source = path.join(brandDir, "equinevital-logo.jpeg");

if (!fs.existsSync(source)) {
  throw new Error(`Official logo source is missing: ${source}`);
}

const outputs = {
  fullPng: path.join(brandDir, "equinevital-logo-full.png"),
  fullWebp: path.join(brandDir, "equinevital-logo-full.webp"),
  headerPng: path.join(brandDir, "equinevital-logo-header.png"),
  headerWebp: path.join(brandDir, "equinevital-logo-header.webp"),
  markPng: path.join(brandDir, "equinevital-logo-mark.png")
};

const clamp = (value, minimum, maximum) => Math.max(minimum, Math.min(maximum, value));

function transparentBounds(data, width, height, threshold = 5) {
  let left = width;
  let top = height;
  let right = -1;
  let bottom = -1;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (data[(y * width + x) * 4 + 3] <= threshold) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
  if (right < left || bottom < top) throw new Error("No visible logo pixels remained after background removal.");
  return { left, top, width: right - left + 1, height: bottom - top + 1 };
}

function paddedExtract(bounds, width, height, padding) {
  const left = clamp(bounds.left - padding, 0, width - 1);
  const top = clamp(bounds.top - padding, 0, height - 1);
  const right = clamp(bounds.left + bounds.width - 1 + padding, 0, width - 1);
  const bottom = clamp(bounds.top + bounds.height - 1 + padding, 0, height - 1);
  return { left, top, width: right - left + 1, height: bottom - top + 1 };
}

async function writeVariant(buffer, extract, pngPath, webpPath) {
  const pipeline = sharp(buffer, { raw: { width: metadata.width, height: metadata.height, channels: 4 } })
    .extract(extract);
  await pipeline.clone().png({ compressionLevel: 9, palette: false }).toFile(pngPath);
  if (webpPath) await pipeline.clone().webp({ lossless: true, effort: 6 }).toFile(webpPath);
}

let metadata;

(async () => {
  const decoded = await sharp(source).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  metadata = decoded.info;
  const rgba = Buffer.alloc(metadata.width * metadata.height * 4);
  const pixelCount = metadata.width * metadata.height;
  const background = new Uint8Array(pixelCount);
  const queued = new Uint8Array(pixelCount);
  const queue = [];
  const canBeBackground = (pixel) => {
    const offset = pixel * 3;
    const r = decoded.data[offset];
    const g = decoded.data[offset + 1];
    const b = decoded.data[offset + 2];
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return luminance >= 170 && Math.max(r, g, b) - Math.min(r, g, b) <= 24;
  };
  const enqueue = (pixel) => {
    if (queued[pixel] || !canBeBackground(pixel)) return;
    queued[pixel] = 1;
    queue.push(pixel);
  };
  for (let x = 0; x < metadata.width; x += 1) {
    enqueue(x);
    enqueue((metadata.height - 1) * metadata.width + x);
  }
  for (let y = 0; y < metadata.height; y += 1) {
    enqueue(y * metadata.width);
    enqueue(y * metadata.width + metadata.width - 1);
  }
  for (let cursor = 0; cursor < queue.length; cursor += 1) {
    const pixel = queue[cursor];
    background[pixel] = 1;
    const x = pixel % metadata.width;
    const y = Math.floor(pixel / metadata.width);
    if (x > 0) enqueue(pixel - 1);
    if (x + 1 < metadata.width) enqueue(pixel + 1);
    if (y > 0) enqueue(pixel - metadata.width);
    if (y + 1 < metadata.height) enqueue(pixel + metadata.width);
  }

  for (let index = 0; index < decoded.data.length; index += 3) {
    const r = decoded.data[index];
    const g = decoded.data[index + 1];
    const b = decoded.data[index + 2];
    const lightest = Math.max(r, g, b);
    const darkest = Math.min(r, g, b);
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const pixel = index / 3;
    let alpha = 255;
    if (background[pixel]) {
      if (darkest >= 248) alpha = 0;
      else alpha = clamp(Math.round((255 - luminance) * 3), 0, 255);
    }

    const target = (index / 3) * 4;
    if (alpha === 0) {
      rgba[target] = 0;
      rgba[target + 1] = 0;
      rgba[target + 2] = 0;
    } else if (alpha < 255) {
      const fraction = alpha / 255;
      rgba[target] = clamp(Math.round((r - 255 * (1 - fraction)) / fraction), 0, 255);
      rgba[target + 1] = clamp(Math.round((g - 255 * (1 - fraction)) / fraction), 0, 255);
      rgba[target + 2] = clamp(Math.round((b - 255 * (1 - fraction)) / fraction), 0, 255);
    } else {
      rgba[target] = r;
      rgba[target + 1] = g;
      rgba[target + 2] = b;
    }
    rgba[target + 3] = alpha;
  }

  const bounds = transparentBounds(rgba, metadata.width, metadata.height);
  const full = paddedExtract(bounds, metadata.width, metadata.height, 24);

  // The tagline occupies the final quarter of the tightly cropped artwork.
  // Header artwork intentionally keeps the mark, EquineVital, and Horse Health.
  const headerContent = {
    left: bounds.left,
    top: bounds.top,
    width: bounds.width,
    height: Math.round(bounds.height * 0.86)
  };
  const header = paddedExtract(headerContent, metadata.width, metadata.height, 20);

  // A practical mark-only crop for icons and future small-format brand uses.
  const markContent = {
    left: bounds.left,
    top: bounds.top,
    width: bounds.width,
    height: Math.round(bounds.height * 0.5)
  };
  const mark = paddedExtract(markContent, metadata.width, metadata.height, 20);

  await writeVariant(rgba, full, outputs.fullPng, outputs.fullWebp);
  await writeVariant(rgba, header, outputs.headerPng, outputs.headerWebp);
  await writeVariant(rgba, mark, outputs.markPng);

  for (const [name, file] of Object.entries(outputs)) {
    const info = await sharp(file).metadata();
    const corner = await sharp(file).ensureAlpha().extract({ left: 0, top: 0, width: 1, height: 1 }).raw().toBuffer();
    if (corner[3] !== 0) throw new Error(`${name} does not have a transparent corner.`);
    console.log(`${path.basename(file)}: ${info.width}×${info.height}, alpha=${info.hasAlpha}`);
  }
})().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
