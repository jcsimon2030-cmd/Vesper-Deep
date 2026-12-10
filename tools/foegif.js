// Continuous capture of one painted enemy through its whole repertoire, for a preview GIF: node tools/foegif.js <who>
const { chromium } = require('playwright');
const who = process.argv[2] || 'tender', CW = 250, CH = 190;
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:960,height:540}, deviceScaleFactor:1 });
  const errs=[]; p.on('pageerror',e=>errs.push(e.stack.slice(0,300))); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  await p.goto('file://'+__dirname+'/../debug.html'); await p.waitForTimeout(1800); await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
  await p.evaluate(()=>{ window.__man = true; });
  const E=(f,a)=>p.evaluate(f,a); let n=0;
  await E(([who])=>{ const g=window.__g,h=g.hero; h.invuln=1e9; g.step(240);
    const pick={tender:e=>e.type==='slime'&&e.tall&&!e.big, courier:e=>e.type==='spitter'&&e.ground, warden:e=>e.type==='sentinel'}[who];
    const e=g.enemies.find(pick); g.enemies.forEach(o=>{ if(o!==e){ o.x-=9000; if(o.hx!=null) o.hx-=9000; } });
    const fy=h.y+h.h; e.x=h.x+h.w/2+(who==='tender'?330:who==='warden'?170:200)-e.w/2; e.y=fy-e.h; e.vy=0; e.vx=0; e.dir=-1; e.cool=who==='courier'?30:0; e.hp=99; window.__e=e; window.__cx=e.x+e.w/2-(who==='tender'?90:who==='warden'?40:10); }, [who]);
  const cap=async(ticks)=>{ for(let i=0;i<ticks;i++){ await E(()=>window.__g.step(1)); if(i%2===0){ const c=await E(()=>{const g=window.__g,e=window.__e; return {x:window.__cx-g.cam.x,y:e.y+e.h-g.cam.y};});
      await p.screenshot({path:__dirname+'/g_'+who+'_'+String(n++).padStart(3,'0')+'.png',clip:{x:Math.max(0,Math.min(960-CW,c.x-CW/2)),y:Math.max(0,Math.min(540-CH,c.y-CH*0.86)),width:CW,height:CH}}); } } };
  const near=(d)=>E((d)=>{ const g=window.__g,e=window.__e,h=g.hero; e.x=h.x+h.w/2+d-e.w/2; e.dir=-1; window.__cx=h.x+h.w/2+(d>100?62:58); },d);
  if(who==='tender'){ await E(()=>{ const e=window.__e; e.gt=0; e.rest=26; }); await cap(74); await near(120); await cap(96); await E(()=>{ const g=window.__g,e=window.__e,h=g.hero; e.x=h.x+h.w/2+96-e.w/2; e.dir=-1; e.state='patrol'; e.t=0; e.vx=0; g.hitEnemy(e,1,'fwd',g.hero.x); }); await cap(20); await E(()=>{ const g=window.__g,e=window.__e; e.hp=1; g.hitEnemy(e,3,'heavy',g.hero.x); }); await cap(56); }
  if(who==='courier'){ await cap(30); await cap(114); await E(()=>{ const g=window.__g,e=window.__e; g.hitEnemy(e,1,'fwd',g.hero.x); }); await cap(22); await E(()=>{ const g=window.__g,e=window.__e; e.hp=1; g.hitEnemy(e,3,'heavy',g.hero.x); }); await cap(56); }
  if(who==='warden'){ await cap(40); await near(84); await cap(94); await E(()=>{ const g=window.__g,e=window.__e; g.hitEnemy(e,2,'heavy',g.hero.x); }); await cap(32); await E(()=>{ const g=window.__g,e=window.__e; e.hp=1; g.hitEnemy(e,3,'heavy',g.hero.x); }); await cap(56); }
  console.log(who,'frames',n,'errs',JSON.stringify(errs.slice(0,4)));
  await b.close();
})();
