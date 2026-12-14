import { escapeHtml as e, link, list, section } from "./html.mjs";
import { button, collection, docs, foundryHelp, heading, moduleCard, overview, page, patreon, repository, stack, tier } from "./templates.mjs";

const meta = (route, title, description, body, group = "/docs/", actions) => page({
  route, title, description, group, crumbs: [[null, title]],
  body: heading(title, description, { actions }) + stack(body)
});
const block = (id, title, body) => section({ id, title, body });
const select = (name, label, options) => `<label class="v2-field">${e(label)}
  <select name="${name}">${options.map(([value, name]) => `<option value="${e(value)}">${e(name)}</option>`).join("")}</select></label>`;

export function docsIndex(modules) {
  const resources = [["/docs/getting-started/", "Getting started"], ["/docs/troubleshooting/", "Troubleshooting"],
    ["/guides/", "Campaign guides"], ["/compatibility/", "System compatibility"], ["/changelog/", "Release history"]];
  const search = `<div data-doc-search hidden>
    <label class="v2-field">Search documentation and guides<input type="search" placeholder="Try clearance, travel, or loot range" autocomplete="off"></label>
    <p role="status" data-search-status></p><ul data-search-results></ul>
  </div>`;
  return meta("/docs/", "HoloSuite documentation", "Find installation steps, GM workflows, and player instructions for HoloSuite modules in Foundry VTT.",
    block("resources", "Setup and support", `<ul class="v2-link-list">${resources.map(([url, name]) => `<li>${link(url, name)}</li>`).join("")}</ul>`)
    + block("module-docs", "Module documentation", collection(modules.map(module => moduleCard(module, docs(module), module.summary)))), "/docs/", search);
}

export function premium(modules) {
  const included = modules.filter(module => module.tier === "premium");
  return meta("/premium/", "HoloSuite Premium", "Browse the premium HoloSuite modules and install them through Foundry's package installer.",
    block("modules", "Premium modules", `<p>${included.length} premium modules in the HoloSuite catalogue.</p>${collection(included.map(module => moduleCard(module, overview(module))))}`)
    + block("install", "Install through Foundry", `<ol>
      <li>Visit ${link(patreon, "Mage Tower Studios on Patreon")} and choose a membership that lists the HoloSuite modules you want.</li>
      <li>Sign in to the Foundry account that owns your server license. Use ${link("https://foundryvtt.com/me/edit", "Edit Profile")} to link your Patreon account. Check Subscribed Content for the packages available to you.</li>
      <li>In Foundry Setup, open <strong>Add-on Modules → Install Module</strong>. Select <strong>Premium Content</strong>, find your package, and install it. Install HoloSuite Core as well.</li>
      <li>Open your world as GM. In <strong>Game Settings → Manage Modules</strong>, enable Core and the premium module and save.</li>
    </ol><p>Players joining the world use the features the GM enables for them through the server.</p>
    <p>${link(foundryHelp, "Foundry’s premium installation guide")} · ${link("/docs/troubleshooting/#not-owned", "Fix a Not Owned message")}</p>`), "/premium/", button(patreon, "See Patreon memberships", true));
}

export function gettingStarted() {
  return meta("/docs/getting-started/", "Getting started with HoloSuite", "Install HoloSuite Core, enable modules in a Foundry world, and open the launcher.",
    block("install", "Install free modules", `<ol>
      <li>From Foundry Setup, open <strong>Add-on Modules → Install Module</strong>.</li>
      <li>Search for <strong>HoloSuite Core</strong> and click <strong>Install</strong>. Repeat for the free modules you want.</li>
    </ol><p>See ${link("https://foundryvtt.com/article/modules/", "Foundry’s module management guide")} for installer details. For Patreon packages, follow the ${link("/premium/#install", "premium installation steps")}.</p>`)
    + block("activate", "Enable modules in a world", `<ol>
      <li>Open your world as GM. In <strong>Game Settings → Manage Modules</strong>, enable Core and your chosen modules.</li>
      <li>Save and reload the world. Enable the same modules individually in other worlds where you use them.</li>
      <li>Open HoloSuite in the Scene controls and choose an app. Players see app tiles for the modules and permissions available to them.</li>
    </ol><p>Look under <strong>Game Settings → Configure Settings</strong> for module-specific options. See the ${link("/docs/holosuite-core/#quick-start", "Core launcher instructions")} for alternate ways to open it.</p>`)
    + block("update", "Update a module", `<p>Return to <strong>Setup → Add-on Modules</strong> and use the package's <strong>Update</strong> action. Check the ${link("/compatibility/", "Foundry version requirements")} before upgrading Foundry or a module.</p>`));
}

