import { THREE, RNG, clamp, lerp, TAU, PI, hyp, pick } from './util.js';
import { XL, ZL, XW, PARK, CANAL, riverE, riverW, terrainH, district, WATER_Y, CURB, inPark, onRoad } from './layout.js';
import { facadeMaterial, boxInstanced, depthTwin, STY } from './facade.js';
import { Geo } from './geo.js';
import { Kind, Grid, rgb, sharedMat, propMat } from './kinds.js';
import { signAtlas, signMaterial, uvV, uvH, uvA } from './signs.js';
import { G, emit } from './g.js';
export const city = { blds: [], grid: new Grid(40), tips: [], pans: [], chunks: [], parts: 0, special: {} };
let stat, dyn, R;
const CAP = 9000, DCAP = 1500; const m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), v0 = new THREE.Vector3(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), s0 = new THREE.Vector3(), Yq = new THREE.Quaternion();
const C = h => rgb(h);
const WALLS = ['#d8cfbe', '#c9b8a0', '#b9b4aa', '#d9c7a8', '#a9b7b0', '#cfa98a', '#c7c9c4', '#e0d6c4', '#9fb0b8', '#d3b48f', '#bfa9a0', '#e6dcc0', '#8fa79a', '#d8a9a0'].map(C);
const GLASSC = ['#5f7f92', '#4d6a78', '#6e8a86', '#7a8796', '#3f5a72', '#8a7f6a', '#55707c'].map(C);
function setPart(i, x, y, z, w, h, d, sty, tint) {
  m4.compose(v0.set(x, y, z), Yq, s0.set(w, h, d)); stat.setMatrixAt(i, m4); stat.aDim.setXYZ(i, w, h, d); stat.aOff.setXYZ(i, 0, 0, 0); stat.aFull.setXYZ(i, w, h, d); stat.aSty.setXYZW(i, ...sty); stat.instanceColor.setXYZ(i, ...tint);
}
export function addBuilding(o) { // o:{x,z,parts:[{dx,dz,y,w,d,h,sty,tint}],cols?,hpK,name,temple}
  const b = { x: o.x, z: o.z, alive: true, id: city.blds.length, parts: [], decor: [], deco: [], name: o.name, temple: o.temple, dmg: 0, pw: 1, seed: R() * 50, y0: CURB }; let vol = 0, H = 0, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (const p of o.parts || []) {
    const i = city.parts++; const tint = p.tint || o.tint, sty = p.sty ?? o.sty; const P = { i, x: o.x + (p.dx || 0), y: (p.y || 0) + b.y0, z: o.z + (p.dz || 0), w: p.w, h: p.h, d: p.d, sty, tint, seed: b.seed + b.parts.length * 1.37 };
    setPart(i, P.x, P.y, P.z, P.w, P.h, P.d, [sty, P.seed, 0, 1], tint); b.parts.push(P); vol += p.w * p.d * p.h; H = Math.max(H, P.y + p.h);
    x0 = Math.min(x0, P.x - p.w / 2); x1 = Math.max(x1, P.x + p.w / 2); z0 = Math.min(z0, P.z - p.d / 2); z1 = Math.max(z1, P.z + p.d / 2);
  }
  if (o.box) { x0 = o.x - o.box[0] / 2; x1 = o.x + o.box[0] / 2; z0 = o.z - o.box[1] / 2; z1 = o.z + o.box[1] / 2; H = Math.max(H, o.box[2]); }
  Object.assign(b, { x0, x1, z0, z1, h: H, w: x1 - x0, d: z1 - z0 }); b.max = b.hp = Math.sqrt(Math.max(vol, 200)) * (o.hpK || 1);
  const cs = o.cols || (o.parts || []).map(p => ({ x: o.x + (p.dx || 0), z: o.z + (p.dz || 0), w: p.w, d: p.d, y0: (p.y || 0) + b.y0, y1: (p.y || 0) + b.y0 + p.h }));
  b.cols = cs.map(c => ({ b, x0: c.x - c.w / 2, x1: c.x + c.w / 2, z0: c.z - c.d / 2, z1: c.z + c.d / 2, y0: c.y0 || 0, y1: c.y1, round: c.round }));
  for (const c of b.cols) city.grid.add(c, c.x0, c.z0, c.x1, c.z1); city.blds.push(b); return b;
}
const deco = (b, geo, x, y, z) => { const m = new THREE.Mesh(geo.geo ? geo.geo() : geo, sharedMat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; G.scene.add(m); b.deco.push(m); return m; };
let K = {};
function decorKinds() {
  let g = new Geo(); g.cyl(.75, .75, 1.7, 0, .5, 0, '#c9ccd0', { seg: 10 }).cyl(.78, .2, .3, 0, 2.2, 0, '#b0b4b8', { seg: 10 }); for (const a of [-.5, .5]) for (const c of [-.5, .5]) g.box(.08, .5, .08, a, 0, c, '#555'); K.tank = new Kind('tank', g, { cap: 1400, static: true, far: 420, farK: 10 });
  g = new Geo().box(1, .75, .42, 0, 0, 0, '#d9d8d2').cyl(.28, .28, .03, .12, .38, .22, '#333', { rx: PI / 2, seg: 10 }); K.ac = new Kind('ac', g, { cap: 2600, static: true, far: 90, farK: 8, refl: false });
  g = new Geo().box(1, .06, 1, 0, 0, 0, '#ffffff', { t: 1 }).box(1, .16, .03, 0, -.14, .5, '#fff', { t: 1 }); K.awn = new Kind('awn', g, { cap: 1500, static: true, far: 130, farK: 8 });
  g = new Geo().box(.12, 9, .12, 0, 0, 0, '#b33').box(.8, .06, .06, 0, 5, 0, '#ddd').box(.6, .06, .06, 0, 7, 0, '#ddd').ico(.3, 0, 9.1, 0, '#ff2010', { e: 5, det: 0 }); K.ant = new Kind('ant', g, { cap: 500, static: true, far: 1500, farK: 30 });
  g = new Geo().box(5, 3.2, 4, 0, 0, 0, '#a8a49a').box(1.6, .9, 1.6, -4, 0, 1, '#9aa0a0').box(1.6, .9, 1.6, -4, 0, -1.4, '#9aa0a0').cyl(.5, .5, .1, -4, .9, 1, '#222').cyl(.5, .5, .1, -4, .9, -1.4, '#222'); K.stair = new Kind('stair', g, { cap: 1400, static: true, far: 700, farK: 20 });
  const tex = signAtlas(); city.atlas = tex; const sm = signMaterial(tex); K.sign = new Kind('sign', new THREE.BoxGeometry(1, 1, 1), { cap: 3200, static: true, far: 700, farK: 16, mat: sm, extra: ['aUV', 4, 'uv'], shadow: true });
  g = new Geo(); const rr = RNG(4); for (let i = 0; i < 26; i++) { const a = rr() * TAU, q = Math.sqrt(rr()) * .5, s = .08 + rr() * .2; g.box(s * 1.6, s * .5, s * 1.2, Math.cos(a) * q, (.5 - q) * .32 * rr(), Math.sin(a) * q, pick(['#8d8880', '#7a746c', '#9b948a', '#6a625a', '#5c4a40']), { rx: rr.s() * .7, rz: rr.s() * .7, ry: rr() * 6 }); } for (let i = 0; i < 6; i++) g.cyl(.006, .006, .35, rr.s() * .35, .05, rr.s() * .35, '#5a3020', { rx: rr.s(), rz: rr.s(), seg: 4 }); g.ico(.42, 0, -.3, 0, '#6e675f', { det: 1, sy: .9 }); K.rubble = new Kind('rubble', g, { cap: 900, static: true, far: 900, farK: 20 });
  // gable roof for houses
  g = new Geo().extrude([[-.56, 0], [0, .42], [.56, 0]], 1.12, 0, 0, 0, '#fff', { t: 1 }); K.roof = new Kind('roof', g, { cap: 700, static: true, far: 1200, farK: 20 });
}
const own = (b, k, e) => { if (k.ents.length < k.cap * 3) { k.add(e); b.decor.push(e); e.b = b; } return e; };
function sign(b, x, y, z, w, h, d, yaw, uv, ad) { return own(b, K.sign, { x, y, z, sx: w, sy: h, sz: d, yaw, uv, ph: R() * 10, am: ad ? 1 : 0 }); }
function shop(x, z, w, d, h, face, dist) { // face: 0:+z 1:-z 2:+x 3:-x (street side)
  const b = addBuilding({ x, z, sty: STY.SHOP, tint: R.pick(WALLS), parts: [{ w, d, h }] }); const top = h + CURB;
  const nx = face === 2 ? 1 : face === 3 ? -1 : 0, nz = face === 0 ? 1 : face === 1 ? -1 : 0, half = nx ? w / 2 : d / 2, L = nx ? d : w; const yaw = nx ? (nx > 0 ? PI / 2 : -PI / 2) : (nz > 0 ? 0 : PI);
  const at = (t, out, y) => [x + nx * (half + out) + (nx ? 0 : t), y, z + nz * (half + out) + (nx ? t : 0)];
  const n = Math.max(1, Math.round(L / 4.6)); const dense = dist === 'yaowarat' ? 1 : .4;
  for (let i = 0; i < n; i++) {
    const t = -L / 2 + (i + .5) * L / n;
    if (R.chance(.7)) { const [ax, ay, az] = at(t, .75, 2.95 + CURB + R() * .2); own(b, K.awn, { x: ax, y: ay, z: az, sx: L / n * .92, sy: 1, sz: 1.5, yaw, c: R.pick([[.75, .1, .1], [.1, .3, .7], [.1, .5, .25], [.9, .55, .1], [.8, .8, .75], [.85, .25, .45]]) }); }
    if (R.chance(.45)) { const [ax, ay, az] = at(t, .1, 3.75 + CURB); sign(b, ax, ay, az, L / n * .85, 1.05, .16, yaw, uvH(R.i(0, 15))); }
    if (R.chance(dense)) { const hh = 4 + R() * (dense > .5 ? 5 : 2), yy = Math.min(top - hh / 2 + 1, 5.5 + hh / 2 + R() * 2); const [ax, ay, az] = at(t + L / n * .45, .95, yy); sign(b, ax, ay, az, hh * .2, hh, .22, yaw + PI / 2, uvV(R.i(0, 15))); }
    for (let f = 1; f < h / 3.5 - .5; f++) if (R.chance(.45)) { const [ax, ay, az] = at(t + R.s() * 1.4, .22, f * 3.5 + CURB + .25); own(b, K.ac, { x: ax, y: ay, z: az, yaw, s: .9 }); }
  }
  if (R.chance(.7)) own(b, K.tank, { x: x + R.s() * w * .3, y: top, z: z + R.s() * d * .3, s: .8 + R() * .5 }); if (R.chance(.35)) own(b, K.stair, { x: x + R.s() * w * .1, y: top, z, s: .6, yaw: yaw }); if (R.chance(.08)) own(b, K.ant, { x, y: top, z });
  if (R.chance(.06)) { const [ax, , az] = at(0, -1.5, 0); sign(b, ax, top + 3.4, az, 10, 5, .3, yaw, uvA(R.i(0, 7)), 1); }
  return b;
}
function condo(x, z, w, d, h, o = {}) {
  const sty = o.sty ?? R.pick([STY.CONDO, STY.CONDO, STY.OFFICE, STY.HOTEL]); const tint = o.tint || (sty === STY.GLASS ? R.pick(GLASSC) : R.pick(WALLS)); const parts = []; let y = 0;
  if (h > 45) { const ph = 9 + R() * 8; parts.push({ w: Math.min(w * 1.35, w + 12), d: Math.min(d * 1.35, d + 12), h: ph, sty: R.chance(.5) ? STY.MALL : STY.OFFICE }); y = ph; }
  if (h > 80 && R.chance(.75)) { const c = .55 + R() * .25; parts.push({ w, d, y, h: h * c - y }); parts.push({ w: w * .76, d: d * .76, y: h * c, h: h * (1 - c) }); if (R.chance(.5)) parts.push({ w: w * .4, d: d * .4, y: h, h: h * .06, sty: STY.PLAIN }); }
  else parts.push({ w, d, y, h: h - y });
  const b = addBuilding({ x, z, sty, tint, parts }); const t = b.h; const tp = parts[parts.length - 1];
  if (R.chance(.8)) own(b, K.stair, { x: x + R.s() * w * .08, y: t, z: z + R.s() * d * .1, s: Math.min(1.3, tp.w / 14), yaw: R.pick([0, PI / 2]) });
  if (h > 60 || R.chance(.25)) own(b, K.ant, { x: x + tp.w * .25, y: t, z: z - tp.d * .2, s: h > 100 ? 2.4 : 1.2 }); if (R.chance(.5)) own(b, K.tank, { x: x - tp.w * .25, y: t, z: z + tp.d * .2, s: 1.4 });
  if (R.chance(h > 45 ? .4 : .22)) { const f = R.i(0, 3), nx = f === 2 ? 1 : f === 3 ? -1 : 0, nz = f === 0 ? 1 : f === 1 ? -1 : 0; const p = parts.find(p => p.y === y) || tp, W = Math.min(nx ? p.d : p.w, 26) * .72; const yy = clamp(h * .55, 14, 60); if (yy + W * .45 < h) sign(b, x + nx * (p.w / 2 + .3), yy, z + nz * (p.d / 2 + .3), W, W * .875, .5, nx ? nx * PI / 2 : nz > 0 ? 0 : PI, uvA(R.i(0, 7)), 1); }
  return b;
}
function perimeter(x0, x1, z0, z1, dist, dep, hf) {
  const run = (a, b, f) => { let t = a; while (t < b - 7) { let w = Math.min(b - t, 13 + R() * 14); if (b - t - w < 8) w = b - t; f(t + w / 2, w - .05); t += w; if (R.chance(.22)) t += 3.5; } };
  run(x0, x1, (t, w) => { const h = hf(); shop(t, z0 + dep / 2, w, dep, h, 1, dist); }); run(x0, x1, (t, w) => { const h = hf(); shop(t, z1 - dep / 2, w, dep, h, 0, dist); });
  run(z0 + dep + 4, z1 - dep - 4, (t, w) => shop(x0 + dep / 2, t, dep, w, hf(), 3, dist)); run(z0 + dep + 4, z1 - dep - 4, (t, w) => shop(x1 - dep / 2, t, dep, w, hf(), 2, dist));
}
function house(x, z) { const w = 7 + R() * 4, d = 8 + R() * 5, h = R.pick([3, 6, 6]); const b = addBuilding({ x, z, sty: STY.HOUSE, tint: R.pick(WALLS), parts: [{ w, d, h }], hpK: .6 }); own(b, K.roof, { x, y: h + CURB, z, sx: w, sy: w * .8, sz: d, c: R.pick([[.55, .18, .1], [.25, .4, .35], [.4, .3, .25], [.2, .3, .5]]) }); return b; }
export const spots = { stalls: [], trees: [], market: [], people: [], temple: [] };
function fillBlock(x0, x1, z0, z1) {
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, W = x1 - x0, D = z1 - z0; const dist = district(cx, cz); const sp = special(cx, cz, x0, x1, z0, z1); if (sp) return;
  const p = 3.6; x0 += p; x1 -= p; z0 += p; z1 -= p; const w = x1 - x0, d = z1 - z0; if (w < 9 || d < 9) return;
  if (dist === 'thonburi') { for (let x = x0 + 7; x < x1 - 6; x += 14) for (let z = z0 + 8; z < z1 - 6; z += 16) { if (R.chance(.72)) house(x + R.s(), z + R.s()); else if (R.chance(.7)) spots.trees.push([x, z, R.chance(.5) ? 'palm' : 'tree']); } if (R.chance(.3)) condo(cx, cz, 18, 18, 30 + R() * 40); return; }
  if (Math.min(w, d) < 42) { const dep = Math.min(12, Math.min(w, d) / 2 - 1); if (w > d) { const run = (z, f) => { let t = x0; while (t < x1 - 8) { const ww = Math.min(x1 - t, 14 + R() * 12); if (R.chance(.85)) shop(t + ww / 2, z, ww - .1, dep, 9 + R() * 9, f, dist); t += ww; } }; run(z0 + dep / 2, 1); run(z1 - dep / 2, 0); } else { let t = z0; while (t < z1 - 8) { const ww = Math.min(z1 - t, 16 + R() * 12); if (R.chance(.8)) condo(cx, t + ww / 2, w * .8, ww - 2, 14 + R() * 30); t += ww; } } return; }
  if (dist === 'yaowarat') { perimeter(x0, x1, z0, z1, dist, 13, () => 13 + Math.floor(R() * 4) * 3.5); if (w > 60) { condo(cx - w * .13, cz, 17, d - 44, 18 + R() * 16); condo(cx + w * .14, cz, 17, d - 44, 16 + R() * 24); } return; }
  if (dist === 'silom') { const k = R(); if (k < .4) { condo(cx - w * .24, cz - d * .2, 28 + R() * 8, 28 + R() * 8, 110 + R() * 110, { sty: R.pick([2, 2, 3, 4]) }); condo(cx + w * .25, cz + d * .2, 26 + R() * 8, 30, 70 + R() * 90, { sty: R.pick([1, 2, 3, 4]) }); condo(cx + w * .27, cz - d * .27, 22, 22, 24 + R() * 30); condo(cx - w * .26, cz + d * .28, 26, 20, 20 + R() * 30); } else if (k < .7) { condo(cx, cz, 38, 38, 140 + R() * 90, { sty: 2 }); for (const [a, b] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) if (R.chance(.8)) condo(cx + a * w * .35, cz + b * d * .35, 20, 20, 18 + R() * 26); } else { perimeter(x0, x1, z0, z1, dist, 12, () => 12 + Math.floor(R() * 5) * 3.5); condo(cx, cz, 28, 28, 80 + R() * 80); } return; }
  if (dist === 'siam') { const k = R(); if (k < .45) { condo(cx, cz, w * .8, d * .7, 34 + R() * 10, { sty: 8, tint: R.pick(GLASSC) }); return; } condo(cx - w * .22, cz, 34, 40, 60 + R() * 80, { sty: R.pick([2, 4]) }); condo(cx + w * .26, cz - d * .22, 26, 30, 40 + R() * 60); condo(cx + w * .26, cz + d * .25, 28, 24, 26 + R() * 20, { sty: 8, tint: R.pick(GLASSC) }); return; }
  if (dist === 'wireless') { const n = R.i(2, 3); for (let i = 0; i < n; i++) condo(cx + (i - (n - 1) / 2) * w * .36, cz + R.s() * d * .16, 22 + R() * 8, 24 + R() * 14, 36 + R() * 90); for (let i = 0; i < 10; i++) spots.trees.push([lerp(x0, x1, R()), R.chance(.5) ? z0 + 2 : z1 - 2, 'tree']); return; }
  const k = R(); perimeter(x0, x1, z0, z1, dist, 12, () => 10 + Math.floor(R() * 4) * 3.5);
  if (w > 60 && d > 50) { if (k < .55) { condo(cx - w * .14, cz, 20, 26 + R() * 12, 22 + R() * 34); condo(cx + w * .15, cz, 20, 26 + R() * 12, 20 + R() * 46); } else condo(cx, cz, 30, 28, 40 + R() * 70); }
}
function wat(x, z, sc = 1, big = 1) { // ubosot with tiered roof, facing east
  const g = new Geo(); const W = 13 * sc, D = 28 * sc, H = 8 * sc; g.box(W + 7, 1.2, D + 8, 0, 0, 0, '#d9d2c2').box(W + 4, 1, D + 5, 0, 1.2, 0, '#e8e2d2').box(W, H, D, 0, 2.2, 0, '#f4efe2');
  for (let i = -4; i <= 4; i++) for (const s of [-1, 1]) { g.box(.8 * sc, H, .8 * sc, s * (W / 2 + 1.6), 2.2, i * D / 9, '#f8f4e8').box(.95 * sc, .7, .95 * sc, s * (W / 2 + 1.6), 1.8 + H, i * D / 9, '#d8a020', { e: .12 }); if (i < 4) g.box(.12, 2.6 * sc, 1.2 * sc, s * (W / 2 + .05), 4, (i + .5) * D / 9, '#c48a18', { e: .5 }); }
  const roof = (w, d, y, h, c1, c2) => { g.extrude([[-w / 2, 0], [-w * .24, h * .42], [0, h], [w * .24, h * .42], [w / 2, 0], [w / 2 - .5, -.2], [0, h - .6], [-w / 2 + .5, -.2]], d, 0, y, 0, c1); g.extrude([[-w / 2 - .02, -.15], [-w * .24, h * .4], [0, h + .1], [w * .24, h * .4], [w / 2 + .02, -.15], [w * .42, -.15], [0, h * .8], [-w * .42, -.15]], .5, 0, y, d / 2, '#e0a92a', { e: .15 }); g.extrude([[-w / 2 - .02, -.15], [-w * .24, h * .4], [0, h + .1], [w * .24, h * .4], [w / 2 + .02, -.15], [w * .42, -.15], [0, h * .8], [-w * .42, -.15]], .5, 0, y, -d / 2, '#e0a92a', { e: .15 }); g.extrude([[-w * .4, 0], [0, h * .8], [w * .4, 0]], d - 1, 0, y - .2, 0, '#8c1c1c'); g.extrude([[-w / 2 + 1.2, .35], [-w * .24, h * .5], [-w * .2, h * .56], [-w / 2 + 2.6, .6]], d - 1.5, 0, y + .15, 0, c2); g.extrude([[w / 2 - 1.2, .35], [w * .24, h * .5], [w * .2, h * .56], [w / 2 - 2.6, .6]], d - 1.5, 0, y + .15, 0, c2); for (const s of [-1, 1]) g.cyl(.22, .02, 3.2 * sc, 0, y + h, s * d / 2, '#f0b830', { rx: s * .45, seg: 5, e: .3 }); };
  roof(W + 8, D + 4, H + 2, 6 * sc, '#c8501c', '#1d6b42'); roof(W + 4.5, D - 3, H + 5 * sc, 7 * sc, '#d2571d', '#1d6b42'); roof(W + 1, D - 10, H + 8.6 * sc, 7.6 * sc, '#d9601f', '#1d6b42');
  const m = new THREE.Mesh(g.geo(), sharedMat); m.position.set(x, CURB, z); m.castShadow = m.receiveShadow = true; G.scene.add(m); addBuilding({ x, z, temple: 1, box: [W + 6, D + 6, H + 16 * sc], cols: [{ x, z, w: W + 6, d: D + 6, y0: 0, y1: H + 12 * sc }] }); return m;
}
function chedi(x, z, r, h, gold = '#e8b030', hill) { const g = new Geo(); let y = 0; if (hill) { g.lathe([[r * 3.4, 0], [r * 3.2, hill * .25], [r * 2.6, hill * .5], [r * 2.2, hill * .8], [r * 1.9, hill], [0, hill]], 0, 0, 0, '#cfc6b2', { seg: 24 }); for (let i = 0; i < 90; i++) { const t = i / 90, a = t * TAU * 2.5; g.ico(1.2 + R(), Math.cos(a) * r * lerp(3.3, 2, t), t * hill * .98, Math.sin(a) * r * lerp(3.3, 2, t), R.pick(['#3f6b2c', '#4f7a34', '#355a28']), { det: 0 }); } y = hill; }
  const p = [[1.25, 0], [1.25, .05], [1.12, .06], [1.12, .11], [1, .12], [1, .16], [.92, .17], [.95, .2], [.86, .28], [.72, .38], [.55, .46], [.42, .5], [.4, .52], [.46, .53], [.46, .58], [.3, .59]]; for (let i = 0; i < 9; i++) { const t = i / 9; p.push([lerp(.3, .07, t), .6 + t * .25], [lerp(.24, .05, t), .615 + t * .25]); } p.push([.05, .86], [.02, .97], [0, 1]); g.lathe(p.map(([a, b]) => [a * r, b * h]), 0, y, 0, gold, { seg: 28, e: .1 });
  const m = new THREE.Mesh(g.geo(), city.goldMat); m.position.set(x, CURB, z); m.castShadow = m.receiveShadow = true; G.scene.add(m); const rr = hill ? r * 3 : r * 1.1; const cols = [{ x, z, w: rr * 1.9, d: rr * 1.9, y0: 0, y1: hill || h * .4 }]; if (hill) cols.push({ x, z, w: r * 2, d: r * 2, y0: hill, y1: hill + h * .5 }); addBuilding({ x, z, temple: 1, box: [rr * 2, rr * 2, y + h], cols }); }
function prang(g, x, z, r, h) { // Khmer style tower with porcelain bands
  const N = 22; const sq = (s, y, hh, c, e = 0) => { g.box(s * 2, hh, s * 1.3, x, y, z, c, { e }).box(s * 1.3, hh, s * 2, x, y, z, c, { e }).box(s * 1.7, hh, s * 1.7, x, y, z, c, { e }); };
  let y = 0; for (let i = 0; i < N; i++) { const t = i / N; const s = r * (t < .45 ? lerp(1, .42, Math.pow(t / .45, .7)) : lerp(.42, .3, (t - .45) / .55) * Math.sqrt(1 - Math.pow((t - .45) / .56, 4))); const hh = h * .9 / N; sq(s, y, hh * .72, ['#d8d2c4', '#c9c0ae', '#e2ddd0'][i % 3]); sq(s * 1.05, y + hh * .72, hh * .28, i % 4 === 1 ? '#5f8f86' : i % 4 === 3 ? '#b8685a' : '#efe8d6', .03); y += hh; } g.cyl(r * .06, .02, h * .1, x, y, z, '#e8b030', { e: .4 }); }
function special(cx, cz, x0, x1, z0, z1) {
  const is = (a, b) => a > x0 && a < x1 && b > z0 && b < z1; const S = city.special;
  if (is(-370, 345)) { // the pixel tower
    const parts = [], w = 37, c = 23, H = 292; parts.push({ w: 58, d: 58, h: 14, sty: STY.MALL }); parts.push({ w: c, d: c, y: 14, h: H - 14 }); const n = 5, s = w / n; const ring = []; for (let i = 0; i < n; i++) ring.push([i, 0]); for (let i = 1; i < n; i++) ring.push([n - 1, i]); for (let i = n - 2; i >= 0; i--) ring.push([i, n - 1]); for (let i = n - 2; i > 0; i--) ring.push([0, i]);
    ring.forEach(([i, j], k) => { const t = k / ring.length; const gaps = [[lerp(40, 140, t), 34], [lerp(140, 262, t), 46 + (k % 3) * 6], [lerp(262, 330, t), 60]]; let y = 14; for (const [g0, gl] of gaps) { const a = Math.round(g0 / 7.2) * 7.2 + (k % 2) * 7.2; if (a > y + 5) parts.push({ dx: (i - (n - 1) / 2) * s, dz: (j - (n - 1) / 2) * s, y, w: s + .02, d: s + .02, h: Math.min(a, H - 6) - y }); y = a + gl; if (y > H) break; } if (y < H - 8) parts.push({ dx: (i - (n - 1) / 2) * s, dz: (j - (n - 1) / 2) * s, y, w: s, d: s, h: H - 6 - y }); });
    const b = addBuilding({ x: cx, z: cz, sty: STY.PIXEL, tint: C('#6d8797'), name: 'pixel', parts, hpK: 2.2, cols: [{ x: cx, z: cz, w: 58, d: 58, y0: 0, y1: 14 }, { x: cx, z: cz, w, d: w, y0: 14, y1: H + CURB }] }); own(b, K.ant, { x: cx + 6, y: H + CURB, z: cz, s: 1.6 }); S.pixel = b; for (const [a, c2] of [[-42, -40], [42, 40], [-42, 40], [42, -40]]) condo(cx + a, cz + c2, 15, 15, 20 + R() * 18); return true;
  }
  if (is(-605, 345)) { const b = addBuilding({ x: cx, z: cz, sty: STY.HOTEL, tint: C('#e8dcc4'), name: 'dome', hpK: 1.8, parts: [{ w: 60, d: 46, h: 22, sty: STY.OFFICE }, { y: 22, w: 46, d: 30, h: 150 }, { y: 172, w: 36, d: 26, h: 34 }, { y: 206, w: 24, d: 22, h: 14 }] }); const g = new Geo(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.cyl(.7, .7, 9, Math.cos(a) * 8, 0, Math.sin(a) * 8, '#f2e8d4'); } g.cyl(9.6, 9.6, 1.4, 0, 9, 0, '#f2e8d4', { seg: 20 }).cyl(8.4, 8.4, .6, 0, 0, 0, '#ffd9a0', { seg: 20, e: 1.2 }); const dm = []; for (let i = 0; i <= 10; i++) { const t = i / 10 * PI / 2; dm.push([Math.cos(t) * 9, Math.sin(t) * 10.5]); } g.lathe(dm, 0, 10.4, 0, '#f0b32e', { seg: 24, e: .45 }).cyl(.4, .05, 6, 0, 20.5, 0, '#f0b32e', { e: .4 }); deco(b, g, cx, b.h, cz).material = city.goldMat; S.dome = b; perimeter(x0 + 4, x1 - 4, z0 + 4, z1 - 4, 'bangrak', 10, () => 12 + R() * 6); return true; }
  if (is(-250, -600)) { const tint = C('#d9c39a'); const b = addBuilding({ x: cx, z: cz, sty: STY.HOTEL, tint, name: 'baiyoke', hpK: 2, parts: [{ w: 74, d: 70, h: 26, sty: STY.OFFICE }, { y: 26, w: 40, d: 40, h: 60 }, { y: 86, w: 34, d: 34, h: 136 }, { y: 222, w: 26, d: 26, h: 34 }] }); const g = new Geo(); g.cyl(17, 17, 7, 0, 0, 0, '#cbb68c', { seg: 24 }).cyl(17.2, 17.2, 2, 0, 2.5, 0, '#ffe2a8', { seg: 24, e: 1.6 }).cyl(14, 9, 10, 0, 7, 0, '#d9c39a', { seg: 20 }).cyl(5, 4, 12, 0, 17, 0, '#c0aa80').cyl(.9, .2, 34, 0, 29, 0, '#d8d8d8').ico(1.2, 0, 62, 0, '#ff2010', { e: 6 }); deco(b, g, cx, b.h, cz); S.baiyoke = b; return true; }
  if (is(370, -720)) { const t = C('#dcdad2'); const b = addBuilding({ x: cx, z: cz, sty: STY.OFFICE, tint: t, name: 'elephant', hpK: 1.4, parts: [{ dx: -28, w: 16, d: 24, h: 84 }, { dx: 2, w: 16, d: 24, h: 84 }, { dx: 30, w: 16, d: 24, h: 84 }, { dx: 0, y: 84, w: 78, d: 24, h: 26 }, { dx: 44, y: 34, w: 12, d: 18, h: 62 }] }); const g = new Geo(); for (const s of [-1, 1]) g.cyl(3, 3, .8, 26, 14, s * 12.2, '#1a1a1a', { rx: PI / 2, seg: 20 }).cyl(4.2, 4.2, .5, 26, 14, s * 12.1, '#e8c23a', { rx: PI / 2, seg: 20, e: .4 }).box(3, 14, 2.4, 44, -10, s * 8, '#f6f2e4', { rz: .3 }).box(22, 20, 1.6, 4, 0, s * 12.6, '#c0463a'); deco(b, g, cx, 84, cz); S.elephant = b; return true; }
  if (is(-250, 460)) { const t = C('#8fa6b8'); const b = addBuilding({ x: cx, z: cz, sty: STY.OFFICE, tint: t, name: 'robot', hpK: 1.3, parts: [{ w: 44, d: 32, h: 26 }, { y: 26, w: 38, d: 28, h: 24 }, { y: 50, w: 30, d: 24, h: 18 }, { y: 68, w: 20, d: 18, h: 14, sty: STY.PLAIN }] }); const g = new Geo(); for (const s of [-1, 1]) g.cyl(3, 3, .8, s * 5, 7, 9.2, '#f4f0dc', { rx: PI / 2, seg: 20, e: .8 }).cyl(1.6, 1.6, .9, s * 5, 7, 9.4, '#181818', { rx: PI / 2, seg: 16 }).cyl(.5, .3, 13, s * 6, 14, 0, '#c8ccd0').box(3.4, 3.4, 3.4, s * 23.5, -26, 0, '#4a5a68').box(3.4, 3.4, 3.4, s * 20.5, -8, 0, '#4a5a68'); g.box(12, 1, .5, 0, 2.6, 9.2, '#a02020'); deco(b, g, cx, 68, cz); S.robot = b; for (const a of [-1, 1]) condo(cx + a * 40, cz, 18, 60, 24); return true; }
  if (is(-490, -600)) { chedi(cx, cz, 11, 46, '#e8b030', 34); S.mount = [cx, cz]; for (let i = 0; i < 16; i++) spots.trees.push([R.chance(.5) ? x0 + 5 : x1 - 5, lerp(z0 + 5, z1 - 5, R()), 'tree']); return true; }
  if (is(-370, -110)) { wat(cx - 18, cz, 1.1); chedi(cx + 24, cz - 16, 8, 34); chedi(cx + 24, cz + 20, 5, 20, '#f0eee6'); chedi(cx + 38, cz + 6, 4, 17, '#f0eee6'); spots.temple.push([cx, cz]); for (let i = 0; i < 14; i++) spots.trees.push([lerp(x0 + 5, x1 - 5, R()), R.chance(.5) ? z0 + 5 : z1 - 5, R.chance(.4) ? 'palm' : 'tree']); return true; }
  if (is(250, 115)) { spots.market.push([x0, x1, z0, z1]); return true; } if (is(-250, -110)) { spots.market.push([x0, x1, z0, z1]); return true; }
  return false;
}
export function buildCity() {
  R = RNG(2024); city.mat = facadeMaterial(); city.goldMat = propMat({ roughness: .32, metalness: .75 }, { key: 'gold' });
  stat = boxInstanced(city.mat, CAP); dyn = boxInstanced(city.mat, DCAP); stat.name = 'bld'; dyn.name = 'dyn'; dyn.count = 0; city.stat = stat; city.dyn = dyn; G.scene.add(stat, dyn); decorKinds(); city.K = K;
  for (let i = 0; i < XL.length - 1; i++) for (let j = 0; j < ZL.length - 1; j++) {
    const x0 = XL[i][0] + XL[i][1], x1 = XL[i + 1][0] - XL[i + 1][1], z0 = ZL[j][0] + ZL[j][1], z1 = ZL[j + 1][0] - ZL[j + 1][1]; const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    if (cx > -190 && cx < 190 && cz > -170 && cz < 170) continue;
    if (z0 < CANAL.z0 && z1 > CANAL.z1) { fillBlock(x0, x1, z0, CANAL.z0 - 3); fillBlock(x0, x1, CANAL.z1 + 3, z1); continue; } fillBlock(x0, x1, z0, z1);
  }
  // river strip east
  for (let j = 0; j < ZL.length - 1; j++) { const z0 = ZL[j][0] + ZL[j][1] + 4, z1 = ZL[j + 1][0] - ZL[j + 1][1] - 4; if (z0 < CANAL.z1 && z1 > CANAL.z0) continue; let e = -1e9; for (let z = z0; z <= z1; z += 5) e = Math.max(e, riverE(z)); e += 9; const w = -770 - 8 - 3.6 - e; if (w > 12) { let t = z0; while (t < z1 - 14) { const d = Math.min(z1 - t, 20 + R() * 20); if (R.chance(.8)) { if (R.chance(.3)) condo(e + w / 2, t + d / 2, Math.min(w, 26), d - 3, 40 + R() * 70, { sty: 4 }); else shop(e + w / 2, t + d / 2, Math.min(w, 18), d - 2, 9 + R() * 8, 2, 'bangrak'); } t += d; } } }
  // Thonburi
  for (let i = 0; i < XW.length - 1; i++) for (let j = 0; j < ZL.length - 1; j++) fillBlock(XW[i][0] + XW[i][1], XW[i + 1][0] - XW[i + 1][1], ZL[j][0] + ZL[j][1], ZL[j + 1][0] - ZL[j + 1][1]);
  for (let z = -930; z < 800; z += 17) { const e = riverW(z) - 9; if (Math.abs(z + 60) < 75 || Math.abs(z - 400) < 26 || Math.abs(z + 660) < 24 || (z > 440 && z < 600)) continue; if (R.chance(.7)) house(e - 6, z); if (R.chance(.6)) house(e - 26, z + 4); if (R.chance(.4)) spots.trees.push([e - 42, z, 'palm']); }
  { const x = -1118, z = 520; const b = addBuilding({ x, z, sty: STY.MALL, tint: C('#c9a86a'), name: 'mall', parts: [{ w: 44, d: 120, h: 34 }, { w: 34, d: 90, y: 34, h: 14 }], hpK: 1.4 }); condo(-1120, 610, 26, 26, 190, { sty: 2 }); condo(-1120, 660, 26, 26, 150, { sty: 2 }); sign(b, x + 22.4, 22, z, 60, 20, .6, PI / 2, uvA(3), 1); }
  // Wat Arun
  { const g = new Geo(), x = -1122, z = -60; g.box(56, 4, 56, 0, 0, 0, '#d8d0be').box(48, 4, 48, 0, 4, 0, '#cfc6b2').box(38, 4, 38, 0, 8, 0, '#e2dbc9'); for (let k = 0; k < 4; k++) for (let s = 0; s < 12; s++) { const a = k * PI / 2; g.box(5, .7, 1.1, Math.sin(a) * (28 - s * 1.05), s * 1, Math.cos(a) * (28 - s * 1.05), '#bdb39e', { ry: a }); } prang(g, 0, 0, 13, 72); g.xf = new THREE.Matrix4().makeTranslation(0, 12, 0); const g2 = g; g2.xf = null; for (const [a, c] of [[-22, -22], [22, 22], [-22, 22], [22, -22]]) { prang(g2, a, c, 5.4, 32); }
    const m = new THREE.Mesh(g.geo(), sharedMat); m.position.set(x, CURB, z); m.castShadow = m.receiveShadow = true; G.scene.add(m); addBuilding({ x, z, temple: 1, name: 'watarun', box: [56, 56, 76], cols: [{ x, z, w: 56, d: 56, y0: 0, y1: 12 }, { x, z, w: 26, d: 26, y0: 12, y1: 40 }] }); city.special.watarun = [x, z]; wat(-1118, 4, .8); }
  stat.count = city.parts; G.scene.add(city.z = depthTwin(stat)); stat.instanceMatrix.needsUpdate = true; stat.computeBoundingSphere?.();
}
// ---------- queries ----------
export function surfaceY(x, z, yRef, pad = 0) { let y = terrainH(x, z); city.grid.query(x - pad, z - pad, x + pad, z + pad, c => { if (x > c.x0 - pad && x < c.x1 + pad && z > c.z0 - pad && z < c.z1 + pad && c.y1 <= yRef && c.y1 > y) y = c.y1; }); if (G.trainY) y = G.trainY(x, z, yRef, y); return y; }
export function colsNear(x, z, r, f) { city.grid.query(x - r, z - r, x + r, z + r, c => { if (c.x1 > x - r && c.x0 < x + r && c.z1 > z - r && c.z0 < z + r) f(c); }); }
export function rayCity(o, d, max) { // vs collider boxes, coarse
  let best = max; const x0 = Math.min(o.x, o.x + d.x * max), x1 = Math.max(o.x, o.x + d.x * max), z0 = Math.min(o.z, o.z + d.z * max), z1 = Math.max(o.z, o.z + d.z * max);
  city.grid.query(x0, z0, x1, z1, c => { let a = 0, b = best; for (const [oo, dd, lo, hi] of [[o.x, d.x, c.x0, c.x1], [o.y, d.y, c.y0, c.y1], [o.z, d.z, c.z0, c.z1]]) { if (Math.abs(dd) < 1e-6) { if (oo < lo || oo > hi) return; } else { let t0 = (lo - oo) / dd, t1 = (hi - oo) / dd; if (t0 > t1) [t0, t1] = [t1, t0]; a = Math.max(a, t0); b = Math.min(b, t1); if (a > b) return; } } if (a > 0) best = a; }); return best;
}
// ---------- destruction ----------
let sLo = 1e9, sHi = -1; const touchSty = i => { sLo = Math.min(sLo, i); sHi = Math.max(sHi, i); }; let mDirty = false, mLo = 1e9, mHi = -1;
function setSty(b) { for (const p of b.parts) { stat.aSty.setXYZW(p.i, p.sty, p.seed, b.dmg, b.burn ? -b.burn : b.pw); touchSty(p.i); } }
export function setPower(b, v) { if (b.pw === v) return; b.pw = v; setSty(b); for (const e of b.decor) { if (e.kind === K.sign) { e.em = v; K.sign.dirty = true; } } }
export function blackout(x, z, r) { let n = 0; for (const b of city.blds) if (b.alive && b.pw && !b.temple && hyp(b.x - x, b.z - z) < r) { setPower(b, 0); n++; } return n; }
export function hitBuilding(b, dmg, px, py, pz, dx = 0, dz = 0, by = 'liz') { if (b === G.guide && by !== 'boss') dmg *= .02;
  if (!b.alive) return; const L = G.L;
  if (b.temple) { if (by === 'liz') emit('temple', b); return; }
  const first = b.dmg === 0; b.hp -= dmg; b.dmg = clamp(1 - b.hp / b.max, .12, 1); b.shake = .5; setSty(b);
  const s = clamp(Math.sqrt(dmg) * .35, .3, 5), n = Math.min(10, 3 + dmg * .06 | 0); py = clamp(py, 1, b.h - .5);
  for (let i = 0; i < n; i++) spawnChunk(b.parts[i % b.parts.length], [s * (.4 + Math.random()), s * (.4 + Math.random()), s * (.3 + Math.random() * .6)], px, py + Math.random() * s * 2, pz, dx * -4 + (Math.random() - .5) * 9, 3 + Math.random() * 6, dz * -4 + (Math.random() - .5) * 9);
  G.fx?.dust(px, py, pz, s * 2.2, 5 + n, '#a89c8c'); G.fx?.glass(px, py, pz, s * 1.5, 14); G.audio?.crack(px, pz, clamp(s / 3, .2, 1.2));
  if (first) emit('bldgHit', b); if (b.hp <= 0) collapse(b, px, py, pz, dx, dz, by);
}
// set it alight: burns for a while, then stands there black for the rest of the game
const fires = []; let fT = 0;
export function ignite(b, k = 1) { if (!b.alive || b.temple) return; if (!b.burn) { fires.push(b); for (const e of b.decor) if (e.kind === K.sign) { e.em = 0; K.sign.dirty = true; } } b.fireT = Math.max(b.fireT || 0, 55 + Math.random() * 50); b.burn = Math.max(b.burn || 0, clamp(k, .5, 1)); b.pw = 0; setSty(b); }
function updFires(dt) { if (!fires.length || (fT -= dt) > 0) return; fT = .11; const c = G.camera.position; let bud = 7; for (let i = fires.length - 1; i >= 0; i--) { const b = fires[i]; b.fireT -= .11; if (!b.alive) { fires.splice(i, 1); continue; } if (b.fireT <= 0) { b.burn = .38; setSty(b); fires.splice(i, 1); continue; } } for (let n = 0; n < Math.min(14, fires.length) && bud > 0; n++) { const b = fires[Math.random() * fires.length | 0]; if (!b) continue; const d = hyp(b.x - c.x, b.z - c.z); if (d > 900 + G.L * 8) continue; bud--; const s = clamp(Math.min(b.w, b.d) * .32, 2, 14), sd = Math.random() * 4 | 0, u = (Math.random() - .5); const x = b.x + (sd < 2 ? (sd ? .52 : -.52) : u) * b.w, z = b.z + (sd < 2 ? u : (sd > 2 ? .52 : -.52)) * b.d, top = Math.random() < .5, y = top ? b.h : b.h * (.15 + Math.random() * .8); G.fx.p({ ty: 0, x: top ? b.x + u * b.w * .7 : x, y, z: top ? b.z + (Math.random() - .5) * b.d * .7 : z, vx: 1.5, vy: 5 + s * .5, vz: .8, s: s * .5, g: s * .34, t: 0, l: 3 + Math.random() * 2, r: .09, gg: .085, b: .08, a: .72, dr: .25, gv: -.6, rot: Math.random() * 6, vr: .3, hot: 1.25, cl: 1.5, e: 1.2 }); } }
const slot = []; // dynamic pieces list
function piece(P, dim, off, x, y, z) { return { dim, off, full: [P.w, P.h, P.d], sty: [P.sty, P.seed, 0, 0], tint: P.tint, p: new THREE.Vector3(x, y, z), q: new THREE.Quaternion() }; }
export function spawnChunk(P, dim, x, y, z, vx, vy, vz, off) {
  if (!P) return; if (city.chunks.length > 980) { const k = city.chunks.findIndex(c => c.rest); city.chunks.splice(k < 0 ? 0 : k, 1); }
  const c = piece(P, dim, off || [(Math.random() - .5) * P.w * .6, Math.random() * P.h * .6, P.d / 2 - dim[2] / 2], x, y, z); c.sty[2] = .7; c.v = new THREE.Vector3(vx, vy, vz); c.w = new THREE.Vector3(Math.random() - .5, Math.random() - .5, Math.random() - .5).multiplyScalar(6 / Math.max(1, Math.max(...dim) * .4)); c.t = 0; c.life = 9 + Math.random() * 9; c.r = Math.min(...dim) * .5; c.R = Math.max(...dim) * .5; if (!off) c.q.set(Math.random(), Math.random(), Math.random(), 1).normalize(); city.chunks.push(c); return c;
}
export function collapse(b, px, py, pz, dx, dz, by) {
  if (!b.alive) return; b.alive = false; b.dmg = 1; for (const c of b.cols) city.grid.del(c, c.x0, c.z0, c.x1, c.z1);
  m4.makeScale(0, 0, 0); for (const p of b.parts) { stat.setMatrixAt(p.i, m4); mLo = Math.min(mLo, p.i); mHi = Math.max(mHi, p.i); mDirty = true; }
  const busy = city.tips.length + city.pans.length > (G.L > 165 ? 9 : 13); let nd = busy ? 99 : 0; for (const e of b.decor) { e.kind.remove(e); if (nd++ < 14 && e.kind !== K.awn) G.toss?.(e, (Math.random() - .5) * 8, 4 + Math.random() * 6, (Math.random() - .5) * 8); }
  const l = hyp(dx, dz) || 1; dx /= l; dz /= l; if (!isFinite(dx) || (dx === 0 && dz === 0)) { const a = Math.random() * TAU; dx = Math.cos(a); dz = Math.sin(a); }
  const mw = Math.min(b.w, b.d); emit('collapse', { b, by }); if (busy) { rubble(b); b.deco.forEach(m => m.visible = false); if (Math.random() < .5) G.fx?.dust(b.x, b.h * .3, b.z, Math.max(mw, b.h * .4) * .6, 6, '#b3a794'); if (Math.random() < .2) G.audio?.collapse(b.x, b.z, .6); return; } G.audio?.collapse(b.x, b.z, clamp(b.h / 60, .25, 2));
  if (b.h > 24 && b.h / mw > 1.35) {
    const yc = clamp(py, b.h * .06, b.h * .3) + b.y0; const ax = Math.abs(dx) > Math.abs(dz); if (ax) { dx = Math.sign(dx); dz *= .25; } else { dz = Math.sign(dz); dx *= .25; } const n = hyp(dx, dz); dx /= n; dz /= n;
    const T = { b, pv: new THREE.Vector3(b.x + dx * mw * .32, yc, b.z + dz * mw * .32), axis: new THREE.Vector3(dz, 0, -dx).normalize(), a: 0, av: .03, H: b.h - yc, dx, dz, up: [], lo: [], hitN: 0, t: 0, by, dom: 0 };
    for (const P of b.parts) { const y0 = P.y, y1 = P.y + P.h; if (y1 <= yc + .5) T.lo.push(piece(P, [P.w, P.h, P.d], [0, 0, 0], P.x, y0 + P.h / 2, P.z)); else if (y0 >= yc) T.up.push(piece(P, [P.w, P.h, P.d], [0, 0, 0], P.x, y0 + P.h / 2, P.z)); else { const h1 = yc - y0, h2 = y1 - yc; T.lo.push(piece(P, [P.w, h1, P.d], [0, 0, 0], P.x, y0 + h1 / 2, P.z)); T.up.push(piece(P, [P.w, h2, P.d], [0, h1, 0], P.x, yc + h2 / 2, P.z)); } }
    for (const p of [...T.up, ...T.lo]) { p.sty[2] = .85; p.p0 = p.p.clone(); } T.deco = b.deco.map(m => ({ m, p0: m.position.clone() })); city.tips.push(T); G.fx?.dust(b.x, yc, b.z, mw * .6, 18, '#b3a794'); G.shake?.(b.h * .012, b.x, b.z);
  } else {
    const S = { b, v: 0, y: 0, t: 0, ps: b.parts.map(P => { const p = piece(P, [P.w, P.h, P.d], [0, 0, 0], P.x, P.y + P.h / 2, P.z); p.sty[2] = 1; p.p0 = p.p.clone(); return p; }), dx, dz }; city.pans.push(S); b.deco.forEach(m => m.visible = false);
    const k = clamp(Math.cbrt(b.w * b.d * b.h) * .16, .8, 4), n = Math.min(14, 5 + b.h * .3 | 0); for (let i = 0; i < n; i++) { const a = Math.random() * TAU; spawnChunk(b.parts[i % b.parts.length], [k * (.5 + Math.random()), k * (.5 + Math.random()), k * .6], b.x + Math.cos(a) * b.w * .5, Math.random() * b.h, b.z + Math.sin(a) * b.d * .5, Math.cos(a) * 5 + dx * 7, 2 + Math.random() * 7, Math.sin(a) * 5 + dz * 7); }
    G.fx?.dust(b.x, b.h * .3, b.z, Math.max(mw, b.h * .4) * .55, 16, '#b3a794'); G.shake?.(b.h * .01 + .1, b.x, b.z);
  }
}
function rubble(b, s = 1) { if (K.rubble.ents.length < 880) K.rubble.add({ x: b.x, y: b.y0 - .1, z: b.z, sx: b.w * 1.15 * s, sz: b.d * 1.15 * s, sy: clamp(b.h * .35, 3, 16), yaw: 0 }); }
function shatter(T) {
  const om = T.axis.clone().multiplyScalar(T.av), r = v2, vv = new THREE.Vector3(); let tot = 0; for (const p of T.up) tot += p.dim[0] * p.dim[1] * p.dim[2]; const cs = Math.max(3.2, Math.cbrt(tot / 70)); T.done = true;
  for (const p of T.up) { const nx = clamp(Math.round(p.dim[0] / cs), 1, 5), ny = clamp(Math.round(p.dim[1] / cs / 1.3), 1, 14), nz = clamp(Math.round(p.dim[2] / cs), 1, 5); const d = [p.dim[0] / nx, p.dim[1] / ny, p.dim[2] / nz]; const P = { w: p.full[0], h: p.full[1], d: p.full[2], sty: p.sty[0], seed: p.sty[1], tint: p.tint };
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) { if (nx > 2 && nz > 2 && i > 0 && i < nx - 1 && k > 0 && k < nz - 1) continue; const ox = (i + .5) * d[0] - p.dim[0] / 2, oy = (j + .5) * d[1] - p.dim[1] / 2, oz = (k + .5) * d[2] - p.dim[2] / 2; v1.set(ox, oy, oz).applyQuaternion(p.q).add(p.p); r.copy(v1).sub(T.pv); vv.crossVectors(om, r).multiplyScalar(.45); const c = spawnChunk(P, d.map(q => q * .97), v1.x, Math.max(v1.y, 1), v1.z, vv.x + (Math.random() - .5) * 9, Math.max(vv.y * .3, -8) + Math.random() * 9, vv.z + (Math.random() - .5) * 9, [p.off[0] + ox, p.off[1] + j * d[1], p.off[2] + oz]); c.q.copy(p.q); }
  }
  const n = 9; for (let i = 0; i < n; i++) { const h = T.H * (i + .5) / n; v1.set(0, h, 0).applyAxisAngle(T.axis, T.a).add(T.pv); G.fx?.dust(v1.x, 2, v1.z, T.b.w * .7 + 4, 7, '#b3a794'); G.crush?.(v1.x, v1.z, T.b.w * .7); if (i % 3 === 1) K.rubble.ents.length < 880 && K.rubble.add({ x: v1.x, y: -.1, z: v1.z, sx: T.b.w * 1.2, sz: T.b.w * 1.2, sy: 7, yaw: Math.random() * 3 }); }
  G.shake?.(T.H * .03, T.b.x, T.b.z); G.audio?.boom(T.b.x, T.b.z, clamp(T.H / 80, .4, 2)); T.deco.forEach(d => d.m.visible = false);
}
export function updateCity(dt) {
  updFires(dt);
  let n = 0; const put = (p, sc = 1) => { if (n >= DCAP) return; m4.compose(v0.set(0, -p.dim[1] / 2, 0).applyQuaternion(p.q).add(p.p), p.q, s0.set(p.dim[0] * sc, p.dim[1] * sc, p.dim[2] * sc)); dyn.setMatrixAt(n, m4); dyn.aDim.setXYZ(n, ...p.dim); dyn.aOff.setXYZ(n, ...p.off); dyn.aFull.setXYZ(n, ...p.full); dyn.aSty.setXYZW(n, ...p.sty); dyn.instanceColor.setXYZ(n, ...p.tint); n++; };
  for (let i = city.tips.length - 1; i >= 0; i--) {
    const T = city.tips[i]; T.t += dt;
    if (!T.done) {
      T.av += (12 / T.H) * Math.sin(T.a + .06) * dt * (T.t < 1.2 ? .8 : 2.1); T.a += T.av * dt; const sink = Math.min(T.pv.y * .5, T.a * 6); q0.setFromAxisAngle(T.axis, T.a); const jit = T.t < 1.4 ? .12 : 0;
      for (const p of T.up) { p.p.copy(p.p0).sub(T.pv).applyQuaternion(q0).add(T.pv); p.p.y -= sink; p.p.x += (Math.random() - .5) * jit; p.q.copy(q0); put(p); } for (const d of T.deco) { d.m.position.copy(d.p0).sub(T.pv).applyQuaternion(q0).add(T.pv); d.m.position.y -= sink; d.m.quaternion.copy(q0); }
      for (const p of T.lo) put(p); if (Math.random() < dt * 14) { G.fx?.dust(T.pv.x + (Math.random() - .5) * T.b.w, T.pv.y, T.pv.z + (Math.random() - .5) * T.b.d, T.b.w * .35, 2, '#a89c8c'); }
      let hit = T.a > 1.42; if (T.a > .25) for (let k = 3; k <= 8; k++) { v1.set(0, T.H * k / 8, 0).applyAxisAngle(T.axis, T.a).add(T.pv); v1.y -= sink; if (v1.y < 4) hit = true; colsNear(v1.x, v1.z, T.b.w * .25, c => { if (c.b.alive && c.b !== T.b && c.y1 > v1.y - T.b.w * .4) { if (c.b.temple) { hit = true; emit('templeSaved'); return; } if (!T.seen) T.seen = new Set(); if (!T.seen.has(c.b)) { T.seen.add(c.b); T.dom++; hitBuilding(c.b, Math.sqrt(T.b.w * T.b.d * T.H) * 1.1, v1.x, Math.min(v1.y, c.y1), v1.z, T.dx, T.dz, T.by === 'liz' ? 'domino' : T.by); if (c.b.alive || c.b.h > T.H * .55) hit = true; } } }); }
      if (hit) shatter(T);
    } else { const k = T.t2 = (T.t2 || 0) + dt; for (const p of T.lo) { if (k > 3) p.p.y -= dt * p.dim[1] * .5; put(p); } if (k > 3 && !T.rub) { T.rub = 1; rubble(T.b); G.fx?.dust(T.b.x, 2, T.b.z, T.b.w * .5, 8, '#a89c8c'); } if (k > 5.2) city.tips.splice(i, 1); }
  }
  for (let i = city.pans.length - 1; i >= 0; i--) { const S = city.pans[i]; S.t += dt; S.v += 9 * dt * (1 + S.b.h * .02); S.y += S.v * dt; const k = S.y / S.b.h; q0.setFromAxisAngle(v1.set(S.dz, 0, -S.dx), Math.min(.3, k * .35)); if (Math.random() < dt * 20) { const a = Math.random() * TAU; G.fx?.dust(S.b.x + Math.cos(a) * S.b.w * .6, 1.5, S.b.z + Math.sin(a) * S.b.d * .6, S.b.w * .3 + 1, 2, '#b3a794'); } for (const p of S.ps) { p.p.copy(p.p0); p.p.y -= S.y; p.p.x += (Math.random() - .5) * .15; p.q.copy(q0); if (p.p.y + p.dim[1] / 2 > 0) put(p); } if (k > .82) { rubble(S.b); G.audio?.boom(S.b.x, S.b.z, clamp(S.b.h / 60, .2, .8)); city.pans.splice(i, 1); } }
  const gv = 9.8 * Math.pow(Math.max(G.L, 6) / 6, .25);
  for (let i = city.chunks.length - 1; i >= 0; i--) { const c = city.chunks[i]; c.t += dt; if (!c.rest) { c.v.y -= gv * dt; c.p.addScaledVector(c.v, dt); const wl = c.w.length(); if (wl > .01) { q0.setFromAxisAngle(v1.copy(c.w).divideScalar(wl), wl * dt); c.q.premultiply(q0); } const g = terrainH(c.p.x, c.p.z); const wet = g < WATER_Y; if (wet && c.p.y < WATER_Y && !c.spl) { c.spl = 1; G.fx?.splash(c.p.x, c.p.z, c.R * 1.2); } if (c.p.y - c.r * .8 < g) { c.p.y = g + c.r * .8; if (c.v.y < -6 && c.R > 2.5 && Math.random() < .5) G.fx?.dust(c.p.x, g + 1, c.p.z, c.R * 1.4, 2, '#a89c8c'); c.v.y = -c.v.y * .22; c.v.x *= .55; c.v.z *= .55; c.w.multiplyScalar(.5); if (c.v.lengthSq() < 1.2) c.rest = true; } } else if (c.t > c.life) { c.p.y -= dt * c.R * .5; if (c.t > c.life + 5) { city.chunks.splice(i, 1); continue; } } put(c); }
  dyn.count = n; dyn.visible = n > 0; if (n) for (const [a, k] of [[dyn.instanceMatrix, 16], [dyn.aDim, 3], [dyn.aOff, 3], [dyn.aFull, 3], [dyn.aSty, 4], [dyn.instanceColor, 3]]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * k); a.needsUpdate = true; }
  if (sHi >= 0) { const a = stat.aSty; a.clearUpdateRanges(); a.addUpdateRange(sLo * 4, (sHi - sLo + 1) * 4); a.needsUpdate = true; sLo = 1e9; sHi = -1; }
  if (mDirty) { const a = stat.instanceMatrix; a.clearUpdateRanges(); a.addUpdateRange(mLo * 16, (mHi - mLo + 1) * 16); a.needsUpdate = true; mDirty = false; mLo = 1e9; mHi = -1; }
}
