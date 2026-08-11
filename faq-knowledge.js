(() => {
  const root = document.querySelector("[data-faq-root]");
  if (!root || root.dataset.faqReady === "true") return;
  root.dataset.faqReady = "true";

  const search = root.querySelector("#faq-search");
  const filters = root.querySelector("[data-faq-filters]");
  const results = root.querySelector("[data-faq-results]");
  const status = root.querySelector("[data-faq-status]");
  const more = root.querySelector("[data-faq-more]");
  const moreToggle = root.querySelector("[data-faq-more-toggle]");
  const fallbackRecords = [
    { id:"how-patches-work", question:"How do the patches work?", answer:"LifeWave describes its patches as non-transdermal products that reflect infrared energy naturally emitted by the body toward specific points on the skin.", category:"products", audience:["general"], keywords:["patches","phototherapy","infrared"], relatedProduct:"products", relatedScience:"#science", contactTopic:null },
    { id:"placement-start", question:"Where can I find placement guidance?", answer:"Choose a product in the Patch Placement section. Horse and rider guidance is kept separate, and EquineVital does not invent placement points.", category:"placement", audience:["horses","riders"], keywords:["where to place","apply","guide"], relatedGuide:"#placement", relatedVideo:"#videos", contactTopic:"Placement Guidance" },
    { id:"rider-products", question:"Which products are for riders?", answer:"Rider products are clearly labelled in the product catalogue. Open a product to see its current information and available resources.", category:"riders", audience:["riders"], keywords:["human","adult","products"], relatedProduct:"products", contactTopic:"Product Guidance" },
    { id:"ordering", question:"How do I order?", answer:"Choose Shop with EquineVital to open the verified product catalogue, then confirm your country to see available local options.", category:"ordering", audience:["general"], keywords:["buy","purchase","shop"], relatedProduct:"storefront", contactTopic:"Ordering" },
    { id:"professional-partnership", question:"How does professional partnership work?", answer:"Start with a conversation. EquineVital will explain the products, support available and the current LifeWave Brand Partner process.", category:"partnership", audience:["professionals"], keywords:["brand partner","join","business"], relatedPartner:"/professional-partner/", contactTopic:"Partnership Opportunity" },
    { id:"phototherapy", question:"What is phototherapy?", answer:"Phototherapy is the use of light or reflected energy for a particular purpose. LifeWave describes its patches as using reflected infrared energy.", category:"science", audience:["general"], keywords:["research","light","infrared"], relatedScience:"#science", contactTopic:null },
    { id:"contact-equinevital", question:"How do I contact EquineVital?", answer:"Use the existing contact form and choose the topic that best matches your question. Messenger, WhatsApp and phone options are also available.", category:"account-support", audience:["general"], keywords:["help","support","contact"], contactTopic:"General Enquiry" }
  ];
  const commonIds = ["what-is-lifewave", "how-patches-work", "what-is-x39", "choose-right-product", "placement-guide", "order-products", "become-professional-partner"];
  const categoryLabels = { products:"Product", placement:"Placement", horses:"Horse", riders:"Rider", ordering:"Ordering", partnership:"Partnership", science:"Science", "account-support":"Account / Support" };
  const searchEngine = window.EquineVitalFaqSearch;
  if (!searchEngine) return;
  let records = fallbackRecords;
  let category = "all";
  let expanded = false;
  let lastLimit = 0;

  const escape = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[character]);
  const normalize = (value) => searchEngine.normalize(value);
  const displayLimit = () => window.innerWidth <= 620 ? 5 : window.innerWidth <= 1024 ? 6 : 7;
  const highlight = (text, query) => {
    const safe = escape(text);
    const words = normalize(query).split(" ").filter((word) => word.length > 1).map((word) => word.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"));
    return words.length ? safe.replace(new RegExp(`(${words.join("|")})`,"ig"),"<mark>$1</mark>") : safe;
  };
  const link = (label, href, attributes = "") => `<a class="faq-action" href="${href}" ${attributes}>${label} <span aria-hidden="true">→</span></a>`;
  const related = (item) => {
    const actions = [];
    if (item.relatedProduct === "storefront") actions.push(link("Shop with EquineVital","https://lifewave.com/joannawhittaker/store/products",'data-shop-product="storefront" target="_blank" rel="noopener noreferrer"'));
    else if (item.relatedProduct === "products") actions.push(link("Explore Products","#products"));
    else if (item.relatedProduct) actions.push(`<button class="faq-action" type="button" data-product-details="${escape(item.relatedProduct)}">View Product <span aria-hidden="true">→</span></button>`);
    if (item.relatedGuide) actions.push(link("View Placement Guide",item.relatedGuide === true ? "#placement" : item.relatedGuide));
    if (item.relatedVideo) actions.push(link("Watch Video",item.relatedVideo === true ? "#videos" : item.relatedVideo));
    if (item.relatedScience) actions.push(link("Explore the Science",item.relatedScience === true ? "#science" : item.relatedScience));
    if (item.relatedPartner) actions.push(link("Explore Partnership",item.relatedPartner === true ? "/professional-partner/" : item.relatedPartner));
    if (item.contactTopic) actions.push(link("Ask EquineVital",`/?help=${encodeURIComponent(item.contactTopic)}#contact`,`data-contact-context="${escape(item.contactTopic)}"`));
    return actions.slice(0,4).join("");
  };
  const prioritizeCommon = (matches) => {
    const priority = new Map(commonIds.map((id, index) => [id, index]));
    return [...matches].sort((a, b) => (priority.get(a.id) ?? 1000) - (priority.get(b.id) ?? 1000));
  };
  const animateResults = () => {
    results.classList.remove("is-revealing");
    void results.offsetWidth;
    results.classList.add("is-revealing");
  };
  const render = ({ animate = false } = {}) => {
    const query = search.value.trim();
    const hasSearch = Boolean(normalize(query));
    let matches = searchEngine.search(records, query, category);
    if (!hasSearch && category === "all") matches = prioritizeCommon(matches);
    const limit = displayLimit();
    const visible = hasSearch || expanded ? matches : matches.slice(0, limit);
    const label = categoryLabels[category] || "Common";

    if (hasSearch) status.innerHTML = `<strong>SEARCH RESULTS</strong><span>${matches.length} ${matches.length === 1 ? "result" : "results"} for “${escape(query)}”</span>`;
    else if (category === "all") status.innerHTML = `<strong>COMMON QUESTIONS</strong><span>${visible.length} common questions</span>`;
    else status.innerHTML = `<strong>${escape(label.toUpperCase())} QUESTIONS</strong><span>${matches.length} ${escape(label)} ${matches.length === 1 ? "question" : "questions"}</span>`;

    results.innerHTML = visible.length ? visible.map((item) => {
      const answerId = `faq-answer-${escape(item.id)}`;
      const actions = related(item);
      return `<article class="faq-result" data-faq-item><h3><button type="button" class="faq-result__toggle" data-faq-toggle aria-expanded="false" aria-controls="${answerId}"><span>${highlight(item.question,query)}</span><span class="faq-result__icon" aria-hidden="true">+</span></button></h3><div class="faq-result__answer" id="${answerId}" hidden><p>${escape(item.answer)}</p>${actions ? `<div class="faq-result__actions" aria-label="Related resources">${actions}</div>` : ""}</div></article>`;
    }).join("") : `<div class="faq-empty"><h3>No exact answer found.</h3><p>Try another search or ask EquineVital directly.</p>${link("Ask EquineVital","/?help=General%20Enquiry#contact",'data-contact-context="General Enquiry"')}</div>`;

    const canExpand = !hasSearch && matches.length > limit;
    more.hidden = !canExpand;
    moreToggle.setAttribute("aria-expanded", String(expanded));
    moreToggle.textContent = expanded ? "Show Fewer Questions" : category === "all" ? `Show All Questions (${matches.length})` : `Show All ${label} Questions (${matches.length})`;
    if (animate) animateResults();
    document.dispatchEvent(new CustomEvent("equinevital:faq-rendered"));
  };

  root.addEventListener("click", (event) => {
    const categoryButton = event.target.closest("button[data-faq-category]");
    if (categoryButton) {
      category = categoryButton.dataset.faqCategory;
      expanded = false;
      filters.querySelectorAll("button[data-faq-category]").forEach((button) => button.setAttribute("aria-pressed",String(button === categoryButton)));
      render({ animate:true });
      return;
    }
    const expandButton = event.target.closest("button[data-faq-more-toggle]");
    if (expandButton) {
      const collapsing = expanded;
      const returnToQuestions = collapsing && window.scrollY > results.getBoundingClientRect().top + window.scrollY + 180;
      expanded = !expanded;
      render({ animate:true });
      if (returnToQuestions) status.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block:"start" });
      return;
    }
    const toggle = event.target.closest("button[data-faq-toggle]");
    if (!toggle) return;
    const answer = document.getElementById(toggle.getAttribute("aria-controls"));
    const open = toggle.getAttribute("aria-expanded") === "true";
    if (!open) root.querySelectorAll("button[data-faq-toggle][aria-expanded=true]").forEach((other) => {
      other.setAttribute("aria-expanded", "false");
      other.querySelector(".faq-result__icon").textContent = "+";
      document.getElementById(other.getAttribute("aria-controls")).hidden = true;
    });
    toggle.setAttribute("aria-expanded",String(!open));
    toggle.querySelector(".faq-result__icon").textContent = open ? "+" : "−";
    answer.hidden = open;
  });
  search.addEventListener("input", () => { expanded = false; render({ animate:true }); });
  lastLimit = displayLimit();
  window.addEventListener("resize", () => {
    const nextLimit = displayLimit();
    if (nextLimit !== lastLimit) { lastLimit = nextLimit; if (!expanded && !normalize(search.value)) render(); }
  });
  render();
  fetch("data/faqs.json").then((response) => { if (!response.ok) throw new Error(`FAQ data ${response.status}`); return response.json(); }).then((data) => {
    if (!Array.isArray(data) || !data.length) throw new Error("FAQ data is empty");
    records = data;
    render();
  }).catch(() => { records = fallbackRecords; render(); });
})();
