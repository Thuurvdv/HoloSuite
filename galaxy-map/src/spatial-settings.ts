// Display settings live on the chart or marker. Navigation never reads these fields.
function bounded(input: unknown, fallback: number, min: number, max: number) {
  const value = input === "" || input == null ? NaN : Number(input);
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
}

export function markerSettings(source: any = {}) {
  return {
    elevation: bounded(source.elevation, 0, -200, 200),
    scale3d: bounded(source.scale3d, 1, .1, 12)
  };
}

export function locationSettings(source: any = {}) {
  return {
    ...markerSettings(source),
    inclination: bounded(source.inclination, 0, -90, 90),
    axialTilt: bounded(source.axialTilt, 0, -180, 180),
    rotationSpeed: bounded(source.rotationSpeed, 1.5, -90, 90)
  };
}

export function environmentSettings(source: any = {}, system = false) {
  const optional = (key: string, value: number) =>
    system && (source[key] == null || source[key] === "") ? null : value;
  return {
    skyImage: typeof source.skyImage === "string" ? source.skyImage.trim().replace(/^modules\/galaxy-map\/assets\/space-panorama\.png$/, DEFAULT_SKY) : "",
    skyBrightness: optional("skyBrightness", bounded(source.skyBrightness, 70, 0, 200)),
    territoryThickness: optional("territoryThickness", bounded(source.territoryThickness, 9, 1, 100))
  };
}

export const DEFAULT_SKY = "modules/galaxy-map/assets/space-panorama.webp";

export function environment(map: any, system?: any) {
  return {
    panorama: system?.skyImage || map.skyImage || DEFAULT_SKY,
    brightness: (system?.skyBrightness ?? map.skyBrightness ?? 70) / 100,
    thickness: system?.territoryThickness ?? map.territoryThickness ?? 9
  };
}
