const body = document.body;
const HERO_AUTOPLAY_MS = 6000;
const heroCarousel = document.querySelector(".hero-carousel");

if (heroCarousel) {
  const slides = [...heroCarousel.querySelectorAll(".hero-slide")];
  const indicators = [...heroCarousel.querySelectorAll(".hero-carousel__indicator")];
  const count = heroCarousel.querySelector(".hero-carousel__count span");
  const previous = heroCarousel.querySelector(".hero-carousel__arrow--previous");
  const next = heroCarousel.querySelector(".hero-carousel__arrow--next");
  const partnerActionContainer = heroCarousel.querySelector(".hero-persistent-actions");
  const partnerAction = partnerActionContainer?.querySelector(".button--partner");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let currentIndex = 0;
  let autoplayTimer = null;
  let touchStartX = 0;
  let touchStartY = 0;

  // Pointer position must not determine whether the carousel runs. On desktop the
  // pointer commonly rests over the above-the-fold hero after navigation, which
  // previously left autoplay stopped for as long as the pointer remained there.
  const shouldAutoplay = () => !reducedMotion.matches && !document.hidden;
  heroCarousel.style.setProperty("--hero-duration", `${HERO_AUTOPLAY_MS}ms`);
  const stopAutoplay = () => {
    if (autoplayTimer !== null) window.clearInterval(autoplayTimer);
    autoplayTimer = null;
  };
  const startAutoplay = () => {
    stopAutoplay();
    const canAutoplay = shouldAutoplay();
    heroCarousel.classList.toggle("is-paused", !canAutoplay);
    if (canAutoplay) autoplayTimer = window.setInterval(() => goToSlide(currentIndex + 1, false), HERO_AUTOPLAY_MS);
  };
  const restartAutoplay = () => { stopAutoplay(); startAutoplay(); };
  const goToSlide = (requestedIndex, manual = true) => {
    currentIndex = (requestedIndex + slides.length) % slides.length;
    slides.forEach((slide, index) => {
      const active = index === currentIndex;
      slide.classList.toggle("is-active", active);
      slide.setAttribute("aria-hidden", String(!active));
    });
    indicators.forEach((indicator, index) => {
      const active = index === currentIndex;
      indicator.classList.toggle("is-active", active);
      if (active) indicator.setAttribute("aria-current", "true");
      else indicator.removeAttribute("aria-current");
    });
    count.textContent = String(currentIndex + 1).padStart(2, "0");
    heroCarousel.dataset.currentSlide = String(currentIndex + 1);
    slides[currentIndex].querySelector(".hero-slide__actions")?.append(partnerActionContainer);
    if (manual) heroCarousel.classList.add("was-manually-changed");
    if (manual) restartAutoplay();
  };

  previous.addEventListener("click", () => goToSlide(currentIndex - 1));
  next.addEventListener("click", () => goToSlide(currentIndex + 1));
  indicators.forEach((indicator, index) => indicator.addEventListener("click", () => goToSlide(index)));
  partnerAction?.addEventListener("click", (event) => {
    const partnerSection = document.querySelector(partnerAction.getAttribute("href"));
    if (!partnerSection) return;
    event.preventDefault();
    history.pushState(null, "", partnerAction.hash);
    partnerSection.scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth", block: "start" });
  });
  heroCarousel.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") { event.preventDefault(); goToSlide(currentIndex - 1); }
    if (event.key === "ArrowRight") { event.preventDefault(); goToSlide(currentIndex + 1); }
  });
  heroCarousel.addEventListener("touchstart", (event) => {
    touchStartX = event.changedTouches[0].clientX;
    touchStartY = event.changedTouches[0].clientY;
  }, { passive: true });
  heroCarousel.addEventListener("touchend", (event) => {
    const deltaX = event.changedTouches[0].clientX - touchStartX;
    const deltaY = event.changedTouches[0].clientY - touchStartY;
    if (Math.abs(deltaX) >= 50 && Math.abs(deltaX) > Math.abs(deltaY)) goToSlide(currentIndex + (deltaX < 0 ? 1 : -1));
  }, { passive: true });
  document.addEventListener("visibilitychange", startAutoplay);
  reducedMotion.addEventListener?.("change", startAutoplay);
  goToSlide(0, false);
  startAutoplay();
}

const menuButton = document.querySelector(".menu-toggle");
const mobileMenu = document.querySelector("#mobile-menu");
const dialog = document.querySelector("#resource-dialog");
const dialogClose = dialog.querySelector(".dialog-close");
let dialogReturnFocus = null;

class VideoModal {
  constructor(modal) {
    this.modal = modal;
    this.iframe = modal.querySelector("#video-modal-iframe");
    this.title = modal.querySelector("#video-modal-title");
    this.closeButton = modal.querySelector(".video-modal__close");
    this.lastFocusedElement = null;
    modal.querySelectorAll("[data-video-close]").forEach((control) => control.addEventListener("click", () => this.close()));
    modal.querySelector("[data-video-sentinel='start']").addEventListener("focus", () => this.iframe.focus());
    modal.querySelector("[data-video-sentinel='end']").addEventListener("focus", () => this.closeButton.focus());
    document.addEventListener("keydown", (event) => this.handleKeydown(event));
  }

  static getEmbedUrl(provider, id) {
    if (provider === "youtube") return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
    if (provider === "vimeo") return `https://player.vimeo.com/video/${id}?autoplay=1&title=0&byline=0&portrait=0`;
    throw new Error(`Unsupported video provider: ${provider}`);
  }

  open(button) {
    const { videoProvider: provider, videoId, videoTitle } = button.dataset;
    if (!isValidVideoIdentity(provider, videoId) || !videoTitle) return;
    this.lastFocusedElement = button;
    this.title.textContent = videoTitle;
    this.iframe.title = videoTitle;
    this.iframe.src = VideoModal.getEmbedUrl(provider, videoId);
    this.modal.setAttribute("aria-hidden", "false");
    this.modal.classList.add("is-open");
    body.classList.add("video-modal-open");
    requestAnimationFrame(() => this.closeButton.focus());
  }

  close() {
    if (!this.modal.classList.contains("is-open")) return;
    this.modal.setAttribute("aria-hidden", "true");
    this.modal.classList.remove("is-open");
    body.classList.remove("video-modal-open");
    this.iframe.src = "";
    this.iframe.title = "";
    if (this.lastFocusedElement?.isConnected) this.lastFocusedElement.focus();
  }

