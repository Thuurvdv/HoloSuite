import { escapeHtml as e, webUrl, link, moduleIcon, paragraphs, list, section } from "./html.mjs";

export const origin = "https://www.magetowerstudios.com";
export const foundryHelp = "https://foundryvtt.com/article/premium-content/";
export const patreon = "https://www.patreon.com/MageTowerStudios";
export const repository = "https://github.com/Thuurvdv/HoloSuite";
export const overview = (module) => `/modules/${module.id}/`;
export const docs = (module) => `/docs/${module.id}/`;
export const tier = (module) => module.tier === "premium" ? "Premium" : "Free";
const analytics = '<script data-goatcounter="https://magetowerstudios.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>';

export function page({ route, title, description, body, image, group, crumbs = [] }) {
  const titleText = `${title} | Mage Tower Studios`;
  const canonical = origin + route;
  const navigation = [
    ["/#modules", "Modules"], ["/docs/", "Docs"], ["/guides/", "Guides"],
    ["/premium/", "Premium"], ["/#community", "Community"]
  ].map(([url, label]) => link(url, label, url === group ? ' aria-current="true"' : "")).join("\n");
  const breadcrumbs = crumbs.length ? `<nav class="v2-crumbs" aria-label="Breadcrumb"><ol>
    <li>${link("/", "Home")}</li>
    ${crumbs.map(([url, label]) => `<li>${url ? link(url, label) : `<span aria-current="page">${e(label)}</span>`}</li>`).join("")}
  </ol></nav>` : "";
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${e(titleText)}</title>
  <meta name="description" content="${e(description)}">
  <link rel="canonical" href="${canonical}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Mage Tower Studios">
  <meta property="og:title" content="${e(titleText)}">
  <meta property="og:description" content="${e(description)}">
  <meta property="og:url" content="${canonical}">
  ${image ? `<meta property="og:image" content="${webUrl(`${origin}/${image}`)}">` : ""}
  <link rel="icon" href="/assets/MTS_Logo_nobg.png">
  <link rel="stylesheet" href="/styles.css">
  <link rel="stylesheet" href="/docs/docs.css">
  <link rel="stylesheet" href="/site-nav.css">
  <link rel="stylesheet" href="/docs/docs-theme.css">
  <link rel="stylesheet" href="/website-v2.css">
</head>
<body class="website-v2">
  <a class="v2-skip" href="#content">Skip to content</a>
  <header class="site-header">
    <a class="brand" href="/"><img src="/assets/MTS_Logo_nobg.png" alt="" class="brand-mark" width="42" height="42"><span>Mage Tower Studios</span></a>
    <nav aria-label="Primary navigation">${navigation}</nav>
  </header>
  <main id="content">${breadcrumbs}${body}</main>
  <footer>
    <span>HoloSuite by Mage Tower Studios</span>
    ${link("/compatibility/", "Compatibility")}
    ${link("/changelog/", "Release history")}
    ${link("/about.html", "About me")}
    ${link("/privacy.html", "Privacy & Cookies")}
  </footer>
  <script src="/website-v2.js" defer></script>
  ${analytics}
</body>
</html>
`;
}

export function heading(title, description, options = {}) {
  const { icon, actions, kicker, screenshot } = options;
  return `<header class="doc-module-hero v2-hero${screenshot ? " v2-hero--media" : ""}">
    <div>${kicker ? `<p class="eyebrow">${e(kicker)}</p>` : ""}
      <h1>${icon ? moduleIcon(icon) : ""}${e(title)}</h1>
      <p>${e(description)}</p>
      ${actions ? `<div class="doc-actions">${actions}</div>` : ""}
    </div>
    ${screenshot || ""}
  </header>`;
}

export const stack = (body) => `<div class="v2-stack">${body}</div>`;
export const button = (url, label, primary = false) => link(url, label, ` class="button ${primary ? "primary" : "secondary"}"`);
export const collection = (items) => `<ul class="v2-grid">${items.map(item => `<li class="docs-card">${item}</li>`).join("")}</ul>`;

export function moduleCard(module, url, description = module.pitch) {
  return `<h3>${moduleIcon(module.icon)} ${link(url, module.name)}</h3>
    <p class="v2-tag">${tier(module)}</p><p>${e(description)}</p>`;
}

export function figure(entry, { hero = false, group = "gallery" } = {}) {
  const [src, alt, caption, width, height, thumbnail = src] = entry;
  return `<figure class="v2-figure">
    <a href="${webUrl(src)}" data-gallery="${e(group)}" data-caption="${e(caption)}" aria-label="Open full-size image: ${e(alt)}">
      <img src="${webUrl(thumbnail)}" alt="${e(alt)}" width="${width}" height="${height}"${hero ? "" : ' loading="lazy" decoding="async"'}>
    </a>
    <figcaption>${e(caption)}</figcaption>
  </figure>`;
}

export function videoList(items = []) {
  if (!items.length) return "";
  return `<div class="doc-video-list">${items.map(({ src, title, poster, captions }) => {
    const url = webUrl(src);
    const media = /\.(mp4|webm)$/i.exec(new URL(src, origin).pathname);
    if (!media) return `<p>${link(src, title)}</p>`;
    return `<figure class="doc-video">
      <video controls playsinline preload="none" aria-label="${e(title)}"${poster ? ` poster="${webUrl(poster)}"` : ""}>
        <source src="${url}" type="video/${media[1].toLowerCase()}">
        ${captions ? `<track kind="captions" src="${webUrl(captions)}" srclang="en" label="English">` : ""}
      </video><figcaption>${link(src, title)}</figcaption>
    </figure>`;
  }).join("")}</div>`;
}

function callouts(items = []) {
  return items.map(({ title, text, tone }) => `<aside class="doc-callout doc-callout--${e(tone || "info")}"><strong>${e(title)}</strong>${paragraphs([text])}</aside>`).join("");
}

function copyField(text, label, multiline = false) {
  const code = `<code>${e(text)}</code>`;
  return `<div class="v2-copy${multiline ? " v2-copy--example" : ""}">${multiline ? `<pre>${code}</pre>` : code}
    <button class="button secondary" type="button" data-copy hidden>${e(label)}</button>
    <span role="status" data-copy-status></span>
  </div>`;
}

function developerSection({ version, calls, examples }) {
  return { id: "public-api", title: "Macros and API", body:
    `<p>Examples checked against the source for release ${e(version)}. Run Script macros after the Foundry world is ready. Keep examples marked for GM tooling on the GM client.</p>`
    + list(calls)
    + examples.map(example => `<h3>${e(example.title)}</h3>${paragraphs([example.note])}
        ${copyField(example.code, "Copy macro", true)}`).join("\n") };
}

export function docSectionBody(item) {
  const figures = item.figures || [];
  const steps = item.steps || [];
  const stepList = figures.some(entry => entry.afterStep)
    ? `<ol>${steps.map((step, index) => `<li>${paragraphs([step])}${figures.filter(entry => entry.afterStep === index + 1).map(entry => figure(entry.image)).join("")}</li>`).join("")}</ol>`
    : list(steps, "ol");
  return paragraphs(item.paragraphs) + stepList + list(item.bullets) + callouts(item.callouts)
    + figures.filter(entry => !entry.afterStep).map(entry => figure(entry.image)).join("");
}

export function documentationSections(module) {
  const installTarget = module.tier === "premium" ? "/premium/#install" : "/docs/getting-started/#install";
  const install = button(installTarget, module.tier === "premium" ? "Install a premium module" : "Install a free module")
    + `<p>${e(module.compatibility)}. ${module.id === "holosuite-core" ? "Install and enable Core in each world where you use HoloSuite." : `Requires ${link("/docs/holosuite-core/", "HoloSuite Core")}. Enable both modules in your world.`}</p>`
    + (module.publicManifest ? `<p>For manual installation, paste the public manifest in Foundry's <strong>Manifest URL</strong> field.</p>${copyField(module.publicManifest, "Copy manifest URL")}` : "")
    + paragraphs(module.installNotes);
  return [
    { id: "installation", title: "Installation", body: install },
    { id: "quick-start", title: "Quick start", body: docSectionBody(module.quickStart)
      + (module.id === "holosuite-core" ? copyField("game.holosuite.openLauncher()", "Copy launcher macro") : "") },
    ...module.sections.map(item => ({ ...item, body: docSectionBody(item) })),
    developerSection(module.developer),
    ...(module.videos.length ? [{ id: "videos", title: "Video", body: `<p>${link(overview(module) + "#videos", `Watch ${module.name} demos`)}</p>` }] : [])
  ];
}

