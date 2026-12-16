import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

type Extent = { x: number; y: number; z: number; radius?: number };
const direction = new T.Vector3(0, .74, 1).normalize();
const tangent = Math.tan(21 * Math.PI / 180);

export function cameraRig(canvas: HTMLCanvasElement, invalidate: () => void) {
  const perspective = new T.PerspectiveCamera(42, 1, .05, 50000);
  let aspect = 1, viewport = 1, pristine = true;
  let points: Extent[] = [];
  const controls = new OrbitControls(perspective, canvas);
  let pausedAt: number | undefined;
  let following = false;
  let zoomFactor = 1;
  let tween: { start: number; from: T.Vector3; to: T.Vector3; distance: number; radius: number } | null = null;
  const camera = () => perspective;
  function cancel() {
    following = false;
    tween = null;
    zoomFactor = 1;
  }
  let anchor: T.Vector3 | undefined;
  controls.screenSpacePanning = true;
  controls.minDistance = 2;
  controls.maxDistance = 20000;
  controls.addEventListener("change", () => {
    if (following && !tween && anchor && controls.target.distanceToSquared(anchor) > .0001) following=false;
    invalidate();
  });
  controls.addEventListener("start", () => { pristine = false; tween = null; });
  function setPaused(paused: boolean) {
    controls.enabled = !paused;
    if (paused) pausedAt ??= performance.now();
    else if (pausedAt !== undefined) {
      if (tween) tween.start += performance.now() - pausedAt;
      pausedAt = undefined;
    }
  }
  function home() {
    cancel();
    pristine = true;
    const bounds = new T.Box3();
    const v = new T.Vector3();
    for (const p of points) {
      bounds.expandByPoint(v.copy(p).addScalar(p.radius ?? 0));
      bounds.expandByPoint(v.copy(p).subScalar(p.radius ?? 0));
    }
    if (bounds.isEmpty()) {
      bounds.expandByPoint(v.set(50*aspect,0,50));
      bounds.expandByPoint(v.negate());
    }
    const center = bounds.getCenter(controls.target);
    const half = bounds.getSize(v).multiplyScalar(.5);
    const depth = half.z*direction.z + half.y*direction.y;
    const vertical = half.y*direction.z + half.z*direction.y;
    const distance = depth + 1.35 * Math.max(11, vertical, half.x/viewport) / tangent;
    perspective.position.copy(center).addScaledVector(direction, distance);
    perspective.updateProjectionMatrix();
    controls.update();
    invalidate();
  }
  function resize(width: number, height: number, ratio: number) {
    viewport = width / height;
    aspect = ratio;
    perspective.aspect = viewport;
    perspective.updateProjectionMatrix();
    if (pristine) home();
    invalidate();
  }
  function focus(point: Extent, instant: boolean, follow = false) {
    cancel();
    following = follow;
    pristine = false;
    anchor = new T.Vector3().copy(point);
    tween = { start: performance.now() - (instant ? 430 : 0), from: controls.target.clone(),
      to: anchor, distance: controls.getDistance(), radius: Math.max(.6, point.radius ?? 2) };
    invalidate();
  }
  function zoom(factor: number) {
    pristine = false;
    tween = null;
    zoomFactor = T.MathUtils.clamp(zoomFactor*factor, .1, 10);
    invalidate();
  }
  function wheel(event: WheelEvent) {
    if (!controls.enabled) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    zoom(Math.exp(T.MathUtils.clamp(event.deltaY*(event.deltaMode ? .05 : .0016), -.45, .45)));
  }
  function tick(target?: Extent, instant = false) {
    if (!controls.enabled) return false;
    if (following && target) anchor?.copy(target);
    const offset = camera().position.clone().sub(controls.target);
    if (tween) {
      const { start, from, to, distance, radius } = tween;
      const t = Math.min(1, (performance.now() - start) / 420);
      const f = 1 - (1 - t) ** 3;
      controls.target.lerpVectors(from, to, f);
      offset.setLength(distance + (radius*11 - distance)*f);
      if (t === 1) tween = null;
    } else if (following && anchor) controls.target.copy(anchor);
    else if (zoomFactor === 1) return false;
    const step = instant || Math.abs(zoomFactor-1)<.002 ? zoomFactor : Math.pow(zoomFactor,.24);
    zoomFactor /= step;
    offset.multiplyScalar(step);
    camera().position.copy(controls.target).add(offset);
    camera().updateProjectionMatrix();
    controls.update();
    return !!tween || zoomFactor !== 1;
  }
  canvas.addEventListener("wheel",wheel,{capture:true, passive:false});
  home();
  return { camera, home, setPaused, resize, focus, tick, zoom, cancel,
    get following() { return following; },
    frame(extents: Extent[]) { points = extents; if (pristine) home(); },
    snapshot: () => ({ position: camera().position.clone(), target: controls.target.clone(), pristine }),
    restore(state: any) {
      cancel();
      if (state.pristine) return home();
      pristine = false;
      controls.target.copy(state.target);
      camera().position.copy(state.position);
      camera().updateProjectionMatrix();
      controls.update();
      invalidate();
    },
    dispose() { canvas.removeEventListener("wheel",wheel,true); controls.dispose(); }
  };
}
