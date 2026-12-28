import { THREE, clamp } from './util.js';
import { std, depthMat, U } from './core.js';
import { G } from './g.js';
export const LIMB = `
  if(aLimb.w!=0.&&aLimb.w<19.){ float an=aLimb.w*aAnim.y*sin(aAnim.x+aLimb.z); float c_=cos(an),s_=sin(an); vec2 q_=transformed.yz-aLimb.xy; 
    if(aLimb.w>5.){ an=(aLimb.w-10.)*aAnim.y*sin(aAnim.x+aLimb.z); c_=cos(an); s_=sin(an); vec2 q2=transformed.yx-vec2(aLimb.x,0.); q2.x+=abs(q2.y)*s_; transformed.y=aLimb.x+q2.x; }
    else transformed.yz=aLimb.xy+vec2(q_.x*c_-q_.y*s_, q_.x*s_+q_.y*c_); }`;
export const VP = 'attribute vec2 aTE; attribute vec4 aLimb; attribute vec4 aAnim; attribute vec3 aTint; varying vec2 vTE; varying vec3 vTint; varying vec4 vAn;\n';
export const propMat = (params = {}, extra = {}) => std({ vertexColors: true, roughness: .75, ...params }, {
  key: 'prop' + (extra.key || ''), vPars: VP + (extra.vPars || ''), vBegin: LIMB + 'vTE=aTE; vTint=aTint; vAn=aAnim;' + (extra.vBegin || ''),
  fPars: 'varying vec2 vTE; varying vec3 vTint; varying vec4 vAn;' + (extra.fPars || ''), fColor: 'diffuseColor.rgb*=mix(vec3(1.),vTint,vTE.x);' + (extra.fColor || ''),
  fNormal: extra.fNormal || '', fRough: extra.fRough || '', fMetal: extra.fMetal || '',
  fEmis: `totalEmissiveRadiance+=vColor.rgb*mix(vec3(1.),vTint,vTE.x)*vTE.y*vAn.w*mix(.5,1.6,uNight);
    { float nv=1.-abs(dot(normalize(normal),normalize(vViewPosition))); totalEmissiveRadiance+=vec3(1.,.72,.18)*vAn.z*mix(.55,1.,uNight)*(nv*nv*.8+.05)*(.65+.35*sin(uTime*5.+vWP.x*2.)); }` + (extra.fEmis || ''), cut: extra.cut, scar: extra.scar, ...(extra.uniforms ? { uniforms: extra.uniforms } : {}),
});
export const sharedMat = propMat(), scorchMat = propMat({}, { key: 'scorch', scar: 1 }); const sharedDepth = depthMat({ key: 'prop', vPars: 'attribute vec2 aTE; attribute vec4 aLimb; attribute vec4 aAnim;\n', vBegin: LIMB });
export const kinds = [];
const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), pp = new THREE.Vector3(), ss = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), fr = new THREE.Frustum(), sp = new THREE.Sphere();
export class Kind {
  constructor(name, geo, o = {}) {
    this.name = name; this.geo = geo; this.cap = o.cap || 200; this.far = o.far ?? 260; this.farK = o.farK ?? 14; this.static = !!o.static; this.dirty = true; this.t = Math.random(); this.ents = [];
    const g = geo.isBufferGeometry ? geo : geo.geo(); this.g = g; const at = (n, k, f = 0) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(this.cap * k).fill(f), k); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
    this.ex = o.extra; if (this.ex) this.aEx = at(this.ex[0], this.ex[1]);
    this.aAnim = at('aAnim', 4); this.aTint = at('aTint', 3, 1); g.computeBoundingSphere(); this.rad = g.boundingSphere.radius + g.boundingSphere.center.length();
    this.mesh = new THREE.InstancedMesh(g, o.mat || (this.static ? scorchMat : sharedMat), this.cap); if (!o.mat || o.depth) this.mesh.customDepthMaterial = o.depth || sharedDepth;
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.mesh.frustumCulled = false; this.mesh.castShadow = o.shadow !== false; this.mesh.receiveShadow = true; this.mesh.count = 0; this.mesh.name = name;
    if (o.lod) { const h = o.lod.isBufferGeometry ? o.lod : o.lod.geo(), a2 = (n, k, f = 0) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(this.cap * k).fill(f), k); a.setUsage(THREE.DynamicDrawUsage); h.setAttribute(n, a); return a; }; this.lA = a2('aAnim', 4); this.lT = a2('aTint', 3, 1); const m = this.m2 = new THREE.InstancedMesh(h, this.mesh.material, this.cap); m.customDepthMaterial = this.mesh.customDepthMaterial; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.castShadow = this.mesh.castShadow; m.receiveShadow = true; m.count = 0; m.name = name + '_lo'; m.layers.mask = this.mesh.layers.mask; G.scene.add(m); this.lodK = o.lodK || 16; }
    this.sh = o.shadow !== false && !/^(pole|fence|stair|lotus|tank$|tankR|lamp|ac|sign|reed)/.test(name); this.rf = o.refl !== false; if (o.refl === false) this.mesh.layers.set(1); this.minL = o.minL || 0; this.maxL = o.maxL || (/^(stair|lotus|fence|pole|lamp|swan|moto|reed|ac$)/.test(name) ? 215 : 1e9); G.scene.add(this.mesh); kinds.push(this); kinds[name] = this;
  }
  add(e) { e.kind = this; e.s ??= 1; e.yaw ??= 0; e.ph ??= Math.random() * 6; e.am ??= 0; e.em ??= 1; e.hot ??= 0; e.m = new Float32Array(16); this.ents.push(e); this.place(e); this.dirty = true; return e; }
  place(e) { if (e.q) qq.copy(e.q); else { qq.setFromAxisAngle(Y, e.yaw); } const s = e.s; ss.set(e.sx ?? s, e.sy ?? s, e.sz ?? s); m4.compose(pp.set(e.x, e.y, e.z), qq, ss); e.m.set(m4.elements); if (this.static) this.dirty = true; }
  remove(e) { const i = this.ents.indexOf(e); if (i >= 0) { this.ents[i] = this.ents[this.ents.length - 1]; this.ents.pop(); } e.dead = true; this.dirty = true; }
  update(dt, cam) {
    const ms = this.mesh, L_ = G.L; ms.castShadow = this.sh && (U.uNight.value < .7) && this.rad > L_ * (G.q >= 2 ? .022 : .085); if (this.rf) { if (this.rad > L_ * .05) ms.layers.set(0); else ms.layers.set(1); }
    if (G.L < this.minL || G.L > this.maxL) { this.mesh.count = 0; this.mesh.visible = false; if (this.m2) this.m2.visible = false; return; } 
    if (this.static) { this.t -= dt; if (!this.dirty && this.t > 0) return; if (this.t > 0 && this.t < .3 && !this.dirty) return; this.t = .5; this.dirty = false; }
    const f = Math.min(this.far + this.farK * L_, this.rad * (G.q >= 2 ? 210 : G.q ? 150 : 105) + L_ * .7 * (L_ > 160 ? Math.max(0, 1 - (L_ - 160) / 160) : 1)), f2 = f * f, cx = cam.x, cz = cam.z, M = this.mesh.instanceMatrix.array, A = this.aAnim.array, T = this.aTint.array; let n = 0, nl = 0; const E = this.ents, cap = this.cap, lo = this.m2, ld = lo ? (this.rad * this.lodK * (G.q >= 2 ? 1.5 : G.q ? 1 : .55) + 2) ** 2 : 1e30, lM = lo?.instanceMatrix.array, lA = this.lA?.array, lT = this.lT?.array;
    for (let i = 0; i < E.length && n + nl < cap; i++) {
      const e = E[i]; if (e.hide) continue; const dx = e.x - cx, dz = e.z - cz; const d2 = dx * dx + dz * dz; if (d2 > f2) continue;
      if (!this.static && d2 > 2500 + 60 * G.L * G.L && !G.inView(e.x, e.y, e.z, this.rad * e.s * 1.5 + 6)) continue;
      if (d2 > ld) { lM.set(e.m, nl * 16); const a = nl * 4, t = nl * 3, c = e.c; lA[a] = e.ph; lA[a + 1] = e.am; lA[a + 2] = e.hot; lA[a + 3] = e.em; if (c) { lT[t] = c[0]; lT[t + 1] = c[1]; lT[t + 2] = c[2]; } else lT[t] = lT[t + 1] = lT[t + 2] = 1; nl++; continue; }
      M.set(e.m, n * 16); const a = n * 4; A[a] = e.ph; A[a + 1] = e.am; A[a + 2] = e.hot; A[a + 3] = e.em; const c = e.c, t = n * 3; if (c) { T[t] = c[0]; T[t + 1] = c[1]; T[t + 2] = c[2]; } else T[t] = T[t + 1] = T[t + 2] = 1; if (this.ex) { const v = e[this.ex[2]], k = this.ex[1]; for (let j = 0; j < k; j++) this.aEx.array[n * k + j] = v[j]; } n++;
    }
    if (lo) { lo.count = nl; lo.visible = nl > 0; lo.castShadow = ms.castShadow && G.q >= 2; lo.layers.mask = ms.layers.mask; if (nl) for (const [a, k] of [[lo.instanceMatrix, 16], [this.lA, 4], [this.lT, 3]]) { a.clearUpdateRanges(); a.addUpdateRange(0, nl * k); a.needsUpdate = true; } }
    this.mesh.count = n; this.mesh.visible = n > 0; if (!n) return;
    const up = (a, k) => { a.clearUpdateRanges(); a.addUpdateRange(0, n * k); a.needsUpdate = true; }; up(this.mesh.instanceMatrix, 16); up(this.aAnim, 4); up(this.aTint, 3); if (this.ex) up(this.aEx, this.ex[1]);
  }
}
const _p = new THREE.Vector3(), _pm = new THREE.Matrix4();
G.inView = (x, y, z, r) => { sp.center.set(x, y, z); sp.radius = r; return fr.intersectsSphere(sp); };
export function updateKinds(dt, camera) { _pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); fr.setFromProjectionMatrix(_pm); for (const k of kinds) k.update(dt, camera.position); }
export const rgb = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
// spatial hash for colliders & queries
export class Grid {
  constructor(s = 30) { this.s = s; this.m = new Map(); }
  k(a, b) { return a * 73856 + b; }
  cells(x0, z0, x1, z1, f) { const s = this.s; for (let a = Math.floor(x0 / s); a <= Math.floor(x1 / s); a++) for (let b = Math.floor(z0 / s); b <= Math.floor(z1 / s); b++) f(this.k(a, b)); }
  add(o, x0, z0, x1, z1) { this.cells(x0, z0, x1, z1, k => { let c = this.m.get(k); if (!c) this.m.set(k, c = []); c.push(o); }); }
  del(o, x0, z0, x1, z1) { this.cells(x0, z0, x1, z1, k => { const c = this.m.get(k); if (c) { const i = c.indexOf(o); if (i >= 0) c.splice(i, 1); } }); }
  query(x0, z0, x1, z1, f) { const st = ++this.st || (this.st = 1); this.cells(x0, z0, x1, z1, k => { const c = this.m.get(k); if (c) for (let i = c.length - 1; i >= 0; i--) { const o = c[i]; if (o && o._st !== st) { o._st = st; f(o); } } }); }
}
