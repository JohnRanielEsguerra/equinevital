const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawn } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "equinevital-why-"));
const outputDir = path.join(root, "artifacts", "why-equinevital");
const appPort = 4187;
const debugPort = 9343;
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
    `--user-data-dir=${profile}`, `http://127.0.0.1:${appPort}/#benefits`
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
      if (await evaluate(`document.readyState==="complete"&&!!document.querySelector(".why-equinevital__card")`)) break;
      await delay(100);
    }
    await evaluate(`document.documentElement.style.scrollBehavior="auto"`);

    const responsive = [];
    for (const [width, height] of [[320,800], [375,812], [768,1024], [1024,900], [1440,1000], [1920,1080]]) {
      await command("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 768 });
      await evaluate(`{const section=document.querySelector("#benefits");scrollTo(0,section.getBoundingClientRect().top+scrollY)}`);
      await delay(100);
      const result = await evaluate(`(() => {
        const section=document.querySelector("#benefits");
        const header=section.querySelector(".why-equinevital__header");
        const intro=section.querySelector(".why-equinevital__intro");
        const grid=section.querySelector(".why-equinevital__grid");
        const cards=[...grid.children];
        const points=[...section.querySelectorAll(".why-equinevital__points li")];
        const icons=[...section.querySelectorAll(".why-equinevital__icon")];
        const columns=getComputedStyle(grid).gridTemplateColumns.split(" ").length;
        const headerRect=header.getBoundingClientRect();
        const firstCard=cards[0].getBoundingClientRect();
        const channel=(value)=>{value/=255;return value<=.04045?value/12.92:((value+.055)/1.055)**2.4;};
        const luminance=(rgb)=>.2126*channel(rgb[0])+.7152*channel(rgb[1])+.0722*channel(rgb[2]);
        const contrast=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
        const blend=(front,alpha,back)=>front.map((value,index)=>Math.round(value*alpha+back[index]*(1-alpha)));
        const forest=[14,45,36];
        const cardBackground=blend([255,255,255],.025,forest);
        const contrastSufficient=[
          contrast(blend([255,255,255],.84,forest),forest),
          contrast(blend([255,255,255],.84,cardBackground),cardBackground),
          contrast([242,245,243],cardBackground),
          contrast(blend([255,255,255],.78,forest),forest),
          contrast([226,197,142],forest)
        ].every((ratio)=>ratio>=4.5);
        return {
          width:${width},
          overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth,
          cards:cards.length,
          columns,
          expectedColumns:${width}>=820?2:1,
          headingClear:headerRect.bottom<=firstCard.top,
          introWidth:intro.getBoundingClientRect().width,
          introReadable:parseFloat(getComputedStyle(intro).fontSize)>=16,
          cardTextReadable:cards.every((card)=>parseFloat(getComputedStyle(card.querySelector("p")).fontSize)>=15.5),
          pointTextReadable:points.every((point)=>parseFloat(getComputedStyle(point).fontSize)>=15),
          semanticLists:section.querySelectorAll("ul.why-equinevital__points").length===4,
          decorativeIcons:icons.length===4&&icons.every((icon)=>icon.getAttribute("aria-hidden")==="true"),
          cardsNotInteractive:cards.every((card)=>!card.matches("a,button")&&!card.hasAttribute("tabindex")),
          contrastSufficient,
          sectionHeight:Math.round(section.getBoundingClientRect().height)
        };
      })()`);
      responsive.push(result);
      if (result.overflow || result.cards !== 4 || result.columns !== result.expectedColumns || !result.headingClear ||
          !result.introReadable || !result.cardTextReadable || !result.pointTextReadable || !result.semanticLists ||
          !result.decorativeIcons || !result.cardsNotInteractive || !result.contrastSufficient) {
        throw new Error(`Why EquineVital layout failed at ${width}px: ${JSON.stringify(result)}`);
      }
      if (width === 375 || width === 1440) {
        await evaluate(`document.querySelectorAll(".site-header,.skip-link").forEach((item)=>item.style.visibility="hidden")`);
        await delay(40);
        const screenshotOptions = width === 1440
          ? { format: "png", captureBeyondViewport: true, clip: await evaluate(`(() => {const rect=document.querySelector("#benefits").getBoundingClientRect();return {x:0,y:scrollY+rect.top,width:innerWidth,height:rect.height,scale:1};})()`) }
          : { format: "png", captureBeyondViewport: false };
        const image = await command("Page.captureScreenshot", screenshotOptions);
        fs.writeFileSync(path.join(outputDir, width === 375 ? "mobile-375.png" : "desktop-1440.png"), Buffer.from(image.data, "base64"));
        if (width === 375) {
          await evaluate(`scrollTo(0,document.querySelector("#benefits").offsetTop+document.querySelector("#benefits").offsetHeight-innerHeight)`);
          await delay(40);
          const bottom = await command("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
          fs.writeFileSync(path.join(outputDir, "mobile-375-bottom.png"), Buffer.from(bottom.data, "base64"));
        }
        await evaluate(`document.querySelectorAll(".site-header,.skip-link").forEach((item)=>item.style.visibility="")`);
      }
    }

    await command("Emulation.setDeviceMetricsOverride", { width: 512, height: 450, deviceScaleFactor: 1, mobile: false });
    await command("Emulation.setPageScaleFactor", { pageScaleFactor: 2 });
    await evaluate(`document.querySelector("#benefits").scrollIntoView({block:"start"})`);
    const zoom200 = await evaluate(`(() => {
      const section=document.querySelector("#benefits");
      const sectionRect=section.getBoundingClientRect();
      const content=[section.querySelector(".why-equinevital__header"),...section.querySelectorAll(".why-equinevital__card")];
      return {
        noOverflow:content.every((item)=>{const rect=item.getBoundingClientRect();return rect.left>=sectionRect.left-1&&rect.right<=sectionRect.right+1;}),
        cardsVisible:[...section.querySelectorAll(".why-equinevital__card")].every((card)=>card.getBoundingClientRect().width>0&&card.scrollHeight===card.clientHeight),
        titleVisible:section.querySelector("h2").getBoundingClientRect().height>0
      };
    })()`);
    if (!Object.values(zoom200).every(Boolean)) throw new Error(`Why EquineVital 200% zoom failed: ${JSON.stringify(zoom200)}`);
    if (consoleErrors.length) throw new Error(`Console exceptions: ${consoleErrors.join(", ")}`);

    console.log(JSON.stringify({
      responsive,
      zoom200,
      screenshots: ["artifacts/why-equinevital/mobile-375.png", "artifacts/why-equinevital/mobile-375-bottom.png", "artifacts/why-equinevital/desktop-1440.png"],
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
