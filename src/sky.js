import { THREE, clamp, lerp, smooth } from './util.js';
import { U, GLSL_U, GLSL_FN } from './core.js';
import { G } from './g.js';
import { SunLight } from 'three/addons/lights/SunLight.js';
const c = (r, g, b, k = 1) => [r * k, g * k, b * k];
// time of day keys: 0 golden, 1 sunset, 2 blue hour, 3 monsoon night, 4 showdown night, 5 dawn
const KEYS = [
  { el: 19, az: 262, sun: c(1, .72, .40, 7.2), zen: c(.11, .27, .60), hor: c(1.05, .60, .27, .85), fog: c(.80, .47, .24, .48), fs: c(1, .50, .15, .60), den: .00062, amb: 1.75, night: 0, cloud: .42, glow: 0, ex: 1.42, cl: c(1, .70, .42), cd: c(.45, .42, .5) },
  { el: 5.5, az: 266, sun: c(1, .46, .18, 6.4), zen: c(.13, .17, .42), hor: c(1.1, .40, .20), fog: c(.62, .30, .24, .62), fs: c(1, .36, .1, .8), den: .00085, amb: 2.2, night: .3, cloud: .5, glow: .10, ex: 1.6, cl: c(1.1, .5, .32), cd: c(.3, .22, .36) },
  { el: 38, az: 130, sun: c(.35, .45, .8, .55), zen: c(.028, .045, .15), hor: c(.42, .17, .24), fog: c(.12, .075, .15), fs: c(0, 0, 0), den: .00095, amb: 1.35, night: .85, cloud: .5, glow: .34, ex: 1.35, cl: c(.34, .17, .26), cd: c(.07, .06, .13) },
  { el: 46, az: 130, sun: c(.4, .52, .85, .5), zen: c(.012, .018, .042), hor: c(.105, .07, .10), fog: c(.062, .05, .078), fs: c(0, 0, 0), den: .0013, amb: 1.5, night: 1, cloud: .9, glow: .46, ex: 1.32, cl: c(.12, .085, .11), cd: c(.03, .03, .05) },
  { el: 42, az: 150, sun: c(.5, .66, 1, .95), zen: c(.014, .028, .058), hor: c(.10, .10, .13), fog: c(.055, .062, .088), fs: c(0, 0, 0), den: .00075, amb: 1.6, night: 1, cloud: .68, glow: .46, ex: 1.3, cl: c(.17, .16, .2), cd: c(.03, .035, .06) },
  { el: 9, az: 82, sun: c(1, .6, .38, 4.6), zen: c(.2, .34, .6), hor: c(1.1, .62, .46), fog: c(.72, .5, .44, .62), fs: c(1, .5, .28, .6), den: .0008, amb: 1.6, night: .12, cloud: .35, glow: .06, ex: 1.5, cl: c(1.1, .7, .6), cd: c(.45, .36, .46) },
  { el: 40, az: 128, sun: c(1, .91, .76, 5.4), zen: c(.075, .22, .60), hor: c(.60, .74, .92, .95), fog: c(.56, .68, .84, .62), fs: c(.55, .42, .26, .35), den: .00058, amb: 1.65, night: 0, cloud: .40, glow: 0, ex: 1.22, cl: c(1.15, 1.1, 1.05), cd: c(.45, .52, .62) }, // a clear morning, for once
  { el: 27, az: 205, sun: c(1, .88, .70, 6.0), zen: c(.010, .028, .13), hor: c(.36, .58, .98), fog: c(.44, .60, .88, .62), fs: c(.7, .45, .22, .4), den: .00060, amb: 1.6, night: .06, cloud: .22, glow: 0, ex: 1.25, cl: c(1.1, 1.05, 1.0), cd: c(.4, .5, .66) }, // where the air gives up
  // the evolved forms bring their own weather. st stars, nb nebula, des how much colour is left
  { el: 11, az: 215, sun: c(1, .36, .12, 5.6), zen: c(.055, .016, .018), hor: c(.70, .17, .06), fog: c(.40, .115, .07, .62), fs: c(1, .26, .05, .6), den: .00066, amb: 1.9, night: .42, cloud: .82, glow: .22, ex: 1.45, cl: c(.85, .24, .12), cd: c(.10, .055, .06) }, // calamity
  { el: 50, az: 205, sun: c(1, .84, .55, 7.6), zen: c(.30, .24, .16), hor: c(1.25, .86, .42), fog: c(.95, .66, .34, .6), fs: c(1, .7, .3, .5), den: .00056, amb: 1.7, night: 0, cloud: .26, glow: 0, ex: 1.12, cl: c(1.3, 1.05, .7), cd: c(.7, .46, .28) }, // solar
  { el: 44, az: 195, sun: c(.52, .68, 1, 1.9), zen: c(.006, .011, .050), hor: c(.075, .13, .34), fog: c(.045, .075, .17), fs: c(0, 0, 0), den: .00050, amb: 2.0, night: .85, cloud: .16, glow: .10, ex: 1.45, cl: c(.22, .30, .55), cd: c(.03, .04, .10), st: 1, nb: .32 }, // celestial
  { el: 36, az: 185, sun: c(.86, .62, 1, 2.5), zen: c(.026, .008, .065), hor: c(.30, .09, .36), fog: c(.13, .05, .19), fs: c(.4, .1, .5, .3), den: .00050, amb: 2.0, night: .70, cloud: .12, glow: .10, ex: 1.42, cl: c(.45, .2, .55), cd: c(.07, .03, .12), st: 1, nb: 1 }, // universal
  { el: 30, az: 175, sun: c(.84, .90, 1, 2.6), zen: c(.020, .023, .030), hor: c(.36, .39, .43), fog: c(.20, .22, .245), fs: c(.2, .22, .25, .5), den: .00078, amb: 1.7, night: .50, cloud: .66, glow: .05, ex: 1.38, cl: c(.34, .37, .41), cd: c(.045, .05, .06), des: .72 }, // oblivion
  { el: 40, az: 165, sun: c(1, .94, .88, 3.6), zen: c(.045, .030, .13), hor: c(.42, .26, .58), fog: c(.20, .15, .30), fs: c(.6, .4, .5, .3), den: .00046, amb: 1.9, night: .45, cloud: .10, glow: .10, ex: 1.35, cl: c(.7, .5, .8), cd: c(.12, .08, .2), st: 1, nb: 1.25 }, // omni
  { el: 40, az: 165, sun: c(1, .94, .88, 3.6), zen: c(.045, .030, .13), hor: c(.42, .26, .58), fog: c(.20, .15, .30), fs: c(.6, .4, .5, .3), den: .00046, amb: 1.9, night: .45, cloud: .10, glow: .10, ex: 1.35, cl: c(.7, .5, .8), cd: c(.12, .08, .2), st: 1, nb: 1.25 },
];
export const sky = { tod: 0, target: 0, sunI: 1, fx: { ecl: 0, vor: 0, cha: 0 }, now: { ecl: 0, vor: 0, cha: 0 }, des: 0 }; // fx: eclipse, storm eye, and whatever Azathoth is doing
const u = { uZen: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uCl: { value: new THREE.Color() }, uCd: { value: new THREE.Color() }, uCov: { value: .4 }, uGlowS: { value: new THREE.Color() }, uSunVis: { value: 1 }, uBolt: { value: new THREE.Vector4(0, 0, 0, 0) }, uStar: { value: 0 }, uNeb: { value: 0 }, uEcl: { value: 0 }, uVor: { value: 0 }, uCha: { value: 0 } };
export function buildSky() {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: true, uniforms: { ...U, ...u },
    vertexShader: 'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position*100.,1.); gl_Position=p.xyww; gl_Position.z=p.w*.99999; }',
    fragmentShader: GLSL_U + GLSL_FN + `varying vec3 vD; uniform vec3 uZen,uHor,uCl,uCd,uGlowS; uniform float uCov,uSunVis,uStar,uNeb,uEcl,uVor,uCha; uniform vec4 uBolt;
    float cl(vec2 p){ return texture2D(uNoise,p*.05+uTime*.0012).r*.62+texture2D(uNoise,p*.17-uTime*.002).a*.28+texture2D(uNoise,p*.6+uTime*.004).g*.10; }
    float bolt(vec3 d){ if(uBolt.w<=0.) return 0.; float az=atan(d.z,d.x)-uBolt.x; az=mod(az+3.14159,6.28318)-3.14159; float y=d.y; if(y<0.||y>uBolt.y) return 0.; float n=0.,a=.09,f=9.; for(int i=0;i<4;i++){ n+=(texture2D(uNoise,vec2(y*f*.13+uBolt.z,uBolt.z*3.7)).r-.5)*a*2.; f*=2.3; a*=.5; } float w=.0022; float b=w/(abs(az-n)+w*.4); float br=0.; float n2=n+(y-uBolt.y*.6)*.5*sign(sin(uBolt.z*40.))+(texture2D(uNoise,vec2(y*3.+uBolt.z,.3)).r-.5)*.1; if(y<uBolt.y*.6) br=w*.4/(abs(az-n2)+w*.4); return (b*b+br*br)*uBolt.w; }
    void main(){ vec3 d=normalize(vD); if(uUW>.5){ gl_FragColor=vec4(uwCol(d,cameraPosition),1.); return; } float y=max(d.y,0.); float sd=max(dot(d,uSunDir),0.);
      vec3 h=uHor+uFogSun*pow(sd,5.)*.9; vec3 col=mix(h,uZen,1.-exp(-y*4.2)); col=mix(col,uFogCol+uFogSun*pow(sd,6.),exp(-y*16.)*.85);
      col+=uGlowS*exp(-y*6.);
      float st=step(.9972,h21(floor(vec2(atan(d.z,d.x)*220.,d.y*240.)))); col+=st*uNight*smoothstep(.1,.5,y)*.5*(1.-uCov);
      col+=uSunVis*vec3(1.,.78,.5)*(smoothstep(.99955,.9998,sd)*26.+pow(sd,420.)*2.2+pow(sd,38.)*.22);
      if(uStar>.01){ for(int k=0;k<2;k++){ vec2 q=vec2(atan(d.z,d.x)*(k==0?70.:150.),d.y*(k==0?80.:170.)); vec2 i=floor(q),f=fract(q)-.5; float hh=h21(i+float(k)*9.); float s=smoothstep(.40,.0,length(f-(h22(i)-.5)*.6)*(1.2+3.*fract(hh*51.)))*step(.72,hh); col+=s*uStar*smoothstep(.02,.22,y)*(.7+.5*sin(uTime*(1.+2.*fract(hh*7.))+hh*90.))*mix(vec3(.6,.78,1.),vec3(1.,.8,.6),fract(hh*13.))*(k==0?1.5:.8); } }
      if(uNeb>.01){ vec2 p=d.xz/(y+.42); p+=(vec2(texture2D(uNoise,p*.10+uTime*.0006).r,texture2D(uNoise,p*.10+.5).r)-.5)*.9; float a=texture2D(uNoise,p*.13).r,b=texture2D(uNoise,p*.29+.3).a; vec3 nb=mix(vec3(.16,.03,.40),vec3(.62,.12,.42),smoothstep(.42,.66,a)); nb=mix(nb,vec3(.05,.45,.75),smoothstep(.48,.70,b)*.85); float w=pow(a*b*2.3,2.6); col+=(nb*min(w,1.6)*.62+vec3(1.,.72,.5)*min(pow(max(a*b*2.3-.62,0.),2.)*1.2,.35))*uNeb*smoothstep(.0,.30,y); }
      if(uCha>.01){ vec2 p=d.xz/(y+.35); float r=length(p),a=atan(p.y,p.x); a+=2.6/(r+.25)+uTime*.12+(texture2D(uNoise,p*.12+uTime*.004).r-.5)*3.; float s=.5+.5*sin(a*3.+r*2.4-uTime*.5), q=texture2D(uNoise,vec2(a*.16,r*.22-uTime*.02)).r; vec3 k=.5+.5*cos(6.2832*(q*1.3+r*.10-uTime*.03+vec3(0.,.33,.67))); col=mix(col,k*k*(.10+1.1*pow(s*q*1.6,2.))+vec3(1.,.9,.7)*exp(-r*5.)*1.4,uCha*smoothstep(.0,.25,y)*.85); }
      if(d.y>.0){ vec2 p=d.xz/(d.y+.13)*2.2; if(uVor>.01){ float r=length(p); float a=uVor*(5./(r+.6)+uTime*.10*exp(-r*.25)); p=mat2(cos(a),sin(a),-sin(a),cos(a))*p; } float n=cl(p)+uVor*(.16-.34*exp(-dot(p,p)*2.6)); float cv=smoothstep(1.-uCov*.72-.12,1.-uCov*.72+.22,n+.18); float li=clamp((n-cl(p+uSunDir.xz*.35))*3.+.45,0.,1.); vec3 cc=mix(uCd,uCl,li); cc+=uFogSun*pow(sd,4.)*.9*(1.-cv*.6)+uGlowS*.5*exp(-y*3.); cc+=uFlash*vec3(.6,.7,1.)*(.25+n); col=mix(col,cc,cv*smoothstep(.015,.17,y)); }
      col+=uFlash*vec3(.10,.12,.2)*exp(-y*2.); col+=vec3(.75,.85,1.)*min(bolt(d),30.);
      if(uEcl>.01){ float r=acos(clamp(dot(d,uSunDir),-1.,1.)); vec3 sx=normalize(cross(uSunDir,vec3(0.,1.,0.))), sy=cross(sx,uSunDir); float an=atan(dot(d,sy),dot(d,sx)); float st2=texture2D(uNoise,vec2(an*.62,.3+uTime*.004)).r; col*=mix(1.,.16,uEcl); col=mix(col,vec3(0.),smoothstep(.078,.074,r)*uEcl); col+=vec3(1.,.62,.36)*uEcl*step(.074,r)*(exp(-(r-.074)*60.)*3.2+exp(-(r-.074)*(9.+16.*st2))*.75*st2*1.6); }
      if(d.y<0.) col=mix(uFogCol+uFogSun*pow(sd,6.)*.8,uFogCol*.55,smoothstep(0.,-.35,d.y));
      gl_FragColor=vec4(col,0.); }`,
  });
  const dome = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 4), mat); dome.frustumCulled = false; dome.renderOrder = 5; G.scene.add(dome); sky.dome = dome;
  sky.envScene = new THREE.Scene(); const m2 = new THREE.ShaderMaterial({ side: mat.side, depthWrite: mat.depthWrite, depthTest: mat.depthTest, vertexShader: mat.vertexShader, uniforms: mat.uniforms }); m2.fragmentShader = mat.fragmentShader.replace('*26.', '*3.'); const d2 = new THREE.Mesh(new THREE.SphereGeometry(5, 32, 24), m2); d2.frustumCulled = false; m2.vertexShader = 'varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }'; sky.envScene.add(d2); sky.pm = new THREE.PMREMGenerator(G.renderer);
  const L = new SunLight(0xffffff, 1); L.castShadow = true; L.shadow.mapSize.set(G.shadowRes, G.shadowRes); L.shadow.bias = -.0004; L.shadow.radius = 2.2; G.scene.add(L, L.target || new THREE.Object3D()); sky.light = L; G.sun = L;
  sky.lastEnv = -9; applyTod(0, true);
}
const A = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
export function applyTod(t, force) {
  sky.tod = t; const i = clamp(Math.floor(t), 0, KEYS.length - 2), f = clamp(t - i), a = KEYS[i], b = KEYS[i + 1]; const n = k => lerp(a[k], b[k], f), v = k => A(a[k], b[k], f);
  let el, az, I = 1; if (i === 1 || i === 4) { const s = f < .5 ? a : b; el = s.el - (i === 1 && f < .5 ? f * 9 : 0); az = s.az; I = Math.abs(f - .5) * 2; if (i === 1 && f < .5) { I = smooth(0, .5, .5 - f); } } else { el = n('el'); az = n('az'); }
  const sc = i === 1 || i === 4 ? (f < .5 ? a.sun : b.sun) : v('sun'); const er = el * Math.PI / 180, ar = az * Math.PI / 180; U.uSunDir.value.set(Math.sin(ar) * Math.cos(er), Math.sin(er), -Math.cos(ar) * Math.cos(er)).normalize();
  sky.light.color.setRGB(...sc); sky.light.intensity = I; sky.I = I; U.uSunCol.value.setRGB(...sc).multiplyScalar(I);
  U.uFogCol.value.setRGB(...v('fog')); U.uFogSun.value.setRGB(...v('fs')); sky.den = n('den'); U.uNight.value = n('night'); const gl = n('glow'); U.uGlow.value.setRGB(1.0 * gl, .62 * gl, .40 * gl); sky.ex = n('ex'); sky.amb = n('amb');
  u.uZen.value.setRGB(...v('zen')); u.uHor.value.setRGB(...v('hor')); u.uCl.value.setRGB(...v('cl')); u.uCd.value.setRGB(...v('cd')); u.uCov.value = n('cloud'); u.uGlowS.value.setRGB(.30, .15, .11).multiplyScalar(gl * .55); u.uSunVis.value = (t < 1.5 || t > 4.5) && !sky.noSun ? I : 0; u.uStar.value = lerp(a.st || 0, b.st || 0, f); u.uNeb.value = lerp(a.nb || 0, b.nb || 0, f); sky.des = lerp(a.des || 0, b.des || 0, f);
  if (force || Math.abs(t - sky.lastEnv) > .45 || t === sky.target && t !== sky.lastEnv) { sky.lastEnv = t; const fl = U.uFlash.value, bw = u.uBolt.value.w; U.uFlash.value = 0; u.uBolt.value.w = 0; const rt = sky.pm.fromScene(sky.envScene, 0, .1, 20); U.uFlash.value = fl; u.uBolt.value.w = bw; if (sky.rt) sky.rt.dispose(); sky.rt = rt; G.scene.environment = rt.texture; }
  G.scene.environmentIntensity = sky.amb * (1 - .62 * sky.now.ecl);
}
let nextBolt = 6;
export function lightning(k = 1) { u.uBolt.value.set(Math.random() * 6.28, .35 + Math.random() * .3, Math.random() * 10, 2.5 * k); sky.fl = k; G.audio?.thunder(.4 + Math.random() * 2.2, k); }
export function updateSky(dt, cam) {
  const d = sky.target - sky.tod; if (Math.abs(d) > .0005) applyTod(sky.tod + clamp(d, -dt * (sky.rate || .02), dt * (sky.rate || .02)));
  if (sky.fl > 0) { sky.fl -= dt * 1.6; const f = Math.max(0, sky.fl); U.uFlash.value = f * f * (.55 + .45 * Math.sin(G.time * 60)) * .55; u.uBolt.value.w = Math.max(0, f * 3 - 1); } else { U.uFlash.value = 0; u.uBolt.value.w = 0; }
  if (U.uRain.value > .5 || G.stage >= 4 && sky.tod > 3.2 && sky.tod < 4.4 || sky.now.vor > .5) { nextBolt -= dt; if (nextBolt < 0) { nextBolt = 5 + Math.random() * 12; lightning(.5 + Math.random() * .6); } }
  U.uBlk.value += ((G.blk || 0) - U.uBlk.value) * Math.min(1, dt * 1.5);
  let mv = 0; for (const k in sky.now) { const a = sky.now[k], b = sky.fx[k]; if (Math.abs(a - b) > .002) { sky.now[k] = a + clamp(b - a, -dt * .5, dt * .5); mv = 1; } } if (mv || sky.now.ecl > 0) { u.uEcl.value = sky.now.ecl; u.uVor.value = sky.now.vor; u.uCha.value = sky.now.cha; sky.light.intensity = sky.I * (1 - .86 * sky.now.ecl); G.scene.environmentIntensity = sky.amb * (1 - .62 * sky.now.ecl); }
  const L = sky.light; L.position.copy(U.uSunDir.value).multiplyScalar(100); L.updateMatrixWorld();
  const l = G.L; L.shadow.camera.far = clamp(l * 26, 70, l > 180 ? l * 9 : 1500); L.shadow.camera.near = .1; L.shadow.normalBias = clamp(l * .012, .02, .5);
  U.uFogDen.value = sky.den * (1 + .5 * U.uRain.value) * lerp(1.25, .72, smooth(2, 120, l)) * Math.pow(Math.min(1, 150 / l), .92); U.uFogH.value = lerp(70, 150, smooth(5, 120, l)) * Math.max(1, l / 260); U.uGlowH.value = lerp(9, 42, smooth(3, 120, l));
}
