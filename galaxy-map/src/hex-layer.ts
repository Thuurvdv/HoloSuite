import { escapeHtml } from "./dom-utils";
import { HEX_DIRECTIONS, hexCorners, hexKey, hexLine, isMapPoint, offsetHex, parseHex, toHex,
  type Hex, type HexGrid, type Point } from "./hex-grid";
import { options } from "./navigation-editor";
import { normalizeSector, visibleSectors, type HexSector, type Navigation } from "./navigation-model";

declare const game: any;

export type HexTool = "" | "sector";
interface HexLayerSettings {
  navigation: Navigation;
  player: boolean;
  showGrid: boolean;
  showTerritories: boolean;
  highlightedFactionId: string;
  factions: any[];
  tool: HexTool;
  edit: (keys: string[], patch: object | null) => Promise<unknown>;
}

const points = (list: Point[]) => list.map(({ x, y }) => `${x},${y}`).join(" ");
let patternSequence = 0;

function boundaryPath(edges: Iterable<[string, string]>) {
  const next = new Map(edges);
  const paths: string[] = [];
  for (const start of next.keys()) {
    const path = [start];
    let vertex = start;
    while (next.has(vertex)) {
      const end = next.get(vertex)!;
      next.delete(vertex);
      vertex = end;
      if (vertex === start) break;
      path.push(vertex);
    }
    paths.push("M" + path.join("L") + "Z");
  }
  return paths.join("");
}

function gridFootprint(grid: HexGrid) {
  const { columns, rows, orientation } = grid;
  if (!columns || !rows) return "M0 0H100V100H0Z";
  const flat = orientation === "flat";
  const edges: [string, string][] = [];
  const addOutsideEdges = (column: number, row: number) => {
    const cell = offsetHex(column, row, grid);
    const corners = hexCorners(cell, grid).map(({ x, y }) => x.toFixed(7) + " " + y.toFixed(7));
    for (let i = 0; i < 6; i++) {
      const direction = HEX_DIRECTIONS[((flat ? 6 : 5) - i) % 6];
      const q = cell.q + direction.q, r = cell.r + direction.r;
      const c = flat ? q : q + Math.floor(r / 2);
      const y = flat ? r + Math.floor(q / 2) : r;
      if (c < 0 || c >= columns || y < 0 || y >= rows) edges.push([corners[i], corners[(i + 1) % 6]]);
    }
  };
  for (let column = 0; column < columns; column++) {
    addOutsideEdges(column, 0);
    if (rows > 1) addOutsideEdges(column, rows - 1);
  }
  for (let row = 1; row < rows - 1; row++) {
    addOutsideEdges(0, row);
    if (columns > 1) addOutsideEdges(columns - 1, row);
  }
  return boundaryPath(edges);
}

// Extend only the repeating lines into the panning gutter and letterbox.
// Chart coordinates, sector paint and input remain on the authored map.
export function sizeGridOverlay(viewport: HTMLElement, width: number, height: number,
  scaledWidth: number, scaledHeight: number, panX: number, panY: number) {
  const rect = viewport.querySelector("[data-grid-extent]");
  if (!rect || !scaledWidth || !scaledHeight) return;
  rect.setAttribute("x", String(-panX * 100 / scaledWidth));
  rect.setAttribute("y", String(-panY * 100 / scaledHeight));
  rect.setAttribute("width", String(width * 100 / scaledWidth));
  rect.setAttribute("height", String(height * 100 / scaledHeight));
}

