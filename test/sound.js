// every sound source that has been started and never told to stop, and how loud the effects bus is. Real sound clock.
module.exports = async (p, h) => {
  const S = +(process.env.S || 5); const wait = ms => p.waitForTimeout(ms);
  await p.evaluate(S => { const P = AudioScheduledSourceNode.prototype, live = window.LV = new Set(); const st = P.start, sp = P.stop; for (const C of [AudioBufferSourceNode, OscillatorNode, AudioScheduledSourceNode]) { const q = C.prototype; const s0 = q.start, e0 = q.stop; if (Object.hasOwn(q, 'start') || C === AudioScheduledSourceNode) q.start = function (...a) { live.add(this); this.addEventListener('ended', () => live.delete(this)); return s0.apply(this, a); }; if (Object.hasOwn(q, 'stop') || C === AudioScheduledSourceNode) q.stop = function (...a) { this.st_ = 1; return e0.apply(this, a); }; } void st; void sp; }, S);
  await p.mouse.click(5, 5); await p.keyboard.press('Shift'); await wait(200);
  await p.evaluate(S => { MON.G.start(S); const G = MON.G; G.hold = true; MON.hunt.rest = 1e9; MON.mil.cd = 1e9; if (S < 8) G.liz.pos.set(5600, 0, 900); MON.bio.core = 1; for (let i = 0; i < 20; i++) MON.step(1 / 40); }, S); await wait(300);
  const run = (sec, k) => p.evaluate(async ([sec, k]) => { const G = MON.G, t0 = performance.now(); let t = 0; while (t < sec) { const n = (performance.now() - t0) / 1000; let c = 0; while (t < n && t < sec && c++ < 8) { G.liz.hp = 100; G.input.k = k; MON.step(1 / 40); MON.updateAudio(1 / 40); t += 1 / 40; } await new Promise(r => setTimeout(r, 12)); } G.input.k = {}; }, [sec, k]);
  const loops = () => p.evaluate(() => { const a = [...LV].filter(n => !n.st_); return a.length + ' never stopped, breath phase ' + MON.breath.ph; });
  const say = async t => console.log(t.padEnd(34), await loops()); const full = () => p.evaluate(() => { MON.breath.fuel = 1; });
  await say('quiet'); await full(); await run(4.4, { KeyG: 1 }); await run(3, {}); await say('3 s after a full blast');
  await full(); await run(.7, { KeyG: 1 }); await run(1, {}); await say('1 s after a cancelled blast');
  await full(); await run(3, { KeyF: 1 }); await say('during the beam'); await run(.8, {}); await say('0.8 s after the beam');
  if (process.env.PW) { await p.evaluate(() => { const l = MON.G.liz; for (const id of ['riv2', 'typh', 'krut', 'sol']) if (MON.POW[id]) MON.gain(id, true); }); for (const id of process.env.PW.split(',')) { await p.evaluate(id => { MON.powers.lock = 0; MON.G.liz.pow = null; MON.POW[id].go(MON.G.liz, MON.G.L); }, id); await run(4.2, {}); await say('4 s after ' + id); } await p.evaluate(() => { MON.POW.sol.go(MON.G.liz, MON.G.L); }); await run(.9, {}); await p.evaluate(() => { MON.G.start(8); MON.hunt.rest = 1e9; }); await run(4, {}); await say('skill cut off by a new chapter'); }
};
