// Shared uniforms + a patch applied to every material: height fog, sun in-scatter, city glow, wetness, camera cut-out.
import { THREE, normalFromHeight, dataTex, fbm, vnoise, RNG } from './util.js';
export const U = {
  uTime: { value: 0 }, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color() },
  uFogCol: { value: new THREE.Color() }, uFogSun: { value: new THREE.Color() }, uFogDen: { value: .001 }, uFogH: { value: 90 },
  uGlow: { value: new THREE.Color() }, uGlowH: { value: 14 }, uNight: { value: 0 }, uWet: { value: 0 }, uRain: { value: 0 }, uFlash: { value: 0 },
  uPl: { value: new THREE.Vector3() }, uL: { value: 1.4 }, uCut: { value: 1 }, uCutR: { value: .5 }, uWind: { value: .4 }, uBlk: { value: 0 }, uBA: { value: new THREE.Vector3() }, uBB: { value: new THREE.Vector3(0, 0, 1) }, uBL: { value: new THREE.Vector4(0, 0, 0, 0) },
};
{ // noise texture: r fbm, g fine, b voronoi-ish, a mid
  const r = RNG(5), pts = []; for (let i = 0; i < 64; i++) pts.push([r(), r()]);
  U.uNoise = { value: dataTex(256, (u, v, o) => {
    o[0] = fbm(u * 6, v * 6, 5, 6); o[1] = fbm(u * 40, v * 40, 2, 40);
    let a = 9, b = 9; for (const [x, y] of pts) { let dx = Math.abs(u - x), dy = Math.abs(v - y); if (dx > .5) dx = 1 - dx; if (dy > .5) dy = 1 - dy; const d = Math.sqrt(dx * dx + dy * dy); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
    o[2] = Math.min(1, (b - a) * 14); o[3] = fbm(u * 14 + 3, v * 14 + 7, 3, 14);
  }) };
}
export const GLSL_U = `
uniform float uTime,uFogDen,uFogH,uGlowH,uNight,uWet,uRain,uFlash,uL,uCut,uCutR,uWind,uBlk;
uniform vec4 uBL; uniform vec3 uBA,uBB,uSunDir,uSunCol,uFogCol,uFogSun,uGlow,uPl; uniform sampler2D uNoise;
`;
export const GLSL_FN = `
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
vec3 applyFog(vec3 c, vec3 wp, vec3 cam){
  vec3 v=wp-cam; float d=length(v); v/=max(d,1e-4);
  float a=v.y/uFogH; float k=abs(a)<1e-5? d : (1.-exp(-d*a))/a;
  float f=1.-exp(-uFogDen*k*exp(-max(cam.y,0.)/uFogH));
  float s=pow(max(dot(v,uSunDir),0.),6.);
  vec3 fc=uFogCol+uFogSun*s; fc+=uFlash*vec3(.35,.4,.55);
  return mix(c,fc,clamp(f,0.,1.));
}
float bayer(vec2 p){p=mod(floor(p),4.);float a=mod(p.x+p.y*2.,4.);return fract((a*4.+mod(p.y*2.+p.x*3.,4.))/16.+.03);}
`;
THREE.ShaderChunk.fog_vertex = ''; THREE.ShaderChunk.fog_pars_vertex = ''; THREE.ShaderChunk.fog_pars_fragment = ''; THREE.ShaderChunk.fog_fragment = '';
let pid = 0;
// opts: vPars,vBegin(after begin_vertex),vNormal,fPars,fColor(after color_fragment),fRough,fNormal,fEmis,fEnd(before opaque),cut
export function patch(mat, o = {}) {
  const key = 'p' + (o.key ?? pid++);
  mat.customProgramCacheKey = () => key;
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, o.uniforms || {});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;\n' + GLSL_U + GLSL_FN + (o.vPars || ''))
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + (o.vNormal || ''))
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (o.vBegin || ''))
      .replace('#include <project_vertex>', `
        vec4 wp_=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          wp_=instanceMatrix*wp_;
        #endif
        wp_=modelMatrix*wp_; ${o.vWorld || ''} vWP=wp_.xyz; vec4 mvPosition=viewMatrix*wp_; gl_Position=projectionMatrix*mvPosition; ${o.vEnd || ''}`)
      .replace('#include <worldpos_vertex>', '#if defined(USE_ENVMAP)||defined(DISTANCE)||defined(USE_SHADOWMAP)||defined(USE_TRANSMISSION)||NUM_SPOT_LIGHT_COORDS>0\n vec4 worldPosition=wp_;\n#endif')
      .replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\n vWN=inverseTransformDirection(transformedNormal,viewMatrix);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;\n' + GLSL_U + GLSL_FN + (o.fPars || ''))
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + (o.cut === false ? '' : `
        if(uCut>.5){ vec3 ab=uPl-cameraPosition; float t=dot(vWP-cameraPosition,ab)/dot(ab,ab);
          if(t<.93){ float dd=length(vWP-(cameraPosition+ab*clamp(t,0.,1.)))/uCutR; float th=smoothstep(.55,1.1,dd); if(th<.99&&bayer(gl_FragCoord.xy)>=th) discard; } }`))
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + (o.fColor || ''))
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n{float w_=uWet*(.35+.65*clamp(vWN.y,0.,1.)); roughnessFactor=mix(roughnessFactor,min(roughnessFactor,.32),w_); diffuseColor.rgb*=1.-.28*w_;}\n' + (o.fRough || ''))
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n' + (o.fMetal || ''))
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (o.fNormal || ''))
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + (o.fEmis || ''))
      .replace('#include <opaque_fragment>', `
        outgoingLight+=diffuseColor.rgb*uGlow*(exp(-max(vWP.y,0.)/uGlowH)*(.75-.25*vWN.y)+.06);
        outgoingLight+=diffuseColor.rgb*uFlash*vec3(.7,.8,1.)*(.5+.5*vWN.y);
        if(uBL.w>0.){ vec3 ab_=uBB-uBA; vec3 q_=uBA+ab_*clamp(dot(vWP-uBA,ab_)/max(dot(ab_,ab_),1e-3),0.,1.)-vWP; float d2_=dot(q_,q_)/(uBL.w*uBL.w); float nl_=.30+.70*max(dot(q_,vWN)/max(length(q_),1e-3),0.); float ff_=1./(1.+7.*d2_); outgoingLight+=diffuseColor.rgb*uBL.rgb*nl_*ff_*ff_*2.2; }
        ${o.fEnd || ''}
        outgoingLight=applyFog(outgoingLight,vWP,cameraPosition);
        #include <opaque_fragment>`);
    if (o.post) o.post(s);
    mat.userData.shader = s;
  };
  return mat;
}
export function std(params, o) { return patch(new THREE.MeshStandardMaterial({ roughness: .85, metalness: 0, ...params }), o); }
// Depth material for things whose vertices are moved in the shader
export function depthMat(o) {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U, o.uniforms || {}); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + GLSL_U + GLSL_FN + (o.vPars || '')).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (o.vBegin || '')); };
  m.customProgramCacheKey = () => 'd' + (o.key ?? '');
  return m;
}
export function qset(key, val) { U[key].value = val; }
