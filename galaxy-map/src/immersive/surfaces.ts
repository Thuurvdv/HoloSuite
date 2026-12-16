import * as T from "three";

// Keep the shared texture, finish and lighting pipeline. Add the limb in
// linear light, before Three applies tone mapping and output conversion.
export function lightSurface(mat: T.MeshStandardMaterial, star:boolean, color:string, atmosphere:boolean) {
  if (star) {
    mat.emissive.set(color);
    mat.emissiveIntensity = .12;
  }
  if (!star && !atmosphere) return;
  mat.customProgramCacheKey = () => star ? "gmf-stellar" : "gmf-limb";
  mat.onBeforeCompile = shader => {
    const light = star
      ? "outgoingLight = totalEmissiveRadiance + diffuseColor.rgb * (1.22 - .52 * limb);"
      : "outgoingLight += vec3(.16,.47,.86) * (pow(limb, 3.) * .45 + pow(limb, 9.));";
    shader.fragmentShader = shader.fragmentShader.replace("#include <opaque_fragment>", `
      float limb = 1. - saturate(dot(normal, normalize(vViewPosition)));
      ${light}
      #include <opaque_fragment>`);
  };
}

export function ringMaterial(color:string) {
  const mat = new T.MeshBasicMaterial({color,side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true});
  mat.onBeforeCompile = shader => {
    shader.vertexShader = "varying float radial;\n"+shader.vertexShader.replace("#include <begin_vertex>",
      "#include <begin_vertex>\n radial = (length(position.xy)-1.19)/.5;");
    shader.fragmentShader = "varying float radial;\n"+shader.fragmentShader.replace("#include <opaque_fragment>",`
      float band = .38 + .13*cos(radial*56.) + .09*sin(radial*127.);
      float gap = smoothstep(.018,.035,abs(radial-.72));
      diffuseColor.a *= band * gap * smoothstep(0.,.12,radial) * (1.-smoothstep(.88,1.,radial));
      #include <opaque_fragment>`);
  };
  return mat;
}

// A single indexed draw per station batch, including hub, spokes and arrays.
export function stationGeometry() {
  const positions:number[] = [];
  const colors:number[] = [];
  function part(geometry:T.BufferGeometry, color:string) {
    const attr=geometry.attributes.position;
    const tint=new T.Color(color);
    for(let i=0;i<(geometry.index?.count ?? attr.count);i++) {
      const j=geometry.index?.getX(i) ?? i;
      positions.push(attr.getX(j),attr.getY(j),attr.getZ(j));
      colors.push(tint.r,tint.g,tint.b);
    }
    geometry.dispose();
  }
  part(new T.TorusGeometry(.68,.085,8,48).rotateX(Math.PI/2),"#a2b3c6");
  part(new T.CylinderGeometry(.21,.17,1.25,8),"#74889d");
  for (const sign of [-1,1]) {
    part(new T.BoxGeometry(.52,.09,.11).translate(sign*.43,0,0),"#eef2ff");
    part(new T.BoxGeometry(.36,.055,.86).translate(sign*.93,0,0),"#389fbf");
    part(new T.CylinderGeometry(.235,.235,.09,8).translate(0,sign*.46,0),"#50eeff");
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute("position",new T.Float32BufferAttribute(positions,3));
  geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  return geo;
}
