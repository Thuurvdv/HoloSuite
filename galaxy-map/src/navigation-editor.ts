import { escapeHtml } from "./dom-utils";
import { GRID_ASPECT, gridGeometry } from "./hex-grid";
import { MAX_WAYPOINTS, needsSectorReset, normalizeNavigation, normalizeRouteNavigation, normalizeWaypoints, type TravelProfile } from "./navigation-model";
import { playMapSound } from "./navigation-sounds";
import { formatEstimate, quoteTravel } from "./travel-calculator";

declare const Dialog: any;

export function options(values: [string, string][], selected = "") {
  return values.map(([value, name]) =>
    `<option value="${escapeHtml(value)}"${value === selected ? " selected" : ""}>${escapeHtml(name)}</option>`).join("");
}

export function profileOptions(profiles: TravelProfile[], selected = "default") {
  return options(profiles.map(profile => [profile.id, profile.name]), selected);
}

function field(name: string, label: string, value: string | number, type = "text", attributes = "") {
  return `<label>${label}<input type="${type}" name="${name}" value="${escapeHtml(value)}" ${attributes}></label>`;
}

function checkbox(name: string, label: string, checked: boolean) {
  return `<label><input type="checkbox" name="${name}"${checked ? " checked" : ""}> ${label}</label>`;
}

function authoredAspect(path: string) {
  if (!path) return Promise.resolve(GRID_ASPECT);
  return new Promise<number>(resolve => {
    const image = new Image();
    const timeout = globalThis.setTimeout(() => finish(GRID_ASPECT), 3000);
    function finish(value: number) {
      globalThis.clearTimeout(timeout);
      image.onload = image.onerror = null;
      resolve(value);
    }
    image.onload = () => finish(image.naturalWidth / image.naturalHeight || GRID_ASPECT);
    image.onerror = () => finish(GRID_ASPECT);
    image.src = path;
  });
}

