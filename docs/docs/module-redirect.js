const current = new URL(location.href);
const aliases = new Map([
  ["holo-assistant", "holosuite-buddy"],
  ["holoaccess", "holosuite-keycards"],
  ["holosuite-holoaccess", "holosuite-keycards"],
  ["police-file", "holosuite-galactic-records"]
]);
const id = current.searchParams.get("id") || "holosuite-core";
const moduleId = aliases.get(id) || id;
const links = [...document.querySelectorAll("[data-legacy-module]")];
const target = links.find(link => link.dataset.legacyModule === moduleId);

if (target) {
  const next = new URL(target.href);
  current.searchParams.delete("id");
  next.search = current.searchParams.toString();
  next.hash = current.hash === "#videos" && target.dataset.legacyVideo === "false" ? "#quick-start" : current.hash;
  location.replace(next.href);
} else {
  const message = document.querySelector("#legacy-message");
  message.prepend("This module ID was not found. ");
}
