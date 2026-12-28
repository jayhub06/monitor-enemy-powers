// What the lizard is shaped like at any length. Six forms, but the body morphs continuously between them.
import { lerp, clamp, inv } from './util.js';
const ST = [1.4, 9, 19, 40, 85, 190, 1000, 3000];
const T = { // upright, hind leg length, hind leg girth, arm girth, body girth, head, spike, plate, gold
  u: [0, 0, .36, .64, .88, 1, 1, 1], kl: [1.08, 1.10, 1.28, 1.52, 1.78, 1.96, 2.02, 2.02], kt: [1.08, 1.12, 1.4, 1.8, 2.2, 2.55, 2.7, 2.7], ka: [1, 1, 1.2, 1.5, 1.85, 2.1, 2.2, 2.2], g: [1, 1, 1.08, 1.19, 1.30, 1.40, 1.45, 1.45], hd: [1, 1, 1.05, 1.16, 1.30, 1.42, 1.46, 1.46], sp: [0, 0, .35, .8, .8, .6, .5, .5], pl: [0, 0, .06, .42, .85, 1.12, 1.3, 1.35], au: [0, 0, 0, 0, 0, 0, .75, 1],
};
const F = {}; let last = -1;
export function form(L) { if (L === last) return F; last = L; let i = 0; while (i < ST.length - 2 && L > ST[i + 1]) i++; const t = clamp(Math.log(L / ST[i]) / Math.log(ST[i + 1] / ST[i])); for (const k in T) F[k] = lerp(T[k][i], T[k][i + 1], t); F.au = clamp((L - 850) / 260); return F; }
export const FORMS = [, ['ร่างคลาน', 'Crawler'], ['ร่างชะเง้อ', 'Loiterer'], ['ร่างยืนสองขา', 'Upright Citizen'], ['ร่างไคจู', 'Kaiju'], ['พญาตัวเงิน', 'The Grand Monitor'], ['ตัวเงินตัวทองแท้', 'Actual Silver and Gold']];