export function bindNavigationSettings(form: HTMLFormElement, data: any, newSystem: boolean) {
  const mount = form.querySelector("[data-navigation-settings]");
  if (!mount) return;
  const previous = normalizeNavigation(data.navigation);
  const { grid } = previous;
  const enableGrid = grid.enabled || (newSystem && data.navigation?.grid?.enabled == null);
  mount.innerHTML = `<details class="gmf-navigation-settings">
    <summary>Navigation</summary>
    ${checkbox("hex-enabled", "Enable grid features", enableGrid)}
    <fieldset class="gmf-grid-options" aria-label="Grid settings" data-grid-options>
    <div class="gmf-panel-create__grid">
      ${field("hex-columns", "Columns", grid.columns ?? "", "number", 'min="1" max="100" step="1" placeholder="Auto"')}
      ${field("hex-rows", "Rows", grid.rows ?? "", "number", 'min="1" max="100" step="1" placeholder="Auto"')}
    </div>
    <p class="gmf-empty-copy">Set both numbers to centre the grid. Hexes outside it appear fainter.</p>
    <div class="gmf-panel-create__grid">
      <label>Orientation<select name="hex-orientation">${options([["flat", "Flat-top"], ["point", "Point-top"]], grid.orientation)}</select></label>
    </div>
    <details><summary>Fine-tune grid placement</summary>
    <p class="gmf-empty-copy">Clear Columns and Rows to set the size and position by hand.</p>
    <div class="gmf-panel-create__grid">
      ${field("hex-size", "Hex radius (% of map height)", Math.max(1, grid.size), "number", 'min="1" max="50" step="any" required')}
      ${field("hex-originX", "Start from left (%)", grid.originX, "number", 'min="-100" max="100" step="any" required')}
      ${field("hex-originY", "Start from top (%)", grid.originY, "number", 'min="-100" max="100" step="any" required')}
      ${field("hex-aspect", "Map proportions (width ÷ height)", grid.reference ? grid.aspect : "", "number", 'min="0.1" max="10" step="any" placeholder="Use background"')}
    </div></details>
    <div class="gmf-panel-create__grid">
      ${field("hex-color", "Grid colour", grid.color, "color")}
      ${field("hex-opacity", "Line opacity (0–1)", grid.opacity, "number", 'min="0" max="1" step="any" required')}
      ${field("hex-distance", "Distance per hex", grid.distance, "number", 'min="0.000000001" max="1000000000000" step="any" required')}
      ${field("hex-unit", "Distance unit", grid.unit, "text", 'maxlength="32" required')}
      <label>Faction territories<select name="hex-territory">${options([["automatic", "Automatic"], ["hex", "Painted sectors"]], previous.territory)}</select></label>
    </div>
    ${checkbox("hex-playersShow", "Players can show or hide the grid", grid.playersShow)}
    ${checkbox("hex-snap", "Centre markers on hexes", grid.snap)}
    <details><summary>Ship speeds and fuel</summary>
      <div data-hex-profiles></div>
      <button type="button" data-hex-profile-add>Add ship profile</button>
    </details>
    </fieldset>
  </details>`;
  const input = (key: string) => mount.querySelector<HTMLInputElement>(`[name="hex-${key}"]`)!;
  function sizing() {
    const fit = !!(input("columns").value || input("rows").value);
    input("columns").required = input("rows").required = fit;
    for (const key of ["size", "originX", "originY"]) input(key).disabled = fit;
  }
  const gridOptions = mount.querySelector<HTMLFieldSetElement>("[data-grid-options]")!;
  function syncGridOptions() {
    gridOptions.hidden = gridOptions.disabled = !input("enabled").checked;
  }
  input("enabled").addEventListener("change", syncGridOptions);
  syncGridOptions();
  input("columns").addEventListener("input", sizing);
  input("rows").addEventListener("input", sizing);
  sizing();
  const list = mount.querySelector("[data-hex-profiles]")!;
  function appendProfile(profile: TravelProfile) {
    const row = document.createElement("fieldset");
    row.dataset.profileId = profile.id;
    row.className = "gmf-nav-profile";
    row.innerHTML = `<legend>${profile.id === "default" ? "Default profile" : "Ship profile"}</legend>
      <div class="gmf-panel-create__grid">
        ${field("profile-name", "Name", profile.name, "text", 'maxlength="100" required')}
        ${field("profile-fuelRate", "Fuel per distance unit", profile.fuelRate, "number", 'min="0" max="1000000000000" step="any" required')}
        ${field("profile-fuelLabel", "Fuel label", profile.fuelLabel, "text", 'maxlength="32" required')}
        ${field("profile-speed", "Distance per minute, hour or day", profile.speed, "number", 'min="0.000000001" max="1000000000000" step="any" required')}
        <label>Time unit<select name="profile-timeUnit">${options([["minutes", "Minutes"], ["hours", "Hours"], ["days", "Days"]], profile.timeUnit)}</select></label>
      </div>${profile.id === "default" ? "" : '<button type="button" data-profile-remove>Remove profile</button>'}`;
    row.querySelector("[data-profile-remove]")?.addEventListener("click", () => row.remove());
    list.append(row);
  }
  previous.profiles.forEach(appendProfile);
  mount.querySelector("[data-hex-profile-add]")?.addEventListener("click", () => {
    if (list.childElementCount >= 64) return;
    appendProfile({ id: crypto.randomUUID(), name: "Ship", speed: 1, fuelRate: 1, fuelLabel: "fuel", timeUnit: "hours" });
  });

  return async (values: Record<string, any>) => {
    const get = (name: string) => values[`hex-${name}`];
    const enabled = get("enabled") === "on";
    function save(navigation: typeof previous, confirmedGridGeometry?: string) {
      for (const key of Object.keys(values)) if (key.startsWith("hex-") || key.startsWith("profile-")) delete values[key];
      Object.assign(values, { navigation, confirmedGridGeometry });
      return true;
    }
    if (!enabled) return save({ ...previous, grid: { ...grid, enabled: false } });
    const aspect = get("aspect") || await authoredAspect(values.backgroundImage);
    const profiles = Array.from(list.querySelectorAll<HTMLElement>("[data-profile-id]"), row => ({
      id: row.dataset.profileId,
      ...Object.fromEntries(Array.from(row.querySelectorAll<HTMLInputElement | HTMLSelectElement>("[name]"),
        control => [control.name.slice("profile-".length), control.value]))
    }));
    const navigation = normalizeNavigation({
      mode: previous.mode, territory: get("territory"), profiles,
      grid: {
        columns: get("columns"), rows: get("rows"), enabled, aspect, reference: Boolean(get("aspect")) || enabled, orientation: get("orientation"), size: get("size"), originX: get("originX"),
        originY: get("originY"), color: get("color"), opacity: get("opacity"), distance: get("distance"),
        unit: get("unit"), snap: get("snap") === "on", playersShow: get("playersShow") === "on"
      }
    });
    // Clear old counts when the settings patch is merged into a fitted grid.
    if (!get("columns")) Object.assign(navigation.grid, {columns: null, rows: null});
    let confirmedGridGeometry: string | undefined;
    if (needsSectorReset(previous, navigation)) {
      if (!await Dialog.confirm({
        title: "Clear edited sectors?",
        content: "<p>Changing the grid will clear all sector edits, including faction control. Your waypoints will stay in place.</p>"
      })) return false;
      confirmedGridGeometry = gridGeometry(grid);
    }
    return save(navigation, confirmedGridGeometry);
  };
}

