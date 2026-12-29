// ---------- What he keeps. Every monster brings a whole body's worth of traits. For each part of him only the best one anybody ever had is switched on. The rest are still in there, asleep. ----------
import { ORG } from './forms.js';
const pc = v => Math.round(v * 100);
// a place on the genome, what everybody who has ever had an opinion about it was worth, and how to say the number out loud
export const LOCI = {
  hide: { th: 'หนัง', en: 'Hide', z: 0, v: { croc: .16, crab: .20, riv: .24, riv2: .32, typh: .38, ares: .43, eye: .48, other: .52, sol: .7 }, s: v => [`เจ็บน้อยลง ${pc(v)}%`, `hits hurt ${pc(v)}% less`] },
  blood: { th: 'เลือด', en: 'Blood', z: 0, v: { bo: .1, riv: .25, squid: .45, ghid: .9, nidh: 1.1, hare: 1.35, rahu: 1.5, other: 1.8, sol: 4 }, s: v => [`ฟื้น ${v}/วิ แม้ตอนสู้`, `heals ${v} a second, even in a fight`] },
  muscle: { th: 'กล้ามเนื้อ', en: 'Muscle', z: 1, v: { py: 1.02, croc: 1.04, riv: 1.06, yak: 1.09, typh: 1.16, ares: 1.21, other: 1.27, sol: 1.5 }, s: v => [`แรงขึ้น ${pc(v - 1)}%`, `everything hits ${pc(v - 1)}% harder`] },
  legs: { th: 'ขา', en: 'Legs', z: 1, v: { bo: 1.04, cock: 1.12, krut: 1.15, hare: 1.22, other: 1.25 }, s: v => [`เร็วขึ้น ${pc(v - 1)}% โดดไกล`, `${pc(v - 1)}% faster, bigger leap`] },
  jaws: { th: 'กราม', en: 'Jaws', z: 1, v: { bo: 1.08, croc: 1.3, riv: 1.42, riv2: 1.5, apep: 1.62, rahu: 1.85, other: 2 }, s: v => [`กัดแรงขึ้น ${pc(v - 1)}%`, `bites ${pc(v - 1)}% deeper`] },
  tail: { th: 'หาง', en: 'Tail', z: 1, v: { py: 1.3, riv2: 1.36, ghid: 1.44, apep: 1.5, rover: 1.8, other: 1.9 }, s: v => [`หางแรงขึ้น ${pc(v - 1)}%`, `tail hits ${pc(v - 1)}% harder`] },
  lungs: { th: 'ปอด', en: 'Lungs', z: 1, v: { core: 1.0, krut: 1.4, typh: 1.5, azat: 1.6, eye: 1.8, sol: 3 }, s: v => [`พ่นได้นานขึ้น ${pc(v - 1)}%`, `breath lasts ${pc(v - 1)}% longer`] },
  heart: { th: 'เตาปฏิกรณ์', en: 'Reactor', z: 1, v: { core: 1.0, yak: 1.76, azat: 2.1, jelly: 2.5, sol: 6 }, s: v => [`เติมเองเร็ว ×${v}`, `refills itself ×${v}`] },
  nerve: { th: 'ประสาท', en: 'Nerves', z: 1, v: { cent: .97, naga: .93, nidh: .89, rover: .82, other: .78, sol: .6 }, low: 1, s: v => [`ทักษะกลับมาเร็วขึ้น ${pc(1 - v)}%`, `skills return ${pc(1 - v)}% sooner`] },
  fins: { th: 'ครีบ', en: 'Fins', z: 1, v: { squid: 1.3, naga: 1.45, jelly: 1.6 }, s: v => [`ว่ายเร็วขึ้น ${pc(v - 1)}%`, `swims ${pc(v - 1)}% faster`] },
};
// things only one animal has ever been able to do. Nobody can do them better, so nobody replaces them
export const FATE = ['cat', 'cent', 'riv', 'yak', 'krut', 'naga', 'typh', 'nidh', 'apep', 'azat', 'hare', 'rahu', 'ares', 'jelly', 'eye', 'other'];
export const gene = { got: [] };
let sig = -1, B = {};
const calc = got => { const o = {}; for (const k in LOCI) { const c = LOCI[k]; let id = null, v = c.z; for (const g of got) { const q = c.v[g]; if (q !== undefined && (id === null || (c.low ? q < v : q > v))) { id = g; v = q; } } o[k] = { id, v }; } return o; };
const cur = () => { const s = gene.got.length + (gene.got[gene.got.length - 1] || '') + (gene.got[0] || ''); if (s !== sig) { sig = s; B = calc(gene.got); } return B; };
export const gv = k => cur()[k].v, gid = k => cur()[k].id;
// who had something to say about this place and lost the argument
export const asleep = k => gene.got.filter(g => LOCI[k].v[g] !== undefined && g !== gid(k));
// what changes when this one goes in: where it is the best there has been, and where he already had better
export const compare = id => { const was = calc(gene.got.filter(k => k !== id)), won = [], lost = []; for (const k in LOCI) { const v = LOCI[k].v[id]; if (v === undefined) continue; const w = was[k]; (w.id === null || (LOCI[k].low ? v < w.v : v > w.v) ? won : lost).push({ k, v, old: w.id }); } return { won, lost, fate: FATE.includes(id) ? ORG[id] : null }; };
// ===== the heirlooms. Three jobs, and for each of them the best anybody in the family ever was at it, who is not already one of the two he is wearing
export const JOBS = { hit: { th: 'โจมตี', en: 'Strike', v: { cat: 1, cent: 2, cock: 3, riv2: 4, yak: 5, krut: 7, typh: 8, hare: 8.4, ares: 9, sol: 10 } }, hold: { th: 'ควบคุม', en: 'Control', v: { py: 1, crab: 1.5, squid: 3, naga: 6, rover: 7.5, nidh: 8, ghid: 8.5, jelly: 8.8, eye: 9.2 } }, take: { th: 'กลืนกิน', en: 'Devour', v: { bo: 1, croc: 2, riv: 3, apep: 7.5, rahu: 8.5, azat: 9, other: 9.5 } } };
export const heirs = (a, b) => Object.keys(JOBS).map(j => { let id = null, v = 0; for (const g of gene.got) if (g !== a && g !== b && JOBS[j].v[g] > v) { v = JOBS[j].v[g]; id = g; } return id && { j, id }; });
// everybody, best last, for when they all come out at once
export const line = n => gene.got.filter(g => Object.values(JOBS).some(j => j.v[g])).map(g => [g, Math.max(...Object.values(JOBS).map(j => j.v[g] || 0))]).sort((a, b) => a[1] - b[1]).slice(-n).map(q => q[0]);
