// Films Morrow on the debug build, a strip of frames for her flight and for each thing she does: node tools/morrowfilm.js <outdir>
// Each strip is a row of crops centred on him, one every tick or two, so her motion can be judged frame by frame (tools/morrowfilm_join.py joins them).
const { chromium } = require('playwright');
const out = process.argv[2] || '.';
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:960,height:540}, deviceScaleFactor:2 });
  const errs=[]; p.on('pageerror',e=>errs.push(e.stack.slice(0,400))); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  await p.goto('file://'+__dirname+'/../debug.html'); await p.evaluate(()=>localStorage.clear()); await p.reload(); await p.waitForTimeout(1500);
  await p.keyboard.press('Enter'); await p.waitForTimeout(1100);
  const E=(f,a)=>p.evaluate(f,a);
  await E(()=>{ window.__man=true; const g=window.__g; g.step(200); g.enemies.forEach(o=>{ o.x-=9000; if(o.hx!=null) o.hx-=9000; }); g.G.banner=null; g.G.toast=null; g.hero.invuln=0; });
  // an open stretch of floor to work on, and nothing on the screen but the two of them
  const clear=()=>E(()=>{ const g=window.__g; g.G.banner=null; g.G.toast=null; });
  const crop=async(name,w,hh,dy)=>{ const c=await E(()=>{ const g=window.__g,h=g.hero; return { x:h.x+h.w/2-g.cam.x, y:h.y-g.cam.y }; }); const x=Math.max(0,Math.min(960-w,c.x-w/2)), y=Math.max(0,Math.min(540-hh,c.y-hh+(dy||110))); await p.screenshot({ path: out+'/'+name+'.png', clip:{ x, y, width:w, height:hh } }); };
  const strip=async(tag,n,every,w,hh,dy)=>{ for(let i=0;i<n;i++){ await clear(); await crop(tag+'_'+String(i).padStart(2,'0'),w,hh,dy); await E(k=>window.__g.step(k),every); } };
  const stripM=async(tag,n,every,w,hh)=>{ for(let i=0;i<n;i++){ await clear(); const c=await E(()=>{ const g=window.__g,m=g.morrow; return { x:m.x-g.cam.x, y:m.y-g.cam.y }; }); await p.screenshot({ path: out+'/'+tag+'_'+String(i).padStart(2,'0')+'.png', clip:{ x:Math.max(0,c.x-w/2), y:Math.max(0,c.y-hh/2-6), width:w, height:hh } }); await E(k=>window.__g.step(k),every); } };
  const walk=async(dir,n)=>{ await E(a=>{ const g=window.__g; g.act(a.dir,true); g.step(a.n); g.act(a.dir,false); g.step(50); },{dir,n}); };
  const press=async(withKey)=>{ await E(k=>{ const g=window.__g; if(k) g.act(k,true); g.act('call',true); g.step(1); g.act('call',false); if(k) g.act(k,false); },withKey||null); };
  const ready=()=>E(()=>{ const g=window.__g; g.morrow.cd=0; g.step(70); g.morrow.cd=0; });
  const info=(t)=>E(()=>{ const g=window.__g,m=g.morrow,h=g.hero; return { mode:m.mode, ph:m.ph, dx:Math.round(m.x-h.x-h.w/2), dy:Math.round(m.y-h.y), cd:m.cd, got:m.got, shards:g.G.shardCount, hp:h.hp }; }).then(r=>console.log(t,JSON.stringify(r)));
  const put=(x)=>E(x=>{ const g=window.__g,h=g.hero; h.x=x-h.w/2; h.vx=0; h.face=1; g.step(90); },x);
  await put(430); await info('on station');
  await stripM('wing',18,1,150,130);
  await strip('hover',6,3,300,270,90);
  await E(()=>{ const g=window.__g; g.act('right',true); g.step(22); }); await strip('run',12,2,400,270,90); await E(()=>{ window.__g.act('right',false); }); await put(430); await info('after run');
  // Interrupt: a Tender a little way in front of him, winding up
  const foe=()=>E(()=>{ const g=window.__g,h=g.hero; const e=window.__e||g.enemies.find(o=>o.type==='slime'&&o.tall&&!o.big); e.x=h.x+h.w/2+230-e.w/2; e.y=h.y+h.h-e.h; e.vx=0; e.vy=0; e.kvx=0; e.dir=-1; if(e.hx!=null) e.hx=e.x; e.state='tell'; e.t=2; window.__e=e; });
  await ready(); await foe(); await press(); await info('interrupt'); await strip('strike',24,2,600,280,100); await info('after interrupt');
  await E(()=>{ window.__e.x-=9000; if(window.__e.hx!=null) window.__e.hx-=9000; window.__g.hero.hp=window.__g.hero.maxHp; window.__g.hero.invuln=0; });
  // Reach
  await put(430); await ready(); await E(()=>{ const g=window.__g,h=g.hero,S=g.L.shards; [[150,-70],[190,-96],[232,-112]].forEach((o,i)=>{ S[i][0]=h.x+h.w/2+o[0]; S[i][1]=h.y+o[1]; g.G.gotShard[i]=0; }); }); await press(); await info('reach'); await strip('reach',24,3,640,340,130); await info('after reach');
  // Reveal
  await ready(); await press('up'); await info('reveal'); await strip('reveal',18,4,640,380,110); await info('after reveal');
  await ready();
  // Shelter, and a blow taken
  await press('down'); await info('shelter'); await strip('shelter',12,2,340,270,90);
  await E(()=>{ const g=window.__g,h=g.hero; g.hurtHero(1,h.x+h.w/2+60,false,null); }); await info('blow taken'); await strip('daze',18,4,420,270,90); await info('after');
  console.log('errs', JSON.stringify(errs));
  await b.close();
})();