export function troubleshooting(discord) {
  return meta("/docs/troubleshooting/", "HoloSuite troubleshooting", "Check installation, access, and settings before reporting a Foundry VTT issue.",
    block("missing-app", "An app is missing", `<p>Confirm both the app and ${link("/docs/holosuite-core/#installation", "HoloSuite Core")} are installed and enabled in the current world. Reload after saving. If the tile is missing for a player, check the module's player-access setting and test with a player account.</p>`)
    + block("permissions", "A player can see an app but cannot use it", `<p>Check who owns the character, which token the player is controlling, and whether the action requires a specific Scene or Region. Keep a GM connected for ${link("/docs/holosuite-keycards/#quick-start", "door card scans")}, ${link("/docs/holosuite-loot/#quick-start", "loot transfers")}, and ${link("/docs/holosuite-vending-machines/#quick-start", "vending purchases")}.</p>`)
    + block("versions", "The package will not install or update", `<p>Look up the Foundry major version and dependency requirements on the ${link("/compatibility/", "compatibility page")}. Compare them with your server and the package version in Setup.</p>`)
    + block("not-owned", "A premium package shows Not Owned", `<p>Use the account that owns the server license. Check your membership and refresh the Patreon link on Foundry’s Subscribed Content page. Confirm the package appears there before checking the installer again. ${link(foundryHelp, "Foundry’s account-linking instructions")}</p>`)
    + block("imports", "An import fails", `<p>Check that the file came from the same module's export function and that the destination world has a compatible module version. Keep the original export and back up the destination world before attempting the import again.</p>`)
    + block("systems", "A system-specific action is missing", `<p>Check the ${link("/compatibility/", "game system and fallback notes")}. For ${link("/docs/holosuite-hacking/#roll-sources", "Hacking")}, try a character-sheet or custom roll. For ${link("/docs/holosuite-loot/#loot-rules", "Loot")}, try setting the token to Always lootable and selecting its items.</p>`)
    + block("report", "Report a problem or request a feature", `<p>Use ${link(discord, "the Mage Tower Studios Discord")} or ${link(repository + "/issues", "HoloSuite GitHub Issues")} for the free modules hosted there. Include the module version, Foundry version, system and version, steps to reproduce, and any relevant console errors or screenshots. Remove account details, license keys, and private data first.</p>`));
}

export const compatibilitySummary = (module) => ({
  agnostic: module.fallback ? `System-agnostic. ${module.fallback}` : "System-agnostic.",
  manual: "Supports named systems and provides a fallback for other systems.",
  partial: module.fallback,
  unknown: "Game-system support needs verification."
})[module.system];

function supportFor(module, id) {
  if (module.partial?.[id]) return ["Partial support", module.partial[id]];
  if (module.native?.includes(id)) return ["Native or enhanced support", module.systemNotes?.[id] || module.nativeNote];
  if (module.system === "manual") return ["Manual or generic mode", module.fallback];
  if (module.system === "agnostic") return ["System-agnostic", module.fallback];
  return ["Needs verification", module.fallback || "Check the module documentation for details."];
}

