(function () {
  "use strict";

  const section = document.querySelector("#testimonials");
  const allData = Array.isArray(window.equineExperiences) ? window.equineExperiences : [];
  const profiles = allData.filter((item) => item.verificationStatus !== "EXCLUDED" && item.testimonialSourceVerified && item.credentialsVerified);
  if (!section || !profiles.length) return;

  const filters = [
    ["all", "All"],
    ["owners", "Horse Owners"],
    ["riders", "Professional Riders"],
    ["veterinarians", "Veterinarians"],
    ["trainers", "Trainers"],
    ["champions", "Champions"],
    ["aculife", "AcuLife"]
  ];
  const filterRegion = section.querySelector(".experience-filters");
  const search = section.querySelector("#experience-search");
  const viewport = section.querySelector("#experience-grid");
  const track = viewport.querySelector(".experience-carousel__track");
  const status = section.querySelector("#experience-status");
  const previous = section.querySelector(".experience-carousel__previous");
  const next = section.querySelector(".experience-carousel__next");
  const pagination = section.querySelector(".experience-carousel__pagination");
  const position = section.querySelector(".experience-carousel__position");
  const clear = section.querySelector(".experience-clear");
  const dialog = section.querySelector("#experience-dialog");
  let activeFilter = "all";
  let results = profiles.slice();
  let activeIndex = 0;
  let pointerStart = null;
  let lastTrigger = null;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function publicMeta(item) {
    return [item.country.startsWith("Country not stated") ? "" : item.country, item.discipline].filter(Boolean).join(" · ");
  }

  function createSlide(item, index) {
    const article = element("article", "experience-slide");
    article.dataset.id = item.id;
    article.setAttribute("aria-roledescription", "slide");
    article.setAttribute("aria-label", `${index + 1} of ${results.length}: ${item.name}`);
    article.tabIndex = -1;

    const media = element("figure", "experience-slide__media");
    const image = document.createElement("img");
    image.src = item.image.src;
    if (item.image.srcset) image.srcset = item.image.srcset;
    image.sizes = "(max-width: 767px) 88vw, (max-width: 1199px) 62vw, 720px";
    image.alt = item.image.alt;
    image.style.objectPosition = item.image.focalPosition;
    image.width = item.image.isPersonSpecific ? 400 : 1200;
    image.height = item.image.isPersonSpecific ? 400 : 800;
    image.loading = index < 2 ? "eager" : "lazy";
    image.decoding = "async";
    media.append(image);

    const content = element("div", "experience-slide__content");
    const imageLabel = element("p", "experience-slide__image-label", item.image.isPersonSpecific ? "Verified author photograph" : "Representative equestrian imagery");
    const identity = element("header", "experience-slide__identity");
    identity.append(
      element("h3", "experience-slide__name", item.name),
      element("p", "experience-slide__role", item.credentials),
      element("p", "experience-slide__meta", publicMeta(item))
    );
    const quote = element("blockquote", "experience-slide__quote", item.summary);
    const badges = element("div", "experience-card__badges");
    item.products.forEach((product) => badges.append(element("span", "experience-card__badge", product)));
    const actions = element("div", "experience-slide__actions");
    const read = element("button", "experience-slide__read", "Read full experience");
    read.type = "button";
    read.addEventListener("click", () => openDialog(item, read));
    const source = element("a", "experience-slide__source", "Original source ↗");
    source.href = item.originalSourceUrl;
    source.target = "_blank";
    source.rel = "noopener noreferrer";
    source.setAttribute("aria-label", `Read the original public source for ${item.name} in a new tab`);
    actions.append(read, source);
    content.append(imageLabel, identity, quote, badges, actions);
    article.append(media, element("div", "experience-slide__overlay"), content);
    article.addEventListener("click", (event) => {
      if (!event.target.closest("a,button")) goTo(results.findIndex((profile) => profile.id === item.id), true);
    });
    return article;
  }

  function openDialog(item, trigger) {
    lastTrigger = trigger;
    dialog.querySelector("#experience-dialog-title").textContent = item.name;
    dialog.querySelector(".experience-dialog__role").textContent = `${item.credentials}${publicMeta(item) ? ` · ${publicMeta(item)}` : ""}`;
    dialog.querySelector(".experience-dialog__quote").textContent = item.summary;
    const badges = dialog.querySelector(".experience-dialog__badges");
    badges.replaceChildren();
    item.products.forEach((product) => badges.append(element("span", "experience-card__badge", product)));
    const source = dialog.querySelector(".experience-dialog__source");
    source.href = item.originalSourceUrl;
    source.setAttribute("aria-label", `Read the original public source for ${item.name} in a new tab`);
    document.body.classList.add("experiences-open");
    dialog.showModal();
    dialog.querySelector(".experience-dialog__close").focus();
  }

  function closeDialog() {
    if (!dialog.open) return;
    dialog.close();
    document.body.classList.remove("experiences-open");
    lastTrigger?.focus();
  }

  function render() {
    track.replaceChildren();
    pagination.replaceChildren();
    if (!results.length) {
      const empty = element("div", "experience-empty");
      empty.append(element("h3", "", "No matching experiences"), element("p", "", "Try another search or clear the filters to browse every story."));
      track.append(empty);
      position.textContent = "No results";
      previous.disabled = true;
      next.disabled = true;
      viewport.style.setProperty("--active-index", "0");
      return;
    }
    results.forEach((item, index) => {
      track.append(createSlide(item, index));
      const dot = element("button", "experience-carousel__dot");
      dot.type = "button";
      dot.setAttribute("aria-label", `Show testimonial ${index + 1}: ${item.name}`);
      dot.setAttribute("aria-current", String(index === activeIndex));
      dot.addEventListener("click", () => goTo(index, true));
      pagination.append(dot);
    });
    goTo(Math.min(activeIndex, results.length - 1), false);
  }

  function goTo(index, focusSlide) {
    if (!results.length) return;
    activeIndex = Math.max(0, Math.min(index, results.length - 1));
    viewport.style.setProperty("--active-index", String(activeIndex));
    [...track.children].forEach((slide, slideIndex) => {
      const active = slideIndex === activeIndex;
      slide.classList.toggle("is-active", active);
      slide.setAttribute("aria-hidden", String(!active));
      slide.tabIndex = active ? 0 : -1;
    });
    [...pagination.children].forEach((dot, dotIndex) => dot.setAttribute("aria-current", String(dotIndex === activeIndex)));
    previous.disabled = activeIndex === 0;
    next.disabled = activeIndex === results.length - 1;
    position.textContent = `${activeIndex + 1} / ${results.length}`;
    requestAnimationFrame(() => {
      const slide = track.children[activeIndex];
      if (!slide) return;
      const desired = slide.offsetLeft - (viewport.clientWidth - slide.clientWidth) / 2;
      const maximum = Math.max(0, track.scrollWidth - viewport.clientWidth);
      track.style.transform = `translate3d(${-Math.max(0, Math.min(desired, maximum))}px, 0, 0)`;
    });
    if (focusSlide) track.children[activeIndex]?.focus({ preventScroll: true });
  }

  function applyFilters() {
    const query = search.value.trim().toLocaleLowerCase();
    results = profiles.filter((item) => {
      const categoryMatch = activeFilter === "all" ||
        item.categories.includes(activeFilter) ||
        (activeFilter === "aculife" && item.products.includes("AcuLife"));
      const haystack = [item.name, item.credentials, item.country, item.discipline, item.products.join(" ")].join(" ").toLocaleLowerCase();
      return categoryMatch && (!query || haystack.includes(query));
    });
    activeIndex = 0;
    const filterLabel = filters.find(([id]) => id === activeFilter)?.[1] || "All";
    status.textContent = `${results.length} experience${results.length === 1 ? "" : "s"} available for ${filterLabel}${query ? ` matching “${search.value.trim()}”` : ""}.`;
    clear.hidden = activeFilter === "all" && !query;
    render();
  }

  filters.forEach(([id, label], index) => {
    const button = element("button", "experience-filter", label);
    button.type = "button";
    button.dataset.experienceFilter = id;
    button.setAttribute("aria-pressed", String(index === 0));
    button.addEventListener("click", () => {
      activeFilter = id;
      [...filterRegion.children].forEach((candidate) => candidate.setAttribute("aria-pressed", String(candidate === button)));
      applyFilters();
    });
    filterRegion.append(button);
  });

  previous.addEventListener("click", () => goTo(activeIndex - 1, true));
  next.addEventListener("click", () => goTo(activeIndex + 1, true));
  viewport.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") { event.preventDefault(); goTo(activeIndex - 1, true); }
    if (event.key === "ArrowRight") { event.preventDefault(); goTo(activeIndex + 1, true); }
    if (event.key === "Home") { event.preventDefault(); goTo(0, true); }
    if (event.key === "End") { event.preventDefault(); goTo(results.length - 1, true); }
  });
  viewport.addEventListener("pointerdown", (event) => {
    if (event.target.closest("a,button")) return;
    pointerStart = { x: event.clientX, id: event.pointerId };
  });
  viewport.addEventListener("pointerup", (event) => {
    if (!pointerStart || pointerStart.id !== event.pointerId) return;
    const distance = event.clientX - pointerStart.x;
    pointerStart = null;
    if (Math.abs(distance) > 45) goTo(activeIndex + (distance < 0 ? 1 : -1), true);
  });
  viewport.addEventListener("pointercancel", () => { pointerStart = null; });
  search.addEventListener("input", applyFilters);
  clear.addEventListener("click", () => {
    activeFilter = "all";
    search.value = "";
    [...filterRegion.children].forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.experienceFilter === "all")));
    applyFilters();
    filterRegion.querySelector('[data-experience-filter="all"]').focus();
  });
  dialog.querySelector(".experience-dialog__close").addEventListener("click", closeDialog);
  dialog.addEventListener("click", (event) => { if (event.target === dialog) closeDialog(); });
  dialog.addEventListener("cancel", (event) => { event.preventDefault(); closeDialog(); });
  window.addEventListener("resize", () => goTo(activeIndex, false), { passive: true });
  applyFilters();
})();
