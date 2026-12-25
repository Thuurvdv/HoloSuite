import { randomId } from "./galaxy-model";
import type { GalaxyOrbit, GalaxyOrbitAttachment } from "./galaxy-types";
import { orbitAngle, orbitTime } from "./orbits";

export function bindOrbitEditor(form: HTMLFormElement, data: { orbits?: GalaxyOrbit[]; orbit?: GalaxyOrbitAttachment }, time = orbitTime) {
  const editor = form.querySelector("[data-orbit-editor]");
  if (!editor) return;
  const rows = editor.querySelector("[data-orbit-rows]")!;
  const template = editor.querySelector<HTMLTemplateElement>("[data-orbit-row-template]")!;
  const attachment = editor.querySelector<HTMLSelectElement>("[data-orbit-attachment]")!;
  const placement = editor.querySelector<HTMLElement>("[data-orbit-placement]")!;
  const angle = editor.querySelector<HTMLInputElement>("[data-orbit-angle]")!;
  const motion = editor.querySelector<HTMLSelectElement>("[data-orbit-motion]")!;
  const speed = editor.querySelector<HTMLElement>("[data-orbit-speed]")!;
  const period = editor.querySelector<HTMLInputElement>("[data-orbit-period]")!;

  const previousRings = data.orbits ?? [];
  const previousBelts = new Map(previousRings.map(ring => [ring.id, ring.belt]));

  function addRow(ring: GalaxyOrbit, focus = false) {
    const row = template.content.firstElementChild!.cloneNode(true) as HTMLElement;
    const radius = row.querySelector<HTMLInputElement>("[data-orbit-radius]")!;
    row.dataset.orbitId = ring.id;
    radius.value = String(ring.radius);
    const kind = row.querySelector<HTMLSelectElement>("[data-belt-kind]")!;
    const fields = row.querySelector<HTMLElement>("[data-belt-fields]")!;
    const width = row.querySelector<HTMLInputElement>("[data-belt-width]")!;
    const density = row.querySelector<HTMLInputElement>("[data-belt-density]")!;
    kind.value = ring.belt?.kind ?? "";
    width.value = String(ring.belt?.width ?? 4);
    density.value = String(ring.belt?.density ?? 96);
    const beltMotion = row.querySelector<HTMLSelectElement>("[data-belt-motion]")!;
    const beltSpeed = row.querySelector<HTMLElement>("[data-belt-speed]")!;
    const beltPeriod = row.querySelector<HTMLInputElement>("[data-belt-period]")!;
    if (ring.belt?.period) {
      beltMotion.value = ring.belt.clockwise ? "clockwise" : "counterclockwise";
      beltPeriod.value = String(ring.belt.period);
    }
    function updateBelt() {
      fields.hidden = width.disabled = density.disabled = beltMotion.disabled = !kind.value;
      beltSpeed.hidden = beltMotion.value === "fixed";
      beltPeriod.disabled = fields.hidden || beltSpeed.hidden;
    }
    kind.addEventListener("change", updateBelt);
    beltMotion.addEventListener("change", updateBelt);
    updateBelt();
    row.querySelector("[data-remove-orbit]")!.addEventListener("click", () => row.remove());
    rows.append(row);
    if (focus) radius.focus();
  }
  for (const ring of previousRings) addRow(ring);
  editor.querySelector("[data-add-orbit]")!.addEventListener("click", () => {
    addRow({ id: randomId("orbit"), radius: Math.min(100, 15 + rows.childElementCount * 10) }, true);
  });

  const previous = data.orbit;
  if (previous) {
    angle.value = String(previous.angle);
    if (previous.period) {
      motion.value = previous.clockwise ? "clockwise" : "counterclockwise";
      period.value = String(previous.period);
    }
  }

  function updatePlacement() {
    placement.hidden = !attachment.value;
    const elevation=form.querySelector<HTMLInputElement>('[name="elevation"]');
    const inclination=form.querySelector<HTMLInputElement>('[name="inclination"]');
    if (elevation) elevation.disabled = !placement.hidden;
    if (inclination) inclination.disabled = placement.hidden;
    angle.disabled = placement.hidden;
    speed.hidden = motion.value === "fixed";
    period.disabled = placement.hidden || speed.hidden;
  }
  attachment.addEventListener("change", updatePlacement);
  motion.addEventListener("change", updatePlacement);
  updatePlacement();

  return () => {
    const orbits = Array.from(rows.querySelectorAll<HTMLElement>("[data-orbit-row]"), row => {
      const kind = row.querySelector<HTMLSelectElement>("[data-belt-kind]")!.value;
      const orbit: GalaxyOrbit = {
        id: row.dataset.orbitId!,
        radius: row.querySelector<HTMLInputElement>("[data-orbit-radius]")!.valueAsNumber
      };
      if (kind === "asteroids" || kind === "debris") {
        const motion = row.querySelector<HTMLSelectElement>("[data-belt-motion]")!.value;
        const previousBelt = previousBelts.get(orbit.id);
        const period = motion === "fixed" ? 0 : row.querySelector<HTMLInputElement>("[data-belt-period]")!.valueAsNumber;
        const clockwise = motion === "fixed" ? previousBelt?.clockwise ?? true : motion === "clockwise";
        const sameSpin = previousBelt?.period === period && previousBelt.clockwise === clockwise;
        const epoch = sameSpin ? previousBelt.epoch : time();
        orbit.belt = {
          kind, period, clockwise, epoch,
          width: row.querySelector<HTMLInputElement>("[data-belt-width]")!.valueAsNumber,
          density: row.querySelector<HTMLInputElement>("[data-belt-density]")!.valueAsNumber,
          angle: previousBelt ? orbitAngle(previousBelt, epoch) : 0
        };
      }
      return orbit;
    });
    const changedRings = orbits.length !== previousRings.length || orbits.some((ring, index) =>
      ring.id !== previousRings[index].id || ring.radius !== previousRings[index].radius
      || ring.belt?.kind !== previousRings[index].belt?.kind
      || ring.belt?.width !== previousRings[index].belt?.width
      || ring.belt?.density !== previousRings[index].belt?.density
      || ring.belt?.period !== previousRings[index].belt?.period
      || ring.belt?.clockwise !== previousRings[index].belt?.clockwise);
    const changes = changedRings ? { orbits } : {};
    if (!attachment.value) return previous ? { ...changes, orbit: null } : changes;
    const [centerId, orbitId] = JSON.parse(attachment.value);
    const link = {
      centerId, orbitId,
      angle: Number(angle.value),
      period: speed.hidden ? 0 : Number(period.value),
      clockwise: speed.hidden ? previous?.clockwise ?? true : motion.value === "clockwise"
    };
    const unchanged = previous && Object.entries(link).every(([key, value]) => previous[key as keyof GalaxyOrbitAttachment] === value);
    return unchanged ? changes : { ...changes, orbit: { ...link, epoch: time() } };
  };
}
