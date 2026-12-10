const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:1280,height:720}, deviceScaleFactor:1 });
  const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  await p.goto('file://'+__dirname+'/../debug.html'); await p.waitForTimeout(1500); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  await p.keyboard.down('ArrowRight'); await p.waitForTimeout(700); await p.keyboard.up('ArrowRight'); await p.waitForTimeout(500);
  console.log(await p.evaluate(()=>{const g=window.__g,h=g.hero;h.invuln=99999;const pick=(t,f)=>g.enemies.find(e=>e.type===t&&!e.dead&&(!f||f(e)));
    const fy=h.y+56; const out={tall:g.enemies.filter(e=>e.type==='slime'&&e.tall).length,short:g.enemies.filter(e=>e.type==='slime'&&!e.tall).length,ground:g.enemies.filter(e=>e.type==='spitter'&&e.ground).length,ceil:g.enemies.filter(e=>e.type==='spitter'&&!e.ground).length};
    const se=pick('sentinel'); se.x=h.x+150; se.y=fy-se.h; se.dir=-1;
    const sp=pick('spitter',e=>e.ground); if(sp){sp.x=h.x-230; sp.y=fy-sp.h;}
    const te=pick('slime',e=>e.tall); if(te){te.x=h.x-120; te.y=fy-te.h; te.vy=0;}
    return JSON.stringify(out);}));
  for(let k=0;k<3;k++){ await p.waitForTimeout(k?700:300); await p.screenshot({path:__dirname+'/f_scene'+k+'.png'}); }
  console.log('errs',JSON.stringify(errs.slice(0,6)));
  await b.close();
})();
