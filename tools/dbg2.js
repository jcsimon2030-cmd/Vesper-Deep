const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:1280,height:720} });
  await p.goto('file://'+__dirname+'/../debug.html'); await p.waitForTimeout(1000);
  await p.evaluate(()=>{ try{localStorage.clear()}catch(e){} }); await p.keyboard.press('Enter'); await p.waitForTimeout(500);
  const tp=(c,r,extra)=>p.evaluate(a=>{const g=window.__g,h=g.hero;h.x=a[0]*48+10;h.y=a[1]*48-56;h.vx=h.vy=0;g.cam.x=h.x-480;g.cam.y=h.y-300;if(a[2])eval(a[2]);},[c,r,extra]);
  const st=()=>p.evaluate(()=>{const g=window.__g,h=g.hero;return JSON.stringify({x:+(h.x/48).toFixed(2),y:+((h.y+56)/48).toFixed(2),vx:+h.vx.toFixed(1),lock:h.lock,root:h.root,dashT:h.dashT,dashCD:h.dashCD,og:h.onGround,atk:h.atk&&h.atk.kind,fz:g.G.freeze,hs:g.G.hitstop,mode:g.G.mode,map:g.G.map,heldR:g.held.right,heldL:g.held.left,focus:h.focusT})});
  await tp(128.2,21,'window.__g.hero.invuln=99999;window.__g.hero.face=1'); await p.waitForTimeout(300);
  await p.keyboard.press('KeyX'); await p.waitForTimeout(300); console.log(await st());
  await p.keyboard.down('KeyD'); for(let i=0;i<6;i++){ await p.waitForTimeout(200); console.log(await st()); } await p.keyboard.up('KeyD');
  await b.close();
})();