export function readWaypoints(text: string) {
  const rows = text.split(/\r?\n/).map(row => row.trim()).filter(Boolean);
  if (rows.length > MAX_WAYPOINTS) return null;
  const pairs = rows.map(row => row.split(","));
  if (pairs.some(pair => pair.length !== 2)) return null;
  const points = normalizeWaypoints(pairs.map(([x, y]) => ({ x, y })));
  return points.length === rows.length ? points : null;
}

export function nearestRouteSegment(vertices: readonly {x:number; y:number}[], click: {x:number; y:number},
  width: number, height: number, tolerance = 8) {
  let nearest: {index:number; x:number; y:number} | undefined;
  let bestDistance = tolerance ** 2;
  for (let index = 0; index < vertices.length - 1; index++) {
    const start = vertices[index], end = vertices[index + 1];
    const dx = (end.x - start.x) * width / 100, dy = (end.y - start.y) * height / 100;
    const lengthSquared = dx * dx + dy * dy;
    if (!lengthSquared) continue;
    const offsetX = (click.x - start.x) * width / 100, offsetY = (click.y - start.y) * height / 100;
    const fraction = Math.max(0, Math.min(1, (offsetX * dx + offsetY * dy) / lengthSquared));
    const distance = (offsetX - fraction * dx) ** 2 + (offsetY - fraction * dy) ** 2;
    if (distance >= bestDistance) continue;
    bestDistance = distance;
    nearest = { index, x: start.x + fraction * (end.x - start.x), y: start.y + fraction * (end.y - start.y) };
  }
  return nearest;
}

