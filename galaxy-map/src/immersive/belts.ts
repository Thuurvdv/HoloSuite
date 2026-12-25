import * as T from "three";
import { beltColor, beltParticles } from "../orbit-belts";
import type { Chart } from "./chart";
import type { SpatialPoint } from "./projection";
import { orbitAngle, orbitRadii } from "../orbits";

export function beltMeshes(scene: T.Scene) {
  const rock = new T.IcosahedronGeometry(1, 0);
  const debris = new T.BoxGeometry(1.6, 0.45, 0.8);
  const material = new T.MeshBasicMaterial();
  const transform = new T.Object3D();
  let belts: {
    centerId: string;
    settings: NonNullable<Chart["layout"]["rings"][number]["belt"]>;
    radius: number;
    particles: ReturnType<typeof beltParticles>;
    mesh: T.InstancedMesh;
    aspect?: number;
  }[] = [];

  function clear() {
    for (const { mesh } of belts) {
      scene.remove(mesh);
      mesh.dispose();
    }
    belts = [];
  }

  return {
    sync(data: Chart | null) {
      clear();
      for (const ring of data?.layout.rings ?? []) {
        if (!ring.belt) continue;
        const particles = beltParticles(ring);
        const mesh = new T.InstancedMesh(ring.belt.kind === "asteroids" ? rock : debris, material, particles.length);
        const color = new T.Color(beltColor(ring.belt.kind));
        particles.forEach((particle, i) => mesh.setColorAt(i, color.clone().multiplyScalar(0.65 + particle.size)));
        mesh.frustumCulled = false;
        mesh.visible = false;
        scene.add(mesh);
        belts.push({ centerId: ring.centerId, settings: ring.belt, radius: ring.radius + ring.belt.width / 2, particles, mesh });
      }
    },
    update(positions: Map<string, SpatialPoint>, aspect: number,
      world: (point: SpatialPoint) => { x: number; y: number; z: number }, visible: boolean,
      time: number, motion: boolean) {
      const scale = Math.min(1, aspect);
      for (const belt of belts) {
        const { centerId, particles, mesh, settings } = belt;
        const center = positions.get(centerId);
        mesh.visible = visible && !!center;
        if (!mesh.visible || !center) continue;
        const point = world(center);
        mesh.position.set(point.x, point.y, point.z);
        mesh.rotation.y = -T.MathUtils.degToRad(orbitAngle(settings, time, motion));
        if (belt.aspect === aspect) continue;
        belt.aspect = aspect;
        particles.forEach((particle, i) => {
          transform.position.set(particle.x * scale, particle.height, particle.y * scale);
          transform.rotation.set(particle.angle * 2, particle.angle, particle.angle / 2);
          transform.scale.set(particle.size, particle.size * 0.8, particle.size);
          transform.updateMatrix();
          mesh.setMatrixAt(i, transform.matrix);
        });
        mesh.instanceMatrix.needsUpdate = true;
      }
    },
    bounds(positions: Map<string, SpatialPoint>, aspect: number,
      world: (point: SpatialPoint) => { x: number; y: number; z: number }) {
      return belts.flatMap(({ centerId, radius, mesh }) => {
        const center = positions.get(centerId);
        if (!mesh.visible || !center) return [];
        const axes = orbitRadii(radius, aspect);
        return [
          world({ ...center, x: center.x - axes.x, y: center.y - axes.y }),
          world({ ...center, x: center.x + axes.x, y: center.y + axes.y })
        ];
      });
    },
    dispose() {
      clear();
      rock.dispose();
      debris.dispose();
      material.dispose();
    }
  };
}
