(function () {
  const header = document.querySelector(".site-header");
  const button = document.querySelector(".back-to-top");
  const pageTop = document.querySelector(".partner-page-hero");
  const footer = document.querySelector("footer");
  if (!header || !button || !pageTop) return;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  new IntersectionObserver(([entry]) => {
    const visible = !entry.isIntersecting;
    header.classList.toggle("is-scrolled", visible);
    button.classList.toggle("is-visible", visible);
    button.setAttribute("aria-hidden", String(!visible));
    button.tabIndex = visible ? 0 : -1;
  }, { rootMargin: "-35% 0px 0px", threshold: 0 }).observe(pageTop);
  if (footer) new IntersectionObserver(([entry]) => button.classList.toggle("is-raised", entry.isIntersecting), { threshold: 0 }).observe(footer);
  button.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reducedMotion.matches ? "auto" : "smooth" }));
})();
