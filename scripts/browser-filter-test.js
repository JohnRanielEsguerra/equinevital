const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { spawn } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const port = 9337;
const viewport = process.argv[2] || process.env.VIEWPORT || "390,844";
const viewportLabel = viewport.replace(",", "x");
const outputDir = path.join(root, "artifacts", "rider-filters");
const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), "equinevital-filter-"));
const expected = {
  all: ["x39","x49","energy-enhancer","icewave","aeon","glutathione","carnosine","alavida","sp6-complete","cellergize-morning","cellergize-evening"],
  energy: ["x49","energy-enhancer","cellergize-morning"],
  performance: ["x39","x49","energy-enhancer"],
  recovery: ["x39","icewave","glutathione"],
  travel: ["aeon","glutathione"],
  healthyAging: ["x39","x49","carnosine"],
  daily: ["alavida","sp6-complete","cellergize-morning","cellergize-evening"]
};
const screenshots = new Set(viewport === "390,844" ? ["all", "energy", "recovery", "travel", "daily"] : []);
const delay = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

async function waitForJson(url, attempts = 50) {
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      const response = await fetch(url);
      if (response.ok) return response.json();
    } catch {}
    await delay(100);
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function run() {
  fs.mkdirSync(outputDir, { recursive: true });
  const server = spawn(process.execPath, ["server.js"], { cwd: root, stdio: "ignore" });
  const chrome = spawn(chromePath, [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--hide-scrollbars",
    `--window-size=${viewport}`,
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profileDir}`,
    "http://127.0.0.1:4173/#riders"
  ], { stdio: "ignore" });

  let socket;
  try {
    const pages = await waitForJson(`http://127.0.0.1:${port}/json`);
    const page = pages.find((entry) => entry.type === "page");
    if (!page) throw new Error("Chrome did not expose a page target");
    socket = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      socket.addEventListener("open", resolve, { once: true });
      socket.addEventListener("error", reject, { once: true });
    });

    let commandId = 0;
    const pending = new Map();
    const consoleErrors = [];
    socket.addEventListener("message", (event) => {
      const message = JSON.parse(event.data);
      if (message.method === "Runtime.exceptionThrown") consoleErrors.push(message.params.exceptionDetails.text);
      if (message.method === "Runtime.consoleAPICalled" && message.params.type === "error") consoleErrors.push("console.error");
      if (!message.id || !pending.has(message.id)) return;
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result);
    });
    const command = (method, params = {}) => new Promise((resolve, reject) => {
      const id = ++commandId;
      pending.set(id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params }));
    });
    const evaluate = async (expression) => {
      const result = await command("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
      if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
      return result.result.value;
    };

    await command("Page.enable");
    await command("Runtime.enable");
    for (let attempt = 0; attempt < 50; attempt += 1) {
      if (await evaluate("document.readyState === 'complete' && !!document.querySelector('[data-rider-filter]')")) break;
      await delay(100);
    }

    const results = [];
    for (const [filterId, expectedIds] of Object.entries(expected)) {
      await evaluate(`document.querySelector('[data-rider-filter="${filterId}"]').click()`);
      await delay(75);
      const state = await evaluate(`(() => {
        const cards = [...document.querySelectorAll('.rider-product-card')];
        const visible = cards.filter((card) => !card.hidden);
        const active = [...document.querySelectorAll('[data-rider-filter]')].filter((button) => button.getAttribute('aria-pressed') === 'true');
        const hiddenFocusable = cards.filter((card) => card.hidden).flatMap((card) => [...card.querySelectorAll('a,button,[tabindex]')]).filter((element) => element.tabIndex >= 0);
        return {
          visibleIds: visible.map((card) => card.dataset.productId),
          countText: document.querySelector('#rider-filter-status').textContent,
          title: document.querySelector('#rider-filter-title').textContent,
          description: document.querySelector('#rider-filter-description').textContent,
          activeIds: active.map((button) => button.dataset.riderFilter),
          hiddenFocusable: hiddenFocusable.length,
          duplicates: cards.length - new Set(cards.map((card) => card.dataset.productId)).size,
          overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth
        };
      })()`);
      const sortedActual = [...state.visibleIds].sort();
      const sortedExpected = [...expectedIds].sort();
      if (JSON.stringify(sortedActual) !== JSON.stringify(sortedExpected)) throw new Error(`${filterId}: visible IDs ${sortedActual} did not match ${sortedExpected}`);
      if (!state.countText.startsWith(`${expectedIds.length} rider product`)) throw new Error(`${filterId}: incorrect count "${state.countText}"`);
      if (state.activeIds.length !== 1 || state.activeIds[0] !== filterId) throw new Error(`${filterId}: incorrect active filter ${state.activeIds}`);
      if (!state.title || !state.description) throw new Error(`${filterId}: dynamic content missing`);
      if (state.hiddenFocusable !== 0 || state.duplicates !== 0 || state.overflow) throw new Error(`${filterId}: accessibility, duplication, or overflow failure`);

      let lastDrawerTitle = "";
      for (const productId of state.visibleIds) {
        const expectedTitle = await evaluate(`document.querySelector('.rider-product-card[data-product-id="${productId}"] h3').textContent`);
        await evaluate(`document.querySelector('.rider-product-card[data-product-id="${productId}"] [data-product-details]').click()`);
        await delay(50);
        const drawerState = await evaluate(`({
          open: document.querySelector('#product-drawer').classList.contains('is-open'),
          title: document.querySelector('#product-drawer-title').textContent,
          active: document.querySelector('[data-rider-filter][aria-pressed="true"]').dataset.riderFilter
        })`);
        if (!drawerState.open || drawerState.active !== filterId || drawerState.title !== expectedTitle) throw new Error(`${filterId}/${productId}: incorrect drawer or filter reset`);
        lastDrawerTitle = drawerState.title;
        await evaluate(`document.querySelector('.drawer-close').click()`);
        await delay(325);
        const afterClose = await evaluate(`({
          active: document.querySelector('[data-rider-filter][aria-pressed="true"]').dataset.riderFilter,
          visible: [...document.querySelectorAll('.rider-product-card')].filter((card) => !card.hidden).map((card) => card.dataset.productId)
        })`);
        if (afterClose.active !== filterId || JSON.stringify([...afterClose.visible].sort()) !== JSON.stringify(sortedExpected)) throw new Error(`${filterId}/${productId}: drawer close changed filter state`);
      }

      if (screenshots.has(filterId)) {
        await evaluate(`document.querySelector('#riders').scrollIntoView({block:'start'})`);
        const capture = await command("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
        fs.writeFileSync(path.join(outputDir, `${filterId}.png`), Buffer.from(capture.data, "base64"));
      }
      results.push({ filter: filterId, count: state.visibleIds.length, ids: state.visibleIds, drawersTested: state.visibleIds.length, lastDrawerTitle, pass: true });
    }
    await evaluate(`document.querySelector('[data-rider-filter="energy"]').focus()`);
    await evaluate(`document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}))`);
    if (await evaluate(`document.querySelector('[data-rider-filter="energy"]').getAttribute('aria-pressed')`) !== "true") throw new Error("Enter did not activate the Energy filter");
    await evaluate(`document.querySelector('[data-rider-filter="performance"]').focus()`);
    await evaluate(`document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:' ',bubbles:true,cancelable:true}))`);
    if (await evaluate(`document.querySelector('[data-rider-filter="performance"]').getAttribute('aria-pressed')`) !== "true") throw new Error("Space did not activate the Performance filter");
    if (consoleErrors.length) throw new Error(`Browser console errors: ${consoleErrors.join(", ")}`);
    console.log(JSON.stringify({ consoleErrors: consoleErrors.length, viewport: viewportLabel, results, screenshots: [...screenshots] }, null, 2));
  } finally {
    if (socket?.readyState === WebSocket.OPEN) socket.close();
    chrome.kill();
    server.kill();
    const waitForExit = (child) => child.exitCode !== null
      ? Promise.resolve()
      : new Promise((resolve) => {
        child.once("exit", resolve);
        setTimeout(resolve, 1200);
      });
    await Promise.all([waitForExit(chrome), waitForExit(server)]);
    for (let attempt = 0; attempt < 5; attempt += 1) {
      try {
        fs.rmSync(profileDir, { recursive: true, force: true });
        break;
      } catch (error) {
        if (attempt === 4) throw error;
        await delay(200);
      }
    }
  }
}

run().catch((error) => {
  console.error(error.stack || error.message);
  process.exitCode = 1;
});
