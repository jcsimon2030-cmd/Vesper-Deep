const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:1280,height:720}, deviceScaleFactor:1 });
  const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  await p.goto('file://'+__dirname+'/../debug.html'); await p.waitForTimeout(1500); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  await p.evaluate(()=>{const g=window.__g,h=g.hero;h.invuln=99999;h.x=136*48;h.y=59*48-56;h.vx=h.vy=0;g.cam.x=h.x-480;g.cam.y=h.y-300;});
  const seen={};
  for(let k=0;k<14;k++){ await p.waitForTimeout(900); const st=await p.evaluate(()=>{const g=window.__g;g.hero.invuln=99999;return g.boss.state;}); if(!seen[st]){seen[st]=1; await p.screenshot({path:__dirname+'/b_'+k+'_'+st+'.png'});} }
  console.log(Object.keys(seen).join(','),'errs',JSON.stringify(errs.slice(0,6)));
  await b.close();
})();