  handleKeydown(event) {
    if (!this.modal.classList.contains("is-open")) return;
    if (event.key === "Escape") {
      event.preventDefault();
      this.close();
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = [...this.modal.querySelectorAll("button, a[href], iframe, [tabindex]:not([tabindex='-1'])")]
      .filter((element) => !element.disabled && element.getClientRects().length);
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!first) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
}

function isValidVideoIdentity(provider, id) {
  return (provider === "vimeo" && /^\d{6,12}$/.test(id))
    || (provider === "youtube" && /^[A-Za-z0-9_-]{11}$/.test(id));
}

function isValidVideoRecord(record, seen) {
  if (!record || typeof record !== "object") return false;
  const requiredText = ["title", "source", "category", "description", "duration", "thumbnail"];
  if (requiredText.some((key) => typeof record[key] !== "string" || !record[key].trim())) return false;
  if (!isValidVideoIdentity(record.provider, record.videoId)) return false;
  if (seen.has(`${record.provider}:${record.videoId}`)) return false;
  try {
    const url = new URL(record.publicUrl);
    if (url.protocol !== "https:") return false;
    if (record.provider === "vimeo" && url.hostname !== "vimeo.com") return false;
    if (record.provider === "youtube" && !["youtube.com", "www.youtube.com", "youtu.be"].includes(url.hostname)) return false;
  } catch {
    return false;
  }
  seen.add(`${record.provider}:${record.videoId}`);
  return true;
}

function escapeVideoText(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

const videoModalElement = document.querySelector("#video-modal");
const videoGuideList = document.querySelector("#video-guides-list");
const videoModal = videoModalElement ? new VideoModal(videoModalElement) : null;

if (videoModal) {
  document.querySelectorAll("[data-video-id]").forEach((button) => button.addEventListener("click", () => videoModal.open(button)));
}

if (videoGuideList && videoModal) {
  fetch("data/video-guides.json")
    .then((response) => {
      if (!response.ok) throw new Error("Video guide data could not be loaded.");
      return response.json();
    })
    .then((records) => {
      const seen = new Set();
      const videos = Array.isArray(records) ? records.filter((record) => isValidVideoRecord(record, seen)) : [];
      videoGuideList.innerHTML = videos.map((record) => {
        const video = Object.fromEntries(Object.entries(record).map(([key, value]) => [key, typeof value === "string" ? escapeVideoText(value) : value]));
        return `<article class="video-guide">
        <div class="video-guide__visual"><img src="${video.thumbnail}" alt="Thumbnail from ${video.title}" width="295" height="166" loading="lazy"><span class="video-guide__icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M8.5 6.4v11.2L17 12z"/></svg></span></div>
        <div class="video-guide__content"><p class="video-guide__category">${video.category}</p><h3>${video.title}</h3><p>${video.description}</p><span class="video-guide__meta">${video.source} <span aria-hidden="true">&middot;</span> ${video.duration}</span></div>
        <button type="button" class="video-guide__button" data-video-provider="${video.provider}" data-video-id="${video.videoId}" data-video-title="${video.title}"><span>Watch Video</span><span class="video-guide__arrow" aria-hidden="true">&rarr;</span></button>
      </article>`;
      }).join("");
      videoGuideList.querySelectorAll("[data-video-id]").forEach((button) => button.addEventListener("click", () => videoModal.open(button)));
    })
    .catch(() => {
      videoGuideList.innerHTML = `<p class="video-guides__notice">Video guides are temporarily unavailable.</p>`;
    });
}

document.querySelectorAll("[data-shop-product]").forEach((link) => {
  const product = link.dataset.shopProduct;
  const destination = shopLinks[product];
  if (!destination) throw new Error(`Missing shop link configuration for ${product}`);
  link.href = destination;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  if (/Joanna Whittaker/i.test(link.getAttribute("aria-label") || "")) {
    const productName = (link.textContent || "products").trim();
    link.setAttribute("aria-label", `${productName} with EquineVital`);
  }
});

const solutionFinder = document.querySelector(".solution-finder");
if (solutionFinder) {
  const goals = [
    ["Comfort", ["aculife","icewave"], "For everyday comfort and active routines."],
    ["Recovery", ["icewave","x39","glutathione"], "For post-activity routines and recovery-focused days."],
    ["Energy", ["energyEnhancer","cellergizeMorning"], "For active days and demanding rider schedules."],
    ["Rest", ["aeon","cellergizeEvening"], "For evening routines, relaxation and rest."],
    ["Performance Routine", ["x39","x49"], "For training, competition and active performance routines."],
    ["Everyday Wellness", ["aculife","carnosine","glutathione"], "For simple daily wellness support."]
  ];
  const renderGoal = (index, animate = false) => {
    const [goal, keys, description] = goals[index];
    const result = solutionFinder.querySelector("[data-goal-result]");
    result.innerHTML = `<header class="solution-result__header"><p class="goal-number">Selected goal</p><h3>${goal}</h3><p>${description}</p></header><div class="solution-result__products">${keys.map((key) => { const product = productDetails[key]; return `<article class="solution-product"><div class="solution-product__image"><img src="${product.image[0]}" alt="${product.productName} official product packaging." width="${product.image[1]}" height="${product.image[2]}" loading="lazy"></div><p class="solution-product__audience">${product.publicBadge}</p><h4>${product.productName}</h4><p>${product.benefits[0]}.</p><button class="button button-outline" type="button" data-product-details="${key}" aria-haspopup="dialog">View Product</button></article>`; }).join("")}</div>`;
    result.classList.toggle("is-updating", animate);
    if (animate) requestAnimationFrame(() => result.classList.remove("is-updating"));
  };
  solutionFinder.innerHTML = `<div class="solution-goals" role="tablist" aria-label="Wellness goals">${goals.map(([goal], index) => `<button type="button" role="tab" data-goal-index="${index}" aria-selected="${index === 0}">${goal}</button>`).join("")}</div><div class="solution-result" data-goal-result role="tabpanel" aria-live="polite"></div>`;
  solutionFinder.addEventListener("click", (event) => {
    const button = event.target.closest("[data-goal-index]");
    if (!button) return;
    solutionFinder.querySelectorAll("[data-goal-index]").forEach((item) => item.setAttribute("aria-selected", String(item === button)));
    renderGoal(Number(button.dataset.goalIndex), true);
  });
  renderGoal(0);
}

const routineExplorer = document.querySelector("[data-routine-explorer]");
if (routineExplorer) {
  const routineContent = {
    before: ["Before Training", "Review your planned session and keep any product use consistent with current official guidance.", "Workload, the horse’s usual routine and advice from your qualified equine professional.", [["aculife", "AcuLife"]]],
    after: ["After Training", "Give the horse time to settle, then review the routine you normally use after work.", "The session completed, recovery time and any signs that need professional attention.", [["icewave", "IceWave"], ["aculife", "AcuLife"]]],
    competition: ["Competition Day", "Keep the routine simple and familiar rather than introducing last-minute changes.", "Competition rules, travel demands and the horse’s established routine.", [["aculife", "AcuLife"]]],
    travel: ["Travel", "Plan around loading, journey time, arrival and the horse’s normal care schedule.", "Hydration, rest, local rules and any changes in the horse’s condition.", [["aculife", "AcuLife"]]],
    rest: ["Rest Days", "Use quieter days to keep routines consistent and notice how the horse is responding.", "Normal movement, comfort and anything that should be discussed with a professional.", [["icewave", "IceWave"]]],
    wellness: ["Routine Wellness", "Choose a repeatable routine that is easy to understand and follow.", "The correct audience, product instructions and consistent placement guidance.", [["aculife", "AcuLife"], ["icewave", "IceWave"]]]
  };
  const detail = routineExplorer.querySelector("[data-routine-detail]");
  routineExplorer.addEventListener("click", (event) => {
    const button = event.target.closest("[data-routine]");
    if (!button) return;
    const [title, intro, consideration, products] = routineContent[button.dataset.routine];
    routineExplorer.querySelectorAll("[data-routine]").forEach((item) => item.setAttribute("aria-selected", String(item === button)));
    detail.innerHTML = `<p class="eyebrow">When to use this routine</p><h3>${title}</h3><p>${intro}</p><dl><div><dt>What to consider</dt><dd>${consideration}</dd></div><div><dt>Related products</dt><dd>${products.map(([key, label]) => `<button class="text-button" type="button" data-product-details="${key}" aria-haspopup="dialog">View ${label}</button>`).join(" ")}</dd></div></dl><div class="actions"><a class="button button-outline" href="#placement">View Placement</a><a class="text-button" href="#contact" data-contact-context="Placement Guidance">Ask EquineVital</a></div>`;
  });
}

function renderInteractiveProductCard(product, productKey, audience, extraClasses = "", extraAttributes = "") {
  const audienceLabel = audience === "horses" ? "For Horses" : "For Riders";
  const description = product.descriptionByAudience?.[audience] || product.description;
  const detailId = `product-${product.id}-${audience}-details`;
  const image = product.image
    ? `<img src="${product.image[0]}" alt="${product.productName} official product packaging." width="${product.image[1]}" height="${product.image[2]}" loading="lazy" decoding="async">`
    : '<span class="image-fallback visible">Approved product image required</span>';
  const placementAction = audience === "horses"
    ? `<button class="button button-outline" type="button" data-product-details="${productKey}" data-drawer-target="placement" aria-haspopup="dialog">Placement Guide</button>`
    : "";
  return `<article class="product-card interactive-product-card ${extraClasses}" data-product-card data-product-key="${productKey}" data-audience="${audience}"${extraAttributes}>
    <div class="product-card__media product-image"><span class="audience-badge${audience === "riders" ? " audience-badge-rider" : ""}">${audienceLabel.toUpperCase()}</span>${image}</div>
    <div class="product-card__summary"><p class="product-card__audience">${audienceLabel}</p><h3 class="product-card__title">${product.name}</h3><p class="product-card__category">${product.purpose[0]}</p><button type="button" class="product-card__toggle" aria-expanded="false" aria-controls="${detailId}">View details <span aria-hidden="true">→</span></button></div>
    <div class="product-card__details" id="${detailId}" aria-hidden="true"><div class="product-card__details-inner"><button type="button" class="product-card__close" aria-label="Close ${product.name} details"><span aria-hidden="true">&times;</span></button><p class="product-card__audience">${audienceLabel}</p><h3>${product.name}</h3><p>${description}</p><div class="product-card__actions"><button class="button" type="button" data-product-details="${productKey}" aria-haspopup="dialog">View Product</button>${placementAction}<a class="button button-outline" href="#contact">Ask Our Team</a></div></div></div>
  </article>`;
}

const ridersSection = document.querySelector("#riders");
if (ridersSection) {
  const riderProductKeys = ["x39","x49","energyEnhancer","icewave","aeon","glutathione","carnosine","alavida","sp6Complete","cellergizeMorning","cellergizeEvening"];
  const riderProducts = riderProductKeys.map((drawerKey) => ({ ...productDetails[drawerKey], drawerKey }));
  const riderFilters = {
    all: {
      label: "All Products",
      title: "All Rider Products",
      description: "Explore the complete rider wellness range for training, competition, recovery, travel and everyday routines. Start here when you want to compare every available option before choosing a specific goal.",
      productIds: ["x39","x49","energy-enhancer","icewave","aeon","glutathione","carnosine","alavida","sp6-complete","cellergize-morning","cellergize-evening"]
    },
    energy: {
      label: "Energy & Endurance",
      title: "Energy & Endurance",
      description: "For early mornings, long stable days and physically demanding schedules. This may suit riders preparing horses, completing yard work, training for extended periods or managing a busy competition day.",
      productIds: ["energy-enhancer","x49","cellergize-morning"]
    },
    performance: {
      label: "Performance",
      title: "Performance",
      description: "For active routines focused on training preparation, physical performance and consistency. This may be relevant before lessons, structured workouts, competition preparation or other demanding riding sessions.",
      productIds: ["x39","x49","energy-enhancer"]
    },
    recovery: {
      label: "Recovery & Comfort",
      title: "Recovery & Comfort",
      description: "For post-activity wellness, muscle comfort and general recovery after physical effort. This may be useful after riding, lifting equipment, completing stable work or spending a long day at an event.",
      productIds: ["icewave","x39","glutathione"]
    },
    travel: {
      label: "Travel & Stress",
      title: "Travel & Stress",
      description: "For busy travel days, changing routines and mentally demanding schedules. This may help riders preparing for transport, staying away from home, attending competitions or managing pressure around events.",
      productIds: ["aeon","glutathione"]
    },
    healthyAging: {
      label: "Healthy Aging",
      title: "Healthy Aging",
      description: "For long-term wellness, mobility and maintaining an active lifestyle over time. This may suit riders who continue training, working around horses and staying physically active as part of their regular routine.",
      productIds: ["carnosine","x39","x49"]
    },
    daily: {
      label: "Daily Wellness",
      title: "Daily Wellness",
      description: "For everyday routines beyond riding, including morning preparation, evening wellbeing, skin care and digestive wellness. This may be relevant during normal workdays, rest days or quieter periods away from competition.",
      productIds: ["alavida","sp6-complete","cellergize-morning","cellergize-evening"]
    }
  };
  ridersSection.innerHTML = `<span id="rider-products" class="section-anchor" aria-hidden="true"></span><div class="container"><div class="section-intro"><p class="eyebrow">Wellness behind the ride</p><h2>For Riders</h2><p>Supporting riders through training, travel, competition, recovery and everyday wellness routines.</p></div>
    <div class="rider-catalog-filters" role="group" aria-label="Filter rider products by wellness goal">${Object.entries(riderFilters).map(([id,config], index) => `<button type="button" data-rider-filter="${id}" aria-pressed="${index === 0}">${config.label}</button>`).join("")}</div>
    <div class="rider-filter-summary" aria-live="polite" aria-atomic="true"><h3 id="rider-filter-title">${riderFilters.all.title}</h3><p id="rider-filter-description">${riderFilters.all.description}</p><p id="rider-filter-status" class="rider-result-count">11 rider products shown for All Products.</p></div>
    <p id="rider-filter-announcement" class="sr-only" role="status" aria-live="polite"></p>
    <div class="rider-catalog-grid">${riderProducts.map((product) => renderInteractiveProductCard(product, product.drawerKey, "riders", "rider-product-card rider-catalog-card", ` data-product-id="${product.id}"`)).join("")}</div>
    <div id="rider-empty-state" class="rider-empty-state" hidden><p>No rider products are currently available for this wellness goal.</p><button type="button" data-rider-view-all>View All Products</button></div>
  </div>`;

  const riderFilterButtons = [...ridersSection.querySelectorAll("[data-rider-filter]")];
  const riderCards = [...ridersSection.querySelectorAll(".rider-product-card")];
  const riderStatus = ridersSection.querySelector("#rider-filter-status");
  const riderTitle = ridersSection.querySelector("#rider-filter-title");
  const riderDescription = ridersSection.querySelector("#rider-filter-description");
  const riderAnnouncement = ridersSection.querySelector("#rider-filter-announcement");
  const riderEmptyState = ridersSection.querySelector("#rider-empty-state");
  function applyRiderFilter(filterId) {
    const config = riderFilters[filterId] || riderFilters.all;
    const allowedIds = new Set(config.productIds);
    riderCards.forEach((card) => {
      const isVisible = allowedIds.has(card.dataset.productId);
      card.hidden = !isVisible;
      card.setAttribute("aria-hidden", String(!isVisible));
      card.querySelectorAll("a, button, input, select, textarea, [tabindex]").forEach((element) => {
        if (!isVisible) {
          if (!("previousTabindex" in element.dataset)) element.dataset.previousTabindex = element.getAttribute("tabindex") ?? "";
          element.setAttribute("tabindex", "-1");
        } else if ("previousTabindex" in element.dataset) {
          const previous = element.dataset.previousTabindex;
          if (previous === "") element.removeAttribute("tabindex");
          else element.setAttribute("tabindex", previous);
          delete element.dataset.previousTabindex;
        }
      });
    });
    riderFilterButtons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.riderFilter === filterId)));
    const visibleCount = riderCards.filter((card) => !card.hidden).length;
    const countMessage = visibleCount ? `${visibleCount} rider product${visibleCount === 1 ? "" : "s"} shown for ${config.label}.` : "No rider products are currently available for this wellness goal.";
    riderTitle.textContent = config.title;
    riderDescription.textContent = config.description;
    riderStatus.textContent = countMessage;
    riderAnnouncement.textContent = `${countMessage} ${config.title}. ${config.description}`;
    riderEmptyState.hidden = visibleCount !== 0;
  }
  riderFilterButtons.forEach((button) => {
    button.addEventListener("click", () => applyRiderFilter(button.dataset.riderFilter));
    button.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      applyRiderFilter(button.dataset.riderFilter);
    });
  });
  ridersSection.querySelector("[data-rider-view-all]").addEventListener("click", () => {
    applyRiderFilter("all");
    riderFilterButtons[0].focus();
  });
}

