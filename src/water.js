import { THREE, clamp, lerp } from './util.js';
import { U, GLSL_U, GLSL_FN, GLSL_BD } from './core.js';
import { WATER_Y } from './layout.js';
import { refl } from './ground.js';
import { G } from './g.js';
const N = 256, MAXS = 16; const sim = { W: 14, cx: 0, cz: 0, splats: [], acc: 0 }; export { sim };
let A, B, sm, quad, scn, cam, mesh;
export function buildWater() {
  const mk = () => new THREE.WebGLRenderTarget(N, N, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter, depthBuffer: false }); A = mk(); B = mk();
  sm = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, xf: { value: new THREE.Vector4(1, 1, 0, 0) }, sp: { value: Array.from({ length: MAXS }, () => new THREE.Vector4()) }, ns: { value: 0 }, seed: { value: 0 }, rain: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: `varying vec2 v; uniform sampler2D t; uniform vec4 xf; uniform vec4 sp[${MAXS}]; uniform int ns; uniform float seed,rain; ${GLSL_FN.split('vec3 uwCol')[0]}
    void main(){ vec2 u=(v-.5)*xf.x+.5+xf.zw; float e=1./${N}.; vec4 c=vec4(0.); if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.) c=texture2D(t,u); float s=(texture2D(t,u+vec2(e,0)).r+texture2D(t,u-vec2(e,0)).r+texture2D(t,u+vec2(0,e)).r+texture2D(t,u-vec2(0,e)).r)*.25; float ve=c.g+(s-c.r)*.92; ve*=.986; float h=(c.r+ve)*.997; float f=c.b*.972;
      for(int i=0;i<${MAXS};i++){ if(i>=ns) break; vec4 q=sp[i]; float d=length(v-q.xy)/q.z; if(d<2.){ float g=exp(-d*d*2.5); h+=q.w*g; f+=abs(q.w)*g*1.3; } }
      if(rain>.01){ vec2 id=floor(v*64.); float r=h21(id+seed*17.); if(r>1.-.012*rain){ vec2 o=h22(id+seed)*.6+.2; float d=length(fract(v*64.)-o); h-=.10*exp(-d*d*30.); } }
      float ed=smoothstep(0.,.06,min(min(v.x,1.-v.x),min(v.y,1.-v.y))); gl_FragColor=vec4(clamp(h,-1.5,1.5)*ed,clamp(ve,-1.,1.)*ed,min(f,1.4)*ed,1.); }` });
  scn = new THREE.Scene(); quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), sm); quad.frustumCulled = false; scn.add(quad); cam = new THREE.Camera();
  // polar grid
  const RN = 74, SN = 96, p = [0, 0, 0], idx = []; for (let r = 1; r <= RN; r++) { const R = Math.pow(r / RN, 3.2) * 60 + r / RN * .3; for (let s = 0; s < SN; s++) { const a = s / SN * Math.PI * 2; p.push(Math.cos(a) * R, 0, Math.sin(a) * R); } } for (let s = 0; s < SN; s++) idx.push(0, 1 + (s + 1) % SN, 1 + s); for (let r = 0; r < RN - 1; r++) for (let s = 0; s < SN; s++) { const a = 1 + r * SN + s, b = 1 + r * SN + (s + 1) % SN; idx.push(a, b, a + SN, b, b + SN, a + SN); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx);
  const un = { ...U, ...refl, tS: { value: null }, uSW: { value: 14 }, uSC: { value: new THREE.Vector2() }, uGS: { value: 1 }, uAmp: { value: .1 } };
  const mat = new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, uniforms: un, vertexShader: GLSL_U + GLSL_BD + `uniform sampler2D tS; uniform float uSW,uGS,uAmp; uniform vec2 uSC; uniform mat4 uReflM; varying vec3 vW; varying vec4 vRP; varying float vE; void main(){ vec3 q=position*uGS; vE=length(position.xz)/60.3; q.x+=uSC.x; q.z+=uSC.y; vec2 s=(q.xz-uSC)/uSW+.5; float h=0.; if(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.) h=texture2D(tS,s).r*uAmp; q.y=${WATER_Y.toFixed(3)}+h; vRP=uReflM*vec4(q.x,${WATER_Y.toFixed(3)},q.z,1.); float bs_; q=bend(q,bs_); vW=q; gl_Position=projectionMatrix*viewMatrix*vec4(q,1.); }`,
    fragmentShader: GLSL_U + GLSL_FN + `uniform sampler2D tS,uRefl; uniform vec3 uDry; uniform float uSW,uAmp; uniform vec2 uSC; varying vec3 vW; varying vec4 vRP; varying float vE; float coastW(float x){ return 7000.+900.*sin(x/2600.+.7)+260.*sin(x/700.); }
    vec2 gn(vec2 p){ float e=.0045; float a=texture2D(uNoise,p).a; return vec2(a-texture2D(uNoise,p+vec2(e,0.)).a,a-texture2D(uNoise,p+vec2(0.,e)).a); }
    void main(){ if(uDry.z>0.&&distance(vW.xz,uDry.xy)<uDry.z) discard; vec3 V=cameraPosition-vW; float d=length(V); V/=d; vec2 w=vW.xz; float riv=1.-smoothstep(-840.,-790.,w.x); 
      vec2 n=vec2(0.); float am=.55+.6*riv+.7*uRain; vec2 fl=vec2(0.,uTime*(.02+riv*.03)); n+=gn(w*.16+vec2(uTime*.021,-uTime*.013)+fl)*3.2*exp(-d*.018); n+=gn(w*.045-vec2(uTime*.009,uTime*.006)+fl*.3)*2.6*exp(-d*.0035); n+=gn(w*.009+fl*.08+uTime*.0015)*2.4*(.35+riv); n*=am;
      vec2 s=(w-uSC)/uSW+.5; float foam=0.; if(s.x>.005&&s.x<.995&&s.y>.005&&s.y<.995){ float e=1./${N}.; float sc=uAmp/(2.*e*uSW); vec2 g=vec2(texture2D(tS,s-vec2(e,0.)).r-texture2D(tS,s+vec2(e,0.)).r,texture2D(tS,s-vec2(0.,e)).r-texture2D(tS,s+vec2(0.,e)).r)*sc; n+=g*.9; foam=texture2D(tS,s).b; }
      if(uUW>.5){ vec3 I=-V; vec3 N=normalize(vec3(n.x*1.6,1.,n.y*1.6)); float ci=dot(I,N); float wn=smoothstep(.60,.74,ci); vec3 r=refract(I,-N,1.333); vec3 sk=(uFogCol*1.5+vec3(.10,.22,.28)*(1.-uNight))*(.55+.6*wn)+uSunCol*(pow(max(dot(normalize(r+vec3(0.,1e-3,0.)),uSunDir),0.),24.)*.5+pow(max(dot(normalize(r+vec3(0.,1e-3,0.)),uSunDir),0.),300.)*4.); vec3 md=uwCol(vec3(I.x,-I.y*.4,I.z),cameraPosition)*(1.15+2.2*max(n.x+n.y,0.)); vec3 cc=mix(md,sk,wn); cc=mix(cc,vec3(.75,.9,.9)*(1.-uNight*.7),smoothstep(.3,1.,foam)*.8); gl_FragColor=vec4(mix(cc,uwCol(I,cameraPosition),1.-exp(-pow(d*uUWD*.8,1.35))),1.); return; }
      vec3 N=normalize(vec3(n.x,1.,n.y)); float nv=max(dot(N,V),0.02); float fr=.02+.98*pow(1.-nv,4.6);
      vec2 uvr=vRP.xy/vRP.w+N.xz*vec2(.16,.22)*(.3+.7*smoothstep(0.,30.,d))*vec2(1.,-1.); vec3 rc=min(texture2D(uRefl,clamp(uvr,.002,.998),1.).rgb,vec3(9.));
      vec3 deep=mix(vec3(.030,.052,.026),vec3(.075,.062,.036),riv); if(w.y<-460.&&w.y>-500.&&w.x>-840.) deep=vec3(.03,.034,.028); float sea=smoothstep(0.,1500.,w.y-coastW(w.x)); deep=mix(deep,vec3(.010,.050,.068),sea); float li=.25+max(uSunDir.y,0.)*1.2; vec3 body=deep*(uSunCol*li*.55+vec3(.5,.55,.65)*(1.-uNight*.93)+uGlow*.9+uFlash);
      vec3 H=normalize(V+uSunDir); float sp=pow(max(dot(N,H),0.),420.)*7.+pow(max(dot(N,H),0.),60.)*.18; vec3 col=mix(body,rc,clamp(fr*1.05,0.,.96)); col+=uSunCol*sp*.6;
      col+=body*pow(max(dot(-V,uSunDir)*.5+.5,0.),3.)*max(n.x+n.y,0.)*1.5;
      float ft=texture2D(uNoise,w*(3.2/ max(uSW*.09,1.))+n*.3).g*.6+texture2D(uNoise,w*(.9/max(uSW*.09,1.))).b*.5; float fm=smoothstep(.35,1.05,foam*(.35+ft)); vec3 fc=vec3(.72,.70,.62)*(uSunCol*.22+vec3(.4)*(1.-uNight*.85)+uGlow*1.1+uFlash); col=mix(col,fc,fm*.8);
      col=applyFog(col,vW,cameraPosition); gl_FragColor=vec4(col,clamp(max(mix(.80,1.,fr*1.6)+riv*.2+sea*.2,fm),0.,1.)*mix(1.,1.-smoothstep(.72,.98,vE),step(5200.,max(abs(w.x),abs(w.y))))); }` });
  mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.layers.set(1); mesh.renderOrder = 6; G.scene.add(mesh); G.water = mesh;
}
export function splat(x, z, r, s) { if (sim.splats.length < MAXS * 3) sim.splats.push([x, z, r, s]); }
export function updateWater(dt, px, pz) {
  const R = G.renderer; const want = 13 * Math.pow(1.3, Math.round(Math.log(Math.max(1, G.L * 10 / 13)) / Math.log(1.3))); sim.acc += dt; const steps = Math.min(2, Math.floor(sim.acc * 60 + .5)); if (steps < 1) return; sim.acc = 0;
  const tex = want / N; const nx = Math.round(px / tex) * tex, nz = Math.round(pz / tex) * tex; const oW = sim.W, ox = sim.cx, oz = sim.cz; const old = R.getRenderTarget(); sim.W = want; sim.cx = nx; sim.cz = nz;
  const list = sim.splats.splice(0, MAXS); if (list.length < MAXS) sim.splats.length = 0;
  for (let k = 0; k < steps; k++) { sm.uniforms.t.value = A.texture; sm.uniforms.seed.value = Math.random() * 100; sm.uniforms.rain.value = U.uRain.value; if (k === 0) sm.uniforms.xf.value.set(want / oW, 1, (nx - ox) / oW, (nz - oz) / oW); else sm.uniforms.xf.value.set(1, 1, 0, 0); const n = k === 0 ? list.length : 0; sm.uniforms.ns.value = n; for (let i = 0; i < n; i++) { const [x, z, r, s] = list[i]; sm.uniforms.sp.value[i].set((x - nx) / want + .5, (z - nz) / want + .5, Math.max(r / want, 1.2 / N), s); } R.setRenderTarget(B); R.render(scn, cam);[A, B] = [B, A]; }
  R.setRenderTarget(old); const u = mesh.material.uniforms; u.tS.value = A.texture; u.uSW.value = want; u.uSC.value.set(nx, nz); u.uGS.value = Math.max(want / 26, 1) * 1; u.uAmp.value = G.L < 180 ? G.L * .11 : 19.8 * Math.pow(180 / G.L, .4);
  mesh.scale.setScalar(1); const far = 5200 / 60; u.uGS.value = Math.max(u.uGS.value, 1); mesh.material.uniforms.uGS.value = Math.max(far * .0 + u.uGS.value, 34, Math.min(U.uUW.value > .5 ? 400 : 86, G.L * .22));
}
