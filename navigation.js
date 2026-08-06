(function () {
  const body = document.body;
  const menuButton = document.querySelector(".menu-toggle");
  const mobileMenu = document.querySelector("#mobile-menu");
  const desktopNav = document.querySelector(".desktop-nav");
  if (!menuButton || !mobileMenu || !desktopNav) return;

  const desktopDisclosures = [...document.querySelectorAll(".nav-disclosure")];
  const closeDesktopDisclosures = (except = null) => desktopDisclosures.forEach((disclosure) => {
    if (disclosure !== except) disclosure.querySelector(".nav-disclosure__toggle").setAttribute("aria-expanded", "false");
  });
  const closeMenu = ({ restoreFocus = false } = {}) => {
    mobileMenu.hidden = true;
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.querySelector(".sr-only").textContent = "Open menu";
    body.classList.remove("menu-open");
    if (restoreFocus) menuButton.focus();
  };

  menuButton.addEventListener("click", () => {
    const opening = mobileMenu.hidden;
    mobileMenu.hidden = !opening;
    menuButton.setAttribute("aria-expanded", String(opening));
    menuButton.querySelector(".sr-only").textContent = opening ? "Close menu" : "Open menu";
    body.classList.toggle("menu-open", opening);
    if (opening) mobileMenu.querySelector("a").focus();
  });
  mobileMenu.addEventListener("click", (event) => { if (event.target.closest("a")) closeMenu(); });
  matchMedia("(min-width: 1024px)").addEventListener("change", (event) => { if (event.matches && !mobileMenu.hidden) closeMenu(); });

  desktopDisclosures.forEach((disclosure) => {
    const toggle = disclosure.querySelector(".nav-disclosure__toggle");
    const links = [...disclosure.querySelectorAll("a[href]")];
    toggle.addEventListener("click", () => {
      const opening = toggle.getAttribute("aria-expanded") !== "true";
      closeDesktopDisclosures(disclosure);
      toggle.setAttribute("aria-expanded", String(opening));
    });
    disclosure.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
        return;
      }
      if (!["ArrowDown", "ArrowUp"].includes(event.key)) return;
      event.preventDefault();
      toggle.setAttribute("aria-expanded", "true");
      if (links.includes(document.activeElement)) {
        const direction = event.key === "ArrowDown" ? 1 : -1;
        links[(links.indexOf(document.activeElement) + direction + links.length) % links.length].focus();
      } else links[event.key === "ArrowDown" ? 0 : links.length - 1]?.focus();
    });
    disclosure.addEventListener("focusout", (event) => {
      if (event.relatedTarget && !disclosure.contains(event.relatedTarget)) toggle.setAttribute("aria-expanded", "false");
    });
  });
  desktopNav.addEventListener("keydown", (event) => {
    const toggle = event.target.closest(".nav-disclosure__toggle");
    if (!toggle || !["ArrowDown", "ArrowUp"].includes(event.key)) return;
    event.preventDefault();
    const links = [...toggle.closest(".nav-disclosure").querySelectorAll("a[href]")];
    toggle.setAttribute("aria-expanded", "true");
    links[event.key === "ArrowDown" ? 0 : links.length - 1]?.focus();
  }, true);
  document.addEventListener("pointerdown", (event) => { if (!event.target.closest(".nav-disclosure")) closeDesktopDisclosures(); });

  document.querySelectorAll(".mobile-disclosure").forEach((disclosure) => {
    const toggle = disclosure.querySelector(":scope > button");
    const panel = disclosure.querySelector(".mobile-disclosure__panel");
    toggle.addEventListener("click", () => {
      const opening = panel.hidden;
      panel.hidden = !opening;
      toggle.setAttribute("aria-expanded", String(opening));
    });
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !mobileMenu.hidden) closeMenu({ restoreFocus: true });
    if (event.key === "Escape") closeDesktopDisclosures();
    if (event.key !== "Tab" || mobileMenu.hidden) return;
    const items = [...mobileMenu.querySelectorAll("a[href]")];
    const first = items[0];
    const last = items.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
})();
