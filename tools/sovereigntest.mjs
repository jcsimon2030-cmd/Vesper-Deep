// Build debug.html first (python tools/build.py --debug), then run with Playwright Chromium.
// Test staging loads real painted parts and goes through the normal arena, combat, and rendering functions.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const hook = `
window.__sovReady = () => !!SOV_IMG && !!SOV_ROSE;
window.__sovTest = function(){
  const checks=[];
  const check=(pass,label)=>checks.push({pass:!!pass,label});
  const h=hero, b=boss;
  check(SOV_IMG.naturalWidth>0&&SOV_ROSE.width===SOV_IMG.naturalWidth,'both phase textures decoded');
  check(Object.keys(SOV_META).length===8 && Object.values(SOV_META).every(([x,y,w,h])=>x>=0&&y>=0&&w>0&&h>0&&x+w<=SOV_IMG.naturalWidth&&y+h<=SOV_IMG.naturalHeight),'all eight atlas regions are in bounds');
  check((()=>{const a=mk(SOV_IMG.naturalWidth,SOV_IMG.naturalHeight),c=a.getContext('2d');c.drawImage(SOV_IMG,0,0);return c.getImageData(0,0,1,1).data[3]===0;})(),'atlas retains transparent padding');
  const phases=[['sleep','intro','hover','diveMove','diveTell','dive','shockMove','shockTell','grounded','rakeMove','rakeTell','rakeHit','rakeRest','stalMove','stalTell','wait'],
    ['rage','dive','pillarMove','pillarTell','pillarHit','pillarRest','lanceMove','lanceTell','lanceRest','barrMove','barrTell','slamTrack','slamTell','slamFall','stuck','fell','dying']];
  const c=mk(512,360),paint=c.getContext('2d'),results=[];
  for(const [idx,states] of phases.entries()){
    for(const st of states){
      const pb={...b,x:ARENA.cx,y:FLOOR_Y-255,state:st,t:18,phase:idx+1,wing:3,dir:1};
      let sample=[];
      for(const time of [18,24,30]){
        pb.t=time; pb.wing+=0.85; pb.dir=time===24?-1:1;
        const save=ctx; ctx=paint; paint.clearRect(0,0,512,360);
        paint.save(); paint.translate(256,167);
        const drawn=drawSovereignBody(pb,3+time/60);
        const alpha=paint.getImageData(0,0,512,360).data;
        let n=0; for(let i=3;i<alpha.length;i+=4) if(alpha[i]>96)n++;
        paint.restore();ctx=save; sample.push(n);
        check(drawn&&n>420&&n<48000,st+' phase '+(idx+1)+' renders painted pixels at tick '+time);
      }
      results.push([st,...sample]);
    }
  }
  const start = (phase,grip)=>{
    enemies=[];shots=[];rocks=[];waves=[];G.mode='play';G.fight=true;G.freeze=0;G.hitstop=0;
    Object.assign(h,{x:ARENA.cx-h.w/2,y:FLOOR_Y-h.h,ox:ARENA.cx-h.w/2,oy:FLOOR_Y-h.h,hp:99,maxHp:99,
      ward:3,wardT:0,invuln:0,guardT:0,gbreak:0,dashT:0,passT:0,face:-1,vx:0,vy:0,knockVX:0,lock:0,
      dead:false,onGround:true,atk:null,atkBuf:0,heavyBuf:0,focusT:0,root:0});
    held.guard=false;
    Object.assign(b,{phase,t:(phase===1?44:30)-1,side:-1,second:false,grip,gripT:0,wing:0,glow:0,
      state:'diveTell',hp:phase===1?44:20,shown:phase===1?44:20,pat:0,inv:false,dead:false,x:ARENA.x0+90,y:FLOOR_Y-300});
  };
  const parry=(phase,grip)=>{
    start(phase,grip);
    const pre=G.parries||0;
    let sawDive=false, guard=false;
    __g.step(1);
    for(let i=0;i<100;i++){
      if(b.state==='dive'){
        sawDive=true;
        const d=(b.t+1)/(phase===2?60:78), o=1-d;
        const x=o*o*b.sx+2*o*d*b.pxT+d*d*b.ex;
        const y=o*o*b.sy+2*o*d*b.cy2+d*d*b.ey;
        if(!guard&&overlap({x:x-40,y:y-66,w:80,h:124},heroHurt())){ __g.act('guard',true); guard=true; }
      }
      __g.step(1);
      if((G.parries||0)>pre||h.hp<99) break;
    }
    __g.act('guard',false);
    return {sawDive,guard,parried:(G.parries||0)>pre,hp:h.hp,grip:b.grip,state:b.state};
  };
  const a=parry(1,0);
  check(a.sawDive&&a.guard&&a.parried&&a.hp===99&&a.grip===5,'normal Guard turns first live dive');
  const z=parry(2,a.grip);
  check(z.sawDive&&z.guard&&z.parried&&z.hp===99&&z.state==='fell','second timed Guard drops boss in phase 2');
  let tries=0;
  while(b.y<FLOOR_Y-b.h/2 && tries++<45) __g.step(1);
  Object.assign(h,{x:b.x+26-h.w/2,ox:b.x+26-h.w/2,face:-1,onGround:true,atk:null,atkBuf:0,lock:0,root:0});
  b.hp=1;
  __g.act('attack',true);__g.step(1);__g.act('attack',false);
  for(let i=0;i<18&&b.hp>0;i++)__g.step(1);
  check(b.hp<=0&&b.state==='dying','ordinary attack damages exposed boss and starts defeat');
  const birdsSeen=new Set();
  for(let i=0;i<260;i++){
    __g.step(1);
    flown.forEach(f=>birdsSeen.add(f.ph));
  }
  check(b.dead&&G.bossDead&&L.gates.exit.open,'defeat and rescue still open the level exit');

  check(G.birdsN===3 && G.freedN===0 && G.birdTot===11,'boss rescue counts 3 living birds separately from people');
  check(SOV_CAGES.every(x=>G.birds[x.id]) && birdsSeen.size===3,'three distinct rescued bird IDs and three flight animations');
  check(birdsSeen.size===3 && flown.every(f=>Math.abs(f.x-(ARENA.cx+SOV_CAGES[Math.round(f.ph/1.8)].dx))>5),'all three birds fly out of their own cage');
  const saved=loadSave();
  check(saved.bossDead && SOV_CAGES.every(c=>saved.birds[c.id]),'boss defeat and bird credit save together');
  const assertBirdSave = function(s,title){
    newGame(s);check(G.birdTot===11&&G.birdsN===3&&flown.length===0&&L.gates.exit.open,title);
  };
  assertBirdSave(saved,'a reload does not replay the rescue or duplicate birds');
  assertBirdSave({...saved,birds:{}},'older completed saves cannot get stuck below the new rescue total');

  // Rematch fixture. State prep is scripted; counters use normal gameplay input and live geometry.
  const H=hero,B=boss;
  function put(st,phase,dx=130){
    enemies=[];shots=[];waves=[];rocks=[];flown=[];
    G.mode='play';G.fight=true;G.freeze=0;G.hitstop=0;G.bossDead=false;
    setGate(L,'exit',false);setGate(L,'seal',false);
    ['guard','jump','right','left','attack','dash'].forEach(k=>__g.act(k,false));
    Object.assign(H,{x:ARENA.cx+dx-H.w/2,y:FLOOR_Y-H.h,ox:ARENA.cx+dx-H.w/2,oy:FLOOR_Y-H.h,hp:9,maxHp:9,dead:false,
      onGround:true,face:-1,invuln:0,guardT:0,ward:3,wardT:0,gbreak:0,lock:0,dashT:0,dashCD:0,vy:0,vx:0,knockVX:0,
      focusT:0,root:0,atk:null,atkBuf:0,heavyBuf:0,res:3,veil:true});
    Object.assign(B,{phase,state:st,x:ARENA.cx,y:FLOOR_Y-B.h/2,dir:1,t:0,hp:phase===1?44:22,maxHp:44,dead:false,
      inv:false,wing:0,glow:0,pat:0,side:0,second:false,grip:0,gripT:0,sovMark:null,sovAim:null,sovReturn:false});
    B.sovBox=sovRakeBox(B);B.sovLockX=ARENA.cx;B.sovBoxes=sovPillarBoxes(B);
  }
  const tick = n=>__g.step(n);
  put('rakeTell',1);
  tick(SOV_RAKE.tell-1);check(H.hp===9 && B.state==='rakeTell','rake warning does not hurt');
  tick(3);check(H.hp===8 && B.state==='rakeHit','rake hits a standing player inside its painted lane');
  put('rakeTell',1);
  tick(SOV_RAKE.tell-12);__g.act('jump',true);tick(26);__g.act('jump',false);
  check(H.hp===9 && B.state==='rakeRest','ordinary Jump clears the low rake and reveals a punishable recovery');
  put('rakeTell',1,-124);tick(SOV_RAKE.tell+6);
  check(H.hp===9,'rake does not hit the unmarked side');

  put('pillarTell',2,0);B.y=FLOOR_Y-253;
  tick(10);const locked=B.sovBoxes.map(x=>x.x).join(',');
  __g.act('right',true);tick(17);__g.act('right',false);tick(33);
  check(H.hp===9 && B.sovBoxes.map(x=>x.x).join(',')===locked,'walking into the gap escapes pillars which do not re-aim');
  put('pillarTell',2,0);B.y=FLOOR_Y-253;
  tick(SOV_PILLARS.tell-13);__g.act('guard',true);tick(33);__g.act('guard',false);
  check(H.hp===8 && B.state==='pillarRest','staying in a red column takes damage even with Ward raised');
  tick(29);check(B.y===FLOOR_Y-B.h/2&&sovereignPose(B).open===1,'pillar recovery descends and exposes the core within reach');

  put('lanceTell',2,208);B.y=FLOOR_Y-114;
  let marked=false, returned=false, guard=false;
  for(let i=0;i<152;i++){
    const s=shots.find(x=>x.kind==='sovereignLance');
    if(s){
      if(s.refl) returned=true;
      if(!s.refl&&!guard&&overlap({x:s.x+s.vx-s.r,y:s.y+s.vy-s.r,w:2*s.r,h:2*s.r},heroHurt())){
        __g.act('guard',true); guard=true;
      }
    }
    tick(1);marked=marked||!!B.sovAim;
    if(B.state==='fell')break;
  }
  __g.act('guard',false);
  check(marked&&guard&&returned&&H.hp===9&&B.hp===18&&B.state==='fell','normal Ward returns the live gold lance, cracks its core, and drops it');

  put('grounded',1,25);B.hp=23;
  __g.act('attack',true);tick(1);__g.act('attack',false);
  for(let i=0;i<30&&B.state!=='rage';i++)tick(1);
  check(B.hp===22 && B.phase===2 && B.state==='rage' && B.inv,'ordinary hit at half health commits exactly one protected molt');
  check(!shots.length&&!waves.length&&!rocks.length&&sovereignPose(B).molt<0.05,'halfway clears existing hazards before new shell opens');
  tick(107);
  check(B.phase===2 && !B.inv && sovereignPose(B).molt===1,'new armor silhouette persists and invulnerability ends on schedule');

  put('hover',1,-92); B.y=FLOOR_Y-235;
  H.invuln=99999;
  const rot1=new Set(),rot2=new Set();
  for(let i=0;i<1750;i++){ G.frame++;bossTick();shotsTick();rot1.add(B.state); }
  check(['dive','rakeHit','shockTell','stalTell'].every(s=>rot1.has(s)),'phase 1 rotation reaches all four attacks');
  B.hp=22;
  for(let i=0;i<2500;i++){ G.frame++;bossTick();shotsTick();rot2.add(B.state); }
  check(['rage','pillarHit','dive','lanceRest','slamFall','barrTell','stalTell'].every(s=>rot2.has(s)),'phase 2 rotation reaches new and inherited attacks');
  return {checks,results};
};`;

const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'vesper-sovereign-check-'));
let browser;
try {
  const built=fs.readFileSync(new URL('../debug.html',import.meta.url),'utf8');
  const file=path.join(tmp,'fixture.html');
  fs.writeFileSync(file,built.replace('\nboot();','\nboot();'+hook));
  const args=process.env.CHROMIUM_ARGS ? JSON.parse(process.env.CHROMIUM_ARGS):[];
  browser=await chromium.launch({args,executablePath:process.env.CHROMIUM_PATH||undefined,headless:true});
  const p=await browser.newPage({viewport:{width:960,height:540}});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{window.__man=true;});
  await p.goto(pathToFileURL(file).href);
  await p.waitForFunction(()=>window.__sovReady?.());
  const out=await p.evaluate(()=>{__g.startPlay(true);return __sovTest();});
  const fail=out.checks.filter(c=>!c.pass);
  console.log(JSON.stringify({passed:out.checks.length-fail.length,total:out.checks.length,errors,fail,poses:out.results.length}));
  assert.equal(fail.length,0);assert.equal(errors.length,0);
} finally {
  if(browser) await browser.close();
  fs.rmSync(tmp,{recursive:true,force:true});
}
