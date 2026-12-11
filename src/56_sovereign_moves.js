// Sanctum finale: all lane geometry is shared by the warning, the strike, and damage.
var SOV_RAKE = { tell:46, hit:8, rest:66, width:286, height:34 };
var SOV_PILLARS = { tell:43, hit:9, rest:68, stride:176, width:62 };
var SOV_LANCE = { tell:51, rest:98, speed:8.1 };
var SOV_CAGES = [
  { id:'sanctum-bird-west', dx:-221, dy:114, away:-1, at:11 },
  { id:'sanctum-bird-centre', dx:0, dy:90, away:1, at:27 },
  { id:'sanctum-bird-east', dx:221, dy:114, away:1, at:45 }
];
function sovCagePoint(c){ return [ARENA.cx+c.dx,FLOOR_Y-c.dy]; }
function sovCreditBirds(){
  SOV_CAGES.forEach(function(c){ if(!G.birds[c.id]){ G.birds[c.id]=1; G.birdsN++; } });
  G.birdsShown=G.birdsN;
}
function sovRakeBox(b){
  var x=clamp(b.x+b.dir*18,ARENA.x0+20,ARENA.x1-20);
  var edge=clamp(x+b.dir*SOV_RAKE.width,ARENA.x0+20,ARENA.x1-20);
  return { x:Math.min(x,edge), y:FLOOR_Y-SOV_RAKE.height, w:Math.abs(edge-x), h:SOV_RAKE.height };
}
function sovPillarBoxes(b){
  var half=SOV_PILLARS.width/2, x=b.sovLockX;
  return [-1,0,1].map(function(j){
    return { x:x+j*SOV_PILLARS.stride-half, y:ARENA.y0+30, w:SOV_PILLARS.width, h:FLOOR_Y-ARENA.y0-30 };
  });
}
function sovMoveTick(b,hx){
  var h=hero, q, p, d, x, y;
  switch(b.state){
    case 'rakeMove':
      if(b.sovMark==null) b.sovMark=clamp(hx+(hx<ARENA.cx?165:-165),ARENA.x0+112,ARENA.x1-112);
      if(bossFly(b.sovMark,FLOOR_Y-b.h/2,9)||b.t>=88){
        b.y=FLOOR_Y-b.h/2; b.dir=hx>=b.x?1:-1;
        b.sovBox=sovRakeBox(b);b.state='rakeTell';b.t=0; sfx('tell',0.7);
      }
      return true;
    case 'rakeTell':
      q=b.sovBox;
      if(b.t===SOV_RAKE.tell-11) glint(b.x+b.dir*32,FLOOR_Y-49,false);
      if(b.t>=SOV_RAKE.tell){
        b.state='rakeHit';b.t=0;sfx('swing',1);shake(5,b.dir,0);
        for(var j=0;j<7;j++)dust(q.x+q.w*(j+0.5)/7,FLOOR_Y,3,b.dir);
      }
      return true;
    case 'rakeHit':
      q=b.sovBox;
      if(overlap(q,heroHurt())) hurtHero(1,b.x,false,b);
      if(b.state==='rakeHit'&&b.t>=SOV_RAKE.hit){ b.state='rakeRest';b.t=0; }
      return true;
    case 'rakeRest':
      if(b.t>=SOV_RAKE.rest){ b.state='hover';b.t=0; }
      return true;
    case 'pillarMove':
      if(bossFly(ARENA.cx,FLOOR_Y-253,8)||b.t>84){
        b.sovLockX=clamp(hx,ARENA.x0+222,ARENA.x1-222);
        b.sovBoxes=sovPillarBoxes(b);b.state='pillarTell';b.t=0;sfx('tell',0.9);
      }
      return true;
    case 'pillarTell':
      if(b.t===SOV_PILLARS.tell-13) glint(b.x,b.y-8,true);
      if(b.t>=SOV_PILLARS.tell){
        b.state='pillarHit';b.t=0;sfx('shatter');shake(9,0,1);
        b.sovBoxes.forEach(function(box){ burst(box.x+box.w/2,FLOOR_Y-8,9,'#ff8aaf',6,'shard',32,4); });
      }
      return true;
    case 'pillarHit':
      if(b.sovBoxes.some(function(box){ return overlap(box,heroHurt()); })) hurtHero(1,b.x,true,b);
      if(b.t>=SOV_PILLARS.hit){ b.state='pillarRest';b.t=0; }
      return true;
    case 'pillarRest':
      if(b.t<24){ b.y=Math.min(FLOOR_Y-b.h/2,b.y+11); }
      if(b.t>=SOV_PILLARS.rest){ b.state='hover';b.t=0; }
      return true;
    case 'lanceMove':
      if(b.sovMark==null)b.sovMark=clamp(hx+(hx<ARENA.cx?245:-245),ARENA.x0+140,ARENA.x1-140);
      if(bossFly(b.sovMark,FLOOR_Y-114,8)||b.t>90){
        b.state='lanceTell';b.t=0; b.dir=hx>b.x?1:-1;
        b.sovAim=null;sfx('tell',0.55);
      }
      return true;
    case 'lanceTell':
      if(!b.sovAim){ b.sovAim=[hx,heroCY()]; }
      if(b.t===SOV_LANCE.tell-14) glint(b.x,b.y-7,false);
      if(b.t>=SOV_LANCE.tell){
        x=b.x;y=b.y; p=b.sovAim; d=dist(x,y,p[0],p[1])||1;
        shots.push({ x:x, y:y, vx:(p[0]-x)/d*SOV_LANCE.speed, vy:(p[1]-y)/d*SOV_LANCE.speed,
          r:12, owner:b, kind:'sovereignLance', refl:false, life:185 });
        b.state='lanceRest';b.t=0; b.sovReturn=false;sfx('shoot',1);ring(x,y,65,'rgba(255,222,155,.85)',18);
      }
      return true;
    case 'lanceRest':
      // Hold perfectly still to give a returned shot a fair line to the core.
      if(b.sovReturn && b.t>=35 || b.t>=SOV_LANCE.rest){ b.state='hover';b.t=0; }
      return true;
    default: return false;
  }
}
function sovRescueTick(b){
  if(b.t===1){ sfx('solve');banner('The lattice lets go','Listen. They’re alive.',140); }
  SOV_CAGES.forEach(function(c,i){
    if(b.t!==c.at)return;
    var p=sovCagePoint(c);
    sfx('shatter');sfx('chirp',i*2); ring(p[0],p[1],90,'rgba(255,219,149,.92)',33);
    burst(p[0],p[1],23,'#d7b9ff',7,'shard',49,6);
    flown.push({x:p[0],y:p[1]+16,t:FLOWN_T-13,dir:c.away,vx:c.away*0.95,vy:-0.7,ph:i*1.8});
  });
  if(b.t>=112){
    sovCreditBirds();G.birdsPulse=84;
    b.dead=true;G.bossDead=true;G.fight=false;
    setGate(L,'seal',true);setGate(L,'exit',true);
    hero.hp=hero.maxHp;
    banner('Three birds freed','The Sanctum exit stands open',290);
    writeSave();
  }
}
function drawSovCages(t){
  if(!boss||G.bossDead)return;
  SOV_CAGES.forEach(function(c,i){
    if(boss.state==='rescue' && boss.t>=c.at)return;
    var p=sovCagePoint(c), x=p[0],y=p[1], a=0.76+0.18*Math.sin(t*4+i);
    ctx.save();
    ctx.globalAlpha=a;
    if(BIRDA)drawBirdImg('woodland',Math.floor(t*3+i)%2,x,y+19,i%2?1:-1,{sx:0.68,sy:0.68});
    poly([x,y-34,x+22,y-22,x+27,y+11,x+16,y+28,x-16,y+28,x-27,y+11,x-22,y-22],null,4);
    ctx.beginPath();
    ctx.moveTo(x,y-34);ctx.lineTo(x+22,y-22);ctx.lineTo(x+27,y+11);ctx.lineTo(x+16,y+28);
    ctx.lineTo(x-16,y+28);ctx.lineTo(x-27,y+11);ctx.lineTo(x-22,y-22);ctx.closePath();
    ctx.moveTo(x-9,y-29);ctx.lineTo(x-11,y+28);ctx.moveTo(x+9,y-29);ctx.lineTo(x+11,y+28);
    ctx.strokeStyle='#b894ed';ctx.lineWidth=2;ctx.stroke();
    ctx.restore(); glowAt('violet',x,y,84,0.25);
  });
}
function drawSovAttacks(t){
  var b=boss, st=b&&b.state;
  if(st!=='rakeTell'&&st!=='rakeHit'&&st!=='pillarTell'&&st!=='pillarHit'&&st!=='lanceTell')return;
  var i,z, boxes, warm=st.indexOf('rake')===0, live=/Hit$/.test(st), f=0.52+Math.sin(t*13)*0.17;
  ctx.save();
  if(st==='lanceTell'){
    if(b.sovAim){
      ctx.strokeStyle='rgba(255,225,159,'+f+')';ctx.lineWidth=3;ctx.setLineDash([12,10]);
      ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(b.sovAim[0],b.sovAim[1]);ctx.stroke();ctx.setLineDash([]);
      ctx.beginPath();ctx.arc(b.sovAim[0],b.sovAim[1],12,0,6.283);ctx.stroke();
    }
    ctx.restore();return;
  }
  boxes=warm?[b.sovBox]:b.sovBoxes;
  for(i=0;i<boxes.length;i++){
    z=boxes[i];
    ctx.fillStyle=warm?(live?'rgba(255,210,133,.70)':'rgba(255,196,106,.23)'):(live?'rgba(255,117,161,.57)':'rgba(255,103,151,.17)');
    ctx.fillRect(z.x,z.y,z.w,z.h);
    ctx.strokeStyle=warm?'rgba(255,233,178,'+(live?0.96:f)+')':'rgba(255,143,178,'+(live?0.95:f)+')';
    ctx.lineWidth=live?3:2;
    if(!live)ctx.setLineDash([8,7]); else ctx.setLineDash([]);
    ctx.strokeRect(z.x,z.y,z.w,z.h);
    if(live){
      ctx.globalAlpha=0.8;
      if(warm){
        var px=z.x+z.w*(b.dir>0?clamp(b.t/6,0,1):1-clamp(b.t/6,0,1));
        poly([z.x,z.y+z.h,px-7,z.y,px+18,z.y+9,z.x+z.w,z.y+z.h],'#ffedc7',0);
      }else{
        ctx.fillStyle='#fff0f5';ctx.fillRect(z.x+z.w*0.41,z.y,z.w*0.18,z.h);
      }
      ctx.globalAlpha=1;
    }
  }
  ctx.restore();
}
