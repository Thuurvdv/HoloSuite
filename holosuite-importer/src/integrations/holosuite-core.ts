import type { HoloSuiteAppRegistration } from "../../../shared/src/index";
import { MODULE_ID } from "../constants.js";

function getHoloSuiteApi(): any {
  const holosuite = game.modules.get("holosuite-core");
  return (holosuite?.active ? holosuite.api : null)
    ?? game.holosuite
    ?? (globalThis as any).HoloSuiteCoreApi
    ?? null;
}

function registerWithHoloSuite(): boolean {
  const api = getHoloSuiteApi();
  if (!api?.registerApp) return false;

  const registration: HoloSuiteAppRegistration = {
    brandingInApp: true,
    id: MODULE_ID,
    title: game.i18n.localize("HOLOSUITEIMPORTER.Core.Title"),
    icon: "fa-solid fa-file-import",
    premium: false,
    playerVisible: false,
    description: game.i18n.localize("HOLOSUITEIMPORTER.Core.Description"),
    open: () => game.holosuiteImporter?.openImporter?.()
  };

  api.registerApp(registration);
  return true;
}

export function registerWithHoloSuiteWhenReady(): void {
  if (registerWithHoloSuite()) return;

  let attempts = 0;
  const retry = () => {
    attempts += 1;
    if (registerWithHoloSuite() || attempts >= 20) return;
    window.setTimeout(retry, 250);
  };

  Hooks.once("holosuite-core.apiReady", () => registerWithHoloSuite());
  window.setTimeout(retry, 250);
}
