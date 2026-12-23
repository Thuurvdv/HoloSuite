import { MODULE_ID } from "./constants.js";
import { registerApi } from "./api.js";
import { ImporterApp } from "./importer-app.js";
import { registerWithHoloSuiteWhenReady } from "./integrations/holosuite-core.js";

Hooks.once("init", () => {
  game.settings.registerMenu(MODULE_ID, "importer", {
    name: game.i18n.localize("HOLOSUITEIMPORTER.Settings.Importer.Name"),
    label: game.i18n.localize("HOLOSUITEIMPORTER.Settings.Importer.Label"),
    hint: game.i18n.localize("HOLOSUITEIMPORTER.Settings.Importer.Hint"),
    icon: "fas fa-file-import",
    type: ImporterApp,
    restricted: true
  });
});

Hooks.once("ready", () => {
  registerApi();
  registerWithHoloSuiteWhenReady();
  console.log(`${MODULE_ID} | Ready`);
});
