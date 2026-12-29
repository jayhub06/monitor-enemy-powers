// ---------- What each of them is called, and what each of them turns into when he makes it his. ----------
// n: what it is, a: what it adds to somebody else. Thai puts the noun first, English last
export const NAMES = {
  me: { n: 'Belly Flop', a: 'Lumpini', tn: 'ท้องกระแทก', ta: 'ลุมพินี' },
  cat: { n: 'Slime Cannon', a: 'Toxic', tn: 'ปืนเมือก', ta: 'พิษ' }, bo: { n: 'Hound Pack', a: 'Hound', tn: 'แก๊งหมา', ta: 'หมานรก' }, py: { n: 'Constrictor', a: 'Crushing', tn: 'รัดแตก', ta: 'บดกระดูก' }, croc: { n: 'Death Roll', a: 'Savage', tn: 'ม้วนมรณะ', ta: 'กระหายเลือด' }, cent: { n: 'Dart Storm', a: 'Venom', tn: 'ห่าเข็ม', ta: 'อสรพิษ' }, crab: { n: 'Scrap Armour', a: 'Iron', tn: 'เกราะเศษเหล็ก', ta: 'เหล็กไหล' }, riv: { n: 'Cyclone Tail', a: 'Cyclone', tn: 'หางพายุ', ta: 'พายุหมุน' }, cock: { n: 'Flying Spurs', a: 'Razor', tn: 'เดือยเหิน', ta: 'คมกริบ' }, yak: { n: 'Golden Ward', a: 'Stormbound', tn: 'กายทองคำ', ta: 'พายุ' },
  krut: { n: 'Sky Dive', a: 'Garuda', tn: 'ดิ่งนภา', ta: 'พญาครุฑ' }, naga: { n: 'Chain Lightning', a: 'Thunder', tn: 'สายฟ้าลูกโซ่', ta: 'นาคราช' }, squid: { n: 'Tentacles', a: 'Abyssal', tn: 'หนวดยักษ์', ta: 'ก้นสมุทร' }, riv2: { n: 'Red Breath', a: 'Crimson', tn: 'ลมหายใจแดง', ta: 'เพลิงแดง' }, ghid: { n: 'Gravity Lightning', a: 'Gravity', tn: 'อัสนีบาตสามสาย', ta: 'แรงโน้มถ่วง' }, typh: { n: 'Mountain Throw', a: 'Volcanic', tn: 'ขว้างภูเขา', ta: 'ภูเขาไฟ' }, nidh: { n: 'World Roots', a: 'World-Root', tn: 'รากโลก', ta: 'รากโลก' }, apep: { n: 'Burrow', a: 'Earthquake', tn: 'มุดดิน', ta: 'ธรณีไหว' }, azat: { n: 'Source Wave', a: 'Source', tn: 'คลื่นต้นน้ำ', ta: 'ต้นน้ำ' },
  hare: { n: 'Moon Mallet', a: 'Lunar', tn: 'สากจันทรา', ta: 'จันทร์เพ็ญ' }, rahu: { n: 'Swallowing Shadow', a: 'Eclipse', tn: 'เงากลืนฟ้า', ta: 'ราหู' }, rover: { n: 'Drill Tail', a: 'Rusted', tn: 'หางสว่าน', ta: 'สนิมแดง' }, ares: { n: 'Red Spear', a: 'Martian', tn: 'หอกแดง', ta: 'อังคาร' }, jelly: { n: 'Thunderhead', a: 'Stormborn', tn: 'เมฆอัสนี', ta: 'พายุก๊าซ' }, eye: { n: 'Great Red Storm', a: 'Jovian', tn: 'พายุแดงยักษ์', ta: 'พฤหัส' }, other: { n: 'Dark Mirror', a: 'Nameless', tn: 'กระจกมืด', ta: 'ไร้นาม' }, sol: { n: 'Solar Lance', a: 'Solar', tn: 'หอกสุริยะ', ta: 'สุริยะ' } };
