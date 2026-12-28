// What the lizard is shaped like at any length, and what he is made of once length stops being the point.
import { lerp, clamp, smooth } from './util.js'; import { G } from './g.js';
const ST = [1.4, 9, 19, 40, 85, 190, 300, 3000];
const T = { // upright, hind leg length, hind leg girth, arm girth, body girth, head, spike, plate
  u: [0, 0, .36, .64, .88, 1, 1, 1], kl: [1.08, 1.10, 1.26, 1.46, 1.66, 1.80, 1.86, 1.86], kt: [1.08, 1.12, 1.45, 1.9, 2.4, 2.8, 2.95, 2.95], ka: [1, 1, 1.25, 1.5, 1.75, 1.95, 2.05, 2.05], g: [1, 1, 1.10, 1.24, 1.38, 1.50, 1.56, 1.56], hd: [1, 1, 1.05, 1.15, 1.27, 1.38, 1.42, 1.42], sp: [0, 0, .35, .8, .8, .6, .5, .5], pl: [0, 0, .06, .42, .85, 1.12, 1.3, 1.35], au: [0, 0, 0, 0, 0, 0, 0, 0],
};
// plate and spike size, body girth, per form past the True Monitor
const X = { 7: [1.75, 1.3, 1.62], 8: [1.6, .7, 1.58], 9: [1.5, .5, 1.54], 10: [1.7, .6, 1.58], 11: [2.0, 1.6, 1.56], 12: [2.1, 1.1, 1.64] };
const F = {}; let last = -1, ls = 0; export const morph = { k: 1, from: 6 };
export function form(L) { const st = G.stage; if (L === last && st === ls && morph.k >= 1) return F; last = L; ls = st; let i = 0; while (i < ST.length - 2 && L > ST[i + 1]) i++; const t = clamp(Math.log(L / ST[i]) / Math.log(ST[i + 1] / ST[i])); for (const k in T) F[k] = lerp(T[k][i], T[k][i + 1], t); F.au = st >= 6 ? smooth(262, 299, L) : 0; if (st >= 7) { const a = X[morph.from] || [F.pl, F.sp, F.g], b = X[st], q = smooth(.1, .9, morph.k); F.pl = lerp(a[0], b[0], q); F.sp = lerp(a[1], b[1], q); F.g = lerp(a[2], b[2], q); } return F; }
export const FORMS = [, ['ร่างคลาน', 'Crawler'], ['ร่างชะเง้อ', 'Loiterer'], ['ร่างยืนสองขา', 'Upright Citizen'], ['ร่างไคจู', 'Kaiju'], ['พญาตัวเงิน', 'The Grand Monitor'], ['ตัวเงินตัวทองแท้', 'True Monitor'], ['ตัวเงินมหาวิบัติ', 'Calamity Monitor'], ['ตัวเงินสุริยะ', 'Solar Monitor'], ['ตัวเงินสวรรค์', 'Celestial Monitor'], ['ตัวเงินจักรวาล', 'Universal Monitor'], ['ตัวเงินอนธการ', 'Oblivion Monitor'], ['ตัวเงินสรรพสิ่ง', 'Omni-Monitor']];
export const LAST = 12;
// the signature power of each form: Thai, English, cooldown in seconds
export const POW = { 7: ['ธรณีพิโรธ', 'Cataclysm', 11], 8: ['เปลวสุริยะ', 'Solar Flare', 12], 9: ['ฝนดาวตก', 'Starfall', 13], 10: ['หลุมดำ', 'Event Horizon', 15], 11: ['ลบทิ้ง', 'Erase', 14], 12: ['ทั้งหมดที่กล่าวมา', 'All of the Above', 17] };
// colours: breath, eyes, accent
export const HUE = { 7: [[1.75, .42, .07], '#ff5a1a'], 8: [[1.75, 1.12, .30], '#ffd45a'], 9: [[.50, .95, 1.85], '#9fd0ff'], 10: [[1.30, .34, 1.80], '#d070ff'], 11: [[.92, .92, 1.06], '#f2f4ff'], 12: [[1.2, 1.2, 1.2], '#ffffff'] };
export const rainbow = (h, o = []) => { for (let i = 0; i < 3; i++) o[i] = .5 + .5 * Math.cos(6.2832 * (h + i / 3)); return o; };
