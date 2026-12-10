// Numeric combat check on the new boxes: do his strikes land, do their blows land, do they flinch and fall.
const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:960,height:540} });
  const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  await p.goto('file://'+__dirname+'/../debug.html'); await p.waitForTimeout(1500); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  await p.evaluate(()=>{ window.__man=true; window.__g.morrow.mode='off'; });
  const r = await p.evaluate(()=>{ const g=window.__g,h=g.hero,out={}; g.step(40); const X0=h.x,Y0=h.y;
    const pick={tender:e=>e.type==='slime'&&e.tall&&!e.big, courier:e=>e.type==='spitter'&&e.ground, warden:e=>e.type==='sentinel'};
    const reset=()=>{ h.x=X0; h.y=Y0; h.vx=h.vy=0; h.hp=h.maxHp; h.invuln=0; h.atk=null; h.face=1; h.dead=false; h.knockVX=0; g.enemies.forEach(o=>{ if(Math.abs(o.x-X0)<3000){ o.x-=9000; if(o.hx!=null) o.hx-=9000; } }); g.shots&&(g.shots.length=0); g.step(30); h.x=X0; h.y=Y0; h.invuln=0; h.hp=h.maxHp; };
    const bring=(e,dx)=>{ e.away=1; e.x=h.x+h.w/2+dx-e.w/2; e.y=h.y+h.h-e.h; e.vx=e.vy=0; e.dir=-1; e.state=e.type==='slime'?'patrol':'idle'; e.t=0; e.cool=0; };
    const tap=(k,n)=>{ g.act(k,true); g.step(1); g.act(k,false); g.step(n||0); };
    // 1. he strikes each of them: three light blows from in front
    for(const k of ['tender','courier','warden']){ reset(); const e=g.enemies.find(o=>pick[k](o)&&!o.used); e.used=1; bring(e, k==='warden'?86:64); e.cool=9999; e.hold=1; const hp0=e.hp; h.invuln=1e9;
      const seen=[]; tap('attack',0); for(let i=0;i<14;i++){ g.step(1); seen.push(e.state); }
      out[k+'_light']={hp:hp0+'->'+e.hp, state:[...new Set(seen)].join('>'), hitT:e.hitT>0};
      e.hp=1; h.atk=null; g.step(30); h.x=X0; e.x=h.x+h.w/2+(k==='warden'?86:64)-e.w/2; tap('heavy',0); let dy=0,dd=0; for(let i=0;i<90;i++){ g.step(1); if(e.dying) dy++; if(e.dead&&!dd) dd=i; }
      out[k+'_kill']={dyingTicks:dy, deadAtTick:dd, stillListed:g.enemies.includes(e)}; }
    // 2. their blows on him (no invulnerability): tender's slash, warden's slam, courier's bolt
    for(const k of ['tender','warden','courier']){ reset(); const e=g.enemies.find(o=>pick[k](o)&&!o.used2&&!o.dead&&!o.dying); if(!e){ out[k+'_blow']='none left'; continue; } e.used2=1; bring(e, k==='tender'?120:k==='warden'?84:230); e.hp=99;
      let t0=-1; for(let i=0;i<220;i++){ g.step(1); if(h.hp<h.maxHp&&t0<0){ t0=i; out[k+'_blow']={hurtAtTick:i, by:e.state+':'+e.t, hp:h.hp}; } } if(t0<0) out[k+'_blow']={hurt:false, state:e.state}; }
    // 3. standing a hand's width in front of an idle Tender's skirt, not touching her, does not hurt; nor does a Tender that is reeling
    reset(); { const e=g.enemies.find(o=>pick.tender(o)&&!o.dead&&!o.dying); bring(e,64); e.hp=99; e.hold=1; h.invuln=1e9; tap('attack',3); h.invuln=0; let hurt=false; for(let i=0;i<8;i++){ e.x=h.x+h.w/2+10-e.w/2; g.step(1); if(h.hp<h.maxHp) hurt=true; } out.reeling_touch={state:e.state, hurt}; }
    // 4. a shot that passes over his head misses; one at mask height hits
    reset(); { const sh=g.shots; h.invuln=0; sh.push({x:h.x+h.w/2+60,y:h.y-40,vx:-6,vy:0,r:9,owner:null,refl:false,life:60,kind:'bolt'}); for(let i=0;i<25;i++) g.step(1); out.shot_over_head={hp:h.hp}; h.hp=h.maxHp; h.invuln=0;
      sh.push({x:h.x+h.w/2+60,y:h.y-8,vx:-6,vy:0,r:9,owner:null,refl:false,life:60,kind:'bolt'}); for(let i=0;i<25;i++) g.step(1); out.shot_at_mask={hp:h.hp}; }
    return out; });
  console.log(JSON.stringify(r,null,1)); console.log('errs',JSON.stringify(errs.slice(0,5)));
  await b.close();
})();
