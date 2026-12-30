// ---------- Some of what he eats was never an animal. It does not change his shape: only growing up does that. It changes what he is made of on the inside, and what comes out. ----------
import { THREE, clamp, damp, smooth, lerp, TAU } from './util.js'; import { G, emit, on } from './g.js'; import { fx } from './fx.js'; import { LU, LEG0 } from './lizmesh.js'; import { ray } from './cata.js'; import { terrainH, WATER_Y } from './layout.js'; import { bio } from './bio.js'; import { mythK } from './forms.js'; import { breath, tierCol } from './beam.js'; import { syncBody, prep, body } from './wear.js';
export const my = { got: [], n: 0, m: null, mul: () => 1 + .07 * my.n };
const flat = (x, z) => Math.max(terrainH(x, z), WATER_Y);
// who counts as one, and the colour of the light they give off
export const EL = { yak: { c: '#ffd25a' }, krut: { c: '#ffc23a' }, naga: { c: '#3affc4' }, hydra: { c: '#7aff2a' }, typh: { c: '#ff3a1a' }, nidh: { c: '#9a6aff' }, apep: { c: '#ffa040' }, azat: { c: '#ffc84a' }, sol: { c: '#ffd36a' } };
export const isMyth = id => !!EL[id];
// the breath and the skills are made of the same stuff, so they are the same two colours
const _c = new THREE.Color(), _d = new THREE.Color(); export const elCol = (t, o = _c) => { const e = G.ess; if (!my.n || !e) return null; return o.set(e.A).lerp(_d.set(e.B), .22 + .22 * Math.sin(t * 2.4)); };
const set = () => { my.n = my.got.length; mythK.n = my.n; LU.uMyN.value = 2; };
const goal = () => body.cur?.R.lit ?? 0;
export function presetMyth() { my.got = bio.got.filter(isMyth); my.m = null; set(); LU.uMy.value = my.k = goal(); LU.uMyS.value = 1.1; mythK.k = my.n ? 1 : 0; G.ui.myth?.(); }
// wherever the breath lands, the stuff takes root in it for a moment
let bt = 0, bi = 0; export function mythBreath(p, tr, f) { const e = G.ess; if (!my.n || !e || G.time < bt) return; bt = G.time + Math.max(.17, .36 - .03 * my.n); const L = G.L * (.8 + .06 * tr), W = e.law, l = G.liz, x = p.x, y = p.y, z = p.z, a0 = bi++ * 1.7; fx.glow(x, y, z, L * .22, e.A, 3, .16);
  for (let i = 0; i < 3; i++) { const a = a0 + i * 2.1; fx.glow(x, y, z, L * .035, i ? e.A : e.B, 5, .5, [Math.cos(a) * L, L * .4, Math.sin(a) * L]); }
  if (f && !l.dying && W.heal) l.hp = Math.min(100, l.hp + Math.min(.4, W.heal * .03)); G.blow(x, y, z, L * .24, { d: 1.05 * (W.d || 1) * (1 + .12 * tr), ven: W.ven ? 1 + W.ven * .3 : 0, tick: 1, b: 1.8 }); }
