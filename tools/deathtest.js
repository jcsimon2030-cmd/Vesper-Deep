// Dying and quitting at the worst moments, on the debug build: node tools/deathtest.js
// He comes back at the last stone he touched, on his feet, free to move; nothing he was doing when he fell carries through;
// the stone in the Cantor's room sleeps until he is freed, so no death or CONTINUE ever drops him back into that fight with the seal shut,
// and a stone at the head of the shaft keeps the walk back to him short;
// dying or quitting in either fight reopens the way out, and a CONTINUE after the boss keeps the exit open.
const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:960,height:540} });
  const errs=[]; p.on('pageerror',e=>errs.push(e.stack.slice(0,300))); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  let pass=0, fail=0; const ok=(c,msg,x)=>{ if(c) pass++; else fail++; console.log((c?'PASS ':'FAIL ')+msg+(x!==undefined?'  '+JSON.stringify(x).slice(0,300):'')); };
  const E=(f,a)=>p.evaluate(f,a);
  async function fresh(save){
    await p.goto('file://'+__dirname+'/../debug.html'); await E(s=>{ localStorage.clear(); if(s) localStorage.setItem('vesper-deep-v1', s); }, save||null); await p.reload(); await p.waitForTimeout(1300);
    await p.keyboard.press('Enter'); await p.waitForTimeout(1000); await E(()=>{ window.__man=true; window.__g.step(5); });
  }
  // shared helpers, run inside the page
  const H=`var g=window.__g,G=g.G,h=g.hero,T=g.T;
    function at(){ return {c:Math.floor((h.x+h.w/2)/T), r:Math.floor((h.y+h.h-1)/T), gr:h.onGround, dead:h.dead}; }
    function inside(){ for(var c=Math.floor(h.x/T);c<=Math.floor((h.x+h.w-1)/T);c++) for(var r=Math.floor(h.y/T);r<=Math.floor((h.y+h.h-1)/T);r++) if(g.solid(c,r)) return true; return false; }
    function let_go(){ ['jump','dash','attack','heavy','down','up','left','right','focus','claw'].forEach(function(k){ g.act(k,false); }); }
    function die(){ h.invuln=0; h.hp=0; h.dead=true; G.deadT=0; let_go(); }
    function back(){ for(var i=0;i<260&&(h.dead||G.fade>0.05);i++) g.step(1); g.step(20); }
    function moves(){ var x0=h.x; g.act('right',true); g.step(30); g.act('right',false); var x1=h.x; g.act('left',true); g.step(30); g.act('left',false); return Math.abs(x1-x0)>20||Math.abs(h.x-x1)>20; }
    function put(c,r){ h.x=(c+0.5)*T-h.w/2; h.y=r*T-h.h; h.vx=h.vy=0; }
    function cantorFight(){ G.way='shaft'; h.invuln=1e9; put(150,45); for(var i=0;i<30&&!G.cfight;i++) g.step(1); return G.cfight; }
    function sovFight(){ G.way='walk'; h.invuln=1e9; g.setGate('seal',true); g.L.gates.seal.perm=true; G.sealOpen=true; put(140,59); for(var i=0;i<200&&!G.fight;i++) g.step(1); return G.fight; }`;
  const run=(body,arg)=>E(new Function('arg',H+body),arg);
  await fresh(); let s0;
  // back at each stone, on his feet, free to move
  for(const way of ['hollow','shaft','vault','walk']){
    const s=await run(`G.way=arg; put(60,40); g.enemies.length=0; die(); back(); var a=at(); return {back:a, inside:inside(), moves:moves()};`, way);
    ok(!s.back.dead&&s.back.gr&&!s.inside&&s.moves,'fell with the '+way+' stone last touched: back there on his feet, and he can move',s);
  }
  s0=await run(`G.way='shaft'; put(108,21); g.enemies.length=0; g.act('right',true); g.step(40); g.act('right',false); return {way:G.way, c:at().c};`);
  ok(s0.way==='vault','walking out of the top of the shaft takes the stone at its head',s0);
  // nothing he was doing carries through
  const moves=[['a dash',"g.act('dash',true); g.step(1); g.act('dash',false); g.step(3);"],['a heavy swing',"g.act('heavy',true); g.step(6);"],
    ['a plunge',"g.act('jump',true); g.step(10); g.act('down',true); g.act('attack',true); g.step(1); g.act('attack',false); g.step(4);"],
    ['a claw throw',"put(60,40); g.act('up',true); g.act('claw',true); g.step(1); g.act('claw',false); g.step(6);"],['a wall slide',"put(98,22); h.vy=4; g.act('left',true); g.step(10);"]];
  for(const [name,code] of moves){
    const s=await run(`let_go(); G.way='hollow'; g.respawn(); g.step(100); h.invuln=0; g.enemies.length=0; eval(arg); die(); back();
      var st={dashT:h.dashT, atk:!!h.atk, claw:!!h.claw, zip:!!h.zip, wall:h.wall, plunge:h.plunge, lock:h.lock, vx:h.vx, gr:h.onGround};
      var y0=h.y; g.act('jump',true); g.step(10); g.act('jump',false); st.jumps=y0-h.y>40; g.step(60); st.moves=moves(); return st;`, code);
    ok(!s.dashT&&!s.atk&&!s.claw&&!s.zip&&!s.wall&&!s.plunge&&!s.lock&&!s.vx&&s.gr&&s.jumps&&s.moves,'fell in the middle of '+name+': nothing of it carries through, and he can run and jump',s);
  }
  // the Cantor: the stone in his room sleeps while he sings
  let s=await run(`var began=cantorFight(), shut=!g.L.gates.cseal.open; put(156,45); g.step(3); var way=G.way; die(); back(); var a=at(); g.step(60);
    return {began:began, shut:shut, way:way, back:a, cfight:G.cfight, open:g.L.gates.cseal.open, inside:inside(), moves:moves()};`);
  ok(s.began&&s.shut,'the Cantor fight starts and the seal closes',s);
  ok(s.way==='shaft','running over the stone in his room mid-fight does not make it his stone',s.way);
  ok(s.back.c<110&&!s.cfight&&s.open&&!s.inside&&s.moves,'falling to the Cantor puts him back at the shaft, out of the fight, with the seal open',s);
  s=await run(`var c=g.enemies.filter(function(e){return e.type==='cantor';})[0]; return c?{state:c.state,hp:c.hp}:null;`);
  ok(s&&s.state==='wait','the Cantor is back to waiting, at full song',s);
  // quitting mid-Cantor, even from a save that claimed the stone before it slept
  await fresh();
  let save=await run(`cantorFight(); put(156,45); g.step(3); G.way='reliquary'; g.writeSave(); return localStorage.getItem('vesper-deep-v1');`);
  await fresh(save);
  s=await run(`g.step(40); return {back:at(), way:G.way, cfight:G.cfight, open:g.L.gates.cseal.open, inside:inside(), moves:moves()};`);
  ok(s.way==='vault'&&s.back.c>=109&&s.back.c<=112&&s.back.r===20&&!s.cfight&&s.open&&s.moves,'a save made in his room while he sang continues at the head of the shaft, not in the fight',s);
  // once he is freed, his room is a resting place
  await fresh();
  save=await run(`var c=g.enemies.filter(function(e){return e.type==='cantor';})[0]; G.freed[c.sid]=1; G.freedN++; g.writeSave(); return localStorage.getItem('vesper-deep-v1');`);
  await fresh(save);
  s=await run(`put(156,45); g.step(10); var way=G.way; g.writeSave(); return {way:way, cfight:G.cfight};`);
  ok(s.way==='reliquary'&&!s.cfight,'after he is freed, the stone in his room wakes and takes',s);
  save=await E(()=>localStorage.getItem('vesper-deep-v1')); await fresh(save);
  s=await run(`g.step(40); var c=g.enemies.filter(function(e){return e.type==='cantor';})[0]; return {back:at(), cfight:G.cfight, cantor:c&&c.state, open:g.L.gates.cseal.open, moves:moves()};`);
  ok(s.back.c>150&&!s.cfight&&s.cantor==='rest'&&s.open&&s.moves,'CONTINUE there: he wakes in the quiet room, and the way up is open',s);
  // the Sovereign
  await fresh();
  s=await run(`var began=sovFight(), shut=!g.L.gates.seal.open&&!g.L.gates.exit.open; die(); back();
    return {began:began, shut:shut, back:at(), fight:G.fight, seal:g.L.gates.seal.open, exit:g.L.gates.exit.open, boss:g.boss&&{hp:g.boss.hp,dead:g.boss.dead}, inside:inside(), moves:moves()};`);
  ok(s.began&&s.shut,'the Sovereign fight starts and shuts both ways',s);
  ok(!s.fight&&s.seal&&!s.exit&&s.boss&&!s.boss.dead&&!s.inside&&s.moves,'falling to the Sovereign: back at the walk, the seal he rang stays open, the exit stays shut',s);
  await fresh();
  save=await run(`sovFight(); g.writeSave(); return localStorage.getItem('vesper-deep-v1');`);
  await fresh(save);
  s=await run(`g.step(40); return {back:at(), fight:G.fight, seal:g.L.gates.seal.open, exit:g.L.gates.exit.open, moves:moves()};`);
  ok(!s.fight&&s.seal&&!s.exit&&s.moves,'quitting mid-Sovereign: CONTINUE outside the fight, seal open',s);
  await fresh();
  save=await run(`G.bossDead=true; G.way='walk'; g.writeSave(); return localStorage.getItem('vesper-deep-v1');`);
  await fresh(save);
  s=await run(`g.step(40); return {fight:G.fight, seal:g.L.gates.seal.open, exit:g.L.gates.exit.open, dead:g.boss&&g.boss.dead, moves:moves()};`);
  ok(!s.fight&&s.seal&&s.exit&&s.dead&&s.moves,'CONTINUE after the boss: he stays gone, and both ways stay open',s);
  ok(errs.length===0,'no console errors',errs.slice(0,3));
  console.log(fail?'FAILED '+fail+' of '+(pass+fail):'ALL PASS '+pass); await b.close(); process.exit(fail?1:0);
})();
