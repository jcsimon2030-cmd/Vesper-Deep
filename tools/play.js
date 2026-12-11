const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:1280,height:720} });
  const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  await p.goto('file://'+__dirname+'/../debug.html'); await p.waitForTimeout(1200);
  await p.evaluate(()=>{ try{localStorage.clear()}catch(e){} });
  await p.keyboard.press('Enter'); await p.waitForTimeout(600);
  const st=()=>p.evaluate(()=>{const g=window.__g,h=g.hero;return {x:+(h.x/48).toFixed(2),y:+((h.y+56)/48).toFixed(2),hp:h.hp,res:+h.res.toFixed(2),sh:g.G.shardCount,mode:g.G.mode,veil:h.veil,fight:g.G.fight,boss:g.boss.hp,bst:g.boss.state,en:g.enemies.length}});
  const tp=(c,r,extra)=>p.evaluate(a=>{const g=window.__g,h=g.hero;h.x=a[0]*48+10;h.y=a[1]*48-56;h.vx=h.vy=0;h.plunge=false;h.atk=null;g.cam.x=h.x-480;g.cam.y=h.y-300;if(a[2])eval(a[2]);},[c,r,extra]);
  const hold=async(k,ms)=>{await p.keyboard.down(k);await p.waitForTimeout(ms);await p.keyboard.up(k);};
  const log=async n=>console.log(n,JSON.stringify(await st()));
  await log('start');
  await hold('KeyD',1500); await log('ran right');
  await p.keyboard.down('Space'); await p.waitForTimeout(400); await p.keyboard.up('Space'); await p.waitForTimeout(500); await log('jumped');
  // combo on the first slime
  await tp(28,50); await p.waitForTimeout(200);
  for(let i=0;i<6;i++){ await p.keyboard.press('KeyX'); await p.waitForTimeout(170); } await log('combo near slime');
  // heavy slam on cracked floor
  await tp(26,50,'window.__g.hero.face=1;window.__g.hero.invuln=9999'); await p.waitForTimeout(200); await p.keyboard.press('KeyC'); await p.waitForTimeout(1500); await log('after slam at crack');
  console.log('crack tile now', await p.evaluate(()=>window.__g.L.grid[50*170+27]));
  // wall jump in shaft chute
  await tp(102,41); await p.waitForTimeout(300);
  await p.keyboard.down('KeyD'); await p.keyboard.down('Space'); await p.waitForTimeout(450); await p.keyboard.up('Space');
  for(let i=0;i<4;i++){ await p.waitForTimeout(120); await p.keyboard.down('Space'); await p.keyboard.up('KeyD'); await p.keyboard.down('KeyA'); await p.waitForTimeout(260); await p.keyboard.up('Space'); await p.waitForTimeout(120); await p.keyboard.down('Space'); await p.keyboard.up('KeyA'); await p.keyboard.down('KeyD'); await p.waitForTimeout(260); await p.keyboard.up('Space'); }
  await p.keyboard.up('KeyD'); await p.waitForTimeout(600); await log('after wall jumps (started y=41)');
  // bell + timed gate
  await tp(114.5,16,'window.__g.hero.face=1'); await p.waitForTimeout(300); await p.keyboard.press('KeyX'); await p.waitForTimeout(300);
  console.log('tg1 open', await p.evaluate(()=>window.__g.L.gates.tg1.open)); await p.waitForTimeout(5500); console.log('tg1 open after 5.8s', await p.evaluate(()=>window.__g.L.gates.tg1.open));
  // bridge bell
  await tp(128.2,21,'window.__g.hero.face=1'); await p.waitForTimeout(300); await p.keyboard.press('KeyX'); await p.waitForTimeout(300); console.log('bridge on', await p.evaluate(()=>window.__g.L.bridges.br1.on));
  await hold('KeyD',2600); await log('crossed bridge?');
  // tone puzzle: order 2,0,3,1 => cols 148,144,150,146
  for(const c of [148,144,150,146]){ await tp(c-0.9,21,'window.__g.hero.face=1'); await p.waitForTimeout(250); await p.keyboard.press('KeyX'); await p.waitForTimeout(450); }
  console.log('hymn gate open', await p.evaluate(()=>window.__g.L.gates.sq.open));
  await p.screenshot({path:__dirname+'/p_vault.png'});
  // relic
  // the Cantor keeps the Veil: drop into his room, see the fight start and the relic held, then let him go through the real kill path
  await tp(152.6,45,'window.__g.hero.invuln=99999'); await p.waitForTimeout(2500); console.log('cantor', JSON.stringify(await p.evaluate(()=>{const g=window.__g,e=g.enemies.find(o=>o.type==="cantor"); return {fight:g.G.cfight, st:e.state, seal:g.L.gates.cseal.open};})));
  await tp(143.6,45); await p.waitForTimeout(800); console.log('veil while he sings', await p.evaluate(()=>window.__g.hero.veil));
  await p.waitForTimeout(4000); const cs=new Set(); for(let i=0;i<24;i++){ cs.add(await p.evaluate(()=>window.__g.enemies.find(o=>o.type==="cantor").state)); await p.waitForTimeout(400); } console.log('cantor states seen', [...cs].join(','));
  await p.evaluate(()=>{const g=window.__g,e=g.enemies.find(o=>o.type==="cantor"); e.inv=false; g.gripBreak(e,true); g.hitEnemy(e,99,'heavy',g.hero.x);}); await p.waitForTimeout(3500);
  console.log('cantor after', JSON.stringify(await p.evaluate(()=>{const g=window.__g,e=g.enemies.find(o=>o.type==="cantor"); return {fight:g.G.cfight, st:e.state, seal:g.L.gates.cseal.open, freed:g.G.freedN};})));
  await tp(143.6,45); await p.waitForTimeout(3200); await log('relic');
  await p.screenshot({path:__dirname+'/p_reliq.png'});
  // veil dash through lattice at col 137 going west
  await tp(138.3,45,'window.__g.hero.face=-1'); await p.waitForTimeout(300); await p.keyboard.down('KeyA'); await p.keyboard.press('ShiftLeft'); await p.waitForTimeout(500); await p.keyboard.up('KeyA'); await log('after veil dash (from 138.3)');
  // great bell: light then heavy
  await tp(120.6,59,'window.__g.hero.face=1'); await p.waitForTimeout(300); await p.keyboard.press('KeyX'); await p.waitForTimeout(500); console.log('seal after light', await p.evaluate(()=>window.__g.L.gates.seal.open));
  await p.keyboard.press('KeyC'); await p.waitForTimeout(1300); console.log('seal after heavy', await p.evaluate(()=>window.__g.L.gates.seal.open));
  // boss
  await tp(131,59,'window.__g.hero.invuln=99999'); await p.waitForTimeout(3500); await log('boss intro'); await p.screenshot({path:__dirname+'/p_boss1.png'});
  await p.waitForTimeout(6000); await p.screenshot({path:__dirname+'/p_boss2.png'}); await log('boss mid');
  await p.evaluate(()=>{const g=window.__g; g.boss.hp=21;}); await p.waitForTimeout(5000); await p.screenshot({path:__dirname+'/p_boss3.png'}); await log('phase2');
  const seen=new Set(); for(let i=0;i<40;i++){ seen.add((await st()).bst); await p.waitForTimeout(500); } console.log('boss states seen', [...seen].join(','));
  await p.evaluate(()=>{const g=window.__g; g.boss.inv=false; g.boss.state='stuck'; g.boss.t=0; g.hitEnemy(g.boss,200,'heavy',0);}); await p.waitForTimeout(4500); await log('boss dead');
  await tp(162,59); await p.waitForTimeout(6500); await log('exit'); await p.screenshot({path:__dirname+'/p_win.png'});
  console.log('errs',JSON.stringify(errs.slice(0,8)),'fps',await p.evaluate(()=>Math.round(window.__g.G.fps)));
  await b.close();
})();
