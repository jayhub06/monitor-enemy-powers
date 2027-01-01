// Shared uniforms + a patch applied to every material: height fog, sun in-scatter, city glow, wetness, camera cut-out.
import { THREE, normalFromHeight, dataTex, fbm, vnoise, RNG } from './util.js';
export const U = {
  uTime: { value: 0 }, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color() },
  uFogCol: { value: new THREE.Color() }, uFogSun: { value: new THREE.Color() }, uFogDen: { value: .001 }, uFogH: { value: 90 },
  uGlow: { value: new THREE.Color() }, uGlowH: { value: 14 }, uNight: { value: 0 }, uWet: { value: 0 }, uRain: { value: 0 }, uFlash: { value: 0 },
  uScar: { value: null }, uScM: { value: new THREE.Vector4(-295, -70, 2800, 0) }, uScarF: { value: null }, uUW: { value: 0 }, uUWD: { value: .01 }, uUWS: { value: 600 }, uUWT: { value: new THREE.Color(.05, .42, .50) }, uUWB: { value: new THREE.Color(.006, .05, .10) }, uPl: { value: new THREE.Vector3() }, uL: { value: 1.4 }, uCut: { value: 1 }, uCutR: { value: .5 }, uWind: { value: .4 }, uBlk: { value: 0 }, uBA: { value: new THREE.Vector3() }, uBB: { value: new THREE.Vector3(0, 0, 1) }, uBL: { value: new THREE.Vector4(0, 0, 0, 0) },
  uBd: { value: new THREE.Vector4(0, 0, 0, 0) }, uBe: { value: new THREE.Vector4(0, 0, 0, 0) }, uBf: { value: new THREE.Vector4(0, 0, 0, 0) }, uBg: { value: new THREE.Vector4(1, 0, 0, 0) }, uDry: { value: new THREE.Vector3() },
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
uniform vec4 uBL,uScM; uniform vec3 uBA,uBB,uSunDir,uSunCol,uFogCol,uFogSun,uGlow,uPl; uniform sampler2D uNoise,uScar,uScarF; uniform float uUW,uUWD,uUWS; uniform vec3 uUWT,uUWB;
`;
// the ground, and everything standing on it, going where it should not. uBd where and how big (w 0: off). uBe wave, pull, bulge (minus: dent), lean. uBf fold, twist, phase, height of the thing that pulls. uBg which way it folds, and from how far along
export const GLSL_BD = `
uniform vec4 uBd,uBe,uBf,uBg;
vec3 bend(vec3 p, out float sh){ sh=1.; if(uBd.w<=0.) return p; float R=uBd.w; vec3 q=p-uBd.xyz; float h=max(q.y,0.); float r=length(q.xz)+1e-3,u=r/R; vec2 d=q.xz/r;
  q.y+=uBe.z*R*exp(-u*u*2.6);
  if(abs(uBe.w)>.0005){ float k=uBe.w*exp(-(u-.9)*(u-.9)*1.4); q.xz+=(vec2(-d.y,d.x)*.9-d*.35)*h*k*(1.+.25*sin(uBf.z*9.+p.x*.02+p.z*.017)); q.y-=h*k*k*.4; }
  if(uBe.x>.0005){ float w=uBe.x*R*smoothstep(3.6,1.4,u)*smoothstep(.02,.35,u); float ph=u*7.5-uBf.z*5.; float sl=cos(ph)*7.5/R*w,c=1./sqrt(1.+sl*sl); q.y+=w*sin(ph)+h*(c-1.); q.xz-=d*h*sl*c; sh=clamp(1.-sl*1.1*(dot(d,uSunDir.xz)*.8+.45),.35,1.7); }
  if(uBe.y>.0005){ float me=smoothstep(.16,.55,distance(p,uPl)/max(uL,1.)); float k=uBe.y*me*smoothstep(2.7,.25,u); float a=uBf.y*k*k*2.2,c=cos(a),s=sin(a); q.xz=mat2(c,s,-s,c)*q.xz; float e=k*k; q.xz*=1.-e*.95; q.y=mix(q.y,uBf.w*R,e*.96)+h*e*(1.-e)*2.; sh*=1.-e*.35; }
  if(uBf.x>.0005){ float s0=uBg.z*R, s=dot(q.xz,uBg.xy)-s0; if(s>0.){ float rc=uBg.w*R/uBf.x, am=2.95*uBf.x, a=min(s/rc,am), o=max(0.,s-am*rc); float ca=cos(a),sa=sin(a); vec2 pl=q.xz-uBg.xy*(s+s0); float y=q.y; float ns=s0+sa*(rc-y)+ca*o, ny=rc-ca*(rc-y)+sa*o; q.xz=pl+uBg.xy*ns; q.y=ny; sh*=1.-.25*sa; } }
  return q+uBd.xyz; }