export function bindRouteNavigation(form: HTMLFormElement, data: any, owner: any, markers: any[], systemView: boolean, root: HTMLElement) {
  const mount = form.querySelector("[data-route-navigation]");
  if (!mount || !owner) return;
  const route = normalizeRouteNavigation(data);
  const profiles = owner.navigation.profiles;
  const missingProfile = !profiles.some(profile => profile.id === route.profileId);
  mount.innerHTML = `<details class="gmf-navigation-settings" open>
    <summary>Waypoints and travel costs</summary>
    <p class="gmf-empty-copy">Click the gold route line to insert a stop. Drag a numbered stop to move it or right-click to remove it.</p>
    <label>Waypoints<textarea class="gmf-waypoint-coordinates" name="routeWaypoints" rows="3" wrap="off" placeholder="25,40&#10;60,75">${route.waypoints.map(point => `${point.x},${point.y}`).join("\n")}</textarea></label>
    <p class="gmf-empty-copy">One X,Y pair per line. 25,40 means 25% from the left and 40% from the top of the map.</p>
    <div class="gmf-panel-create__grid">
      <label>Travel costs<select name="calculation">${options([["manual", "Set by GM"], ["calculated", "Use ship rates"], ["modified", "Adjust ship rates"]], route.calculation)}</select></label>
      <label>Ship<select name="profileId">${missingProfile ? options([[route.profileId, "Missing profile"]], route.profileId) : ""}${profileOptions(profiles, route.profileId)}</select></label>
      ${field("fuelMultiplier", "Fuel ×", route.fuelMultiplier, "number", 'min="0" max="1000000000000" step="any" required')}
      ${field("timeMultiplier", "Time ×", route.timeMultiplier, "number", 'min="0" max="1000000000000" step="any" required')}
    </div>
    <output data-route-estimate></output>
  </details>`;
  const output = mount.querySelector("[data-route-estimate]")!;
  const preview = root.querySelector<SVGPolylineElement>("[data-route-preview]");
  const viewport = root.querySelector<HTMLElement>(".gmf-map-viewport");
  const stopsField = mount.querySelector<HTMLTextAreaElement>("textarea")!;
  let hoveredStop: number | undefined;
  function highlightStop(index = hoveredStop, reveal = false) {
    hoveredStop = index;
    const rows = stopsField.value.split("\n");
    const filledRows = rows.flatMap((row, line) => row.trim() ? [line] : []);
    const row = index === undefined ? undefined : filledRows[index];
    if (row === undefined) {
      stopsField.removeAttribute("data-highlight-stop");
      return;
    }
    const style = getComputedStyle(stopsField);
    const lineHeight = parseFloat(style.lineHeight);
    const top = parseFloat(style.paddingTop) + row * lineHeight;
    if (reveal) {
      if (top < stopsField.scrollTop) stopsField.scrollTop = top;
      else if (top + lineHeight > stopsField.scrollTop + stopsField.clientHeight) {
        stopsField.scrollTop = top + lineHeight - stopsField.clientHeight;
      }
    }
    stopsField.style.setProperty("--gmf-stop-top", `${top - stopsField.scrollTop}px`);
    stopsField.style.setProperty("--gmf-stop-bottom", `${top + lineHeight - stopsField.scrollTop}px`);
    stopsField.setAttribute("data-highlight-stop", String(index! + 1));
  }
  stopsField.addEventListener("scroll", () => highlightStop());
  function clearHighlight() {
    hoveredStop = undefined;
    highlightStop();
  }
  const handles: HTMLButtonElement[] = [];
  function writeStops(points: {x:number; y:number}[]) {
    stopsField.value = points.map(p => p.x + "," + p.y).join("\n");
    stopsField.dispatchEvent(new Event("input", { bubbles: true }));
  }
  function showStops(points: {x:number; y:number}[]) {
    if (!viewport) return;
    while (handles.length > points.length) handles.pop()!.remove();
    if (hoveredStop !== undefined && hoveredStop >= points.length) clearHighlight();
    points.forEach((point, index) => {
      if (!handles[index]) {
        const handle = document.createElement("button");
        handle.type = "button";
        handle.className = "gmf-waypoint";
        handle.textContent = String(index + 1);
        handle.onpointerenter = () => highlightStop(index, true);
        handle.onpointerleave = clearHighlight;
        handle.onfocus = () => highlightStop(index, true);
        handle.onblur = clearHighlight;
        handle.title = `Stop ${index + 1} · Drag to move, right-click to remove`;
        const remove = () => {
          const stops = readWaypoints(stopsField.value);
          if (stops) { clearHighlight(); stops.splice(index, 1); writeStops(stops); }
        };
        handle.oncontextmenu = event => { event.preventDefault(); event.stopPropagation(); remove(); };
        handle.onkeydown = event => { if (event.key === "Delete") { event.preventDefault(); remove(); } };
        handle.onpointerdown = event => {
          event.stopPropagation();
          if (event.button !== 0 || !event.isPrimary) return;
          event.preventDefault();
          const stops = readWaypoints(stopsField.value);
          if (!stops) return;
          const original = stops[index];
          const bounds = viewport.getBoundingClientRect();
          const percent = (n:number) => Number(Math.max(0, Math.min(100,n)).toFixed(3));
          handle.setPointerCapture(event.pointerId);
          handle.onpointermove = move => {
            if (move.pointerId !== event.pointerId) return;
            stops[index] = { x: percent(original.x + 100*(move.clientX-event.clientX)/bounds.width),
              y: percent(original.y + 100*(move.clientY-event.clientY)/bounds.height) };
            writeStops(stops);
          };
          handle.onlostpointercapture = () => { handle.onpointermove = null; };
          handle.onpointercancel = () => { stops[index] = original; writeStops(stops); };
        };
        handle.style.setProperty("--gmf-inverse-zoom", String(1 / (Number(viewport.dataset.gmfZoom) || 1)));
        viewport.append(handle);
        handles.push(handle);
      }
      handles[index].style.left = point.x + "%";
      handles[index].style.top = point.y + "%";
    });
  }
  function placement(event: MouseEvent) {
    if (!viewport || (event.target as Element).closest(".gmf-waypoint")) return;
    const rect = viewport.getBoundingClientRect();
    const point = {x: 100 * (event.clientX - rect.left) / rect.width, y: 100 * (event.clientY - rect.top) / rect.height};
    if (point.x < 0 || point.x > 100 || point.y < 0 || point.y > 100) return;
    // Read the rendered line so the hit test follows endpoints on moving orbits.
    const vertices = preview ? Array.from(preview.points) : [];
    const segment = nearestRouteSegment(vertices, point, rect.width, rect.height);
    return segment;
  }
  viewport?.addEventListener("pointerdown", event => {
    if (event.button !== 0 || !event.isPrimary || !placement(event)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);
  viewport?.addEventListener("click", event => {
    const position = placement(event);
    if (event.button !== 0 || !position) return;
    event.stopImmediatePropagation();
    const stops = readWaypoints(stopsField.value);
    if (!stops || stops.length >= MAX_WAYPOINTS) {
      output.textContent = "Check your coordinates. A route can have up to 32 stops.";
      return;
    }
    const {x, y} = position;
    stops.splice(position.index, 0, {x: Number(x.toFixed(3)), y: Number(y.toFixed(3))});
    writeStops(stops);
  }, true);
  viewport?.addEventListener("dblclick", event => {
    if (placement(event)) event.stopImmediatePropagation();
  }, true);
  let plottedEndpoints = "";
  function update() {
    const values = Object.fromEntries(new FormData(form));
    if (preview) {
      preview.removeAttribute("points");
      delete preview.dataset.start;
    }
    for (const name of ["profileId", "fuelMultiplier", "timeMultiplier"]) {
      const label = mount!.querySelector(`[name="${name}"]`)!.closest("label")!;
      label.hidden = name === "profileId" ? values.calculation === "manual" : values.calculation !== "modified";
    }
    const waypoints = readWaypoints(String(values.routeWaypoints ?? ""));
    showStops(waypoints ?? []);
    highlightStop();
    if (!waypoints) { output.textContent = "Enter up to 32 waypoint pairs between 0 and 100."; return; }
    const candidate = { ...normalizeRouteNavigation({ ...values, waypoints }), id: "editing-route",
      fromSystemId: values.fromSystemId, toSystemId: values.toSystemId, visibility: "gm",
      type: values.type, fuelCost: Number(values.fuelCost), travelTime: values.travelTime };
    const from = markers.find(marker => marker.id === candidate.fromSystemId);
    const to = markers.find(marker => marker.id === candidate.toSystemId);
    if (preview && from && to && from !== to) {
      preview.dataset.start = from.id;
      preview.dataset.end = to.id;
      preview.dataset.bends = waypoints.map(p => p.x + "," + p.y).join(" ");
      preview.setAttribute("points", `${from.x},${from.y} ${preview.dataset.bends} ${to.x},${to.y}`);
    }
    let unavailable = "Travel is unavailable for this course.";
    const quote = quoteTravel({ ...owner, routes: [candidate] }, from, to, { routeId: candidate.id }, {
      objects: systemView ? markers : undefined, onUnavailable: message => { unavailable = message; }
    });
    if (quote) {
      const endpoints = JSON.stringify([from.id, to.id]);
      if (endpoints !== plottedEndpoints) playMapSound("plotRoute");
      plottedEndpoints = endpoints;
    } else plottedEndpoints = "";
    output.textContent = quote
      ? `${formatEstimate(quote)}${systemView && quote.hex ? " · Estimates use saved orbit positions" : ""}`
      : !from || !to || from === to ? "Choose two different locations." : unavailable;
  }
  form.addEventListener("input", update);
  update();
}