export function compatibility(modules, systems) {
  const choices = Object.entries(systems);
  const control = `<div data-system-filter hidden>${select("system", "Choose a game system", [["all", "All systems"], ...choices])}</div>`;
  const rows = modules.map(module => {
    const overviewText = e(compatibilitySummary(module));
    const native = module.native?.length ? `<p><strong>Native or enhanced</strong> · ${e(module.native.map(id => systems[id]).join(", "))}. ${e(module.nativeNote)}</p>` : "";
    const partial = Object.entries(module.partial || {}).map(([id, note]) => `<p><strong>${e(systems[id])}</strong> · ${e(note)}</p>`).join("");
    const fallback = module.system === "manual" ? `<p><strong>Fallback</strong> · ${e(module.fallback)}</p>` : "";
    const descriptions = choices.map(([id]) => {
      const [support, note] = supportFor(module, id);
      return `<p data-system="${id}" hidden><strong>${e(support)}</strong>${note ? ` · ${e(note)}` : ""}</p>`;
    }).join("");
    return block(module.id, module.name, `<p>${e(module.compatibility)} · ${module.id === "holosuite-core" ? "No required modules" : "Requires Core"}</p>
      <div data-system="all"><p>${overviewText}</p>${native}${partial}${fallback}</div>${descriptions}
      <p>${link(docs(module), `${module.name} documentation`)}</p>`);
  });
  return meta("/compatibility/", "HoloSuite system compatibility", "Check Foundry version requirements and what each HoloSuite module can do in your game system.", rows.join(""), "/docs/", control);
}

export const guideTitle = (guide) => guide.title;
export const guideDescription = (guide) => guide.scenario;
export function guideIndex(guides) {
  return meta("/guides/", "HoloSuite campaign guides", "Set up a playable scene with released HoloSuite modules and test what your players will see.",
    block("recipes", "Campaign setups", collection(guides.map(guide => `<h3>${link(`/guides/${guide.id}/`, guide.title)}</h3><p>${e(guide.scenario)}</p>`))), "/guides/");
}

export function guidePage(guide, modules) {
  const requirements = guide.modules.map(([id, anchor], index) => {
    const module = modules.get(id);
    return `<li>${link(`${docs(module)}#${anchor}`, module.name)} <span class="v2-tag">${tier(module)}${index >= (guide.optionalAfter ?? Infinity) ? " · optional" : ""}</span></li>`;
  }).join("");
  return page({ route: `/guides/${guide.id}/`, title: guide.title, description: guide.scenario, group: "/guides/",
    crumbs: [["/guides/", "Guides"], [null, guide.title]],
    body: heading(guide.title, guide.scenario) + stack(
      block("prerequisites", "What you need", `<p>Enable ${link("/docs/holosuite-core/#installation", "HoloSuite Core")} (free) and the modules below.</p><ul>${requirements}</ul>`)
      + block("gm-setup", "GM setup", list(guide.steps, "ol"))
      + block("player-view", "What players see", `<p>${e(guide.players)}</p>`)) });
}

export function changelog(releases, modules) {
  const date = new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" });
  const control = `<div data-release-filter hidden>${select("module", "Show releases for", [["all", "All modules"],
    ...[...new Set(releases.map(release => release.module))].map(id => [id, modules.get(id).name])])}</div>`;
  const entries = [...releases].sort((a, b) => b.date.localeCompare(a.date)).map(release => {
    const module = modules.get(release.module);
    return `<li class="doc-section" data-release="${module.id}"><h2>${e(module.name)} ${e(release.version)}</h2>
      <p><time datetime="${release.date}">${date.format(new Date(release.date))}</time></p>
      <p>${e(release.summary)}</p><p>${link(release.url, "Release notes")} · ${link(overview(module), "Module overview")}</p></li>`;
  }).join("");
  return meta("/changelog/", "HoloSuite release history", "Recent HoloSuite module updates, with links to the original release notes.",
    `<ul class="v2-release-list">${entries}</ul>`, "/docs/", control);
}
