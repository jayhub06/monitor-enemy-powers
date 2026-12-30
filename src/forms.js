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
export const LAST = 11, SIZE = [0, 3, 9, 26, 88, 190, 245, 300, 300, 330, 360, 400], END = 440;
// name, then what the new shape can do that the last one could not
export const FORMS = [, ['ตัวเงินตัวทอง', 'Water Monitor', 'เริ่มจากตรงนี้', 'Where everyone starts'], ['นักล่าข้างถนน', 'Street Predator', 'ใหญ่เท่ารถบรรทุก กัดแรงขึ้น', 'Truck-sized. Everything you own hits harder'], ['สองขา', 'Biped', 'ยืนสองขา พังตึกได้', 'Two legs. Buildings are now optional'], ['มหันตภัย', 'Calamity', 'หางฟาดครั้งที่สามปล่อยคลื่นกระแทกรอบตัว', 'The third tail swing throws a shockwave'], ['พญาตัวเงิน', 'Grand Monitor', 'เสียงคำรามพังตึก', 'Your roar flattens a district'], ['เตาหลอม', 'Furnace', 'ผิวร้อนจัด ใครเข้าใกล้โดนเผา', 'Your hide burns anything that gets close'], ['ปลายห่วงโซ่อาหาร', 'End of the Food Chain', 'พลังทุกอย่างกลับมาเร็วเป็นสองเท่า', 'Every power comes back twice as fast'],
  ['ผู้เหยียบจันทร์', 'Moonwalker', 'แรงโน้มถ่วงต่ำ โดดได้สูงกว่าเดิมสองเท่า', 'Low gravity. Every jump goes more than twice as high'], ['ผู้บุกรุกดาวแดง', 'Red Planet Trespasser', 'ดาวอังคารดึงคุณไว้แค่ครึ่งเดียว', 'Mars only pulls half as hard as Bangkok'], ['ผู้เดินบนพายุ', 'Stormwalker', 'ไม่มีใครบอกเขาว่าที่นี่ไม่มีพื้น', 'There is no ground on Jupiter. Nobody has told him'], ['หน้าประตูตะวัน', 'At the Sun’s Door', 'ใครชนะ ได้ดวงอาทิตย์ไป', 'Whoever wins gets the Sun']];
