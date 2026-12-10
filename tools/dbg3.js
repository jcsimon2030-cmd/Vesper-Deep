const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:1280,height:720} });
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+__dirname+'/../debug.html'); await p.waitForTimeout(1000);
  await p.evaluate(()=>{ try{localStorage.clear()}catch(e){} }); await p.keyboard.press('Enter'); await p.waitForTimeout(500);
  // drive a wall climb from inside the page, one decision per animation frame
  const res = await p.evaluate(()=>new Promise(done=>{
    const g=window.__g,h=g.hero; h.x=102.5*48; h.y=41*48-56; h.vx=h.vy=0; h.invuln=99999; g.cam.x=h.x-480; g.cam.y=h.y-300;
    let n=0, dir=1, last=-99, log=[], top=99;
    g.act('right',true); g.act('jump',true);
    function f(){ n++;
      top=Math.min(top,(h.y+56)/48);
      if(h.wall && n-last>6){ g.act('jump',false); g.act('jump',true); last=n; const nd=-h.wall; g.act(nd>0?'left':'right',false); g.act(nd>0?'right':'left',true); dir=nd; log.push([n,+((h.y+56)/48).toFixed(1),h.wall]); }
      if(n<260 && !(h.onGround && n>30 && (h.y+56)/48<36)) requestAnimationFrame(f); else { g.act('left',false); g.act('right',false); g.act('jump',false); done({n, y:(h.y+56)/48, top, log:log.slice(0,8)}); }
    } requestAnimationFrame(f);
  }));
  console.log('wall climb', JSON.stringify(res));
  await p.screenshot({path:__dirname+'/d_shaft.png'});
  await p.evaluate(()=>{const g=window.__g; g.G.bossDead=true; g.setGate('exit',true); const h=g.hero; h.x=160*48; h.y=59*48-56; g.cam.x=h.x-480; g.cam.y=h.y-300;});
  await p.keyboard.down('KeyD'); await p.waitForTimeout(1500); await p.keyboard.up('KeyD'); await p.waitForTimeout(6500);
  console.log('mode', await p.evaluate(()=>window.__g.G.mode)); await p.screenshot({path:__dirname+'/d_win.png'});
  console.log('errs',errs);
  await b.close();
})();
