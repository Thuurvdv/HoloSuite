import { lightSurface, ringMaterial, stationGeometry } from "./surfaces";
import { bodyRadius } from "./spatial";
import * as T from "three";
import { bodyGeometry, bodyMaterial, createAppearanceGlow } from "../planet-renderer";
import { getPlanetAppearance } from "../planet-presets";
import type { Chart } from "./chart";
import type { Point } from "../hex-grid";

// The scene owns meshes. Geometry and surfaces are shared by appearance,
// while texture lifetime belongs to the host's URL cache.
export function bodies(scene: T.Scene, accent: string) {
  const geometries = new Map<string,T.BufferGeometry>();
  const materials = new Map<string,T.Material>();
  const entries = new Map<string,{group:T.Group; key:string; path:string; color:string; mesh:T.Mesh}>();
  const batches = new Map<string,T.InstancedMesh>();
  function batchOpaqueBodies() {
    const groups = new Map<string,string[]>();
    for (const [id,{mesh,key}] of entries) {
      if (mesh.material.transparent) continue;
      if (!groups.has(key)) groups.set(key,[]);
      groups.get(key)!.push(id);
    }
    for (const [key,batch] of batches) {
      if (groups.get(key)?.length === batch.count) continue;
      scene.remove(batch);
      batch.dispose();
      batches.delete(key);
    }
    for (const [key,ids] of groups) {
      const first = entries.get(ids[0])!.mesh;
      if (ids.length > 1 && !batches.has(key)) {
        const batch = new T.InstancedMesh(first.geometry,first.material,ids.length);
        batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
        batches.set(key,batch);
        scene.add(batch);
      }
      ids.forEach((id,index)=>{
        const mesh = entries.get(id)!.mesh;
        mesh.visible = ids.length === 1;
        mesh.userData.index = index;
      });
    }
  }
  const glows = new Map<string,ReturnType<typeof createAppearanceGlow>>();
  const ambient = new T.AmbientLight(0xdce9ff,2.1);
  const fill = new T.DirectionalLight(0xfff7e7,2.65);
  fill.position.set(-2,4,3);
  const lights = Array.from({length:3},()=>new T.PointLight(0xffffff,0,85,2));
  scene.add(ambient,fill,...lights);
  const stars: string[] = [];
  function sync(data: Chart | null, hologram: boolean) {
    const keep = new Set<string>();
    const used = new Set<string>();
    stars.length = 0;
    for (const m of data?.systemId ? data.markers : []) {
      if (m.obscured) continue;
      const star = m.kind === "star";
      const appearance = getPlanetAppearance(m);
      if (star && stars.length < lights.length) {
        lights[stars.length].color.set(appearance?.color || m.iconColor || "#ffe2a4");
        stars.push(m.id);
      }
      if (!appearance || (["other","anomaly"].includes(m.kind) && appearance.preset==="ice")) continue;
      const station = m.kind==="station" && appearance.preset==="ice" && appearance.shape==="sphere";
      const { shape, texture, color, preset } = station
        ? {...appearance,shape:"station",texture:null,color:"#ffffff"} : appearance;
      const finish = hologram ? "holographic" : appearance.finish;
      const key = JSON.stringify([shape,texture,color,preset,finish,star,m.kind,m.iconStyle,hologram]);
      keep.add(m.id);
      used.add(key);
      const old = entries.get(m.id);
      if (m.iconStyle==="ringed") used.add(hologram ? "ring-holo" : "ring");
      if (old?.key === key) continue;
      if (old) scene.remove(old.group);
      const group = new T.Group();
      if (!geometries.has(shape)) geometries.set(shape,station ? stationGeometry() : bodyGeometry(shape,true));
      if (!materials.has(key)) {
        const mat = bodyMaterial(shape,finish);
        if (station) mat.vertexColors=true;
        if (mat.isMeshStandardMaterial && preset!=="black-hole")
          lightSurface(mat,star,color,shape==="sphere" && m.kind!=="moon");
        materials.set(key,mat);
      }
      const mesh = new T.Mesh(geometries.get(shape),materials.get(key));
      mesh.rotation.y=.5;
      group.add(mesh);
      if (m.iconStyle === "ringed") {
        if (!geometries.has("ring")) geometries.set("ring",new T.RingGeometry(1.19,1.69,128));
        const band = hologram ? "ring-holo" : "ring";
        if (!materials.has(band)) materials.set(band,ringMaterial(hologram ? accent : "#eee1cb"));
        const ring = new T.Mesh(geometries.get("ring"),materials.get(band));
        ring.rotation.x=-Math.PI/2;
        group.add(ring);
      }
      const glow = star && preset!=="black-hole" ? "sun" : preset;
      if (glow==="sun" || glow==="black-hole") {
        if (!glows.has(glow)) glows.set(glow,createAppearanceGlow(glow));
        const sprite=glows.get(glow)!.sprite.clone();
        if (glow==="sun") {
          sprite.material.blending=T.AdditiveBlending;
          sprite.position.set(0,0,0);
        }
        group.add(sprite);
      }
      scene.add(group);
      entries.set(m.id,{group,key,path:texture || "",color:hologram ? accent : color,mesh});
    }
    for (const [id,entry] of entries) if (!keep.has(id)) {
      scene.remove(entry.group);
      entries.delete(id);
    }
    for (const [key,material] of materials) if (!used.has(key)) {
      material.dispose();
      materials.delete(key);
    }
    batchOpaqueBodies();
    lights.forEach((light,i)=>{ light.intensity = stars[i] ? 330 : 0; });
    return [...entries.values()].map(entry=>entry.path);
  }
  function update(data: Chart, positions: Map<string,Point>, world: (p:Point)=>any,
    camera: any, height: number, texture: (path:string)=>any, sizes: Map<string,number>, time:number) {
    let spinning=false;
    sizes.clear();
    camera.updateMatrixWorld();
    const view = new T.Vector3();
    const viewMatrix = new T.Matrix4();
    const scale = height*.5*camera.projectionMatrix.elements[5];
    for (const m of data.markers) {
      const entry = entries.get(m.id);
      if (!entry) continue;
      const {group,mesh,path,color} = entry;
      group.position.copy(world(positions.get(m.id)!));
      const depth = -view.copy(group.position).applyMatrix4(camera.matrixWorldInverse).z;
      const pixels = scale / Math.max(.01,depth);
      const radius = Math.max(7/pixels,bodyRadius(m));
      group.scale.setScalar(radius);
      group.rotation.z = T.MathUtils.degToRad(m.axialTilt);
      mesh.rotation.y = .5 + T.MathUtils.degToRad((time*.001*m.rotationSpeed)%360);
      if (m.rotationSpeed && depth>0) {
        view.applyMatrix4(camera.projectionMatrix);
        const margin = 2*radius*pixels/height;
        if (Math.abs(view.x)<=1+margin*camera.projectionMatrix.elements[0]/camera.projectionMatrix.elements[5]
          && Math.abs(view.y)<=1+margin) spinning=true;
      }
      sizes.set(m.id,radius*pixels);
      const batch = batches.get(entry.key);
      if (batch) {
        group.updateMatrix();
        mesh.updateMatrix();
        batch.setMatrixAt(mesh.userData.index,viewMatrix.multiplyMatrices(group.matrix,mesh.matrix));
      }
      const mat = mesh.material as T.MeshBasicMaterial;
      const map = texture(path) ?? null;
      if (mat.map !== map) { mat.map = map; mat.needsUpdate = true; }
      mat.color.set(map ? "#ffffff" : color);
    }
    for (const batch of batches.values()) {
      batch.instanceMatrix.needsUpdate = true;
      batch.computeBoundingSphere();
    }
    stars.forEach((id,i)=>lights[i].position.copy(world(positions.get(id)!)));
    return spinning;
  }
  function dispose() {
    batches.forEach(batch=>batch.dispose());
    geometries.forEach(g=>g.dispose());
    materials.forEach(m=>m.dispose());
    glows.forEach(g=>{g?.texture.dispose(); g?.material.dispose();});
    lights.forEach(l=>l.dispose());
  }
  return {sync,update,dispose};
}