const featuredProductsAnchor = document.querySelector(".product-audience-notice");
if (featuredProductsAnchor) {
  document.querySelectorAll(".product-group").forEach((group) => group.remove());
  const groupDefinitions = [
    ["horses", "Part 1 · Horse Wellness Products", "Discover EquineVital's two featured horse-wellness products before exploring routine and placement guidance.", ["aculife", "icewave"]]
  ];
  const markup = groupDefinitions.map(([audience, heading, copy, keys]) => `<section class="product-group" data-product-group="${audience}" aria-labelledby="${audience}-products-heading"><div class="product-group-heading"><h3 id="${audience}-products-heading">${heading}</h3><p>${copy}</p></div><div class="product-grid">${keys.map((key) => {
    const product = productDetails[key];
    return renderInteractiveProductCard(product, key, "horses", "featured");
  }).join("")}</div></section>`).join("");
  featuredProductsAnchor.insertAdjacentHTML("beforebegin", markup);
  document.querySelector(".subsection-heading h2").textContent = "Horse Wellness Hub";
  document.querySelector(".subsection-heading p:last-child").textContent = "Explore EquineVital's horse wellness solutions, routine guidance, placement references and educational resources in one place.";
  document.querySelector(".product-filters")?.remove();
  document.querySelector("#product-filter-status")?.remove();
}

const interactiveProductCards = [...document.querySelectorAll("[data-product-card]")];
const mobileProductCards = window.matchMedia("(max-width: 899px)");

function setProductCardActive(card, active, { pinned = false } = {}) {
  const toggle = card.querySelector(".product-card__toggle");
  const details = card.querySelector(".product-card__details");
  const actions = [...details.querySelectorAll("a, button")];
  card.classList.toggle("is-active", active);
  card.dataset.pinned = String(active && pinned);
  toggle.setAttribute("aria-expanded", String(active));
  details.hidden = mobileProductCards.matches && !active;
  details.setAttribute("aria-hidden", String(!active));
  actions.forEach((action) => {
    if (active) action.removeAttribute("tabindex");
    else action.setAttribute("tabindex", "-1");
  });
}

function closeProductCards(except = null) {
  interactiveProductCards.forEach((card) => {
    if (card !== except) setProductCardActive(card, false);
  });
}

function syncInteractiveProductCards() {
  interactiveProductCards.forEach((card) => setProductCardActive(card, false));
}

interactiveProductCards.forEach((card) => {
  if (card.dataset.productCardInitialized === "true") return;
  card.dataset.productCardInitialized = "true";
  const toggle = card.querySelector(".product-card__toggle");
  const close = card.querySelector(".product-card__close");
  toggle.addEventListener("click", () => {
    const willOpen = card.dataset.pinned !== "true";
    closeProductCards(card);
    setProductCardActive(card, willOpen, { pinned: willOpen });
  });
  close.addEventListener("click", () => {
    setProductCardActive(card, false);
    toggle.focus();
  });
  card.addEventListener("mouseenter", () => {
    if (mobileProductCards.matches) return;
    closeProductCards(card);
    setProductCardActive(card, true);
  });
  card.addEventListener("mouseleave", () => {
    if (mobileProductCards.matches || card.dataset.pinned === "true" || card.contains(document.activeElement)) return;
    setProductCardActive(card, false);
  });
  card.addEventListener("focusin", () => {
    if (mobileProductCards.matches) return;
    closeProductCards(card);
    setProductCardActive(card, true);
  });
  card.addEventListener("focusout", () => requestAnimationFrame(() => {
    if (mobileProductCards.matches || card.dataset.pinned === "true" || card.contains(document.activeElement)) return;
    setProductCardActive(card, false);
  }));
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || body.classList.contains("drawer-open")) return;
  const activeCard = interactiveProductCards.find((card) => card.classList.contains("is-active"));
  if (!activeCard) return;
  setProductCardActive(activeCard, false);
  activeCard.querySelector(".product-card__toggle").focus();
});
document.addEventListener("click", (event) => {
  if (interactiveProductCards.some((card) => card.contains(event.target))) return;
  closeProductCards();
});
mobileProductCards.addEventListener("change", syncInteractiveProductCards);
syncInteractiveProductCards();

const productKeyByFilename = {
  "aculife.webp": "aculife", "icewave.webp": "icewave", "x39.webp": "x39", "x49.webp": "x49",
  "aeon.webp": "aeon", "glutathione.webp": "glutathione", "carnosine.webp": "carnosine",
  "cellergize-morning.webp": "cellergizeMorning", "cellergize-evening.webp": "cellergizeEvening"
};
document.querySelectorAll(".goal-products figure").forEach((figure) => {
  const filename = figure.querySelector("img")?.getAttribute("src")?.split("/").at(-1);
  const product = productDetails[productKeyByFilename[filename]];
  if (!product) return;
  figure.dataset.audience = product.audience;
  const label = figure.querySelector(".audience-label");
  if (label) label.textContent = product.publicBadge.replace("FOR ", "For ");
});

const productDrawer = document.querySelector("#product-drawer");
const productDrawerBackdrop = document.querySelector("#product-drawer-backdrop");
const productDrawerContent = document.querySelector("#product-drawer-content");
const productDrawerClose = productDrawer.querySelector(".drawer-close");
const productDrawerShop = document.querySelector("#product-drawer-shop");
const productModalSecondaryActions = document.querySelector("#product-modal-secondary-actions");
const backgroundRegions = [...document.querySelectorAll("body > header, body > main, body > footer")];
let productDrawerReturnFocus = null;
let drawerTouchStartY = null;
let activeProductKey = null;
let activeTargetArea = null;

function renderAreaGuide(product, productKey, guidance) {
  const first = guidance.views[0];
  const areas = guidance.targetAreas.filter((area) => area.view === first.id);
  const isHorse = areas[0]?.audience === "horse";
  const orientation = productKey === "aculife"
    ? '<div class="orientation-key"><strong>TAN — LEFT SIDE</strong><strong>WHITE — RIGHT SIDE</strong></div>'
    : "";
  const markers = areas.map((area, index) => `<button class="area-marker" type="button" style="--x:${area.xPercent}%;--y:${area.yPercent}%" data-target-area="${area.id}" aria-label="Select ${area.label}"><span>${index + 1}</span><span class="area-tooltip">${area.label}</span></button>`).join("");
  const areaList = areas.map((area, index) => `<li id="area-copy-${area.id}" data-area-copy="${area.id}"><button type="button" data-target-area="${area.id}"><strong>${index + 1}. ${area.label}</strong></button><p>${area.explanation}</p></li>`).join("");
  const steps = first.steps.map((step) => `<li>${step}</li>`).join("");
  const cautions = first.cautions.map((note) => `<li>${note}</li>`).join("");
  const audienceNote = isHorse
    ? "Every horse is different. The appropriate area may vary depending on the horse’s movement, workload, target region and current approved guidance. For health concerns, consult a veterinarian or qualified animal-care professional."
    : "The appropriate product position may vary depending on the selected product, target area and current official instructions. Review the verified product guidance before use.";
  return `<section class="product-placement area-guide" data-area-guide="${productKey}">
    <div class="product-placement__heading"><p class="eyebrow">${guidance.guideLabel}</p><h3>${product.name}: Target Area Guidance</h3><p>Select a general area you are asking about. This does not replace current official placement instructions.</p></div>
    <div class="placement-view-selector">${guidance.views.map((view, index) => `<button type="button" data-area-view="${view.id}" aria-pressed="${index === 0}">${view.label}</button>`).join("")}</div>
    ${orientation}
    <figure class="placement-visual">
      <div class="area-visual-viewport" data-area-zoom-trigger tabindex="0" role="group" aria-label="${first.imageAlt}. Select a numbered region for guidance.">
        <div class="area-visual-stage"><img src="${first.imageSrc}" alt="${first.imageAlt}" width="${first.imageWidth}" height="${first.imageHeight}" loading="lazy"${first.flip ? ' class="is-flipped"' : ""}>${markers}</div>
      </div>
      <div class="area-zoom-controls" hidden><button type="button" data-guide-zoom="in">Zoom In</button><button type="button" data-guide-zoom="out">Zoom Out</button><button type="button" data-guide-zoom="reset">Reset</button><button type="button" data-guide-zoom="close">Back to Product Details</button></div>
      <figcaption>${first.explanation}<span class="zoom-hint">Hover to enlarge · Select a region for guidance</span></figcaption>
    </figure>
    <div class="selected-area" tabindex="-1"><h4>Selected area</h4><p data-selected-area>No region selected. Choose a numbered general area for a product-specific enquiry.</p></div>
    <div class="target-area-list"><h4>General target areas</h4><ol>${areaList}</ol></div>
    <p>${audienceNote}</p>
    <p>For some products, the appropriate position may vary depending on the target area, muscle group, comfort concern and current approved product guidance. The highlighted regions are educational area references and are not a substitute for product-specific instructions.</p>
    <div class="placement-steps"><h4>General application guidance</h4><ol>${steps}</ol></div>
    <div class="placement-notes"><h4>Important cautions</h4><ul>${cautions}</ul></div>
    <p class="drawer-note">Independent EquineVital area-of-concern illustration. Not official LifeWave artwork or an exact placement map.</p>
    <p class="drawer-note">Information reviewed against official LifeWave product guidance on ${guidance.verifiedOn}.</p>
    <div class="drawer-actions"><a class="button button-outline" href="${guidance.sourceUrl}" target="_blank" rel="noopener noreferrer">View Current Product Options</a><button class="button button-outline" type="button" data-drawer-contact="${productKey}">Contact EquineVital</button></div>
    <p class="sr-only" data-area-live aria-live="polite"></p>
  </section>`;
}

