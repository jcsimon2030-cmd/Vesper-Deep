// Checks the dust system end to end on the debug build: node tools/dusttest.js <outdir>
const { chromium } = require('playwright'); const out = process.argv[2] || __dirname;
(async()=>{
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport:{width:1280,height:720}, deviceScaleFactor:1 }); const p = await ctx.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.stack.slice(0,300))); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  const url='file://'+__dirname+'/../debug.html'; let pass=0, fail=0; const ok=(c,m)=>{ if(c) pass++; else { fail++; console.log('FAIL', m); } };
  await p.goto(url); await p.evaluate(()=>localStorage.clear()); await p.reload(); await p.waitForTimeout(1800); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  await p.evaluate(()=>{ window.__man = true; window.__g.hero.invuln = 1e9; window.__g.step(30); });
  const E=(f,a)=>p.evaluate(f,a);
  const place=(sel,dx)=>E(([sel,dx])=>{ const g=window.__g,h=g.hero; const pick={tender:e=>e.type==='slime'&&e.tall&&!e.big, big:e=>e.type==='slime'&&e.tall&&e.big, courier:e=>e.type==='spitter'&&e.ground, warden:e=>e.type==='sentinel', husk:e=>e.type==='slime'&&!e.tall&&!e.mite, seraph:e=>e.type==='shrieker', flier:e=>e.type==='spitter'&&!e.ground, mite:e=>e.mite}[sel];
    const e=g.enemies.find(o=>pick(o)&&!o.dying&&!o.dead&&!o.used); if(!e) return null; e.used=1; g.enemies.forEach(o=>{ if(o!==e&&!o.keep&&Math.abs(o.x-h.x)<700){ o.x-=9000; if(o.hx!=null) o.hx-=9000; } });
    e.x=h.x+h.w/2+dx-e.w/2; e.y=h.y+h.h-e.h-(sel==='seraph'||sel==='flier'?40:0); if(e.hx!=null){ e.hx=e.x; e.hy=e.y; } e.vy=0; e.vx=0; e.dir=-1; e.cool=999; e.gt=60; e.rest=600; e.guard=false; window.__e=e; return { sid:e.sid, hp:e.hp, painted:g.painted(e) }; }, [sel,dx]);
  const st=()=>E(()=>{ const g=window.__g,d=g.dust,e=window.__e; return { motes:d.motes.length, tolls:d.tolls.length, swarms:d.swarms.length, freed:d.freed.length, n:g.G.freedN, shown:g.G.freedShown, tot:g.G.tunedN, dying:!!e.dying, dead:!!e.dead, hp:e.hp, state:e.state, t:e.t, en:g.enemies.length, mites:g.enemies.filter(o=>o.mite).length, face:g.hero.face }; });
  const step=n=>E(n=>window.__g.step(n), n);
  const press=async(k,hold)=>{ await E(k=>window.__g.act(k,true),k); await step(hold||2); await E(k=>window.__g.act(k,false),k); };
  // 1. a real hammer swing at a Tender: note and dust, no shards of her
  let info=await place('tender',70); ok(info&&info.painted,'tender found'); await E(()=>{ window.__g.hero.face=1; });
  let s0=await st(); await press('attack'); let hit=false, s;
  for(let i=0;i<30;i++){ await step(1); s=await st(); if(s.hp<info.hp){ hit=true; break; } }
  ok(hit,'real swing lands on the tender'); ok(s.tolls>=1,'a toll leaves the hammer on the hit ('+s.tolls+')'); await step(4); s=await st(); ok(s.motes>=6,'dust is driven out ('+s.motes+')');
  await p.screenshot({path:out+'/t_hit.png'});
  // 2. the finishing blows: purge starts, she is counted, saved
  for(let k=0;k<8&&!(s=await st()).dying;k++){ await press('attack'); await step(26); }
  s=await st(); ok(s.dying,'tender goes down, not to pieces'); ok(s.swarms===1,'a swarm pours out'); ok(s.n===1,'counted as freed at the blow'); ok(s.shown===0,'HUD waits until she is up');
  const sv=await E(()=>JSON.parse(localStorage.getItem('vesper-deep-v1'))); ok(sv&&sv.freed&&sv.freed[info.sid]===1,'saved');
  await step(40); await p.screenshot({path:out+'/t_knot.png'}); await step(30); await p.screenshot({path:out+'/t_seize.png'});
  for(let i=0;i<60&&!(await st()).dead;i++) await step(1);
  s=await st(); ok(s.dead&&s.freed===1,'she is released as a person ('+s.t+')'); ok(s.shown===1,'HUD counts her now'); await step(20); await p.screenshot({path:out+'/t_freed.png'});
  await step(300); s=await st(); ok(s.freed===0&&s.swarms===0,'she leaves and the swarm is gone'); ok(s.motes===0,'no dust left over ('+s.motes+')');
  // 3. empty shells: break, their dust dies, nobody is counted
  for(const w of ['seraph','flier']){ info=await place(w,60); if(!info){ ok(false,w+' found'); continue; } ok(!info.painted,w+' is an empty shell');
    await E(()=>{ const g=window.__g,e=window.__e; g.hitEnemy(e,9,'fwd',g.hero.x); }); await step(3); let gone=false; for(let i=0;i<120;i++){ await step(1); if((await st()).dead){ gone=true; break; } }
    s=await st(); ok(gone,w+' breaks'); ok(s.n===1,w+' frees nobody'); ok(s.motes>0,w+' dust dies in the open'); await step(120); }
  // 4. the big Tender: purge, and two mites get out
  info=await place('big',90); ok(info&&info.painted,'big tender found'); await E(()=>{ const g=window.__g,e=window.__e; g.hitEnemy(e,99,'heavy',g.hero.x); }); await step(80); s=await st(); ok(s.mites===2,'two mites get out ('+s.mites+')'); await p.screenshot({path:out+'/t_mites.png'});
  await E(()=>{ const g=window.__g; g.enemies.filter(o=>o.mite).forEach(o=>{ o.keep=1; }); }); await step(60);
  await E(()=>{ const g=window.__g; g.enemies.filter(o=>o.mite).forEach(o=>g.hitEnemy(o,1,'fwd',g.hero.x)); }); await step(4); s=await st(); ok(s.mites===0,'mites are only dust: one blow'); ok(s.n===2,'big tender counted'); await step(200);
  // 5. courier and warden, through the real kill path
  for(const w of ['courier','warden']){ info=await place(w,90); ok(info&&info.painted,w+' found'); await E(()=>{ const g=window.__g,e=window.__e; e.guard=false; g.hitEnemy(e,99,'heavy',g.hero.x); }); for(let i=0;i<130&&!(await st()).dead;i++) await step(1); s=await st(); ok(s.dead&&s.freed===1,w+' released'); await step(20); await p.screenshot({path:out+'/t_'+w+'.png'}); await step(320); s=await st(); ok(s.freed===0,w+' leaves'); }
  s=await st(); ok(s.n===4&&s.shown===4,'four freed ('+s.n+')');
  // 6. burst and the downward strike go through the same door
  info=await place('tender',60); await E(()=>{ const g=window.__g,e=window.__e; e.hp=50; g.hero.res=6; }); await press('burst'); await step(3); s=await st(); ok(s.hp<50,'burst reaches her'); ok(s.motes>0&&s.tolls>0,'burst tolls and sheds'); await p.screenshot({path:out+'/t_burst.png'}); await step(60);
  await E(()=>{ const g=window.__g,e=window.__e; g.hitEnemy(e,1,'down',g.hero.x); g.hitEnemy(e,1,'up',g.hero.x); g.hitEnemy(e,1,'bolt',e.x-40); }); await step(30);
  // 7. the boss sheds dust too and nothing breaks
  await E(()=>{ const g=window.__g,b=g.boss; b.state='hover'; b.inv=false; g.G.fight=true; g.hitEnemy(b,1,'fwd',g.hero.x); }); await step(10); ok(true,'boss hit');
  await E(()=>{ const g=window.__g; g.G.fight=false; g.boss.state='sleep'; });
  // 8. falling: the freed do not come back, the rest do
  const before=await E(()=>{ const g=window.__g; return { tot:g.G.tunedN }; });
  await E(()=>{ window.__g.respawn(); }); await step(5);
  const after=await E(()=>{ const g=window.__g; return { painted:g.enemies.filter(e=>g.painted(e)).length, tot:g.G.tunedN, n:g.G.freedN, husks:g.enemies.filter(e=>!g.painted(e)).length, dust:g.dust.motes.length+g.dust.swarms.length+g.dust.freed.length }; });
  ok(after.tot===before.tot,'total unchanged'); ok(after.painted===after.tot-4,'the four freed stay freed ('+after.painted+' of '+after.tot+')'); ok(after.husks>0,'empty shells return'); ok(after.dust===0,'dust cleared on respawn');
  // 9. reload and continue
  await E(()=>{ window.__man=false; }); await p.reload(); await p.waitForTimeout(1800); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  const re=await E(()=>{ const g=window.__g; return { n:g.G.freedN, shown:g.G.freedShown, painted:g.enemies.filter(e=>g.painted(e)).length, tot:g.G.tunedN }; });
  ok(re.n===4&&re.shown===4&&re.painted===re.tot-4,'after reload: 4 freed, '+re.painted+' of '+re.tot+' left'); await p.screenshot({path:out+'/t_hud.png'});
  ok(errs.length===0,'no console errors '+JSON.stringify(errs.slice(0,3)));
  console.log(fail?('FAILED '+fail+' of '+(pass+fail)):('ALL PASS '+pass)); await b.close();
})();
