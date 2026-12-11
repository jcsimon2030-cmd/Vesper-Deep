// Checks the Cantor, the fight halfway down, on the debug build: node tools/cantortest.js [outdir]
// He waits until Vesper drops into his room, a seal closes the shaft behind her, and the Veil stays held until he is let go.
// The hymn can be turned at the last moment (and leaves him open), the long note is jumped, the peal goes through a held ward but not through a dash.
// Half-broken, he finds the note again. Let go, he lies down and is counted with the freed; the seal opens and stays open, after a rest and after a reload.
// Dying in the fight puts everything back as it was.
const { chromium } = require('playwright'); const out = process.argv[2] || '';
(async()=>{
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport:{width:960,height:540}, deviceScaleFactor:1 })).newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.stack.slice(0,300))); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  let pass=0, fail=0; const ok=(c,m)=>{ if(c) pass++; else { fail++; console.log('FAIL', m); } };
  const E=(f,a)=>p.evaluate(f,a), step=n=>E(n=>window.__g.step(n), n);
  const boot=async()=>{ await p.waitForTimeout(1600); await p.keyboard.press('Enter'); await p.waitForTimeout(1000);
    await E(()=>{ window.__man = true; window.__g.morrow.mode = 'off'; window.__g.step(30); window.__g.hero.invuln = 0; }); };
  const fresh=async()=>{ await p.goto('file://'+__dirname+'/../debug.html'); await E(()=>localStorage.clear()); await p.reload(); await boot(); };
  const st=()=>E(()=>{ const g=window.__g,h=g.hero,e=g.enemies.find(o=>o.type==='cantor'), w=g.waves.filter(o=>o.cantor);
    return { fight:g.G.cfight, seal:g.L.gates.cseal.open, sealTile:g.solid(152,33), es:e.state, et:e.t, atk:e.atk||'', ehp:e.hp, ph:e.phase, inv:!!e.inv, dying:!!e.dying, ring:e.ring?Math.round(e.ring.r):0,
      ex:Math.round(e.x+e.w/2), hx:Math.round(h.x+h.w/2), hp:h.hp, dead:h.dead, veil:!!h.veil, hits:g.G.hits||0, parries:g.G.parries||0, slips:g.G.slips||0, rip:g.G.ripostes||0,
      freedN:g.G.freedN, freed:!!g.G.freed[g.L.cantorSid], wave:w.length?Math.round(w[0].x):null, banner:g.G.banner?g.G.banner.sub:'' }; });
  const hold=(k,on)=>E(([k,on])=>window.__g.act(k,on),[k,on]);
  const tap=async(k)=>{ await hold(k,true); await step(1); await hold(k,false); };
  // Vesper on his floor, dx from his middle, facing him, whole, ward full
  const put=(dx)=>E((dx)=>{ const g=window.__g,h=g.hero,e=g.enemies.find(o=>o.type==='cantor'); h.x=e.x+e.w/2+dx-h.w/2; h.y=e.y+e.h-h.h; h.vx=h.vy=0; h.knockVX=0; h.face=dx>0?-1:1;
    h.invuln=0; h.hp=h.maxHp; h.ward=3; h.wardT=0; h.gbreak=0; h.lock=0; h.dashCD=0; h.dashT=0; h.atk=null; }, dx);
  // make him begin a song now
  const sing=(atk)=>E((atk)=>{ const g=window.__g,e=g.enemies.find(o=>o.type==='cantor'); e.atk=atk; e.state='wind'; e.t=0; e.flinch=0; e.windT={hymn:34,wave:42,peal:48}[atk]-(e.phase===2?8:0);
    e.dir=g.hero.x+g.hero.w/2>e.x+e.w/2?1:-1; e.ring=null; g.waves.length=0; }, atk);
  const until=async(f,cap)=>{ for(let i=0;i<(cap||600);i++){ const s=await st(); if(f(s)) return s; await step(1); } return await st(); };
  const shot=async(n)=>{ if(out) await p.screenshot({path:out+'/c_'+n+'.png'}); };
  let s, s0;

  // 1. before: he waits, the seal is open, the Veil is held
  await fresh(); s=await st(); const FULL=s.ehp;
  ok(s.es==='wait'&&!s.fight&&s.seal&&!s.sealTile,'he waits, the shaft is open ('+s.es+')');
  await E(()=>{ const g=window.__g,h=g.hero,T=48; h.x=143.5*T-h.w/2; h.y=45*T-h.h; h.vx=h.vy=0; }); await step(40); s=await st();
  ok(!s.veil,'the Veil cannot be taken while he holds the note'); ok(s.fight,'standing by it she is in his room, and he wakes');

  // 2. drop in through the shaft: the fight starts, the seal closes
  await fresh(); await E(()=>{ const g=window.__g,h=g.hero,T=48; h.x=152.5*T-h.w/2; h.y=40*T; h.vx=h.vy=0; }); s=await until(s=>s.fight,200);
  ok(s.fight&&s.es==='intro','landing in his room starts the fight ('+s.es+')'); ok(!s.seal&&s.sealTile,'the seal closes the shaft behind her'); ok(/holding the note/.test(s.banner),'his name comes up');
  s=await until(s=>s.es!=='intro',120); ok(s.es==='stand'||s.es==='walk'||s.es==='wind','after the intro he moves ('+s.es+')'); await shot('intro');

  // 3. the hymn turned at the last moment: the dust's grip loosens and he reels; turned twice, he is open; she takes nothing; the next blow rips
  await put(-130); await sing('hymn'); s=await until(s=>s.es==='commit'&&s.et>=4,80); await hold('guard',true);
  s=await until(s=>s.es==='struck'||s.es==='stagger'||s.hits>0,30); await hold('guard',false);
  ok(s.es==='struck'&&s.parries===1&&s.hits===0,'turned once, he reels ('+s.es+', parries '+s.parries+', hits '+s.hits+')');
  ok(await E(()=>window.__g.enemies.find(o=>o.type==='cantor').grip)===5,'and the grip on him is half gone');
  await step(30); await put(-130); await sing('hymn'); s=await until(s=>s.es==='commit'&&s.et>=4,80); await hold('guard',true);
  s=await until(s=>s.es==='stagger'||s.hits>0,30); await hold('guard',false);
  ok(s.es==='stagger'&&s.parries===2&&s.hits===0,'turned twice, he is open ('+s.es+', parries '+s.parries+', hits '+s.hits+')'); await shot('open');
  s0=await st(); await put(-70); await step(1); await tap('attack'); await step(14); s=await st();
  ok(s.ehp<=s0.ehp-3&&s.rip>=1,'the blow while he is open rips ('+s0.ehp+' -> '+s.ehp+', rip '+s.rip+')');

  // 4. the hymn not turned: one hit; a held ward (not turned) still stops it
  await step(160); await put(-120); await sing('hymn'); s0=await st(); s=await until(s=>s.es==='recover',90); ok(s.hits===s0.hits+1&&s.hp===4,'standing in the hymn costs one ('+s.hp+')');
  await step(60); await put(-120); await hold('guard',true); await step(30); await sing('hymn'); s0=await st(); s=await until(s=>s.es==='recover',90); await hold('guard',false);
  ok(s.hits===s0.hits&&s.hp===5,'a ward held early stops the hymn ('+s.hp+')');
  await put(-300); await sing('hymn'); s0=await st(); s=await until(s=>s.es==='recover',90); ok(s.hits===s0.hits,'out of its reach, the hymn misses');

  // 5. the long note: standing, it hits; jumped, it passes under
  await step(40); await put(-330); await sing('wave'); s0=await st(); s=await until(s=>s.wave!==null,80); ok(s.wave!==null,'he strikes the floor and a wave runs along it');
  s=await until(s=>s.hits>s0.hits||s.wave===null,140); ok(s.hits===s0.hits+1,'standing, the wave hits');
  await step(40); await put(-330); await sing('wave'); s0=await st(); s=await until(s=>s.wave!==null&&Math.abs(s.wave-s.hx)<70,160);
  await hold('jump',true); await step(10); await hold('jump',false); s=await until(s=>s.wave===null||Math.abs(s.wave-s.hx)>120,80);
  ok(s.hits===s0.hits,'jumped, the wave passes under her ('+(s.hits-s0.hits)+' hits)'); await shot('wave');

  // 6. her body cannot stand inside his; a dash goes through
  await step(60); await E(()=>{ const e=window.__g.enemies.find(o=>o.type==='cantor'); e.state='stagger'; e.t=0; }); await put(4); await step(20); s=await st();
  ok(Math.abs(s.hx-s.ex)>=26,'standing inside him she is turned aside ('+(s.hx-s.ex)+')');
  await put(-60); await E(()=>{ window.__g.hero.face=1; }); await tap('dash'); await step(24); s=await st(); ok(s.hx>s.ex+20,'a dash takes her through him ('+(s.hx-s.ex)+')');

  // 7. half-broken he finds the note again: a ring throws her off, he cannot be hurt while he does
  await E((full)=>{ const e=window.__g.enemies.find(o=>o.type==='cantor'); e.state='stand'; e.t=0; e.wait=999; e.hp=full/2+1; }, FULL); await put(-90); await step(1); await tap('attack'); s=await until(s=>s.es==='rage',30);
  ok(s.es==='rage'&&s.ph===2&&s.inv,'at half he finds the note again ('+s.es+', phase '+s.ph+')'); s0=s; await put(-80); await step(1); await tap('attack'); await step(14); s=await st(); ok(s.ehp===s0.ehp,'nothing hurts him while he does');
  s=await until(s=>s.es!=='rage',100); ok(!s.inv&&s.es==='stand','then he goes on, faster');

  // 8. the peal goes through a held ward; a dash slips it
  await put(-110); await hold('guard',true); await step(20); await sing('peal'); s0=await st(); s=await until(s=>s.hits>s0.hits||(s.es==='recover'&&s.ring===0),120); await hold('guard',false);
  ok(s.hits===s0.hits+1,'a held ward does not stop the peal'); await shot('peal');
  await step(100); await put(-160); await sing('peal'); s0=await st(); s=await until(s=>s.ring>=118,90);
  await E(()=>{ window.__g.hero.face=1; }); await tap('dash'); s=await until(s=>s.ring===0||s.hits>s0.hits,60);
  ok(s.hits===s0.hits&&s.slips>s0.slips,'dashed through, the peal finds nothing ('+(s.hits-s0.hits)+' hits, '+(s.slips-s0.slips)+' slips)');

  // 9. dying in the fight puts it all back
  await E(()=>{ const g=window.__g; g.hero.hp=1; g.hero.invuln=0; g.hurtHero(1, g.hero.x+60, true, null); }); s=await st(); ok(s.dead,'she falls');
  s=await until(s=>!s.dead,300); await step(5); s=await st();
  ok(!s.fight&&s.seal&&!s.sealTile&&s.es==='wait'&&s.ehp===FULL&&s.ph===1,'after she wakes he is waiting again, whole, and the shaft is open ('+s.es+' '+s.ehp+')');

  // 10. let go: he comes apart, lies down, counts with the freed; the seal opens and the Veil can be taken
  await E(()=>{ const g=window.__g,h=g.hero,T=48; h.x=152.5*T-h.w/2; h.y=40*T; h.vx=h.vy=0; }); s=await until(s=>s.fight,200); s=await until(s=>s.es!=='intro',120);
  s0=await st(); await E(()=>{ const g=window.__g,e=g.enemies.find(o=>o.type==='cantor'); e.hp=1; e.state='stand'; e.wait=999; e.t=0; e.phase=2; }); await put(-90); await step(1); await tap('attack'); s=await until(s=>s.es==='die',30);
  ok(s.es==='die'&&s.dying&&s.freed&&s.freedN===s0.freedN+1,'the last note lets him go: counted with the freed ('+s.freedN+')');
  ok(s.fight&&!s.seal,'while he comes apart the seal holds'); await step(80); await shot('fallen');
  s=await until(s=>!s.fight,120); ok(!s.fight&&s.seal&&!s.sealTile&&s.es==='rest','he lies down, the seal opens ('+s.es+')'); ok(/Veil is yours/.test(s.banner),'and the Veil is offered');
  await step(30); await E(()=>{ const g=window.__g,h=g.hero,T=48; h.x=143.5*T-h.w/2; h.y=45*T-h.h; h.vx=h.vy=0; }); await step(30); s=await st(); ok(s.veil,'the Veil can be taken now');
  await step(200);

  // 11. rest, then reload: he stays down, the fight never starts again
  await E(()=>window.__g.respawn()); await step(10); s=await st(); ok(s.es==='rest'&&s.dying&&!s.fight&&s.seal,'after a rest he is still lying where he fell ('+s.es+')');
  await E(()=>{ window.__man=false; }); await p.reload(); await boot(); s=await st(); ok(s.es==='rest'&&s.freed&&s.veil,'after a reload: still freed, Veil kept ('+s.es+')');
  await E(()=>{ const g=window.__g,h=g.hero,T=48; h.x=152.5*T-h.w/2; h.y=40*T; h.vx=h.vy=0; }); await step(120); s=await st(); ok(!s.fight&&s.seal&&s.es==='rest','dropping into his room again starts nothing');
  await shot('after');

  ok(errs.length===0,'no errors '+JSON.stringify(errs));
  console.log(fail?'FAILED '+fail+' of '+(pass+fail):'ALL PASS '+pass); await b.close(); process.exit(fail?1:0);
})();
