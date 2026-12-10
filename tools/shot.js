const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:1280,height:720}, deviceScaleFactor:1 });
  const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  await p.goto('file://'+__dirname+'/../debug.html'); await p.waitForTimeout(1500);
  await p.screenshot({path:__dirname+'/s_title.png'});
  await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  await p.screenshot({path:__dirname+'/s_start.png'});
  const spots = JSON.parse(process.argv[2]||'[]');
  for(const s of spots){
    await p.evaluate(s=>{ const g=window.__g; g.hero.x=s[1]*48; g.hero.y=s[2]*48-56; g.hero.vx=g.hero.vy=0; g.hero.invuln=600; g.cam.x=g.hero.x-480; g.cam.y=g.hero.y-300; if(s[3]) eval(s[3]); }, s);
    await p.waitForTimeout(s[4]||900);
    await p.screenshot({path:__dirname+'/s_'+s[0]+'.png'});
  }
  console.log('errs',JSON.stringify(errs.slice(0,6)), 'fps', await p.evaluate(()=>Math.round(window.__g.G.fps)));
  await b.close();
})();