function renderGuidance(product, productKey) {
  if (product.placementArtwork) {
    const pointsFor = (audience) => product.placementPoints.filter((point) => !audience || point.requiredBodyView === audience);
    const pointList = (points) => points.length
      ? `<ol class="static-point-list">${points.map((point) => `<li><strong>${point.pointName}</strong><span>${point.locationDescription}</span><small>View: ${point.requiredBodyView} · ${point.markerCoordinateStatus.replaceAll("-", " ")}</small></li>`).join("")}</ol>`
      : "<p>No anatomical placement points apply to this preparation product.</p>";
    const instructions = product.instructions.map((item) => `<li>${Array.isArray(item) ? item.join(" ") : item}</li>`).join("");
    const standard = product.standardInstructions.map((item) => `<li>${item}</li>`).join("");
    const placementBody = product.placementType === "preparation"
      ? `<figure class="placement-visual"><button class="placement-zoom-button" type="button" aria-expanded="false" aria-label="Enlarge ${product.productName} preparation guide"><img src="${product.placementArtwork.views[0].imageSrc}" alt="${product.placementArtwork.views[0].imageAlt}" loading="lazy"></button><figcaption>${product.placementArtwork.views[0].explanation}</figcaption></figure>`
      : product.id === "icewave"
        ? `<div class="icewave-guides"><section><h4>IceWave for Riders</h4>${pointList(product.placementPoints.filter((point) => point.requiredBodyView === "human"))}<p class="artwork-status">Placement artwork pending approved anatomical reference.</p></section><section><h4>IceWave for Horses</h4>${pointList(product.placementPoints.filter((point) => point.requiredBodyView === "horse"))}<p>Equine placement suggestions are based on practitioner experience and may vary according to the horse, selected area and wellness routine.</p><p class="artwork-status">Placement artwork pending approved anatomical reference.</p></section></div>`
        : `${pointList(product.placementPoints)}<p class="artwork-status">Placement artwork pending approved anatomical reference.</p>`;
    const icewaveAudience = product.id === "icewave" ? '<div class="field"><label for="icewave-guide-audience">Choose guidance audience</label><select id="icewave-guide-audience"><option value="Rider">Rider</option><option value="Horse">Horse</option></select></div>' : "";
    return `<section class="final-placement-reference" data-drawer-section="placement" tabindex="-1">
      <p class="eyebrow">EquineVital Placement Reference</p>
      <h3>${product.productName} ${product.placementType === "preparation" ? "Preparation Guide" : "Placement Reference"}</h3>
      ${placementBody}
      ${icewaveAudience}
      <h4>Instructions</h4><ul>${instructions}</ul>
      ${standard ? `<h4>Standard ${product.placementType === "horse" ? "Horse Guidance" : product.placementType === "rider-and-horse" ? "Human and Horse Guidance" : "Human Wear Instructions"}</h4><ul>${standard}</ul>` : ""}
      <h4>Safety</h4><p>${product.safetyNotice}</p>
      <p class="drawer-note">Reference status: ${product.referenceStatus.replaceAll("-", " ")}. Exact marker positions are not published until reviewer-approved.</p>
      <div class="drawer-actions"><a class="button button-outline" href="${product.sourceUrl}" target="_blank" rel="noopener noreferrer">View Current Official Guidance</a><button class="button button-outline" type="button" data-drawer-contact="${productKey}">Contact EquineVital</button><button class="text-button" type="button" data-drawer-contact="${productKey}">Ask About Placement</button></div>
    </section>`;
  }
  const guidance = product[product.guidanceType];
  const heading = product.guidanceType === "preparation" ? "How to Prepare and Use" : "Product Placement";
  if (guidance?.displayMode === "authorized-static-guide" && !guidance.authorizedAssetAvailable) {
    return `<section class="guidance-review authorized-artwork-missing">
      <p class="eyebrow">Authorized placement artwork required</p>
      <h3>${product.name}: Static Placement Guide</h3>
      <p><strong>${guidance.missingArtworkMessage}</strong></p>
      <p>Exact placement locations must be viewed through current authorized LifeWave guidance. EquineVital will display approved high-resolution front and back assets here when they are supplied through an approved LifeWave channel.</p>
      <p class="drawer-note">No LifeWave artwork has been copied, recreated, traced or estimated.</p>
      <div class="drawer-actions">
        <a class="button button-outline" href="${guidance.sourceUrl}" target="_blank" rel="noopener noreferrer">View Current Product Options</a>
        <button class="button button-outline" type="button" data-drawer-contact="${productKey}">Contact EquineVital</button>
        <button class="text-button" type="button" data-drawer-contact="${productKey}">Ask About This Product</button>
      </div>
    </section>`;
  }
  if (!guidance || !["verified", "approved"].includes(guidance.publicationStatus)) {
    const icewaveNote = productKey === "icewave"
      ? "<p>Verified equine placement points are not currently available for publication.</p>"
      : "";
    return `<section class="guidance-review">
      <p class="eyebrow">Guidance review</p><h3>${heading}</h3>
      <p><strong>An illustrated placement guide is being reviewed for publication.</strong></p>
      ${icewaveNote}
      <p>The original EquineVital educational artwork is held back until placement accuracy and marketing compliance are approved.</p>
      <div class="drawer-actions">
        <a class="button button-outline" href="${guidance?.sourceUrl || "#contact"}" target="_blank" rel="noopener noreferrer">View Current Product Options</a>
        <button class="button button-outline" type="button" data-drawer-contact="${productKey}">Contact EquineVital</button>
        <button class="text-button" type="button" data-drawer-contact="${productKey}">Ask About This Product</button>
      </div>
    </section>`;
  }

  if (guidance.displayMode === "area-guide") return renderAreaGuide(product, productKey, guidance);

  const first = guidance.views[0];
  const steps = first.steps.map((step) => `<li>${step}</li>`).join("");
  const cautions = first.cautions.map((note) => `<li>${note}</li>`).join("");
  return `<section class="product-placement" data-approved-guidance="${productKey}">
    <div class="product-placement__heading"><p class="eyebrow">Verified temporary guidance</p><h3>${product.name}: ${heading}</h3><p>Use this method summary together with the current approved product guidance.</p></div>
    <div class="placement-view-selector">${guidance.views.map((view, index) => `<button type="button" data-placement-view="${view.id}" aria-pressed="${index === 0}">${view.label}</button>`).join("")}</div>
    <figure class="placement-visual">
      <button class="placement-zoom-button" type="button" data-placement-zoom aria-expanded="false" aria-label="Enlarge ${first.label}">
        <img src="${first.imageSrc}" alt="${first.imageAlt}">
      </button>
      <figcaption>${first.explanation}</figcaption>
    </figure>
    <div class="placement-steps"><h4>Verified general application steps</h4><ol>${steps}</ol></div>
    <div class="placement-notes"><h4>Important information</h4><ul>${cautions}</ul></div>
    <p class="drawer-note">EquineVital educational visual based on verified product guidance. Not an official LifeWave placement diagram.</p>
    <p class="drawer-note">Guidance and availability may vary by country. Confirm current instructions on the official regional product page.</p>
    <p class="drawer-note">Placement information reviewed against official LifeWave product guidance on ${guidance.verifiedOn}.</p>
    <div class="drawer-actions"><a class="button button-outline" href="${guidance.sourceUrl}" target="_blank" rel="noopener noreferrer">View Current Product Options</a><button class="button button-outline" type="button" data-drawer-contact="${productKey}">Contact EquineVital</button></div>
  </section>`;
}

