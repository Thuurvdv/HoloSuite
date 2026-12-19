// @ts-nocheck
import english from "../lang/en.json";
import { labelize } from "./text-utils";

export function registerHandlebarsHelpers(): void {
  Handlebars.registerHelper("csiEq", (left, right) => left === right);
  Handlebars.registerHelper("csiLabel", value => labelize(value));
  Handlebars.registerHelper("csiCount", value => Array.isArray(value) ? value.length : 0);
  Handlebars.registerHelper("csiFallback", (value, fallback) => value || fallback);
  Handlebars.registerHelper("csiJoin", value => Array.isArray(value) ? value.join(", ") : "");
  Handlebars.registerHelper("csiOption", (value, selected) => value === selected ? "selected" : "");
  Handlebars.registerHelper("csiChecked", value => value === "players" ? "checked" : "");
  Handlebars.registerHelper("csiBoardLabel", name => {
    const key = `CSI.Board.${name}`;
    const translated = game.i18n.localize(key);
    return translated === key ? english.CSI.Board[name] : translated;
  });
}
