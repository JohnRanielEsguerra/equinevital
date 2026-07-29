const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("@playwright/test");

async function main() {
  const root = path.resolve(__dirname, "..");
  const source = path.join(root, "assets", "images", "testimonials", "people", "roy-cooper-source.jpg");
  const sourceData = `data:image/jpeg;base64,${fs.readFileSync(source).toString("base64")}`;
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const outputs = await page.evaluate(async ({ sourceData, sizes }) => {
    const image = new Image();
    image.src = sourceData;
    await image.decode();
    const cropSize = Math.min(image.naturalWidth, image.naturalHeight);
    const sourceX = Math.round((image.naturalWidth - cropSize) / 2);
    const sourceY = Math.round(Math.max(0, (image.naturalHeight - cropSize) * 0.22));
    return sizes.map((size) => {
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const context = canvas.getContext("2d");
      context.drawImage(image, sourceX, sourceY, cropSize, cropSize, 0, 0, size, size);
      return [size, canvas.toDataURL("image/webp", .84).split(",")[1]];
    });
  }, { sourceData, sizes: [96, 160, 240, 400] });
  await browser.close();
  for (const [size, base64] of outputs) {
    const target = path.join(path.dirname(source), `roy-cooper-${size}.webp`);
    fs.writeFileSync(target, Buffer.from(base64, "base64"));
  }
  console.log("Created Roy Cooper WebP portrait sizes: 96, 160, 240, 400.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