// x: the move that is made new out of both. u: the big one, two of them back to back and then everything at once. st: what the ground does about it
export const KIT = {
  cat: { x: ['rain', 'ฝนเมือก', 'Slime Rain'], u: ['well', 'rain', 'คลองเน่าท่วมเมือง', 'BLACK CANAL FLOOD'], st: 'goo' },
  bo: { x: ['blitz', 'รุมจากมุมมืด', 'Alley Ambush'], u: ['rush', 'blitz', 'ซอยเที่ยงคืน', 'THE SOI AT MIDNIGHT'], st: 'dust' },
  py: { x: ['well', 'บีบจนแหลก', 'Stranglehold'], u: ['well', 'leap', 'กลืนทั้งตัว', 'SWALLOWED WHOLE'], st: 'quake' },
  croc: { x: ['rush', 'งับทะลุ', 'Snap Charge'], u: ['rush', 'whirl', 'แม่น้ำคมเขี้ยว', 'RIVER OF TEETH'], st: 'dust' },
  cent: { x: ['fan', 'ห่าเหล็กใน', 'Stinger Volley'], u: ['orbit', 'fan', 'ตะขาบพันขา', 'THOUSAND LEGS'], st: 'goo' },
  crab: { x: ['orbit', 'เศษเหล็กโคจร', 'Junk Orbit'], u: ['orbit', 'leap', 'ราชาเศษเหล็ก', 'SCRAPYARD KING'], st: 'quake' },
  riv: { x: ['whirl', 'ตบสามชั้น', 'Triple Backhand'], u: ['whirl', 'cross', 'ศึกสายเลือด', 'SIBLING RIVALRY'], st: 'dust' },
  cock: { x: ['blitz', 'เดือยรัว', 'Spur Flurry'], u: ['blitz', 'leap', 'ขันครั้งสุดท้าย', 'THE LAST CROW'], st: 'dust' },
  yak: { x: ['leap', 'กระบองสวรรค์', 'Gate Hammer'], u: ['orbit', 'rain', 'แปดร้อยปีไม่เคยหลีก', 'EIGHT HUNDRED YEARS AT THE GATE'], st: 'bolt' },
  krut: { x: ['fan', 'ห่าขนนกทอง', 'Golden Feathers'], u: ['leap', 'fan', 'ฟ้าถล่ม', 'FALL OF HEAVEN'], st: 'fire' },
  naga: { x: ['whirl', 'วังวนสายฟ้า', 'Coiling Storm'], u: ['orbit', 'bloom', 'มรสุมหมื่นลูก', 'TEN THOUSAND MONSOONS'], st: 'bolt' },
  squid: { x: ['bloom', 'สวนหนวด', 'Drowning Garden'], u: ['bloom', 'well', 'ก้นร่องลึก', 'THE BOTTOM OF THE TRENCH'], st: 'tent' },
  riv2: { x: ['cross', 'แผลกากบาท', 'Scar Cross'], u: ['cross', 'rush', 'มื้อเย็นครอบครัว', 'FAMILY DINNER'], st: 'fire' },
  ghid: { x: ['well', 'จุดดำ', 'Singularity'], u: ['well', 'cross', 'น้ำหนักแห่งความตาย', 'DEAD WEIGHT'], st: 'quake' },
  typh: { x: ['rain', 'ฝนลาวา', 'Lava Rain'], u: ['bloom', 'rain', 'วงแหวนแห่งไฟ', 'RING OF FIRE'], st: 'fire' },
  nidh: { x: ['bloom', 'สวนหนามโลก', 'Thorn Garden'], u: ['bloom', 'well', 'เหมันต์สิ้นโลก', 'THE WINTER AT THE END'], st: 'root' },
  apep: { x: ['blitz', 'ออกจากความมืด', 'Out of the Dark'], u: ['blitz', 'well', 'ราตรียาวนาน', 'THE LONG NIGHT'], st: 'quake' },
  azat: { x: ['whirl', 'ระลอกแรก', 'First Ripple'], u: ['orbit', 'bloom', 'ก่อนมีทุกสิ่ง', 'BEFORE EVERYTHING'], st: 'tent' },
  hare: { x: ['leap', 'กระโดดจันทร์', 'Moon Hop'], u: ['leap', 'rain', 'วันตำข้าว', 'RICE CAKE DAY'], st: 'quake' },
  rahu: { x: ['blitz', 'กินทีละคำ', 'Bite by Bite'], u: ['well', 'blitz', 'คราสเต็มดวง', 'TOTAL ECLIPSE'], st: 'quake' },
  rover: { x: ['cross', 'เลเซอร์สำรวจ', 'Survey Lasers'], u: ['orbit', 'cross', 'ภารกิจไม่มีวันจบ', 'MISSION EXTENDED FOREVER'], st: 'dust' },
  ares: { x: ['whirl', 'ฟันกำแพงโล่', 'Shield Breaker'], u: ['rush', 'whirl', 'สงครามไม่รู้จบ', 'WAR WITHOUT END'], st: 'quake' },
  jelly: { x: ['orbit', 'โคมไฟฟ้า', 'Lantern Swarm'], u: ['orbit', 'rain', 'ทะเลฟ้าผ่า', 'SEA OF LIGHTNING'], st: 'bolt' },
  eye: { x: ['fan', 'กระสุนดวงจันทร์', 'Moon Shot'], u: ['well', 'rain', 'ตาพายุ', 'EYE OF THE STORM'], st: 'bolt' },
  other: { x: ['blitz', 'เงาที่ห้า', 'Fifth Shadow'], u: ['blitz', 'cross', 'ไม่มีใครเหลือ', 'NOBODY LEFT'], st: 'fire' },
  sol: { x: ['bloom', 'ทุ่งเปลวสุริยะ', 'Field of Flares'], u: ['well', 'bloom', 'ซูเปอร์โนวา', 'SUPERNOVA'], st: 'sun' },
};
