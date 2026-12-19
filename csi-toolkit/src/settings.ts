// @ts-nocheck
import { MODULE_ID } from "./constants";

export const ENABLE_TIMELINE_VIEW = "enableTimelineView";
export const TOGGLE_TIMELINE_FILTER_BAR = "toggleTimelineFilterBar";

export function registerSettings(refreshBoards: () => void): void {
  game.settings.register(MODULE_ID, "cases", {
    name: "CSI Toolkit Cases",
    hint: "Stores all investigation cases for this world.",
    scope: "world",
    config: false,
    type: Object,
    default: {}
  });
  game.settings.register(MODULE_ID, ENABLE_TIMELINE_VIEW, {
    name: "Enable Timeline View",
    hint: "Show the dedicated Timeline view in the case window. Timeline cards and the Case File on the Board remain available.",
    scope: "world",
    config: true,
    type: Boolean,
    default: true,
    onChange: refreshBoards
  });
  game.settings.register(MODULE_ID, TOGGLE_TIMELINE_FILTER_BAR, {
    name: "Toggle Filter Bar",
    hint: "Show event search and the reliability filter in the dedicated Timeline view.",
    scope: "world",
    config: true,
    type: Boolean,
    default: false,
    onChange: refreshBoards
  });
}