function renderProductDrawer(productKey) {
  const product = productDetails[productKey];
  if (!product) throw new Error(`Missing product details for ${productKey}`);
  const audienceText = product.publicBadge || (product.audience === "horses" ? "For Horses" : "For Riders");
  const [imageSrc, imageWidth, imageHeight] = product.image || ["", 1, 1];
  activeProductKey = productKey;
  activeTargetArea = null;
  const isPatch = product.type === "patch";
  const tabThree = isPatch ? "Placement" : "Details";
  const benefits = product.benefits.map((item) => `<li>${item}</li>`).join("");
  const steps = product.usage.map((item, index) => `<li><span>${String(index + 1).padStart(2, "0")}</span><p>${item}</p></li>`).join("");
  const cautions = product.cautions.map((item) => `<li>${item}</li>`).join("");
  const mediaGallery = product.mediaGallery?.length ? `<section class="modal-use-gallery" aria-labelledby="modal-use-gallery-title"><h3 id="modal-use-gallery-title">See It in Use</h3><div>${product.mediaGallery.map((item) => `<figure><button class="placement-zoom-button" type="button" aria-expanded="false" aria-label="Enlarge ${item.label}"><img src="${item.src}" alt="${item.alt}" width="${item.width}" height="${item.height}" loading="lazy"></button><figcaption>${item.label}</figcaption></figure>`).join("")}</div><p>Use current official instructions. Demonstration imagery does not replace product-specific placement guidance.</p></section>` : "";
  const faqs = product.modalFaqs.map(([question, answer], index) => `<div class="product-faq"><h4><button type="button" aria-expanded="false" aria-controls="product-faq-${index}">${question}<span aria-hidden="true">+</span></button></h4><div id="product-faq-${index}" hidden><p>${answer}</p></div></div>`).join("");
  const placement = isPatch ? `<div class="product-placement-layout">
    <figure class="product-modal-placement">${product.placementImage ? `<button type="button" class="placement-zoom-button" aria-expanded="false" aria-label="Enlarge ${product.productName} placement reference"><img src="${product.placementImage}" alt="${product.productName} placement and use reference" loading="lazy"></button>` : `<div class="placement-unavailable">Official placement image unavailable</div>`}<figcaption>${product.placementText}</figcaption></figure>
    <div><h3>Where to Place</h3><p>${product.placementText}</p><h3>How to Apply</h3><ol class="modal-steps compact">${steps}</ol><details class="before-use"><summary>Before You Use It</summary><ul>${cautions}</ul></details><div class="drawer-actions"><a class="text-button" href="${product.placementSourceUrl}" target="_blank" rel="noopener noreferrer">View Placement Guide</a><button class="button button-outline" type="button" data-drawer-contact="${productKey}" data-contact-topic="Placement Guidance">Ask About Placement</button></div></div>
  </div>` : `<div class="product-key-details"><h3>Key Details</h3><ul>${(product.details || []).map((item) => `<li>${item}</li>`).join("")}</ul><details class="before-use"><summary>Before You Use It</summary><ul>${cautions}</ul></details></div>`;

  productDrawerContent.innerHTML = `
    <header class="product-modal-hero"><div><span class="audience-badge drawer-audience-badge${product.audience === "humans" ? " audience-badge-rider" : ""}">${audienceText}</span><h2 id="product-drawer-title">${product.name}</h2><p>${product.summary}</p></div><div class="drawer-product-image">${imageSrc ? `<img src="${imageSrc}" alt="${product.productName} official product packaging." width="${imageWidth}" height="${imageHeight}">` : '<span class="image-fallback visible">Approved product image required</span>'}</div></header>
    <div class="product-modal-tabs" role="tablist" aria-label="${product.productName} information"><button role="tab" aria-selected="true" aria-controls="product-tab-overview" type="button">Overview</button><button role="tab" aria-selected="false" aria-controls="product-tab-use" type="button">How to Use</button><button role="tab" aria-selected="false" aria-controls="product-tab-detail" type="button">${tabThree}</button><button role="tab" aria-selected="false" aria-controls="product-tab-faqs" type="button">FAQs</button></div>
    <section class="product-tab-panel" id="product-tab-overview" role="tabpanel"><div class="modal-overview-grid"><div><h3>What It Is</h3><p>${product.summary}</p><h3>Who It’s For</h3><p>${product.whoItsFor}</p></div><div><h3>Why People Explore It</h3><ul class="detail-chips">${benefits}</ul></div></div>${mediaGallery}</section>
    <section class="product-tab-panel" id="product-tab-use" role="tabpanel" hidden><h3>How to Use</h3><ol class="modal-steps">${steps}</ol><details class="before-use"><summary>Before You Use It</summary><ul>${cautions}</ul></details></section>
    <section class="product-tab-panel" id="product-tab-detail" role="tabpanel" hidden>${placement}</section>
    <section class="product-tab-panel" id="product-tab-faqs" role="tabpanel" hidden><h3>Common Questions</h3><div class="drawer-faqs">${faqs}</div><p class="drawer-note">Guidance and availability may vary by country. Verified ${product.lastVerified}.</p><a class="text-button" href="${product.productSourceUrl}" target="_blank" rel="noopener noreferrer">View Official Product Source</a></section>`;

  productModalSecondaryActions.innerHTML = `<button class="button button-outline" type="button" data-drawer-contact="${productKey}" data-contact-topic="Product Guidance">Ask EquineVital</button>${isPatch ? `<button class="text-button" type="button" data-drawer-contact="${productKey}" data-contact-topic="Placement Guidance">Ask About Placement</button>` : ""}`;

  productDrawerShop.href = product.shopUrl;
  productDrawerShop.textContent = "Shop Product";
  productDrawerShop.setAttribute("aria-label", `Shop ${product.productName} with EquineVital`);
}

function openProductDrawer(trigger) {
  productDrawerReturnFocus = trigger;
  renderProductDrawer(trigger.dataset.productDetails);
  productDrawer.hidden = false;
  productDrawerBackdrop.hidden = false;
  backgroundRegions.forEach((region) => { region.inert = true; });
  body.classList.add("drawer-open");
  requestAnimationFrame(() => {
    productDrawer.classList.add("is-open");
    productDrawerBackdrop.classList.add("is-open");
    if (trigger.dataset.drawerTarget === "placement") {
      const placementTab = productDrawerContent.querySelector('[role="tab"][aria-controls="product-tab-detail"]');
      placementTab?.click();
      placementTab?.focus();
    }
  });
  if (trigger.dataset.drawerTarget !== "placement") productDrawerClose.focus();
}

function closeProductDrawer({ restoreFocus = true, onClosed } = {}) {
  if (productDrawer.hidden) return;
  productDrawer.classList.remove("is-open");
  productDrawerBackdrop.classList.remove("is-open");
  backgroundRegions.forEach((region) => { region.inert = false; });
  body.classList.remove("drawer-open");
  const finish = () => {
    productDrawer.hidden = true;
    productDrawerBackdrop.hidden = true;
    if (restoreFocus && productDrawerReturnFocus?.isConnected) {
      const returnCard = productDrawerReturnFocus.closest("[data-product-card]");
      if (returnCard) setProductCardActive(returnCard, true, { pinned: true });
      requestAnimationFrame(() => productDrawerReturnFocus?.focus());
    }
    if (onClosed) onClosed();
  };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) finish();
  else window.setTimeout(finish, 280);
}

document.addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-product-details]");
  if (trigger) openProductDrawer(trigger);
});

