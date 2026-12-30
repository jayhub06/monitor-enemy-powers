// The compressed map of Bangkok. 1 unit = 1 metre. x east, z south.
import { clamp, smooth, lerp, fbm } from './util.js';
export const WATER_Y = -1.6, CURB = .16;
export const PARK = { x0: -177, x1: 180, z0: -161, z1: 157 }; // inside edge of surrounding roads
export const XL = [ // [x, halfwidth]
  [-770, 8], [-660, 6], [-550, 9], [-430, 6.5], [-310, 7], [-190, 13], [-60, 6], [65, 6.5], [190, 10], [310, 6.5], [430, 6.5], [550, 11], [680, 7], [800, 8]];
export const ZL = [[-900, 8], [-780, 7], [-660, 10], [-540, 7], [-420, 7], [-300, 9], [-170, 9], [-50, 6], [60, 6], [170, 13], [290, 6.5], [400, 13], [520, 7], [640, 8], [760, 8]];
export const XW = [[-1160, 7], [-1275, 6.5], [-1390, 7]].reverse(); // Thonburi side
export const CANAL = { z0: -492, z1: -468, x1: 900 };
export const OUT = 5200, WIDE = { x: 21000, x0: -21000, x1: 21000, z0: -21000, z1: 17500 };
// which world this is. The others are kept a long way east, where nothing else is
export const WLD = { id: 0, h: null, lair: null }, CX = 40000;
export const coastZ = x => 7000 + 900 * Math.sin(x / 2600 + .7) + 260 * Math.sin(x / 700);
// The Gulf of Thailand, deepened for the lead actor. The seabed shader in sea.js carries the same sums: change both or neither.
export function seaH(x, z) { const d = z - coastZ(x); if (d < 0) return Math.min(3, -4 - d * .12); const e = Math.max(0, d - 2400), k = smooth(150, 1800, d); let h = -4 - .112 * d - .40 * e * smooth(0, 1500, e) + k * (24 * Math.sin(x / 310 + 1.3 * Math.sin(z / 420)) * Math.sin(z / 270 + .8 * Math.sin(x / 510)) + 70 * Math.sin(x / 1300 + z / 1900) * Math.sin(z / 1100 - x / 2300) + smooth(1600, 4200, d) * 150 * Math.abs(Math.sin(x / 1700 + .5 * Math.sin(z / 900)))); return Math.max(-2700, Math.min(h, -4 - d * .03)); }
// hills, mountains and the Gulf, for anyone tall enough to need them
export function countryH(x, z) { const d = z - coastZ(x); if (d > 0) return seaH(x, z); const w = smooth(13500, 26000, -x), e = smooth(10500, 24000, x * .75 - z * .75), n = smooth(20000, 34000, -z), k = Math.max(w, e, n) * smooth(-200, -2500, d); if (k < .002) return CURB * .5; const a = fbm(x * .00034 + 40, z * .00034 + 40, 5), b = 1 - Math.abs(2 * fbm(x * .00016 + 9, z * .00016 + 70, 4) - 1); return CURB * .5 + k * (b * b * 1500 + (a - .3) * 700 + 60) * (1 + .6 * smooth(26000, 60000, Math.hypot(x, z))); }
export const WORLD = { x0: -1440, x1: 850, z0: -950, z1: 810 };
export const riverE = z => -838 + 22 * Math.sin(z / 230 + .6) + 8 * Math.sin(z / 90);
export const riverW = z => -1082 + 26 * Math.sin(z / 300 + .2);
export const inRiver = (x, z) => x < riverE(z) && x > riverW(z);
export const inCanal = (x, z) => z > CANAL.z0 && z < CANAL.z1 && x > riverE(z) - 1 && x < CANAL.x1;
export const onBridge = (x, z) => { if (z > OUT || z < -OUT || x > OUT || x < -OUT) return false; // roads that cross canal or river
  if (inCanal(x, z)) for (const [rx, hw] of XL) if (Math.abs(x - rx) < hw + 2) return true;
  if (inRiver(x, z)) { if (Math.abs(z - 400) < 14 || Math.abs(z + 660) < 12) return true; }
  return false;
};
// Lake: union of blobs minus islands. Negative = inside water
const LB = [[-75, 10, 52, 40], [-15, 35, 62, 34], [60, 20, 46, 50], [95, -35, 34, 40], [-110, 45, 34, 34], [30, 62, 60, 26]];
const LI = [[-30, 30, 17, 12], [72, 6, 15, 13]];
export function lakeSDF(x, z) {
  let d = 1e9;
  for (const [cx, cz, rx, rz] of LB) { const dx = (x - cx) / rx, dz = (z - cz) / rz; const q = (Math.sqrt(dx * dx + dz * dz) - 1) * Math.min(rx, rz); const k = 14; const h = clamp(.5 + .5 * (d - q) / k); d = lerp(d, q, h) - k * h * (1 - h); }
  for (const [cx, cz, rx, rz] of LI) { const dx = (x - cx) / rx, dz = (z - cz) / rz; const q = -(Math.sqrt(dx * dx + dz * dz) - 1) * Math.min(rx, rz); d = Math.max(d, q); }
  return d + Math.sin(x * .13) * 1.2 + Math.sin(z * .17 + 1) * 1.1;
}
export const inPark = (x, z) => x > PARK.x0 && x < PARK.x1 && z > PARK.z0 && z < PARK.z1;
export const PATH_R = { x: 141, z: 124, w: 3 }; // rounded-rect jogging loop
export function pathSDF(x, z) { // distance to nearest path centre
  const ax = Math.abs(x - 1.5) - PATH_R.x + 40, az = Math.abs(z + 2) - PATH_R.z + 40;
  const loop = Math.abs(Math.hypot(Math.max(ax, 0), Math.max(az, 0)) + Math.min(Math.max(ax, az), 0) - 40);
  let d = loop;
  const s1 = Math.hypot(x - 1.5 - 0, Math.max(0, Math.abs(z + 142) - 18)); d = Math.min(d, s1);
  const s2 = Math.hypot(x - 1.5, Math.max(0, Math.abs(z - 139) - 17)); d = Math.min(d, s2);
  const s3 = Math.hypot(z + 2, Math.max(0, Math.abs(x + 158) - 18)); d = Math.min(d, s3);
  const s4 = Math.hypot(z + 2, Math.max(0, Math.abs(x - 161) - 18)); d = Math.min(d, s4);
  const s5 = Math.hypot(z + 82 + 6 * Math.sin(x * .03), Math.max(0, Math.abs(x) - 138)); d = Math.min(d, s5);
  return d;
}
export function parkH(x, z) {
  const l = lakeSDF(x, z);
  const e = Math.min(x - PARK.x0, PARK.x1 - x, z - PARK.z0, PARK.z1 - z);
  const p = smooth(2.2, 6, pathSDF(x, z));
  let h = CURB + (fbm(x * .035 + 9, z * .035 + 4, 3) - .42) * 2.4 * smooth(4, 22, e) * smooth(3, 18, l) * p;
  if (h < CURB) h = lerp(CURB, h, .3);
  if (l < 7) h = lerp(h, WATER_Y - 2.6 + Math.max(0, l + 20) * .02, smooth(7, -9, l) );
  return h;
}
// Terrain height without buildings. Water beds are below WATER_Y.
export function terrainH(x, z) {
  if (x > 32000) return WLD.h ? WLD.h(x - CX, z) : .08;
  if (inPark(x, z)) return parkH(x, z);
  if (x < -OUT || x > OUT || z < -OUT || z > OUT) return countryH(x, z);
  if (inRiver(x, z)) return onBridge(x, z) ? 0 : -14;
  if (inCanal(x, z)) return onBridge(x, z) ? 0 : -3.6;
  return CURB * .5;
}
export function isWater(x, z) { return terrainH(x, z) < WATER_Y - .02; }
export function onRoad(x, z, pad = 0) {
  if (inPark(x, z)) return false;
  const L = x > -900 ? XL : XW;
  for (const [c, h] of L) if (Math.abs(x - c) < h + pad) return true;
  for (const [c, h] of ZL) if (Math.abs(z - c) < h + pad) return true;
  return false;
}
export function district(x, z) {
  if (x < -1080) return 'thonburi';
  if (x < -540 && z > -420 && z < 60) return 'yaowarat';
  if (x < -180 && z > 160 && z < 540) return 'silom';
  if (z < -540 && x > -440 && x < 200) return 'pratunam';
  if (x > 180 && z > -300 && z < 300) return 'wireless';
  if (z < -160 && z > -420 && x > -320 && x < 320) return 'siam';
  if (x < -540 && z >= 60) return 'bangrak';
  return 'city';
}
