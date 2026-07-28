const os = require("node:os");
const fs = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "equinevital-science-"));
const appPort = 4186;
const debugPort = 9342;
const screenshotDir = path.join(root, "artifacts", "science-readability");
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitForJson(url) {
  for (let index = 0; index < 60; index += 1) {
    try {
      const response = await fetch(url);
      if (response.ok) return response.json();
    } catch {}
    await delay(100);
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function run() {
  fs.mkdirSync(screenshotDir, { recursive: true });
  const app = spawn(process.execPath, ["server.js"], {
    cwd: root,
    env: { ...process.env, PORT: String(appPort) },
    stdio: "ignore"
  });
  const chrome = spawn(chromePath, [
    "--headless=new", "--disable-gpu", "--no-sandbox", "--hide-scrollbars",
    "--window-size=1440,1000", `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${profile}`, `http://127.0.0.1:${appPort}/#science`
  ], { stdio: "ignore" });

  let socket;
  try {
    const targets = await waitForJson(`http://127.0.0.1:${debugPort}/json`);
    const page = targets.find((target) => target.type === "page");
    socket = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      socket.addEventListener("open", resolve, { once: true });
      socket.addEventListener("error", reject, { once: true });
    });
    let id = 0;
    const pending = new Map();
    const consoleErrors = [];
    socket.addEventListener("message", (event) => {
      const message = JSON.parse(event.data);
      if (message.method === "Runtime.exceptionThrown") consoleErrors.push(message.params.exceptionDetails.text);
      if (!message.id || !pending.has(message.id)) return;
      const task = pending.get(message.id);
      pending.delete(message.id);
      message.error ? task.reject(new Error(message.error.message)) : task.resolve(message.result);
    });
    const command = (method, params = {}) => new Promise((resolve, reject) => {
      const commandId = ++id;
      pending.set(commandId, { resolve, reject });
      socket.send(JSON.stringify({ id: commandId, method, params }));
    });
    const evaluate = async (expression) => {
      const result = await command("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
      if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
      return result.result.value;
    };
    await command("Runtime.enable");
    for (let index = 0; index < 50; index += 1) {
      if (await evaluate(`document.readyState === "complete" && !!document.querySelector("#research-dialog")`)) break;
      await delay(100);
    }

    const sourceAudit = await evaluate(`(() => {
      const dialog=document.querySelector('#research-dialog');
      const external=[...dialog.querySelectorAll('a[href^="https://"]')];
      const images=[...document.querySelectorAll('#science img')];
      return {
        categories:[...dialog.querySelectorAll('.research-category h3')].map((item)=>item.textContent.trim()),
        manufacturer:dialog.textContent.includes('manufacturer-hosted'),
        independent:dialog.textContent.includes('not AcuLife-specific'),
        negative:dialog.textContent.includes('no clinically significant effect'),
        linksSecure:external.every((link)=>link.protocol==='https:'&&link.target==='_blank'&&link.relList.contains('noopener')&&link.relList.contains('noreferrer')),
        images:images.map((image)=>({loaded:image.complete&&image.naturalWidth>0,alt:image.alt,width:image.getAttribute('width'),height:image.getAttribute('height'),loading:image.loading})),
        credits:document.querySelector('#science').textContent.includes('Barbara Olsen')&&document.querySelector('#science').textContent.includes('Christophe Paul'),
        navigation:!!document.querySelector('.desktop-nav a[href="#science"]'),
        contact:!!document.querySelector('#equinevital-contact-form')
      };
    })()`);
    if (sourceAudit.categories.length !== 3 || !sourceAudit.manufacturer || !sourceAudit.independent || !sourceAudit.negative ||
        !sourceAudit.linksSecure || !sourceAudit.credits || !sourceAudit.navigation || !sourceAudit.contact ||
        sourceAudit.images.length !== 2 || sourceAudit.images.some((image) => !image.loaded || !image.alt || !image.width || !image.height || image.loading !== "lazy")) {
      throw new Error("Science source, asset, or existing-function audit failed");
    }

    await evaluate(`document.querySelector('[data-research-open]').click()`);
    await delay(100);
    const opened = await evaluate(`(() => {
      const dialog=document.querySelector('#research-dialog');
      const rect=dialog.getBoundingClientRect();
      return {
        open:dialog.open,
        focus:document.activeElement.classList.contains('research-dialog-close'),
        scrollLocked:document.body.classList.contains('research-open'),
        centered:Math.abs((rect.left+rect.width/2)-innerWidth/2)<3,
        heightOk:rect.height<=innerHeight*.95
      };
    })()`);
    if (!Object.values(opened).every(Boolean)) throw new Error("Research dialog open state failed");

    await command("Input.dispatchKeyEvent", { type: "rawKeyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 });
    await command("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 });
    await delay(100);
    const escaped = await evaluate(`({
      closed:!document.querySelector('#research-dialog').open,
      focusReturned:document.activeElement.hasAttribute('data-research-open'),
      scrollRestored:!document.body.classList.contains('research-open')
    })`);
    if (!Object.values(escaped).every(Boolean)) throw new Error("Escape close or focus restoration failed");

    await evaluate(`document.querySelector('[data-research-open]').click()`);
    await delay(50);
    await evaluate(`document.querySelector('#research-dialog').dispatchEvent(new MouseEvent('click',{bubbles:true}))`);
    await delay(100);
    const backdrop = await evaluate(`({
      closed:!document.querySelector('#research-dialog').open,
      focusReturned:document.activeElement.hasAttribute('data-research-open'),
      scrollRestored:!document.body.classList.contains('research-open')
    })`);
    if (!Object.values(backdrop).every(Boolean)) throw new Error("Backdrop close failed");

    await evaluate(`document.querySelector('[data-research-target]').click()`);
    await delay(100);
    if (await evaluate(`document.activeElement.id`) !== "evidence-limitations") throw new Error("Source-policy focus target failed");
    await evaluate(`document.querySelector('.research-dialog-close').click()`);

    const guideResponse = await fetch(`http://127.0.0.1:${appPort}/downloads/equine-phototherapy-research-guide.html`);
    if (!guideResponse.ok || !(await guideResponse.text()).includes("Equine Phototherapy Research Reference Guide")) throw new Error("Local research guide failed");

    const responsive = [];
    for (const [width, height] of [[320,800], [375,812], [768,1024], [1024,900], [1440,1000], [1920,1080]]) {
      await command("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 768 });
      await evaluate(`document.querySelector('[data-research-open]').click()`);
      await delay(50);
      const result = await evaluate(`(() => {
        const dialog=document.querySelector('#research-dialog');
        const body=dialog.querySelector('.research-dialog-body');
        const rect=dialog.getBoundingClientRect();
        const title=dialog.querySelector('h2').getBoundingClientRect();
        const close=dialog.querySelector('.research-dialog-close').getBoundingClientRect();
        const px=(selector)=>parseFloat(getComputedStyle(dialog.querySelector(selector)).fontSize);
        const actions=[...dialog.querySelectorAll('.research-links a,.research-limitations>.button')];
        body.scrollTop=120;
        const scrollWorks=body.scrollHeight<=body.clientHeight||body.scrollTop>0;
        return {
          width:${width},
          overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth,
          dialogFits:rect.left>=-1&&rect.right<=innerWidth+1&&rect.height<=innerHeight*.95,
          closeClear:close.left>=title.right||close.top>=title.bottom||title.top>=close.bottom,
          scrollWorks,
          actionsReachable:actions.every((item)=>item.getBoundingClientRect().height>=44),
          cardBody:px('.research-card > p:not(.research-authors):not(.research-limit):not(.source-courtesy)'),
          metadata:px('.research-card dd'),
          sourceNote:px('.source-courtesy'),
          button:px('.research-links .button'),
          disclaimer:parseFloat(getComputedStyle(document.querySelector('#science .disclaimer')).fontSize)
        };
      })()`);
      responsive.push(result);
      if (result.overflow || !result.dialogFits || !result.closeClear || !result.scrollWorks || !result.actionsReachable ||
          result.cardBody < 15 || result.metadata < 14 || result.sourceNote < 13 || result.button < 15 || result.disclaimer < 15) {
        throw new Error(`Research readability failed at ${width}px: ${JSON.stringify(result)}`);
      }
      if (width === 375 || width === 1440) {
        await evaluate(`document.querySelector('.research-dialog-body').scrollTop=0`);
        const screenshot = await command("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
        fs.writeFileSync(path.join(screenshotDir, width === 375 ? "mobile-375.png" : "desktop-1440.png"), Buffer.from(screenshot.data, "base64"));
      }
      await evaluate(`document.querySelector('.research-dialog-close').click()`);
    }

    await command("Emulation.setDeviceMetricsOverride", { width: 1024, height: 900, deviceScaleFactor: 1, mobile: false });
    await command("Emulation.setPageScaleFactor", { pageScaleFactor: 2 });
    await evaluate(`document.querySelector('[data-research-open]').click()`);
    await delay(50);
    const zoom200 = await evaluate(`(() => {
      const dialog=document.querySelector('#research-dialog');
      const body=dialog.querySelector('.research-dialog-body');
      const last=dialog.querySelector('.research-limitations>.button');
      last.scrollIntoView({block:'end'});
      const rect=dialog.getBoundingClientRect();
      const lastRect=last.getBoundingClientRect();
      return {
        open:dialog.open,
        noPageOverflow:document.documentElement.scrollWidth<=document.documentElement.clientWidth,
        dialogFits:rect.left>=-1&&rect.right<=innerWidth+1,
        finalActionReachable:lastRect.bottom<=rect.bottom+1&&lastRect.top>=rect.top-1
      };
    })()`);
    if (!Object.values(zoom200).every(Boolean)) throw new Error(`200% zoom failed: ${JSON.stringify(zoom200)}`);
    await evaluate(`document.querySelector('.research-dialog-close').click()`);
    await command("Emulation.setPageScaleFactor", { pageScaleFactor: 1 });
    if (consoleErrors.length) throw new Error(`Console exceptions: ${consoleErrors.join(", ")}`);

    console.log(JSON.stringify({
      sources: "pass",
      assets: "pass",
      open: "pass",
      escape: "pass",
      backdrop: "pass",
      focusReturn: "pass",
      bodyScrollRestore: "pass",
      localGuide: "pass",
      responsive,
      zoom200,
      screenshots: [
        path.relative(root, path.join(screenshotDir, "mobile-375.png")),
        path.relative(root, path.join(screenshotDir, "desktop-1440.png"))
      ],
      consoleErrors: 0
    }, null, 2));
  } finally {
    if (socket?.readyState === WebSocket.OPEN) socket.close();
    chrome.kill();
    app.kill();
    await delay(500);
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
  }
}

run().catch((error) => {
  console.error(error.stack || error.message);
  process.exitCode = 1;
});
