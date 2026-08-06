(() => {
  const root = document.querySelector("[data-faq-root]");
  if (!root || root.dataset.faqReady === "true") return;
  root.dataset.faqReady = "true";

  const search = root.querySelector("#faq-search");
  const filters = root.querySelector("[data-faq-filters]");
  const results = root.querySelector("[data-faq-results]");
  const status = root.querySelector("[data-faq-status]");
  const fallbackRecords = [
    { id:"how-patches-work", question:"How do the patches work?", answer:"LifeWave describes its patches as non-transdermal products that reflect infrared energy naturally emitted by the body toward specific points on the skin.", category:"products", audience:["general"], keywords:["patches","phototherapy","infrared"], relatedProduct:"products", relatedScience:"#science", contactTopic:null },
    { id:"placement-start", question:"Where can I find placement guidance?", answer:"Choose a product in the Patch Placement section. Horse and rider guidance is kept separate, and EquineVital does not invent placement points.", category:"placement", audience:["horses","riders"], keywords:["where to place","apply","guide"], relatedGuide:"#placement", relatedVideo:"#videos", contactTopic:"Placement Guidance" },
    { id:"rider-products", question:"Which products are for riders?", answer:"Rider products are clearly labelled in the product catalogue. Open a product to see its current information and available resources.", category:"riders", audience:["riders"], keywords:["human","adult","products"], relatedProduct:"products", contactTopic:"Product Guidance" },
    { id:"ordering", question:"How do I order?", answer:"Choose Shop with EquineVital to open the verified product catalogue, then confirm your country to see available local options.", category:"ordering", audience:["general"], keywords:["buy","purchase","shop"], relatedProduct:"storefront", contactTopic:"Ordering" },
    { id:"professional-partnership", question:"How does professional partnership work?", answer:"Start with a conversation. EquineVital will explain the products, support available and the current LifeWave Brand Partner process.", category:"partnership", audience:["professionals"], keywords:["brand partner","join","business"], relatedPartner:"/professional-partner/", contactTopic:"Partnership Opportunity" },
    { id:"phototherapy", question:"What is phototherapy?", answer:"Phototherapy is the use of light or reflected energy for a particular purpose. LifeWave describes its patches as using reflected infrared energy.", category:"science", audience:["general"], keywords:["research","light","infrared"], relatedScience:"#science", contactTopic:null },
    { id:"contact-equinevital", question:"How do I contact EquineVital?", answer:"Use the existing contact form and choose the topic that best matches your question. Messenger, WhatsApp and phone options are also available.", category:"account-support", audience:["general"], keywords:["help","support","contact"], contactTopic:"General Enquiry" }
  ];
  const searchEngine = window.EquineVitalFaqSearch;
  if (!searchEngine) return;
  let records = fallbackRecords;
  let category = "all";
  let usingFallback = true;

  const escape = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[character]);
  const highlight = (text, query) => {
    const safe = escape(text);
    const words = searchEngine.normalize(query).split(" ").filter((word) => word.length > 1).map((word) => word.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"));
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
  const render = ({ focusStatus = false } = {}) => {
    const query = search.value;
    const matches = searchEngine.search(records, query, category);
    if (!searchEngine.normalize(query) && category === "all") status.textContent = usingFallback ? "Common questions" : `${matches.length} answers`;
    else if (searchEngine.normalize(query)) status.textContent = matches.length ? `${matches.length} ${matches.length === 1 ? "result" : "results"} for “${query.trim()}”` : "No exact matches";
    else status.textContent = `${matches.length} ${matches.length === 1 ? "result" : "results"} in ${filters.querySelector('[aria-pressed="true"]')?.textContent.trim() || "this category"}`;
    results.innerHTML = matches.length ? matches.map((item) => {
      const answerId = `faq-answer-${escape(item.id)}`;
      return `<article class="faq-result" data-faq-item><h3><button type="button" class="faq-result__toggle" data-faq-toggle aria-expanded="false" aria-controls="${answerId}"><span>${highlight(item.question,query)}</span><span class="faq-result__icon" aria-hidden="true">+</span></button></h3><div class="faq-result__answer" id="${answerId}" hidden><p>${escape(item.answer)}</p>${related(item) ? `<div class="faq-result__actions" aria-label="Related resources">${related(item)}</div>` : ""}</div></article>`;
    }).join("") : `<div class="faq-empty"><h3>Still have a question?</h3><p>We couldn’t find an exact answer. Send EquineVital your question and our team can help.</p>${link("Ask EquineVital","/?help=General%20Enquiry#contact",'data-contact-context="General Enquiry"')}</div>`;
    if (focusStatus) status.focus();
    document.dispatchEvent(new CustomEvent("equinevital:faq-rendered"));
  };

  root.addEventListener("click", (event) => {
    const categoryButton = event.target.closest("button[data-faq-category]");
    if (categoryButton) {
      category = categoryButton.dataset.faqCategory;
      filters.querySelectorAll("button[data-faq-category]").forEach((button) => button.setAttribute("aria-pressed",String(button === categoryButton)));
      render();
      return;
    }
    const toggle = event.target.closest("button[data-faq-toggle]");
    if (!toggle) return;
    const answer = document.getElementById(toggle.getAttribute("aria-controls"));
    const open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded",String(!open));
    toggle.querySelector(".faq-result__icon").textContent = open ? "+" : "−";
    answer.hidden = open;
  });
  search.addEventListener("input", () => render());
  render();
  fetch("data/faqs.json").then((response) => { if (!response.ok) throw new Error(`FAQ data ${response.status}`); return response.json(); }).then((data) => {
    if (!Array.isArray(data) || !data.length) throw new Error("FAQ data is empty");
    records = data;
    usingFallback = false;
    render();
  }).catch(() => {
    records = fallbackRecords;
    usingFallback = true;
    render();
  });
})();
