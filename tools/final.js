const { chromium, devices } = require('playwright');
(async()=>{
  const b = await chromium.launch();
  for (const mode of ['desk','phone']) {
    const ctx = mode==='desk' ? await b.newContext({viewport:{width:1280,height:720}}) : await b.newContext({...devices['Pixel 7 landscape']});
    const p = await ctx.newPage(); const errs=[];
    p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
    p.on('request',r=>{ if(!r.url().startsWith('file:')&&!r.url().startsWith('data:')&&!r.url().startsWith('blob:')) errs.push('EXT '+r.url()); });
    await p.goto('file://'+__dirname+'/../dist/Vesper_Deep.html'); await p.waitForTimeout(1500);
    if(mode==='desk'){
      await p.keyboard.press('Enter'); await p.waitForTimeout(1000);
      await p.keyboard.down('ArrowRight'); await p.waitForTimeout(1500); await p.keyboard.press('Space'); await p.waitForTimeout(300); await p.keyboard.press('x'); await p.keyboard.press('c'); await p.waitForTimeout(1200); await p.keyboard.up('ArrowRight');
      await p.keyboard.press('m'); await p.waitForTimeout(500); await p.screenshot({path:__dirname+'/f_map.png'}); await p.keyboard.press('m');
      await p.keyboard.press('Escape'); await p.waitForTimeout(400); await p.screenshot({path:__dirname+'/f_pause.png'});
    } else {
      await p.touchscreen.tap(400,200); await p.waitForTimeout(600); await p.touchscreen.tap(400,200); await p.waitForTimeout(1200);
      await p.screenshot({path:__dirname+'/f_phone.png'});
    }
    console.log(mode,'errs',JSON.stringify(errs.slice(0,5)));
    await ctx.close();
  }
  await b.close();
})();