const placementPreview = document.querySelector("[data-placement-preview]");
const placementProductButtons = [...document.querySelectorAll("[data-placement-product]")];
if (placementPreview && placementProductButtons.length) {
  const previewImages = {
    x39: "assets/placement/x39/verified-use-method.svg",
    aeon: "assets/placement/aeon/verified-use-method.svg",
    carnosine: "assets/placement/carnosine/verified-use-method.svg",
    glutathione: "assets/placement/glutathione/verified-use-method.svg",
    icewave: "assets/placement/icewave/verified-use-method.svg"
  };
  const renderPlacementPreview = (productKey, { focus = false } = {}) => {
    const product = productDetails[productKey];
    if (!product) return;
    const previewImage = previewImages[productKey] || product.imageAsset;
    const audience = productKey === "aculife" ? "For horses" : productKey === "icewave" ? "For riders & horses — choose the correct audience in the guide" : "For riders";
    const imageAlt = productKey === "aculife"
      ? "AcuLife official product packaging; approved equine placement artwork is not available for inline publication"
      : `${product.productName} verified use-method visual without inferred anatomical coordinates`;
    const whereToPlace = productKey === "aculife"
      ? "Use only current AcuLife equine instructions. TAN belongs on the horse’s left side and WHITE on the right; ask EquineVital before placement if anything is unclear."
      : product.placementText;
    const applySteps = product.usage.slice(0, 3).map((step) => `<li>${step}</li>`).join("");
    placementPreview.innerHTML = `<header><p class="eyebrow">${audience}</p><h3>${product.name}</h3></header><div class="placement-preview__layout"><figure><button type="button" data-placement-preview-zoom aria-expanded="false" aria-label="Enlarge ${product.productName} visual"><img src="${previewImage}" alt="${imageAlt}"></button><figcaption>${productKey === "aculife" ? "Product shown. Verified equine placement artwork is not currently approved for inline publication." : "Verified method summary. Open the product guide for current official placement locations."}</figcaption></figure><div class="placement-preview__copy"><h4>Where to Place</h4><p>${whereToPlace}</p><h4>How to Apply</h4><ol>${applySteps}</ol><div class="placement-preview__actions"><button class="button" type="button" data-product-details="${productKey}" data-drawer-target="placement" aria-haspopup="dialog">View Exact Placement</button><button class="text-button" type="button" data-product-details="${productKey}" data-drawer-target="placement" aria-haspopup="dialog">Ask About Placement</button></div></div></div>`;
    placementProductButtons.forEach((button) => button.setAttribute("aria-selected", String(button.dataset.placementProduct === productKey)));
    if (focus) placementPreview.querySelector("h3")?.setAttribute("tabindex", "-1");
    if (focus) placementPreview.querySelector("h3")?.focus({ preventScroll: true });
  };
  placementProductButtons.forEach((button, index) => {
    button.addEventListener("click", () => renderPlacementPreview(button.dataset.placementProduct));
    button.addEventListener("keydown", (event) => {
      if (!["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const nextIndex = event.key === "Home" ? 0 : event.key === "End" ? placementProductButtons.length - 1 : (index + (["ArrowRight", "ArrowDown"].includes(event.key) ? 1 : -1) + placementProductButtons.length) % placementProductButtons.length;
      placementProductButtons[nextIndex].focus();
      renderPlacementPreview(placementProductButtons[nextIndex].dataset.placementProduct);
    });
  });
  placementPreview.addEventListener("click", (event) => {
    const zoom = event.target.closest("[data-placement-preview-zoom]");
    if (!zoom) return;
    const expanded = zoom.classList.toggle("is-expanded");
    zoom.setAttribute("aria-expanded", String(expanded));
  });
  placementPreview.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const expanded = placementPreview.querySelector("[data-placement-preview-zoom].is-expanded");
    if (!expanded) return;
    event.preventDefault();
    expanded.classList.remove("is-expanded");
    expanded.setAttribute("aria-expanded", "false");
    expanded.focus();
  });
  renderPlacementPreview("x39");
}
if (placementPreview && document.querySelector("[data-placement-selector]")) {
  const selector = document.querySelector("[data-placement-selector]");
  let guides = [];
  let activeGuide = "x39";
  let activeMarker = null;
  const safe = (value) => String(value).replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[char]));
  const diagrams = (guide) => {
    if (guide.placementType === "horse") return `<figure class="official-ifu"><iframe src="assets/placement/official/aculife-ifu-AL02IB-UNI1-R01.pdf#page=1&view=FitH" title="Official LifeWave AcuLife Instructions for Use, AL02IB-UNI1 R01"></iframe><figcaption>Official LifeWave AcuLife IFU · AL02IB-UNI1 R01</figcaption></figure>`;
    const views = [{ id: "front", label: "Front", src: "assets/placement/official/lifewave-human-front.png" }, { id: "back", label: "Back", src: "assets/placement/official/lifewave-human-back.png" }];
    return `<div class="placement-diagrams${guide.placementType === "horse" ? " placement-diagrams--horse" : ""}">${views.map((view) => {
      const points = guide.placementPoints.filter((point) => point.view === view.id);
      return `<figure class="placement-diagram"><div class="placement-diagram__canvas"><img src="${view.src}" alt="Official LifeWave ${view.label.toLowerCase()} placement artwork showing ${points.length} current ${safe(guide.product)} locations"><div class="placement-markers">${points.map((point) => { const number = guide.placementPoints.indexOf(point) + 1; return `<button class="placement-marker" type="button" style="--x:${point.x}%;--y:${point.y}%" data-placement-point="${safe(point.id)}" aria-label="Official LifeWave placement ${number}, ${view.label} view"><span>${number}</span></button>`; }).join("")}</div></div><figcaption>Official LifeWave · ${view.label}</figcaption></figure>`;
    }).join("")}</div><p class="official-visual-note">Official LifeWave placement artwork and current guide positions. Numbering is provided only for accessible selection.</p><div class="placement-location-card" data-placement-location aria-live="polite"><strong>Select a numbered location</strong><span>The selected marker corresponds directly to the current official LifeWave guide.</span></div>`;
  };
  const renderGuide = (id, focusHeading = false) => {
    const guide = guides.find((item) => item.id === id);
    if (!guide) return;
    activeGuide = id;
    activeMarker = null;
    selector.querySelectorAll("[data-placement-product]").forEach((button) => {
      const selected = button.dataset.placementProduct === id;
      button.setAttribute("aria-selected", String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
    const combination = guide.combinationInstructions.length ? `<details class="placement-disclosure placement-combination"><summary>Using Y-Age products together</summary><ul>${guide.combinationInstructions.map((item) => `<li>${safe(item)}</li>`).join("")}</ul></details>` : "";
    placementPreview.innerHTML = `<header><p class="eyebrow">${safe(guide.audience)}</p><h3>${safe(guide.product)}</h3><p>${safe(guide.intro)}</p></header><div class="placement-content"><section class="placement-visual"><h4>Placement</h4>${guide.placementType === "paired-human" ? '<div class="patch-pair-key"><span class="patch-swatch patch-swatch--white">WHITE PATCH</span><span class="patch-swatch patch-swatch--tan">TAN PATCH</span></div>' : ""}${diagrams(guide)}</section><section class="placement-instructions"><h4>How to use</h4><ol>${guide.instructions.map((item) => `<li>${safe(item)}</li>`).join("")}</ol>${combination}<details class="placement-disclosure"><summary>Cautions &amp; Important Information</summary><ul>${guide.warnings.map((item) => `<li>${safe(item)}</li>`).join("")}</ul></details><div class="placement-preview__actions"><a class="button" href="${safe(guide.officialGuide)}" target="_blank" rel="noopener noreferrer">${id === "icewave" ? "View IceWave Instructions" : "View Official Guide"} <span aria-hidden="true">↗</span></a><a class="button button-outline" href="#contact" data-placement-contact="${id}">Ask About Placement</a><button class="text-button" type="button" data-product-details="${id}" aria-haspopup="dialog">View Product <span aria-hidden="true">→</span></button></div></section></div>`;
    if (focusHeading) { const heading = placementPreview.querySelector("h3"); heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
  };
  const showPoint = (button) => {
    const guide = guides.find((item) => item.id === activeGuide);
    const point = guide?.placementPoints.find((item) => item.id === button.dataset.placementPoint);
    if (!point) return;
    activeMarker?.classList.remove("is-active");
    activeMarker = button;
    button.classList.add("is-active");
    const number = guide.placementPoints.indexOf(point) + 1;
    placementPreview.querySelector("[data-placement-location]").innerHTML = `<strong>Official LifeWave placement ${number}</strong><span>Shown at the exact current guide position. Follow the official instructions alongside the visual.</span>`;
  };
  placementPreview.addEventListener("click", (event) => {
    const marker = event.target.closest("[data-placement-point]");
    if (marker) showPoint(marker);
    const contact = event.target.closest("[data-placement-contact]");
    if (contact) {
      const guide = guides.find((item) => item.id === contact.dataset.placementContact);
      const productInterest = document.querySelector("#product-interest");
      const help = document.querySelector("#help");
      const message = document.querySelector("#message");
      if (productInterest) productInterest.value = guide.product.replace("®", "");
      if (help) help.value = "Placement Guidance";
      if (message && !message.value.trim()) message.value = `Hello, I would like placement guidance for ${guide.product}.`;
    }
  });
  placementPreview.addEventListener("focusin", (event) => { const marker = event.target.closest("[data-placement-point]"); if (marker) showPoint(marker); });
  placementPreview.addEventListener("keydown", (event) => { if (event.key === "Escape" && activeMarker) { activeMarker.classList.remove("is-active"); activeMarker.focus(); activeMarker = null; } });
  fetch("data/placement-guides.json").then((response) => { if (!response.ok) throw new Error(); return response.json(); }).then((data) => {
    guides = data.products;
    selector.innerHTML = guides.map((guide, index) => `<button type="button" role="option" aria-selected="${index === 0}" tabindex="${index === 0 ? 0 : -1}" data-placement-product="${guide.id}">${safe(guide.selectorLabel)}</button>`).join("");
    selector.addEventListener("click", (event) => { const button = event.target.closest("[data-placement-product]"); if (button) renderGuide(button.dataset.placementProduct, true); });
    selector.addEventListener("keydown", (event) => {
      if (!["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"].includes(event.key)) return;
      const buttons = [...selector.querySelectorAll("[data-placement-product]")];
      const index = buttons.indexOf(event.target);
      if (index < 0) return;
      event.preventDefault();
      const next = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1 : (index + (["ArrowRight", "ArrowDown"].includes(event.key) ? 1 : -1) + buttons.length) % buttons.length;
      buttons[next].focus();
      renderGuide(buttons[next].dataset.placementProduct);
    });
    renderGuide("x39");
  }).catch(() => { placementPreview.innerHTML = '<p class="placement-loading">Placement guidance could not be loaded. Please ask EquineVital for help.</p>'; });
}

productDrawerClose.addEventListener("click", closeProductDrawer);
productDrawerBackdrop.addEventListener("click", closeProductDrawer);
productModalSecondaryActions.addEventListener("click", (event) => {
  const button = event.target.closest("[data-drawer-contact]");
  if (!button) return;
  const productKey = button.dataset.drawerContact || activeProductKey;
  const product = productDetails[productKey];
  const help = document.querySelector("#help");
  const productInterest = document.querySelector("#product-interest");
  const selectedArea = document.querySelector("#selected-area");
  const inquirySubject = document.querySelector("#inquiry-subject");
  const productAudience = document.querySelector("#product-audience");
  const message = document.querySelector("#message");
  const live = document.querySelector("#drawer-navigation-status");
  const requestedTopic = button.dataset.contactTopic || product.contact.inquiryType;
  productInterest.value = product.name;
  productAudience.value = product.id === "icewave" ? "Rider" : product.publicBadge;
  selectedArea.value = "";
  inquirySubject.value = product.contact.subject;
  help.value = requestedTopic;
  if (!message.value.trim()) message.value = `${product.contact.subject}\n\n${product.contact.message}`;
  closeProductDrawer({ restoreFocus: false, onClosed: () => {
    document.querySelector("#contact").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    help.focus({ preventScroll: true });
    live.textContent = `${product.name} selected. Contact form set to ${requestedTopic}.`;
  }});
});
productDrawerContent.addEventListener("click", (event) => {
  const tab = event.target.closest('[role="tab"]');
  if (tab) {
    const tabs = [...productDrawerContent.querySelectorAll('[role="tab"]')];
    tabs.forEach((item) => item.setAttribute("aria-selected", String(item === tab)));
    productDrawerContent.querySelectorAll('[role="tabpanel"]').forEach((panel) => { panel.hidden = panel.id !== tab.getAttribute("aria-controls"); });
    tab.focus();
    return;
  }
  const faqButton = event.target.closest(".product-faq button");
  if (faqButton) {
    const expanded = faqButton.getAttribute("aria-expanded") === "true";
    faqButton.setAttribute("aria-expanded", String(!expanded));
    productDrawerContent.querySelector(`#${faqButton.getAttribute("aria-controls")}`).hidden = expanded;
    return;
  }
  const staticZoomButton = event.target.closest(".placement-zoom-button");
  if (staticZoomButton) {
    const expanded = staticZoomButton.classList.toggle("is-expanded");
    staticZoomButton.setAttribute("aria-expanded", String(expanded));
    staticZoomButton.setAttribute("aria-label", `${expanded ? "Reduce" : "Enlarge"} static guidance image`);
    return;
  }
  const zoomControl = event.target.closest("[data-guide-zoom]");
  if (zoomControl) {
    const viewport = productDrawerContent.querySelector(".area-visual-viewport");
    const controls = productDrawerContent.querySelector(".area-zoom-controls");
    const action = zoomControl.dataset.guideZoom;
    let scale = Number(viewport.dataset.scale || 1);
    if (action === "close") {
      viewport.classList.remove("is-expanded");
      viewport.dataset.scale = "1";
      viewport.style.setProperty("--guide-scale", "1");
      controls.hidden = true;
      viewport.focus();
    } else {
      scale = action === "in" ? Math.min(3, scale + .5) : action === "out" ? Math.max(1, scale - .5) : 1;
      viewport.dataset.scale = String(scale);
      viewport.style.setProperty("--guide-scale", String(scale));
    }
    return;
  }
  const areaViewButton = event.target.closest("[data-area-view]");
  if (areaViewButton) {
    const product = productDetails[activeProductKey];
    const guidance = product[product.guidanceType];
    const view = guidance.views.find((item) => item.id === areaViewButton.dataset.areaView);
    const areas = guidance.targetAreas.filter((area) => area.view === view.id);
    productDrawerContent.querySelectorAll("[data-area-view]").forEach((button) => button.setAttribute("aria-pressed", String(button === areaViewButton)));
    const stage = productDrawerContent.querySelector(".area-visual-stage");
    stage.innerHTML = `<img src="${view.imageSrc}" alt="${view.imageAlt}" width="${view.imageWidth}" height="${view.imageHeight}" loading="lazy"${view.flip ? ' class="is-flipped"' : ""}>${areas.map((area, index) => `<button class="area-marker" type="button" style="--x:${area.xPercent}%;--y:${area.yPercent}%" data-target-area="${area.id}" aria-label="Select ${area.label}"><span>${index + 1}</span><span class="area-tooltip">${area.label}</span></button>`).join("")}`;
    productDrawerContent.querySelector(".target-area-list ol").innerHTML = areas.map((area, index) => `<li id="area-copy-${area.id}" data-area-copy="${area.id}"><button type="button" data-target-area="${area.id}"><strong>${index + 1}. ${area.label}</strong></button><p>${area.explanation}</p></li>`).join("");
    productDrawerContent.querySelector(".placement-visual figcaption").firstChild.textContent = view.explanation;
    activeTargetArea = null;
    productDrawerContent.querySelector("[data-selected-area]").textContent = "No region selected. Choose a numbered general area for a product-specific enquiry.";
    return;
  }
  const areaButton = event.target.closest("[data-target-area]");
  if (areaButton) {
    const product = productDetails[activeProductKey];
    const guidance = product[product.guidanceType];
    activeTargetArea = guidance.targetAreas.find((area) => area.id === areaButton.dataset.targetArea);
    productDrawerContent.querySelectorAll("[data-target-area]").forEach((button) => button.classList.toggle("is-active", button.dataset.targetArea === activeTargetArea.id));
    productDrawerContent.querySelectorAll("[data-area-copy]").forEach((item) => item.classList.toggle("is-active", item.dataset.areaCopy === activeTargetArea.id));
    productDrawerContent.querySelector("[data-selected-area]").textContent = `${activeTargetArea.label}: ${activeTargetArea.explanation} ${activeTargetArea.caution}`;
    productDrawerContent.querySelector("[data-area-live]").textContent = `${activeTargetArea.label} selected. This is a general area reference, not an exact placement point.`;
    productDrawerContent.querySelector(".selected-area").focus({ preventScroll: true });
    return;
  }
  const viewButton = event.target.closest("[data-placement-view]");
  if (viewButton) {
    const product = productDetails[activeProductKey];
    const guidance = product[product.guidanceType];
    const view = guidance.views.find((item) => item.id === viewButton.dataset.placementView);
    productDrawerContent.querySelectorAll("[data-placement-view]").forEach((button) => button.setAttribute("aria-pressed", String(button === viewButton)));
    const image = productDrawerContent.querySelector(".placement-visual img");
    const caption = productDrawerContent.querySelector(".placement-visual figcaption");
    image.src = view.imageSrc;
    image.alt = view.imageAlt;
    caption.textContent = view.explanation;
    return;
  }
  const contactButton = event.target.closest("[data-drawer-contact]");
  if (!contactButton) return;
  const productKey = contactButton.dataset.drawerContact || activeProductKey;
  const product = productDetails[productKey];
  const help = document.querySelector("#help");
  const productInterest = document.querySelector("#product-interest");
  const selectedArea = document.querySelector("#selected-area");
  const inquirySubject = document.querySelector("#inquiry-subject");
  const productAudience = document.querySelector("#product-audience");
  const message = document.querySelector("#message");
  const live = document.querySelector("#drawer-navigation-status");
  productInterest.value = product.name;
  productAudience.value = product.id === "icewave" ? (productDrawerContent.querySelector("#icewave-guide-audience")?.value || "Rider") : product.publicBadge;
  selectedArea.value = activeTargetArea?.label || "";
  inquirySubject.value = product.contact.subject;
  const requestedTopic = contactButton.dataset.contactTopic || product.contact.inquiryType;
  help.value = requestedTopic;
  if (!message.value.trim()) {
    message.value = `${product.contact.subject}\n\n${product.contact.message}${product.id === "icewave" ? `\nAudience: ${productAudience.value}` : ""}`;
  }
  closeProductDrawer({
    restoreFocus: false,
    onClosed: () => {
      document.querySelector("#contact").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      help.focus({ preventScroll: true });
      live.textContent = `${product.name} selected. Contact form set to ${requestedTopic}.`;
    }
  });
});

productDrawerContent.addEventListener("pointermove", (event) => {
  const viewport = event.target.closest(".area-visual-viewport");
  if (!viewport || event.pointerType === "touch") return;
  const rect = viewport.getBoundingClientRect();
  viewport.style.setProperty("--zoom-x", `${((event.clientX - rect.left) / rect.width) * 100}%`);
  viewport.style.setProperty("--zoom-y", `${((event.clientY - rect.top) / rect.height) * 100}%`);
});

function openAreaGuideZoom(viewport) {
  viewport.classList.add("is-expanded");
  viewport.dataset.scale = "1.5";
  viewport.style.setProperty("--guide-scale", "1.5");
  productDrawerContent.querySelector(".area-zoom-controls").hidden = false;
  productDrawerContent.querySelector('[data-guide-zoom="close"]').focus();
}

productDrawerContent.addEventListener("click", (event) => {
  const viewport = event.target.closest("[data-area-zoom-trigger]");
  if (viewport && !event.target.closest("[data-target-area]") && matchMedia("(hover: none)").matches) openAreaGuideZoom(viewport);
});

productDrawerContent.addEventListener("keydown", (event) => {
  const viewport = event.target.closest("[data-area-zoom-trigger]");
  if (viewport && (event.key === "Enter" || event.key === " ")) {
    event.preventDefault();
    openAreaGuideZoom(viewport);
  }
});
productDrawer.querySelector(".drawer-header").addEventListener("pointerdown", (event) => {
  if (event.pointerType === "touch") drawerTouchStartY = event.clientY;
});
productDrawer.querySelector(".drawer-header").addEventListener("pointerup", (event) => {
  if (drawerTouchStartY !== null && event.clientY - drawerTouchStartY > 80) closeProductDrawer();
  drawerTouchStartY = null;
});

document.addEventListener("keydown", (event) => {
  if (productDrawer.hidden) return;
  if (event.key === "Escape") {
    event.preventDefault();
    const expandedStaticGuide = productDrawerContent.querySelector(".placement-zoom-button.is-expanded");
    if (expandedStaticGuide) {
      expandedStaticGuide.classList.remove("is-expanded");
      expandedStaticGuide.setAttribute("aria-expanded", "false");
      expandedStaticGuide.focus();
      return;
    }
    const expandedGuide = productDrawerContent.querySelector(".area-visual-viewport.is-expanded");
    if (expandedGuide) {
      expandedGuide.classList.remove("is-expanded");
      expandedGuide.style.setProperty("--guide-scale", "1");
      productDrawerContent.querySelector(".area-zoom-controls").hidden = true;
      expandedGuide.focus();
      return;
    }
    closeProductDrawer();
    return;
  }
  if (event.key !== "Tab") return;
  const focusable = [...productDrawer.querySelectorAll('button:not([disabled]),a[href],summary,[tabindex]:not([tabindex="-1"])')];
  const first = focusable[0];
  const last = focusable.at(-1);
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

function closeMenu({ restoreFocus = false } = {}) {
  mobileMenu.hidden = true;
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.querySelector(".sr-only").textContent = "Open menu";
  body.classList.remove("menu-open");
  if (restoreFocus) menuButton.focus();
}

menuButton.addEventListener("click", () => {
  const opening = mobileMenu.hidden;
  mobileMenu.hidden = !opening;
  menuButton.setAttribute("aria-expanded", String(opening));
  menuButton.querySelector(".sr-only").textContent = opening ? "Close menu" : "Open menu";
  body.classList.toggle("menu-open", opening);
  if (opening) mobileMenu.querySelector("a").focus();
});

mobileMenu.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeMenu();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !mobileMenu.hidden) closeMenu({ restoreFocus: true });
  if (event.key === "Escape") closeDesktopDisclosures();
  if (event.key === "Tab" && !mobileMenu.hidden) {
    const items = [...mobileMenu.querySelectorAll("a[href]")];
    const first = items[0];
    const last = items.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

matchMedia("(min-width: 1024px)").addEventListener("change", (event) => {
  if (event.matches && !mobileMenu.hidden) closeMenu();
});

const desktopDisclosures = [...document.querySelectorAll(".nav-disclosure")];
const mobileDisclosures = [...document.querySelectorAll(".mobile-disclosure")];

document.querySelector(".desktop-nav").addEventListener("keydown", (event) => {
  const toggle = event.target.closest(".nav-disclosure__toggle");
  if (!toggle || !["ArrowDown", "ArrowUp"].includes(event.key)) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  const disclosure = toggle.closest(".nav-disclosure");
  const links = [...disclosure.querySelectorAll("a[href]")];
  closeDesktopDisclosures(disclosure);
  toggle.setAttribute("aria-expanded", "true");
  links[event.key === "ArrowDown" ? 0 : links.length - 1]?.focus();
}, true);

function closeDesktopDisclosures(except = null) {
  desktopDisclosures.forEach((disclosure) => {
    if (disclosure !== except) {
      disclosure.querySelector(".nav-disclosure__toggle").setAttribute("aria-expanded", "false");
    }
  });
}

desktopDisclosures.forEach((disclosure) => {
  const toggle = disclosure.querySelector(".nav-disclosure__toggle");
  const links = [...disclosure.querySelectorAll("a[href]")];
  toggle.addEventListener("click", () => {
    const opening = toggle.getAttribute("aria-expanded") !== "true";
    closeDesktopDisclosures(disclosure);
    toggle.setAttribute("aria-expanded", String(opening));
  });
  toggle.addEventListener("keydown", (event) => {
    if (!["ArrowDown", "ArrowUp"].includes(event.key)) return;
    event.preventDefault();
    closeDesktopDisclosures(disclosure);
    toggle.setAttribute("aria-expanded", "true");
    links[event.key === "ArrowDown" ? 0 : links.length - 1]?.focus();
  });
  disclosure.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      toggle.setAttribute("aria-expanded", "false");
      toggle.focus();
      return;
    }
    if (!["ArrowDown", "ArrowUp"].includes(event.key) || !links.includes(document.activeElement)) return;
    event.preventDefault();
    const direction = event.key === "ArrowDown" ? 1 : -1;
    links[(links.indexOf(document.activeElement) + direction + links.length) % links.length].focus();
  });
  disclosure.addEventListener("focusout", (event) => {
    if (event.relatedTarget && !disclosure.contains(event.relatedTarget)) {
      toggle.setAttribute("aria-expanded", "false");
    }
  });
});

document.addEventListener("pointerdown", (event) => {
  if (!event.target.closest(".nav-disclosure")) closeDesktopDisclosures();
});

mobileDisclosures.forEach((disclosure) => {
  const toggle = disclosure.querySelector(":scope > button");
  const panel = disclosure.querySelector(".mobile-disclosure__panel");
  toggle.addEventListener("click", () => {
    const opening = panel.hidden;
    panel.hidden = !opening;
    toggle.setAttribute("aria-expanded", String(opening));
  });
});

function scrollToHashTarget(target, hash, { updateHistory = true } = {}) {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const headerHeight = document.querySelector(".site-header").getBoundingClientRect().height;
  const top = Math.max(0, target.getBoundingClientRect().top + scrollY - headerHeight);
  scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
  if (updateHistory && location.hash !== hash) history.pushState(null, "", hash);
  if (!reduceMotion) {
    addEventListener("scrollend", () => {
      if (location.hash === hash) setActiveNavigation(hash.slice(1));
    }, { once: true });
  }
  const hadTabindex = target.hasAttribute("tabindex");
  if (!hadTabindex) target.setAttribute("tabindex", "-1");
  target.focus({ preventScroll: true });
  if (!hadTabindex) target.addEventListener("blur", () => target.removeAttribute("tabindex"), { once: true });
}

function setActiveNavigation(activeId) {
  navLinks.forEach((link) => {
    if (link.dataset.navSection === activeId) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  desktopDisclosures.forEach((disclosure) => {
    disclosure.classList.toggle("is-active", Boolean(disclosure.querySelector(`[data-nav-section="${activeId}"]`)));
  });
}

document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;
  const hash = link.getAttribute("href");
  const target = hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
  if (!target) return;
  event.preventDefault();
  closeDesktopDisclosures();
  if (mobileMenu.contains(link)) closeMenu();
  if (link.dataset.navSection) setActiveNavigation(link.dataset.navSection);
  scrollToHashTarget(target, hash);
});

window.addEventListener("hashchange", () => {
  const target = location.hash && document.getElementById(location.hash.slice(1));
  if (target) scrollToHashTarget(target, location.hash, { updateHistory: false });
});

const navLinks = [...document.querySelectorAll("[data-nav-section]")];
const observedSections = [...new Set(navLinks.map((link) => document.getElementById(link.dataset.navSection)).filter(Boolean))];
const activeObserver = new IntersectionObserver((entries) => {
  const visible = entries.filter((entry) => entry.isIntersecting);
  if (!visible.length) return;
  const hashId = location.hash.slice(1);
  const hashTarget = hashId && document.getElementById(hashId);
  const hashIsAtHeader = hashTarget && navLinks.some((link) => link.dataset.navSection === hashId)
    && Math.abs(hashTarget.getBoundingClientRect().top - document.querySelector(".site-header").getBoundingClientRect().bottom) < 8;
  const activeId = hashIsAtHeader ? hashId : visible.sort((a, b) => Math.abs(a.boundingClientRect.top) - Math.abs(b.boundingClientRect.top))[0].target.id;
  setActiveNavigation(activeId);
}, { rootMargin: `-${Math.round(innerHeight * 0.2)}px 0px -65% 0px`, threshold: 0 });
observedSections.forEach((section) => activeObserver.observe(section));

function openResourceDialog(trigger) {
  dialogReturnFocus = trigger;
  dialog.showModal();
  body.classList.add("menu-open");
  dialogClose.focus();
}

document.querySelectorAll(".resource-trigger,.guide-trigger").forEach((trigger) => trigger.addEventListener("click", () => openResourceDialog(trigger)));
dialogClose.addEventListener("click", () => dialog.close());
dialog.querySelector(".dialog-contact").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener("close", () => {
  body.classList.remove("menu-open");
  if (dialogReturnFocus) dialogReturnFocus.focus();
});

const researchDialog = document.querySelector("#research-dialog");
const researchDialogClose = researchDialog.querySelector(".research-dialog-close");
let researchDialogReturnFocus = null;

function openResearchDialog(trigger) {
  researchDialogReturnFocus = trigger;
  researchDialog.showModal();
  body.classList.add("research-open");
  researchDialogClose.focus();
  const targetId = trigger.dataset.researchTarget;
  if (targetId) {
    requestAnimationFrame(() => {
      const target = document.querySelector(`#${targetId}`);
      target?.scrollIntoView({ block: "start" });
      target?.focus({ preventScroll: true });
    });
  }
}

document.querySelectorAll("[data-research-open]").forEach((trigger) => {
  trigger.addEventListener("click", () => openResearchDialog(trigger));
});
researchDialogClose.addEventListener("click", () => researchDialog.close());
researchDialog.addEventListener("click", (event) => {
  if (event.target === researchDialog) researchDialog.close();
});
researchDialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  researchDialog.close();
});
researchDialog.addEventListener("close", () => {
  body.classList.remove("research-open");
  if (researchDialogReturnFocus?.isConnected) researchDialogReturnFocus.focus();
});

