import test from "node:test";
import assert from "node:assert/strict";
import { createGalaxyMapViewClass } from "../src/view-app.ts";

globalThis.HTMLElement = class {};
globalThis.window = { innerHeight: 1000 };
globalThis.ResizeObserver = class {
  constructor(callback) { this.callback = callback; }
  observe() {}
  disconnect() {}
};
globalThis.foundry = { applications: { api: {
  ApplicationV2: class {
    _attachPartListeners() {}
    _onRender() {}
    async close() { this.element = null; }
  },
  HandlebarsApplicationMixin: Base => Base
} } };

const View = createGalaxyMapViewClass({ clearMapView() {} });

test("dragging either endpoint keeps the route and hit area attached without moving stops", () => {
  const line = () => ({ points:"10,20 31,44 81,79", getAttribute(key){return this[key]}, setAttribute(key,v){this[key]=v} });
  const a = line(), hit = line(), b = line();
  View.prototype._updateConnectedRoutes([a,hit],[b],54,65);
  assert.equal(a.points,"54,65 31,44 81,79");
  assert.equal(hit.points,a.points);
  assert.equal(b.points,"10,20 31,44 54,65");
});

function fixture({ cached = true, custom = true } = {}) {
  const positions = [];
  const loads = [];
  const frame = { getBoundingClientRect: () => ({ width: 900, height: 600 }) };
  const stage = {
    dataset: {}, isConnected: false,
    matches: selector => selector === ".gmf-map-stage",
    closest: () => frame,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 400 }),
    addEventListener() {}
  };
  const background = {
    naturalWidth: cached ? 1600 : 0, naturalHeight: cached ? 400 : 0,
    dataset: {}, addEventListener: (type, fn) => { if (type === "load") loads.push(fn); }
  };
  const viewport = {
    style: { setProperty() {} },
    querySelectorAll: () => [],
    querySelector: selector => custom && selector === ".gmf-map-background" ? background : null
  };
  const html = {
    matches: () => false,
    contains: node => node === stage,
    querySelector: selector => selector.includes(".gmf-map-stage") ? stage
      : selector === ".gmf-map-viewport" ? viewport : null,
    querySelectorAll: () => []
  };
  const app = Object.create(View.prototype);
  Object.assign(app, {
    element: null, zoom: 1, panX: 0, panY: 0,
    _viewportStage: null, _viewportResizeObserver: null, _baseWindowHeight: null,
    _attachPlanetListeners() {}, _attachCreationPanel() {},
    _mountBountyIntelCallout() {}, _disposePlanetRenderer() {}, _hideContextMenu() {},
    setPosition(position) {
      assert.ok(this.element, "Foundry requires an application element for setPosition");
      positions.push(position);
    }
  });
  const mount = () => {
    app._attachPartListeners("main", html, {});
    app.element = html;
    stage.isConnected = true;
    app._onRender({}, {});
  };
  return { app, html, stage, background, viewport, positions, loads, mount };
}

test("cached backgrounds size only after the application window is mounted", () => {
  const f = fixture();
  f.app._attachPartListeners("main", f.html, {});
  assert.deepEqual(f.positions, []);
  f.mount();
  assert.deepEqual(f.positions, [{ height: 440 }]);
  assert.equal(f.viewport.style.width, "800px");
  assert.equal(f.viewport.style.height, "200px");
});

test("uncached backgrounds resize when their image finishes loading", () => {
  const f = fixture({ cached: false });
  f.mount();
  assert.deepEqual(f.positions, []);
  f.background.naturalWidth = 1600;
  f.background.naturalHeight = 400;
  f.loads[0]();
  assert.deepEqual(f.positions, [{ height: 440 }]);
});

test("an enabled grid holds the authored aspect before and after the background loads", () => {
  const f = fixture({ cached: false });
  f.viewport.dataset = { hexAspect: "2.5" };
  f.mount();
  assert.equal(f.viewport.style.width, "800px");
  assert.equal(f.viewport.style.height, "320px");
  f.background.naturalWidth = 1600;
  f.background.naturalHeight = 400;
  f.loads[0]();
  assert.equal(f.viewport.style.width, "800px");
  assert.equal(f.viewport.style.height, "320px");
});

test("late image and resize callbacks are harmless after close and the view can reopen", async () => {
  const f = fixture({ cached: false });
  f.mount();
  const resize = f.app._viewportResizeObserver.callback;
  await f.app.close();
  f.background.naturalWidth = 1600;
  f.background.naturalHeight = 400;
  f.loads[0]();
  resize();
  assert.deepEqual(f.positions, []);
  f.mount();
  assert.deepEqual(f.positions, [{ height: 440 }]);
});

test("callbacks from replaced parts cannot resize the current window", () => {
  const f = fixture({ cached: false });
  f.mount();
  const resize = f.app._viewportResizeObserver.callback;
  f.app._viewportStage = {};
  f.background.naturalWidth = 1600;
  f.background.naturalHeight = 400;
  f.loads[0]();
  resize();
  assert.deepEqual(f.positions, []);
});

test("wheel zoom keeps its pointer anchor and leaves background sizing to resize and load callbacks", () => {
  const f = fixture({ custom: true });
  f.mount();
  const resizeCalls = f.positions.length;
  f.app._onWheelZoom({clientX:400,clientY:200,deltaY:-300,preventDefault(){}}, f.html);
  assert.ok(f.app.zoom > 1);
  assert.equal(f.positions.length,resizeCalls);
  assert.ok(Math.abs((400-f.app.panX)/f.app.zoom-400)<1e-8);
  assert.ok(Math.abs((200-f.app.panY)/f.app.zoom-100)<1e-8);
  assert.match(f.viewport.style.transform,/scale\(/);
});

test("standard backgrounds keep the stage dimensions without resizing the window", () => {
  const f = fixture({ custom: false });
  f.mount();
  assert.deepEqual(f.positions, []);
  assert.equal(f.viewport.style.width, "800px");
  assert.equal(f.viewport.style.height, "400px");
});

test("edge markers can be moved inside the stage at fit and enlarged zoom",()=>{
  for (const custom of [true,false]) {
    const f=fixture({custom});
    f.mount();
    assert.equal(f.app.panY,custom ? 100 : 0);
    for(const zoom of [1,3]) {
      f.app.zoom=zoom;
      for(const sign of [-1,1]) {
        f.app.panX=f.app.panY=sign*10000;
        f.app._applyViewportTransform(f.html);
        assert.equal(f.app.panX,sign>0 ? 88 : 800-800*zoom-88);
        const spare=400-(custom ? 200 : 400)*zoom;
        assert.equal(f.app.panY,(spare>0 ? spare/2 : sign>0 ? 0 : spare)+sign*88);
      }
    }
  }
});
