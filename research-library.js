(function () {
  "use strict";
  const root = document.querySelector("#science");
  if (!root) return;
  const results = root.querySelector("#research-results");
  const search = root.querySelector("#research-search");
  const product = root.querySelector("#research-product");
  const type = root.querySelector("#research-evidence");
  const count = root.querySelector("#research-count");
  const summary = root.querySelector("#research-summary");
  const more = root.querySelector("#research-more");
  const viewer = document.querySelector("#study-viewer");
  const frame = viewer?.querySelector("iframe");
  let studies = [];
  let showAll = false;
  let lastViewerTrigger = null;
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[character]));
  const slug = (value) => String(value).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const searchable = (study) => [study.title,study.product,study.authors.join(" "),study.year,study.studyType,study.summary,study.keywords.join(" ")].join(" ").toLowerCase();
  const sourceLabel = (study) => study.sourceType === "Registered Trial" ? "ClinicalTrials.gov" : study.peerReviewed ? "Peer-Reviewed Journal" : study.companySponsored ? "LifeWave Research" : study.sourceType;
  const matchesType = (study, selected) => selected === "all" || (selected === "clinical" && /controlled|clinical|interventional/i.test(study.studyType)) || (selected === "pilot" && /pilot/i.test(study.studyType)) || (selected === "published" && study.peerReviewed) || (selected === "reports" && /report|company/i.test(study.sourceType));

  function actions(study) {
    const items = [];
    if (study.pdfUrl) items.push(`<button class="button button-small button-light" type="button" data-view-study data-id="${esc(study.id)}">View Study</button>`,`<a href="${esc(study.pdfUrl)}" target="_blank" rel="noopener noreferrer">Open PDF <span aria-hidden="true">↗</span></a>`,`<a href="${esc(study.pdfUrl)}" download>Download PDF</a>`);
    if (study.sourceUrl && study.sourceUrl !== study.pdfUrl) items.push(`<a href="${esc(study.sourceUrl)}"${study.sourceUrl.startsWith("http") ? ' target="_blank" rel="noopener noreferrer"' : ""}>View Source${study.sourceUrl.startsWith("http") ? ' <span aria-hidden="true">↗</span>' : ""}</a>`);
    return items.join("");
  }

  function row(study) {
    const panelId = `study-${slug(study.id)}`;
    return `<article class="study-row"><h4><button class="study-row__toggle" type="button" aria-expanded="false" aria-controls="${panelId}"><span class="study-meta"><span class="study-product">${esc(study.product)}</span><span class="study-year">${esc(study.year || "Year not stated")}</span></span><span class="study-title">${esc(study.title)}</span><span class="study-type">${esc(study.studyType)}</span><span class="study-plus" aria-hidden="true">+</span></button></h4><div class="study-drawer" id="${panelId}" hidden><div class="study-drawer__summary"><section><h5>What Was Studied</h5><p>${esc(study.summary)}</p></section><section><h5>What Was Found</h5><p>${esc(study.findings)}</p></section><section><h5>Source</h5><p>${esc(sourceLabel(study))} · ${esc(study.population === "Equine" ? "Equine Study" : study.population === "Human" ? "Human Study" : "Technical Study")}</p></section></div><div class="study-actions">${actions(study)}</div></div></article>`;
  }

  function render() {
    const query = search.value.trim().toLowerCase();
    const filtered = studies.filter((study) => (product.value === "all" || study.product === product.value) && matchesType(study,type.value) && (!query || searchable(study).includes(query)));
    const visible = showAll ? filtered : filtered.slice(0,6);
    count.textContent = query ? `${filtered.length} ${filtered.length === 1 ? "result" : "results"} for “${search.value.trim()}”` : `${filtered.length} ${filtered.length === 1 ? "study" : "studies"}`;
    summary.textContent = product.value === "all" ? "" : product.options[product.selectedIndex].text;
    results.innerHTML = visible.length ? visible.map(row).join("") : '<div class="research-empty"><p>No matching studies found.</p><button class="button button-small" type="button" data-clear-research>Clear Filters</button></div>';
    more.hidden = filtered.length <= 6; more.textContent = showAll ? "Show Fewer Studies" : `View More Studies (${filtered.length - 6})`;
  }

  [search,product,type].forEach((control) => control.addEventListener(control === search ? "input" : "change", () => { showAll = false; render(); }));
  more.addEventListener("click", () => { showAll = !showAll; render(); more.focus(); });
  results.addEventListener("click", (event) => {
    if (event.target.closest("[data-clear-research]")) { search.value = ""; product.value = type.value = "all"; showAll = false; render(); search.focus(); return; }
    const toggle = event.target.closest(".study-row__toggle");
    if (toggle) { const panel = document.getElementById(toggle.getAttribute("aria-controls")); const open = toggle.getAttribute("aria-expanded") === "true"; toggle.setAttribute("aria-expanded",String(!open)); panel.hidden = open; toggle.querySelector(".study-plus").textContent = open ? "+" : "−"; return; }
    const view = event.target.closest("[data-view-study]"); if (view) openViewer(studies.find((study) => study.id === view.dataset.id),view);
  });
  function openViewer(study,trigger) { if (!viewer || !study?.pdfUrl) return; lastViewerTrigger=trigger; viewer.querySelector("#study-viewer-title").textContent=study.title; viewer.querySelector("#study-viewer-source").textContent=sourceLabel(study); viewer.querySelector("[data-study-original]").href=study.pdfUrl; viewer.querySelector("[data-study-download]").href=study.pdfUrl; frame.title=`PDF viewer: ${study.title}`; frame.src=study.pdfUrl; viewer.showModal(); document.body.classList.add("study-viewer-open"); viewer.querySelector(".study-viewer__close").focus(); }
  function closeViewer() { if (!viewer?.open) return; viewer.close(); frame.src="about:blank"; document.body.classList.remove("study-viewer-open"); lastViewerTrigger?.focus(); }
  viewer?.querySelector(".study-viewer__close").addEventListener("click",closeViewer); viewer?.addEventListener("click",(event)=>{if(event.target===viewer)closeViewer();}); viewer?.addEventListener("cancel",(event)=>{event.preventDefault();closeViewer();});
  const requested = new URLSearchParams(location.search).get("researchProduct");
  fetch("data/research-studies.json").then((response)=>{if(!response.ok)throw new Error();return response.json();}).then((data)=>{studies=data;if(requested){const option=[...product.options].find((item)=>slug(item.value)===slug(requested));if(option)product.value=option.value;}render();root.removeAttribute("aria-busy");}).catch(()=>{results.innerHTML='<p class="research-error">Research is temporarily unavailable. Please use the research guide.</p>';root.removeAttribute("aria-busy");});
})();
