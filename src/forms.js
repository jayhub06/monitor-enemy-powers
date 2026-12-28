// What the lizard is shaped like at any length, and what he has eaten that changed it.
import { lerp, clamp, smooth } from './util.js';
const ST = [1.4, 9, 26, 40, 88, 190, 300, 3000];
const T = { // upright, hind leg length, hind leg girth, arm girth, body girth, head, spike, plate
  u: [0, 0, .52, .66, .88, 1, 1, 1], kl: [1.08, 1.12, 1.34, 1.46, 1.66, 1.80, 1.86, 1.86], kt: [1.08, 1.16, 1.60, 1.9, 2.4, 2.8, 2.95, 2.95], ka: [1, 1.06, 1.35, 1.5, 1.75, 1.95, 2.05, 2.05], g: [1, 1.05, 1.17, 1.24, 1.38, 1.50, 1.56, 1.56], hd: [1, 1.03, 1.10, 1.15, 1.27, 1.38, 1.42, 1.42], sp: [0, .10, .45, .7, .8, .6, .5, .5], pl: [0, 0, .20, .42, .85, 1.12, 1.3, 1.35],
};
const F = {}; export const org = {}; // organ id → how far it has grown in, 0..1
const o = k => org[k] || 0;
export function form(L, own = true, out = F) { let i = 0; while (i < ST.length - 2 && L > ST[i + 1]) i++; const t = clamp(Math.log(L / ST[i]) / Math.log(ST[i + 1] / ST[i])); for (const k in T) out[k] = lerp(T[k][i], T[k][i + 1], t);
  if (own) { out.sp = out.sp * (.35 + .65 * o('croc')) + (L > 5 ? .16 * o('croc') : 0); out.pl *= .55 + .45 * o('crab') + .16 * o('yak'); out.g += .05 * o('py') + .03 * o('bo') + .04 * o('riv2'); out.ka += .10 * o('py'); out.kt += .12 * o('cock'); out.hd += .05 * o('croc') + .03 * o('riv'); } else { out.sp *= 1.3; out.pl *= .35; }
  return out; }
export const LAST = 7, SIZE = [0, 3, 9, 26, 88, 190, 245, 300];
export const FORMS = [, ['ตัวเงินตัวทอง', 'Water Monitor'], ['นักล่าข้างถนน', 'Street Predator'], ['สองขา', 'Biped'], ['ไคจู', 'Kaiju'], ['พญาตัวเงิน', 'Grand Monitor'], ['ผู้ล่าสูงสุด', 'Apex'], ['ปลายห่วงโซ่อาหาร', 'End of the Food Chain']];
// what has to be inside him before the next moult. n of ids, plus body mass, plus (once) a reactor
export const PLAN = { 1: { ids: ['cat'], n: 1 }, 2: { ids: ['bo', 'py', 'croc'], n: 3 }, 3: { ids: ['cent', 'crab', 'riv'], n: 3, core: 1 }, 4: { ids: ['cock', 'yak'], n: 2 }, 5: { ids: ['krut', 'naga', 'squid'], n: 2 }, 6: { ids: ['riv2', 'ghid', 'typh'], n: 3 }, 7: { ids: ['nidh', 'apep', 'azat'], n: 3 } };
// organ: Thai, English, what it does
export const ORG = {
  cat: ['ตับเมือก', 'Slime liver', 'เปลี่ยนสารพิษเป็นการเติบโต', 'Turns poison into growth. This is how it starts'],
  bo: ['กระเพาะข้างถนน', 'Street stomach', 'หิวช้าลงครึ่งหนึ่ง', 'Hunger runs at half speed'],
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
