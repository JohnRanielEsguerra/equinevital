const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const status = "VERIFIED TEMPORARY GUIDANCE";
const disclaimer = "EquineVital educational visual based on verified product guidance. Not an official LifeWave placement diagram.";

function write(product, filename, content) {
  const directory = path.join(root, "assets", "placement", product);
  fs.mkdirSync(directory, { recursive: true });
  fs.writeFileSync(path.join(directory, filename), content);
}

function frame(title, subtitle, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900" role="img" aria-labelledby="title description">
  <title id="title">${title}</title><desc id="description">${subtitle}. ${disclaimer}</desc>
  <rect width="1200" height="900" rx="36" fill="#f5f1e8"/><rect x="32" y="32" width="1136" height="836" rx="28" fill="#fff" stroke="#d8d9d2" stroke-width="3"/>
  <text x="70" y="92" fill="#173f32" font-family="Arial,sans-serif" font-size="22" font-weight="700" letter-spacing="2">${status}</text>
  <text x="70" y="150" fill="#102f26" font-family="Georgia,serif" font-size="42" font-weight="700">${title}</text>
  <text x="70" y="192" fill="#53605a" font-family="Arial,sans-serif" font-size="24">${subtitle}</text>
  ${body}
  <line x1="70" y1="776" x2="1130" y2="776" stroke="#d8d9d2"/>
  <text x="70" y="820" fill="#53605a" font-family="Arial,sans-serif" font-size="18">${disclaimer}</text>
</svg>`;
}

function humanDiagram(productName, viewLabel) {
  const transform = viewLabel === "Back View" ? 'transform="translate(890 0) scale(-1 1)"' : "";
  return frame(`${productName} · ${viewLabel}`, "No placement markers approved for publication", `
    <g ${transform}><image href="../../diagram-sources/human-body-silhouette-public-domain.svg" x="210" y="235" width="340" height="500" opacity=".78"/></g>
    <rect x="650" y="270" width="420" height="300" rx="22" fill="#eef3ef"/>
    <text x="690" y="330" fill="#173f32" font-family="Arial,sans-serif" font-size="25" font-weight="700">${viewLabel}</text>
    <text x="690" y="380" fill="#263c33" font-family="Arial,sans-serif" font-size="21">Placement coordinates are intentionally omitted.</text>
    <text x="690" y="422" fill="#263c33" font-family="Arial,sans-serif" font-size="21">Use the current official LifeWave resource.</text>
    <text x="690" y="486" fill="#53605a" font-family="Arial,sans-serif" font-size="18">Audience: riders and active adults</text>`);
}

function horseDiagram(viewLabel, orientation) {
  return frame(`AcuLife · ${viewLabel}`, "General left/right orientation only; no fixed anatomical points", `
    <image href="../../diagram-sources/horse-clipart-cc0.svg" x="110" y="250" width="620" height="450" opacity=".82"/>
    <rect x="730" y="280" width="380" height="260" rx="22" fill="${orientation === "TAN — LEFT SIDE" ? "#eee0c8" : "#eef3ef"}"/>
    <text x="770" y="350" fill="#173f32" font-family="Arial,sans-serif" font-size="30" font-weight="700">${orientation}</text>
    <text x="770" y="410" fill="#263c33" font-family="Arial,sans-serif" font-size="21">Identify the relevant area according to</text>
    <text x="770" y="444" fill="#263c33" font-family="Arial,sans-serif" font-size="21">official instructions and professional guidance.</text>
    <text x="770" y="500" fill="#53605a" font-family="Arial,sans-serif" font-size="18">No fixed placement marker is shown.</text>`);
}

function patchMethodDiagram(productName, patchText) {
  return frame(`${productName} · Verified Use Method`, "Temporary guidance without anatomical placement locations", `
    <g font-family="Arial,sans-serif">
      <rect x="75" y="245" width="235" height="410" rx="24" fill="#eef3ef"/>
      <circle cx="192" cy="335" r="54" fill="#173f32"/><text x="192" y="346" text-anchor="middle" fill="#fff" font-size="31" font-weight="700">1</text>
      <text x="192" y="435" text-anchor="middle" fill="#173f32" font-size="24" font-weight="700">${patchText}</text>
      <text x="192" y="480" text-anchor="middle" fill="#53605a" font-size="19">Follow the official</text><text x="192" y="509" text-anchor="middle" fill="#53605a" font-size="19">product quantity.</text>
      <rect x="355" y="245" width="235" height="410" rx="24" fill="#eef3ef"/>
      <circle cx="472" cy="335" r="54" fill="#6f542b"/><text x="472" y="346" text-anchor="middle" fill="#fff" font-size="31" font-weight="700">2</text>
      <text x="472" y="435" text-anchor="middle" fill="#173f32" font-size="24" font-weight="700">PREPARE SKIN</text>
      <text x="472" y="480" text-anchor="middle" fill="#53605a" font-size="19">Clean, dry and</text><text x="472" y="509" text-anchor="middle" fill="#53605a" font-size="19">undamaged skin.</text>
      <rect x="635" y="245" width="235" height="410" rx="24" fill="#eef3ef"/>
      <circle cx="752" cy="335" r="54" fill="#173f32"/><text x="752" y="346" text-anchor="middle" fill="#fff" font-size="31" font-weight="700">3</text>
      <text x="752" y="435" text-anchor="middle" fill="#173f32" font-size="24" font-weight="700">CONFIRM LOCATION</text>
      <text x="752" y="480" text-anchor="middle" fill="#53605a" font-size="19">Use the current</text><text x="752" y="509" text-anchor="middle" fill="#53605a" font-size="19">approved guide.</text>
      <rect x="915" y="245" width="210" height="410" rx="24" fill="#eef3ef"/>
      <circle cx="1020" cy="335" r="54" fill="#6f542b"/><text x="1020" y="346" text-anchor="middle" fill="#fff" font-size="31" font-weight="700">4</text>
      <text x="1020" y="435" text-anchor="middle" fill="#173f32" font-size="24" font-weight="700">FOLLOW LABEL</text>
      <text x="1020" y="480" text-anchor="middle" fill="#53605a" font-size="19">Observe current</text><text x="1020" y="509" text-anchor="middle" fill="#53605a" font-size="19">wear and cautions.</text>
    </g>`);
}

function preparationDiagram(productName, scoops, timing) {
  return frame(`${productName} · Preparation`, `${scoops} · 16 fl oz / 480 mL water · ${timing}`, `
    <g transform="translate(125 280)"><path d="M40 0h190l-18 330H58z" fill="#eaf4f5" stroke="#173f32" stroke-width="8"/><path d="M55 155h160l-10 160H65z" fill="#bfe5ed"/><text x="135" y="385" text-anchor="middle" fill="#173f32" font-family="Arial,sans-serif" font-size="25" font-weight="700">CLEAN, FILTERED WATER</text></g>
    <g transform="translate(470 290)"><ellipse cx="100" cy="55" rx="82" ry="44" fill="#d7bf91" stroke="#6f542b" stroke-width="7"/><rect x="174" y="42" width="210" height="28" rx="14" fill="#d7bf91" stroke="#6f542b" stroke-width="7"/><text x="100" y="135" text-anchor="middle" fill="#173f32" font-family="Arial,sans-serif" font-size="28" font-weight="700">${scoops}</text></g>
    <g transform="translate(480 500)"><path d="M0 0c80 65 180 65 260 0" fill="none" stroke="#b99252" stroke-width="12" stroke-linecap="round"/><path d="M235 -16l40 18-35 28" fill="none" stroke="#b99252" stroke-width="12"/></g>
    <rect x="790" y="285" width="300" height="300" rx="150" fill="#173f32"/><circle cx="940" cy="435" r="92" fill="#fff"/><line x1="940" y1="435" x2="940" y2="365" stroke="#173f32" stroke-width="12"/><line x1="940" y1="435" x2="1002" y2="466" stroke="#173f32" stroke-width="12"/><text x="940" y="635" text-anchor="middle" fill="#173f32" font-family="Arial,sans-serif" font-size="28" font-weight="700">${timing}</text>`);
}

write("aculife", "horse-overview-draft.svg", horseDiagram("Horse Overview", "TAN — LEFT · WHITE — RIGHT"));
write("aculife", "horse-left-side-draft.svg", horseDiagram("Left Side", "TAN — LEFT SIDE"));
write("aculife", "horse-right-side-draft.svg", horseDiagram("Right Side", "WHITE — RIGHT SIDE"));

for (const [id, name] of [
  ["icewave", "IceWave"], ["x39", "X39"], ["x49", "X49"], ["aeon", "Y-Age Aeon"],
  ["glutathione", "Y-Age Glutathione"], ["carnosine", "Y-Age Carnosine"]
]) {
  write(id, "rider-front-draft.svg", humanDiagram(name, "Front View"));
  write(id, "rider-back-draft.svg", humanDiagram(name, "Back View"));
}

write("cellergize-morning", "preparation-draft.svg", preparationDiagram("Cellergize Morning", "FOLLOW CURRENT LABEL", "MORNING USE"));
write("cellergize-evening", "preparation-draft.svg", preparationDiagram("Cellergize Evening", "FOLLOW CURRENT LABEL", "EVENING USE"));

console.log("Generated 17 licensed placement/preparation review visuals.");

for (const [directory, name, quantity] of [
  ["x39", "X39", "ONE PATCH"],
  ["x49", "X49", "ONE PATCH"],
  ["aeon", "Aeon", "ONE PATCH"],
  ["glutathione", "Glutathione", "ONE PATCH"],
  ["carnosine", "Carnosine", "ONE PATCH"],
  ["icewave", "IceWave", "WHITE + TAN"]
]) write(directory, "verified-use-method.svg", patchMethodDiagram(name, quantity));

// Empty silhouette drafts are intentionally not retained or published.
for (const directory of ["icewave", "x39", "x49", "aeon", "glutathione", "carnosine"]) {
  for (const filename of ["rider-front-draft.svg", "rider-back-draft.svg"]) {
    fs.rmSync(path.join(root, "assets", "placement", directory, filename), { force: true });
  }
}