// what each form is worth: damage out, punishment taken, how long a power needs to come back
export const LV = { dmg: [1, 1, 1.25, 1.6, 2.0, 2.5, 3.1, 4, 4.8, 5.7, 6.8, 8.2], vit: [1, 1, 1.25, 1.6, 2.0, 2.5, 3.1, 4, 4.8, 5.7, 6.8, 8.2], cd: [1, 1, .96, .92, .88, .82, .74, .5, .48, .46, .44, .42] };
// who lives at each size
export const PLAN = { 1: { ids: ['cat'] }, 2: { ids: ['bo', 'py', 'croc'] }, 3: { ids: ['cent', 'crab', 'riv'], core: 1 }, 4: { ids: ['cock', 'yak'] }, 5: { ids: ['krut', 'naga', 'squid'] }, 6: { ids: ['hydra', 'typh'] }, 7: { ids: ['apep', 'nidh', 'azat'] }, 8: { ids: ['hare', 'rahu'], w: 1 }, 9: { ids: ['rover', 'ares'], w: 2 }, 10: { ids: ['jelly', 'eye'], w: 3 }, 11: { ids: ['other'], w: 4 } };
// who has to go first
export const AFTER = { naga: ['squid'], typh: ['hydra'], nidh: ['apep'], azat: ['nidh', 'apep'], rahu: ['hare'], yak: ['cock'], ares: ['rover'], eye: ['jelly'] };
// how strong each of them is. Eating one puts all of it on the bar. The last one is worth everybody else put together
export const PW = { cat: 8, bo: 20, py: 26, croc: 34, cent: 60, crab: 70, riv: 85, core: 90, cock: 120, yak: 240, krut: 300, naga: 280, squid: 260, hydra: 560, typh: 620, nidh: 800, apep: 850, azat: 5000, hare: 3200, rahu: 6400, rover: 6000, ares: 12000, jelly: 10000, eye: 20000, home: 30000, other: 60000, sol: 150000 };
// Animals he can beat with the body he already has. These he cannot: whoever is on this list forces him to change shape, there and then
export const MYTH = new Set(['yak', 'krut', 'naga', 'hydra', 'typh', 'nidh', 'apep', 'azat', 'hare', 'rahu', 'rover', 'ares', 'jelly', 'eye', 'home', 'other', 'sol']);
// From out there he takes no powers. He cannot breathe, stand or stay warm on another planet, so he eats what can, and his body copies the parts that keep it alive. In this order
export const ALIEN = ['hare', 'rahu', 'rover', 'ares', 'jelly', 'eye'], isAlien = k => ALIEN.includes(k), isAdapt = f => /^azat\d$/.test(f), adaptOf = has => { const n = ALIEN.filter(has).length; return n ? 'azat' + n : 'azat'; };
// how big he ends up: part of the way for each of them that is gone
export const sizeAt = (s, has) => { const I = PLAN[s].ids.filter(k => MYTH.has(k)); return I.length ? lerp(SIZE[s], SIZE[s + 1] || END, I.filter(has).length / I.length) : SIZE[s + 1]; };
// every body he has ever had: Thai, English, and what it was that made it necessary
export const BODY = {
  1: ['ตัวเงินตัวทอง', 'Water Monitor', 'ยังไม่เคยมีใครบังคับให้เขาเปลี่ยน', 'Nothing has forced him to change yet'],
  2: ['นักล่าข้างถนน', 'Street Predator', 'ปลาดุกหนักกว่าเขาสองเท่า คอกับกรามเลยหนาขึ้น', 'The catfish outweighed him two to one. He grew the neck and jaws to finish it sooner'],
  3: ['สองขา', 'Biped', 'ทุกตัวที่ล่าเขาอยู่ติดพื้น เขาเลยยืนขึ้น', 'Everything that hunted him stayed close to the ground. So he stood up'],
  4: ['มหันตภัย', 'Calamity', 'พิษ ก้ามหิน และคู่แค้น สอนว่าหนาไว้ก่อนดีกว่า', 'Venom, stone claws and a rival taught him the same lesson: be thicker'],
  yak: ['ยักษ์ตัวเงินตัวทอง', 'The Gatekeeper', 'ครึ่งบนเป็นยักษ์เฝ้าประตู ครึ่งล่างยังเป็นตัวเงินตัวทอง กระบองแถมมากับตำแหน่ง', 'A temple giant from the waist up, a water monitor from the waist down. The club came with the job'],
  krut: ['ครุฑตัวเงินตัวทอง', 'Lord of Two Skies', 'ปีกกว้างกว่าความสูง ข้างหนึ่งเป็นแดด อีกข้างเป็นมรสุม', 'Wings wider than he is tall. He carries sunshine under one and the monsoon under the other'],
  naga: ['นาคาสี่ขา', 'The Four-Legged Naga', 'นาคตัวเดียวที่ยังเก็บขาไว้ครบ นาคตัวอื่นไม่กล้าทัก', 'The only naga who kept his legs. The others are too polite to bring it up'],
  hydra: ['สิบหัวหนึ่งท้อง', 'Ten Heads, One Stomach', 'มันงอกสองหัวทุกครั้งที่เสียหนึ่ง เขากินมันทั้งตัว ตอนนี้คอเขาไม่ยอมหยุดงอก', 'It grew two heads for every one it lost, and he ate all of them. Now his own neck will not stop'],
  typh: ['ภูเขาที่ลุกขึ้นยืน', 'The Mountain That Stood Up', 'กินบิดาอสูรที่ถูกทับไว้ใต้ภูเขาไฟ ข้างในอกยังไหลอยู่ อีกหกหัวผลัดกันบ่น', 'He ate what the volcano was put there to hold down. It is still running, in his chest. The other six heads take turns complaining'],
  nidh: ['ผู้แทะรากโลก', 'Gnawer of the Root', 'หน้าเหลือแต่กะโหลก เขาคือรากไม้ตาย ปีกคือท้องฟ้าที่ขาดแล้ว', 'His face has gone down to the bone, his antlers are dead roots, and each wing is a torn piece of a night sky. It has not helped the hunger'],
  apep: ['แม่เบี้ยราตรี', 'The Hood of Night', 'ขาหลังหายไป แม่เบี้ยแผ่ออกมา แสงที่ลอดเกล็ดคือดวงอาทิตย์ทุกดวงที่มันเคยกลืน', 'The back legs went and a hood came in. What glows between his scales is every sunset that thing ever swallowed'],
  azat: ['ผู้ฝันถึงเรา', 'The One Dreaming This', 'ตาที่หัวหลับแล้ว ตาที่อกยังไม่หลับ และเขาเลิกใช้ขา', 'The eyes in his head are shut. The one in his chest is not. He has given up on legs'],
  azat1: ['ผู้ฝัน ผิวสุญญากาศ', 'The Dreamer, Vacuum Hide', 'ดวงจันทร์ไม่มีอากาศ เขาต้องกินกระต่ายเพื่อรอด หนังเลยปิดสนิท หนวดยาวขึ้น รสชาติแย่มาก', 'There is no air up here. He ate the hare to live, and hated it. His skin has sealed over, and everything he stands on has got longer'],
  azat2: ['ผู้ฝัน ตาในเงา', 'The Dreamer, Dark Eyes', 'ที่นี่มืดสนิท ตาเลยเพิ่มเป็นสี่คู่ กรามหนาขึ้น ส่วนรสชาตินั้นเขาไม่อยากพูดถึง', 'Out here the dark is total. Now he has four pairs of eyes and a deeper jaw. The meal itself he would rather forget'],
  azat3: ['ผู้ฝัน กรงเล็บเหล็ก', 'The Dreamer, Iron Claws', 'ฝุ่นดาวอังคารเป็นสนิมทั้งดวง เคี้ยวยานสำรวจเข้าไป เล็บเลยกลายเป็นเหล็ก', 'All of Mars is rust, and the rover was the only thing on it to chew. His claws and forearms have turned to iron'],
  azat4: ['ผู้ฝัน บ่าศึก', 'The Dreamer, War Shoulders', 'หอกของเทพสงครามยังติดคออยู่ บ่าเลยหนาพอให้หอกเล่มต่อไปหัก', 'He is still picking the spear out of his teeth. The next one will break on these shoulders'],
  azat5: ['ผู้ฝัน คอแรงดัน', 'The Dreamer, Pressure Neck', 'ดาวพฤหัสบดีบีบทุกอย่างจนแบน คอกับอกเลยหนาขึ้น มีครีบไว้ทรงตัวกลางลม เขาคายออกมาสองครั้ง', 'Jupiter crushes whatever lands on it. His neck and chest thickened, and fins keep him steady in the wind. He threw up twice'],
  azat6: ['ผู้ฝัน หงอนลม', 'The Dreamer, Wind Crest', 'ลมสี่ร้อยปีลู่ทุกอย่างไปข้างหลัง หงอนกับสันหลังเลยลู่ตาม นี่คือตัวสุดท้ายที่เขาจะยอมกิน', 'Four hundred years of wind swept his crest and his back plates flat behind him. He has decided that was the last one'],
  home: ['ลูกแผ่นดิน', 'Earthborn', 'เขาคายดาวทุกดวงทิ้ง สิ่งที่เหลือคือทุกตัวที่โลกเคยส่งมาสู้กับเขา รวมกันเป็นตัวเดียว', 'He spat every other planet out. What is left is everything Earth ever sent to stop him, all of it in one skin'],
  other: ['สิ่งที่มันไม่เคยเห็น', 'Never Seen Before', 'พลังต่างดาวเดียวที่เขายอมรับ เพราะมันเคยเป็นกิ้งก่าเหมือนกัน', 'The one alien power he will take. It was a lizard too, once'],
  sol: ['ซี่โครงขังตะวัน', 'Sunkeeper', 'กินดวงอาทิตย์แล้วต้องมีที่เก็บ', 'He ate the Sun. Something had to be built strong enough to keep it in'],
};
// a full bar, in the same units, and how much of it ordinary food is able to fill
export const STG = {}; for (const s in PLAN) { for (const k of PLAN[s].ids) STG[k] = +s; if (PLAN[s].core) STG.core = +s; }
// how many forms ahead of somebody he is, as a number to multiply by
export const edge = (id, st, k = 'dmg') => Math.max(1, LV[k][st] / LV[k][STG[id] || st]);
export const NEED = [1, 11, 80, 305, 300, 650, 1, 1, 1, 1, 1, 1], FOOD = [0, .62, .05, .05, .05, .05, .05, .02, 0, 0, 0, 0];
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
  yak: ['ดวงแก้วพายุ', 'Storm gem', 'เติมพลังงานเอง และไม่ยอมตายในทีแรก', 'Makes its own charge, and refuses the first blow that should have killed you'],
  krut: ['ถุงลมสวรรค์', 'Air sacs of heaven', 'พ่นได้นานขึ้น ฟ้ารักษาแผลเมื่อไม่โดนตี', 'The breath lasts longer, and the weather mends you whenever you are left alone'],
  naga: ['ชีพจรบาดาล', 'Pulse of the deep', 'คำรามแล้วช็อตรอบตัว อยู่ในน้ำแล้วฟื้นเลือด', 'Roar to shock everything nearby. Standing in water heals you'],
  squid: ['เนื้อทนแรงดัน', 'Pressure flesh', 'ดำน้ำเร็ว แผลปิดไว', 'Swim faster, clot faster'],
  hydra: ['เซลล์งอกใหม่', 'Regeneration', 'แผลปิดเองตลอดเวลา แม้ตอนสู้ และลมหายใจมีพิษ', 'Wounds close while you watch, even in the middle of a fight, and your breath stays in people after it has stopped'],
  typh: ['กล้ามเนื้อบิดาอสูร', 'Far too much muscle', 'แรงขึ้น 12% ตลอดไป ลมหายใจไม่เผาตัวเองอีก', 'You hit 12% harder for good, and your own breath no longer burns you'],
  nidh: ['ผู้ไม่ยอมตาย', 'Will not die', 'เลือดหมดแล้วลุกได้อีกหนึ่งครั้งทุก 70 วินาที', 'When you should be dead, you are not. Once every 70 seconds. Carcasses give double'],
  apep: ['ผู้กลืนอำนาจ', 'Eater of powers', 'ยิ่งโดนตี คูลดาวน์ยิ่งลด ลงพื้นแล้วดินแยก', 'Every hit you take is swallowed: your skills come back sooner. The ground breaks when you land'],
  azat: ['ต้นเหตุ', 'The cause', 'ทุก 15 วินาที การโจมตีแรงๆ หนึ่งครั้งจะไม่เคยเกิดขึ้น', 'Every 15 seconds, one heavy blow turns out never to have happened'],
  hare: ['แขนขาไร้น้ำหนัก', 'Low-gravity limbs', 'หนวดยาวขึ้น หนังปิดสนิท เร็วขึ้น โดดไกลขึ้น', 'Longer limbs and sealed skin. Faster, with a much bigger leap'],
  rahu: ['ตาในเงามืด', 'Eyes for the dark', 'ตาสี่คู่ กรามหนาขึ้น แผลปิดเร็วขึ้น', 'Four pairs of eyes and a deeper jaw. Bites go deeper and wounds close sooner'],
  rover: ['กรงเล็บเหล็ก', 'Iron claws', 'เล็บ แขน และหางมีเหล็ก หางแรงขึ้น', 'Iron in the claws, the forearms and the tail. The tail lands much harder'],
  ares: ['บ่าศึก', 'War shoulders', 'บ่าหนา กล้ามเนื้อมากขึ้น เจ็บน้อยลง', 'Shoulders thick enough to break a spear. More muscle, and hits hurt less'],
  jelly: ['คอแรงดัน', 'Pressure neck', 'คอหนา มีครีบ ปอดใหญ่ขึ้น', 'A neck that cannot be crushed, fins to steer with, and bigger lungs'],
  eye: ['หงอนลม', 'Wind crest', 'หงอนกับแผ่นหลังลู่ไปข้างหลัง หนังหนาที่สุด', 'Crest and back plates swept flat by the storm. The toughest hide he has had, and the deepest lungs'],
  home: ['ทุกตัวที่โลกส่งมา', 'Everything Earth sent', 'ตำนานทั้งแปดอยู่ในทุกท่า', 'All eight of Earth’s myths are in every one of these moves'],
  other: ['สิ่งที่มันกินมา', 'Everything it ever ate', 'ทุกสามทักษะ เงาจะทำซ้ำให้อีกครั้ง', 'Every third skill, your shadow does it again'],
  sol: ['ดวงอาทิตย์', 'The Sun', 'พลังทั้งหมดที่มี', 'The power of the Sun'] };
