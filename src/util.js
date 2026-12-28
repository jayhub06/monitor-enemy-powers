import * as THREE from 'three';
export { THREE };
export const PI = Math.PI, TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, t) => a + (b - a) * t;
export const inv = (a, b, x) => clamp((x - a) / (b - a));
export const smooth = (a, b, x) => { const t = inv(a, b, x); return t * t * (3 - 2 * t); };
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
export const hyp = Math.hypot;
export function RNG(seed) {
  let s = seed >>> 0;
  const f = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  f.r = (a, b) => a + (b - a) * f(); f.i = (a, b) => Math.floor(a + (b - a + 1) * f()); f.pick = a => a[Math.floor(f() * a.length)]; f.chance = p => f() < p; f.s = () => f() * 2 - 1;
  return f;
}
export const rnd = RNG(Date.now() & 0xffff);
export const pick = a => a[Math.floor(Math.random() * a.length)];
const P = new Uint8Array(512); { const r = RNG(77); const p = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1));[p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) P[i] = p[i & 255]; }
export function vnoise(x, y, per = 256) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const m = a => ((a % per) + per) % per;
  const h = (a, b) => P[(P[m(a) & 255] + m(b)) & 511] / 255;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return lerp(lerp(h(xi, yi), h(xi + 1, yi), u), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v);
}
export function fbm(x, y, oct = 4, per = 256) { let a = .5, s = 0, t = 0; for (let i = 0; i < oct; i++) { s += a * vnoise(x, y, per); t += a; x *= 2; y *= 2; per *= 2; a *= .5; } return s / t; }
export function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
export function canvasTex(w, h, draw, opt = {}) {
  const c = canvas(w, h), g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = opt.linear ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = opt.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.anisotropy = opt.aniso ?? 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  if (opt.flipY === false) t.flipY = false;
  return t;
}
export function dataTex(n, fn, opt = {}) { // fn(u,v,out[4]) 0..1
  const d = new Uint8Array(n * n * 4), o = [0, 0, 0, 1];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { o[3] = 1; fn(x / n, y / n, o); const i = (y * n + x) * 4; for (let k = 0; k < 4; k++) d[i + k] = clamp(o[k]) * 255; }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = opt.aniso ?? 8; t.needsUpdate = true; return t;
}
export function normalFromHeight(n, H, strength) { // H Float32Array n*n tiling
  return dataTex(n, (u, v, o) => {
    const x = Math.round(u * n), y = Math.round(v * n), at = (a, b) => H[((b + n) % n) * n + ((a + n) % n)];
    const dx = (at(x + 1, y) - at(x - 1, y)) * strength, dy = (at(x, y + 1) - at(x, y - 1)) * strength, l = 1 / Math.sqrt(dx * dx + dy * dy + 1);
    o[0] = -dx * l * .5 + .5; o[1] = -dy * l * .5 + .5; o[2] = l * .5 + .5; o[3] = at(x, y);
  });
}
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const col = h => new THREE.Color(h);
export const emoji = s => s;
