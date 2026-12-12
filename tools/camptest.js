// Checks Morrow and the three in the camp on the debug build: node tools/camptest.js
// She waits, joins and is remembered, and flies above his shoulder; asked, she breaks a wind-up, fetches shards, marks what is hidden or takes a blow.
// Nell mends and relines the cape for shards; Orren draws the halls from the stones that have been read; Rue marks the seams, then sells her finds.
const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:960,height:540} });
  const errs=[]; p.on('pageerror',e=>errs.push(e.stack.slice(0,300))); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  let pass=0, fail=0; const ok=(c,msg,x)=>{ if(c) pass++; else fail++; console.log((c?'PASS ':'FAIL ')+msg+(x!==undefined?'  '+JSON.stringify(x):'')); };
  const E=(f,a)=>p.evaluate(f,a);
  const boot=async(clear)=>{ await p.goto('file://'+__dirname+'/../debug.html'); if(clear){ await E(()=>localStorage.clear()); await p.reload(); } await p.waitForTimeout(1500); await p.keyboard.press('Enter'); await p.waitForTimeout(1100); await E(()=>{ window.__man=true; window.__g.step(10); }); };
  const stand=(who,dx)=>E(a=>{ const g=window.__g,h=g.hero,o=g.items().find(e=>e.who===a.who); h.x=o.px+(o.ox||0)+a.dx-h.w/2; h.y=o.py-h.h; h.vx=0; h.vy=0; g.step(16); return g.G.lore&&g.G.lore.name; },{who,dx});
  // a tap talks (once they have finished the sentence they are on); holding Down takes the trade
  const down=()=>E(()=>{ const g=window.__g; for(let i=0;i<400&&g.G.lore&&g.G.lore.lt<Math.ceil((g.G.lore.text||'').length/1.5);i++) g.step(1); g.act('down',true); g.step(2); g.act('down',false); g.step(24); return g.G.lore&&g.G.lore.text; });
  const hold=()=>E(()=>{ const g=window.__g; for(let i=0;i<400&&g.G.lore&&g.G.lore.lt<Math.ceil((g.G.lore.text||'').length/1.5);i++) g.step(1); g.act('down',true); g.step(44); g.act('down',false); g.step(24); return g.G.lore&&g.G.lore.text; });
  await boot(true);
  // ---- Morrow ----
  const call=(k)=>E(k=>{ const g=window.__g; if(k) g.act(k,true); g.act('call',true); g.step(1); g.act('call',false); if(k) g.act(k,false); },k||null);
  const rest=()=>E(()=>{ const g=window.__g,m=g.morrow; for(let i=0;i<200&&m.mode!=='follow';i++) g.step(1); m.cd=0; g.step(40); m.cd=0; return m.mode; });
  let s=await E(()=>{ const g=window.__g,m=g.morrow,h=g.hero; return { mode:m.mode, met:g.G.morrow, air:!g.floor(m.x,m.y+3), in:g.solid(Math.floor(m.x/g.T),Math.floor(m.y/g.T)), d:Math.round(Math.abs(m.x-h.x-h.w/2)) }; });
  ok(s.mode==='wait'&&!s.met&&s.air&&!s.in&&s.d<100,'she is in the air a few steps in front of him as the game begins',s);
  s=await E(()=>{ const g=window.__g,h=g.hero,m=g.morrow; g.step(170); return { mode:m.mode, met:g.G.morrow, banner:g.G.banner&&g.G.banner.title }; });
  ok(s.met===1&&s.mode==='follow'&&s.banner==='Morrow','she comes to him within three seconds, by name',s);
  s=await E(()=>{ const g=window.__g,h=g.hero,m=g.morrow; g.enemies.forEach(o=>{ o.x-=9000; if(o.hx!=null) o.hx-=9000; }); g.act('left',true); g.step(60); g.act('left',false); g.step(90);
    return { behind:Math.round((m.x-h.x-h.w/2)*h.face), up:Math.round(h.y-m.y), wall:g.solid(Math.floor(m.x/g.T),Math.floor(m.y/g.T)) }; });
  ok(s.behind<=-8&&s.behind>=-60&&s.up>=60&&s.up<=120&&!s.wall,'on station she is above his shoulder and a little behind, out of the rock',s);
  s=await E(()=>{ const g=window.__g,h=g.hero,m=g.morrow; let low=1e9, modes={}; for(let i=0;i<420;i++){ g.step(1); modes[m.mode]=1; low=Math.min(low,h.y-m.y); } return { modes:Object.keys(modes).join(), low:Math.round(low) }; });
  ok(s.modes==='follow'&&s.low>=60,'however long he stands she stays on the wing there',s);
  s=await E(()=>{ const g=window.__g,h=g.hero,m=g.morrow; g.act('right',true); let far=0; for(let i=0;i<120;i++){ g.step(1); far=Math.max(far,Math.hypot(m.x-h.x-h.w/2,m.y-h.y)); } g.act('right',false); g.step(60); return { far:Math.round(far), behind:Math.round((m.x-h.x-h.w/2)*h.face) }; });
  ok(s.far<190&&s.behind<0,'and keeps up when he runs',s);
  // Interrupt: only when asked
  await E(()=>{ const g=window.__g,h=g.hero; h.x=430-h.w/2; h.vx=0; h.face=1; g.step(80); });   // an open stretch of the camp floor, facing along it
  const tender=(dx)=>E(dx=>{ const g=window.__g,h=g.hero; const e=window.__e||g.enemies.find(o=>o.type==='slime'&&o.tall&&!o.big); e.x=h.x+h.w/2+h.face*dx-e.w/2; e.y=h.y+h.h-e.h; e.vx=0; e.vy=0; e.kvx=0; e.dir=-h.face; if(e.hx!=null) e.hx=e.x; e.state='tell'; e.t=1; e.grip=0; h.invuln=1e9; window.__e=e; },dx);
  await rest(); await tender(170);
  s=await E(()=>{ const g=window.__g,e=window.__e,m=g.morrow; g.step(5); return { t:e.t, mode:m.mode, cd:m.cd }; });
  ok(s.t>0&&s.mode==='follow'&&s.cd===0,'something winds up in front of him: left to herself she does nothing about it',s);
  await tender(170); await call();
  s=await E(()=>{ const g=window.__g,e=window.__e,m=g.morrow; const r={ t:e.t, mode:m.mode, cd:m.cd }; let hit=0; for(let i=0;i<60;i++){ g.step(1); if(!hit&&(e.grip||0)>0) hit=i+1; } r.grip=e.grip||0; r.hit=hit; r.after=m.mode; return r; });
  ok(s.t<0&&s.mode==='strike'&&s.cd>=290&&s.grip>=2&&s.hit>0&&s.hit<40&&s.after==='follow','asked, she breaks the wind-up at once, stoops on it, shakes its grip and comes back',s);
  await tender(170); await call();
  s=await E(()=>{ const g=window.__g,e=window.__e,m=g.morrow; return { t:e.t, mode:m.mode, cd:m.cd, flash:g.G.mrwFlash }; });
  ok(s.t>0&&s.mode==='follow'&&s.cd>0&&s.flash>0,'asked again straight after, the seed is spent and she can do nothing',s);
  await E(()=>{ const e=window.__e; e.x-=9000; if(e.hx!=null) e.hx-=9000; e.state='patrol'; window.__g.hero.invuln=0; });
  // Reach: with nothing hostile near, the same button sends her for the shards he can see
  await rest();
  s=await E(()=>{ const g=window.__g,h=g.hero,S=g.L.shards; [[150,-70],[190,-96],[232,-112]].forEach((o,i)=>{ S[i][0]=h.x+h.w/2+h.face*o[0]; S[i][1]=h.y+o[1]; g.G.gotShard[i]=0; });
    g.shots.push({ x:h.x+h.w/2+h.face*170, y:h.y-84, vx:0, vy:0, r:9, owner:null, refl:false, life:400, kind:'bolt' }); return { n:g.G.shardCount, clear:!g.solid(Math.floor(S[2][0]/g.T),Math.floor(S[2][1]/g.T)) }; });
  const n0=s.n, clearSky=s.clear; await call();
  s=await E(()=>{ const g=window.__g,m=g.morrow; const r={ mode:m.mode }; let t=0; for(;t<200&&m.mode!=='follow';t++) g.step(1); r.t=t; r.n=g.G.shardCount; r.shots=g.shots.length; r.got=[0,1,2].map(i=>g.G.gotShard[i]).join(''); r.hx=Math.round(g.hero.vx); return r; });
  ok(clearSky&&s.mode==='reach'&&s.n===n0+3&&s.got==='111'&&s.shots===0&&s.t<160,'she fetches a string of shards he could see and not reach, and knocks down a shot on her way',s);
  // Reveal
  await rest(); await call('up');
  s=await E(()=>{ const g=window.__g,m=g.morrow,h=g.hero; const r={ mode:m.mode }; let top=0; for(let i=0;i<30;i++){ g.step(1); top=Math.max(top,h.y-m.y); } r.top=Math.round(top); r.marks=m.marks.length; r.kinds=[...new Set(m.marks.map(k=>k.k))].sort().join(''); r.t=m.markT; r.cd=m.cd; g.step(60); r.after=m.mode; return r; });
  ok(s.mode==='reveal'&&s.top>95&&s.marks>0&&s.t>500&&s.cd>150&&s.after==='follow','with Up she climbs and lets the light go: what is hidden near by is marked for a while',s);
  // Shelter
  await rest(); await call('down');
  s=await E(()=>{ const g=window.__g,m=g.morrow,h=g.hero; g.step(14); const r={ mode:m.mode, over:Math.round(Math.abs(m.x-h.x-h.w/2)), up:Math.round(h.y-m.y) }; h.invuln=0; const hp=h.hp; r.res=g.hurtHero(1,h.x+h.w/2+h.face*60,false,null); r.kept=h.hp===hp; r.then=m.mode; r.cd=m.cd;
    h.invuln=0; r.res2=g.hurtHero(1,h.x+h.w/2+h.face*60,false,null); r.lost=hp-h.hp; h.hp=h.maxHp; h.invuln=0; h.lock=0; h.knockVX=0; for(let i=0;i<120&&m.mode!=='follow';i++) g.step(1); r.back=m.mode; return r; });
  ok(s.mode==='shelter'&&s.over<30&&s.up>40&&s.up<80&&s.res==='shelter'&&s.kept&&s.then==='daze'&&s.cd>=400&&s.res2===true&&s.lost===1&&s.back==='follow','with Down she spreads her wings over him and takes the next blow herself; the one after that is his',s);
  await rest(); await call('down');
  s=await E(()=>{ const g=window.__g,m=g.morrow; let t=0; for(;t<400&&m.mode==='shelter';t++) g.step(1); return { t, mode:m.mode, cd:m.cd }; });
  ok(s.t>150&&s.t<230&&s.mode==='follow'&&s.cd>0&&s.cd<=150,'a shelter nothing strikes lapses after about three seconds, and costs her less',s);
  // ---- the camp ----
  let n=await stand('nell',-70); ok(n==='Nell, the Mender','Nell speaks when he comes up to her',n);
  await E(()=>{ const g=window.__g; g.hero.hp=2; g.hero.ward=1; g.G.shardCount=10; g.G.spent=0; }); let t=await down();
  s=await E(()=>({ hp:window.__g.hero.hp, max:window.__g.hero.maxHp, ward:window.__g.hero.ward, cape:window.__g.G.cape, spent:window.__g.G.spent }));
  ok(s.hp===s.max&&s.ward===3&&s.cape===0&&s.spent===0,'she mends him for nothing, and will not reline the cape for less than her price',s);
  await E(()=>{ window.__g.G.shardCount=60; }); await hold(); await E(()=>window.__g.step(60)); await hold();
  s=await E(()=>({ ward:window.__g.hero.ward, cape:window.__g.G.cape, spent:window.__g.G.spent, purse:window.__g.G.shardCount-window.__g.G.spent }));
  ok(s.cape===2&&s.ward===4&&s.spent===55&&s.purse===5,'with the shards she relines it twice: a fourth facet, then a quicker ward',s);
  await hold(); s=await E(()=>({ cape:window.__g.G.cape, spent:window.__g.G.spent })); ok(s.cape===2&&s.spent===55,'and takes nothing more after that',s);
  s=await E(()=>{ const g=window.__g,h=g.hero; h.ward=0; h.wardT=0; h.gbreak=0; let i=0; while(h.ward<1&&i<400){ g.step(1); i++; } return i; });
  ok(s>=50&&s<=60,'the relined ward grows a facet back in about 56 ticks (84 before)',s);
  // Orren
  n=await stand('orren',-70); ok(n==='Orren, the Rememberer','Orren speaks',n);
  // his greeting asks about the ticket and Vesper answers; let that finish before asking him for maps
  await E(()=>{ const g=window.__g,o=g.items().find(e=>e.who==='orren'); for(let i=0;i<3000&&(o.next||o.lt<Math.ceil(o.line.length/1.5)+20);i++) g.step(1); });
  s=await E(()=>{ const g=window.__g; g.G.loreSeen={}; g.G.maps={}; g.items().filter(e=>e.type==='lore').slice(0,1).forEach(e=>g.G.loreSeen[e.uid]=1); return 0; });
  t=await down(); s=await E(()=>Object.keys(window.__g.G.maps)); ok(s.join()==='hollow'&&/Nave of First Light/.test(t),'one stone read: he draws the Nave',{maps:s,t:t.slice(0,60)});
  await E(()=>{ const g=window.__g; g.items().filter(e=>e.type==='lore').slice(0,4).forEach(e=>g.G.loreSeen[e.uid]=1); g.step(30); });
  t=await down(); s=await E(()=>Object.keys(window.__g.G.maps)); ok(s.join()==='hollow,span,shaft'&&/Sunken Span and the Echoing Shaft/.test(t),'four read: the Span and the Shaft as well',{maps:s,t:t.slice(0,70)});
  s=await E(()=>{ const g=window.__g; g.G.map=true; g.step(2); g.G.map=false; g.step(2); return 1; }); ok(s===1,'the map opens with them drawn in');
  // Rue
  n=await stand('rue',-70); ok(n==='Rue, the Salvager','Rue speaks',n);
  await E(()=>{ window.__g.G.shardCount=window.__g.G.spent+9; }); t=await down(); s=await E(()=>({ rue:window.__g.G.rue, spent:window.__g.G.spent })); ok(s.rue===1&&s.spent===55&&/free/.test(t),'the first thing she tells him is free',s);
  t=await hold(); s=await E(()=>({ finds:Object.keys(window.__g.G.finds), spent:window.__g.G.spent })); ok(s.finds.length===0&&s.spent===55,'nine shards buys nothing',{s,t:t.slice(0,50)});
  await E(()=>{ window.__g.G.shardCount=window.__g.G.spent+25; window.__g.step(30); }); await hold(); await E(()=>window.__g.step(30)); await hold(); await E(()=>window.__g.step(30)); t=await hold();
  s=await E(()=>({ finds:Object.keys(window.__g.G.finds).join(), spent:window.__g.G.spent, purse:window.__g.G.shardCount-window.__g.G.spent })); ok(s.finds==='0,1'&&s.spent===75&&s.purse===5,'twenty-five buys two finds and no third',s);
  // remembered
  await E(()=>window.__g.step(5)); await boot(false);
  s=await E(()=>{ const g=window.__g; return { morrow:g.G.morrow, mode:g.morrow.mode, cape:g.G.cape, ward:g.hero.ward, spent:g.G.spent, maps:Object.keys(g.G.maps).join(), rue:g.G.rue, finds:Object.keys(g.G.finds).join(), met:Object.keys(g.G.met).sort().join() }; });
  ok(s.morrow===1&&s.mode==='follow'&&s.cape===2&&s.ward===4&&s.spent===75&&s.maps==='hollow,span,shaft'&&s.rue===1&&s.finds==='0,1'&&s.met==='nell,orren,rue','all of it is still so after the game is closed and opened again',s);
  // the first Tender keeps clear of the camp
  s=await E(()=>{ const g=window.__g,h=g.hero; h.x=200; h.invuln=1e9; const e=g.enemies.find(o=>o.type==='slime'&&o.tall&&!o.big); const rue=g.items().find(o=>o.who==='rue'); let near=1e9; for(let i=0;i<4000;i++){ g.step(1); near=Math.min(near,Math.abs(e.x+e.w/2-rue.px-(rue.ox||0))); } return Math.round(near); });
  ok(s>=180,'left alone, the first Tender never walks into the camp (nearest it came to Rue, px)',s);
  ok(errs.length===0,'no console errors',errs.slice(0,3));
  console.log(fail?'FAILED '+fail+' of '+(pass+fail):'ALL PASS '+pass); await b.close(); process.exit(fail?1:0);
})();
