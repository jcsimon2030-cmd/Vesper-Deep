// ---------- painted sprites: hero key frames, hammer, the two cave creatures, title art ----------
var META = @@META@@, ATL = {}, FLASHC = {}, GHOSTC = {}, HAMMER = { img: null }, TITLEART = null, LOGO = null, HERO_SIM_SC = 96 / 260, HERO_DRAW_RATIO = 1.14, HERO_SC = HERO_SIM_SC * HERO_DRAW_RATIO;
function silhouetteOf(src, color){ var c = mk(src.width, src.height), g = c.getContext('2d'); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height); return c; }
// Keep the painted mask, feet, torso and hammer hand. Separate only the spare
// arm so it can counter-swing at render time rather than trail like a wing.
// RUN_CARRY_ANGLE: how steeply the two-handed shaft rises from his fists back to the head (radians). 0.2 keeps the head behind his shoulder, the shaft in sight under his hair
var RUN_LIMB = null, RUN_CARRY_ANGLE = 0.2, RUN_GRIP_SPAN = 50;
var SWING_HANDS = null, SWING_PALM = [236, 123], SWING_PAINTED_ANGLE = -0.12;
var RUN_ARM_CUTS = [
  [[104,118,112,117,116,126,112,144,110,161,101,165,89,173,74,175,68,151,84,130], 109,123],
  [[106,119,115,117,119,125,115,151,119,173,108,182,76,182,77,150,90,133], 111,123],
  [[104,119,113,117,116,123,114,147,117,172,110,180,76,180,75,150,88,134], 109,123],
  [[103,119,112,114,117,122,114,138,108,152,109,170,101,177,67,177,66,149,82,132], 109,121],
  [[111,111,114,120,112,130,100,135,96,149,86,158,56,157,55,131,65,118,90,113], 109,117],
  [[97,109,109,111,110,121,90,122,87,146,76,153,47,153,45,127,56,115,80,112], 105,116],
  [[99,109,111,111,109,121,89,124,90,140,77,154,43,151,43,124,54,115,70,112], 106,116],
  [[96,106,111,110,106,118,90,121,84,139,79,151,40,154,39,123,52,110,70,108], 104,115],
  [[98,106,112,110,110,118,94,121,94,144,80,156,43,157,42,126,53,112,74,108], 106,114],
  [[110,112,117,122,115,132,102,138,104,150,95,163,62,163,61,136,79,119,97,115], 111,119],
  [[108,115,116,114,119,123,115,140,111,153,100,169,67,165,65,141,87,123], 112,120],
  [[111,117,120,117,122,125,116,141,110,158,103,171,89,160,78,157,72,157,68,143,81,130,98,123], 114,123]
];
function runArmPath(g, poly){
  g.beginPath(); g.moveTo(poly[0], poly[1]);
  for(var i = 2; i < poly.length; i += 2) g.lineTo(poly[i], poly[i + 1]);
  g.closePath();
}
function splitRunArm(src, m){
  if(m.w !== 254 || m.h !== 256 || m.n !== RUN_ARM_CUTS.length) return src;
  var arm = mk(52, 66), ag = arm.getContext('2d');
  // Forearm, gold wrist and the ruby fist reuse the actual painted art.
  ag.translate(-72, -121);
  runArmPath(ag, [109,122,117,126,114,139,109,149,117,157,118,171,111,180,87,183,77,175,77,154,84,142,98,131]); ag.clip();
  ag.drawImage(src, -m.w, 0);
  var atlas = mk(src.width, src.height), g = atlas.getContext('2d');
  g.drawImage(src, 0, 0); g.globalCompositeOperation = 'destination-out';
  RUN_ARM_CUTS.forEach(function(p, i){ for(var row = 0; row < 2; row++){
    g.save(); g.translate(i * m.w, row * m.h); runArmPath(g, p[0]); g.fill(); g.restore();
  } });
  // The first pose overlaps his boot. Cut the leftover ruby pixels without
  // eating into the neutral boot silhouette underneath that overlap.
  for(var row = 0; row < 2; row++){
    var cy = row * m.h + 157, edge = g.getImageData(76, cy, 40, 26), px = edge.data;
    for(var b = 0; b < px.length; b += 4) if(px[b] > 55 && px[b] > 1.55 * px[b + 1] && px[b] > 1.19 * px[b + 2]) px[b + 3] = 0;
    g.putImageData(edge, 76, cy);
  }
  RUN_LIMB = { art: arm, flash: silhouetteOf(arm, '#ffffff') };
  return atlas;
}
// Shoulder to lower elbow to the second grip on the same rigid shaft.
// In atlas space both fittings go through the same mirror, squash and rotation.
function runArmPoints(phase, gx, gy){
  var n = RUN_ARM_CUTS.length, k = ((phase / 6.2832 % 1 + 1) % 1) * n, j = Math.floor(k), a = RUN_ARM_CUTS[j], b = RUN_ARM_CUTS[(j + 1) % n], f = k - j;
  var x = lerp(a[1], b[1], f), y = lerp(a[2], b[2], f);
  var dx = gx - x, dy = gy - y, d = Math.max(0.01, Math.hypot(dx, dy)), ux = dx / d, uy = dy / d;
  var upperLen = 36, foreLen = 35, u = (upperLen * upperLen - foreLen * foreLen + d * d) / (2 * d);
  var v = Math.sqrt(Math.max(0, upperLen * upperLen - u * u)) * (ux >= 0 ? 1 : -1);
  var ex = x + ux * u - uy * v, ey = y + uy * u + ux * v;
  return { x:x, y:y, ex:ex, ey:ey, gx:gx, gy:gy, fore:Math.atan2(gy - ey, gx - ex), upper:Math.atan2(ey - y, ex - x) };
}
function runPlate(x, y, w, h, r){
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
}
function drawRunArm(p, hx, fy, fxs, sx, sy, rot, flash, upperArm){
  if(!p) return;
  var m = META.grun;
  ctx.save(); ctx.translate(hx, fy); ctx.rotate(rot); ctx.scale(fxs * sx * HERO_SC, sy * HERO_SC); ctx.translate(-m.ax, -m.ay);
  if(upperArm){
    ctx.translate(p.x, p.y); ctx.rotate(p.upper);
    ctx.fillStyle = flash ? '#fff' : '#211b2a'; ctx.strokeStyle = flash ? '#fff' : '#16101e'; ctx.lineWidth = 2;
    runPlate(-5,-10,49,20,8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = flash ? '#fff' : '#a79274'; runPlate(4,-9,19,18,4); ctx.fill(); ctx.stroke();
    if(!flash){ ctx.fillStyle='#d7bd90'; runPlate(5,-7,15,4,2); ctx.fill(); }
    ctx.fillStyle = flash ? '#fff' : '#5b4b45'; ctx.beginPath(); ctx.arc(36,0,8.5,0,6.2832); ctx.fill(); ctx.stroke();
  } else {
    // Pivot at the painted knuckles, not at the elbow, so the fist cannot
    // drift off the shaft when the arms compress on a footfall.
    ctx.save();ctx.translate(p.gx, p.gy);
    ctx.rotate(p.fore - Math.atan2(32.6, -11.4));
    ctx.drawImage(flash ? RUN_LIMB.flash : RUN_LIMB.art, -(96.6-72), -(167.6-121));ctx.restore();
    if(!flash)techHousing(ctx,p.ex,p.ey,p.gx-Math.cos(p.fore)*12,p.gy-Math.sin(p.fore)*12,25,true);
  }
  ctx.restore();
}
// Render-only choreography for the grounded rising sweep. Each row describes
// the phase, shoulder lead, lift, and two-hand centre before posing the elbows.
var DRIVE_SWEEP = [
  [0.00, -4,  4, 213, 143],
  [0.10,-15,  6, 199, 145],
  [0.20, -7,  1, 212, 128],
  [0.31,  8, -3, 228, 112],
  [0.43, 18, -8, 218,  93],
  [0.55, 12,-10, 202,  92],
  [0.68,  4, -7, 192, 100],
  [0.83, -2, -3, 196, 111],
  [1.00,  0,  0, 204, 126]
];
var DRIVEN_SWEEP_ART = null;
function sweepPaint(src, m){
  var w=m.w,h=m.h, ox=7*w, body=mk(w,h), c=body.getContext('2d');
  c.drawImage(src,ox,0,w,h,0,0,w,h);
  // Remove the original locked arms, never leave them under the new posing.
  c.globalCompositeOperation='destination-out';
  runArmPath(c,[144,112,149,107,161,104,174,103,192,116,207,112,221,110,225,87,262,88,271,125,264,154,253,162,229,156,211,153,178,151,154,140,143,128]);c.fill();
  c.globalCompositeOperation='destination-over';
  var sh=c.createLinearGradient(152,120,203,153);sh.addColorStop(0,'#373547');sh.addColorStop(1,'#231f31');
  c.fillStyle=sh;runArmPath(c,[146,110,176,104,204,108,220,129,215,151,202,163,171,170,144,156,146,135]);c.fill();
  function fist(b,cut,px,py){
    var f=mk(b[2],b[3]), g=f.getContext('2d');g.translate(-b[0],-b[1]);runArmPath(g,cut);g.clip();g.drawImage(src,-ox,0);
    return {art:f,flash:silhouetteOf(f,'#fff'),dx:b[0]-px,dy:b[1]-py};
  }
  var near=fist([203,114,64,46],[219,116,246,114,260,120,266,139,258,155,244,159,214,151,210,141,211,124],239,137);
  var far=fist([221,88,48,40],[231,92,246,89,260,95,267,103,266,121,250,126,225,118,222,105],246,106);
  return {body:body,flash:silhouetteOf(body,'#fff'),near:near,far:far};
}
function sweepPose(t,a){
  var phase=clamp(t/Math.max(1,a.dur||16),0,1), i=0, a0, a1, u, o=[];
  while(i<DRIVE_SWEEP.length-2 && phase>DRIVE_SWEEP[i+1][0])i++;
  a0=DRIVE_SWEEP[i];a1=DRIVE_SWEEP[i+1];u=clamp((phase-a0[0])/(a1[0]-a0[0]),0,1);
  // Hermite with shared derivatives: acceleration varies through the heel
  // plants instead of restarting every time a key pose is crossed.
  for(var j=1;j<a0.length;j++){
    var l=DRIVE_SWEEP[Math.max(0,i-1)],r=DRIVE_SWEEP[Math.min(DRIVE_SWEEP.length-1,i+2)],dt=a1[0]-a0[0];
    var m0=(a1[j]-l[j])*dt/(a1[0]-l[0]),m1=(r[j]-a0[j])*dt/(r[0]-a0[0]);
    o.push(a0[j]+u*(m0+u*(3*(a1[j]-a0[j])-2*m0-m1+u*(2*(a0[j]-a1[j])+m0+m1))));
  }
  return o;
}
function sweepTorso(p, x, y){
  var q=clamp((165-y)/61,0,1);
  return [x+p[0]*q,y+p[1]*q];
}
function drawSweepBody(p,hx,fy,fxs,sx,sy,rot,flash){
  var m=META.gact, src=flash?DRIVEN_SWEEP_ART.flash:DRIVEN_SWEEP_ART.body, tile=5;
  ctx.save();ctx.translate(hx,fy);ctx.rotate(rot);ctx.scale(fxs*sx*HERO_SC,sy*HERO_SC);ctx.translate(-m.ax,-m.ay);
  // The weight shift shears the torso through the waist while leaving the
  // planted lower-body raster alone. Overlap rows by a subpixel, not a ghost.
  for(var y=0;y<165;y+=tile){
    var yh=Math.min(165,y+tile), q=sweepTorso(p,0,y), r=sweepTorso(p,0,yh);
    ctx.drawImage(src,0,y,m.w,yh-y,(q[0]+r[0])*0.5,q[1],m.w,r[1]-q[1]+0.19);
  }
  ctx.drawImage(src,0,165,m.w,m.h-165,0,165,m.w,m.h-165);
  ctx.restore();
}
function sweepElbow(s,h,len1,len2,side){
  // Limit the elbow bend; never silently slip the knuckles from the haft.
  var dx=h[0]-s[0],dy=h[1]-s[1],d=Math.max(0.001,Math.hypot(dx,dy)),ux=dx/d,uy=dy/d;
  var r=Math.max(d,len1+len2-0.001),k=Math.min(1.08,r/(len1+len2-0.001));
  len1*=k;len2*=k;
  var p=(len1*len1-len2*len2+d*d)/(2*d), q=Math.sqrt(Math.max(0,len1*len1-p*p))*side;
  return [s[0]+ux*p-uy*q,s[1]+uy*p+ux*q];
}
function swingSegment(a,b,r,far,lower,flash){
  var dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy);
  ctx.save();ctx.translate(a[0],a[1]);ctx.rotate(Math.atan2(dy,dx));
  ctx.strokeStyle=flash?'#fff':'#110e1a';ctx.lineWidth=1.03;
  ctx.fillStyle=flash?'#fff':lower?(far?'#b59d72':'#41374f'):(far?'#9e886e':'#4e475c');
  runPlate(-r*0.75,-r,d+r*1.48,r*2,r*.64);ctx.fill();ctx.stroke();
  if(!flash){
    var hi=lower?(far?'#dbc295':'#6d5e7b'):(far?'#d0ba93':'#7b6e84');
    ctx.fillStyle=hi;runPlate(d*.12,-r*.74,Math.max(1,d*.62),r*.45,r*.22);ctx.fill();
    if(lower){
      ctx.fillStyle=far?'#976738':'#bd863e';runPlate(d-2,-r*1.04,4.5,r*2.08,1.2);ctx.fill();ctx.stroke();
      ctx.fillStyle=far?'#d7ab59':'#f1c173';runPlate(d-1.4,-r*.68,1.7,r*1.1,.6);ctx.fill();
      if(far){ctx.strokeStyle='#825131';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(1,r*.48);ctx.quadraticCurveTo(d*.44,r*.14,d-2,r*.58);ctx.stroke();}
    }
  }
  ctx.restore();
}
function sweepLimb(a,b,c,far,flash){
  swingSegment(a,b,far?3.7:4.5,far,false,flash);
  ctx.fillStyle=flash?'#fff':'#352830';ctx.strokeStyle=flash?'#fff':'#1b1020';ctx.lineWidth=1;
  ctx.beginPath();ctx.arc(b[0],b[1],far?2.9:3.7,0,6.2832);ctx.fill();ctx.stroke();
  if(TECH.img&&!flash){
    var a0=Math.atan2(c[1]-b[1],c[0]-b[0]);
    techHousing(ctx,b[0],b[1],c[0]-Math.cos(a0)*4.8,c[1]-Math.sin(a0)*4.8,(far?9:12)*HERO_DRAW_RATIO,far);
  } else swingSegment(b,c,far?3.65:4.8,far,true,flash);
}
function sweepFist(part,g,e,flash,far){
  var an=Math.atan2(g[1]-e[1],g[0]-e[0]);
  ctx.save();ctx.translate(g[0],g[1]);ctx.rotate(an-(far?-0.28:0.11));
  var s=HERO_SC*(far?0.88:0.96);ctx.scale(s,s);ctx.drawImage(flash?part.flash:part.art,part.dx,part.dy);ctx.restore();
}
function drivenSweep(a,f,hx,fy,fs,fxs,sx,sy,rot,flash,t){
  var p=sweepPose(t,a), m=META.gact, art=DRIVEN_SWEEP_ART, th=swingAng(a,t)*D2R;
  // Keep the loaded head clear of the floor before the hurt sector opens.
  if(t<2)th=Math.min(th,0.20);
  var offset=6.55*HERO_DRAW_RATIO, ux=Math.cos(th),uy=Math.sin(th);
  function joint(q){var c=cellPt(m,q[0],q[1],hx,fy,fxs,sx,sy,rot);return [fs*(c[0]-hx),c[1]-fy];}
  var centre=joint([p[2],p[3]]), nearS=joint(sweepTorso(p,155,116)), farS=joint(sweepTorso(p,182,111));
  var ng=[centre[0]-ux*offset,centre[1]-uy*offset],fg=[centre[0]+ux*offset,centre[1]+uy*offset];
  var ne=sweepElbow(nearS,ng,14.6*HERO_DRAW_RATIO,16.3*HERO_DRAW_RATIO,1),fe=sweepElbow(farS,fg,13.9*HERO_DRAW_RATIO,16.0*HERO_DRAW_RATIO,1);
  ctx.save();ctx.translate(hx,fy);ctx.scale(fs,1);
  sweepLimb(farS,fe,fg,true,flash);
  ctx.restore();
  drawSweepBody(p,hx,fy,fxs,sx,sy,rot,flash);
  ctx.save();ctx.translate(hx,fy);ctx.scale(fs,1);
  drawHammerSprite(centre[0],centre[1],1,th-1.570796326795);
  sweepFist(art.far,fg,fe,flash,true);
  sweepLimb(nearS,ne,ng,false,flash);sweepFist(art.near,ng,ne,flash,false);
  ctx.restore();
  f.drawnSweep={x:hx+fs*centre[0],y:fy+centre[1],a:th,t:t,face:fs,near:ng,far:fg};
}
function drivenSweepTrail(a,f){
  var k=f.drawnSweep, back=Math.max(1,k.t-2.2), start=swingAng(a,back)*D2R, end=k.a;
  if(back<2)start=Math.min(start,0.20);
  if(k.t<2 || k.t>a.a1+1.8 || Math.abs(start-end)<0.04)return;
  var fade=1-clamp((k.t-a.a1)/1.8,0,1);
  // A narrow wake actually follows the hammer head. The old white half disc
  // hid the handoff poses and lingered after the weapon had stopped.
  ctx.save();ctx.translate(k.x,k.y);ctx.scale(k.face,1);ctx.globalCompositeOperation='lighter';
  crescent(87,start,end,12,'#9e87da',0.56*fade);
  crescent(84,start,end,5,'#e6dcff',0.80*fade);
  ctx.restore();
}
function splitSwingHands(src, m, artSource){
  if(m.w !== 353 || m.h !== 260 || m.n !== 8) return src;
  DRIVEN_SWEEP_ART = sweepPaint(artSource||src,m);
  var hand = mk(53, 70), g = hand.getContext('2d'), xo = 207, yo = 89;
  // Cut both of the existing ruby fists as one aligned pair, keeping the
  // left and right metal forearms with the body. The weapon and hands will
  // share a rigid draw-space attachment during the whole swing.
  var poly = [250,89,259,98,261,126,257,147,243,158,220,158,215,151,218,137,224,124,223,111,227,100,233,91];
  g.translate(-xo,-yo); runArmPath(g,poly); g.clip(); g.drawImage(src,-7*m.w,0);
  var atlas = mk(src.width,src.height), ag = atlas.getContext('2d');
  ag.drawImage(src,0,0); ag.globalCompositeOperation='destination-out';
  for(var row=0;row<2;row++){
    ag.save(); ag.translate(7*m.w,row*m.h); runArmPath(ag,poly); ag.fill(); ag.restore();
  }
  SWING_HANDS = { art:hand, flash:silhouetteOf(hand,'#ffffff'), dx:xo-SWING_PALM[0], dy:yo-SWING_PALM[1] };
  return atlas;
}
function drawSwingHands(cx, cy, facing, rot, flash){
  if(!SWING_HANDS) return;
  var h = SWING_HANDS;
  ctx.save(); ctx.translate(cx,cy); ctx.scale(facing,1); ctx.rotate(rot-SWING_PAINTED_ANGLE); ctx.scale(HERO_SC,HERO_SC);
  // The cuffs attach to the painted bracers; the existing crystal fingers
  // stay above the handle instead of passing behind the swinging weapon.
  ctx.drawImage(flash?h.flash:h.art,h.dx,h.dy);ctx.restore();
}
// Bright ceramic, copper conduit versus heavy dark plate/piston. These atlas
// attachments follow the original elbow and wrist, never a new limb.
var TECH = { img:null }, HERO_RAW = {};
var TECH_PINS = {
  grun:[
    [133,130,155,133,28],[133,131,157,134,28],[135,129,157,132,28],[134,128,156,132,28],
    [134,126,157,130,29],[132,127,156,130,29],[132,130,156,133,28],[132,130,158,134,29],
    [135,130,159,133,29],[133,131,158,135,29],[132,128,158,131,29],[131,129,154,131,29]
  ],
  gpose:[
    [116,215,128,199,25,188,222,207,243,27],
    [141,151,131,128,28,163,156,171,129,21],
    [126,151,122,117,29,162,145,173,121,21],
    [126,226,151,246,30],
    [126,207,153,207,31,168,157,183,140,22],
    [133,208,160,204,29,192,207,214,198,21],
    [122,148,101,131,28,174,193,191,181,21],
    [100,211,122,223,30,178,251,182,275,22]
  ],
  gact:[
    [129,126,118,146,27,225,140,244,137,20],
    [182,139,201,127,28,271,119,300,119,23],
    [158,167,132,166,27],
    [177,134,194,123,28,249,127,264,114,22],
    [153,121,180,106,30,209,83,226,64,21],
    [156,130,139,157,30],
    [157,129,185,124,28,216,121,246,117,22],
    [174,127,209,132,33]
  ]
};
function techHousing(g,x,y,wx,wy,thick,far){
  if(!TECH.img)return;
  var dx=wx-x,dy=wy-y,d=Math.hypot(dx,dy);
  if(d<2)return;
  g.save();g.translate(x,y);g.rotate(Math.atan2(dy,dx));
  // The hub is at 15% of the texture. The wider lower sleeve finishes at
  // the wrist, before the red gauntlet starts.
  g.drawImage(TECH.img,far?0:172,0,172,82,-0.18*d,-thick*0.5,1.22*d,thick);
  g.restore();
}
function techOverlay(src,k,m){
  var ts=TECH_PINS[k]; if(!TECH.img||!ts||ts.length!==m.n)return src;
  var ret=mk(src.width,src.height), g=ret.getContext('2d');
  // Paint the housing only over the existing painted contour. The
  // second atlas row is the old fist/mask occlusion and stays unchanged.
  for(var i=0;i<ts.length;i++){
    var p=ts[i];
    g.save();g.translate(i*m.w,0);g.beginPath();g.rect(0,0,m.w,m.h);g.clip();
    if(p.length===10)techHousing(g,p[5],p[6],p[7],p[8],p[9],true);
    techHousing(g,p[0],p[1],p[2],p[3],p[4],false);g.restore();
  }
  g.globalCompositeOperation='destination-in';g.drawImage(src,0,0);
  g.globalCompositeOperation='destination-over';g.drawImage(src,0,0);
  return ret;
}
function buildHeroPlate(k){
  var raw=HERO_RAW[k];if(!raw||ATL[k])return;
  var m=META[k],c=techOverlay(raw,k,m);
  // Arm split polygons are registered to the original art; process their
  // raw cells so attachments do not get copied into the wrong limb.
  if(k==='grun')c=splitRunArm(c,m);
  if(k==='gact')c=splitSwingHands(c,m,raw);
  FLASHC[k]=silhouetteOf(c,'#ffffff');
  if(k==='gact')GHOSTC.gact=silhouetteOf(c,'#b890ff');
  ATL[k]=c; delete HERO_RAW[k];
}
function loadSprites(){
  var plate = new Image(), platesReady = false;
  function prepare(){ platesReady=true; ['grun','gpose','gact','foes'].forEach(buildHeroPlate); }
  plate.onload=function(){ TECH.img=plate; prepare(); };
  plate.onerror=prepare;
  plate.src='@@ART:hero_cyber@@';
  [['grun', '@@ART:grun@@'], ['gpose', '@@ART:gpose@@'], ['gact', '@@ART:gact@@'], ['foes', '@@ART:foes@@']].forEach(function(d){
    var img = new Image();
    img.onload = function(){ var c = mk(img.naturalWidth, img.naturalHeight); c.getContext('2d').drawImage(img, 0, 0); HERO_RAW[d[0]]=c; if(platesReady)buildHeroPlate(d[0]); };
    img.src = d[1];
  });
  var im = new Image(); im.onload = function(){ HAMMER.img = im; }; im.src = '@@ART:hammer@@';
  var ti = new Image(); ti.onload = function(){ var c = mk(ti.naturalWidth, ti.naturalHeight), g = c.getContext('2d'); g.drawImage(ti, 0, 0);
    g.globalCompositeOperation = 'destination-in'; var gr = g.createLinearGradient(0, 0, c.width, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.3, '#000'); gr.addColorStop(0.85, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height);
    gr = g.createLinearGradient(0, 0, 0, c.height); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.14, '#000'); gr.addColorStop(0.8, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height); TITLEART = c; };
  ti.src = '@@ART:title@@';
  var lg = new Image(); lg.onload = function(){ LOGO = lg; }; lg.src = '@@ART:logo@@';
}
var BIGHAM = 130, GRIP = 0.27;
// the great hammer carried: (px, py) is the centre of the head, ang the direction the shaft runs from head to hands.
// mode 1 draws the head alone (laid over painted hands); a number > 1 draws the head and that many px of shaft, the rest being the staff painted in the pose
function drawBigHammer(px, py, ang, fs, mode){
  var im = HAMMER.img; if(!im) return; var W = im.naturalWidth, H = im.naturalHeight, hh = BIGHAM, w = hh * W / H;
  ctx.save(); ctx.translate(px, py); ctx.scale(fs, 1); ctx.rotate(ang + 1.5708);
  if(mode === 1) ctx.drawImage(im, 0, H * 0.6, W, H * 0.4, -0.52 * w, -0.2 * hh, w, hh * 0.4);
  else if(mode > 1){ var cut = Math.min(0.8 * hh, mode); ctx.drawImage(im, 0, H * (0.8 - cut / hh), W, H * (0.2 + cut / hh), -0.52 * w, -cut, w, 0.2 * hh + cut); }
  else ctx.drawImage(im, -0.52 * w, -0.8 * hh, w, hh);
  ctx.restore();
}
// the hammer carried in frames that have no shaft painted in: (px, py) is the centre of the head, ang runs from head to hands, tail how far the pommel is from the head.
// from > 0 draws only what lies past that distance: the length of shaft that crosses in front of him, laid over the body
var POMMEL = 0.16;
function drawPropHammer(px, py, ang, fs, tail, from, carry){
  var im = HAMMER.img; if(!im) return; var W = im.naturalWidth, H = im.naturalHeight, hh = BIGHAM, w = hh * W / H;
  // The full ruby cap is part of the combat weapon. On a shouldered hammer
  // it is hidden entirely: sample only the shaft and stop at the grip.
  var pm = POMMEL * hh, d0 = from > 0 ? from : -0.2 * hh;
  var d1 = carry ? tail : tail - pm + 0.5;
  var sd1 = carry ? (0.8 - POMMEL) * hh : d1;
  var sh = Math.max(0, Math.min(H * 0.8, H * (0.8 - sd1 / hh)));
  ctx.save(); ctx.translate(px, py); ctx.scale(fs, 1); ctx.rotate(ang + 1.5708);
  if(d1 > d0){
    // Keep the head and the weapon's gold collar at full size. Only the plain
    // shaft is fitted to the (possibly squashed / mirrored) grip distance.
    var neck = 0.17 * hh;
    if(carry && d1 > neck){
      var shaftStart = Math.max(neck, d0), k = (sd1 - neck) / (d1 - neck);
      ctx.drawImage(im, 0, sh, W, H * (d1 - shaftStart) * k / hh, -0.52 * w, -d1, w, d1 - shaftStart);
      if(d0 < neck) ctx.drawImage(im, 0, H * (0.8 - neck / hh), W, H * (neck - d0) / hh, -0.52 * w, -neck, w, neck - d0);
    } else {
      var sy = H * (0.8 - d1 / hh);
      ctx.drawImage(im, 0, Math.max(0, sy), W, Math.min(H - sy, H * (d1 - d0) / hh), -0.52 * w, -d1, w, d1 - d0);
    }
  }
  if(!carry && tail - pm >= d0 - 1) ctx.drawImage(im, 0, 0, W, H * POMMEL, -0.52 * w, -tail, w, pm);
  ctx.restore();
}
function spritesReady(){ return ATL.grun && ATL.gpose && ATL.gact; }
// the great hammer swung free: (cx, cy) is where the hands hold it, rot 0 hangs the head straight down
function drawHammerSprite(cx, cy, face, rot){
  if(!HAMMER.img) return; var hh = BIGHAM, w = hh * HAMMER.img.naturalWidth / HAMMER.img.naturalHeight;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(face < 0 ? -1 : 1, 1); ctx.rotate(rot); ctx.drawImage(HAMMER.img, -0.51 * w, -GRIP * hh, w, hh); ctx.restore();
}
// Draw one atlas cell. With o.wamp the cell is drawn in columns and everything trailing behind the body (cape, hair) rides a travelling wave.
function drawCell(name, idx, cx, baseY, sc, fx, o){
  var m = META[name], src = o.canvas || ATL[name]; if(!src) return;
  ctx.save(); ctx.translate(cx, baseY); if(o.rot) ctx.rotate(o.rot); ctx.scale(fx * (o.sx || 1), o.sy || 1);
  if(o.alpha != null) ctx.globalAlpha *= o.alpha;
  var x0 = idx * m.w, y0 = (o.row || 0) * m.h;
  if(!o.wamp){ ctx.drawImage(src, x0, y0, m.w, m.h, -m.ax * sc, -m.ay * sc, m.w * sc, m.h * sc); }
  else {
    var N = 22, sw = m.w / N;
    for(var k = 0; k < N; k++){
      var mid = (k + 0.5) * sw, wgt = clamp((m.ax - 14 - mid) / (m.ax - 14), 0, 1); wgt = wgt * wgt;
      var dy = wgt ? Math.sin(o.wt - wgt * 3.4) * o.wamp * wgt : 0, dx = wgt ? Math.cos(o.wt * 0.7 - wgt * 2.2) * o.wamp * 0.5 * wgt : 0;
      ctx.drawImage(src, x0 + k * sw, y0, sw, m.h, (k * sw - m.ax) * sc - dx - 0.3, -m.ay * sc + dy, sw * sc + 0.6, m.h * sc);
    }
  }
  ctx.restore();
}
// Which painted pose shows. Poses: gpose 0 stand, 1 wind-up, 2 overhead, 3 slam, 4 rise, 5 apex, 6 fall, 7 land;
// gact 0 punch coil, 1 punch, 2 dash, 3 guard, 4 hurt, 5 wall slide, 6 skid, 7 two-handed swing; grun 0-7 the run cycle.
// How the hammer is carried comes with each pose (META ham). ham = hammer swung free [grip dx, grip dy, rot], held where pose 7 grips it.
// The run comes with its sheet: how many frames (META.grun.n) and how many ticks one full cycle takes at full speed (META.grun.ticks), so the feet hold the ground.
var GRIP7 = null, RUN_POSES = META.grun.n, RUN_RATE = META.grun.ticks ? 6.2832 / (META.grun.ticks * MOVE.run) : 0.0491, HAMBACK = 40, UPEND = -150;
function heroFrame(h, t, visualPhase){
  var a = h.atk, run = h.onGround && (Math.abs(h.vx) > 0.6 || HV.turnT > 0);
  if(!GRIP7){ var gm = META.gact, gp = gm.grip['7']; GRIP7 = [(gp[0] - gm.ax) * HERO_SIM_SC, (gp[1] - gm.ay) * HERO_SIM_SC]; }
  function P(i, o){ o = o || {}; o.s = 'gpose'; o.i = i; return o; }
  function C(i, o){ o = o || {}; o.s = 'gact'; o.i = i; return o; }
  // both fists on the haft: the body braces a little behind the box centre so the head's arc matches its reach
  function S(rot, o){ o = o || {}; o.s = 'gact'; o.i = 7; o.ox = (o.ox || 0) - 9; o.ham = [GRIP7[0], GRIP7[1], rot]; return o; }
  if(h.claw && h.claw.pose && !a){
    var cc = h.claw, cdx = cc.x - (h.x + h.w / 2), cdy = cc.y - (h.y + h.h * 0.36), cang = cc.st === 'zip' && cc.zang != null ? Math.atan2(Math.sin(cc.zang), Math.cos(cc.zang) * h.face) : Math.atan2(cdy, cdx * h.face);
    return C(1, { claw: 1, rot: clamp(cang * 0.62, -0.85, 0.3), ox: cc.st === 'fly' && cc.t < 4 ? 4 * cc.t / 4 : 4, str: cc.st === 'zip' ? -0.06 : 0 });
  }
  if(a){
    if(a.kind === 'heavy') return P(a.t < 6 ? 0 : a.t < 13 ? 1 : a.t < 22 ? 2 : 3, { ox: a.t < 22 ? -3 * clamp(a.t / 20, 0, 1) : 5 * (1 - clamp((a.t - 22) / 26, 0, 1)), oy: a.t >= 13 && a.t < 22 ? -3 * Math.sin((a.t - 13) / 9 * 3.1416) : 0 });
    if(a.kind === 'rec') return P(3);
    if(a.kind === 'plunge') return a.t < 7 ? P(2, { rot: -0.12 }) : S(0.12, { str: 0.12, ox: -5 });
    if(a.kind === 'light'){
      var u = clamp(a.t / a.a1, 0, 1), v = clamp((a.t - a.a1) / 8, 0, 1), lunge = a.t < a.a1 ? -4 * u : 8 * (1 - v * v);
      var hr = swingAng(a, a.t) * D2R - 1.5708;
      // rising blow: up off the front, over the top, and it comes to rest back over the shoulder it lives on
      if(a.dirn === 'up') return S(Math.max(swingAng(a, a.t), UPEND) * D2R - 1.5708, { ox: -3, oy: a.t < a.a1 ? 2 * u : -4 * (1 - v), str: a.t >= a.a1 ? 0.08 * (1 - v) : -0.05 * u });
      if(a.dirn !== 'fwd') return S(hr, { str: 0.1, ox: -5 });
      if(a.n === 0){
        // crystal fist: coil, then a straight driving punch; the hammer never leaves the shoulder
        var on = a.t >= a.a0 && a.t <= a.a1 + 3;
        return C(on ? 1 : 0, { ox: a.t < a.a0 ? -3 * (a.t / a.a0) : 7 * (1 - v * v), str: a.t < a.a0 ? 0.04 : -0.05 * (1 - v), fist: on ? 1 - clamp((a.t - a.a0) / (a.a1 + 3 - a.a0), 0, 1) : 0 });
      }
      // rising sweep: the hammer comes up off the floor, body drives through behind it
      if(a.n === 1) return S(hr, { ox: lunge * 0.8, oy: a.t >= a.a1 && !a.air ? -3 * (1 - v) : 0, str: a.t < a.a1 ? -0.05 * u : 0.07 * (1 - v), rot: a.t < a.a1 ? 0.07 * u : -0.1 * (1 - v) });
      // finisher: on the ground the painted overhead slam; in the air a full spinning blow
      if(a.air || !h.onGround){ var sp = easeOut(clamp(a.t / (a.a1 + 5), 0, 1)); return S(hr, { spin: sp * 6.2832, ox: lunge * 0.4 + 5 }); }
      var v2 = clamp((a.t - a.a0) / 10, 0, 1); return P(a.t < a.a0 * 0.5 ? 1 : a.t < a.a0 ? 2 : 3, { ox: a.t < a.a0 ? -4 * a.t / a.a0 : 8 * (1 - v2 * v2), str: a.t < a.a0 ? -0.05 * a.t / a.a0 : 0 });
    }
  }
  if(HV.hurt) return C(4);
  if(h.dashT > 0) return C(2);
  if(h.focusT > 0) return P(0, { idle: true, oy: 2 });
  if(h.wall && !h.onGround) return C(5);
  // second jump: he tucks and turns right over, hammer and all, and comes out of it into the fall
  if(!h.onGround && h.djT > 0){ var dj = 1 - h.djT / 18; return P(5, { spin: easeOut(dj) * 6.2832, str: 0.06 * (1 - dj) }); }
  if(!h.onGround) return P(h.vy < -3 ? 4 : h.vy > 2.6 ? 6 : 5);
  if(h.landT > 4) return P(7);
  if(h.guardT > 0) return C(3, { guard: true });
  if(HV.skid > 0) return C(6);
  if(run) return { s: 'grun', i: Math.floor(((((visualPhase == null ? h.runPhase : visualPhase) / 6.2832) % 1 + 1) % 1) * RUN_POSES + 1e-6) % RUN_POSES, run: true };
  return P(0, { idle: true });
}
// the ward's facets, over his head: shown while it is up, and while any of them is still growing back
function drawWard(hx, feet){
  var h = hero, i, x, y = feet - 108, on, grow;
  var WM = wardMax(); if(h.dead || (h.ward >= WM && !(h.guardT > 0))) return;
  for(i = 0; i < WM; i++){
    x = hx + (i - (WM - 1) / 2) * 12; on = i < h.ward; grow = i === h.ward ? clamp(h.wardT / wardRegen(), 0, 1) : 0;
    ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x + 4.5, y); ctx.lineTo(x, y + 6); ctx.lineTo(x - 4.5, y); ctx.closePath();
    ctx.fillStyle = on ? '#ff6a86' : 'rgba(20,10,24,0.75)'; ctx.fill();
    if(grow > 0){ ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(255,106,134,0.55)'; ctx.fillRect(x - 5, y + 6 - 12 * grow, 10, 12 * grow); ctx.restore(); }
    ctx.strokeStyle = on ? 'rgba(255,226,232,0.95)' : (h.gbreak > 0 && G.frame % 8 < 4 ? '#ff5a6e' : 'rgba(210,160,180,0.6)'); ctx.lineWidth = 1; ctx.stroke();
  }
}
function drawGuard(hx, feet, face, t){
  var h = hero, pop = clamp(h.guardT / 6, 0, 1), par = h.guardT <= PARRY_T ? 1 : 0, r = 46 * (0.6 + 0.4 * pop);
  ctx.save(); ctx.translate(hx + face * 6, feet - 38); ctx.scale(face, 1); ctx.globalCompositeOperation = 'lighter';
  for(var i = 0; i < 5; i++){
    var a0 = -1.15 + i * 0.46, a1 = a0 + 0.42, rr = r + Math.sin(t * 6 + i) * 1.5;
    ctx.beginPath(); ctx.moveTo(Math.cos(a0) * rr, Math.sin(a0) * rr); ctx.lineTo(Math.cos((a0 + a1) / 2) * (rr + 7), Math.sin((a0 + a1) / 2) * (rr + 7)); ctx.lineTo(Math.cos(a1) * rr, Math.sin(a1) * rr); ctx.lineTo(Math.cos((a0 + a1) / 2) * (rr - 9), Math.sin((a0 + a1) / 2) * (rr - 9)); ctx.closePath();
    ctx.fillStyle = par ? 'rgba(255,236,190,' + (0.75 * pop) + ')' : 'rgba(255,70,100,' + (0.42 + 0.1 * Math.sin(t * 9 + i * 2)) + ')'; ctx.fill();
    ctx.strokeStyle = par ? 'rgba(255,255,240,0.95)' : 'rgba(255,190,200,0.8)'; ctx.lineWidth = 1.5; ctx.stroke();
  }
  ctx.restore(); glowAt(par ? 'gold' : 'red', hx + face * 34, feet - 38, 120, par ? 0.55 : 0.3);
}
// ---------- the cape: two strips of cloth, pinned at the collar. Every link chases the line the cloth wants to take (trailing the motion, pulled down by its own weight) with a lag that grows toward the hem, so it streams, whips round and settles ----------
var CAPE = { a: null, b: null, last: -1, face: 0, previous: null, current: null };
function clothNew(n, seg){ var p = []; for(var i = 0; i < n; i++) p.push({ x: 0, y: 0, px: 0, py: 0 }); p.seg = seg; p.ok = false; return p; }
function clothStep(ch, ax, ay, o){
  var n = ch.length, i, k, p, q, seg = ch.seg, reset = !ch.ok || Math.abs(ch[0].x - ax) + Math.abs(ch[0].y - ay) > 90;
  ch[0].x = ax; ch[0].y = ay;
  var dx = o.dx, dy = o.dy, tx = ax, ty = ay;
  for(i = 1; i < n; i++){
    p = ch[i]; var u = i / (n - 1); dy += o.droop; var dl = Math.sqrt(dx * dx + dy * dy) || 1; dx /= dl; dy /= dl;
    var wob = Math.sin(o.t * o.fq - i * 1.1 + o.ph) * o.flut * u; tx += dx * seg; ty += dy * seg;
    var gx = tx - dy * wob, gy = Math.min(o.floor, ty + dx * wob);
    if(reset){ p.x = p.px = gx; p.y = p.py = gy; continue; }
    var vx = (p.x - p.px) * 0.8, vy = (p.y - p.py) * 0.8, kk = lerp(o.k0, o.k1, u); p.px = p.x; p.py = p.y;
    p.x += vx + (gx - p.x) * kk; p.y += vy + (gy - p.y) * kk;
  }
  ch.ok = true;
  for(k = 0; k < 3; k++) for(i = 1; i < n; i++){ p = ch[i]; q = ch[i - 1]; var ex = p.x - q.x, ey = p.y - q.y, d = Math.sqrt(ex * ex + ey * ey) || 0.001, df = (d - seg) / d;
    if(i === 1){ p.x -= ex * df; p.y -= ey * df; } else { p.x -= ex * df * 0.5; p.y -= ey * df * 0.5; q.x += ex * df * 0.5; q.y += ey * df * 0.5; } if(p.y > o.floor) p.y = o.floor; }
}
function clothDraw(src, w0, w1, fill, hi, flash, wv){
  var n = src.length, i, L = [], Rr = [], ch = [];
  // a travelling ripple laid across the line, so the cloth is never a straight board
  for(i = 0; i < n; i++){ var a0 = src[Math.max(0, i - 1)], b0 = src[Math.min(n - 1, i + 1)], ux = b0.x - a0.x, uy = b0.y - a0.y, ud = Math.sqrt(ux * ux + uy * uy) || 1, uu = i / (n - 1), off = Math.sin(wv.t * wv.fq - i * 1.15 + wv.ph) * wv.amp * uu + Math.sin(wv.t * wv.fq * 0.47 - i * 0.6 + wv.ph * 2) * wv.amp * 0.5 * uu;
    ch.push({ x: src[i].x - uy / ud * off, y: src[i].y + ux / ud * off }); }
  for(i = 0; i < n; i++){ var a = ch[Math.max(0, i - 1)], b = ch[Math.min(n - 1, i + 1)], tx = b.x - a.x, ty = b.y - a.y, d = Math.sqrt(tx * tx + ty * ty) || 1, u = i / (n - 1), w = lerp(w0, w1, Math.sin(Math.min(1, u * 1.15) * 1.5708)) * 0.5;
    L.push(ch[i].x - ty / d * w, ch[i].y + tx / d * w); Rr.push(ch[i].x + ty / d * w, ch[i].y - tx / d * w); }
  function side(P, from, to, st){ for(var j = from; j !== to; j += st){ var mx = (P[j * 2] + P[(j + st) * 2]) / 2, my = (P[j * 2 + 1] + P[(j + st) * 2 + 1]) / 2; ctx.quadraticCurveTo(P[j * 2], P[j * 2 + 1], mx, my); } }
  var e = n - 1, tx2 = ch[e].x - ch[e - 1].x, ty2 = ch[e].y - ch[e - 1].y, dd = Math.sqrt(tx2 * tx2 + ty2 * ty2) || 1; tx2 /= dd; ty2 /= dd;
  ctx.beginPath(); ctx.moveTo(L[0], L[1]); side(L, 1, e, 1); ctx.lineTo(L[e * 2], L[e * 2 + 1]);
  // a torn hem: three points with notches between
  for(i = 1; i <= 5; i++){ var q = i / 6, hx2 = lerp(L[e * 2], Rr[e * 2], q), hy2 = lerp(L[e * 2 + 1], Rr[e * 2 + 1], q), out = i % 2 ? 4.5 + (i === 3 ? 2.5 : 0) : -3; ctx.lineTo(hx2 + tx2 * out, hy2 + ty2 * out); }
  ctx.lineTo(Rr[e * 2], Rr[e * 2 + 1]); side(Rr, e - 1, 0, -1); ctx.lineTo(Rr[0], Rr[1]); ctx.closePath();
  ctx.fillStyle = flash ? '#ffffff' : fill; ctx.fill(); ctx.strokeStyle = flash ? '#ffffff' : INK; ctx.lineWidth = 1.5; ctx.lineJoin = 'round'; ctx.stroke();
  if(hi && !flash){ ctx.strokeStyle = hi; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; ctx.beginPath();
    for(i = 1; i < n; i++){ var fx2 = lerp(ch[i].x, L[i * 2], 0.5), fy2 = lerp(ch[i].y, L[i * 2 + 1], 0.5); if(i === 1) ctx.moveTo(fx2, fy2); else ctx.lineTo(fx2, fy2); } ctx.stroke(); }
}
// ---------- the swing: one clean blade of light, thin at the tail and full behind the hammer head. It is whole on the frame of the blow, then closes up and is gone ----------
function crescent(R, a0, a1, wMax, col, alpha){
  var N = 24, i, u, th, w, O = [], I = [];
  for(i = 0; i <= N; i++){ u = i / N; th = lerp(a0, a1, u); w = wMax * 2.94 * Math.pow(u, 1.6) * Math.pow(1 - u, 0.45); O.push(Math.cos(th) * R, Math.sin(th) * R); I.push(Math.cos(th) * (R - w), Math.sin(th) * (R - w)); }
  ctx.globalAlpha = alpha; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(O[0], O[1]); for(i = 1; i <= N; i++) ctx.lineTo(O[i * 2], O[i * 2 + 1]); for(i = N; i >= 0; i--) ctx.lineTo(I[i * 2], I[i * 2 + 1]); ctx.closePath(); ctx.fill();
}
function drawSwing(h, a, f, hx, feet, face){
  if(f.drawnSweep){ drivenSweepTrail(a,f); return; }
  var light = a.kind === 'light', t0, t1, as, an, painted = f.s === 'gpose', floor = painted && a.dirn !== 'up';
  if(light){ if(a.dirn === 'fwd' && a.n === 0) return; t0 = 1; t1 = a.a1; } else if(a.kind === 'heavy'){ t0 = 22; t1 = 22; } else return;
  // a blow that ends on the floor is drawn whole on the frame it lands; a sweep grows with the hammer
  if(floor){ if(light) t0 = t1 = a.a0; if(a.t < t0) return; as = -2.45; an = 0.56; t1 += 2; }
  else { if(a.t < t0) return; as = swingAng(a, t0) * D2R; an = swingAng(a, Math.min(a.t, t1)) * D2R; }
  var after = a.t > t1 ? Math.min(1, Math.floor((a.t - t1 + 1) / 2) / 3) : 0; if(after >= 1) return;
  var big = a.kind === 'heavy' || (light && a.n === 2 && a.dirn === 'fwd'), R = painted ? 84 : 92, W = a.kind === 'heavy' ? 36 : big ? 30 : 26, col = big ? '#ff5d7c' : '#b79bff';
  var span = an - as; if(Math.abs(span) > 3.3) as = an - (span > 0 ? 3.3 : -3.3);
  as = lerp(as, an, after * 0.8); var k = 1 - after * 0.6;
  if(Math.abs(an - as) < 0.12) return;
  ctx.save(); ctx.translate(hx, feet); ctx.scale(face, 1); ctx.translate(painted ? 4 : f.ham ? f.ham[0] : 4, painted ? -44 : f.ham ? f.ham[1] : -44);
  ctx.globalCompositeOperation = 'lighter'; crescent(R + 5, as, an, W * k * 1.3, col, 0.5 * (1 - after));
  ctx.globalCompositeOperation = 'source-over'; crescent(R, as, an, W * k, '#ffffff', 1 - after * 0.3);
  ctx.restore(); ctx.globalAlpha = 1;
  var am = (as + an) / 2; addLight(hx + face * (4 + Math.cos(am) * R * 0.8), feet - 44 + Math.sin(am) * R * 0.8, 150, 0.9 * (1 - after));
}
var HV = { hy: 0, hv: 0, kick: 0, turnT: 0, skid: 0, hurt: false, rk: -1, last2: -1, sq: 0, sqv: 0, face: 1, ground: true, vy: 0, dash: 0, atkOn: false, lean: 0, last: -1, run: false };
function cellPt(m, px, py, hx, fy, fxs, sx, sy, rot){ var lx = fxs * sx * (px - m.ax) * HERO_SC, ly = sy * (py - m.ay) * HERO_SC, c = Math.cos(rot), s = Math.sin(rot); return [hx + lx * c - ly * s, fy + lx * s + ly * c]; }
function drawHero(t, al){
  if(!spritesReady()) return drawHeroRig(t, al);
  var h = hero; if(h.dead && G.deadT > 8) return;
  var hx = lerp(h.ox, h.x, al) + PW / 2, feet = lerp(h.oy, h.y, al) + PH, a = h.atk, flash = h.flash > 7;
  var face = (h.wall && !h.onGround && !a && h.dashT <= 0) ? -h.wall : h.face;
  // knocked back: he reels facing whatever struck him
  var hurt = !h.dead && h.lock > 0 && Math.abs(h.knockVX) > 0.4 && !a && h.dashT <= 0;
  if(hurt) face = h.knockVX > 0 ? -1 : 1;
  // secondary motion: a squash-and-stretch spring kicked by take-off, landing, dash and impact; a skidding turn; a lean into speed
  if(G.frame !== HV.last && G.freeze <= 0){
    HV.last = G.frame; HV.hurt = hurt;
    var running = h.onGround && Math.abs(h.vx) > 0.6 && !a;
    if(HV.ground && !h.onGround && h.vy < -4){ HV.sqv += 0.085; HV.kick += 2.2; }
    if(!HV.ground && h.onGround){ HV.sq = -clamp(0.06 + HV.vy * 0.012, 0.06, 0.2); HV.kick += clamp(HV.vy * 0.55, 1.5, 6.5); }
    if(h.dashT > 0 && HV.dash <= 0){ HV.sq = -0.1; HV.sqv = 0; ring(hx - face * 8, feet - 32, 30, 'rgba(235,225,255,0.9)', 12); for(var dq = 0; dq < 6; dq++) part(hx - face * rnd(0, 26), feet - rnd(10, 62), -face * rnd(5, 10), 0, rnd(8, 15), rnd(2, 3.2), '#e9e0ff', 'spark', 0); }
    // setting off and pulling up: the body snaps into the run and brakes out of it
    if(running && !HV.run && h.onGround){ HV.sqv += 0.05; HV.kick -= 1.6; dust(hx - face * 10, feet, 3, -face); }
    if(!running && HV.run && h.onGround && !a && h.dashT <= 0){ HV.sq = -0.07; HV.kick += 2.4; dust(hx + face * 12, feet, 3, face); }
    HV.run = running;
    var atkOn = !!(a && ((a.kind === 'light' && a.t >= (a.n === 2 && a.dirn === 'fwd' ? a.a0 : a.a1)) || (a.kind === 'heavy' && a.t >= 22)));
    if(atkOn && !HV.atkOn) HV.sqv -= a.kind === 'heavy' ? 0.09 : 0.04;
    HV.atkOn = atkOn; HV.ground = h.onGround; HV.vy = h.vy; HV.dash = h.dashT;
    HV.sqv += -HV.sq * 0.24; HV.sqv *= 0.72; HV.sq += HV.sqv;
    // turning at a run: he digs his heels in, still facing the way he was going, then snaps round. From a stand it is a plain snap.
    if(face !== HV.face){
      if(hurt || a || !h.onGround || h.dashT > 0 || Math.abs(h.vx) <= 1.6){ HV.face = face; HV.turnT = hurt ? 0 : 3; HV.skid = 0; HV.kick += 1.6; }
      else if(HV.skid === 0){ HV.skid = 7; HV.kick += 1.2; dust(hx + HV.face * 14, feet, 4, HV.face); }
      else if(HV.skid === 1){ HV.face = face; HV.turnT = 3; HV.skid = 0; HV.kick += 1.6; }
    } else HV.skid = 0;
    if(HV.skid > 1) HV.skid--;
    if(HV.turnT > 0) HV.turnT--;
    HV.lean += ((h.onGround && !HV.skid ? clamp(h.vx * 0.008, -0.035, 0.035) : 0) - HV.lean) * 0.25;
  }
  // Sample the previous-to-current movement step without crossfading silhouettes or changing attack timing.
  var dt = G.freeze > 0 ? 1 : clamp(al, 0, 1), runP = h.runPhase;
  if(h.onGround && Math.abs(h.vx) > 1.5) runP -= (1 - dt) * Math.abs(h.vx) * RUN_RATE;
  var f = heroFrame(h, t, runP), str = (f.str || 0) + HV.sq;
  var step01 = ((runP / 3.1416) % 1 + 1) % 1;
  // The guide plants at 0 and 6; the last two frames of each half-cycle are in flight.
  // Ease those airborne frames up to a subtle 1.6 px apex without lifting the planted feet.
  var flight = f.run && RUN_POSES === 12 ? Math.sin(Math.PI * clamp((step01 - 2 / 3) * 3, 0, 1)) * 1.6 : 0;
  if(f.run) str *= 0.58;
  if(!h.onGround && !a && h.dashT <= 0 && !h.wall && !hurt) str += clamp(Math.abs(h.vy) * 0.008, 0, 0.09);
  var braceLean = f.run ? Math.sin(runP * 2 - 0.55) * 0.012 : 0;
  var sy = 1 + str, sx = 1 - str * 0.62, rot = HV.lean + face * ((f.rot || 0) + (f.spin || 0) + braceLean);
  if(h.focusT > 0){ sy *= 0.9 + Math.sin(t * 20) * 0.006; sx *= 1.05; }
  if(h.dashT > 0){ sx *= 1.1; sy *= 0.96; }
  else if(!h.onGround && !a && !h.wall && !hurt) rot += face * clamp(h.vy * 0.008, -0.1, 0.13);
  if(a && a.kind === 'heavy' && a.t > 10 && a.t < 22) hx += Math.sin(a.t * 2.4) * 0.9;
  var fs = HV.face < 0 ? -1 : 1, fxs = fs * (HV.turnT > 1 ? 0.6 : 1);
  // poses are held and stepped like drawn frames (the body still travels every tick)
  var tq = (G.frame + dt) / 60;
  if(f.idle){ var br = Math.sin(tq * 2.3); sy *= 1 + br * 0.013; sx *= 1 - br * 0.006; }
  var fy = feet + 1 + (f.oy || 0) - flight;
  if(G.frame !== HV.last2 && G.freeze <= 0){ HV.last2 = G.frame;
    // the hammer has weight: its head rides a damped spring, kicked by every footfall, take-off, landing and turn
    if(f.run){
      var contact = Math.floor(h.runPhase / 3.1416);
      if(HV.rk >= 0 && contact !== HV.rk) HV.kick += 0.65;
      HV.rk = contact;
    } else HV.rk = -1;
    var htg = h.onGround ? (f.idle ? Math.sin(tq * 2.3 - 0.9) * 1.1 : 0) : clamp(-h.vy * 0.9, -7, 8);
    HV.prevHy = HV.hy; HV.hv += HV.kick - (HV.hy - htg) * (f.run ? 0.14 : 0.2); HV.kick = 0; HV.hv *= f.run ? 0.73 : 0.8; HV.hy = clamp(HV.hy + HV.hv, -12, 14); }
  hx += fs * (f.ox || 0);
  if(h.onGround){ ctx.fillStyle = 'rgba(3,4,12,0.38)'; ctx.beginPath(); ctx.ellipse(hx, feet + 2, 20 * sx, 4.5, 0, 0, 6.283); ctx.fill(); }
  ctx.save();
  if(h.invuln > 0 && !flash && Math.floor(G.frame / 3) % 2 === 0 && h.dashT <= 0 && G.freeze <= 0) ctx.globalAlpha = 0.45;
  if(f.spin){ ctx.translate(hx, feet - 40); ctx.rotate(fs * f.spin); ctx.translate(-hx, -(feet - 40)); rot -= face * f.spin; }
  // cape: pinned at the collar of whichever pose is showing
  var cm = META[f.s], cp = cm.cape && cm.cape[f.i];
  if(cp && !f.spin){
    var ca = cellPt(cm, cp[0], cp[1], hx, fy, fxs, sx, sy, rot), cax = ca[0] - fs * 2, cay = ca[1] + 1;
    if(!CAPE.a){ CAPE.a = clothNew(8, 6.4); CAPE.b = clothNew(8, 7.2); }
    if(G.frame !== CAPE.last){ CAPE.last = G.frame;
      if(CAPE.face !== fs){ CAPE.a.ok = false; CAPE.b.ok = false; }
      // the line the cloth wants: straight back from the way he is moving, dragged down by its own weight; never forward over the body, never straight up through the head
      var bx = -h.vx - (h.knockVX || 0) * 0.5 - fs * 0.7, by = f.run ? 1.45 : -h.vy * 0.5 + 3, spd = Math.abs(h.vx) + Math.abs(h.vy) * 0.6;
      if(h.dashT > 0) by = 1;
      var bl = Math.sqrt(bx * bx + by * by) || 1; bx /= bl; by /= bl;
      if(bx * fs > -0.3){ bx = -fs * 0.3; by = by < 0 ? -0.954 : 0.954; }
      if(by < -0.5){ by = -0.5; bx = -fs * 0.866; }
      var co = { dx: bx, dy: by, droop: f.run ? 0.037 : by < 0 ? 0.16 : 0.07, t: t, fq: 6 + Math.min(9, spd * 1.3), flut: 0.5 + Math.min(3, spd * 0.5), ph: 0, floor: feet - 1, k0: 0.45, k1: 0.13 };
      clothStep(CAPE.a, cax, cay, co);
      co.ph = 1.7; co.flut *= 1.3; co.k0 = 0.4; co.k1 = 0.1; co.dy += 0.28; co.dx += fs * 0.1; clothStep(CAPE.b, cax - fs * 1.5, cay + 3, co); }
    if(CAPE.sample !== G.frame || !CAPE.current || CAPE.face !== fs){
      CAPE.previous = CAPE.face === fs ? CAPE.current : null; CAPE.face = fs; CAPE.sample = G.frame;
      CAPE.current = [CAPE.a, CAPE.b].map(function(strip){ return strip.map(function(q){ return { x: q.x - cax, y: q.y - cay }; }); });
    }
    var sp2 = Math.abs(h.vx) + Math.abs(h.vy) * 0.6, wv = { t: t, fq: 3 + Math.min(11, sp2 * 2.2), amp: 0.6 + Math.min(2.8, sp2 * 0.55), ph: 0 };
    var cfl = feet - 1;
    function silk(i){ var now = CAPE.current[i], prev = CAPE.previous ? CAPE.previous[i] : now;
      return now.map(function(q,j){ var dx = lerp(prev[j].x, q.x, dt);
        if(f.run) dx = fs * Math.min(0, dx * fs);
        return { x: cax + dx, y: Math.min(cfl, cay + lerp(prev[j].y,q.y,dt)) }; });
    }
    var cA = silk(0), cB = silk(1);
    // During fast poses the cloth streams as one fabric shape behind the far
    // arm. A second torn strip in that silhouette looks like another limb.
    if(!f.run && h.dashT <= 0) clothDraw(cB, 8, 22, '#2a2064', null, flash, { t: t, fq: wv.fq * 0.9, amp: wv.amp * 1.25, ph: 1.9 });
    clothDraw(cA, 10, f.run ? 27 : 24, f.run ? '#30265d' : '#4a3aa6', f.run ? 'rgba(106,157,214,0.50)' : 'rgba(128,108,224,0.7)', flash, wv);
  } else if(CAPE.a){ CAPE.a.ok = false; CAPE.b.ok = false; CAPE.current = null; CAPE.previous = null; }
  // the hammer he carries. Shouldered: the painted staff runs from his fist to his neck, and from there the great head rides out behind, rocking on its spring.
  // Over the hands (wind-up, overhead, slam): the head is laid on after the body.
  var hm = f.ham ? null : cm.ham && cm.ham[f.i], hmp = null, hma = 0, prop = null, arm = null;
  // a frame with no shaft painted in (META prop: [head x, head y, angle, head to grip, head to pommel, where the part over the body starts, rocks]):
  // the whole hammer is laid in. Its head and the shaft behind him go under the body; the length that crosses in front of him goes over it,
  // and his fists and mask (the atlas's second row) close over that. Carried on the shoulder, it rocks in his fist on its spring.
  var pp = !f.ham && cm.prop && cm.prop[f.i];
  if(pp){
    var carry = !!pp[6], rock = lerp(HV.prevHy == null ? HV.hy : HV.prevHy, HV.hy, dt);
    var setAngle = f.run ? RUN_CARRY_ANGLE : pp[2];
    // Flex the brace slightly as the feet strike; it never swings an arm free.
    var pa = setAngle - (carry ? rock / (f.run ? 300 : 145) : 0) + (f.run ? Math.sin(runP * 2) * 0.043 : 0);
    // Lengthen the carry from the fist back, not beyond the gripping hand.
    var carryReach = pp[3] * (carry ? 1.27 : 1);
    var pgx = pp[0] + Math.cos(pp[2]) * pp[3], pgy = pp[1] + Math.sin(pp[2]) * pp[3];
    if(f.run && RUN_LIMB){
      arm = runArmPoints(runP, pgx - Math.cos(pa) * RUN_GRIP_SPAN, pgy - Math.sin(pa) * RUN_GRIP_SPAN);
    }
    hmp = cellPt(cm, pgx - Math.cos(pa) * carryReach, pgy - Math.sin(pa) * carryReach, hx, fy, fxs, sx, sy, rot);
    var grip = cellPt(cm, pgx, pgy, hx, fy, fxs, sx, sy, rot);
    var gx = grip[0] - hmp[0], gy = grip[1] - hmp[1], reach = Math.hypot(gx, gy);
    hma = Math.atan2(gy, gx * fs);
    var propScale = reach / Math.max(1, pp[3]);
    // A pose without a visible grip (dash / wall slide) keeps the shaft behind the body only.
    var tucked = carry && pp[5] >= pp[4];
    var from = f.run ? reach * 0.69 : pp[5] * propScale;
    prop = { tail: carry ? reach : pp[4] * propScale, from: tucked ? reach : from, carry: carry };
    if(prop.from > 0) drawPropHammer(hmp[0], hmp[1], hma, fs, prop.tail, 0, carry); hm = null;
  }
  if(hm){
    if(hm[3]){ hmp = cellPt(cm, hm[0], hm[1], hx, fy, fs, sx, sy, rot); hma = hm[2] + rot * fs; }
    else { var hdl = -HV.hy / 60, hb = HAMBACK / HERO_SC; hmp = cellPt(cm, hm[0] - Math.cos(hm[2] + hdl) * hb, hm[1] - Math.sin(hm[2] + hdl) * hb, hx, fy, fs, sx, sy, rot); hma = hm[2] + hdl + rot * fs;
      drawBigHammer(hmp[0], hmp[1], hma, fs, HAMBACK + 7); }
  }
  drawRunArm(arm, hx, fy, fxs, sx, sy, rot, flash, true);
  var useDrive = !!(DRIVEN_SWEEP_ART && a && a.kind === 'light' && a.dirn === 'fwd' && a.n === 1 && h.onGround && !a.air && f.s === 'gact' && f.i === 7);
  if(useDrive){
    // Keep feet with the physics body instead of dragging the whole cel with
    // the old attack pose offset. Chest and arms carry the drive.
    drivenSweep(a,f,hx-fs*(f.ox||0),feet+1,fs,fxs,1,1,HV.lean,flash,Math.max(0,a.t-1+dt));
  } else {
  drawCell(f.s, f.i, hx, fy, HERO_SC, fxs, { sx: sx, sy: sy, rot: rot, canvas: flash ? FLASHC[f.s] : undefined });
  if(prop){ if(prop.from < prop.tail) drawPropHammer(hmp[0], hmp[1], hma, fs, prop.tail, prop.from, prop.carry); drawCell(f.s, f.i, hx, fy, HERO_SC, fxs, { sx: sx, sy: sy, rot: rot, row: 1, canvas: flash ? FLASHC[f.s] : undefined }); }
  // The second fist closes over the same visible shaft as the painted grip.
  drawRunArm(arm, hx, fy, fxs, sx, sy, rot, flash, false);
  if(f.ham){
    // One readable hammer silhouette. The drawn swing arc supplies the trail, not extra hammers.
    var swingRender = f.ham[2];
    if(a && a.kind === 'light'){
      var ra = swingAng(a, Math.max(0, a.t - 1 + dt));
      swingRender = (a.dirn === 'up' ? Math.max(ra, UPEND) : ra) * D2R - 1.5708;
    }
    if(SWING_HANDS && f.s === 'gact' && f.i === 7){
      var palm = cellPt(cm,SWING_PALM[0],SWING_PALM[1],hx,fy,fxs,sx,sy,rot);
      drawHammerSprite(palm[0],palm[1],fs,swingRender);
      drawSwingHands(palm[0],palm[1],fs,swingRender,flash);
    } else {
      drawHammerSprite(hx + fs * f.ham[0], feet + f.ham[1] * sy, fs, swingRender);
      if(cm.prop) drawCell(f.s, f.i, hx, fy, HERO_SC, fxs, { sx: sx, sy: sy, rot: rot, row: 1, canvas: flash ? FLASHC[f.s] : undefined });
    } }
  if(hm && hm[3]) drawBigHammer(hmp[0], hmp[1], hma, fs, 1);
  }
  ctx.restore();
  if(f.guard) drawGuard(hx, feet, face, t);
  drawWard(hx, feet);
  // the eyes burn: a tight ember that breathes, flaring on a strike or while focusing. Kept small so the white mask stays the brightest shape on him
  var ey = cm.eyes && cm.eyes[f.i];
  if(ey && !flash){ var ep = cellPt(cm, ey[0], ey[1], hx, fy, fxs, sx, sy, f.spin ? 0 : rot), ex2 = ep[0], ey2 = ep[1], fl = 0.5 + 0.12 * Math.sin(t * 5.3) + 0.06 * Math.sin(t * 13.1) + (a ? 0.3 : 0) + (h.focusT > 0 ? 0.35 : 0) + (h.dashT > 0 ? 0.25 : 0);
    if(!f.spin){ glowAt('gold', ex2, ey2, 11 + fl * 8, Math.min(0.45, fl * 0.45)); glowAt('gold', ex2, ey2, 5, 0.45); }
    addLight(ex2, ey2, 70, 0.5);
    // the lens streak from the title art: a thin blade of light across the eyes
    if(!f.spin){ ctx.save(); ctx.globalCompositeOperation = 'lighter'; var sl = 9 + fl * 11, sg = ctx.createLinearGradient(ex2 - sl, 0, ex2 + sl, 0); sg.addColorStop(0, 'rgba(255,170,40,0)'); sg.addColorStop(0.5, 'rgba(255,225,140,' + Math.min(0.8, 0.3 + fl * 0.4) + ')'); sg.addColorStop(1, 'rgba(255,170,40,0)');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(ex2 - sl, ey2); ctx.lineTo(ex2, ey2 - 0.9); ctx.lineTo(ex2 + sl, ey2); ctx.lineTo(ex2, ey2 + 0.9); ctx.closePath(); ctx.fill(); ctx.restore(); } }
  CLAW_HAND = f.claw && cm.fist && cm.fist[f.i] ? cellPt(cm, cm.fist[f.i][0], cm.fist[f.i][1], hx, fy, fxs, sx, sy, rot) : null;
  if(f.fist > 0 && cm.fist && cm.fist[f.i]){
    // the punch: a red crystal streak driven through the leading fist
    var fp = cellPt(cm, cm.fist[f.i][0], cm.fist[f.i][1], hx, fy, fxs, sx, sy, rot);
    ctx.save(); ctx.translate(fp[0], fp[1]); ctx.scale(face, 1); ctx.globalCompositeOperation = 'lighter';
    var fg = ctx.createLinearGradient(-60, 0, 16, 0); fg.addColorStop(0, 'rgba(255,60,90,0)'); fg.addColorStop(0.55, 'rgba(255,70,100,' + (0.75 * f.fist) + ')'); fg.addColorStop(1, 'rgba(255,230,235,' + f.fist + ')');
    ctx.fillStyle = fg; ctx.beginPath(); ctx.moveTo(-60, -3); ctx.lineTo(0, -11); ctx.lineTo(16, 0); ctx.lineTo(0, 11); ctx.lineTo(-60, 3); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,240,240,' + f.fist + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(8, 0, 10 + (1 - f.fist) * 14, -1.1, 1.1); ctx.stroke();
    ctx.restore(); glowAt('red', fp[0], fp[1], 90, 0.7 * f.fist);
  }
  if(G.burstT > 0){ G.burstT--; glowAt('white', hx, feet - 34, 420 * (1 - G.burstT / 16) + 80, G.burstT / 16); glowAt('teal', hx, feet - 34, 520, 0.6 * G.burstT / 16); }
  if(a) drawSwing(h, a, f, hx, feet, face);
  if(h.focusT > 0 || (a && a.kind === 'heavy' && a.t < 22)) glowAt('red', hx + face * 10, feet - 40, 50 + (h.focusT > 0 ? h.focusT / 54 : a.t / 22) * 50, 0.5);
  addLight(hx, feet - 34, 230, 0.95);
  glowAt('violet', hx, feet - 34, 130, 0.10);
}
function drawGhosts(){
  if(!spritesReady()) return drawGhostsRig();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for(var i = 0; i < ghosts.length; i++){ var g = ghosts[i]; ctx.globalAlpha = (g.life / 16) * 0.5; drawCell('gact', 2, g.x + PW / 2, g.y + PH + 1, HERO_SC, g.face, { sx: 1.1, sy: 0.96, canvas: GHOSTC.gact }); }
  ctx.restore();
}
// ---------- the two painted cave creatures, in the dark palette ----------
function drawSlimeArt(e, cx, by, t){
  if(!ATL.foes) return drawSlimeRig(e, cx, by, t);
  var tell = e.state === 'tell', sx = 1, sy = 1, tr = 0, idx = 2, sc = e.w * 1.55 / 100;
  if(tell){ var u = clamp(e.t / 28, 0, 1); idx = 0; sy = 1 - 0.18 * u; sx = 1 + 0.14 * u; tr = Math.sin(e.t * 2.3) * 1.8 * u; }
  else if(e.state === 'lunge'){ idx = e.onGround === false || e.vy < 0 ? 1 : 2; sc *= 0.8; }
  else if(e.state === 'recover'){ idx = 0; var r = Math.min(1, e.t / 30); sy = 0.84 + r * 0.16; sx = 1.12 - r * 0.12; }
  else { var b = Math.sin(t * 5 + e.ph); sy = 1 + b * 0.07; sx = 1 - b * 0.05; }
  drawCell('foes', idx, cx + tr, by + 2, sc, e.dir < 0 ? -1 : 1, { sx: sx, sy: sy });
  if(tell){ ctx.save(); ctx.globalCompositeOperation = 'lighter'; drawCell('foes', idx, cx + tr, by + 2, sc, e.dir < 0 ? -1 : 1, { sx: sx, sy: sy, canvas: FLASHC.foes, alpha: 0.25 + 0.25 * Math.sin(e.t * 0.9) }); ctx.restore(); }
  glowAt('teal', cx, by - e.h * 0.5, tell ? 150 : 90, tell ? 0.5 : 0.26); addLight(cx, by - 14, 90, 0.5);
}
function drawShriekerArt(e, cx, cy, t){
  if(!ATL.foes) return drawShriekerRig(e, cx, cy, t);
  var st = e.state, tell = st === 'tell', sc = e.w * 2.5 / 117, idx = 3, sy = 1, sx = 1;
  if(st === 'hang'){ sy = -1; }
  else if(tell){ idx = 4; sy = -1; sx = 1 + Math.sin(e.t * 1.6) * 0.05; }
  else { var fl = Math.sin(e.anim * (st === 'dive' ? 28 : 18)); idx = fl > 0 ? 5 : 4; sy = 1 + fl * 0.08; }
  var m = META.foes, d = (e.vx || 0) < 0 ? -1 : 1;
  drawCell('foes', idx, cx, cy + (sy < 0 ? -1 : 1) * m.h * 0.5 * sc, sc, d, { sx: sx, sy: sy });
  if(tell){ ctx.save(); ctx.globalCompositeOperation = 'lighter'; drawCell('foes', idx, cx, cy - m.h * 0.5 * sc, sc, d, { sx: sx, sy: sy, canvas: FLASHC.foes, alpha: 0.3 + 0.3 * Math.sin(e.t * 0.8) }); ctx.restore(); }
  glowAt(tell ? 'gold' : 'violet', cx, cy, tell ? 130 + Math.sin(e.t * 0.8) * 20 : 70, tell ? 0.6 : 0.3);
}
