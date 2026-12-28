import { THREE, canvasTex, RNG } from './util.js';
import { std } from './core.js';
const F = (s, w = 700) => `${w} ${s}px "Noto Sans Thai","Thonburi","Leelawadee UI","Loma","PingFang SC","Microsoft YaHei",sans-serif`;
const VERT = ['金行|ห้างทอง', '茶|ชาจีน', 'โรงแรม|HOTEL', 'นวดไทย|MASSAGE', 'ก๋วยเตี๋ยว|NOODLE', 'ข้าวมันไก่|ไก่ตอน', 'เปิด 24 ชม.|OPEN', 'คาราโอเกะ|♪♫♪', 'โรงรับจำนำ|PAWN', '大酒樓|ภัตตาคาร', 'ร้านยา|✚ 藥 ✚', 'ตัดผม|BARBER', 'หมูกระทะ|299฿', 'ซักรีด|LAUNDRY', 'รังนก|燕窩', 'หอพัก|ROOMS'];
const HORZ = ['ข้าวต้มโต้รุ่ง', '7-ELEPHANT', 'ทองคำแท้ 99.99%', 'ทำฟัน DENTAL', 'ของชำป้าแดง', 'COLD BEER เบียร์วุ้น', 'ให้เช่า FOR RENT', 'ส้มตำแซ่บนัว', 'MOBILE ซ่อมมือถือ', 'ราเมน 拉麵', 'ผัดไทยประตูผี', 'TAILOR ตัดสูท 24 ชม.', 'ร้านนี้ไม่มี WIFI คุยกัน', 'GOGO LAUNDRY', 'สักยันต์ TATTOO', 'หมอดูแม่นมาก'];
const ADS = [['ประกันภัยตัวเงินตัวทอง', 'LIZARD COVER · 99฿/เดือน', '#0a2a5e', '#ffd23c'], ['น้ำมะพร้าวแท้', '100% COCONUT. 0% OPINION.', '#0b5a3c', '#fff'], ['คอนโดใหม่ ใกล้ BTS', 'ONLY 4.9 KM FROM STATION', '#5a1038', '#ffc9e4'], ['ยาดมตราจระเข้น้อย', 'INHALE. IGNORE. CONTINUE.', '#e9e2c8', '#0b3b2a'], ['เลขเด็ดงวดนี้?', 'ASK THE LIZARD', '#7a0f12', '#ffe14d'], ['รถติด? เราก็ติด', 'TRAFFIC RADIO 9½ FM', '#101820', '#5cf0d0'], ['ปูนตราช้างน้ำ', 'CONCRETE YOU CAN MOSTLY TRUST', '#c9441c', '#fff'], ['ขอบคุณที่อดทน', 'THANK YOU FOR YOUR PATIENCE', '#1c1c1c', '#f4f4f4']];
const NE = ['#ff2e63', '#ffcf33', '#21e6c1', '#ff7a1a', '#4d8dff', '#ff4fd8', '#7dff5a', '#ffffff'];
export function signAtlas() { // left half rows: vertical 16 cols x (128x1024 squeezed) ; see uv helpers
  const r = RNG(9);
  return canvasTex(2048, 2048, (g) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, 2048, 2048); g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i < 16; i++) { // vertical 128x640 at y 0
      const x = i * 128, w = 128, h = 640, c = NE[i % 8]; const [a, b] = VERT[i].split('|'); const solid = i % 3 !== 1;
      g.fillStyle = solid ? (i % 2 ? '#8c0d14' : '#c8141c') : '#0c0c14'; if (i % 5 === 3) g.fillStyle = '#0d3d8c'; g.fillRect(x, 0, w, h); g.strokeStyle = c; g.lineWidth = 7; g.strokeRect(x + 8, 8, w - 16, h - 16);
      g.save(); g.translate(x + w / 2, h / 2); g.fillStyle = solid ? '#ffd84a' : c; if (!solid) { g.shadowColor = c; g.shadowBlur = 18; }
      if (/[\u4e00-\u9fff]/.test(a)) { const ch = [...a]; const s = Math.min(100, 360 / ch.length); ch.forEach((k, j) => { g.font = F(s); g.fillText(k, 0, -190 + j * s * 1.1); }); g.rotate(-Math.PI / 2); g.font = F(60); g.fillText(b, -165, 0, 280); }
      else { g.rotate(-Math.PI / 2); g.font = F(84); g.fillText(a, 0, b ? -18 : 0, 590); if (b) { g.fillStyle = '#fff'; g.font = F(30); g.fillText(b, 0, 38, 560); } }
      g.restore(); g.shadowBlur = 0;
    }
    for (let i = 0; i < 16; i++) { // horizontal 512x128, y 640..1152
      const x = (i % 4) * 512, y = 640 + Math.floor(i / 4) * 128; const c = NE[(i * 3) % 8]; const st = i % 4;
      g.fillStyle = ['#f3ead2', '#0a1420', '#b3121b', '#0b4a8f'][st]; g.fillRect(x, y, 512, 128); if (i === 1) { g.fillStyle = '#fff'; g.fillRect(x, y, 512, 128); g.fillStyle = '#e8541a'; g.fillRect(x, y + 10, 512, 26); g.fillStyle = '#0c8a4a'; g.fillRect(x, y + 96, 512, 22); }
      g.fillStyle = i === 1 ? '#c21818' : ['#a11016', c, '#ffe06a', '#fff'][st]; if (st === 1 && i !== 1) { g.shadowColor = c; g.shadowBlur = 16; g.strokeStyle = c; g.lineWidth = 5; g.strokeRect(x + 10, y + 10, 492, 108); }
      g.font = F(i === 1 ? 54 : 62); g.fillText(HORZ[i], x + 256, y + 66, 470); g.shadowBlur = 0;
    }
    for (let i = 0; i < 8; i++) { // ads 512x448 y 1152..2048
      const [a, b, bg, fg] = ADS[i], x = (i % 4) * 512, y = 1152 + Math.floor(i / 4) * 448; const gr = g.createLinearGradient(x, y, x + 512, y + 448); gr.addColorStop(0, bg); gr.addColorStop(1, '#000'); g.fillStyle = bg; g.fillRect(x, y, 512, 448); g.globalAlpha = .55; g.fillStyle = gr; g.fillRect(x, y, 512, 448); g.globalAlpha = 1;
      g.globalAlpha = .16; g.fillStyle = fg; for (let k = 0; k < 7; k++) { g.beginPath(); g.arc(x + r() * 512, y + r() * 448, 30 + r() * 90, 0, 7); g.save(); g.clip(); g.fillRect(x, y, 512, 448); g.restore(); } g.globalAlpha = 1;
      g.fillStyle = fg; g.font = F(66, 800); g.fillText(a, x + 256, y + 180, 470); g.font = F(30, 600); g.fillText(b, x + 256, y + 270, 460); g.fillRect(x + 176, y + 228, 160, 5);
    }
  }, { aniso: 8, clamp: true });
}
// uv rect [u0,v0,du,dv]
export const uvV = i => [i / 16, 1 - 640 / 2048, 1 / 16, 640 / 2048];
export const uvH = i => [(i % 4) / 4, 1 - (640 + (Math.floor(i / 4) + 1) * 128) / 2048, 1 / 4, 128 / 2048];
export const uvA = i => [(i % 4) / 4, 1 - (1152 + (Math.floor(i / 4) + 1) * 448) / 2048, 1 / 4, 448 / 2048];
export function signMaterial(tex) {
  return std({ map: null, roughness: .5 }, {
    key: 'sign', uniforms: { uAtlas: { value: tex } }, vPars: 'attribute vec4 aUV; attribute vec4 aAnim; varying vec2 vU; varying vec4 vAn; varying float vF;', vBegin: 'vU=aUV.xy+uv*aUV.zw; vAn=aAnim; vF=abs(normal.z)*.0+ (abs(normal.x)<.5&&abs(normal.y)<.5?1.:0.);',
    fPars: 'uniform sampler2D uAtlas; varying vec2 vU; varying vec4 vAn; varying float vF;',
    fColor: 'vec3 sg=texture2D(uAtlas,vU).rgb; diffuseColor.rgb= vF>.5? sg*.8 : vec3(.08);',
    fEmis: `{ float fl=1.; float s=vAn.x; float tt=floor(uTime*14.+s*31.); if(fract(s*7.13)>.82) fl=step(.35,h11(tt+s))*.8+.2; float on=vAn.w; 
      float ad=vAn.y; vec3 e=sg; if(ad>.5){ float sc=smoothstep(.0,1.,fract(vU.y*40.-uTime*.4+s)); e*=.75+.5*sc*.3; e*=.9+.1*sin(vU.y*3000.); }
      totalEmissiveRadiance+= vF*e*on*fl*mix(.18,1.,uNight)*(ad>.5?1.25:2.1); }`,
  });
}
