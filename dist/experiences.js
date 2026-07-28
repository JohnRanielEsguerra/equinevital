(function () {
  "use strict";

  const section = document.querySelector("#testimonials");
  const dialog = document.querySelector("#experience-directory-dialog");
  const allData = Array.isArray(window.equineExperiences) ? window.equineExperiences : [];
  const profiles = allData.filter((item) => item.verificationStatus !== "EXCLUDED" && item.testimonialSourceVerified && item.credentialsVerified);
  const featured = profiles.filter((item) => item.featured).sort((a, b) => a.featuredOrder - b.featuredOrder);
  if (!section || !dialog || !profiles.length || !featured.length) return;

  const featuredRegion = section.querySelector("#experience-featured");
  const profileNavigation = section.querySelector(".experience-carousel__profiles");
  const position = section.querySelector("[data-experience-position]");
  const previous = section.querySelector("[data-experience-previous]");
  const next = section.querySelector("[data-experience-next]");
  const openButton = section.querySelector("[data-experience-directory-open]");
  const closeButton = dialog.querySelector(".experience-directory__close");
  const filterRegion = dialog.querySelector(".experience-filters");
  const search = dialog.querySelector("#experience-search");
  const directoryGrid = dialog.querySelector("#experience-grid");
  const status = dialog.querySelector("#experience-status");
  const filters = [
    ["all", "All"], ["champions", "Champions"], ["riders", "Riders"],
    ["trainers", "Trainers"], ["veterinarians", "Veterinarians"], ["owners", "Horse Owners"]
  ];
  let current = 0;
  let activeFilter = "all";
  let returnFocus = null;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function initials(name) {
    return name.replace(/,.*$/, "").split(/\s+/).filter((part) => /^[A-Za-z]/.test(part)).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  }

  function createIdentity(item, compact = false) {
    if (item.imageVerified === true && item.imageUrl) {
      const figure = element("figure", compact ? "experience-identity experience-identity--compact" : "experience-identity");
      const image = document.createElement("img");
      image.src = item.imageUrl;
      image.alt = item.imageAlt;
      image.loading = compact ? "lazy" : "eager";
      image.decoding = "async";
      figure.append(image);
      if (item.imageCredit) figure.append(element("figcaption", "experience-image-credit", item.imageCredit));
      return figure;
    }
    const placeholder = element("div", compact ? "experience-placeholder experience-placeholder--compact" : "experience-placeholder");
    placeholder.setAttribute("role", "img");
    placeholder.setAttribute("aria-label", item.imageAlt);
    placeholder.append(
      element("span", "experience-placeholder__initials", initials(item.name)),
      element("span", "experience-placeholder__discipline", item.discipline),
      element("span", "experience-placeholder__notice", "Portrait not published")
    );
    return placeholder;
  }

  function addBadges(parent, products) {
    const group = element("div", "experience-card__badges");
    products.forEach((product) => group.append(element("span", "experience-card__badge", product)));
    parent.append(group);
  }

  function sourceLink(item, className = "experience-card__source") {
    const link = element("a", className, "Read Original Source →");
    link.href = item.originalSourceUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-label", `Read the original public source for ${item.name} in a new tab`);
    return link;
  }

  function sourceType(item) {
    if (item.sourceLabel.includes("endorsement")) return "Manufacturer-hosted endorsement — summarised";
    if (item.sourceLabel.includes("catalogue")) return "Official LifeWave catalogue testimonial — summarised";
    return "Manufacturer-hosted testimonial — summarised";
  }

  function renderFeatured() {
    const item = featured[current];
    featuredRegion.replaceChildren();
    const article = element("article", "experience-featured__card");
    article.setAttribute("aria-label", `${item.name}, featured experience`);
    const content = element("div", "experience-featured__content");
    content.append(
      element("p", "experience-featured__source-type", sourceType(item)),
      element("h3", "experience-featured__name", item.name),
      element("p", "experience-featured__credentials", item.credentials),
      element("p", "experience-featured__meta", `${item.country} · ${item.discipline}`)
    );
    const summary = element("p", "experience-featured__summary", item.featuredSummary);
    content.append(summary);
    addBadges(content, item.products);
    content.append(sourceLink(item, "experience-featured__source"));
    article.append(createIdentity(item), content);
    featuredRegion.append(article);
    position.textContent = `${current + 1} of ${featured.length}`;
    [...profileNavigation.children].forEach((button, index) => {
      button.setAttribute("aria-pressed", String(index === current));
      button.setAttribute("aria-label", `${featured[index].name}, testimonial ${index + 1} of ${featured.length}`);
    });
  }

  featured.forEach((item, index) => {
    const button = element("button", "experience-profile-button", initials(item.name));
    button.type = "button";
    button.title = item.name;
    button.addEventListener("click", () => {
      current = index;
      renderFeatured();
    });
    profileNavigation.append(button);
  });
  previous.addEventListener("click", () => {
    current = (current - 1 + featured.length) % featured.length;
    renderFeatured();
  });
  next.addEventListener("click", () => {
    current = (current + 1) % featured.length;
    renderFeatured();
  });

  function createDirectoryCard(item) {
    const card = element("article", "experience-directory-card");
    card.dataset.categories = item.categories.join(" ");
    card.dataset.search = [item.name, item.credentials, item.country, item.discipline].join(" ").toLocaleLowerCase();
    const identityRow = element("div", "experience-directory-card__identity");
    const copy = element("div", "experience-directory-card__identity-copy");
    copy.append(
      element("h3", "experience-directory-card__name", item.name),
      element("p", "experience-directory-card__credentials", item.credentials),
      element("p", "experience-directory-card__discipline", `${item.country} · ${item.discipline}`)
    );
    identityRow.append(createIdentity(item, true), copy);
    const summary = element("p", "experience-directory-card__summary", item.summary);
    summary.id = `experience-summary-${item.id}`;
    const expand = element("button", "experience-directory-card__expand", "Read full summary");
    expand.type = "button";
    expand.setAttribute("aria-expanded", "false");
    expand.setAttribute("aria-controls", summary.id);
    expand.addEventListener("click", () => {
      const expanded = expand.getAttribute("aria-expanded") === "true";
      expand.setAttribute("aria-expanded", String(!expanded));
      expand.textContent = expanded ? "Read full summary" : "Show less";
      card.classList.toggle("is-expanded", !expanded);
    });
    card.append(identityRow, summary, expand);
    addBadges(card, item.products);
    card.append(sourceLink(item));
    return card;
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
  profiles.forEach((item) => directoryGrid.append(createDirectoryCard(item)));
  const cards = [...directoryGrid.children];

  function applyFilters() {
    const query = search.value.trim().toLocaleLowerCase();
    let visible = 0;
    cards.forEach((card) => {
      const categoryMatch = activeFilter === "all" || card.dataset.categories.split(" ").includes(activeFilter);
      const searchMatch = !query || card.dataset.search.includes(query);
      card.hidden = !(categoryMatch && searchMatch);
      if (!card.hidden) visible += 1;
    });
    const filterLabel = filters.find(([id]) => id === activeFilter)?.[1] || "All";
    status.textContent = `${visible} experience${visible === 1 ? "" : "s"} shown for ${filterLabel}${query ? ` matching “${search.value.trim()}”` : ""}.`;
  }
  search.addEventListener("input", applyFilters);

  openButton.addEventListener("click", () => {
    returnFocus = openButton;
    dialog.showModal();
    document.body.classList.add("experiences-open");
    closeButton.focus();
  });
  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    dialog.close();
  });
  dialog.addEventListener("close", () => {
    document.body.classList.remove("experiences-open");
    if (returnFocus?.isConnected) returnFocus.focus();
  });

  renderFeatured();
  applyFilters();
})();
