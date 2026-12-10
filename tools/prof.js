// CPU profile of five seconds of play: node tools/prof.js  -> top functions by self time
const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:1280,height:720}, deviceScaleFactor:1 });
  await p.goto('file://'+__dirname+'/../debug.html'); await p.waitForTimeout(1800); await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
  const c = await p.context().newCDPSession(p); await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', { interval: 500 }); await c.send('Profiler.start');
  await p.keyboard.down('ArrowRight'); await p.waitForTimeout(5000); await p.keyboard.up('ArrowRight');
  const { profile } = await c.send('Profiler.stop');
  const self = {}; const byId = {}; profile.nodes.forEach(n => byId[n.id] = n);
  const dt = profile.timeDeltas; let total = 0;
  profile.samples.forEach((id, i) => { const n = byId[id], k = (n.callFrame.functionName || '(anon)') + ':' + n.callFrame.lineNumber; self[k] = (self[k] || 0) + dt[i]; total += dt[i]; });
  const top = Object.entries(self).sort((a, b) => b[1] - a[1]).slice(0, 22);
  console.log('total ms', (total / 1000).toFixed(0)); top.forEach(([k, v]) => console.log((v / 1000).toFixed(0).padStart(6), 'ms', (v / total * 100).toFixed(1).padStart(5) + '%', k));
  await b.close();
})();