function gridPattern(grid: HexGrid) {
  const patternId = `gmf-hex-pattern-${++patternSequence}`;
  const flat = grid.orientation === "flat";
  const width = grid.size * (flat ? 3 : Math.sqrt(3)) / grid.aspect;
  const height = grid.size * (flat ? Math.sqrt(3) : 3);
  const local = { ...grid, originX: 0, originY: 0 };
  const edges = new Map<string, string>();
  for (let q = -2; q <= 3; q++) {
    for (let r = -2; r <= 3; r++) {
      const corners = hexCorners({ q, r }, local).map(point => `${point.x.toFixed(7)},${point.y.toFixed(7)}`);
      corners.forEach((start, index) => {
        const end = corners[(index + 1) % 6];
        edges.set([start, end].sort().join("/"), `M${start} L${end}`);
      });
    }
  }
  return `<defs><pattern id="${patternId}" patternTransform="translate(${grid.originX} ${grid.originY})" width="${width}" height="${height}" patternUnits="userSpaceOnUse">
    <path d="${[...edges.values()].join(" ")}" fill="none" stroke="${grid.color}" stroke-width="0.8" vector-effect="non-scaling-stroke"/>
  </pattern></defs><g opacity="${grid.opacity}" fill="url(#${patternId})">
    <rect data-grid-extent width="100" height="100" opacity=".75"/>
    <path d="${gridFootprint(grid)}"/>
  </g>`;
}

function sectorMarkup(settings: HexLayerSettings, sectors: Navigation["sectors"]) {
  const { grid } = settings.navigation;
  const factions = new Map(settings.factions.map(faction => [faction.id, faction]));
  const outlines = new Map<string, { faction: any; edges: Map<string, [string, string]> }>();
  const colors = new Map<string, string[]>();
  const polygons: string[] = [];
  for (const [key, sector] of Object.entries(sectors)) {
    const faction = settings.showTerritories && settings.navigation.territory === "hex" ? factions.get(sector.factionId) : null;
    if (!faction && !sector.color && !sector.blocked && !settings.tool) continue;
    const corners = hexCorners(parseHex(key)!, grid);
    const vertices = corners.map(point => Math.round(point.x * 1e7) / 1e7 + "," + Math.round(point.y * 1e7) / 1e7);
    if (faction) {
      let group = outlines.get(faction.id);
      if (!group) outlines.set(faction.id, group = { faction, edges: new Map() });
      for (let index = 0; index < vertices.length; index++) {
        const from = vertices[index], to = vertices[(index + 1) % 6];
        const edge = from < to ? from + "/" + to : to + "/" + from;
        if (group.edges.has(edge)) group.edges.delete(edge);
        else group.edges.set(edge, [from, to]);
      }
    }
    if (sector.color) {
      let paths = colors.get(sector.color);
      if (!paths) colors.set(sector.color, paths = []);
      paths.push("M" + vertices.join("L") + "Z");
    }
    if (sector.blocked || settings.tool === "sector") {
      const stroke = sector.blocked ? "#ff7575" : "#a0c9d6";
      polygons.push(`<polygon points="${vertices.join(" ")}" fill="none"
        stroke="${stroke}" stroke-width="1" vector-effect="non-scaling-stroke"/>`);
    }
  }
  const fills: string[] = [];
  for (const { faction, edges } of outlines.values()) {
    const dim = settings.highlightedFactionId && settings.highlightedFactionId !== faction.id;
    const color = escapeHtml(faction.color);
    const path = boundaryPath(edges.values());
    fills.push(`<path d="${path}" fill="${color}" opacity="${dim ? 0.06 : 0.24}"/>`);
    polygons.push(`<path d="${path}" fill="none" stroke="${color}" opacity="${dim ? 0.2 : 0.85}"
      stroke-width="1.5" vector-effect="non-scaling-stroke"/>`);
  }
  for (const [color, paths] of colors) fills.push(`<path d="${paths.join("")}" fill="${color}" fill-opacity="0.24"/>`);
  return fills.join("") + polygons.join("");
}

const SECTOR_FIELDS: [keyof HexSector, string, string?][] = [
  ["name", "Name"], ["color", "Colour", "color"], ["description", "Player description", "textarea"],
  ["notes", "GM notes", "textarea"], ["fuelMultiplier", "Fuel cost ×", "number"],
  ["timeMultiplier", "Travel time ×", "number"], ["extraFuel", "Extra fuel", "number"],
  ["extraHours", "Extra hours", "number"], ["blocked", "Travel through sector", "blocked"],
  ["visibility", "Visibility", "visibility"], ["factionId", "Controlling faction", "faction"],
  ["encounterChance", "Encounter chance (%)", "number"], ["pauseOnEncounter", "Pause travel on encounter", "toggle"],
  ["macroUuid", "Macro", "Macro"], ["macroEnabled", "Run macro on arrival", "macro"]
];

