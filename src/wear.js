// ---------- Which body he is wearing, and the moment he stops wearing the last one. ----------
import { THREE, clamp, smooth, lerp } from './util.js'; import { G } from './g.js'; import { LU, BLK, SJ, bodyR, lizardGeometry, lizardMaterial } from './lizmesh.js'; import { recipe, build, LEADS } from './recipes.js'; import { bio, has } from './bio.js'; import { skin } from './forms.js'; import { bodyKey as hw } from './body.js';
export const body = { cur: null, next: null, key: 'n1' }; const OLD = []; let base = null;
const keyOf = (s_, my, s = Math.min(7, s_)) => my.length && s >= 5 ? 'm' + my.join() + s : 'n' + Math.min(5, s);
// make the next one early, while there is something else to look at
export function prep(stage, myths) { const k = keyOf(stage, myths); if (k === 'n1' || body.key === k || body.next?.key === k) return; if (body.next) { body.next.geo.dispose(); body.next.hide.dispose(); } body.next = build(recipe(stage, myths, has)); const R = G.renderer; if (R?.initTexture) { R.initTexture(body.next.hide.map); R.initTexture(body.next.hide.gm); } }
function wear(l, stage, myths, snap) {
  const k = keyOf(stage, myths), m = l.mesh, mt = m.material; if (!base) base = { map: mt.map, nm: mt.normalMap, r: mt.roughness, me: mt.metalness, ns: mt.normalScale.x };
  const o = body.cur; if (k !== 'n1') prep(stage, myths); const n = k === 'n1' ? null : body.next; body.next = null; body.cur = n; body.key = k;
  const h = n?.hide; m.geometry = n ? n.geo : lizardGeometry(); mt.map = h ? h.map : base.map; mt.normalMap = h ? h.nm : base.nm; mt.roughness = h ? h.rough : base.r; mt.metalness = h ? h.metal : base.me; mt.normalScale.setScalar(h ? h.ns : base.ns);
  LU.uGm.value = h ? h.gm : BLK; LU.uOwn.value = n ? 1 : 0; LU.uSeam.value = n?.R.seam || 0; if (n) LU.uPC.value.set(n.R.hide.sw[5]); else LU.uPC.value.setRGB(.50, .47, .36);
  if (n?.R.lead) { LU.uMyC.value[0].set(n.R.c0); LU.uMyC.value[1].set(n.R.c1); }
  l.R = n ? SJ.map(s => hw(s, n.R.prof)) : SJ.map(s => bodyR(s)); l.sp1 = n?.R.sp || null; l.nu = n?.R.nu || null; l.arms4 = !!n?.R.arms4; l.own = !!n; skin.to(n ? n.R.fm : null, snap); if (o) { o.hide.dispose(); OLD.push(o.geo); while (OLD.length > 3) OLD.shift().dispose(); } G.ui?.myth?.(!snap); }
export function syncBody(dt, my) { const l = G.liz; skin.tick(dt); if (!l) return; if (bio.m && !bio.m.b) return; if (my.m && !my.m.b) return; const st = bio.m ? bio.m.n : G.stage, my_ = my.got.filter(k => LEADS[k]); if (keyOf(st, my_) !== body.key) wear(l, st, my_, !bio.m && !my.m); }
export const bodyName = () => body.cur?.R.lead ? [body.cur.R.th, body.cur.R.en] : null;
void THREE; void clamp; void smooth; void lerp; void lizardMaterial;
