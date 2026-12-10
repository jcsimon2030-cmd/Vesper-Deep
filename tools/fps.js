const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch();
  for (const f of process.argv.slice(2)) {
    const p = await (await b.newContext({viewport:{width:1280,height:720}})).newPage(); const errs=[];
    p.on('pageerror',e=>errs.push(e.message));
    await p.goto('file://'+f); await p.waitForTimeout(1500); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
    await p.keyboard.down('ArrowRight');
    const n = await p.evaluate(()=>new Promise(r=>{ let c=0,t0=performance.now(); function k(t){ c++; if(t-t0<6000) requestAnimationFrame(k); else r(c/((t-t0)/1000)); } requestAnimationFrame(k); }));
    await p.keyboard.up('ArrowRight');
    console.log(f.split('/').pop(),'rAF/s',n.toFixed(1),'errs',JSON.stringify(errs.slice(0,3)));
    await p.close();
  }
  await b.close();
})();
