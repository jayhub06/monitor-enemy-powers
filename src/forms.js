// What the lizard is shaped like at any length, and how the mythic form fills it out.
import { lerp, clamp, smooth } from './util.js';
const ST = [1.4, 9, 26, 40, 88, 190, 300, 3000];
const T = { // upright, hind leg length, hind leg girth, arm girth, body girth, head, spike, plate
  u: [0, 0, .76, .82, .92, 1, 1, 1], kl: [1.08, 1.12, 1.34, 1.46, 1.66, 1.80, 1.86, 1.86], kt: [1.08, 1.16, 1.60, 1.9, 2.4, 2.8, 2.95, 2.95], ka: [1, 1.06, 1.35, 1.5, 1.75, 1.95, 2.05, 2.05], g: [1, 1.05, 1.17, 1.24, 1.38, 1.50, 1.56, 1.56], hd: [1, 1.03, 1.10, 1.15, 1.27, 1.38, 1.42, 1.42], sp: [0, .10, .45, .7, .8, .6, .5, .5], pl: [0, 0, .20, .42, .85, 1.12, 1.3, 1.35],
};
// a body brings its own proportions. They grow in rather than switch
export const skin = { f: null, a: {}, t: 1, pl: 1, to(f, snap) { this.a = { ...F }; this.f = f; this.t = snap || !f ? 1 : 0; this.pl = snap ? 1 : 0; }, tick(dt) { this.t = Math.min(1, this.t + dt / 1.7); this.pl = Math.min(1, this.pl + dt / 2.2); } }; const KS = ['u', 'kl', 'kt', 'ka', 'g', 'hd'];
const F = {}; export const mythK = { k: 0, n: 0 }; export const org = {}; // organ id → how far it has grown in, 0..1. It changes what he can do. The body stays his own
export function form(L, own = true, out = F) { let i = 0; while (i < ST.length - 2 && L > ST[i + 1]) i++; const t = clamp(Math.log(L / ST[i]) / Math.log(ST[i + 1] / ST[i])); for (const k in T) out[k] = lerp(T[k][i], T[k][i + 1], t);
  if (own) { const f = skin.f; if (f) { const e = 1 - Math.pow(1 - skin.t, 3); for (const k of KS) out[k] = lerp(skin.a[k] ?? f[k], f[k], e); out.sp = 1; { const q = skin.pl; out.pl = q >= 1 ? 1 : 1 - Math.pow(1 - q, 3) * Math.cos(q * 7); } if (skin.t >= 1) skin.a = {}; } if (out !== F) for (const k of KS) F[k] = out[k]; } else { out.sp *= 1.3; out.pl *= .35; }
  return out; }
