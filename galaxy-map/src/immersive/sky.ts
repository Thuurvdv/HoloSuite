import * as T from "three";

// Sample the celestial sphere by view direction only.
export function sky(scene: T.Scene) {
  const uniforms = {
    panorama: { value: null as T.Texture | null },
    brightness: { value: 1 },
    viewAspect: { value: 1 },
    bundled: { value:false }
  };
  const material = new T.ShaderMaterial({
    uniforms, depthTest: false, depthWrite: false,
    vertexShader: `
      varying vec2 screen;
      void main() {
        screen = position.xy;
        gl_Position = vec4(screen, 1., 1.);
      }`,
    fragmentShader: `
      uniform bool bundled;
      uniform sampler2D panorama;
      uniform float brightness, viewAspect;
      varying vec2 screen;
      void main() {
        vec3 ray = normalize(vec3(screen * vec2(viewAspect, 1.) * (bundled ? .82 : .383864), -1.));
        vec3 direction = ray * mat3(viewMatrix);
        if (bundled) direction.yz = mat2(.8660254,.5,-.5,.8660254)*direction.yz;
        vec2 uv = vec2(atan(direction.z, direction.x) * 0.15915494 + .5,
                       asin(clamp(direction.y, -1., 1.)) * 0.31830989 + .5);
        vec3 space = texture2D(panorama, uv).rgb;
        gl_FragColor = vec4(space * brightness, 1.);
        #include <colorspace_fragment>
      }`
  });
  const mesh = new T.Mesh(new T.PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -100;
  scene.add(mesh);
  return {
    update(texture: T.Texture | undefined, brightness: number, aspect: number, bundled:boolean) {
      uniforms.bundled.value = bundled;
      mesh.visible = !!texture;
      uniforms.panorama.value = texture ?? null;
      uniforms.brightness.value = brightness;
      uniforms.viewAspect.value = aspect;
    },
    dispose() { mesh.geometry.dispose(); material.dispose(); }
  };
}
