// Checks the ward, the grip and the dash on the debug build: node tools/parrytest.js [outdir]
// A blow turned at the last moment breaks the grip of what threw it, and the next note lets it go; a held ward stops light blows and wears down;
// the dash goes through the lesser Tuned and their blows, and not through a raised shield; the Sovereign can be turned out of its dive.
const { chromium } = require('playwright'); const out = process.argv[2] || '';
(async()=>{
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport:{width:1280,height:720}, deviceScaleFactor:1 })).newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.stack.slice(0,300))); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  let pass=0, fail=0; const ok=(c,m)=>{ if(c) pass++; else { fail++; console.log('FAIL', m); } };
  const E=(f,a)=>p.evaluate(f,a), step=n=>E(n=>window.__g.step(n), n);
  const fresh=async()=>{ await p.goto('file://'+__dirname+'/../debug.html'); await E(()=>localStorage.clear()); await p.reload(); await p.waitForTimeout(1600); await p.keyboard.press('Enter'); await p.waitForTimeout(1000);
    await E(()=>{ window.__man = true; window.__g.morrow.mode = 'off'; const g=window.__g; g.step(30); g.hero.invuln=0; }); };
  // put one enemy of a kind in front of him on his own floor, everything else far away
  const place=(sel,dx,opts)=>E(([sel,dx,opts])=>{ const g=window.__g,h=g.hero;
    const pick={tender:e=>e.type==='slime'&&e.tall&&!e.big, warden:e=>e.type==='sentinel', courier:e=>e.type==='spitter'&&e.ground}[sel];
    const e=g.enemies.find(o=>pick(o)&&!o.dying&&!o.dead&&!o.used); if(!e) return null; e.used=1; g.enemies.forEach(o=>{ if(o!==e){ o.x-=9000; if(o.hx!=null) o.hx-=9000; } });
    h.vx=0; h.vy=0; h.knockVX=0; h.face=dx>0?1:-1; h.invuln=0; h.hp=h.maxHp; h.ward=3; h.wardT=0; h.gbreak=0; h.lock=0; h.dashCD=0; h.atk=null;
    e.x=h.x+h.w/2+dx-e.w/2; e.y=h.y+h.h-e.h; e.vy=0; e.vx=0; e.kvx=0; e.dir=dx>0?-1:1; e.grip=0; Object.assign(e, opts||{}); window.__e=e; return { hp:e.hp, type:e.type }; }, [sel,dx,opts||null]);
  const st=()=>E(()=>{ const g=window.__g,h=g.hero,e=window.__e; return { hp:h.hp, ward:h.ward, gb:h.gbreak, guardT:h.guardT, hx:Math.round(h.x+h.w/2), ex:Math.round(e.x+e.w/2), es:e.state, et:e.t, ehp:e.hp, grip:e.grip||0, dying:!!e.dying, guard:!!e.guard, dash:h.dashT, pass:h.passT,
    parries:g.G.parries||0, blocks:g.G.blocks||0, rip:g.G.ripostes||0, slips:g.G.slips||0, breaks:g.G.breaks||0, hits:g.G.hits||0, strike:!!g.foeStrike(e) }; });
  const hold=(k,on)=>E(([k,on])=>window.__g.act(k,on),[k,on]);
  // run until the enemy is in a state at a tick (or give up)
  const until=async(state,t,cap)=>{ for(let i=0;i<(cap||400);i++){ const s=await st(); if(s.es===state&&s.et>=t) return s; await step(1); } return await st(); };
  let s, info;

  // 1. a Tender's cut turned at the last moment: she is open, and one light blow lets her go
  await fresh(); info=await place('tender',96,{state:'tell',t:0}); ok(info,'tender found');
  s=await until('tell',24); await hold('guard',true); s=await until('stagger',0,40); await hold('guard',false);
  ok(s.es==='stagger','a ward raised 4 ticks before the cut lands turns it: she is open ('+s.es+')'); ok(s.parries===1&&s.hp===5||s.parries===1,'counted as a parry ('+s.parries+')'); ok(s.hits===0,'he takes nothing ('+s.hits+')');
  const hp0=s.ehp; await step(20); if(out) await p.screenshot({path:out+'/p_open.png'});
  await E(()=>{ const g=window.__g,h=g.hero,e=window.__e; h.x=e.x+e.w/2-70-h.w/2; h.face=1; }); await hold('attack',true); await step(2); await hold('attack',false); await step(12); s=await st();
  ok(s.dying&&s.rip===1,'one light blow on an open Tender lets her go (hp was '+hp0+', riposte '+s.rip+', dying '+s.dying+')'); if(out) await p.screenshot({path:out+'/p_riposte.png'});

  // 2. a ward held early stops the cut, and costs a facet; the third stop breaks it, and it grows back
  await fresh(); info=await place('tender',96,{state:'tell',t:0}); await hold('guard',true); await step(3);
  let wards=[]; for(let n=0;n<3;n++){ await E(()=>{ const g=window.__g,e=window.__e,h=g.hero; e.x=h.x+h.w/2+96-e.w/2; e.vx=0; e.kvx=0; e.state='tell'; e.t=0; e.dir=-1; h.invuln=0; h.knockVX=0; }); s=await until('lunge',3,60); await step(10); s=await st(); wards.push(s.ward); }
  ok(wards[0]===2&&wards[1]===1&&wards[2]===0,'each cut a held ward stops costs a facet ('+wards.join(',')+')'); ok(s.hits===0&&s.blocks===3,'and none of them hurt him ('+s.hits+' hits, '+s.blocks+' blocks)'); ok(s.gb>0&&s.guardT===0,'the third breaks the ward ('+s.gb+')');
  await E(()=>{ window.__e.x-=9000; }); await step(60); s=await st(); ok(s.guardT===0,'a broken ward cannot be raised'); await step(40); s=await st(); ok(s.ward>=1&&s.guardT>0,'it grows back a facet at a time ('+s.ward+')'); await hold('guard',false);

  // 3. a Warden's strike goes through a held ward, breaks it, and still lands for half
  await fresh(); info=await place('warden',80,{state:'tell',t:0,moveId:'slam'}); ok(info,'warden found'); await hold('guard',true); s=await until('strike',9,80); await hold('guard',false); s=await st();
  ok(s.hits===1&&s.ward===0&&s.gb>0,'a heavy blow breaks a held ward and lands ('+s.hits+' hit, ward '+s.ward+')'); const lost=await E(()=>window.__g.hero.maxHp-window.__g.hero.hp); ok(lost===1,'for half ('+lost+')');
  // 4. turned at the last moment instead: his shield is down and he kneels; the next note counts for three more
  // (the slam winds up for 42 ticks since Riff's encounter pass: the ward goes up 3 ticks before it ends)
  await fresh(); info=await place('warden',80,{state:'tell',t:0,moveId:'slam'}); s=await until('tell',39); await hold('guard',true); s=await until('stagger',0,30); await hold('guard',false);
  ok(s.es==='stagger'&&!s.guard&&s.hits===0,'his strike turned: shield down, kneeling ('+s.es+')'); const whp=s.ehp;
  await E(()=>{ const g=window.__g,h=g.hero,e=window.__e; h.x=e.x+e.w/2-84-h.w/2; h.face=1; h.knockVX=0; }); await hold('attack',true); await step(2); await hold('attack',false); await step(12); s=await st();
  ok(whp-s.ehp===4&&s.rip===1,'the note through an open Warden counts for four ('+(whp-s.ehp)+')');
  // 5. hammering on the shield shakes his grip: six turned blows and he is open
  await fresh(); info=await place('warden',80,{state:'idle',t:0}); let blocked=0;
  for(let n=0;n<8&&(await st()).es!=='stagger';n++){ const r=await E(()=>{ const g=window.__g,e=window.__e; e.state='idle'; e.t=0; return g.hitEnemy(e,1,'fwd',g.hero.x); }); if(r==='block') blocked++; await step(2); }
  s=await st(); ok(s.es==='stagger'&&blocked===6&&!s.guard,'six blows on the shield break his grip ('+blocked+', '+s.es+')');

  // 6. the dash goes through a Tender: out of the far side, unharmed
  await fresh(); info=await place('tender',70,{state:'patrol',rest:900,gt:60}); let s0=await st(); await hold('dash',true); await step(1); await hold('dash',false); let inside=0;
  for(let i=0;i<40;i++){ await step(1); s=await st(); if(Math.abs(s.hx-s.ex)<16) inside++; await E(()=>{ const e=window.__e; e.state='patrol'; e.gt=60; e.rest=900; e.vx=0; }); }
  ok(s.hx>s.ex+20&&s0.hx<s0.ex,'he comes out of the far side of her ('+s0.hx+' -> '+s.hx+', she is at '+s.ex+')'); ok(s.hits===0,'unharmed ('+s.hits+')'); ok(inside>0,'having gone through the middle of her');
  // 7. and through her cut as it lands: wrong-footed
  await fresh(); info=await place('tender',110,{state:'tell',t:0}); s=await until('tell',27); await hold('dash',true); await step(1); await hold('dash',false); await step(30); s=await st();
  ok(s.slips===1&&s.hits===0,'a dash taken through the cut finds nothing ('+s.slips+' slip, '+s.hits+' hits)'); ok(s.grip>=1.5||s.es==='stagger','and shakes her grip ('+s.grip.toFixed(1)+')');
  // 8. not through a raised shield
  await fresh(); info=await place('warden',120,{state:'idle',t:0,cool:999}); s0=await st(); await E(()=>{ window.__e.state='recover'; window.__e.t=-200; }); await hold('dash',true); await step(1); await hold('dash',false); await step(30); s=await st();
  ok(s.hx<s.ex-30,'a raised shield stops the dash ('+s.hx+' short of '+s.ex+')'); ok(s.hits===0,'without hurting him');

  // 9. the warning before a blow: a glint on the tell, 16 ticks before it lands
  await fresh(); info=await place('tender',96,{state:'tell',t:0}); let gl=-1, land=-1; await E(()=>{ window.__gl=0; const g=window.__g, f=g.SFX.glint; g.AU.ctx=g.AU.ctx||{}; g.SFX.glint=function(a){ window.__gl++; }; });
  for(let i=0;i<60;i++){ await step(1); s=await st(); const n=await E(()=>window.__glint||0); if(gl<0&&await E(()=>window.__g.parts.some(q=>q.kind==='star'&&q.size===64))) gl=i; if(land<0&&s.hits>0) land=i; }
  ok(gl>=0&&land-gl>=13&&land-gl<=18,'the glint comes '+(land-gl)+' ticks before the cut lands');

  // 10. the Sovereign, turned out of its dive twice, falls and lies open
  await fresh(); const bs=await E(()=>{ const g=window.__g,b=g.boss,h=g.hero; if(!b) return null; g.enemies.forEach(o=>{ o.x-=9000; if(o.hx!=null) o.hx-=9000; }); g.G.fight=true; b.state='hover'; b.inv=false; b.t=0;
    const A=g.arena; h.x=A.cx-h.w/2; h.y=A.floor-h.h; h.vx=h.vy=0; h.invuln=0; h.hp=h.maxHp; return { hp:b.hp }; });
  if(bs){ let turned=0;
    for(let n=0;n<2;n++){ await E(()=>{ const g=window.__g,b=g.boss,h=g.hero; h.invuln=0; h.ward=3; h.gbreak=0; h.face=b.x>h.x?1:-1; h.guardT=1; g.hurtHero(2,b.x,false,b); }); turned=await E(()=>window.__g.G.parries||0); await step(2); }
    const r=await E(()=>{ const g=window.__g,b=g.boss; return { st:b.state, grip:b.grip||0, hp:b.hp }; }); ok(turned===2&&r.st==='fell','two turned dives and it falls ('+r.st+')');
    await step(40); const d=await E(()=>{ const g=window.__g,b=g.boss,h0=b.hp; g.hitEnemy(b,1,'fwd',g.hero.x); return h0-b.hp; }); ok(d===2,'a note counts double while it lies open ('+d+')');
    await step(140); const r2=await E(()=>window.__g.boss.state); ok(r2!=='fell','and it gets up again ('+r2+')'); if(out) await p.screenshot({path:out+'/p_boss.png'});
  } else ok(false,'boss found');
  ok(errs.length===0,'no console errors '+JSON.stringify(errs.slice(0,3)));
  console.log(fail?'FAILED '+fail+' of '+(pass+fail):'ALL PASS '+pass); await b.close();
})();
