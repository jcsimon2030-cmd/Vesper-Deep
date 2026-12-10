// Stages every foe next to the hero with the hit-box overlay on, and films the hero's strikes the same way.
const { chromium } = require('playwright');
const tag = process.argv[2] || 'a';
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:1280,height:720}, deviceScaleFactor:1 });
  const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  await p.goto('file://'+__dirname+'/../debug.html'); await p.waitForTimeout(1500); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  await p.evaluate(()=>{ window.__man=true; });
  const shot = async (name, clip) => { await p.screenshot({path:__dirname+'/b_'+tag+'_'+name+'.png', clip}); };
  // find a long flat floor: use the start room
  const info = await p.evaluate(()=>{ const g=window.__g,h=g.hero; g.G.boxes=true; h.invuln=1e9; g.step(40);
    const fy=h.y+h.h; const pick=(t,f)=>g.enemies.find(e=>e.type===t&&!e.dead&&(!f||f(e)));
    const put=(e,dx)=>{ if(!e) return null; e.x=h.x+h.w/2+dx-e.w/2; e.y=fy-e.h; e.vy=0; e.vx=0; e.state=e.type==='sentinel'?'idle':e.type==='spitter'?'idle':'patrol'; e.cool=9999; e.dir=-1; e.hold=true; return e.type; };
    const out={}; out.te=put(pick('slime',e=>e.tall&&!e.big),130); out.tb=put(pick('slime',e=>e.tall&&e.big),250); out.co=put(pick('spitter',e=>e.ground),-150); out.wa=put(pick('sentinel'),400); out.hu=put(pick('slime',e=>!e.tall),-260);
    out.cam=[g.cam.x,g.cam.y]; out.h=[h.x,h.y]; out.counts={tall:g.enemies.filter(e=>e.type==='slime'&&e.tall).length, low:g.enemies.filter(e=>e.type==='slime'&&!e.tall).length, gs:g.enemies.filter(e=>e.type==='spitter'&&e.ground).length, cs:g.enemies.filter(e=>e.type==='spitter'&&!e.ground).length, sh:g.enemies.filter(e=>e.type==='shrieker').length, se:g.enemies.filter(e=>e.type==='sentinel').length};
    return out; });
  console.log(JSON.stringify(info));
  await p.evaluate(()=>{ window.__g.step(1); }); await shot('lineup');
  // the flier, the ceiling singer and the Sovereign, staged in the open air over the same floor
  await p.evaluate(()=>{ const g=window.__g,h=g.hero; const pick=(t,f)=>g.enemies.find(e=>e.type===t&&!e.dead&&(!f||f(e)));
    g.enemies.forEach(e=>{ if(e.hold){ e.x-=5000; } });
    const s1=pick('shrieker'); if(s1){ s1.x=h.x+110; s1.y=h.y-70; s1.hx=s1.x; s1.hy=s1.y; s1.state='rise'; s1.cool=9999; }
    const s2=g.enemies.find(e=>e.type==='shrieker'&&e!==s1); if(s2){ s2.x=h.x+210; s2.y=h.y-120; s2.hx=s2.x; s2.hy=s2.y; s2.state='hang'; s2.cool=9999; }
    const c=pick('spitter',e=>!e.ground); if(c){ c.x=h.x-150; c.y=h.y-110; c.cool=9999; c.state='idle'; }
    const b=g.boss; if(b){ b.state='grounded'; b.t=0; b.x=h.x+420; b.y=h.y+h.h-b.h/2-40; }
    g.step(1); });
  await shot('air');
  console.log('errs',JSON.stringify(errs.slice(0,6)));
  await b.close();
})();
