const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawn } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "equinevital-experiences-"));
const outputDir = path.join(root, "artifacts", "trusted-experiences-compact");
const appPort = 4188;
const debugPort = 9344;
const originalHeights = { 320: 23938, 375: 23645, 768: 12373, 1024: 13077, 1440: 10287, 1920: 10314 };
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
  fs.mkdirSync(outputDir, { recursive: true });
  const app = spawn(process.execPath, ["server.js"], {
    cwd: root,
    env: { ...process.env, PORT: String(appPort) },
    stdio: "ignore"
  });
  const chrome = spawn(chromePath, [
    "--headless=new", "--disable-gpu", "--no-sandbox",
    "--window-size=1440,1000", `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${profile}`, `http://127.0.0.1:${appPort}/#testimonials`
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
    for (let index = 0; index < 60; index += 1) {
      if (await evaluate(`document.readyState==="complete"&&document.querySelectorAll(".experience-directory-card").length===18`)) break;
      await delay(100);
    }
    await evaluate(`document.documentElement.style.scrollBehavior="auto"`);

    const integrity = await evaluate(`(() => {
      const section=document.querySelector("#testimonials");
      const dialog=document.querySelector("#experience-directory-dialog");
      const featured=section.querySelectorAll(".experience-featured__card");
      const placeholders=[...document.querySelectorAll(".experience-placeholder")];
      const links=[...document.querySelectorAll(".experience-featured__source,.experience-directory-card>.experience-card__source")];
      return {
        oneFeatured:featured.length===1,
        featuredProfiles:section.querySelectorAll(".experience-profile-button").length===8,
        directoryCards:dialog.querySelectorAll(".experience-directory-card").length===18,
        noUnverifiedImages:document.querySelectorAll("#testimonials img,#experience-directory-dialog img").length===0,
        placeholders:placeholders.length===19&&placeholders.every((item)=>item.textContent.includes("Portrait not published")||item.classList.contains("experience-placeholder--compact")),
        sources:links.length===19&&links.every((link)=>link.protocol==="https:"&&link.target==="_blank"&&link.relList.contains("noopener")&&link.relList.contains("noreferrer")),
        separated:section.textContent.includes("separately from scientific research")&&section.textContent.includes("not scientific evidence"),
        dialogLabelled:dialog.getAttribute("role")==="dialog"&&dialog.getAttribute("aria-modal")==="true"&&dialog.getAttribute("aria-labelledby")==="experience-directory-title",
        order:!!(section.compareDocumentPosition(document.querySelector("#faq"))&Node.DOCUMENT_POSITION_FOLLOWING)
      };
    })()`);
    if (!Object.values(integrity).every(Boolean)) throw new Error(`Compact experience integrity failed: ${JSON.stringify(integrity)}`);

    const carousel = await evaluate(`(() => {
      const before=document.querySelector(".experience-featured__name").textContent;
      document.querySelector("[data-experience-next]").click();
      const after=document.querySelector(".experience-featured__name").textContent;
      const position=document.querySelector("[data-experience-position]").textContent;
      document.querySelector("[data-experience-previous]").click();
      return {before,after,position,restored:document.querySelector(".experience-featured__name").textContent===before};
    })()`);
    if (carousel.before !== "Martha Josey" || carousel.after !== "R. E. Josey" || carousel.position !== "2 of 8" || !carousel.restored) {
      throw new Error(`Carousel failed: ${JSON.stringify(carousel)}`);
    }

    await evaluate(`document.querySelector("[data-experience-directory-open]").click()`);
    await delay(50);
    const opened = await evaluate(`(() => {
      const dialog=document.querySelector("#experience-directory-dialog");
      return {open:dialog.open,focus:document.activeElement.classList.contains("experience-directory__close"),locked:document.body.classList.contains("experiences-open")};
    })()`);
    if (!Object.values(opened).every(Boolean)) throw new Error(`Directory open failed: ${JSON.stringify(opened)}`);

    const filters = await evaluate(`(async()=> {
      const results={};
      for(const button of document.querySelectorAll(".experience-filter")){
        button.click();
        await new Promise((resolve)=>requestAnimationFrame(resolve));
        results[button.textContent]=document.querySelectorAll(".experience-directory-card:not([hidden])").length;
      }
      return results;
    })()`);
    const expectedFilters = { All: 18, Champions: 6, Riders: 12, Trainers: 6, Veterinarians: 3, "Horse Owners": 10 };
    if (JSON.stringify(filters) !== JSON.stringify(expectedFilters)) throw new Error(`Directory filters failed: ${JSON.stringify(filters)}`);

    const searchResults = await evaluate(`(async()=> {
      document.querySelector('[data-experience-filter="all"]').click();
      const input=document.querySelector("#experience-search");
      input.value="Italy";input.dispatchEvent(new Event("input",{bubbles:true}));
      await new Promise((resolve)=>requestAnimationFrame(resolve));
      const italy=document.querySelectorAll(".experience-directory-card:not([hidden])").length;
      input.value="Martha Josey";input.dispatchEvent(new Event("input",{bubbles:true}));
      await new Promise((resolve)=>requestAnimationFrame(resolve));
      const martha=document.querySelectorAll(".experience-directory-card:not([hidden])").length;
      input.value="";input.dispatchEvent(new Event("input",{bubbles:true}));
      return {italy,martha};
    })()`);
    if (searchResults.italy !== 1 || searchResults.martha !== 1) throw new Error(`Directory search failed: ${JSON.stringify(searchResults)}`);

    await command("Input.dispatchKeyEvent", { type: "rawKeyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 });
    await command("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 });
    await delay(50);
    const escaped = await evaluate(`({closed:!document.querySelector("#experience-directory-dialog").open,returned:document.activeElement.hasAttribute("data-experience-directory-open"),restored:!document.body.classList.contains("experiences-open")})`);
    if (!Object.values(escaped).every(Boolean)) throw new Error(`Directory Escape failed: ${JSON.stringify(escaped)}`);

    await evaluate(`document.querySelector("[data-experience-directory-open]").click()`);
    await delay(30);
    await evaluate(`document.querySelector("#experience-directory-dialog").dispatchEvent(new MouseEvent("click",{bubbles:true}))`);
    await delay(30);
    if (!(await evaluate(`!document.querySelector("#experience-directory-dialog").open`))) throw new Error("Directory backdrop close failed");

    const responsive = [];
    for (const [width, height] of [[320,800], [375,812], [768,1024], [1024,900], [1440,1000], [1920,1080]]) {
      await command("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 768 });
      await evaluate(`{const section=document.querySelector("#testimonials");scrollTo(0,section.getBoundingClientRect().top+scrollY)}`);
      await delay(50);
      const result = await evaluate(`(() => {
        const section=document.querySelector("#testimonials");
        const rect=section.getBoundingClientRect();
        const card=section.querySelector(".experience-featured__card");
        const summary=card.querySelector(".experience-featured__summary");
        const visibleProfiles=section.querySelectorAll(".experience-featured__card").length;
        return {
          width:${width},
          overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth,
          oneFeatured:visibleProfiles===1,
          sectionHeight:Math.round(rect.height),
          originalHeight:${originalHeights[width]},
          reduction:Math.round((1-rect.height/${originalHeights[width]})*1000)/10,
          contained:rect.left>=-1&&rect.right<=innerWidth+1,
          cardContained:card.getBoundingClientRect().left>=rect.left&&card.getBoundingClientRect().right<=rect.right,
          summarySize:parseFloat(getComputedStyle(summary).fontSize),
          summaryLineHeight:parseFloat(getComputedStyle(summary).lineHeight),
          placeholder:card.querySelector(".experience-placeholder__notice").textContent==="Portrait not published",
          controls:[...section.querySelectorAll("button")].every((button)=>button.getBoundingClientRect().height>=42)
        };
      })()`);
      responsive.push(result);
      if (result.overflow || !result.oneFeatured || result.reduction < 85 || !result.contained || !result.cardContained ||
          result.summarySize < 16 || result.summaryLineHeight < 26 || !result.placeholder || !result.controls) {
        throw new Error(`Compact experience layout failed at ${width}px: ${JSON.stringify(result)}`);
      }
      if ([375, 768, 1440].includes(width)) {
        await evaluate(`document.querySelectorAll(".site-header,.skip-link").forEach((item)=>item.style.visibility="hidden")`);
        await delay(25);
        const screenshot = await command("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
        fs.writeFileSync(path.join(outputDir, `${width === 375 ? "mobile" : width === 768 ? "tablet" : "desktop"}-${width}.png`), Buffer.from(screenshot.data, "base64"));
        await evaluate(`document.querySelectorAll(".site-header,.skip-link").forEach((item)=>item.style.visibility="")`);
      }
    }

    await command("Emulation.setDeviceMetricsOverride", { width: 768, height: 900, deviceScaleFactor: 1, mobile: false });
    await evaluate(`document.querySelector("[data-experience-directory-open]").click()`);
    await delay(30);
    const modalLayout = await evaluate(`(() => {
      const dialog=document.querySelector("#experience-directory-dialog");
      const grid=dialog.querySelector(".experience-directory__grid");
      const rect=dialog.getBoundingClientRect();
      return {fits:rect.left>=0&&rect.right<=innerWidth&&rect.height<=innerHeight*.93,columns:getComputedStyle(grid).gridTemplateColumns.split(" ").length,scrolls:dialog.querySelector(".experience-directory__body").scrollHeight>dialog.querySelector(".experience-directory__body").clientHeight};
    })()`);
    if (!modalLayout.fits || modalLayout.columns !== 2 || !modalLayout.scrolls) throw new Error(`Directory responsive layout failed: ${JSON.stringify(modalLayout)}`);
    const expandedSummary = await evaluate(`(() => {
      const card=document.querySelector(".experience-directory-card");
      const button=card.querySelector(".experience-directory-card__expand");
      button.click();
      const expanded=button.getAttribute("aria-expanded")==="true"&&card.classList.contains("is-expanded");
      button.click();
      return expanded&&button.getAttribute("aria-expanded")==="false"&&!card.classList.contains("is-expanded");
    })()`);
    if (!expandedSummary) throw new Error("Directory full-summary control failed");
    const modalScreenshot = await command("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
    fs.writeFileSync(path.join(outputDir, "directory-tablet-768.png"), Buffer.from(modalScreenshot.data, "base64"));
    await evaluate(`document.querySelector(".experience-directory__close").click()`);

    await command("Emulation.setDeviceMetricsOverride", { width: 512, height: 450, deviceScaleFactor: 1, mobile: false });
    await command("Emulation.setPageScaleFactor", { pageScaleFactor: 2 });
    const zoom200 = await evaluate(`(() => {
      const section=document.querySelector("#testimonials");
      const bounds=section.getBoundingClientRect();
      const card=section.querySelector(".experience-featured__card").getBoundingClientRect();
      return {contained:card.left>=bounds.left-1&&card.right<=bounds.right+1,visible:card.height>0,oneFeatured:section.querySelectorAll(".experience-featured__card").length===1};
    })()`);
    if (!Object.values(zoom200).every(Boolean)) throw new Error(`Compact experience 200% zoom failed: ${JSON.stringify(zoom200)}`);
    if (consoleErrors.length) throw new Error(`Console exceptions: ${consoleErrors.join(", ")}`);

    console.log(JSON.stringify({
      integrity, carousel, filters, searchResults, opened, escaped, responsive, modalLayout, expandedSummary, zoom200,
      screenshots: ["artifacts/trusted-experiences-compact/mobile-375.png", "artifacts/trusted-experiences-compact/tablet-768.png", "artifacts/trusted-experiences-compact/desktop-1440.png", "artifacts/trusted-experiences-compact/directory-tablet-768.png"],
      consoleErrors: 0
    }, null, 2));
  } finally {
    if (socket?.readyState === WebSocket.OPEN) socket.close();
    chrome.kill();
    app.kill();
    await delay(400);
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
  }
}

run().catch((error) => {
  console.error(error.stack || error.message);
  process.exitCode = 1;
});