export function docsPage(module, sections) {
  const toc = `<nav class="doc-toc v2-toc" aria-label="On this page"><h2>On this page</h2>${sections.map(item => link(`#${item.id}`, item.title)).join("")}</nav>`;
  return page({ route: docs(module), title: `${module.name} documentation`,
    description: `Install and use ${module.name} in Foundry VTT. ${module.summary}`,
    crumbs: [["/docs/", "Docs"], [null, module.name]], group: "/docs/",
    body: heading(`${module.name} documentation`, module.summary, { icon: module.icon,
      actions: button(overview(module), "Module overview", true) + button("#public-api", "Macros and API") })
      + `<div class="v2-stack v2-doc-layout">${toc}<div>${sections.map(section).join("\n")}
        <p>${link("/docs/troubleshooting/", "Troubleshoot HoloSuite in Foundry")}</p></div></div>`
  });
}

export function productPage(module, integrations, compatibilityNote) {
  const actions = (module.tier === "premium" ? button("/premium/#install", "Get premium access", true) : button(module.packageUrl, "Foundry package", true))
    + button(docs(module) + "#installation", "Install and use");
  const [screenshot, ...gallery] = module.gallery;
  const features = section({ id: "features", title: "What you can do", body:
    `<dl class="v2-capabilities">${module.capabilities.map(([title, detail, anchor]) =>
      `<div><dt>${e(title)}</dt><dd>${e(detail)} ${anchor ? link(docs(module) + "#" + anchor, "See instructions", ` aria-label="Instructions for ${e(title)}"`) : ""}</dd></div>`).join("")}</dl>
    <p>${link(docs(module) + "#public-api", `${module.name} macros and API`)}</p>` });
  const requirements = section({ id: "requirements", title: "Requirements", body: `<dl class="v2-facts">
    <dt>Foundry VTT</dt><dd>${e(module.compatibility)}</dd>
    <dt>Release</dt><dd>${e(module.version)} · ${link(module.packageUrl, "Foundry package listing")}</dd>
    <dt>Required modules</dt><dd>${module.id === "holosuite-core" ? "None" : link("/modules/holosuite-core/", "HoloSuite Core")}</dd>
    <dt>Game systems</dt><dd>${e(compatibilityNote)} ${link(`/compatibility/#${module.id}`, "Check system support")}</dd>
    </dl>` });
  const visuals = gallery.length ? section({ id: "gallery", title: "Screenshots", body: `<div class="v2-media-grid">${gallery.map(item => figure(item)).join("")}</div>` }) : "";
  const themes = module.themes?.length ? section({ id: "themes", title: "Themes", body: `<div class="v2-media-grid">${module.themes.map(item => figure(item, { group: "themes" })).join("")}</div>` }) : "";
  const videos = module.videos.length ? section({ id: "videos", title: "Demos", body: videoList(module.videos) }) : "";
  const connections = integrations.length ? section({ id: "integrations", title: "Works with", body: `<p>Optional integrations</p>${collection(integrations.map(([target, description]) => moduleCard(target, overview(target), description)))}` }) : "";
  const resources = `<p class="v2-resources">${link(docs(module), `${module.name} documentation`)} · ${link("/docs/troubleshooting/", "Troubleshooting")} · ${link("/changelog/", "Release history")}${module.repoUrl ? ` · ${link(module.repoUrl, "Source on GitHub")}` : ""}</p>`;
  return page({ route: overview(module), title: `${module.name} for Foundry VTT`, description: module.pitch,
    image: screenshot?.[0].slice(1), crumbs: [["/#modules", "Modules"], [null, module.name]], group: "/#modules",
    body: heading(module.name, module.pitch, { icon: module.icon, kicker: `${tier(module)} module`, actions,
      screenshot: screenshot ? figure(screenshot, { hero: true }) : "" })
      + stack(features + requirements + visuals + themes + videos + connections + resources)
  });
}