function macroPicker(key: string, value: string) {
  const entries: [string, string][] = game.macros.contents.map((doc: any) =>
    [doc.uuid, doc.folder ? doc.folder.name + " / " + doc.name : doc.name]);
  entries.sort((a,b) => a[1].localeCompare(b[1]));
  const custom = !!value && !entries.some(([uuid]) => uuid === value);
  return `<select data-document-picker="Macro" data-sector-value="${key}">
    ${options([["", "None"], ...entries, ["custom", "Other document…"]], custom ? "custom" : value)}
    </select><input data-document-uuid="${key}" aria-label="Macro UUID" type="text"
      placeholder="Paste or drop a Macro UUID" value="${custom ? escapeHtml(value) : ""}" ${custom ? "required" : "hidden disabled"}>`;
}

function sectorFields(sector: HexSector, factions: any[]) {
  const defaults = normalizeSector();
  return SECTOR_FIELDS.map(([key, label, type]) => {
    const value = sector[key];
    const attr = `data-sector-value="${key}"`;
    const list: [string, string][] | undefined = type === "visibility" ? [["players", "Players"], ["gm", "GM only"]]
      : type === "faction" ? [["", "None"], ...factions.map(faction => [faction.id, faction.name] as [string, string])]
      : type === "blocked" ? [["false", "Allowed"], ["true", "Blocked"]]
      : type === "macro" || type === "toggle" ? [["false", "Off"], ["true", "Enabled"]] : undefined;
    const control = type === "Macro" ? macroPicker(key, String(value))
      : type === "color" ? `<span class="gmf-sector-colour">
          <input type="color" data-colour-picker value="${value || "#58d8ff"}" aria-label="Pick sector colour">
          <input type="text" ${attr} value="${escapeHtml(value)}" placeholder="None" pattern="#[a-fA-F0-9]{6}" aria-label="Colour hex code">
          <button type="button" data-clear-colour title="Clear colour" aria-label="Clear colour"><i class="fa-solid fa-xmark"></i></button>
        </span>`
      : list ? `<select ${attr}>${options(list, String(value))}</select>`
      : type === "textarea" ? `<textarea ${attr} rows="2">${escapeHtml(value)}</textarea>`
      : `<input ${attr} type="${type ?? "text"}" value="${escapeHtml(value)}"
        ${type === "number" ? `min="0" max="${key === "encounterChance" ? 100 : 1e12}" step="any"` : ""}>`;
    return `<div class="gmf-sector-field"><label title="Include this property"><input type="checkbox" data-sector-include="${key}"${value !== defaults[key] ? " checked" : ""} aria-label="Apply ${label}"></label>
      <label>${label}${control}</label></div>`;
  }).join("");
}