const partnerModal = document.querySelector("#partner-modal");
const partnerModalPanel = partnerModal?.querySelector(".partner-modal__panel");
const partnerModalScroll = partnerModal?.querySelector(".partner-modal__scroll");
const partnerModalClose = partnerModal?.querySelector(".partner-modal__close");
let partnerModalReturnFocus = null;

function partnerModalFocusable() {
  return [...partnerModal.querySelectorAll('a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])')]
    .filter((element) => !element.hidden && element.getClientRects().length);
}

function openPartnerModal(trigger) {
  partnerModalReturnFocus = trigger;
  partnerModal.hidden = false;
  body.classList.add("partner-modal-open");
  requestAnimationFrame(() => {
    partnerModal.classList.add("is-open");
    partnerModalClose.focus();
  });
}

function closePartnerModal({ moveToContact = false } = {}) {
  if (partnerModal.hidden) return;
  partnerModal.classList.remove("is-open");
  partnerModal.hidden = true;
  body.classList.remove("partner-modal-open");
  if (moveToContact) {
    const contact = document.querySelector("#contact");
    scrollToHashTarget(contact, "#contact");
  } else if (partnerModalReturnFocus?.isConnected) partnerModalReturnFocus.focus();
}

document.querySelectorAll("[data-partner-modal-open]").forEach((trigger) => trigger.addEventListener("click", () => openPartnerModal(trigger)));
partnerModal?.querySelectorAll("[data-partner-modal-close]").forEach((control) => control.addEventListener("click", () => closePartnerModal()));
partnerModal?.querySelectorAll("[data-partner-modal-action]").forEach((link) => link.addEventListener("click", (event) => {
  event.preventDefault();
  closePartnerModal({ moveToContact: true });
}));
partnerModal?.querySelectorAll('.partner-modal__nav a[href^="#"]').forEach((link) => link.addEventListener("click", (event) => {
  const target = partnerModal.querySelector(link.getAttribute("href"));
  if (!target) return;
  event.preventDefault();
  const navHeight = partnerModal.querySelector(".partner-modal__nav").offsetHeight;
  partnerModalScroll.scrollTo({ top: target.offsetTop - navHeight, behavior: reducedMotion.matches ? "auto" : "smooth" });
  target.focus({ preventScroll: true });
}));
partnerModal?.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    event.preventDefault();
    closePartnerModal();
    return;
  }
  if (event.key !== "Tab") return;
  const focusable = partnerModalFocusable();
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
});

