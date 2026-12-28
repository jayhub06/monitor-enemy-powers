import { THREE, RNG, TAU, PI, col } from './util.js';
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3(), NM = new THREE.Matrix3(), C = new THREE.Color();
// Merging builder. Vertex colour + aTE (tint mask, emissive) + aLimb (pivotY, pivotZ, phase, amp)
export class Geo {
  constructor() { this.p = []; this.n = []; this.c = []; this.te = []; this.l = []; this.uv = []; this.xf = null; }
  add(g, c, o = {}) {
    if (g.index) g = g.toNonIndexed();
    const pos = g.attributes.position, nor = g.attributes.normal, uv = g.attributes.uv; C.set(c);
    const { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, t = 0, e = 0, limb, mat, fn } = o;
    M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.set(sx, sy, sz)); if (mat) M.premultiply(mat); if (this.xf) M.premultiply(this.xf); NM.getNormalMatrix(M);
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i); if (fn) fn(v, i); v.applyMatrix4(M); this.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(nor, i).applyMatrix3(NM).normalize(); this.n.push(v.x, v.y, v.z);
      this.c.push(C.r, C.g, C.b); this.te.push(t, e); this.l.push(...(limb || [0, 0, 0, 0])); this.uv.push(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0);
    } return this;
  }
  box(w, h, d, x, y, z, c, o = {}) { // y = bottom; taper = top scale
    const g = new THREE.BoxGeometry(w, h, d, 1, 1, 1); const tp = o.taper, tz = o.taperZ ?? tp, sh = o.shearZ || 0;
    if (tp !== undefined || sh) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * (tp ?? 1)); p.setZ(i, p.getZ(i) * (tz ?? 1) + sh); } const f = g.toNonIndexed(); f.computeVertexNormals(); return this.add(f, c, { ...o, x, y: y + h / 2, z }); }
    return this.add(g, c, { ...o, x, y: y + h / 2, z });
  }
  cyl(r1, r2, h, x, y, z, c, o = {}) { return this.add(new THREE.CylinderGeometry(r2, r1, h, o.seg || 8, 1, !!o.open), c, { ...o, x, y: y + (o.rx || o.rz ? 0 : h / 2), z }); }
  sph(r, x, y, z, c, o = {}) { return this.add(new THREE.SphereGeometry(r, o.ws || 8, o.hs || 6), c, { ...o, x, y, z }); }
  ico(r, x, y, z, c, o = {}) { return this.add(new THREE.IcosahedronGeometry(r, o.det ?? 1), c, { ...o, x, y, z }); }
  lathe(pts, x, y, z, c, o = {}) { return this.add(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), o.seg || 16), c, { ...o, x, y, z }); }
  extrude(pts, depth, x, y, z, c, o = {}) { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))); const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: !!o.bevel, bevelSize: o.bevel || 0, bevelThickness: o.bevel || 0, bevelSegments: 1, steps: 1 }); g.translate(0, 0, -depth / 2); return this.add(g, c, { ...o, x, y, z }); }
  quad(a, b, cc, d, c, o = {}) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...cc, ...a, ...cc, ...d], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); g.computeVertexNormals(); return this.add(g, c, o); }
  geo() {
    const g = new THREE.BufferGeometry(), f = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
    f('position', this.p, 3); f('normal', this.n, 3); f('color', this.c, 3); f('aTE', this.te, 2); f('aLimb', this.l, 4); f('uv', this.uv, 2); g.computeBoundingSphere(); return g;
  }
  get tris() { return this.p.length / 9; }
}
