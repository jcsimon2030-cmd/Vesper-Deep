const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:1280,height:720}, deviceScaleFactor:1 });
  const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  await p.goto('file://'+__dirname+'/../debug.html'); await p.waitForTimeout(1800);
  await p.screenshot({path:__dirname+'/t_title.png'});
  await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
  let n=0;
  const shot=async(name)=>{ const c=await p.evaluate(()=>{const g=window.__g;const s=innerWidth/960;const oy=(innerHeight-540*s)/2;return {x:(g.hero.x+14-g.cam.x)*s,y:(g.hero.y+20-g.cam.y)*s+oy};}); await p.screenshot({path:__dirname+'/a_'+String(n++).padStart(2,'0')+'_'+name+'.png',clip:{x:Math.max(0,Math.min(980,c.x-150)),y:Math.max(0,Math.min(480,c.y-130)),width:300,height:240}}); };
  const W=ms=>p.waitForTimeout(ms);
  await p.keyboard.down('ArrowRight'); await W(900); await p.keyboard.up('ArrowRight'); await W(700);
  await shot('idle'); await W(300); await shot('idle');
  await p.keyboard.down('ArrowLeft'); await W(60); await shot('turn'); await W(250); await shot('run'); await W(90); await shot('run'); await W(90); await shot('run'); await p.keyboard.up('ArrowLeft'); await W(500);
  await p.keyboard.down('Space'); await W(60); await shot('takeoff'); await W(180); await shot('rise'); await W(200); await shot('apex'); await W(170); await shot('fall'); await p.keyboard.up('Space'); await W(180); await shot('land'); await W(500);
  await p.keyboard.press('x'); await W(50); await shot('light'); await W(80); await shot('light'); await W(80); await shot('light'); await W(500);
  await p.keyboard.down('ArrowUp'); await p.keyboard.press('x'); await W(140); await shot('up'); await p.keyboard.up('ArrowUp'); await W(700);
  await p.keyboard.press('c'); await W(80); await shot('heavy'); await W(130); await shot('heavy'); await W(130); await shot('heavy'); await W(70); await shot('heavy'); await W(150); await shot('heavy'); await W(800);
  await p.keyboard.press('Shift'); await W(70); await shot('dash'); await W(700);
  await p.keyboard.down('Space'); await W(260); await p.keyboard.up('Space'); await p.keyboard.down('ArrowDown'); await p.keyboard.press('x'); await W(110); await shot('downstrike'); await p.keyboard.up('ArrowDown'); await W(600);
  await p.keyboard.down('Space'); await W(200); await p.keyboard.up('Space'); await p.keyboard.press('c'); await W(160); await shot('plunge'); await W(900);
  // wall slide
  await p.keyboard.down('ArrowRight'); await W(1500); await p.keyboard.down('Space'); await W(520); await shot('wall'); await p.keyboard.up('Space'); await p.keyboard.up('ArrowRight'); await W(600);
  // creatures
  for (const ty of ['slime','shrieker']) {
    await p.evaluate(ty=>{const g=window.__g;const e=g.enemies.find(e=>e.type===ty&&!e.dead);g.hero.x=e.x-90;g.hero.y=e.y+e.h-56+(ty==='shrieker'?96:0);g.hero.vx=g.hero.vy=0;g.hero.invuln=900;g.cam.x=g.hero.x-480;g.cam.y=g.hero.y-300;},ty);
    await W(500); await shot(ty); await W(500); await shot(ty); await W(400); await shot(ty);
  }
  console.log('errs',JSON.stringify(errs.slice(0,6)),'fps',await p.evaluate(()=>Math.round(window.__g.G.fps)));
  await b.close();
})();
