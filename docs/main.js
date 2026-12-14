const catalogue = document.querySelector("#modules");
const filters = catalogue.querySelector(".filters");
const buttons = [...filters.querySelectorAll("[data-filter]")];
const genre = filters.querySelector("[data-genre]");
const cards = [...catalogue.querySelectorAll("[data-featured-grid] > article")];
const status = catalogue.querySelector("[data-catalogue-status]");

function applyFilters(tier) {
  buttons.forEach(button => {
    const active = button.dataset.filter === tier;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  let hasMatches = false;
  for (const card of cards) {
    const tierMatches = tier === "all" || tier === card.dataset.tier;
    const genreMatches = genre.value === "all" || card.dataset.genres.split(" ").includes(genre.value);
    card.hidden = !tierMatches || !genreMatches;
    if (!card.hidden) hasMatches = true;
  }
  status.textContent = hasMatches ? "" : "No modules match both filters. Try another tier or genre.";
}

function reset(tier = "all") {
  genre.value = "all";
  applyFilters(tier);
}

function showFragment() {
  const hash = window.location.hash;
  const sectionName = hash === "#community" ? hash : hash.startsWith("#module") || hash === "#premium" ? "#modules" : "#top";
  document.querySelectorAll('.site-header nav a[href^="#"]').forEach(link => {
    if (link.getAttribute("href") === sectionName) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  if (hash === "#premium") {
    reset("premium");
    catalogue.scrollIntoView();
  } else if (hash.startsWith("#module-")) {
    const card = document.getElementById(hash.slice(1));
    if (cards.includes(card)) {
      reset();
      card.scrollIntoView();
    }
  }
}

buttons.forEach(button => button.addEventListener("click", () => applyFilters(button.dataset.filter)));
genre.addEventListener("change", () => applyFilters(buttons.find(button => button.classList.contains("active")).dataset.filter));
filters.hidden = false;
window.addEventListener("hashchange", showFragment);
document.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener("click", () => {
  if (window.location.hash === link.getAttribute("href")) showFragment();
}));
showFragment();

if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver(entries => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      const final = Number(target.dataset.value);
      const { prefix, suffix } = target.dataset;
      const start = performance.now();
      const frame = now => {
        const progress = Math.min((now - start) / 900, 1);
        target.textContent = `${prefix}${Math.round(final * (1 - (1 - progress) ** 3))}${suffix}`;
        if (progress < 1) requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    }
  }, { threshold: 0.35 });
  document.querySelectorAll("[data-counter]").forEach(counter => observer.observe(counter));
}
