const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:1920,height:1080}, deviceScaleFactor:1 });
  const errs=[]; p.on('pageerror',e=>errs.push(e.stack.slice(0,300))); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  await p.goto('file://'+__dirname+'/../debug.html'); await p.waitForTimeout(1800);
  await p.keyboard.press('Enter'); await p.waitForTimeout(2200);
  const W=ms=>p.waitForTimeout(ms);
  const clip=async(name,w,h)=>{ const c=await p.evaluate(()=>{const g=window.__g;const s=innerWidth/960;const oy=(innerHeight-540*s)/2;return {x:(g.hero.x+14-g.cam.x)*s,y:(g.hero.y+20-g.cam.y)*s+oy};}); await p.screenshot({path:__dirname+'/'+name+'.png',clip:{x:Math.max(0,c.x-w/2),y:Math.max(0,c.y-h*0.62),width:w,height:h}}); };
  await p.keyboard.down('ArrowRight'); await W(900);
  for(let k=0;k<8;k++){ await p.evaluate(k=>{const g=window.__g; g.G.hitstop=90; g.hero.runPhase=(k+0.5)/8*Math.PI*2; g.hero.ox=g.hero.x; g.hero.oy=g.hero.y;},k); await W(110); await clip('y_'+k,300,300); }
  await p.evaluate(()=>{window.__g.G.hitstop=0;}); await p.keyboard.up('ArrowRight'); await W(900);
  await clip('y_idle',300,300);
  // live sequence: turn, then light combo, then heavy
  await p.keyboard.down('ArrowLeft'); await W(30); await clip('y_turn0',300,300); await clip('y_turn1',300,300); await W(250); await p.keyboard.up('ArrowLeft'); await W(500);
  let n=0; const seq=async(key,cnt,tag)=>{ await p.keyboard.press(key); for(let i=0;i<cnt;i++){ await clip('z_'+tag+i,360,300); } };
  await seq('x',3,'a'); await W(60); await seq('x',3,'b'); await W(60); await seq('x',4,'c'); await W(700);
  await seq('c',8,'h'); await W(600);
  console.log('errs',JSON.stringify(errs.slice(0,4)));
  await b.close();
})();
