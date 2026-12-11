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
  const phases=[['sleep','intro','hover','diveMove','diveTell','dive','shockMove','shockTell','grounded','stalMove','stalTell','wait'],
    ['rage','dive','barrMove','barrTell','slamTrack','slamTell','slamFall','stuck','fell','dying']];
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
        check(drawn&&n>420&&n<30000,st+' phase '+(idx+1)+' renders painted pixels at tick '+time);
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
  __g.step(190);
  check(b.dead&&G.bossDead&&L.gates.exit.open,'defeat still opens the level exit');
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
