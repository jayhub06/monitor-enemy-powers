// ---------- Which body he is wearing, and the moment he stops wearing the last one. ----------
import { THREE, clamp, smooth, lerp } from './util.js'; import { G } from './g.js'; import { LU, BLK, SJ, bodyR, lizardGeometry, lizardMaterial } from './lizmesh.js'; import { recipe, build } from './recipes.js'; import { bio, has } from './bio.js'; import { skin, LAST } from './forms.js'; import { bodyKey as hw } from './body.js'; import { setRig } from './rig.js';
export const body = { cur: null, next: null, key: 'n1' }; const OLD = []; let base = null;
// what he fought last decides this
const keyOf = f => 'n' + f;
// make the next one early, while there is something else to look at
export function prep(f) { const k = keyOf(f); if (k === 'n1' || body.key === k || body.next?.key === k) return; if (body.next) { body.next.geo.dispose(); body.next.hide.dispose(); } body.next = build(recipe(k.slice(1))); const R = G.renderer; if (R?.initTexture) { R.initTexture(body.next.hide.map); R.initTexture(body.next.hide.gm); } }
function wear(l, stage, snap) {
  const k = keyOf(stage), m = l.mesh, mt = m.material; if (!base) base = { map: mt.map, nm: mt.normalMap, r: mt.roughness, me: mt.metalness, ns: mt.normalScale.x };
  const o = body.cur; if (k !== 'n1') prep(stage); const n = k === 'n1' ? null : body.next; body.next = null; body.cur = n; body.key = k;
  const h = n?.hide; m.geometry = n ? n.geo : lizardGeometry(); mt.map = h ? h.map : base.map; mt.normalMap = h ? h.nm : base.nm; mt.roughness = h ? h.rough : base.r; mt.metalness = h ? h.metal : base.me; mt.normalScale.setScalar(h ? h.ns : base.ns);
  LU.uGm.value = h ? h.gm : BLK; LU.uOwn.value = n ? 1 : 0; LU.uSeam.value = n?.R.seam || 0; if (n) LU.uPC.value.set(n.R.hide.sw[5]); else LU.uPC.value.setRGB(.50, .47, .36);
  if (n?.R.c0) { LU.uMyC.value[0].set(n.R.c0); LU.uMyC.value[1].set(n.R.c1); }
  l.R = n ? SJ.map(s => hw(s, n.R.prof)) : SJ.map(s => bodyR(s)); l.sp1 = n?.R.sp || null; l.nu = n?.R.nu || null; if (!!l.arms4 !== !!n?.R.arms4) { l.inOk = false; l.arm2 = null; } l.arms4 = !!n?.R.arms4; l.nl = n?.R.nl || 1; l.al = n?.R.al || 0; l.ap = n?.R.ap || null; l.kn = n?.R.kn || 0; l.sl = n?.R.sl || null; l.own = !!n; l.qd = n?.R.qd || null; l.shw = n?.R.shw || null; l.stw = n?.R.stw || 1; l.hum = n?.R.hum || null; l.tu = n?.R.tu || null; l.jr = n?.R.jr || 0; setRig(l, n?.geo); LU.uGo.value = n?.R.gold ? 1 : 0; { const e = n?.R.eyeC; LU.uEy.value.set(...(e || [1, .1, .05]), e ? 1 : 0); } skin.to(n ? n.R.fm : null, snap); if (o) { o.hide.dispose(); OLD.push(o.geo); while (OLD.length > 3) OLD.shift().dispose(); } G.ui?.myth?.(!snap); }
export function syncBody(dt) { const l = G.liz; skin.tick(dt); if (!l || bio.m && !bio.m.b) return; const f = bio.m ? bio.m.f : bio.form; if (keyOf(f) !== body.key) wear(l, f, !bio.m && !bio.sw && f !== 'sol'); }
// put something on for a moment, have a look, and put the old one back exactly as it was
export function tryOn(f, fn) { const l = G.liz, k = keyOf(f), k0 = body.key, o = body.cur, nx = body.next; if (k === k0) { fn(); return; } const mine = nx && nx.key === k; body.cur = null; body.next = mine ? nx : null; wear(l, f, true); try { fn(); } finally { const n = body.cur; body.cur = null; body.next = o; if (k0 === 'n1') body.next = null; wear(l, k0.slice(1), true); if (mine) body.next = nx; else { body.next = nx; if (n) { n.hide.dispose(); n.geo.dispose(); } } } }
void THREE; void clamp; void smooth; void lerp; void lizardMaterial;
