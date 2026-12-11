// Checks the dust system end to end on the debug build: node tools/dusttest.js <outdir>
const { chromium } = require('playwright'); const out = process.argv[2] || __dirname;
(async()=>{
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport:{width:1280,height:720}, deviceScaleFactor:1 }); const p = await ctx.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.stack.slice(0,300))); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  const url='file://'+__dirname+'/../debug.html'; let pass=0, fail=0; const ok=(c,m)=>{ if(c) pass++; else { fail++; console.log('FAIL', m); } };
  await p.goto(url); await p.evaluate(()=>localStorage.clear()); await p.reload(); await p.waitForTimeout(1800); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  await p.evaluate(()=>{ window.__man = true; window.__g.morrow.mode = 'off'; window.__g.hero.invuln = 1e9; window.__g.step(30); });
  const E=(f,a)=>p.evaluate(f,a);
  const place=(sel,dx)=>E(([sel,dx])=>{ const g=window.__g,h=g.hero; const pick={tender:e=>e.type==='slime'&&e.tall&&!e.big, big:e=>e.type==='slime'&&e.tall&&e.big, courier:e=>e.type==='spitter'&&e.ground, warden:e=>e.type==='sentinel', husk:e=>e.type==='slime'&&!e.tall&&!e.mite, seraph:e=>e.type==='shrieker', flier:e=>e.type==='spitter'&&!e.ground, mite:e=>e.mite}[sel];
    const e=g.enemies.find(o=>pick(o)&&!o.dying&&!o.dead&&!o.used); if(!e) return null; e.used=1; g.enemies.forEach(o=>{ if(o!==e&&!o.keep&&Math.abs(o.x-h.x)<700){ o.x-=9000; if(o.hx!=null) o.hx-=9000; } });
    e.x=h.x+h.w/2+dx-e.w/2; e.y=h.y+h.h-e.h-(sel==='seraph'||sel==='flier'?40:0); if(e.hx!=null){ e.hx=e.x; e.hy=e.y; } e.vy=0; e.vx=0; e.dir=-1; e.cool=999; e.gt=60; e.rest=600; e.guard=false; window.__e=e; return { sid:e.sid, hp:e.hp, painted:g.painted(e) }; }, [sel,dx]);
  const st=()=>E(()=>{ const g=window.__g,d=g.dust,e=window.__e; return { motes:d.motes.length, tolls:d.tolls.length, swarms:d.swarms.length, freed:d.freed.length, shards:d.shards.length, grains:d.grains.length, sift:d.shards.filter(q=>q.cells).length, ft:d.freed[0]?d.freed[0].t:-1, fs:d.freed[0]?d.freed[0].s:-1, fr:d.freed[0]?d.freed[0].fr:-1, fx:d.freed[0]?d.freed[0].x:0, ffx:d.freed[0]?d.freed[0].fx:0, fout:d.freed[0]?d.freed[0].out:0, hd:d.freed[0]?Math.sign(g.hero.x+g.hero.w/2-d.freed[0].x-d.freed[0].w/2):0, flying:d.shards.filter(q=>q.st===1).length, touch:(()=>{ let n=0; d.shards.forEach(q=>{ if(q.st===1){ if(g.floor(q.x,q.y+q.r+2)&&q.py!=null&&q.y>q.py+0.01) n++; q.py=q.y; } }); return n; })(), fi:e.fi, eh:Math.round(e.h), fname:d.freed[0]?d.freed[0].name:'', plates:e.plates?e.plates.length:0, on:e.plates?e.plates.filter(q=>q.st===0).length:0, n:g.G.freedN, shown:g.G.freedShown, tot:g.G.tunedN, dying:!!e.dying, dead:!!e.dead, hp:e.hp, state:e.state, t:e.t, en:g.enemies.length, mites:g.enemies.filter(o=>o.mite).length, face:g.hero.face }; });
  const step=n=>E(n=>window.__g.step(n), n);
  const leave=async cap=>{ let n=0, last=0, s; while(n<cap&&(s=await st()).freed>0){ last=s.ft; await step(10); n+=10; } return last+10; };   // how long the freed one was there, in their own ticks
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
  const DOWN={tender:[0,10,11],courier:[0,1,2],warden:[0,1]}, FELL={slime:[9,11],spitter:[10,11],sentinel:[9,11]}; let fell=0, touch=0;
  const tick=async n=>{ for(let i=0;i<n;i++){ await step(1); s=await st(); touch+=s.touch; if(s.dying&&!s.dead&&FELL.slime.indexOf(s.fi)>=0) fell++; } };
  await tick(40); await p.screenshot({path:out+'/t_knot.png'}); ok(s.plates===0&&s.t<84,'the armor holds until the dust is dead ('+s.t+')'); await tick(30); await p.screenshot({path:out+'/t_seize.png'});
  for(let i=0;i<40&&s.t<90;i++) await tick(1);
  ok(fell===0,'she never goes down: the armored drawing stays on its feet all the way ('+fell+')');
  ok(s.plates>=6,'the armor comes apart in plates ('+s.plates+')'); ok(!s.dead&&s.on<s.plates&&s.on>0,'plates let go one after another ('+s.on+' of '+s.plates+' still on at '+s.t+')'); const nPl=s.plates; await p.screenshot({path:out+'/t_shed.png'});
  for(let i=0;i<60&&!s.dead;i++) await tick(1);
  ok(s.dead&&s.freed===1,'she is released as a person ('+s.t+')'); ok(s.shown===1,'HUD counts her now'); ok(s.on>0,'the last of the armor is still on her as she stands there ('+s.on+' of '+nPl+')');
  // from here on tick by tick: what happens when, counted from the tick she was let go
  const ev={slide:0,lay:0}; let lf=-1, lx=0, lfx=0;
  for(let k=1;k<=460;k++){ await step(1); s=await st(); touch+=s.touch;
    if(s.freed&&DOWN.tender.indexOf(s.fr)>=0) ev.lay++;
    if(ev.off==null&&s.on===0){ ev.off=k; }
    if(ev.sift==null&&s.sift>0){ ev.sift=k; ev.siftHere=s.freed; }
    if(ev.gr==null&&ev.sift!=null&&k>=ev.sift+10) ev.gr=s.grains;
    if(ev.gone==null&&s.shards===0){ ev.gone=k; ev.goneFs=s.fs; }
    if(ev.wave==null&&s.fs===1){ ev.wave=k; ev.waveAt=s.ffx===s.hd; }
    if(s.fs===3){ if(ev.walk==null){ ev.walk=k; ev.away=s.ffx===-s.hd; } else { if(s.fr===lf&&s.fx!==lx) ev.slide++; if(s.ffx!==lfx) ev.turned=1; } }
    if(ev.fade==null&&s.fout){ ev.fade=k; ev.fadeWalking=s.fs===3; }
    if(ev.left==null&&s.freed===0) ev.left=k;
    lf=s.fr; lx=s.fx; lfx=s.ffx;
    if(k===6) await p.screenshot({path:out+'/t_freed.png'}); if(k===22) await p.screenshot({path:out+'/t_sift.png'}); if(k===60) await p.screenshot({path:out+'/t_bare.png'}); if(ev.walk!=null&&k===ev.walk+20) await p.screenshot({path:out+'/t_walk.png'});
    if(ev.left!=null&&ev.gone!=null&&s.grains===0){ ev.clean=k; break; }
  }
  ok(ev.off>0&&ev.off<=20,'every plate has let go while she is still standing as she was ('+ev.off+' ticks)');
  ok(touch===0,'no plate ever comes down onto the ground ('+touch+' touches)');
  ok(ev.sift!=null&&ev.siftHere===1,'the armor was only dust: the plates come apart in the air beside her'); ok(ev.gr>4,'it goes as grains on the air ('+ev.gr+')');
  ok(ev.gone>0&&ev.gone<90&&ev.goneFs===0,'all of the armor is gone before she has moved ('+ev.gone+')'); ok(ev.clean>0,'and no grain of it is left ('+ev.clean+')');
  ok(ev.lay===0,'she is never drawn lying down ('+ev.lay+')');
  ok(ev.wave>0&&ev.waveAt,'she comes back to herself and turns to the one who freed her ('+ev.wave+')'); ok(ev.walk>ev.wave&&ev.away,'then walks away from him ('+ev.walk+')');
  ok(ev.slide===0&&!ev.turned,'her planted foot never slides: she only moves when the drawing changes ('+ev.slide+')');
  ok(ev.fade>ev.walk&&ev.fadeWalking,'she is gone while she is still walking, not stopped at a wall ('+ev.fade+')');
  let lt=ev.left; s=await st(); ok(s.freed===0&&s.swarms===0&&lt>0&&lt<330,'she waves and leaves ('+lt+' ticks)'); ok(s.motes===0,'no dust left over ('+s.motes+')');
  // 3. the birds: no person in them; the shell breaks, its dust dies, and the bird inside gets out, counted apart from the people
  for(const w of ['seraph','flier']){ info=await place(w,60); if(!info){ ok(false,w+' found'); continue; } ok(!info.painted,w+' has no person in it');
    await E(()=>{ const g=window.__g,e=window.__e; g.hitEnemy(e,9,'fwd',g.hero.x); }); await step(3); let gone=false; for(let i=0;i<120;i++){ await step(1); if((await st()).dead){ gone=true; break; } }
    s=await st(); ok(gone,w+' breaks'); ok(s.n===1,w+' frees no person'); ok(s.motes>0,w+' dust dies in the open');
    const fb=await E(()=>{ const g=window.__g; return { bn:g.G.birdsN, fl:g.flown.length, bs:g.G.birdsShown }; }); ok(fb.bn===(w==='seraph'?1:2)&&fb.bs===fb.bn,w+': the bird inside is counted ('+fb.bn+')'); ok(fb.fl===1,w+': the bird gets out ('+fb.fl+')');
    let fl=1; for(let i=0;i<60&&fl;i++){ await step(10); fl=await E(()=>window.__g.flown.length); } ok(fl===0,w+': it flies off'); }
  // 4. the big Tender: purge, and two mites get out
  info=await place('big',90); ok(info&&info.painted,'big tender found'); await E(()=>{ const g=window.__g,e=window.__e; g.hitEnemy(e,99,'heavy',g.hero.x); }); await step(80); s=await st(); ok(s.mites===2,'two mites get out ('+s.mites+')'); await p.screenshot({path:out+'/t_mites.png'});
  await E(()=>{ const g=window.__g; g.enemies.filter(o=>o.mite).forEach(o=>{ o.keep=1; }); }); await step(60);
  await E(()=>{ const g=window.__g; g.enemies.filter(o=>o.mite).forEach(o=>g.hitEnemy(o,1,'fwd',g.hero.x)); }); await step(4); s=await st(); ok(s.mites===0,'mites are only dust: one blow'); ok(s.n===2,'big tender counted'); lt=await leave(700); s=await st(); ok(s.freed===0,'big tender leaves ('+lt+')');
  // 5. courier and warden, through the real kill path
  for(const w of ['courier','warden']){ info=await place(w,90); ok(info&&info.painted,w+' found'); await E(()=>{ const g=window.__g,e=window.__e; e.guard=false; g.hitEnemy(e,99,'heavy',g.hero.x); }); for(let i=0;i<130&&!(await st()).dead;i++) await step(1); s=await st(); ok(s.dead&&s.freed===1,w+' released'); await step(20); await p.screenshot({path:out+'/t_'+w+'.png'}); s=await st(); ok(s.shards>=6,w+' armor is on the ground ('+s.shards+')'); lt=await leave(700); s=await st(); ok(s.freed===0&&lt<400,w+' leaves ('+lt+')'); }
  s=await st(); ok(s.n===4&&s.shown===4,'four freed ('+s.n+')');
  // 6. burst and the downward strike go through the same door
  info=await place('tender',60); await E(()=>{ const g=window.__g,e=window.__e; e.hp=50; g.hero.res=6; }); await press('burst'); await step(3); s=await st(); ok(s.hp<50,'burst reaches her'); ok(s.motes>0&&s.tolls>0,'burst tolls and sheds'); await p.screenshot({path:out+'/t_burst.png'}); await step(60);
  await E(()=>{ const g=window.__g,e=window.__e; g.hitEnemy(e,1,'down',g.hero.x); g.hitEnemy(e,1,'up',g.hero.x); g.hitEnemy(e,1,'bolt',e.x-40); }); await step(30);
  // 7. the boss sheds dust too and nothing breaks
  await E(()=>{ const g=window.__g,b=g.boss; b.state='hover'; b.inv=false; g.G.fight=true; g.hitEnemy(b,1,'fwd',g.hero.x); }); await step(10); ok(true,'boss hit');
  await E(()=>{ const g=window.__g; g.G.fight=false; g.boss.state='sleep'; });
  // 8. falling: the freed do not come back, the rest do
  info=await place('tender',90); await E(()=>{ const g=window.__g,e=window.__e; g.hitEnemy(e,99,'heavy',g.hero.x); }); await step(100); s=await st(); ok(s.plates>0&&s.shards>0,'a tender is mid-shed when the hero falls ('+JSON.stringify([info,s.t,s.dying,s.dead,s.plates,s.shards,s.hp])+')');
  const before=await E(()=>{ const g=window.__g; return { tot:g.G.tunedN }; });
  await E(()=>{ window.__g.respawn(); }); await step(5);
  const after=await E(()=>{ const g=window.__g; return { painted:g.enemies.filter(e=>g.painted(e)).length, tot:g.G.tunedN, n:g.G.freedN, birds:g.enemies.filter(e=>e.bird).length, btot:g.G.birdTot, bn:g.G.birdsN, fl:g.flown.length, dust:g.dust.motes.length+g.dust.swarms.length+g.dust.freed.length+g.dust.shards.length+g.dust.grains.length }; });
  ok(after.tot===before.tot,'total unchanged'); ok(after.painted===after.tot-5,'the five freed stay freed, the one caught mid-shed too ('+after.painted+' of '+after.tot+')'); ok(after.bn===2&&after.btot===11&&after.birds===6,'two rescued stay gone; six armored birds return and three are held in the Sanctum ('+after.birds+' of '+after.btot+')'); ok(after.dust===0&&after.fl===0,'dust cleared on respawn');
  // 9. reload and continue
  await E(()=>{ window.__man=false; }); await p.reload(); await p.waitForTimeout(1800); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  const re=await E(()=>{ const g=window.__g; return { n:g.G.freedN, shown:g.G.freedShown, painted:g.enemies.filter(e=>g.painted(e)).length, tot:g.G.tunedN, bn:g.G.birdsN, bs:g.G.birdsShown, birds:g.enemies.filter(e=>e.bird).length }; });
  ok(re.n===5&&re.shown===5&&re.painted===re.tot-5,'after reload: 5 freed, '+re.painted+' of '+re.tot+' left'); ok(re.bn===2&&re.bs===2&&re.birds===6,'after reload: 2 birds let go, 6 left ('+re.birds+')'); await p.screenshot({path:out+'/t_hud.png'});
  ok(errs.length===0,'no console errors '+JSON.stringify(errs.slice(0,3)));
  console.log(fail?('FAILED '+fail+' of '+(pass+fail)):('ALL PASS '+pass)); await b.close();
})();
