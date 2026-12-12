// The radio and the two memories, on the debug build with scenes on (debug.html?scenes): node tools/scenetest.js
// A new descent opens on the radio in the dark, whole once and then coming apart, and goes to the cavern by itself or at a press; CONTINUE skips it.
// The buyout comes back at the second stone he reaches and the offer at the third, only when he stands there with nothing hunting him;
// the world holds still while it plays, a press brings the rest up and the next goes back, he sees the box ticked, and neither comes back twice.
const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:960,height:540} });
  const errs=[]; p.on('pageerror',e=>errs.push(e.stack.slice(0,300))); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  let pass=0, fail=0; const ok=(c,msg,x)=>{ if(c) pass++; else fail++; console.log((c?'PASS ':'FAIL ')+msg+(x!==undefined?'  '+JSON.stringify(x).slice(0,300):'')); };
  const E=(f,a)=>p.evaluate(f,a);
  await p.addInitScript(()=>{ const f=CanvasRenderingContext2D.prototype.fillText; window.__said=[]; CanvasRenderingContext2D.prototype.fillText=function(t,...a){ if(window.__said.length<6000) window.__said.push(String(t)); return f.call(this,t,...a); }; });
  const drawn=()=>E(()=>{ const d=window.__said.slice(); window.__said.length=0; return d; });
  const url='file://'+__dirname+'/../debug.html?scenes';
  await p.goto(url); await E(()=>localStorage.clear()); await p.reload(); await p.waitForTimeout(1600);
  // a new descent: the radio, in the dark
  await p.keyboard.press('Enter'); await E(()=>{ window.__man=true; window.__said.length=0; });
  let s=await E(()=>({ mode:window.__g.G.mode, id:window.__g.G.scene&&window.__g.G.scene.id }));
  ok(s.mode==='scene'&&s.id==='radio','NEW DESCENT opens on the radio',s);
  await E(()=>{ for(let i=0;i<120;i++) window.__g.step(1); }); let d=await drawn();
  ok(d.some(t=>t==='…say again, seat four-one-seven…'),'the radio line gets out whole once');
  await E(()=>{ for(let i=0;i<80;i++) window.__g.step(1); }); d=await drawn();
  ok(d.some(t=>/^…say again/.test(t)&&t!=='…say again, seat four-one-seven…'),'then it comes apart',d.filter(t=>/again/.test(t)).slice(-1));
  ok(!d.some(t=>/20\d\d|Vesper:/.test(t)),'no year on screen and no line for Vesper');
  const pos=await E(()=>({x:window.__g.hero.x,y:window.__g.hero.y}));
  await E(()=>window.__g.step(120)); s=await E(()=>({ mode:window.__g.G.mode, fade:window.__g.G.fade, x:window.__g.hero.x }));
  ok(s.mode==='play'&&s.x===pos.x,'it goes to the cavern by itself, and he has not moved while it played',s);
  // a press skips it
  await p.goto(url); await E(()=>localStorage.clear()); await p.reload(); await p.waitForTimeout(1600);
  await p.keyboard.press('Enter'); await p.waitForTimeout(900); await p.keyboard.press('Enter'); await p.waitForTimeout(150);
  s=await E(()=>window.__g.G.mode); ok(s==='play','a press during the radio goes straight to the cavern',s);
  // CONTINUE does not replay it
  await E(()=>{ window.__g.writeSave(); }); await p.reload(); await p.waitForTimeout(1600);
  await p.keyboard.press('Enter'); await p.waitForTimeout(400);
  s=await E(()=>({ mode:window.__g.G.mode, title:window.__g.titleSel }));
  if(s.mode==='title'){ await p.keyboard.press('Enter'); await p.waitForTimeout(400); s=await E(()=>({ mode:window.__g.G.mode })); }
  ok(s.mode==='play','CONTINUE goes straight back to the cavern, with no radio',s);
  // the memories
  await E(()=>{ window.__man=true; window.__g.step(5); });
  const stone=(id)=>E(id=>{ const g=window.__g,G=g.G,h=g.hero,o=g.items().find(e=>e.type==='way'&&e.id===id); g.enemies.length=0; h.invuln=0; h.x=o.px+40-h.w/2; h.y=o.py-h.h; h.vx=h.vy=0; g.step(4); return { mode:G.mode, id:G.scene&&G.scene.id, ways:Object.keys(G.ways).length }; },id);
  s=await E(()=>({ ways:Object.keys(window.__g.G.ways), mem:window.__g.G.mem }));
  ok(s.ways.length===1&&s.ways[0]==='hollow'&&!s.mem.buyout,'a new game has reached one stone and remembers nothing',s);
  // not with something awake close by
  s=await E(()=>{ const g=window.__g,G=g.G,h=g.hero,o=g.items().find(e=>e.type==='way'&&e.id==='shaft'); h.invuln=0; h.x=o.px+40-h.w/2; h.y=o.py-h.h; h.vx=h.vy=0;
    const foe=g.enemies.find(e=>!e.dead&&e.type!=='cantor'); foe.x=h.x+160; foe.y=h.y+h.h-foe.h; foe.state='chase'; g.step(3); return { mode:G.mode, owed:!!G.ways.shaft }; });
  ok(s.mode==='play'&&s.owed,'at the second stone with a foe on him: the stone counts, but no memory yet',s);
  s=await stone('shaft'); ok(s.mode==='scene'&&s.id==='buyout','with nothing hunting him, the second stone brings back the buyout',s);
  const pos2=await E(()=>({x:window.__g.hero.x}));
  await E(()=>window.__g.step(1500)); d=await drawn();
  ok(['A MEMORY','BUYOUT ACCEPTED','He never accepted anything. His supervisor reads it twice.','“I believe you.”','On Friday her name is gone from it too.','Nobody did it. It was done in his name.'].every(t=>d.includes(t)),'the buyout, word for word');
  s=await E(()=>({ mode:window.__g.G.mode, x:window.__g.hero.x })); ok(s.mode==='scene'&&s.x===pos2.x,'it waits for him, and the world holds still meanwhile',s);
  await E(()=>{ window.__man=false; }); await p.keyboard.press('Enter'); await p.waitForTimeout(200); await E(()=>{ window.__man=true; });
  s=await E(()=>({ mode:window.__g.G.mode, mem:window.__g.G.mem, saved:JSON.parse(localStorage.getItem('vesper-deep-v1')).mem }));
  ok(s.mode==='play'&&s.mem.buyout&&s.saved.buyout,'a press goes back to the cavern, and the memory is kept in the save',s);
  s=await stone('shaft'); ok(s.mode==='play','back at that stone: no memory again',s);
  s=await stone('vault'); ok(s.mode==='scene'&&s.id==='offer','the third stone brings back the offer',s);
  await E(()=>{ window.__man=false; }); await p.waitForTimeout(700); await p.keyboard.press('Enter'); await p.waitForTimeout(150); await E(()=>{ window.__man=true; });
  s=await E(()=>{ const r=window.__g.G.scene; return { mode:window.__g.G.mode, t:r&&r.t, end:r&&r.end, tick:r&&r.tick }; });
  ok(s.mode==='scene'&&s.t>=s.end&&s.t>=s.tick,'a press mid-memory brings up the rest, box ticked, and does not leave yet',s);
  await E(()=>window.__g.step(30)); d=await drawn();
  ok(['ACRE ABOVE','A seat above the world. Keep your skills. Leave the rest behind.','I consent to a clean start.','His hand didn’t shake. That’s the part he remembers.'].every(t=>d.includes(t)),'the offer, word for word');
  await E(()=>{ window.__man=false; }); await p.keyboard.press('Enter'); await p.waitForTimeout(200); await E(()=>{ window.__man=true; });
  s=await E(()=>({ mode:window.__g.G.mode, mem:window.__g.G.mem })); ok(s.mode==='play'&&s.mem.offer,'and back to the cavern',s);
  s=await stone('walk'); ok(s.mode==='play','a fourth stone brings nothing more',s);
  // a save from before the memories: the stones it had reached count from now
  await E(()=>{ const sv=JSON.parse(localStorage.getItem('vesper-deep-v1')); delete sv.ways; delete sv.mem; sv.way='walk'; localStorage.setItem('vesper-deep-v1',JSON.stringify(sv)); });
  await E(()=>{ window.__man=false; }); await p.reload(); await p.waitForTimeout(1600); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
  if(await E(()=>window.__g.G.mode)==='title'){ await p.keyboard.press('Enter'); await p.waitForTimeout(400); }
  await E(()=>{ window.__man=true; window.__g.step(3); });
  s=await E(()=>({ mode:window.__g.G.mode, ways:Object.keys(window.__g.G.ways).sort() }));
  ok(s.ways.join()==='hollow,walk','an older save: it counts the start and the stone it rests at',s);
  s=await stone('walk'); ok(s.mode==='scene'&&s.id==='buyout','and owes the buyout, which comes at the next quiet stone',s);
  ok(errs.length===0,'no console errors',errs.slice(0,3));
  console.log(fail?'FAILED '+fail+' of '+(pass+fail):'ALL PASS '+pass); await b.close(); process.exit(fail?1:0);
})();
