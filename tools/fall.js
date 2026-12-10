const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:960,height:540} });
  const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  await p.goto('file://'+__dirname+'/../debug.html'); await p.waitForTimeout(1500); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  await p.evaluate(()=>{ window.__man=true; });
  const r = await p.evaluate(()=>{ const g=window.__g,h=g.hero,out={}; h.invuln=1e9; g.step(240);
    g.enemies.forEach(o=>{ o.x-=9000; if(o.hx!=null) o.hx-=9000; });
    const s=g.enemies.find(e=>e.type==='shrieker'), c=g.enemies.find(e=>e.type==='spitter'&&!e.ground);
    s.x=h.x+120; s.y=h.y-110; s.hx=s.x; s.hy=s.y; s.state='rise'; c.x=h.x+220; c.y=h.y-130; c.state='idle'; c.cool=9999; g.step(2);
    g.hitEnemy(s,9,'fwd',h.x); g.hitEnemy(c,9,'fwd',h.x); out.start={s:[s.dying,s.dead],c:[c.dying,c.dead]}; window.__s=s; window.__c=c; return out; });
  const log=[]; for(let i=0;i<60;i++){ await p.evaluate(()=>window.__g.step(1)); if(i===12) await p.screenshot({path:__dirname+'/fall_a.png',clip:{x:300,y:90,width:420,height:280}});
    const st=await p.evaluate(()=>[window.__s.dead,window.__c.dead,Math.round(window.__s.y),Math.round(window.__c.y)]); if(st[0]&&st[1]){ log.push('both broke at tick '+i); break; } }
  console.log(JSON.stringify(r), log.join(' '), 'errs', JSON.stringify(errs.slice(0,4)));
  await b.close();
})();
