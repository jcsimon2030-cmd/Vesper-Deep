const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:1920,height:1080}, deviceScaleFactor:1 });
  const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  await p.goto('file://'+__dirname+'/../debug.html'); await p.waitForTimeout(1800);
  await p.keyboard.press('Enter'); await p.waitForTimeout(2500);
  await p.screenshot({path:__dirname+'/d0.png'});
  const spots=[[30,0],[60,0],[100,0],[140,0]];
  let n=1;
  for(const tc of [20,45,75,110]){
    const ok=await p.evaluate(tc=>{const g=window.__g,L=g.L,T=g.T; for(let c=tc;c<tc+20;c++) for(let r=4;r<L.H-1;r++){ const i=r*L.W+c; if(L.grid[i]===1&&L.grid[i-L.W]===0&&L.grid[i-2*L.W]===0&&L.grid[i-3*L.W]===0&&L.grid[i-4*L.W]===0&&L.grid[i+1]===1&&L.grid[i-1]===1){ g.hero.x=c*T+10; g.hero.y=r*T-56; g.hero.vx=g.hero.vy=0; g.hero.invuln=9999; g.cam.x=g.hero.x-480; g.cam.y=g.hero.y-320; return [c,r]; } } return null;},tc);
    await p.waitForTimeout(1800); await p.screenshot({path:__dirname+'/d'+(n++)+'.png'}); console.log(ok);
  }
  console.log('errs',JSON.stringify(errs.slice(0,6)),'fps',await p.evaluate(()=>Math.round(window.__g.G.fps)));
  await b.close();
})();
