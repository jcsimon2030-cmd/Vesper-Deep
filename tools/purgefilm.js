// Films the dust being rung out of a painted enemy, tick by tick: node tools/purgefilm.js <tender|big|courier|warden> <outdir>
const { chromium } = require('playwright'); const fs = require('fs');
const who = process.argv[2] || 'tender', out = process.argv[3] || __dirname, SC = 2, CW = 400, CH = 270;
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:960*SC,height:540*SC}, deviceScaleFactor:1 });
  const errs=[]; p.on('pageerror',e=>errs.push(e.stack.slice(0,300))); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  await p.goto('file://'+__dirname+'/../debug.html'); await p.waitForTimeout(1800); await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
  await p.evaluate(()=>{ window.__man = true; });
  const E=(f,a)=>p.evaluate(f,a); let n=0; const idx=[];
  await E((who)=>{ const g=window.__g,h=g.hero; h.invuln=1e9; g.step(40);
    const pick={tender:e=>e.type==='slime'&&e.tall&&!e.big, big:e=>e.type==='slime'&&e.tall&&e.big, courier:e=>e.type==='spitter'&&e.ground, warden:e=>e.type==='sentinel'}[who];
    const e=g.enemies.find(pick); g.enemies.forEach(o=>{ if(o!==e){ o.x-=9000; if(o.hx!=null) o.hx-=9000; } });
    const fy=h.y+h.h; e.x=h.x+h.w/2+96-e.w/2; e.y=fy-e.h; e.vy=0; e.vx=0; e.dir=-1; e.cool=999; e.state=e.type==='sentinel'?'idle':(e.type==='spitter'?'idle':'patrol'); e.gt=60; e.rest=400; window.__e=e; window.__cx=e.x+e.w/2; window.__by=e.y+e.h; }, who);
  const shot=async(tag)=>{ const c=await E(()=>{const g=window.__g,e=window.__e; return {x:window.__cx-g.cam.x,y:window.__by-g.cam.y,s:e.state,t:e.t,d:!!e.dying,dead:!!e.dead,fr:g.G.freedShown,tot:g.G.tunedN};});
    const f=out+'/p_'+who+'_'+String(n).padStart(3,'0')+'.png'; idx.push(n+' '+(tag||'')+' '+c.s+':'+c.t+(c.d?' dying':'')+(c.dead?' dead':'')+' freed '+c.fr+'/'+c.tot); n++;
    await p.screenshot({path:f,clip:{x:Math.max(0,Math.min(960-CW,c.x-CW/2+40))*SC,y:Math.max(0,Math.min(540-CH,c.y-CH*0.86))*SC,width:CW*SC,height:CH*SC}}); };
  const cap=async(ticks,every,tag)=>{ for(let i=0;i<ticks;i++){ await E(()=>window.__g.step(1)); if(i%(every||1)===0) await shot(tag); } };
  await cap(4,2,'alive');
  await E(()=>{ const g=window.__g,e=window.__e; e.guard=false; g.hitEnemy(e,1,'fwd',g.hero.x); }); await shot('hit'); await cap(14,1,'hit');
  await E(()=>{ const g=window.__g,e=window.__e; e.guard=false; e.hp=1; g.hitEnemy(e,3,'heavy',g.hero.x); }); await shot('purge'); if(process.argv[4]==='gif'){ await cap(300,2,'purge'); } else { await cap(112,2,'purge'); await cap(60,4,'free'); await cap(200,10,'leave'); }
  fs.writeFileSync(out+'/p_'+who+'_index.txt', idx.join('\n'));
  console.log(who,'frames',n,'errs',JSON.stringify(errs.slice(0,4)));
  await b.close();
})();
