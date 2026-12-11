// Painted Obsidian Sovereign, with articulated, overlapping sprite parts.
// Coordinates here are presentation only; bossTick and both combat boxes remain independent.
var SOV_META = @@SOVEREIGN@@, SOV_IMG = null, SOV_ROSE = null, SOV_BLEND = new WeakMap();
function loadSovereign(){
  var img = new Image();
  img.onload = function(){
    SOV_IMG = img;
    // Phase two shifts the crystal highlights to rose without re-tinting stone or moss.
    var c = mk(img.naturalWidth, img.naturalHeight), g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    var d = g.getImageData(0, 0, c.width, c.height), a = d.data;
    for(var i = 0; i < a.length; i += 4){
      var r = a[i], m = a[i+1], v = a[i+2];
      var f = clamp((v - m - 10) / 44, 0, 0.85) * clamp((v - 35) / 150, 0, 1);
      a[i] = lerp(r, Math.min(255, v * 1.14), f);
      a[i+1] = lerp(m, m * 0.61, f);
      a[i+2] = lerp(v, v * 0.76, f);
    }
    g.putImageData(d, 0, 0);
    SOV_ROSE = c;
  };
  img.src = '@@ART:sovereign@@';
}
function sovPart(img, id, x, y, w, h, anchorX, anchorY, rot, flip){
  var f = SOV_META[id];
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot || 0);
  if(flip) ctx.scale(-1, 1);
  ctx.drawImage(img, f[0], f[1], f[2], f[3], -w * anchorX, -h * anchorY, w, h);
  ctx.restore();
}
function sovEase(x){ x = clamp(x, 0, 1); return x*x*(3-2*x); }
function sovereignPose(b){
  // wing sweep, wingspan factor, rotating trunk, wrist offsets, core intensity, cable compression
  var p = { wing:-0.76, span:1, fan:0.22, tilt:0, lean:0, y:0, armX:54, armY:37,
    armDx:0, wrist:0, root:1, core:0.26, open:0, breakUp:0, head:0, molt:b.phase===2?1:0 };
  var u, k, dir = b.dir < 0 ? -1 : 1, tick = b.t;
  switch(b.state){
    case 'sleep':
      p.wing=1.14; p.fan=0.09; p.span=0.48; p.armX=34; p.armY=24; p.root=0.62; p.core=0; p.head=0.11; break;
    case 'intro':
      u=sovEase(tick/68); p.wing=lerp(0.82,-0.76,u); p.fan=lerp(0.09,0.22,u); p.span=lerp(0.43,1,u);
      p.armX=lerp(32,62,u); p.armY=lerp(25,38,u); p.root=lerp(0.62,1,u); p.core=lerp(0.06,0.48,u); break;
    case 'diveMove':
      p.tilt=0.12*dir; p.wing=-0.49; p.fan=0.16; p.span=0.85; p.armDx=15*dir; break;
    case 'diveTell':
      u=sovEase(tick/(b.second?20:b.phase===2?30:44)); p.wing=lerp(-0.72,-1.47,u); p.fan=lerp(0.2,0.17,u); p.span=lerp(0.92,1.03,u);
      p.tilt=-0.19*dir*u; p.armY=lerp(37,-27,u); p.armX=lerp(54,69,u); p.core=lerp(0.36,0.89,u); p.head=0.20*dir*u; break;
    case 'dive':
      u=clamp(tick/(b.phase===2?60:78),0,1); k=Math.sin(Math.PI*u);
      p.wing=lerp(-1.43,-0.99,sovEase(tick/9)); p.fan=lerp(0.15,0.1,k); p.span=lerp(1.02,0.70,k); p.tilt=lerp(-0.19,0.61,sovEase(tick/11))*dir-0.72*dir*sovEase((u-0.64)/0.36);
      p.lean=10*dir*k; p.armX=lerp(69,38,sovEase(tick/11)); p.armY=lerp(-27,19,sovEase(tick/11)); p.armDx=38*dir*k;
      p.wrist=-0.64*dir; p.head=-0.14*dir; p.core=0.7; p.root=0.88; break;
    case 'shockMove':
      p.wing=-0.28; p.span=0.88; p.root=0.78; break;
    case 'shockTell':
      u=sovEase(tick/36); p.wing=lerp(-0.36,-1.28,u); p.span=lerp(0.80,0.99,u); p.armX=lerp(58,65,u);
      p.armY=lerp(26,-66,u); p.core=lerp(0.42,0.95,u); p.root=0.48; p.wrist=Math.PI*u*0.80; break;
    case 'grounded':
      u=sovEase(tick/10); p.wing=lerp(-1.2,-0.29,u); p.span=0.92; p.armX=lerp(65,82,u);
      p.armY=lerp(-66,45,u); p.wrist=Math.PI*(1-u)*0.8; p.y=11*u; p.root=0.42; p.core=0.72; p.open=1; break;
    case 'stalMove':
      p.wing=-0.59; p.span=0.81; p.armY=5; break;
    case 'stalTell':
      u=sovEase(tick/33); p.wing=lerp(-0.6,-1.02,u); p.span=lerp(0.81,0.99,u); p.armY=lerp(5,-54,u);
      p.armX=lerp(54,78,u); p.wrist=2.7*u; p.core=lerp(0.35,1,u); p.head=-0.13*dir*u; break;
    case 'wait':
      u=sovEase(tick/15); p.wing=lerp(-1.02,-0.76,u); p.armY=lerp(-54,37,u);
      p.armX=lerp(78,54,u); p.wrist=2.7*(1-u); p.core=lerp(1,0.26,u); break;
    case 'barrMove':
      p.wing=-0.64; p.span=0.9; p.armY=20; break;
    case 'barrTell':
      u=sovEase(tick/25); k=Math.max(0,1-Math.abs(tick-36)/8,1-Math.abs(tick-62)/8);
      p.wing=lerp(-0.64,-0.62,u)-0.15*k; p.span=lerp(0.9,1.12,u)+0.035*k; p.fan=0.26;
      p.armX=lerp(54,105,u); p.armY=lerp(20,-17,u); p.wrist=0.08; p.core=0.40+0.38*u+0.22*k; break;
    case 'slamTrack':
      u=sovEase(tick/40); p.wing=lerp(-0.76,-1.13,u); p.span=0.91; p.armX=lerp(54,47,u); p.armY=lerp(37,-37,u);
      p.wrist=2*u; p.core=0.32+u*0.25; break;
    case 'slamTell':
      u=sovEase(tick/25); p.wing=lerp(-1.13,-1.52,u); p.span=0.92; p.armX=lerp(47,34,u); p.armY=lerp(-37,-75,u);
      p.wrist=lerp(2,2.9,u); p.core=lerp(0.57,1,u); break;
    case 'slamFall':
      u=sovEase(tick/7); p.wing=lerp(-1.52,-1.65,u); p.span=lerp(0.92,0.64,u); p.fan=0.13; p.armX=lerp(34,63,u);
      p.armY=lerp(-75,60,u); p.wrist=2.9*(1-u); p.root=0.64; p.core=1; break;
    case 'stuck':
      u=sovEase(tick/13); k=sovEase((tick-101)/23);
      p.wing=lerp(lerp(-1.65,-0.12,u),-0.76,k); p.span=lerp(0.64,0.83,u); p.fan=0.17; p.armX=lerp(63,73,u);
      p.armY=lerp(41,26,k); p.y=10*k-4; p.root=0.34+0.38*k; p.core=0.98-0.35*k; p.open=1; break;
    case 'fell':
      u=sovEase(tick/19); k=sovEase((tick-106)/24);
      p.wing=lerp(-0.08,-0.73,k); p.span=lerp(0.63,0.83,u); p.fan=0.15; p.tilt=(0.51 + Math.sin(tick*0.16)*0.24*(1-u))*dir*(1-k);
      p.lean=15*dir*(1-k); p.armY=lerp(49,25,k); p.armX=75; p.y=lerp(13,1,k); p.root=0.33+0.35*k;
      p.core=0.94-0.38*k; p.open=1; break;
    case 'rakeMove':
      p.wing=-0.45; p.span=0.85; p.root=0.76; p.armY=14; break;
    case 'rakeTell':
      u=sovEase(tick/SOV_RAKE.tell); p.wing=lerp(-0.45,-1.37,u);p.span=lerp(0.85,1.08,u);
      p.root=0.48;p.tilt=-dir*0.23*u;p.armDx=-dir*29*u;p.armY=lerp(14,-41,u);p.core=0.35+0.43*u; break;
    case 'rakeHit':
      u=sovEase(tick/5); p.wing=lerp(-1.37,-0.41,u);p.span=1.09;p.fan=0.12;
      p.root=0.44;p.tilt=lerp(-0.23,0.44,u)*dir;p.armDx=lerp(-29,48,u)*dir;p.armX=72;p.armY=lerp(-41,36,u);p.core=0.91; break;
    case 'rakeRest':
      u=sovEase(tick/15); p.wing=lerp(-0.41,-0.18,u);p.span=lerp(1.09,0.91,u);
      p.root=0.42;p.armX=72;p.armY=37;p.tilt=0.38*(1-u)*dir;p.armDx=30*(1-u)*dir;p.open=1;p.core=0.76; break;
    case 'pillarMove':
      p.wing=-0.75;p.span=1.08;p.armY=-12; break;
    case 'pillarTell':
      u=sovEase(tick/SOV_PILLARS.tell); p.wing=lerp(-0.75,-1.43,u);p.span=lerp(1.08,1.11,u);
      p.armX=lerp(55,38,u);p.armY=lerp(-12,-71,u);p.wrist=2.8*u;p.core=0.40+u*0.57; break;
    case 'pillarHit':
      u=sovEase(tick/5); p.wing=lerp(-1.43,-0.54,u);p.span=1.15;
      p.armX=lerp(38,106,u);p.armY=lerp(-71,31,u);p.wrist=2.8*(1-u);p.core=1; break;
    case 'pillarRest':
      u=sovEase(tick/24); p.wing=lerp(-0.54,-0.17,u);p.span=lerp(1.15,0.84,u);
      p.armX=lerp(106,66,u);p.armY=lerp(31,44,u);p.root=1-0.56*u;p.core=0.78;p.open=tick>=24?1:0; break;
    case 'lanceMove':
      p.wing=-0.58;p.armY=19;p.lean=4*dir;break;
    case 'lanceTell':
      u=sovEase(tick/SOV_LANCE.tell); p.wing=lerp(-0.58,-1.09,u);p.fan=0.19;p.span=1.08;
      p.armX=lerp(54,34,u);p.armY=lerp(19,-12,u);p.armDx=28*dir*u;p.core=0.32+0.67*u;p.lean=8*dir*u;break;
    case 'lanceRest':
      u=sovEase(tick/14); p.wing=lerp(-1.09,-0.39,u);p.span=lerp(1.08,0.86,u);
      p.armX=lerp(34,72,u);p.armY=lerp(-12,44,u);p.armDx=25*(1-u)*dir;p.core=0.68;break;
    case 'rage':
      var fold=sovEase(tick/30);
      u=sovEase((tick-30)/58);p.molt=u;
      p.wing=lerp(lerp(-0.68,-1.54,fold),-0.82,u);
      p.span=lerp(lerp(1,0.53,fold),1.17,u);p.fan=lerp(0.11,0.27,u);
      p.armX=lerp(lerp(64,31,fold),105,u);p.armY=lerp(lerp(33,-19,fold),-29,u);
      p.core=0.42+0.54*fold;p.head=lerp(0,-0.14*dir,u);p.root=lerp(1,1.18,u);break;
    case 'dying':
      u=sovEase(tick/161); p.breakUp=u; p.wing=lerp(-0.68,0.46,u); p.span=lerp(1.0,0.58,u); p.fan=0.23;
      p.tilt=0.42*dir*u; p.lean=13*dir*u; p.armY=lerp(37,47,u); p.armX=lerp(57,76,u); p.root=lerp(1,0.32,u);
      p.core=(0.45+0.48*Math.pow(Math.sin(tick*0.31),2))*(1-u); break;
  }
  if(b.state !== 'sleep' && b.flash > 0 && !p.open && b.state !== 'dying'){
    p.tilt-=dir*0.16*clamp(b.flash/10,0,1); p.lean-=dir*8*clamp(b.flash/10,0,1); p.core=Math.max(p.core,0.90);
  }
  return p;
}
function sovArm(img,p,s,t){
  var ax=29*s, ay=-28;
  var targetX=p.armX*s+p.armDx, targetY=p.armY+Math.sin(t*3.1+s*0.7)*(p.open?0.5:2.3);
  var e=ik(ax,ay,targetX,targetY,39,38,-s);
  var a=Math.atan2(e[1]-ay,e[0]-ax)-Math.PI/2, f=Math.atan2(e[3]-e[1],e[2]-e[0])-Math.PI/2;
  sovPart(img,'upper',ax,ay,29,49,0.5,0.1,a,s>0);
  sovPart(img,'fore',e[0],e[1],21,46,0.5,0.10,f,s>0);
  sovPart(img,'claw',e[2],e[3],25,33,0.5,0.10,lerp(f,0,0.28)+s*p.wrist,s<0);
}
function drawSovereignBody(b,t){
  if(!SOV_IMG) return false;
  var p=sovereignPose(b), blend=SOV_BLEND.get(b);
  if(!blend || b.state==='sleep' || t<blend.time){
    blend={ state:b.state, last:p, from:null, time:t };
    SOV_BLEND.set(b,blend);
  }
  if(blend.state !== b.state){ blend.state=b.state; blend.from=blend.last; }
  // Ease pose handoffs; the action-specific windups and strikes remain tied to simulation ticks.
  var q=sovEase(b.t/((b.state==='slamFall'||b.state==='grounded')?3:7));
  if(blend.from && q<1){
    Object.keys(p).forEach(function(k){ p[k]=lerp(blend.from[k],p[k],q); });
  } else { blend.from=null; }
  blend.last=p; blend.time=t;
  var art=(p.molt>0.25 && SOV_ROSE)||SOV_IMG;
  var still=b.state==='sleep'||p.open||b.state==='shockTell', flap=still?0.024:0.19;
  if(/Tell$/.test(b.state)||/Hit$/.test(b.state)||b.state==='rage'||b.state==='slamFall') flap*=0.25;
  var sway=still?0:Math.sin(b.wing*0.74)*2.2;
  ctx.save();
  if(b.state!=='sleep'){ ctx.beginPath();ctx.rect(-530,-660,1060,FLOOR_Y-b.y+660);ctx.clip(); }
  // Plant collapsed poses relative to the actual floor, not the flying body origin.
  var low=sovEase((b.y-(FLOOR_Y-135))/97);
  ctx.translate(p.lean,p.y+sway-low*(p.open?17:25));
  ctx.rotate(p.tilt);
  ctx.save(); ctx.globalAlpha*=1-p.breakUp;
  if(p.molt>0.01){
    ctx.save();ctx.globalAlpha*=p.molt*0.73;
    sovPart(art,'halo',0,-58-p.molt*7,125,61,0.5,0.5,-t*0.64);ctx.restore();
  }
  sovPart(art,'halo',0,-54-p.molt*13,91+p.molt*8,91+p.molt*8,0.5,0.5,t*(b.phase===2?0.92:0.36)); ctx.restore();
  for(var s=-1;s<=1;s+=2){
    for(var j=5;j>=0;j--){
      // After the molt: split the outer vanes away from the lower fan and lift them independently.
      var angle=p.wing+j*p.fan+Math.sin(b.wing-j*0.32+s*0.20)*flap+p.molt*(j<3?-0.19:0.18);
      var split=p.breakUp*sovEase((b.t-18-j*6)/108);
      var w=(190-j*15)*p.span*(1+p.molt*(j<3?0.12:-0.05)), h=(28-j*2.1)*(0.94+p.span*0.06);
      ctx.save(); ctx.globalAlpha*=1-split*0.93;
      ctx.translate(s*(33-j*1.9+split*55+(j<3?p.molt*29:0)),-27+j*4+split*(44-j*3)+(j<3?-10:6)*p.molt); ctx.scale(s,1);
      sovPart(art,'vane',0,0,w,h,0.035,0.5,angle+split*0.65); ctx.restore();
    }
  }
  sovPart(art,'roots',0,24,61,69*p.root,0.50,0.05,Math.sin(t*2.67)*0.10+(b.state==='dive'?-0.19*(b.dir||1):0));
  sovArm(art,p,-1,t);
  sovArm(art,p,1,t);
  if(p.molt>0.01){
    for(var c=-1;c<=1;c+=2){
      sovPart(art,'vane',c*35,-35,51*p.molt,13,0.10,0.50,-0.92*c-(c<0?2.0:0),false);
    }
  }
  sovPart(art,'torso',0,-14,85+p.molt*9,84+p.molt*4,0.5,0.5,0);
  sovPart(art,'helm',b.state==='dive'?5*(b.dir||1):0,-53,50,61,0.5,0.5,p.head);
  // The material stays in the sprites. Only the eye-light and the exposed heart pulse dynamically.
  if(p.core > 0.02){
    var pulse=0.80+Math.sin(t*(b.phase===2?10:6))*0.2;
    var col=b.phase===2?'255,75,123':'193,136,255';
    var g=ctx.createRadialGradient(0,-12,1,0,-12,28+p.core*19);
    g.addColorStop(0,'rgba('+col+','+(p.core*pulse*0.65)+')'); g.addColorStop(1,'rgba('+col+',0)');
    ctx.save(); ctx.globalCompositeOperation='screen'; ctx.fillStyle=g; ctx.fillRect(-52,-66,104,108); ctx.restore();
    if(p.open){
      ctx.fillStyle='rgba(255,230,173,'+(0.47+0.32*pulse)+')';
      ctx.beginPath(); ctx.moveTo(0,-23); ctx.lineTo(7,-12);ctx.lineTo(0,-1);ctx.lineTo(-7,-12);ctx.closePath();ctx.fill();
    }
  }
  ctx.restore();
  return true;
}
