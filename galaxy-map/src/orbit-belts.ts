import type { GalaxyOrbit } from "./galaxy-types";

export function beltColor(kind: NonNullable<GalaxyOrbit["belt"]>["kind"]) {
  return kind === "debris" ? "#a4bfce" : "#b3a08d";
}

export function beltParticles(ring: GalaxyOrbit) {
  const { belt } = ring;
  if (!belt) return [];
  let seed = 0;
  for (const letter of ring.id) seed = (Math.imul(seed, 31) + letter.charCodeAt(0)) >>> 0;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const innerRadius = Math.max(0.1, ring.radius - belt.width / 2);
  const outerRadius = ring.radius + belt.width / 2;
  return Array.from({ length: belt.density }, (_, index) => {
    const angle = (index + random()) / belt.density * Math.PI * 2;
    const radius = innerRadius + random() * (outerRadius - innerRadius);
    return {
      x: radius * Math.cos(angle), y: radius * Math.sin(angle),
      height: (random() - 0.5) * Math.min(1.5, belt.width * 0.25),
      size: 0.10 + random() * 0.27, angle: random() * Math.PI * 2
    };
  });
}
