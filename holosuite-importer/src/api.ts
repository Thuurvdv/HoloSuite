import { API_VERSION, MODULE_ID } from "./constants.js";
import { ImporterApp } from "./importer-app.js";

function openImporter() {
  if (!game.user?.isGM) {
    ui.notifications?.warn?.(game.i18n.localize("HOLOSUITEIMPORTER.Notifications.GMOnly"));
    return null;
  }

  const app = new ImporterApp();
  void app.render({ force: true });
  return app;
}

export function registerApi() {
  const api = {
    version: API_VERSION,
    openImporter
  };

  game.holosuiteImporter = api;
  const foundryModule = game.modules.get(MODULE_ID);
  if (foundryModule) foundryModule.api = api;
}
