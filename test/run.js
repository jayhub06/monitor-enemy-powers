const { chromium } = require('playwright');
// usage, from this folder: node run.js bot.js   (S=stage to start from, WALL=seconds)
require('fs').mkdirSync('shots', { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const W = +(process.env.W || 760), H = +(process.env.H || 560);
  const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: !!process.env.TOUCH, deviceScaleFactor: 1 });
  if (process.env.OFF) await ctx.setOffline(true); const p = await ctx.newPage(); p.on('request', r => { if (!/^(file|data|blob):/.test(r.url())) console.log('EXTERNAL REQUEST', r.url()); }); let ne = 0; const errs = [];
  p.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver Message|Automatic fallback/.test(m.text())) { errs.push(m.text()); if (ne++ < 6) console.log('[' + m.type() + ']', m.text().slice(0, 1800)); } });
  p.on('pageerror', e => { errs.push(e.message); if (ne++ < 8) console.log('[pageerror]', e.stack.slice(0, 900)); });
  const t0 = Date.now(); await p.goto('file://'+require('path').resolve(process.env.F||__dirname+'/../dist/MONITOR.html')+'?test=1&q=' + (process.env.Q || 1)); 
  await p.waitForFunction(() => window.MON || /could not start/.test(document.body.innerText), null, { timeout: 180000 }); console.log('boot', Date.now() - t0, 'ms');
  const shot = async n => { await p.screenshot({ path: `shots/${n}.png`, timeout: 120000 }); console.log('shot', n); };
  const gshot = async n => { const d = await p.evaluate(() => { MON.tick(1/60); return MON.G.renderer.domElement.toDataURL('image/png'); }); require('fs').writeFileSync(`shots/${n}.png`, Buffer.from(d.split(',')[1], 'base64')); console.log('gshot', n); };
  const h = { gshot, shot, errs, 
    hold: v => p.evaluate(v => { MON.G.hold = v; }, v),
    // run n sim steps w/o rendering, then one rendered tick
    sim: (sec, o = {}) => p.evaluate(([sec, o]) => { const G = MON.G; G.hold = true; const I = G.input; if (o.k) I.k = o.k; if (o.yaw !== undefined) I.yaw = o.yaw; if (o.pitch !== undefined) I.pitch = o.pitch; for (let t = 0; t < sec; t += 1 / 40) { if (o.press) for (const q of o.press) I.press[q] = true; MON.step(1 / 40); MON.camera(1 / 40); MON.updateKinds(1 / 40, G.camera); if (!G.menu) G.ui.update(1 / 40); } I.k = {}; I.lookT = 0; MON.tick(1 / 60); return new Promise(r => requestAnimationFrame(() => r(1))); }, [sec, o]) };
  try { await require(require('path').resolve(process.argv[2]))(p, h); } catch (e) { console.log('SCENARIO FAIL', e.message.slice(0, 1500)); }
  console.log('errors:', errs.length); await b.close();
})();