// it goes down, and everything already in there goes with it
on('organ', ({ id }) => { if (!EL[id]) return; const first = !my.n; my.got.push(id); set(); my.m = { id, t: id === 'azat' ? 0 : -.55, first, T: 1.5 }; });
let em = 0;
export function updateMyth(dt) { const l = G.liz, L = l.L, m = my.m, e = G.ess, c = e?.A || '#6ac4ff';
  if (m) { m.t += dt; const t = m.t; if (t > 0 && t < .8 && (m.h = (m.h || 0) - dt) < 0) { m.h = .16; G.audio.heart(L); G.shake(.1); const p = l.D[4]; for (let i = 0; i < 12; i++) { const a = Math.random() * TAU, r = L * .4; fx.glow(p.x + Math.cos(a) * r, p.y + (Math.random() - .3) * r, p.z + Math.sin(a) * r, L * .03, i % 3 ? c : e?.B || c, 4, .3, [-Math.cos(a) * r * 3, 0, -Math.sin(a) * r * 3]); } }
    if (t >= .8 && !m.b) { m.b = 1; l.roar = 1; l.rdur = 1.3; G.audio.roar(L * 1.4); G.audio.boom(l.pos.x, l.pos.z, 1.4); G.shake(.8); breath.fuel = 1; G.gust?.(l.pos.x, l.pos.z, L * 2, L, L * .5); for (const r of [.8, 1.4, 2.1]) fx.ring(l.pos.x, flat(l.pos.x, l.pos.z), l.pos.z, L * r, .5 + r * .3); emit('mythic', { id: m.id, n: my.n, first: m.first }); G.ui.myth?.(1); }
    if (t > m.T) my.m = null; }
  syncBody(dt); mythK.k = damp(mythK.k, my.n ? 1 : 0, .9, dt); const g0 = goal();
  // before anything mythic, the light inside him is only the reactor
  if (!body.cur?.R.c0) { const on_ = body.cur && bio.core; if (on_) { LU.uMyC.value[0].setRGB(...tierCol()); LU.uMyP.value = 1; } LU.uMy.value = my.k = damp(my.k || 0, on_ ? .22 + .9 * (breath.ph ? 1 : 0) + .3 * (l.roK || 0) : 0, 3, dt); return; }
  LU.uMyS.value = 1.1; LU.uMy.value = my.k = damp(my.k || 0, g0, 1, dt); LU.uMyP.value = damp(LU.uMyP.value, .72 + .5 * (l.roK || 0) + (l.pow ? .5 : 0) + (breath.ph ? .7 : 0), 2.4, dt);
  const gr_ = body.cur.R.key; if (gr_ === 'nyak' && !l.dying && l.mesh.visible) crawl(l, L, dt); if (!body.cur.R.gear && !l.dying && l.mesh.visible && (em += dt * (2 + G.stage)) > 1) { em = 0; const p = l.D[1 + (Math.random() * 12 | 0)], a = Math.random() * TAU; fx.glow(p.x + Math.cos(a) * L * .06, p.y + L * .02, p.z + Math.sin(a) * L * .06, L * .014, body.cur.R.c0, 3, 1, [Math.cos(a) * L * .03, L * .07, Math.sin(a) * L * .03]); } }
// what the storm does to him when he is not doing anything with it
const CW = []; let cwT = 0; function crawl(l, L, dt) { if ((cwT -= dt) < 0) { cwT = (l.pow || breath.ph ? .10 : .55) + Math.random() * (l.pow || breath.ph ? .1 : .7); const i = 1 + (Math.random() * 11 | 0), q = Math.random() < .5; CW.push({ t: 0, T: .16 + Math.random() * .14, a: i, b: q ? Math.min(14, i + 2 + (Math.random() * 3 | 0)) : -1 - (Math.random() * 4 | 0), s: Math.random() * 9, o: [rn_(), rn_(), rn_(), rn_()] }); } for (let i = CW.length - 1; i >= 0; i--) { const c = CW[i]; c.t += dt; if (c.t > c.T) { CW.splice(i, 1); continue; } const w = L * .075; _ca.copy(l.D[c.a]); _ca.x += c.o[0] * w; _ca.z += c.o[1] * w; _ca.y += L * .03; if (c.b >= 0) { _cb.copy(l.D[c.b]); _cb.x += c.o[2] * w; _cb.z += c.o[3] * w; _cb.y += L * .03; } else _cb.setFromMatrixPosition(l.bones[LEG0 + (-1 - c.b) * 3 + 2].matrixWorld); ray(_ca, _cb, L * .0035, '#a8d4ff', { j: .24, k: 1 - c.t / c.T, s: c.s + (c.t * 24 | 0) }); } }
const _ca = new THREE.Vector3(), _cb = new THREE.Vector3(), rn_ = () => Math.random() * 2 - 1;
void clamp; void lerp;
G.prepBody = prep;
