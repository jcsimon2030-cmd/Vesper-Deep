// deterministic frame-by-frame capture: node tools/film.js <scene>  -> tools/f_<scene>_NNN.png
const { chromium } = require('playwright');
const scene = process.argv[2] || 'run', SC = +(process.argv[3] || 2), CW = 250, CH = 210;
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:960*SC,height:540*SC}, deviceScaleFactor:1 });
  const errs=[]; p.on('pageerror',e=>errs.push(e.stack.slice(0,300))); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  await p.goto('file://'+__dirname+'/../debug.html'); await p.waitForTimeout(1800);
  await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
  await p.evaluate(()=>{ window.__man = true; });
  let n = 0;
  const E = (f,a)=>p.evaluate(f,a);
  const step = k=>E(k=>window.__g.step(k),k);
  const act = (k,d)=>E(([k,d])=>window.__g.act(k,d),[k,d]);
  const tap = async k=>{ await act(k,true); await step(1); await act(k,false); };
  const shot = async()=>{ const c=await E(()=>{const g=window.__g;return {x:g.hero.x+14-g.cam.x,y:g.hero.y+28-g.cam.y};}); const f=__dirname+'/f_'+scene+'_'+String(n++).padStart(3,'0')+'.png';
    await p.screenshot({path:f,clip:{x:Math.max(0,Math.min(960-CW,c.x-CW/2))*SC,y:Math.max(0,Math.min(540-CH,c.y-CH*0.66))*SC,width:CW*SC,height:CH*SC}}); };
  const cap = async(ticks,every)=>{ for(let i=0;i<ticks;i++){ await step(1); if(i%(every||1)===0) await shot(); } };
  await step(30);
  if(scene==='run'){ await act('right',true); await step(40); await cap(32,2); await act('right',false); }
  if(scene==='idle'){ await cap(60,4); }
  if(scene==='startstop'){ await cap(2,1); await act('right',true); await cap(16,1); await act('right',false); await cap(14,1); }
  if(scene==='turn'){ await act('right',true); await step(30); await act('right',false); await act('left',true); await cap(14,1); await act('left',false); }
  if(scene==='djump'){ await act('right',true); await step(20); await act('jump',true); await cap(16,2); await act('jump',false); await step(1); await act('jump',true); await cap(30,1); await act('jump',false); await cap(30,2); await act('right',false); }
  if(scene==='jump'){ await act('right',true); await step(20); await act('jump',true); await cap(22,2); await act('jump',false); await cap(40,2); await act('right',false); }
  if(scene==='combo'){ await tap('attack'); await shot(); await cap(11,1); await tap('attack'); await shot(); await cap(15,1); await tap('attack'); await shot(); await cap(26,1); }
  if(scene==='heavy'){ await tap('heavy'); await cap(54,2); }
  if(scene==='dash'){ await tap('dash'); await shot(); await cap(20,1); }
  if(scene==='hit'){ const ok=await E(()=>{const g=window.__g;const e=g.enemies.find(e=>!e.dead&&e.type!=='shrieker'&&e.type!=='courier'); if(!e) return null; g.hero.x=e.x-70; g.hero.y=e.y+e.h-56; g.hero.ox=g.hero.x; g.hero.oy=g.hero.y; g.hero.face=1; g.hero.vx=0; g.hero.vy=0; g.cam.x=g.hero.x-480; g.cam.y=g.hero.y-300; return e.type;}); console.log('enemy',ok); await step(20); await tap('attack'); await cap(14,1); await tap('attack'); await cap(18,1); await tap('attack'); await cap(26,1); }
  if(scene==='guard'){ await act('guard',true); await cap(16,2); await act('guard',false); await cap(6,2); await act('focus',true); await cap(8,2); await act('focus',false); }
  if(scene==='up'){ await act('up',true); await tap('attack'); await cap(16,1); await act('up',false); }
  if(scene==='air'){ await act('jump',true); await step(8); await tap('attack'); await cap(10,2); await tap('attack'); await cap(12,2); await act('jump',false); await step(40);
    await act('jump',true); await step(10); await tap('attack'); await step(8); await tap('attack'); await step(10); await tap('attack'); await cap(16,2); await act('jump',false); await step(40);
    await act('jump',true); await step(12); await act('down',true); await tap('attack'); await cap(12,2); await act('down',false); await act('jump',false); await step(40);
    await act('jump',true); await step(14); await tap('heavy'); await cap(30,2); await act('jump',false); }
  if(scene==='reel'){ await cap(24,2); await act('right',true); await cap(58,2); await act('jump',true); await cap(24,2); await act('jump',false); await cap(34,2); await act('right',false); await cap(22,2);
    await tap('attack'); await cap(11,2); await tap('attack'); await cap(15,2); await tap('attack'); await cap(30,2); await cap(8,2);
    await tap('heavy'); await cap(62,2); await tap('dash'); await cap(26,2); await act('left',true); await cap(40,2); await act('left',false); await cap(24,2); }
  if(scene==='hurt'){ await E(()=>{const g=window.__g; g.hurtHero(1, g.hero.x+100);}); await shot(); await cap(22,1); }
  if(scene==='wall'){ const ok=await E(()=>{const g=window.__g,L=g.L,T=g.T,h=g.hero; const at=(c,r)=>(c<0||c>=L.W||r<0||r>=L.H)?-1:L.grid[r*L.W+c];
      const rock=at(Math.floor((h.x+14)/T),Math.floor((h.y+58)/T)), air=at(Math.floor((h.x+14)/T),Math.floor((h.y+20)/T));
      for(let c=2;c<L.W;c++) for(let r=2;r<L.H-7;r++){ let good=true; for(let k=0;k<6;k++){ if(at(c,r+k)!==rock||at(c-1,r+k)!==air||at(c-2,r+k)!==air){good=false;break;} } if(good){ h.x=c*T-28-0.5; h.y=r*T+10; h.ox=h.x; h.oy=h.y; h.vx=0; h.vy=0; g.cam.x=h.x-480; g.cam.y=h.y-300; return [c,r,rock,air]; } } return null; });
    console.log('spot',JSON.stringify(ok)); await act('right',true); await cap(24,1); const w=await E(()=>window.__g.hero.wall); console.log('wall',w); await act('jump',true); await cap(14,1); await act('jump',false); await act('right',false); }
  console.log('frames',n,'errs',JSON.stringify(errs.slice(0,4)));
  await b.close();
})();