export function mountHexLayer(root: HTMLElement, settings: HexLayerSettings) {
  const svg = root.querySelector(".gmf-hex-layer");
  const stage = root.querySelector<HTMLElement>(".gmf-map-stage");
  const viewport = root.querySelector<HTMLElement>(".gmf-map-viewport");
  if (!svg || !stage || !viewport) return;
  const { navigation, tool } = settings;
  const { grid } = navigation;
  const visible = visibleSectors(navigation, settings.player);
  svg.innerHTML = `${settings.showGrid ? gridPattern(grid) : ""}${sectorMarkup(settings, visible)}<g data-hex-highlight></g>`;
  const highlight = svg.querySelector("[data-hex-highlight]")!;
  const panel = root.querySelector<HTMLElement>("[data-hex-panel]");
  const hover = root.querySelector<HTMLElement>("[data-hex-hover]");
  const selected = new Map<string, Hex>();
  let previousHover = "";
  let pointer: { id: number; before: Map<string, Hex>; last: Hex } | null = null;
  function pointAt(event: PointerEvent) {
    const rect = viewport!.getBoundingClientRect();
    return { x: (event.clientX - rect.left) / rect.width * 100, y: (event.clientY - rect.top) / rect.height * 100 };
  }
  function drawSelection() {
    highlight.innerHTML = [...selected.values()].map(cell =>
      `<polygon class="gmf-hex-selected" points="${points(hexCorners(cell, grid))}"/>`).join("");
  }
  if (panel && tool === "sector") {
    panel.innerHTML = `<h3>Edit sectors</h3><p>Click or drag to select hexes. Shift adds to the selection. Uncheck a setting to clear it. For groups, only checked settings change. Drag with the middle mouse button to pan.</p>
      <output data-hex-result>Choose a hex.</output><form class="gmf-panel-create" data-sector-form>
        <div data-sector-fields>${sectorFields(normalizeSector(), settings.factions)}</div>
        <button type="submit" disabled>Apply changes</button>
        <button type="button" data-hex-reset disabled>Reset selected sectors</button>
      </form>`;
    const form = panel.querySelector<HTMLFormElement>("form")!;
    const colour = () => form.querySelector<HTMLInputElement>('[data-sector-value="color"]')!;
    const setColour = (value:string) => {
      colour().value = value;
      colour().dispatchEvent(new Event("input", {bubbles:true}));
    };
    form.addEventListener("click", event => {
      if ((event.target as HTMLElement).closest("[data-clear-colour]")) setColour("");
    });
    form.addEventListener("change", event => {
      const picker = event.target as HTMLSelectElement;
      if (!picker.dataset.documentPicker) return;
      const uuid = picker.nextElementSibling as HTMLInputElement;
      uuid.hidden = uuid.disabled = picker.value !== "custom";
      uuid.required = !uuid.disabled;
      if (!uuid.disabled) uuid.focus();
      form.querySelector<HTMLInputElement>(`[data-sector-include="${picker.dataset.sectorValue}"]`)!.checked = true;
    });
    form.addEventListener("dragover", event => {
      if ((event.target as HTMLElement).closest(".gmf-sector-field")?.querySelector("[data-document-picker]")) event.preventDefault();
    });
    form.addEventListener("drop", event => {
      const picker = (event.target as HTMLElement).closest(".gmf-sector-field")?.querySelector<HTMLSelectElement>("[data-document-picker]");
      if (!picker) return;
      event.preventDefault();
      event.stopPropagation();
      let data;
      try { data = JSON.parse(event.dataTransfer?.getData("text/plain") || ""); }
      catch { return; }
      if (data?.type !== picker.dataset.documentPicker || typeof data.uuid !== "string" || !data.uuid) return;
      picker.value = Array.from(picker.options).some(option => option.value === data.uuid) ? data.uuid : "custom";
      (picker.nextElementSibling as HTMLInputElement).value = data.uuid;
      picker.dispatchEvent(new Event("change", { bubbles:true }));
    });
    form.addEventListener("input", event => {
      const input = event.target as HTMLInputElement;
      if (input.hasAttribute("data-colour-picker")) return setColour(input.value);
      const key = input.dataset.sectorValue || input.dataset.documentUuid;
      if (key === "color") form.querySelector<HTMLInputElement>("[data-colour-picker]")!.value =
        /^#[a-f0-9]{6}$/i.test(input.value) ? input.value : "#58d8ff";
      if (key) form.querySelector<HTMLInputElement>(`[data-sector-include="${key}"]`)!.checked = true;
    });
    let saving = false;
    const apply = async (patch: object | null) => {
      if (saving || !selected.size) return;
      saving = true;
      try { await settings.edit([...selected.keys()], patch); }
      catch (error) {
        console.error("Galaxy Map | Sector save failed", error);
        panel.querySelector("[data-hex-result]")!.textContent = "The sector changes could not be saved.";
      }
      finally { saving = false; }
    };
    form.addEventListener("submit", event => {
      event.preventDefault();
      const patch: Record<string, unknown> = {};
      const defaults = normalizeSector();
      const previous = selected.size === 1 ? navigation.sectors[selected.keys().next().value!] : null;
      for (const [key, , type] of SECTOR_FIELDS) {
        if (!form.querySelector<HTMLInputElement>(`[data-sector-include="${key}"]`)!.checked) {
          if (previous && previous[key] !== defaults[key]) patch[key] = defaults[key];
          continue;
        }
        const field = form.querySelector<HTMLInputElement>(`[data-sector-value="${key}"]`)!;
        const value = field.dataset.documentPicker && field.value === "custom"
          ? (field.nextElementSibling as HTMLInputElement).value.trim() : field.value;
        patch[key] = type === "blocked" || type === "macro" || type === "toggle" ? value === "true" : value;
      }
      if (Object.keys(patch).length) void apply(patch);
    });
    form.querySelector("[data-hex-reset]")?.addEventListener("click", () => void apply(null));
  }
  stage.addEventListener("pointermove", event => {
    const point = pointAt(event);
    if (!isMapPoint(point)) { if (hover) hover.textContent = ""; previousHover = ""; return; }
    const cell = toHex(point, grid);
    const key = hexKey(cell);
    const sector = visible[key];
    if (hover && key !== previousHover && (settings.showGrid || tool || sector?.name || sector?.description || sector?.blocked)) {
      hover.textContent = [sector?.name, sector?.description, sector?.blocked && "Blocked"].filter(Boolean).join(" · ");
    } else if (hover && key !== previousHover) hover.textContent = "";
    previousHover = key;
    if (!pointer || pointer.id !== event.pointerId || key === hexKey(pointer.last)) return;
    for (const next of hexLine(pointer.last, cell)) selected.set(hexKey(next), next);
    pointer.last = cell;
    drawSelection();
  });
  stage.addEventListener("pointerleave", () => { if (hover) hover.textContent = ""; previousHover = ""; });
  if (!tool) return;
  stage.addEventListener("click", event => {
    if (event.button !== 0 || (event.target as HTMLElement).closest("[data-gmf-context-menu]")) return;
    event.stopImmediatePropagation();
  }, true);
  stage.addEventListener("pointerdown", event => {
    if (event.button !== 0 || !event.isPrimary || (event.target as HTMLElement).closest("[data-gmf-context-menu]")) return;
    const point = pointAt(event);
    if (!isMapPoint(point)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const cell = toHex(point, grid);
    pointer = { id: event.pointerId, before: new Map(selected), last: cell };
    if (!event.shiftKey) selected.clear();
    if (event.shiftKey && selected.has(hexKey(cell))) selected.delete(hexKey(cell));
    else selected.set(hexKey(cell), cell);
    stage.setPointerCapture(event.pointerId);
    drawSelection();
  }, true);
  function closeSelection(event: PointerEvent) {
    if (!pointer || pointer.id !== event.pointerId) return;
    if (event.type !== "pointerup") {
      selected.clear();
      for (const [key, cell] of pointer.before) selected.set(key, cell);
    }
    pointer = null;
    drawSelection();
    const fields = panel!.querySelector("[data-sector-fields]")!;
    if (event.type === "pointerup") {
      const [key] = selected.keys();
      const sector = selected.size === 1 ? navigation.sectors[key] : undefined;
      fields.innerHTML = sectorFields(sector ?? normalizeSector(), settings.factions);
    }
    panel!.querySelector("[data-hex-result]")!.textContent = `${selected.size} selected`;
    panel!.querySelectorAll<HTMLButtonElement>("form button[type=submit], [data-hex-reset]").forEach(button => { button.disabled = !selected.size; });
  }
  stage.addEventListener("pointerup", closeSelection);
  stage.addEventListener("pointercancel", closeSelection);
  stage.addEventListener("lostpointercapture", closeSelection);
}