`;
export const GLSL_FN = `
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
vec3 uwCol(vec3 v, vec3 cam){ float dp=exp(-max(-1.6-cam.y,0.)/uUWS); float u=clamp(v.y*.5+.5,0.,1.); vec3 c=mix(uUWB,uUWT,pow(u,1.6))*mix(.10,1.,dp)+uUWT*pow(max(v.y,0.),2.)*.7*dp; return c*(1.-uNight*.72)*(1.+.6*pow(max(dot(v,uSunDir),0.),4.)*dp)+uFlash*.05; }
float caus(vec2 p,float s){ vec2 q=p/s; vec2 w=(texture2D(uNoise,q*.7+uTime*.006).ra-.5)*.16; float a=texture2D(uNoise,q*.8+w+vec2(uTime*.013,uTime*.008)).b,b=texture2D(uNoise,mat2(.8,.6,-.6,.8)*q*1.13-w-vec2(uTime*.011,-uTime*.009)).b; float x=1.-smoothstep(0.,.5,a),y=1.-smoothstep(0.,.5,b); return x*y*1.5+.18*(x+y)*(x+y)*.5; }
vec3 applyFog(vec3 c, vec3 wp, vec3 cam){
  vec3 v=wp-cam; float d=length(v); v/=max(d,1e-4);
  if(uUW>.5){ float dep=max(-1.6-wp.y,0.); float li=exp(-dep/(uUWS*1.1)); c*=mix(vec3(.12,.30,.42),vec3(.72,1.,1.02),li); c*=1.+caus(wp.xz+wp.y*.6,clamp(uL*2.2,5.,900.))*1.5*li*li*(1.-uNight*.8); return mix(c,uwCol(v,cam),1.-exp(-pow(d*uUWD,1.35))); }
  float a=v.y/uFogH; float k=abs(a)<1e-5? d : (1.-exp(-d*a))/a;
  float f=1.-exp(-uFogDen*k*exp(-max(cam.y,0.)/uFogH));
  float s=pow(max(dot(v,uSunDir),0.),6.);
  vec3 fc=uFogCol+uFogSun*s; fc+=uFlash*vec3(.35,.4,.55);
  return mix(c,fc,clamp(f,0.,1.));
}
vec4 scarAt(vec2 w){ vec2 u=(w-uScM.xy)/uScM.z+.5; vec4 a=vec4(0.); if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.) a=texture2D(uScar,u); vec2 f=(w-vec2(0.,-3500.))/42000.+.5; if(uScM.w<.5&&f.x>0.&&f.x<1.&&f.y>0.&&f.y<1.) a=max(a,texture2D(uScarF,f)); return a; }
float bayer(vec2 p){p=mod(floor(p),4.);float a=mod(p.x+p.y*2.,4.);return fract((a*4.+mod(p.y*2.+p.x*3.,4.))/16.+.03);}
`;
THREE.ShaderChunk.fog_vertex = ''; THREE.ShaderChunk.fog_pars_vertex = ''; THREE.ShaderChunk.fog_pars_fragment = ''; THREE.ShaderChunk.fog_fragment = '';
const SCAR_C = `vec4 sc_=scarAt(vWP.xz); float sf_=uL>180.?.2:1.; float sn_=texture2D(uNoise,vWP.xz*.021*sf_).r; float sh_=exp(-max(vWP.y-3.,0.)/(8.+uL*.4)); float ch_=smoothstep(.20,.60,sc_.r*(.62+.76*sn_))*sh_; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.024,.021,.019)*(.45+1.3*sn_),ch_*.95); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.02,.03,.03),sc_.a*.5*sh_);`;
const SCAR_E = `if(sc_.g>.004){ vec2 hw_=vWP.xz*sf_; float wa_=texture2D(uNoise,hw_*.011).g; float hc_=texture2D(uNoise,hw_*.034+wa_*.35).b; float ht_=min(sc_.g*sh_*(.16+1.15*smoothstep(.04+.24*sc_.g*sc_.g,.0,hc_)*smoothstep(.30,.62,sn_*.6+sc_.g*.5)+.55*sc_.g*sn_),1.4); totalEmissiveRadiance+=vec3(1.,.20+.42*ht_,.03+.30*ht_*ht_)*ht_*ht_*2.6; }`;
let pid = 0;
// opts: vPars,vBegin(after begin_vertex),vNormal,fPars,fColor(after color_fragment),fRough,fNormal,fEmis,fEnd(before opaque),cut
export function patch(mat, o = {}) {
  const key = 'p' + (o.key ?? pid++);
  mat.customProgramCacheKey = () => key;
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, o.uniforms || {});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN; varying vec4 vBp;\n' + GLSL_U + GLSL_FN + GLSL_BD + (o.vPars || ''))
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + (o.vNormal || ''))
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (o.vBegin || ''))
      .replace('#include <project_vertex>', `
        vec4 wp_=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          wp_=instanceMatrix*wp_;
        #endif
        wp_=modelMatrix*wp_; ${o.vWorld || ''} vWP=wp_.xyz; vec4 wb_=wp_; float bs_; wb_.xyz=bend(wp_.xyz,bs_); vBp=vec4(wb_.xyz,bs_); vec4 mvPosition=viewMatrix*wb_; gl_Position=projectionMatrix*mvPosition; ${o.vEnd || ''}`)
      .replace('#include <worldpos_vertex>', '#if defined(USE_ENVMAP)||defined(DISTANCE)||defined(USE_SHADOWMAP)||defined(USE_TRANSMISSION)||NUM_SPOT_LIGHT_COORDS>0\n vec4 worldPosition=wp_;\n#endif')
      .replace('#include <shadowmap_vertex>', '#include <shadowmap_vertex>\n' + (o.vShadow || ''))
      .replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\n vWN=inverseTransformDirection(transformedNormal,viewMatrix);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN; varying vec4 vBp;\n' + GLSL_U + GLSL_FN + (o.fPars || ''))
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + (o.cut === false ? '' : `
        if(uCut>.5){ vec3 ab=uPl-cameraPosition; float t=dot(vBp.xyz-cameraPosition,ab)/dot(ab,ab);
          if(t<.93){ float dd=length(vBp.xyz-(cameraPosition+ab*clamp(t,0.,1.)))/uCutR; float th=smoothstep(.55,1.1,dd); if(th<.99&&bayer(gl_FragCoord.xy)>=th) discard; } }`))
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + (o.fColor || '') + (o.scar ? SCAR_C : ''))
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n{float w_=uWet*(.35+.65*clamp(vWN.y,0.,1.)); roughnessFactor=mix(roughnessFactor,min(roughnessFactor,.32),w_); diffuseColor.rgb*=1.-.28*w_;}\n' + (o.fRough || ''))
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n' + (o.fMetal || ''))
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (o.fNormal || ''))
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + (o.fEmis || '') + (o.scar ? SCAR_E : ''))
      .replace('#include <opaque_fragment>', `
        outgoingLight+=diffuseColor.rgb*uGlow*(exp(-max(vWP.y,0.)/uGlowH)*(.75-.25*vWN.y)+.06);
        outgoingLight+=diffuseColor.rgb*uFlash*vec3(.7,.8,1.)*(.5+.5*vWN.y);
        if(uBL.w>0.){ vec3 ab_=uBB-uBA; vec3 q_=uBA+ab_*clamp(dot(vBp.xyz-uBA,ab_)/max(dot(ab_,ab_),1e-3),0.,1.)-vBp.xyz; float d2_=dot(q_,q_)/(uBL.w*uBL.w); float nl_=.30+.70*max(dot(q_,vWN)/max(length(q_),1e-3),0.); float ff_=1./(1.+7.*d2_); outgoingLight+=diffuseColor.rgb*uBL.rgb*nl_*ff_*ff_*2.2; }
        ${o.fEnd || ''}
        outgoingLight*=vBp.w; outgoingLight=applyFog(outgoingLight,vBp.xyz,cameraPosition);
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
