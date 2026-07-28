const fs = require("node:fs");
const path = require("node:path");
const { faFacebookMessenger, faWhatsapp, faFacebook } = require("@fortawesome/free-brands-svg-icons");
const { faPhone, faEnvelope, faArrowUpRightFromSquare, faArrowDown } = require("@fortawesome/free-solid-svg-icons");

const output = path.resolve(__dirname, "..", "assets", "icons", "contact");
const icons = {
  messenger: faFacebookMessenger,
  whatsapp: faWhatsapp,
  facebook: faFacebook,
  phone: faPhone,
  envelope: faEnvelope,
  external: faArrowUpRightFromSquare,
  down: faArrowDown
};

fs.mkdirSync(output, { recursive: true });
for (const [name, icon] of Object.entries(icons)) {
  const [width, height, , , pathData] = icon.icon;
  const paths = Array.isArray(pathData) ? pathData : [pathData];
  const body = paths.map((value) => `<path fill="currentColor" d="${value}"/>`).join("");
  fs.writeFileSync(path.join(output, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">${body}</svg>\n`);
}
fs.copyFileSync(
  path.resolve(__dirname, "..", "node_modules", "@fortawesome", "free-brands-svg-icons", "LICENSE.txt"),
  path.join(output, "LICENSE-font-awesome-free.txt")
);
