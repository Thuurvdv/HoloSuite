function bindSearch(container) {
  if (!container) return;
  const input = container.querySelector("input");
  const results = container.querySelector("[data-search-results]");
  const status = container.querySelector("[data-search-status]");
  const normalize = value => value.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim();
  let pending;
  let previousQuery = "";

  async function search() {
    const query = normalize(input.value);
    previousQuery = query;
    results.replaceChildren();
    if (!query) {
      status.textContent = "";
      return;
    }
    status.textContent = "Searching…";
    try {
      pending ??= fetch("/docs/search-index.json").then(response => {
        if (!response.ok) throw new Error("Search index unavailable");
        return response.json();
      }).then(entries => entries.map(entry => ({ ...entry, heading: normalize(entry.title), haystack: normalize(`${entry.title} ${entry.label} ${entry.text}`) })))
        .catch(error => {
          pending = undefined;
          throw error;
        });
      const entries = await pending;
      if (query !== previousQuery) return;
      const terms = query.split(" ");
      const matches = entries.filter(entry => terms.every(term => entry.haystack.includes(term)));
      const rank = entry => (entry.heading === query ? 6 : entry.heading.includes(query) ? 4 : 0)
        + terms.filter(term => entry.heading.includes(term)).length;
      matches.sort((a, b) => rank(b) - rank(a));
      const visible = matches.slice(0, 12);
      status.textContent = matches.length
        ? `${matches.length} ${matches.length === 1 ? "result" : "results"}${matches.length > visible.length ? " · first 12 shown" : ""}`
        : "No matches. Try a module name or a shorter search.";
      results.replaceChildren(...visible.map(entry => {
        const row = document.createElement("li");
        const link = document.createElement("a");
        const url = new URL(entry.url, location.origin);
        if (url.origin !== location.origin) return row;
        link.href = url.href;
        link.textContent = entry.title;
        const label = document.createElement("small");
        label.textContent = entry.label;
        row.append(link, label);
        return row;
      }));
    } catch {
      if (query === previousQuery) status.textContent = "Search is unavailable. Use the module and guide links below.";
    }
  }

  input.addEventListener("input", search);
  input.addEventListener("keydown", event => {
    if (event.key !== "ArrowDown" || !results.querySelector("a")) return;
    event.preventDefault();
    results.querySelector("a").focus();
  });
  results.addEventListener("keydown", event => {
    if (!["ArrowDown", "ArrowUp"].includes(event.key)) return;
    const links = [...results.querySelectorAll("a")];
    const index = links.indexOf(event.target);
    if (index < 0) return;
    event.preventDefault();
    (links[index + (event.key === "ArrowDown" ? 1 : -1)] || input).focus();
  });
  container.hidden = false;
}

function bindSelect(container, selector, show) {
  if (!container) return;
  const select = container.querySelector("select");
  const items = [...document.querySelectorAll(selector)];
  const apply = () => items.forEach(item => { item.hidden = !show(item, select.value); });
  select.addEventListener("change", apply);
  apply();
  container.hidden = false;
}

function bindGallery() {
  const links = [...document.querySelectorAll("[data-gallery]")];
  const dialog = document.createElement("dialog");
  if (!links.length || !dialog.showModal) return;
  dialog.className = "v2-lightbox";
  dialog.setAttribute("aria-label", "Full-size screenshot");
  dialog.innerHTML = `<div class="v2-lightbox-controls">
    <button type="button" data-prev>Previous</button>
    <button type="button" data-next>Next</button>
    <button type="button" data-close autofocus>Close</button>
  </div><figure><img alt=""><figcaption aria-live="polite"></figcaption></figure>
  <p data-image-fallback hidden><a>Open the original screenshot</a></p>`;
  document.body.append(dialog);

  const image = dialog.querySelector("img");
  const caption = dialog.querySelector("figcaption");
  const previous = dialog.querySelector("[data-prev]");
  const next = dialog.querySelector("[data-next]");
  const close = dialog.querySelector("[data-close]");
  const fallback = dialog.querySelector("[data-image-fallback]");
  let opener;
  let group = [];
  let index = 0;

  function show() {
    const link = group[index];
    image.hidden = false;
    fallback.hidden = true;
    image.alt = link.querySelector("img").alt;
    image.src = link.href;
    caption.textContent = `${index + 1} of ${group.length} · ${link.dataset.caption}`;
    previous.hidden = next.hidden = group.length < 2;
  }
  function change(direction) {
    index = (index + direction + group.length) % group.length;
    show();
  }

  for (const link of links) {
    link.addEventListener("click", event => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return;
      event.preventDefault();
      opener = link;
      group = links.filter(item => item.dataset.gallery === link.dataset.gallery);
      index = group.indexOf(link);
      show();
      dialog.showModal();
      close.focus();
    });
  }
  image.addEventListener("error", () => {
    image.hidden = true;
    fallback.querySelector("a").href = group[index].href;
    fallback.hidden = false;
  });
  previous.addEventListener("click", () => change(-1));
  next.addEventListener("click", () => change(1));
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    image.removeAttribute("src");
    opener?.focus();
  });
  dialog.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      change(event.key === "ArrowLeft" ? -1 : 1);
    }
    if (event.key !== "Tab") return;
    const controls = [...dialog.querySelectorAll("button, a[href]")].filter(element => !element.closest("[hidden]"));
    const first = controls[0];
    const last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
}

bindSearch(document.querySelector("[data-doc-search]"));
bindSelect(document.querySelector("[data-system-filter]"), "[data-system]", (entry, value) => entry.dataset.system === value);
bindSelect(document.querySelector("[data-release-filter]"), "[data-release]", (entry, value) => value === "all" || entry.dataset.release === value);
bindGallery();

if (navigator.clipboard?.writeText) {
  for (const button of document.querySelectorAll("[data-copy]")) {
    const container = button.closest(".v2-copy");
    const code = container.querySelector("code");
    const status = container.querySelector("[data-copy-status]");
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(code.textContent);
        status.textContent = "Copied.";
      } catch {
        status.textContent = "Copy unavailable. Select the text to copy it.";
      }
    });
    button.hidden = false;
  }
}
