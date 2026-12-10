// Films the armor coming off a painted enemy and the person getting up, tick by tick: node tools/shedfilm.js <tender|big|courier|warden> <outdir> [heroSide: -1|1]
const { chromium } = require('playwright'); const fs = require('fs');
const who = process.argv[2] || 'tender', out = process.argv[3] || __dirname, side = +(process.argv[4] || 1), SC = 3, CW = 300, CH = 190;
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:960*SC,height:540*SC}, deviceScaleFactor:1 });
  const errs=[]; p.on('pageerror',e=>errs.push(e.stack.slice(0,300))); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  await p.goto('file://'+__dirname+'/../debug.html'); await p.waitForTimeout(1800); await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
  await p.evaluate(()=>{ window.__man = true; });
  const E=(f,a)=>p.evaluate(f,a); let n=0; const idx=[];
  await E(([who,side])=>{ const g=window.__g,h=g.hero; h.invuln=1e9; g.step(40);
    const pick={tender:e=>e.type==='slime'&&e.tall&&!e.big, big:e=>e.type==='slime'&&e.tall&&e.big, courier:e=>e.type==='spitter'&&e.ground, warden:e=>e.type==='sentinel'}[who];
    const e=g.enemies.find(pick); g.enemies.forEach(o=>{ if(o!==e){ o.x-=9000; if(o.hx!=null) o.hx-=9000; } });
    if(side<0) h.x+=260; const fy=h.y+h.h; e.x=h.x+h.w/2+190*side-e.w/2; e.y=fy-e.h; e.vy=0; e.vx=0; e.dir=-side; e.cool=999; e.state='idle'; e.gt=60; e.rest=400; h.face=side; h.invuln=0; window.__e=e; window.__cx=e.x+e.w/2; window.__by=e.y+e.h; }, [who,side]);
  const shot=async(tag)=>{ const c=await E(()=>{const g=window.__g,e=window.__e,f=g.dust.freed[0]; return {x:window.__cx-g.cam.x,y:window.__by-g.cam.y,t:e.t,d:!!e.dying,dead:!!e.dead,ft:f?f.t:-1,fs:f?f.s:-1,ff:f?f.fr:-1,sh:g.dust.shards.length,fly:g.dust.shards.filter(s=>s.st===1).length};});
    const f=out+'/s_'+who+'_'+String(n).padStart(3,'0')+'.png'; idx.push(n+' '+(tag||'')+' e.t '+c.t+(c.d?' dying':'')+(c.dead?' dead':'')+' freed t '+c.ft+' s '+c.fs+' fr '+c.ff+' shards '+c.sh+' flying '+c.fly); n++;
    await p.screenshot({path:f,clip:{x:Math.max(0,Math.min(960-CW,c.x-CW/2))*SC,y:Math.max(0,Math.min(540-CH,c.y-CH*0.84))*SC,width:CW*SC,height:CH*SC}}); };
  const cap=async(ticks,every,tag)=>{ for(let i=0;i<ticks;i++){ await E(()=>window.__g.step(1)); if(i%(every||1)===0) await shot(tag); } };
  await E(()=>{ const g=window.__g,e=window.__e; e.guard=false; e.hp=1; g.hitEnemy(e,3,'heavy',g.hero.x); });
  await cap(78,13,'purge'); await cap(54,1,'shed'); await cap(60,3,'settle'); await cap(170,4,'rise'); await cap(240,8,'leave');
  fs.writeFileSync(out+'/s_'+who+'_index.txt', idx.join('\n'));
  console.log(who,'frames',n,'errs',JSON.stringify(errs.slice(0,4)));
  await b.close();
})();
