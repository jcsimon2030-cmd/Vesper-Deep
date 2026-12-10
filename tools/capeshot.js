const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:1920,height:1080}, deviceScaleFactor:1 });
  const errs=[]; p.on('pageerror',e=>errs.push(e.stack.slice(0,300))); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  await p.goto('file://'+__dirname+'/../debug.html'); await p.waitForTimeout(1800);
  await p.keyboard.press('Enter'); await p.waitForTimeout(2500);
  const W=ms=>p.waitForTimeout(ms); let n=0; const names=[];
  const clip=async(name)=>{ const c=await p.evaluate(()=>{const g=window.__g;const s=innerWidth/960;const oy=(innerHeight-540*s)/2;return {x:(g.hero.x+14-g.cam.x)*s,y:(g.hero.y+20-g.cam.y)*s+oy};}); const f=__dirname+'/c_'+(n++)+'.png'; names.push(f); await p.screenshot({path:f,clip:{x:Math.max(0,c.x-150),y:Math.max(0,c.y-170),width:300,height:300}}); };
  await clip('idle'); await W(400); await clip('idle2');
  await p.keyboard.down('ArrowRight'); await W(500); await clip('run'); await W(70); await clip('run'); await W(70); await clip('run'); await W(70); await clip('run');
  await p.keyboard.down('Space'); await W(120); await clip('rise'); await W(250); await clip('apex'); await p.keyboard.up('Space'); await W(200); await clip('fall'); await W(200);
  await p.keyboard.up('ArrowRight'); await W(60); await clip('stop'); await W(600);
  await p.keyboard.down('ArrowLeft'); await W(200); await clip('runL'); await p.keyboard.up('ArrowLeft'); await W(500);
  await p.keyboard.press('c'); await W(250); await clip('heavy'); await W(250); await clip('heavy2'); await W(700);
  await p.keyboard.press('Shift'); await W(60); await clip('dash'); await W(600);
  console.log(JSON.stringify(names)); console.log('errs',JSON.stringify(errs.slice(0,6)));
  await b.close();
})();
