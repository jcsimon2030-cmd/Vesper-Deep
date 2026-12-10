// Films each of the hero's strikes frame by frame with the hit-box overlay on. Output: tools/k_<tag>_<move>_<frame>.png, only frames where a strike box is live (plus one before).
const { chromium } = require('playwright');
const tag = process.argv[2] || 'a';
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:1280,height:720}, deviceScaleFactor:1 });
  const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  await p.goto('file://'+__dirname+'/../debug.html'); await p.waitForTimeout(1500); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  await p.evaluate(()=>{ window.__man=true; const g=window.__g; g.G.boxes=true; g.hero.invuln=1e9; g.enemies.forEach(e=>{e.x+=4000;}); g.act('right',true); g.step(30); g.act('right',false); g.step(30); });
  const step = n => p.evaluate(n=>window.__g.step(n), n);
  const act = (k,d) => p.evaluate(([k,d])=>window.__g.act(k,d), [k,d]);
  const tap = async k => { await act(k,true); await step(1); await act(k,false); };
  const clip = async () => p.evaluate(()=>{ const g=window.__g,h=g.hero,c=document.querySelector('canvas').getBoundingClientRect(),s=c.width/960; const x=Math.round(c.left+(h.x+14-g.cam.x)*s-230), y=Math.round(c.top+(h.y+28-g.cam.y)*s-200); return {x:Math.max(0,Math.min(1280-460,x)),y:Math.max(0,Math.min(720-360,y)),width:460,height:360}; });
  const live = () => p.evaluate(()=>{ const a=window.__g.hero.atk; return a? (a.kind+':'+(a.dirn||'')+':'+(a.n||0)+':'+a.t) : ''; });
  const out=[];
  async function film(move, frames){ for(let i=0;i<frames;i++){ const l=await live(); await p.screenshot({path:__dirname+'/k_'+tag+'_'+move+'_'+String(i).padStart(2,'0')+'.png', clip: await clip()}); out.push(move+' '+i+' '+l); await step(1); } }
  await tap('attack'); await film('jab',9); await step(30);
  await tap('attack'); await step(10); await tap('attack'); await film('sweep',12); await step(40);
  await tap('attack'); await step(10); await tap('attack'); await step(14); await tap('attack'); await film('fin',16); await step(40);
  await act('up',true); await tap('attack'); await film('up',12); await act('up',false); await step(40);
  await act('jump',true); await step(12); await act('down',true); await tap('attack'); await film('down',12); await act('down',false); await act('jump',false); await step(60);
  await act('jump',true); await step(10); await tap('attack'); await film('airfwd',10); await act('jump',false); await step(60);
  await tap('heavy'); await step(18); await film('heavy',10); await step(40);
  await act('jump',true); await step(14); await tap('heavy'); await step(6); await film('plunge',14); await act('jump',false); await step(40);
  require('fs').writeFileSync(__dirname+'/k_'+tag+'_index.txt', out.join('\n'));
  console.log('frames',out.length,'errs',JSON.stringify(errs.slice(0,6)));
  await b.close();
})();
