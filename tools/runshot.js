const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:1920,height:1080}, deviceScaleFactor:1 });
  const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  await p.goto('file://'+__dirname+'/../debug.html'); await p.waitForTimeout(1800);
  await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
  const W=ms=>p.waitForTimeout(ms);
  const clip=async(name,w,h)=>{ const c=await p.evaluate(()=>{const g=window.__g;const s=innerWidth/960;const oy=(innerHeight-540*s)/2;return {x:(g.hero.x+14-g.cam.x)*s,y:(g.hero.y+20-g.cam.y)*s+oy};}); await p.screenshot({path:__dirname+'/'+name+'.png',clip:{x:Math.max(0,c.x-w/2),y:Math.max(0,c.y-h*0.6),width:w,height:h}}); };
  await p.keyboard.down('ArrowRight'); await W(700);
  for(let k=0;k<8;k++){ await p.evaluate(k=>{const g=window.__g; g.G.hitstop=60; g.hero.runPhase=k*Math.PI/4; g.hero.ox=g.hero.x; g.hero.oy=g.hero.y;},k); await W(120); await clip('r_'+k,300,300); }
  await p.evaluate(()=>{window.__g.G.hitstop=0;}); await W(300);
  await p.keyboard.up('ArrowRight'); await W(500);
  await p.screenshot({path:__dirname+'/env0.png'});
  await p.keyboard.down('KeyE'); await W(60); await clip('g_parry',300,300); await W(500); await clip('g_hold',300,300);
  // a blow against the held guard, then a parry
  let r=await p.evaluate(()=>{const g=window.__g; const h=g.hero; const hp=h.hp; const a=g.hurtHero?g.hurtHero(1,h.x+200):'nofn'; return [a,hp,h.hp,h.guardT];}); console.log('guard',r);
  await p.keyboard.up('KeyE'); await W(700); await p.keyboard.down('KeyE'); await W(50);
  r=await p.evaluate(()=>{const g=window.__g; const h=g.hero; const res=h.res; const a=g.hurtHero(1,h.x+200); return [a,h.hp,res,h.res,h.guardT];}); console.log('parry',r);
  await W(80); await clip('g_parried',400,300);
  r=await p.evaluate(()=>{const g=window.__g; const h=g.hero; h.invuln=0; h.guardT=30; const a=g.hurtHero(2,h.x+200); return [a,h.hp,h.gbreak];}); console.log('break',r);
  r=await p.evaluate(()=>{const g=window.__g; const h=g.hero; h.invuln=0; h.guardT=30; const a=g.hurtHero(1,h.x-200); return [a,h.hp];}); console.log('behind',r);
  await p.keyboard.up('KeyE'); await W(1500);
  await p.evaluate(()=>{const g=window.__g; g.hero.hp=g.hero.maxHp;});
  await W(4000); await p.screenshot({path:__dirname+'/env1.png'});
  console.log('drips',await p.evaluate(()=>[window.__g.drips?window.__g.drips.length:-1]));
  console.log('errs',JSON.stringify(errs.slice(0,6)),'fps',await p.evaluate(()=>Math.round(window.__g.G.fps)));
  await b.close();
})();
