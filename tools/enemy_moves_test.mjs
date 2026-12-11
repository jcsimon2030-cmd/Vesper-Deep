import fs from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
// From the repository root: python tools/build.py --debug
// Then: node tools/enemy_moves_test.mjs (install Playwright if needed).

const hook=`
window.__enemyMovesCheck=()=>{
 const checks=[];const ok=(q,n,d)=>{checks.push([!!q,n,d||null])};
 const originals=enemies.slice();
 var roots=Array.from(new Set(originals.map(e=>e.bird||(e.type==='slime'&&e.big?'big':e.type))));
 var F=49*T,Q=53*T;
 var roster={tender:e=>e.type==='slime'&&e.tall&&!e.big,big:e=>e.type==='slime'&&e.tall&&e.big,warden:e=>e.type==='sentinel',
  courier:e=>e.type==='spitter'&&e.ground,patrol:e=>e.bird==='patrol',ambusher:e=>e.bird==='ambusher',elite:e=>e.bird==='elite'};
 const clean=(nx,px,opts={})=>{
  G.mode='play';G.fight=false;G.freeze=0;G.bossDead=false;G.frame=100;G.seq=0;G.hits=0;
  enemies=[];shots=[];waves=[];rocks=[];
  L.grid.fill(AIR);
  for(let y=49;y<=52;y++)for(let x=31;x<=76;x++)L.grid[y*L.W+x]=ROCK;
  Object.assign(hero,{x:px-PW/2,ox:px-PW/2,y:F-PH,oy:F-PH,safeX:px-PW/2,safeY:F-PH,face:1,w:PW,h:PH,atk:null,invuln:0,hp:99,maxHp:99,dead:false,ward:3,wardT:0,guardT:0,gbreak:0,gward:0,passT:0,dashT:0,vx:0,vy:0,lock:0,onGround:true,knockVX:0,res:0});
  morrow.mode='off';
  Object.assign(cam,{x:Q-440,y:F-330});
  if(opts.poison)cam.x=Q-1600;
  var orig=originals.find(roster[nx]||(()=>false));
  if(!orig)return null;
  var e={...orig};
  var cy= opts.raise == null ? F-e.h : F-e.h-opts.raise;
  Object.assign(e,{x:Q-e.w/2,y:cy,hx:Q-e.w/2,hy:cy,vx:0,vy:0,kvx:0,dir:px>Q?1:-1,bx:0,bd:1,t:0,anim:0,ph:0,cool:0,retreatLock:0,stagger:0,onGround:opts.raise==null,dead:false,dying:false,flash:0,hitT:0,fi:null,fn:null,gt:47,rest:600});
  if(opts.state)e.state=opts.state;
  if(nx==='warden')e.guard=true;
  enemies.push(e);return e;
 };
 function t(n,projectiles=false){for(let i=0;i<n;i++){
   G.frame++;G.seq++;G.freeze=0;if(hero.invuln>0)hero.invuln--;
   enemiesTick();if(projectiles)shotsTick();
 }}
 function locate(e,ts,limit,proj=false){let n=0;while(e.state!==ts&&n<limit){t(1,proj);n++;}return n;}
 function camHere(cx=Q){cam.x=cx-440;cam.y=F-350;}
 function before(n){return Math.max(0,n-1);}
 var e=clean('tender',Q+82,{state:'patrol'});ok(!!e,'Tender is placed');
 t(1);ok(e.state==='tell'&&e.moveId==='lunge','Tender picks the leap');
 t(27);ok(e.state==='tell'&&hero.hp===99,'Tender tell has no damage before the leap');
 t(1);ok(e.state==='lunge','Tender commits after its tell');
 const tRec=locate(e,'recover',70);
 ok(e.state==='recover'&&tRec<=50,'Tender lands and opens',tRec);
 e=clean('big',Q+65,{state:'patrol'});
 t(1);ok(e.moveId==='stomp'&&e.state==='tell','Large Tender picks a distinct stomp');
 t(41);ok(waves.length===0,'Stomp wave cannot spawn early');
 t(1);ok(waves.length===2&&waves[0].dir===-waves[1].dir&&e.state==='recover','Stomp sends two floor waves and exposes recovery');
 var wave=waves[0];hero.x=wave.x+wave.dir*wave.sp-PW/2;hero.y=F-PH-40;shotsTick();ok(hero.hp===99,'Jump clears the stomp');
 e=clean('warden',Q+70,{state:'walk'});
 ok(e.guard&&hitEnemy(e,1,'fwd',heroCX())==='block','Warden still blocks early front light hits');
 t(1);ok(e.moveId==='bash'&&e.state==='tell','Close Warden chooses shield bash');
 t(ENEMY_MOVES.bash.tell-1);ok(e.state==='tell'&&!foeStrike(e),'Bash has a tell with no active hitbox');
 t(1);t(1);ok(!foeStrike(e),'Bash first stride is not a hit');
 hero.guardT=23;hero.face=-1;t(2);ok(hero.hp===99&&hero.ward===2,'Gold bash spends one ward but not HP');
 locate(e,'recover',14);
 ok(!e.guard&&e.state==='recover','Shield drops in recovery');
 ok(hitEnemy(e,1,'fwd',heroCX())==='hit','Front attack punishes the lowered shield');
 e=clean('warden',Q+113,{state:'walk'});
 t(1);ok(e.state==='tell'&&e.moveId==='slam','Midrange Warden selects guard-breaking downward slam');
 t(ENEMY_MOVES.slam.tell);hero.guardT=28;hero.face=-1;
 t(5);ok(hero.hp===98&&hero.ward===0,'Held ward breaks on red slam');
 ok(waves.length===1,'Slam leaves one jumpable floor wave');
 e=clean('warden',Q+111,{state:'walk'});
 t(1);t(ENEMY_MOVES.slam.tell);hero.guardT=1;hero.face=-1;
 t(5);ok(hero.hp===99&&e.state==='stagger'&&!e.guard&&waves.length===0,'Timed parry interrupts slam before floor wave');
 const swoops=[];
 for(const [type,alt,offset] of [['patrol',109,92],['ambusher',188,83]]){
  e=clean(type,Q+offset,{state:'hang',raise:alt});
  t(1);ok(e.state==='tell',type+' sees visible target');let m=birdSwoopMove(e);
  t(m.lock);const aim=e.aimX;hero.x+=95;
  t(m.tell-m.lock);ok(e.state==='dive'&&Math.abs((e.pxT+e.w/2)-aim)<0.01,type+' keeps its marked target');
  const first=m.first,dur=locate(e,'landOpen',60);
  ok(e.state==='landOpen'&&!birdCanHit(e)&&hero.hp===99,type+' misses dodge and opens low',dur);
  ok(Math.abs(e.y+e.h/2-F)<156,type+' opening is within jump height');
  swoops.push([m.tell,dur,Math.round(e.y)]);
  ok(hitEnemy(e,1,'up',heroCX())==='hit',type+' can be hit during opening');
 }
 ok(swoops[0][0]!==swoops[1][0]&&swoops[0][1]!==swoops[1][1],'Patrol and ambusher are different attack patterns');
 for(const [type,alt,offset] of [['patrol',109,92],['ambusher',188,83]]){
   e=clean(type,Q+offset,{state:'hang',raise:alt});
   t(1);let m=birdSwoopMove(e);t(m.tell+m.last);
   ok(hero.hp<99,type+' hits when you stand on its marked target');
   ok(G.hits===1,type+' pass cannot repeatedly drain HP');
 }
 e=clean('warden',Q+70,{state:'walk'});t(1);t(ENEMY_MOVES.bash.tell);
 var slips0=G.slips||0;hero.dashT=10;hero.dashDir=-1;t(4);
 ok(hero.hp===99&&hero.dashT>0&&G.slips===slips0+1,'Dash through an active bash prevents HP loss and counts the dodge');

 e=clean('elite',Q+172,{raise:106,state:'idle',poison:true});t(120);
 ok(shots.length===0&&e.state==='idle','Elite cannot begin an offscreen volley');
 camHere();t(1);ok(e.state==='charge','Visible elite starts charging');
 t(ENEMY_MOVES.volley.lock);const lock=e.aimX;hero.x+=48;
 t(ENEMY_MOVES.volley.tell-ENEMY_MOVES.volley.lock);
 ok(e.aimX===lock&&shots.length===3&&new Set(shots.map(x=>Math.round(x.vy*100))).size===3,'Elite fires three distinct locked lanes');
 ok(e.state==='cool', 'Elite has a punishable recovery');
 e=clean('courier',Q+60,{state:'idle'});t(1);
 ok(e.state==='retreat','Courier backsteps on a close approach');t(16);ok(e.x<Q-e.w/2-10,'Courier makes visible ground retreat');
 e=clean('courier',Q+165,{state:'idle'});t(1);ok(e.state==='charge','Courier presents a unique single-shot tell');
 t(ENEMY_MOVES.bolt.lock);var ax=e.aimX;hero.x+=60;
 t(ENEMY_MOVES.bolt.tell-ENEMY_MOVES.bolt.lock);
 ok(shots.length===1&&e.aimX===ax&&e.state==='cool','Courier fires one shot down the locked lane');
 if(shots[0]){
  // Match a visible intercept in the open practice lane to test parry and return.
  const s=shots[0],hp=e.hp;
  hero.x=ax-PW/2;hero.y=e.y+e.h-67;hero.face=-1;hero.guardT=1;s.x=heroCX()-24;s.y=heroCY();s.vx=4.3;s.vy=0;shotsTick();
  ok(s.refl&&s.vx<0,'Timed guard reflects the Courier bolt back toward it');
  t(30,true);ok(e.hp<hp||e.dying,'Reflected bolt hurts its shooter');
 }
 e=clean('courier',Q+150,{state:'idle'});t(1);t(ENEMY_MOVES.bolt.lock);
 for(let yy=45;yy<49;yy++)L.grid[yy*L.W+Math.floor((Q+94)/T)] = ROCK;
 t(ENEMY_MOVES.bolt.tell-ENEMY_MOVES.bolt.lock);
 ok(shots.length===0&&e.state==='cool','Breaking line of sight cancels the volley');
 var f=clean('tender',Q+125,{state:'tell'}),g={...f,x:f.x-30,state:'patrol',t:0,onGround:true,moveId:'lunge'};enemies.push(g);t(1);
 ok(g.state==='patrol'&&f.state==='tell','Nearby enemies avoid starting stacked windups');
 // Restore the actual map before testing the level finale's engine path.
 L.grid.set(window.__mapBase);
 enemies=[];shots=[];rocks=[];waves=[];
 Object.assign(hero,{x:ARENA.cx+130,y:FLOOR_Y-PH,hp:99,maxHp:99,invuln:999999,dead:false});
 G.fight=true;G.freeze=0;Object.assign(boss,{state:'hover',t:0,phase:1,hp:44,maxHp:44,pat:0,side:0,second:false,inv:false,dead:false,x:ARENA.cx,y:FLOOR_Y-250,glow:0,wing:0});
 const p1=new Set();
 for(let i=0;i<2200;i++){G.frame++;G.freeze=0;bossTick();shotsTick();p1.add(boss.state);}
 ok(['dive','shockTell','grounded','stalTell'].every(x=>p1.has(x)),'Sovereign phase one reaches dive, wave, recovery and ceiling drop',Array.from(p1));
 boss.hp=20;var p2=new Set();
 for(let i=0;i<2300;i++){G.frame++;G.freeze=0;bossTick();shotsTick();p2.add(boss.state);}
 ok(['rage','barrTell','dive','slamFall','stuck'].every(x=>p2.has(x)),'Sovereign phase two reaches barrage and punishable crash',Array.from(p2));
 // Put the player on the real arena floor. Let the boss run an actual
 // phase-one and phase-two dive; press the regular Guard input just before
 // the next live contact. Never call hurtHero or bossParried from this test.
 function duelStart(phase, grip){
   shots=[];rocks=[];waves=[];G.freeze=0;G.mode='play';G.fight=true;
   held.guard=false;held.left=false;held.right=false;pressed.dash=false;pressed.attack=false;pressed.heavy=false;
   Object.assign(hero,{x:ARENA.cx-PW/2,ox:ARENA.cx-PW/2,y:FLOOR_Y-PH,oy:FLOOR_Y-PH,hp:99,maxHp:99,ward:3,wardT:0,invuln:0,guardT:0,gbreak:0,
     dashT:0,passT:0,face:-1,vx:0,vy:0,knockVX:0,lock:0,dead:false,onGround:true,atk:null,atkBuf:0,heavyBuf:0,focusT:0,root:0});
   Object.assign(boss,{x:ARENA.x0+90,y:FLOOR_Y-300,state:'diveTell',side:-1,t:(phase===1?44:30)-1,
     phase,hp:phase===1?44:20,pat:0,inv:false,dead:false,grip,gripT:0,second:false});
 }
 function realParry(phase,grip){
   duelStart(phase,grip);const pre=G.parries||0;let sawDive=false,pressedWard=false;
   __g.step(1);
   for(let i=0;i<100;i++){
     if(boss.state==='dive'){
       sawDive=true;const d=(boss.t+1)/(phase===2?60:78), o=1-d;
       const nx=o*o*boss.sx+2*o*d*boss.pxT+d*d*boss.ex, ny=o*o*boss.sy+2*o*d*boss.cy2+d*d*boss.ey;
       const hb=heroHurt(), next={x:nx-40,y:ny-66,w:80,h:124};
       if(!pressedWard&&overlap(next,hb)){ __g.act('guard',true); pressedWard=true; }
     }
     __g.step(1);
     if((G.parries||0)>pre || hero.hp<99)break;
   }
   __g.act('guard',false);
   return {sawDive,pressedWard,parried:(G.parries||0)>pre,hp:hero.hp,grip:boss.grip,state:boss.state};
 }
 const one=realParry(1,0), two=realParry(2,one.grip);
 ok(one.sawDive&&one.pressedWard&&one.parried&&one.hp===99&&one.grip===5,'Player input parries the live phase-one dive',one);
 ok(two.sawDive&&two.pressedWard&&two.parried&&two.hp===99&&two.state==='fell','Second live dive parry topples the Sovereign',two);
 const h0=boss.hp;
 let tries=0;
 while(boss.y<FLOOR_Y-boss.h/2 && tries++<45)__g.step(1);
 Object.assign(hero,{x:boss.x+26-PW/2,ox:boss.x+26-PW/2,face:-1,onGround:true,atk:null,atkBuf:0,lock:0,root:0});
 for(let k=0;k<17&&boss.hp===h0;k++){
    if(k===0)__g.act('attack',true);
    __g.step(1);
    if(k===0)__g.act('attack',false);
 }
 ok(boss.hp<h0,'A normal player attack punishes the downed finale',[h0,boss.hp,boss.state]);
 duelStart(2,0);const free=G.parries||0;
 Object.assign(boss,{state:'hover',x:heroCX()+3,y:heroCY(),t:0});
 __g.act('guard',true);__g.step(1);__g.act('guard',false);
 ok((G.parries||0)===free&&boss.grip===0&&hero.hp===99,'Hover overlap is neither damage nor a free parry');
 return {checks,roster:roots,n:originals.length,swoops};
};`;
const temp = fs.mkdtempSync(join(tmpdir(),'vesper-enemy-moves-'));
let b;
try {
  const file=join(temp,'fixture.html');
  const exe=process.env.CHROMIUM_PATH;
  const args=process.env.CHROMIUM_ARGS ? JSON.parse(process.env.CHROMIUM_ARGS) : [];
  b=await chromium.launch({ ...(exe ? {executablePath:exe} : {}), args, headless:true });
  const p=await b.newPage({viewport:{width:960,height:540}}),errs=[];
  p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>window.__man=true);
  const built=fs.readFileSync(new URL('../debug.html',import.meta.url),'utf8');
  fs.writeFileSync(file,built.replace('\nboot();','\nboot();'+hook));
  await p.goto(pathToFileURL(file).href);
  await p.waitForFunction(()=>window.__g);
  const out=await p.evaluate(()=>{__g.startPlay();window.__mapBase=__g.L.grid.slice();return window.__enemyMovesCheck()});
  const pass=out.checks.filter(x=>x[0]).length;
  console.log(JSON.stringify({pass,total:out.checks.length,roster:out.roster,activeLevelSpawns:out.n,swoops:out.swoops,fail:out.checks.filter(x=>!x[0]),errs},null,2));
  if(pass!==out.checks.length||errs.length)process.exitCode=1;
} finally {
  if(b)await b.close();
  fs.rmSync(temp,{recursive:true,force:true});
}