export const LAST = 7, SIZE = [0, 3, 9, 26, 88, 190, 245, 300];
// name, then what the new shape can do that the last one could not
export const FORMS = [, ['ตัวเงินตัวทอง', 'Water Monitor', 'เริ่มจากตรงนี้', 'Where everyone starts'], ['นักล่าข้างถนน', 'Street Predator', 'ใหญ่เท่ารถบรรทุก กัดแรงขึ้น', 'Truck-sized. Everything you own hits harder'], ['สองขา', 'Biped', 'ยืนสองขา พังตึกได้', 'Two legs. Buildings are now optional'], ['มหันตภัย', 'Calamity', 'หางฟาดครั้งที่สามปล่อยคลื่นกระแทกรอบตัว', 'The third tail swing throws a shockwave'], ['พญาตัวเงิน', 'Grand Monitor', 'เสียงคำรามพังตึก', 'Your roar flattens a district'], ['เตาหลอม', 'Furnace', 'ผิวร้อนจัด ใครเข้าใกล้โดนเผา', 'Your hide burns anything that gets close'], ['ปลายห่วงโซ่อาหาร', 'End of the Food Chain', 'พลังทุกอย่างกลับมาเร็วเป็นสองเท่า', 'Every power comes back twice as fast']];
// what each form is worth: damage out, punishment taken, how long a power needs to come back
export const LV = { dmg: [1, 1, 1.25, 1.6, 2.0, 2.5, 3.1, 4], vit: [1, 1, 1.25, 1.6, 2.0, 2.5, 3.1, 4], cd: [1, 1, .96, .92, .88, .82, .74, .5] };
// who lives at each size
export const PLAN = { 1: { ids: ['cat'] }, 2: { ids: ['bo', 'py', 'croc'] }, 3: { ids: ['cent', 'crab', 'riv'], core: 1 }, 4: { ids: ['cock', 'yak'] }, 5: { ids: ['krut', 'naga', 'squid'] }, 6: { ids: ['riv2', 'ghid', 'typh'] }, 7: { ids: ['nidh', 'apep', 'azat'] } };
// how strong each of them is. Eating one puts all of it on the bar. The last one is worth everybody else put together
export const PW = { cat: 8, bo: 20, py: 26, croc: 34, cent: 60, crab: 70, riv: 85, core: 90, cock: 140, yak: 220, krut: 300, naga: 280, squid: 260, riv2: 480, ghid: 560, typh: 620, nidh: 800, apep: 850, azat: 5000 };
// a full bar, in the same units, and how much of it ordinary food is able to fill
export const STG = {}; for (const s in PLAN) { for (const k of PLAN[s].ids) STG[k] = +s; if (PLAN[s].core) STG.core = +s; }
// how many forms ahead of somebody he is, as a number to multiply by
export const edge = (id, st, k = 'dmg') => Math.max(1, LV[k][st] / LV[k][STG[id] || st]);
export const NEED = [1, 14.5, 100, 380, 450, 764, 2075, 6650], FOOD = [0, .62, .36, .33, .33, .40, .34, .02];
// organ: Thai, English, what it does
export const ORG = {
  cat: ['ตับเมือก', 'Slime liver', 'เปลี่ยนสารพิษเป็นการเติบโต', 'Turns poison into growth. This is how it starts'],
  bo: ['กระเพาะข้างถนน', 'Street stomach', 'อาหารเติมแถบได้มากขึ้น', 'Ordinary food fills the bar faster'],
  py: ['กล้ามเนื้อรัด', 'Constrictor muscle', 'หางแรงขึ้น จังหวะที่ 3 ฟาดลงพื้น', 'Heavier tail. The third swing becomes a slam'],
  croc: ['เกล็ดกระดูก', 'Osteoderms', 'กระสุนเด้งออก กัดแรงขึ้น', 'Bone under the skin. Bullets bounce, bites go deeper'],
  cent: ['ต่อมพิษ', 'Venom gland', 'กัดแล้วพิษทำงานต่อ', 'Your bite keeps working after you let go'],
  crab: ['แผ่นหลังหินปูน', 'Mineral plates', 'แผ่นหลังงอก กระสุนปืนใหญ่เบาลง', 'Dorsal plates calcify. Shells hurt far less'],
  riv: ['ส่วนที่มันขโมยไป', 'His share', 'เลือดเพิ่ม กัดค้างได้นานขึ้น', 'Everything he stole from you, back. You hold on longer'],
  core: ['ต่อมปฏิกรณ์', 'Reactor gland', 'ลมหายใจปรมาณู เติมด้วยการกินพลังงาน', 'Atomic breath. It runs on what you eat'],
  cock: ['กระดูกกลวง', 'Hollow bones', 'เร็วขึ้น กระโดดไกลขึ้น', 'Faster feet, much bigger leap'],
  yak: ['แกนปฏิกรณ์ที่สอง', 'Second core', 'ผลิตพลังงานเอง เกราะเหล็ก', 'You now make your own charge. Iron in the scales'],
  krut: ['ถุงลม', 'Air sacs', 'พ่นได้นานขึ้น', 'Bird lungs. The breath lasts longer'],
  naga: ['อวัยวะไฟฟ้า', 'Electric organ', 'คำรามแล้วช็อตรอบตัว', 'Roar to discharge through everything nearby'],
  squid: ['เนื้อทนแรงดัน', 'Pressure flesh', 'ดำน้ำเร็ว แผลปิดไว', 'Swim faster, clot faster'],
  riv2: ['ตัวเขาทั้งตัว', 'All of him', 'ตัวหนาขึ้น เจ็บน้อยลง', 'Two monitors in one skin. Everything hurts less'],
  ghid: ['เซลล์งอกใหม่', 'Regeneration', 'แผลปิดเอง', 'Wounds close while you watch'],
  typh: ['หนังทนความร้อน', 'Heat-proof throat', 'ลมหายใจไม่เผาตัวเองอีก', 'Your own breath no longer burns you'],
  nidh: ['ไส้กินซาก', 'Carrion gut', 'กินซากได้พลังสองเท่า', 'Carcasses give double. Venom gives nothing'],
  apep: ['กระดูกขุดดิน', 'Quake bones', 'ลงพื้นแล้วดินแยก', 'When you land, the ground breaks'],
  azat: ['ต้นน้ำ', 'The source', 'ไม่มีอะไรเหลือให้กินแล้ว', 'There is nothing above you now'] };
