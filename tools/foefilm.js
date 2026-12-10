// Films each painted enemy through its states, frame by frame: node tools/foefilm.js <tender|courier|warden> [boxes]
const { chromium } = require('playwright'); const fs = require('fs');
const who = process.argv[2] || 'tender', boxes = process.argv[3] === 'boxes', SC = 2, CW = 250, CH = 190;
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:960*SC,height:540*SC}, deviceScaleFactor:1 });
  const errs=[]; p.on('pageerror',e=>errs.push(e.stack.slice(0,300))); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  await p.goto('file://'+__dirname+'/../debug.html'); await p.waitForTimeout(1800); await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
  await p.evaluate(()=>{ window.__man = true; });
  const E=(f,a)=>p.evaluate(f,a); let n=0; const idx=[];
  await E(([who,boxes])=>{ const g=window.__g,h=g.hero; g.G.boxes=boxes; h.invuln=1e9; g.step(40);
    const pick={tender:e=>e.type==='slime'&&e.tall&&!e.big, courier:e=>e.type==='spitter'&&e.ground, warden:e=>e.type==='sentinel'}[who];
    const e=g.enemies.find(pick); g.enemies.forEach(o=>{ if(o!==e){ o.x-=9000; if(o.hx!=null) o.hx-=9000; } });
    const fy=h.y+h.h; e.x=h.x+h.w/2+(who==='tender'?330:who==='warden'?170:230)-e.w/2; e.y=fy-e.h; e.vy=0; e.vx=0; e.dir=-1; e.cool=who==='courier'?30:0; e.hp=99; window.__e=e; }, [who,boxes]);
  const shot=async(tag)=>{ const c=await E(()=>{const g=window.__g,e=window.__e; return {x:e.x+e.w/2-g.cam.x,y:e.y+e.h-g.cam.y,s:e.state,t:e.t,d:!!e.dying,dead:!!e.dead};});
    const f=__dirname+'/e_'+who+'_'+String(n).padStart(3,'0')+'.png'; idx.push(n+' '+(tag||'')+' '+c.s+':'+c.t+(c.d?' dying':'')+(c.dead?' dead':'')); n++;
    await p.screenshot({path:f,clip:{x:Math.max(0,Math.min(960-CW,c.x-CW/2))*SC,y:Math.max(0,Math.min(540-CH,c.y-CH*0.86))*SC,width:CW*SC,height:CH*SC}}); };
  const cap=async(ticks,every,tag)=>{ for(let i=0;i<ticks;i++){ await E(()=>window.__g.step(1)); if(i%(every||1)===0) await shot(tag); } };
  if(who==='tender'){
    await E(()=>{ const e=window.__e; e.gt=0; e.rest=70; }); await cap(57,3,'walk');
    await E(()=>{ const g=window.__g,e=window.__e,h=g.hero; e.x=h.x+h.w/2+150-e.w/2; e.dir=-1; });
    await cap(30,3,'tell'); await cap(16,1,'lunge'); await cap(40,5,'recover');
    await E(()=>{ const g=window.__g,e=window.__e; e.x=g.hero.x+110; e.state='patrol'; e.t=0; g.hitEnemy(e,1,'fwd',g.hero.x); }); await shot('hurt'); await cap(16,2,'hurt');
    await E(()=>{ const g=window.__g,e=window.__e; e.hp=1; g.hitEnemy(e,3,'heavy',g.hero.x); }); await shot('die'); await cap(50,4,'die');
  }
  if(who==='courier'){
    await cap(24,6,'idle'); await cap(60,4,'charge'); await cap(24,2,'fire'); await cap(40,8,'lower');
    await E(()=>{ const g=window.__g,e=window.__e; g.hitEnemy(e,1,'fwd',g.hero.x); }); await shot('hurt'); await cap(18,3,'hurt');
    await E(()=>{ const g=window.__g,e=window.__e; e.hp=1; g.hitEnemy(e,3,'heavy',g.hero.x); }); await shot('die'); await cap(50,4,'die');
  }
  if(who==='warden'){
    await cap(40,4,'walk'); await E(()=>{ const g=window.__g,e=window.__e,h=g.hero; e.x=h.x+h.w/2+84-e.w/2; }); await cap(38,4,'tell'); await cap(14,1,'strike'); await cap(48,8,'recover');
    await E(()=>{ const g=window.__g,e=window.__e; g.hitEnemy(e,1,'up',e.x+e.w+50); }); await shot('hit'); await cap(12,3,'hit');
    await E(()=>{ const g=window.__g,e=window.__e; g.hitEnemy(e,2,'heavy',g.hero.x); }); await shot('stagger'); await cap(40,8,'stagger');
    await E(()=>{ const g=window.__g,e=window.__e; e.hp=1; g.hitEnemy(e,3,'heavy',g.hero.x); }); await shot('die'); await cap(50,4,'die');
  }
  fs.writeFileSync(__dirname+'/e_'+who+'_index.txt', idx.join('\n'));
  console.log(who,'frames',n,'errs',JSON.stringify(errs.slice(0,4)));
  await b.close();
})();
