const http = require("node:http");
const os = require("node:os");
const fs = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "equinevital-contact-"));
const appPort = 4189;
const debugPort = 9341;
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
  let providerMode = "accept";
  const providerRequests = [];
  const provider = http.createServer((request, response) => {
    let body = "";
    request.on("data", (chunk) => { body += chunk; });
    request.on("end", () => {
      providerRequests.push(JSON.parse(body));
      if (providerMode === "reject") return response.writeHead(502, { "Content-Type": "application/json" }).end('{"error":"rejected"}');
      response.writeHead(200, { "Content-Type": "application/json" }).end('{"id":"browser_acceptance_123"}');
    });
  });
  await new Promise((resolve) => provider.listen(0, "127.0.0.1", resolve));
  const providerPort = provider.address().port;
  const app = spawn(process.execPath, ["server.js"], {
    cwd: root,
    env: {
      ...process.env,
      PORT: String(appPort),
      EMAIL_PROVIDER_API_KEY: "browser-test-key",
      CONTACT_RECIPIENT_EMAIL: "equinevitalhealth@gmail.com",
      CONTACT_FROM_EMAIL: "EquineVital Website <contact@verified.example>",
      EMAIL_PROVIDER_URL: `http://127.0.0.1:${providerPort}/emails`
    },
    stdio: "ignore"
  });
  const chrome = spawn(chromePath, [
    "--headless=new", "--disable-gpu", "--no-sandbox", "--hide-scrollbars",
    "--window-size=375,900", `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${profile}`, `http://127.0.0.1:${appPort}/#contact`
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
      if (await evaluate(`document.readyState === "complete" && !!document.querySelector("#equinevital-contact-form")`)) break;
      await delay(100);
    }

    const links = await evaluate(`(() => {
      const links = [...document.querySelectorAll('.contact-method')];
      return links.map((link) => ({href:link.getAttribute('href'),target:link.target,rel:link.rel,label:link.getAttribute('aria-label')}));
    })()`);
    if (links.length !== 5) throw new Error("Expected five contact methods");
    if (!links[0].href.includes("m.me/equinevitalhorsehealth") || links[0].target !== "_blank") throw new Error("Messenger link failed");
    if (!links[1].href.includes("wa.me/639708284526?text=") || !links[1].href.includes("%20")) throw new Error("WhatsApp link failed");
    if (!links[2].href.includes("facebook.com/equinevitalhorsehealth")) throw new Error("Facebook link failed");
    if (links[3].href !== "tel:+639708284526" || links[3].target) throw new Error("Phone link failed");
    if (links[4].href !== "#equinevital-contact-form" || links[4].href.includes("mailto:")) throw new Error("Email Enquiry link failed");
    await evaluate(`document.querySelector('[data-contact-form-link]').click()`);
    await delay(500);
    if (await evaluate(`document.activeElement.id`) !== "full-name") throw new Error("Email Enquiry did not focus Full Name");

    await evaluate(`(() => {
      const form=document.querySelector('#equinevital-contact-form');
      form.elements.name.value='123456'; form.elements.email.value='user@'; form.elements.country.value='12345';
      form.elements.role.value='Horse Owner'; form.elements.help.value='Product Guidance'; form.elements.message.value='Hi';
      form.elements.consent.checked=false; form.requestSubmit();
    })()`);
    await delay(100);
    const invalidState = await evaluate(`({
      alert: document.querySelector('#form-status').getAttribute('role'),
      invalid: [...document.querySelectorAll('#equinevital-contact-form [aria-invalid="true"]')].map((field)=>field.id),
      focus: document.activeElement.id
    })`);
    if (invalidState.alert !== "alert" || invalidState.invalid.length < 5 || invalidState.focus !== "form-status" || providerRequests.length !== 0) throw new Error("Client validation failed");

    await evaluate(`(() => {
      window.__contactRealFetch=window.fetch;
      window.fetch=async()=>new Response('<!doctype html><title>Not found</title>',{status:404,headers:{'Content-Type':'text/html'}});
      const form=document.querySelector('#equinevital-contact-form');
      form.elements.name.value='Endpoint Tester'; form.elements.email.value='endpoint.tester@valid.example';
      form.elements.phone.value=''; form.elements.country.value='Philippines'; form.elements.role.value='Other';
      form.elements.help.value='IceWave'; form.elements.message.value='Please preserve this endpoint diagnostic enquiry.';
      form.elements.consent.checked=true; form.requestSubmit();
    })()`);
    await delay(100);
    const missingEndpoint = await evaluate(`({
      message:document.querySelector('#form-status').textContent,
      preserved:document.querySelector('#message').value
    })`);
    if (!missingEndpoint.message.includes("endpoint was not found") || !missingEndpoint.preserved.includes("preserve this endpoint")) throw new Error("Endpoint-not-found diagnostic failed");

    await evaluate(`(() => {
      window.fetch=async()=>new Response(JSON.stringify({
        ok:false,
        code:'CONTACT_UNAVAILABLE',
        message:'Online form submission is temporarily unavailable. Please use one of our other contact options.'
      }),{status:503,headers:{'Content-Type':'application/json'}});
      const form=document.querySelector('#equinevital-contact-form');
      form.elements.name.value='Disabled State Tester'; form.elements.email.value='maria.santos@example.org';
      form.elements.phone.value=''; form.elements.country.value='Philippines'; form.elements.role.value='Other';
      form.elements.help.value='Product Guidance'; form.elements.message.value='Please preserve this disabled-state enquiry.';
      form.elements.consent.checked=true; form.requestSubmit();
    })()`);
    await delay(100);
    const disabledState = await evaluate(`({
      message:document.querySelector('#form-status').textContent,
      preservedName:document.querySelector('#full-name').value,
      preservedMessage:document.querySelector('#message').value,
      success:document.querySelector('#form-status').textContent.includes('Email sent'),
      enabled:!document.querySelector('[type=submit]').disabled
    })`);
    if (!disabledState.message.includes("Online form submission is temporarily unavailable. Please use one of our other contact options.") ||
        !disabledState.preservedName.includes("Disabled State Tester") ||
        !disabledState.preservedMessage.includes("preserve this disabled-state enquiry") ||
        disabledState.success || !disabledState.enabled) throw new Error("Disabled contact state failed");
    await evaluate(`window.fetch=window.__contactRealFetch; delete window.__contactRealFetch`);

    await evaluate(`(() => {
      const form=document.querySelector('#equinevital-contact-form');
      form.elements.name.value='Maria Santos'; form.elements.email.value='maria.santos@example.org';
      form.elements.phone.value='+63 970 123 4567'; form.elements.country.value='Philippines';
      form.elements.role.value='Horse Owner'; form.elements.help.value='Product Guidance';
      form.elements.message.value='I would like more information about your horse wellness products.';
      form.elements.consent.checked=true;
      form.dispatchEvent(new SubmitEvent('submit',{bubbles:true,cancelable:true,submitter:form.querySelector('[type=submit]')}));
      form.dispatchEvent(new SubmitEvent('submit',{bubbles:true,cancelable:true,submitter:form.querySelector('[type=submit]')}));
    })()`);
    for (let index = 0; index < 50; index += 1) {
      if ((await evaluate(`document.querySelector('#form-status').textContent`)).includes("Email sent")) break;
      await delay(100);
    }
    const success = await evaluate(`({
      text:document.querySelector('#form-status').textContent,
      role:document.querySelector('#form-status').getAttribute('role'),
      focus:document.activeElement.textContent,
      reset:document.querySelector('#full-name').value
    })`);
    if (!success.text.includes("Email sent") || !success.text.includes("reply as soon as possible") || success.role !== "status" || success.reset !== "" || providerRequests.length !== 1) throw new Error("Confirmed success or duplicate prevention failed");
    if (providerRequests[0].to[0] !== "equinevitalhealth@gmail.com" || providerRequests[0].reply_to !== "maria.santos@example.org") throw new Error("Recipient or Reply-To failed");

    providerMode = "reject";
    await evaluate(`(() => {
      const form=document.querySelector('#equinevital-contact-form');
      form.elements.name.value='Failure Tester'; form.elements.email.value='failure.tester@valid.example';
      form.elements.phone.value=''; form.elements.country.value='United Kingdom'; form.elements.role.value='Rider';
      form.elements.help.value='Ordering'; form.elements.message.value='Please preserve this enquiry when delivery fails.';
      form.elements.consent.checked=true; form.requestSubmit();
    })()`);
    for (let index = 0; index < 50; index += 1) {
      if ((await evaluate(`document.querySelector('#form-status').textContent`)).includes("could not send")) break;
      await delay(100);
    }
    const failure = await evaluate(`({
      role:document.querySelector('#form-status').getAttribute('role'),
      preserved:document.querySelector('#message').value,
      enabled:!document.querySelector('[type=submit]').disabled
    })`);
    if (failure.role !== "alert" || !failure.preserved.includes("preserve this enquiry") || !failure.enabled) throw new Error("Failure state did not preserve data");

    const responsive = [];
    for (const [width, height] of [[320,800],[375,900],[768,1024],[1024,900],[1440,1000]]) {
      await command("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 768 });
      responsive.push({ width, overflow: await evaluate(`document.documentElement.scrollWidth > document.documentElement.clientWidth`) });
    }
    if (responsive.some((result) => result.overflow)) throw new Error("Responsive overflow detected");
    if (consoleErrors.length) throw new Error(`Console exceptions: ${consoleErrors.join(", ")}`);
    console.log(JSON.stringify({ links: "pass", validation: "pass", disabledState: "pass", backendAcceptance: "mock-provider accepted", duplicateRequests: providerRequests.length === 2 ? "pass" : "fail", failurePreserved: true, responsive, consoleErrors: 0 }, null, 2));
  } finally {
    if (socket?.readyState === WebSocket.OPEN) socket.close();
    chrome.kill();
    app.kill();
    provider.close();
    await delay(500);
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
  }
}

run().catch((error) => {
  console.error(error.stack || error.message);
  process.exitCode = 1;
});
