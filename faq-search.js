(function exposeFaqSearch(globalObject) {
  "use strict";
  const synonyms = Object.freeze({
    equine:["horse","horses"], horse:["equine","horses"], horses:["equine","horse"],
    buy:["order","ordering","purchase","shop"], purchase:["order","buy","shop"], order:["ordering","buy","purchase"],
    place:["placement","apply"], placement:["place","apply","where to place"], apply:["placement","place"],
    partner:["brand partner","partnership","commission"], partnership:["partner","brand partner"],
    human:["rider"], rider:["human"], science:["research","phototherapy"], phototherapy:["science","research","infrared"],
    login:["sign in","account","access"], returns:["return","refund","money back"], commission:["commissions","payout","paid"]
  });
  const normalize = (value) => String(value ?? "").toLowerCase().replace(/x\s*39/g,"x39").replace(/ice\s*wave/g,"icewave").replace(/[^a-z0-9]+/g," ").trim().replace(/\s+/g," ");
  const termsFor = (query) => {
    const normalized = normalize(query);
    if (!normalized) return [];
    const terms = new Set([normalized,...normalized.split(" ")]);
    [...terms].forEach((term) => (synonyms[term] || []).forEach((variant) => terms.add(normalize(variant))));
    return [...terms].filter(Boolean);
  };
  const fieldsFor = (item) => ({
    question:normalize(item.question), answer:normalize(item.answer), category:normalize(item.category),
    audience:normalize(Array.isArray(item.audience) ? item.audience.join(" ") : item.audience),
    keywords:normalize((item.keywords || []).join(" ")), products:normalize([item.productName,item.relatedProduct].filter(Boolean).join(" ")),
    resources:normalize([item.relatedGuide,item.relatedVideo,item.relatedScience,item.relatedPartner].filter(Boolean).join(" "))
  });
  const score = (item,query) => {
    if (!normalize(query)) return 1;
    const fields = fieldsFor(item); const terms = termsFor(query); let total = 0;
    if (fields.question === normalize(query)) total += 120;
    if (fields.question.includes(normalize(query))) total += 70;
    for (const term of terms) {
      if (fields.question.includes(term)) total += 24;
      if (fields.keywords.includes(term)) total += 22;
      if (fields.products.includes(term)) total += 18;
      if (fields.category.includes(term)) total += 12;
      if (fields.audience.includes(term)) total += 10;
      if (fields.answer.includes(term)) total += 6;
      if (fields.resources.includes(term)) total += 3;
    }
    return total;
  };
  const search = (records,query,category="all") => records.map((item,index) => ({item,index,score:score(item,query)}))
    .filter((entry) => (category === "all" || entry.item.category === category) && (!normalize(query) || entry.score > 0))
    .sort((a,b) => b.score - a.score || a.index - b.index).map((entry) => entry.item);
  globalObject.EquineVitalFaqSearch = Object.freeze({ synonyms,normalize,termsFor,score,search });
})(typeof window !== "undefined" ? window : globalThis);