document.querySelector("#year").textContent = new Date().getFullYear();

document.querySelectorAll(".product-image img").forEach((image) => {
  image.addEventListener("error", () => image.parentElement.classList.add("image-error"));
  if (image.complete && image.naturalWidth === 0) image.parentElement.classList.add("image-error");
});

const backToTop = document.querySelector(".back-to-top");
const pageTop = document.querySelector("#home");
const siteHeader = document.querySelector(".site-header");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let backToTopEligible = false;

const footerGroups = [...document.querySelectorAll(".footer-group")];
const compactFooter = window.matchMedia("(max-width: 767px)");

function syncFooterGroups() {
  footerGroups.forEach((group) => {
    const toggle = group.querySelector(".footer-group__toggle");
    const panel = group.querySelector(".footer-group__panel");
    if (!toggle || !panel) return;
    const expanded = !compactFooter.matches;
    toggle.setAttribute("aria-expanded", String(expanded));
    panel.hidden = !expanded;
  });
}

footerGroups.forEach((group) => {
  const toggle = group.querySelector(".footer-group__toggle");
  const panel = group.querySelector(".footer-group__panel");
  if (!toggle || !panel) return;
  toggle.addEventListener("click", () => {
    if (!compactFooter.matches) return;
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!expanded));
    panel.hidden = expanded;
  });
});

compactFooter.addEventListener("change", syncFooterGroups);
syncFooterGroups();
let backToTopObstructed = false;

function syncBackToTop() {
  const visible = backToTopEligible && !backToTopObstructed;
  backToTop.classList.toggle("is-visible", visible);
  backToTop.setAttribute("aria-hidden", String(!visible));
  backToTop.tabIndex = visible ? 0 : -1;
}

const pageTopObserver = new IntersectionObserver(([entry]) => {
  backToTopEligible = !entry.isIntersecting;
  siteHeader.classList.toggle("is-scrolled", !entry.isIntersecting);
  syncBackToTop();
}, { rootMargin: "-35% 0px 0px", threshold: 0 });
pageTopObserver.observe(pageTop);

const protectedControls = document.querySelectorAll(".submit-button");
if (protectedControls.length) {
  const protectedControlStates = new Map([...protectedControls].map((control) => [control, false]));
  const protectedControlObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => protectedControlStates.set(entry.target, entry.isIntersecting));
    backToTopObstructed = [...protectedControlStates.values()].some(Boolean);
    syncBackToTop();
  }, { rootMargin: "0px 0px 72px 0px", threshold: 0 });
  protectedControls.forEach((control) => protectedControlObserver.observe(control));
}

const footerObserver = new IntersectionObserver(([entry]) => {
  backToTop.classList.toggle("is-raised", entry.isIntersecting);
}, { threshold: 0 });
footerObserver.observe(document.querySelector(".footer"));

backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: reducedMotion.matches ? "auto" : "smooth" });
});
