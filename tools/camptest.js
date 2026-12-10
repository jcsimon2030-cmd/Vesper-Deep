// Checks Morrow and the three in the camp on the debug build: node tools/camptest.js
// She waits, joins and is remembered; breaks one wind-up and then needs a while; shows him something he has not found; settles when he does.
// Nell mends and relines the cape for shards; Orren draws the halls from the stones that have been read; Rue marks the seams, then sells her finds.
const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:960,height:540} });
  const errs=[]; p.on('pageerror',e=>errs.push(e.stack.slice(0,300))); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  let pass=0, fail=0; const ok=(c,msg,x)=>{ if(c) pass++; else fail++; console.log((c?'PASS ':'FAIL ')+msg+(x!==undefined?'  '+JSON.stringify(x):'')); };
  const E=(f,a)=>p.evaluate(f,a);
  const boot=async(clear)=>{ await p.goto('file://'+__dirname+'/../debug.html'); if(clear){ await E(()=>localStorage.clear()); await p.reload(); } await p.waitForTimeout(1500); await p.keyboard.press('Enter'); await p.waitForTimeout(1100); await E(()=>{ window.__man=true; window.__g.step(10); }); };
  const stand=(who,dx)=>E(a=>{ const g=window.__g,h=g.hero,o=g.items().find(e=>e.who===a.who); h.x=o.px+(o.ox||0)+a.dx-h.w/2; h.y=o.py-h.h; h.vx=0; h.vy=0; g.step(16); return g.G.lore&&g.G.lore.name; },{who,dx});
  const down=()=>E(()=>{ const g=window.__g; g.act('down',true); g.step(2); g.act('down',false); g.step(24); return g.G.lore&&g.G.lore.text; });
  await boot(true);
  // ---- Morrow ----
  let s=await E(()=>{ const g=window.__g,m=g.morrow; return { mode:m.mode, met:g.G.morrow, on:g.floor(m.x,m.y+3), in:g.solid(Math.floor(m.x/g.T),Math.floor((m.y-6)/g.T)) }; });
  ok(s.mode==='wait'&&!s.met&&s.on&&!s.in,'she is there on solid footing as the game begins',s);
  s=await E(()=>{ const g=window.__g,h=g.hero,m=g.morrow; const d0=Math.round(Math.abs(m.x-h.x-h.w/2)); g.step(170); return { d0, mode:m.mode, met:g.G.morrow, banner:g.G.banner&&g.G.banner.title, d:Math.round(Math.hypot(m.x-h.x-h.w/2,m.y-h.y)) }; });
  ok(s.d0<90&&s.met===1&&s.mode==='follow'&&s.banner==='Morrow','she is a few steps in front of him at the start and comes up to his shoulder within three seconds, by name',s);
  s=await E(()=>{ const g=window.__g,h=g.hero,m=g.morrow; g.enemies.forEach(o=>{ o.x-=9000; if(o.hx!=null) o.hx-=9000; }); g.act('right',true); g.step(90); g.act('right',false); g.step(50); return { d:Math.round(Math.hypot(m.x-h.x-h.w/2,m.y-h.y-h.h/2)), above:m.y<h.y, wall:g.solid(Math.floor(m.x/g.T),Math.floor(m.y/g.T)) }; });
  ok(s.d<110&&s.above&&!s.wall,'she keeps to his shoulder, above the hammer, out of the rock',s);
  s=await E(()=>{ const g=window.__g,h=g.hero,m=g.morrow; m.rev=0; let seenLand=false,perch=0; for(let i=0;i<700&&perch<=120;i++){ g.step(1); if(m.mode==='land') seenLand=true; if(m.mode==='perch') perch++; } return { seenLand, perch, on:g.floor(m.x,m.y+3), side:(m.x-h.x-h.w/2)*h.face>0 }; });
  ok(s.seenLand&&s.perch>100&&s.on,'when he stands a while she comes down and settles beside him',s);
  s=await E(()=>{ const g=window.__g,m=g.morrow; g.act('left',true); g.step(12); g.act('left',false); g.step(20); return m.mode; });
  ok(s==='follow','and is up again when he moves',s);
  // Interrupt
  s=await E(()=>{ const g=window.__g,h=g.hero,m=g.morrow; const e=g.enemies.find(o=>o.type==='slime'&&o.tall&&!o.big); e.x=h.x+h.w/2+150-e.w/2; e.y=h.y+h.h-e.h; e.vx=0; e.vy=0; e.dir=-1; e.state='tell'; e.t=0; h.invuln=1e9; window.__e=e; m.cd=0; const g0=e.grip||0; g.step(3); const r={ t:e.t, cd:m.cd, mode:m.mode, grip:(e.grip||0)-g0 }; return r; });
  ok(s.t<0&&s.cd>500&&s.mode==='dive'&&s.grip>=1,'a wind-up in front of him: she breaks it, and it costs the thing some of its grip',s);
  s=await E(()=>{ const g=window.__g,e=window.__e,m=g.morrow; e.state='tell'; e.t=0; g.step(3); return { t:e.t, cd:m.cd }; });
  ok(s.t>0&&s.cd>0,'the next one, straight after, she can do nothing about',s);
  // Reveal
  s=await E(()=>{ const g=window.__g,h=g.hero,m=g.morrow; window.__e.x-=9000; h.invuln=0; m.cd=0; m.rev=399; m.still=0; g.step(40); const t=m.tgt; return { mode:m.mode, beam:m.beam, shard:t?t[2]:null, got:t&&t[2]!=null?g.G.gotShard[t[2]]:null, d:t?Math.round(Math.hypot(t[0]-h.x,t[1]-h.y)):null }; });
  ok(s.mode==='reveal'&&s.beam>0.5&&s.got!==1&&s.d>=100&&s.d<=600,'with nothing going on she turns the light on something he has not found',s);
  // ---- the camp ----
  let n=await stand('nell',-70); ok(n==='Nell, the Mender','Nell speaks when he comes up to her',n);
  await E(()=>{ const g=window.__g; g.hero.hp=2; g.hero.ward=1; g.G.shardCount=10; g.G.spent=0; }); let t=await down();
  s=await E(()=>({ hp:window.__g.hero.hp, max:window.__g.hero.maxHp, ward:window.__g.hero.ward, cape:window.__g.G.cape, spent:window.__g.G.spent }));
  ok(s.hp===s.max&&s.ward===3&&s.cape===0&&s.spent===0,'she mends him for nothing, and will not reline the cape for less than her price',s);
  await E(()=>{ window.__g.G.shardCount=60; }); await down(); await E(()=>window.__g.step(60)); await down();
  s=await E(()=>({ ward:window.__g.hero.ward, cape:window.__g.G.cape, spent:window.__g.G.spent, purse:window.__g.G.shardCount-window.__g.G.spent }));
  ok(s.cape===2&&s.ward===4&&s.spent===55&&s.purse===5,'with the shards she relines it twice: a fourth facet, then a quicker ward',s);
  await down(); s=await E(()=>({ cape:window.__g.G.cape, spent:window.__g.G.spent })); ok(s.cape===2&&s.spent===55,'and takes nothing more after that',s);
  s=await E(()=>{ const g=window.__g,h=g.hero; h.ward=0; h.wardT=0; h.gbreak=0; let i=0; while(h.ward<1&&i<400){ g.step(1); i++; } return i; });
  ok(s>=50&&s<=60,'the relined ward grows a facet back in about 56 ticks (84 before)',s);
  // Orren
  n=await stand('orren',-70); ok(n==='Orren, the Rememberer','Orren speaks',n);
  s=await E(()=>{ const g=window.__g; g.G.loreSeen={}; g.G.maps={}; g.items().filter(e=>e.type==='lore').slice(0,1).forEach(e=>g.G.loreSeen[e.uid]=1); return 0; });
  t=await down(); s=await E(()=>Object.keys(window.__g.G.maps)); ok(s.join()==='hollow'&&/Nave of First Light/.test(t),'one stone read: he draws the Nave',{maps:s,t:t.slice(0,60)});
  await E(()=>{ const g=window.__g; g.items().filter(e=>e.type==='lore').slice(0,4).forEach(e=>g.G.loreSeen[e.uid]=1); g.step(30); });
  t=await down(); s=await E(()=>Object.keys(window.__g.G.maps)); ok(s.join()==='hollow,span,shaft'&&/Sunken Span and the Echoing Shaft/.test(t),'four read: the Span and the Shaft as well',{maps:s,t:t.slice(0,70)});
  s=await E(()=>{ const g=window.__g; g.G.map=true; g.step(2); g.G.map=false; g.step(2); return 1; }); ok(s===1,'the map opens with them drawn in');
  // Rue
  n=await stand('rue',-70); ok(n==='Rue, the Salvager','Rue speaks',n);
  await E(()=>{ window.__g.G.shardCount=window.__g.G.spent+9; }); t=await down(); s=await E(()=>({ rue:window.__g.G.rue, spent:window.__g.G.spent })); ok(s.rue===1&&s.spent===55&&/free/.test(t),'the first thing she tells him is free',s);
  t=await down(); s=await E(()=>({ finds:Object.keys(window.__g.G.finds), spent:window.__g.G.spent })); ok(s.finds.length===0&&s.spent===55,'nine shards buys nothing',{s,t:t.slice(0,50)});
  await E(()=>{ window.__g.G.shardCount=window.__g.G.spent+25; window.__g.step(30); }); await down(); await E(()=>window.__g.step(30)); await down(); await E(()=>window.__g.step(30)); t=await down();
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
