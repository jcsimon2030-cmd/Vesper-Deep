// ================= THE CLAW: the grapple in Vesper's left gauntlet =================
// A three-pronged gold claw on a bronze cable, fired from the port in the palm of the fist he punches with (the design sheet's
// "grapple deployed"). It bites whatever it is thrown at, and what happens next depends on which of the two is the heavier:
//   an anchor ring hung in the rock       it reels him in, then lets him go with his second jump and his air dash given back;
//   one of the lesser Tuned, or a bird    it reels that in to him, off its feet or out of the air, and open for a moment;
//   a Warden, a big Tender, a boss        too heavy to move, so it reels him in to it instead. Thrown at the front of a Warden's
//                                         raised shield, it wrenches the shield aside and leaves him reeling.
// It hurts nothing: the hammer is still the only thing that rings the dust out of them.
// Every number is here, in 60 Hz ticks and pixels.
var CLAW = {
  range: 350,                 // how far the cable reaches
  cone: 0.62,                 // how far off his aim (radians) a target may sit and still be taken
  fly: 26, back: 34,          // the claw's speed out, and home again
  bite: 5,                    // the pause when it bites, before the cable pulls
  zip0: 7, zip: 15, zipAcc: 1.3, zipMax: 44,   // reeling him in: speed at the start, top speed, gain each tick, give up after
  hang: 22,                   // how far below a ring he comes to rest (his middle, so his hand is at the ring)
  yankT: 14,                  // ticks to reel a lesser one in
  gap: 30,                    // the room left between him and a thing reeled in to him
  open: 40,                   // how long a reeled-in one stays off balance
  wrench: 90,                 // how long a Warden reels once his shield is wrenched aside
  cd: 6,                      // before it can be thrown again, once it is home
  aim: { fwd: -0.32, up: -0.95, upOnly: -1.35, down: 0.6 },  // aim (radians off straight ahead; up is negative) for no stick, up and forward, up, down in the air
  rel: { x: 6.5, y: -8.5 },   // the swing he is let go with off a ring
  heavy: ['sentinel', 'cantor', 'boss']
};
SFX.clawFire = function(){ noise(0.14, 0.07, 2600, 'bandpass', 900, 0, 1.6); tone(330, 0.12, 'square', 0.03, 660); tone(1760, 0.06, 'sine', 0.025, 2200, 0.02, true); };
SFX.clawBite = function(){ tone(1175, 0.09, 'square', 0.05, 900); tone(2349, 0.16, 'sine', 0.04, 0, 0.01, true); noise(0.06, 0.12, 4200, 'highpass'); tone(110, 0.1, 'sine', 0.08, 70); };
SFX.clawReel = function(){ for(var i = 0; i < 5; i++) tone(1400 - i * 90, 0.03, 'square', 0.018, 0, i * 0.035); noise(0.2, 0.05, 1800, 'bandpass', 700, 0, 1.4); };
SFX.clawClank = function(){ tone(900, 0.08, 'square', 0.05, 500); noise(0.08, 0.1, 3000, 'bandpass', 900); };
SFX.clawWrench = function(){ tone(160, 0.3, 'sawtooth', 0.1, 70); noise(0.3, 0.14, 1200, 'bandpass', 300, 0, 1.2); bellTone(330, 0.08, 1.2, 0.05); };
var CLAW_HAND = null, clawSeen = null;
function clawHeavy(e){ return CLAW.heavy.indexOf(e.type) >= 0 || !!e.big; }
function clawHand(h){ return [h.x + h.w / 2 + h.face * 26, h.y + h.h * 0.36]; }
function clawAim(h){ var side = held.left || held.right; return held.up ? (side ? CLAW.aim.up : CLAW.aim.upOnly) : (held.down && !h.onGround) ? CLAW.aim.down : CLAW.aim.fwd; }
function clawFoeCentre(e){ if(e.type === 'boss') return [e.x, e.y]; var b = foeBox(e); return [b.x + b.w / 2, b.y + b.h / 2]; }
// what it can take: the rings, and anything still worn by the dust that is not hiding from the hammer
function clawTargets(){
  var out = [], i, e, c;
  for(i = 0; i < L.anchors.length; i++) out.push({ k: 'anchor', a: L.anchors[i], x: L.anchors[i].x, y: L.anchors[i].y });
  for(i = 0; i < enemies.length; i++){
    e = enemies[i]; if(e.dead || e.dying || e.yank || e.type === 'swarm') continue;
    if(e.type === 'cantor' && (e.inv || /^(wait|intro|rage|die|rest)$/.test(e.state))) continue;
    c = clawFoeCentre(e); out.push({ k: 'foe', e: e, x: c[0], y: c[1] });
  }
  if(boss && G.fight && !boss.dead && !boss.inv && !/^(sleep|intro|dying|rescue)$/.test(boss.state)) out.push({ k: 'foe', e: boss, x: boss.x, y: boss.y });
  return out;
}
// the one it would take now: inside the cable's reach, in front of him, near his aim, and in plain sight; rings first while he is in the air
function clawPick(h, face){
  var f = face || h.face, hd = [h.x + h.w / 2 + f * 26, h.y + h.h * 0.36], th = clawAim(h), best = null, bs = 1e9, ts = clawTargets();
  for(var i = 0; i < ts.length; i++){
    var t = ts[i], dx = t.x - hd[0], dy = t.y - hd[1], d = Math.hypot(dx, dy);
    if(d > CLAW.range || d < 16 || dx * f < (held.up ? -40 : -12)) continue;
    var da = Math.abs(Math.atan2(dy, dx * f) - th); if(da > CLAW.cone) continue;
    if(!losClear(hd[0], hd[1], t.x, t.y)) continue;
    var s = d * (1 + 1.6 * da) * (t.k === 'anchor' && !h.onGround ? 0.75 : 1);
    if(s < bs){ bs = s; best = t; }
  }
  return best;
}
function clawFire(h){
  var dir = (held.right ? 1 : 0) - (held.left ? 1 : 0); if(dir) h.face = dir;
  var hd = clawHand(h), tg = clawPick(h), th = clawAim(h);
  var ang = tg ? Math.atan2(tg.y - hd[1], tg.x - hd[0]) : Math.atan2(Math.sin(th), h.face * Math.cos(th));
  h.claw = { st: 'fly', t: 0, x: hd[0], y: hd[1], ox: hd[0], oy: hd[1], tg: tg, ang: ang, pose: 1,
    ex: hd[0] + Math.cos(ang) * CLAW.range, ey: hd[1] + Math.sin(ang) * CLAW.range };
  h.atk = null; h.atkBuf = 0; h.heavyBuf = 0; h.comboN = 0;
  sfx('clawFire');
  G.claws = (G.claws || 0) + 1;
}
function clawHome(h){ var c = h.claw; if(!c) return; if(c.st === 'zip') clawLetGo(h, false); c.st = 'back'; c.t = 0; c.pose = 0; c.tg = null; h.zip = null; }
// he is let go: off a ring with a swing and everything given back; at a foe, stopped short of it
function clawLetGo(h, arrived){
  var c = h.claw, z = h.zip; h.zip = null; if(!c) return;
  var ux = Math.cos(c.zang || 0), uy = Math.sin(c.zang || 0);
  if(c.tg && c.tg.k === 'anchor'){
    h.vx = ux * CLAW.rel.x; h.vy = Math.min(uy * 9, CLAW.rel.y); h.airJump = 1; h.airDash = true; h.jumpCut = true; h.bounceT = 10;
    if(arrived){ sfx('jump'); ring(c.x, c.y, 34, 'rgba(255,220,150,0.85)', 12); }
  } else if(c.tg){ h.vx = ux * 2; h.vy = Math.min(h.vy, -2.5); h.airJump = 1; h.airDash = true; }
  else if(z){ h.vx = z.vx * 0.5; h.vy = z.vy * 0.5; }
  c.st = 'back'; c.t = 0; c.pose = 0; c.tg = null;
}
// called from heroTick before he moves: throw it, fly it, bite, reel, bring it home
function clawTick(h, inp){
  if(h.clawCD > 0) h.clawCD--;
  if(take('claw')) h.clawBuf = 12; else if(h.clawBuf > 0) h.clawBuf--;
  if(h.dead || G.mode !== 'play'){ h.claw = null; h.zip = null; h.clawBuf = 0; return; }
  var c = h.claw, a = h.atk;
  if(!c){
    // a press a moment early is kept until it can be thrown
    if(!(h.clawBuf > 0) || h.clawCD > 0 || G.freeze > 0 || h.lock > 0 || h.focusT > 0 || h.dashT > 0 || h.guardT > 0 || (a && a.kind !== 'light')) return;
    h.clawBuf = 0; clawFire(h); c = h.claw;
  }
  c.t++; c.ox = c.x; c.oy = c.y;
  var hd = clawHand(h), tg = c.tg;
  // a foe it was thrown at can die, or be let go, before it bites
  if(tg && tg.k === 'foe'){
    var fe = tg.e;
    if(fe.dead || fe.dying || (fe.type === 'boss' && (fe.inv || /^(dying|rescue)$/.test(fe.state)))){ if(c.st === 'zip') clawLetGo(h, false); else { c.st = 'back'; c.t = 0; c.pose = 0; c.tg = tg = null; } }
    else if(!fe.yank){ var fc = clawFoeCentre(fe); tg.x = fc[0]; tg.y = fc[1]; }
  }
  if(h.lock > 0 && c.st !== 'back'){ clawHome(h); }   // struck: the cable is torn out of his hand
  if(c.st === 'fly'){
    var gx = tg ? tg.x : c.ex, gy = tg ? tg.y : c.ey, dx = gx - c.x, dy = gy - c.y, d = Math.hypot(dx, dy) || 1;
    c.ang = Math.atan2(dy, dx);
    if(d <= CLAW.fly){
      c.x = gx; c.y = gy;
      if(tg){ c.st = 'bite'; c.t = 0; sfx('clawBite'); burst(gx, gy, 6, '#ffe2a0', 4, 'spark', 14, 3); ring(gx, gy, 26, 'rgba(255,214,130,0.95)', 10); hitstop(2); }
      else { c.st = 'back'; c.t = 0; c.pose = 0; }
    } else {
      var nx = c.x + dx / d * CLAW.fly, ny = c.y + dy / d * CLAW.fly;
      if(solidAt(L, Math.floor(nx / T), Math.floor(ny / T))){ c.x = nx; c.y = ny; sfx('clawClank'); burst(nx, ny, 5, '#ffd08a', 3.5, 'spark', 12, 2.5); c.st = 'back'; c.t = 0; c.pose = 0; c.tg = null; }
      else { c.x = nx; c.y = ny; }
    }
  } else if(c.st === 'bite'){
    c.x = tg.x; c.y = tg.y;
    if(c.t >= CLAW.bite){
      if(tg.k === 'anchor'){ c.st = 'zip'; c.t = 0; sfx('clawReel'); }
      else {
        var e = tg.e, ecx = clawFoeCentre(e)[0];
        if(e.type === 'sentinel' && e.guard && e.state !== 'strike' && e.state !== 'stagger' && (heroCX() - ecx) * e.dir > 0){
          // the shield is wrenched aside: he reels, open, but the grip is not broken (no riposte for it)
          e.guard = false; e.state = 'stagger'; e.t = Math.max(0, 170 - CLAW.wrench); e.grip = 0; e.rip = true; e.kvx = (ecx < heroCX() ? 1 : -1) * 3;
          sfx('clawWrench'); shake(6, 0, 0); hitstop(4); burst(ecx + e.dir * 30, e.y + 40, 12, '#e8f6ff', 5, 'spark', 20, 3);
          toastOnce('wrench', 'The claw wrenches a raised shield aside. Strike him while he reels.');
          c.st = 'back'; c.t = 0; c.pose = 0; c.tg = null; G.wrenches = (G.wrenches || 0) + 1;
        } else if(clawHeavy(e)){ c.st = 'zip'; c.t = 0; sfx('clawReel'); }
        else { clawYankStart(e, h); c.st = 'yank'; c.t = 0; sfx('clawReel'); }
      }
    }
  } else if(c.st === 'zip'){
    // reeled in: straight at the ring (or the foe), faster as the cable takes up
    var px, py, hcx = heroCX(), hcy = heroCY();
    if(tg.k === 'anchor'){ px = tg.x; py = tg.y + CLAW.hang; }
    else { var fb = tg.e.type === 'boss' ? { x: tg.e.x - tg.e.w / 2, w: tg.e.w } : foeBox(tg.e), side = hcx < tg.x ? -1 : 1; px = tg.x + side * (fb.w / 2 + h.w / 2 + 18); py = tg.e.type === 'boss' ? hcy : Math.min(hcy, tg.e.y + tg.e.h - h.h / 2 - 1); }
    var zx = px - hcx, zy = py - hcy, zd = Math.hypot(zx, zy) || 1, v = Math.min(CLAW.zip, CLAW.zip0 + c.t * CLAW.zipAcc);
    c.zang = Math.atan2(zy, zx); c.x = tg.x; c.y = tg.y;
    if(Math.abs(zx) > 6) h.face = zx > 0 ? 1 : -1;
    if(inp.jumpP){ clawLetGo(h, false); h.vy = Math.min(h.vy, -10.5); h.airJump = 1; inp.jumpP = false; inp.jump = true; sfx('jump'); return; }
    if(zd <= v + 2 || (h.zip && h.zip.hit) || c.t > CLAW.zipMax || h.atkBuf > 0 || h.heavyBuf > 0 || h.dashT > 0){ clawLetGo(h, zd <= v + 2 || (h.zip && h.zip.hit && zd < 70)); return; }
    h.zip = { vx: zx / zd * v, vy: zy / zd * v, hit: false };
    if(c.t % 3 === 0) ghosts.push({ x: h.x, y: h.y, face: h.face, life: 12 });
  } else if(c.st === 'yank'){
    if(!tg || !tg.e.yank){ c.st = 'back'; c.t = 0; c.pose = 0; c.tg = null; }
    else { var yc = clawFoeCentre(tg.e); c.x = yc[0]; c.y = yc[1]; }
  } else if(c.st === 'back'){
    var bx = hd[0] - c.x, by = hd[1] - c.y, bd = Math.hypot(bx, by) || 1;
    c.ang = Math.atan2(-by, -bx);
    if(bd <= CLAW.back){ h.claw = null; h.clawCD = CLAW.cd; return; }
    c.x += bx / bd * CLAW.back; c.y += by / bd * CLAW.back;
  }
}
// a lesser one reeled in: it is carried to just in front of him, and comes to a stop off balance
function clawYankStart(e, h){
  var c = clawFoeCentre(e), side = c[0] < heroCX() ? -1 : 1, fb = foeBox(e), fly = e.type === 'shrieker' || (e.type === 'spitter' && !e.ground);
  var tx = heroCX() + side * (h.w / 2 + fb.w / 2 + CLAW.gap), ty = fly ? heroCY() - 16 : c[1];
  e.yank = { t: 0, x0: c[0], y0: c[1], x1: tx, y1: ty, fly: fly };
  e.vx = 0; e.kvx = 0; e.aimLocked = false; e.flash = 4;
  G.yanks = (G.yanks || 0) + 1;
}
// in enemiesTick, in place of its own thinking while the cable has it
function clawYankStep(e){
  var y = e.yank; y.t++; if(e.flash > 0) e.flash--; if(e.hitT > 0) e.hitT--; e.anim += 1 / 60;
  var u = easeOut(clamp(y.t / CLAW.yankT, 0, 1)), c = clawFoeCentre(e), tx = lerp(y.x0, y.x1, u), ty = lerp(y.y0, y.y1, u);
  if(y.fly){ e.x += tx - c[0]; e.y += ty - c[1]; }
  else { moveBox(L, e, tx - c[0], 0, false); e.vy = Math.min(14, (e.vy || 0) + 0.55); var mv = moveBox(L, e, 0, e.vy, false); e.onGround = mv.hitY > 0; if(mv.hitY) e.vy = 0; }
  if(G.frame % 2 === 0) part(c[0], c[1], -(tx - c[0]) * 0.1, 0, 12, 4, '#ffe3a8', 'spark', 0);
  if(y.t < CLAW.yankT) return;
  e.yank = null; e.dir = heroCX() > e.x + e.w / 2 ? 1 : -1; gripAdd(e, 1);
  // off balance, and open for a moment
  if(e.type === 'slime'){ e.state = 'hurt'; e.t = 0; e.hurtDur = CLAW.open; }
  else if(e.type === 'spitter' && e.ground){ e.state = 'hurt'; e.t = 18 - CLAW.open; }
  else if(e.type === 'shrieker'){ e.state = 'landOpen'; e.t = birdSwoopMove(e).open - CLAW.open - 10; }
  else if(e.type === 'spitter'){ e.state = 'cool'; e.t = (e.bird === 'elite' ? ENEMY_MOVES.volley.open : ENEMY_MOVES.bolt.open) - CLAW.open; }
  burst(e.x + e.w / 2, e.y + e.h / 2, 6, '#ffe2a0', 3, 'spark', 14, 2.5);
  var hc = hero.claw; if(hc && hc.st === 'yank'){ hc.st = 'back'; hc.t = 0; hc.pose = 0; hc.tg = null; }
}
// ---------- drawing ----------
function clawPt(c, al){ return [lerp(c.ox, c.x, al), lerp(c.oy, c.y, al)]; }
function drawClawHead(x, y, ang, open, s){
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s || 1, s || 1);
  // three gold prongs off a bronze collar, open in flight and shut when it bites
  for(var i = -1; i <= 1; i++){
    ctx.save(); ctx.rotate(i * (0.18 + open * 0.55));
    ctx.beginPath(); ctx.moveTo(-2, -2.6); ctx.quadraticCurveTo(9, -4.5 - open * 2, 15, i === 0 ? 0 : -i * 2.5); ctx.quadraticCurveTo(9, 1.5, -2, 2.6); ctx.closePath();
    ctx.fillStyle = '#1b130b'; ctx.lineWidth = 3.4; ctx.strokeStyle = '#1b130b'; ctx.stroke();
    var g = ctx.createLinearGradient(0, -4, 0, 4); g.addColorStop(0, '#fff0b8'); g.addColorStop(0.45, '#f0b94a'); g.addColorStop(1, '#8a5a18'); ctx.fillStyle = g; ctx.fill();
    ctx.restore();
  }
  ctx.beginPath(); ctx.arc(-3, 0, 5.2, 0, 6.2832); ctx.fillStyle = '#1b130b'; ctx.fill();
  ctx.beginPath(); ctx.arc(-3, 0, 3.8, 0, 6.2832); ctx.fillStyle = '#b77a2c'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-3, -2.4); ctx.lineTo(-0.8, 0); ctx.lineTo(-3, 2.4); ctx.lineTo(-5.2, 0); ctx.closePath(); ctx.fillStyle = '#9ff3ff'; ctx.fill();
  ctx.restore();
}
function drawClaw(t, al){
  var h = hero, c = h.claw; if(!c || h.dead) return;
  var hp = CLAW_HAND || [lerp(h.ox, h.x, al) + h.w / 2 + h.face * 26, lerp(h.oy, h.y, al) + h.h * 0.36], p = clawPt(c, al);
  var dx = p[0] - hp[0], dy = p[1] - hp[1], d = Math.hypot(dx, dy);
  if(d > 4){
    // the cable: bronze over a dark core, taut while it pulls, with a little sag as it comes home
    var sag = c.st === 'back' ? Math.min(26, d * 0.12) : c.st === 'fly' ? Math.min(8, d * 0.03) : 0, mx = (hp[0] + p[0]) / 2, my = (hp[1] + p[1]) / 2 + sag;
    ctx.save(); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(hp[0], hp[1]); ctx.quadraticCurveTo(mx, my, p[0], p[1]); ctx.strokeStyle = 'rgba(18,12,8,0.95)'; ctx.lineWidth = 4.6; ctx.stroke();
    ctx.strokeStyle = '#c38c3e'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.setLineDash([3, 6]); ctx.lineDashOffset = -t * 60; ctx.strokeStyle = 'rgba(255,230,170,0.75)'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
  }
  var open = c.st === 'fly' ? 1 : c.st === 'back' ? 0.5 : 0, ang = c.st === 'back' ? Math.atan2(p[1] - hp[1], p[0] - hp[0]) : c.ang;
  drawClawHead(p[0], p[1], ang, open, 1.15);
  glowAt('gold', p[0], p[1], 46, c.st === 'bite' ? 0.75 : 0.4); addLight(p[0], p[1], 70, 0.45);
  if(CLAW_HAND) glowAt('gold', hp[0], hp[1], 30, 0.45);
}
// the rings: bronze, each on a short chain from the rock above, a crystal at its heart. The one the claw would take now is marked.
function drawAnchors(t){
  var pick = clawSeen, i, a;
  for(i = 0; i < L.anchors.length; i++){
    a = L.anchors[i]; if(!seen(a.x, a.y, 60)) continue;
    var top = a.top, x = a.x, y = a.y, sw = Math.sin(t * 1.3 + i) * 1.2;
    ctx.save(); ctx.lineCap = 'round';
    for(var yy = top; yy < y - 14; yy += 9){ ctx.beginPath(); ctx.ellipse(x + sw * (yy - top) / Math.max(1, y - top), yy + 4, 2.6, 4.6, 0, 0, 6.2832); ctx.strokeStyle = 'rgba(14,10,8,0.95)'; ctx.lineWidth = 3.4; ctx.stroke(); ctx.strokeStyle = '#8f6a36'; ctx.lineWidth = 1.6; ctx.stroke(); }
    x += sw;
    ctx.beginPath(); ctx.arc(x, y, 13, 0, 6.2832); ctx.strokeStyle = 'rgba(14,10,8,0.95)'; ctx.lineWidth = 7; ctx.stroke();
    var g = ctx.createLinearGradient(x - 13, y - 13, x + 13, y + 13); g.addColorStop(0, '#ffe3a0'); g.addColorStop(0.5, '#c48a3a'); g.addColorStop(1, '#6e4a1c'); ctx.strokeStyle = g; ctx.lineWidth = 4.2; ctx.stroke();
    var pu = 0.5 + 0.5 * Math.sin(t * 2.6 + i * 1.7);
    ctx.beginPath(); ctx.moveTo(x, y - 7); ctx.lineTo(x + 5, y); ctx.lineTo(x, y + 7); ctx.lineTo(x - 5, y); ctx.closePath(); ctx.fillStyle = 'rgba(150,245,255,' + (0.7 + 0.3 * pu) + ')'; ctx.fill();
    ctx.restore();
    glowAt('teal', x, y, 54 + pu * 10, 0.22 + 0.12 * pu); addLight(x, y, 90, 0.3);
  }
  if(pick && !hero.claw && hero.clawCD <= 0 && !hero.dead && G.mode === 'play'){
    var px = pick.x, py = pick.y, r = pick.k === 'anchor' ? 22 : 30 + Math.min(30, (pick.e.h || 60) * 0.2), sp = t * 1.6;
    ctx.save(); ctx.translate(px, py); ctx.rotate(sp * 0.25); ctx.strokeStyle = 'rgba(255,214,130,0.85)'; ctx.lineWidth = 1.6;
    for(var k = 0; k < 4; k++){ ctx.rotate(1.5708); ctx.beginPath(); ctx.moveTo(r, -5); ctx.lineTo(r + 5, 0); ctx.lineTo(r, 5); ctx.stroke(); }
    ctx.restore();
  }
}
// once a frame: which target the claw would take, for the mark, and the first time a ring is in sight, how the claw works
function clawLook(){
  var h = hero; clawSeen = null;
  if(G.mode !== 'play' || h.dead || h.claw) return;
  var dir = (held.right ? 1 : 0) - (held.left ? 1 : 0);
  clawSeen = clawPick(h, dir || h.face);
  if(clawSeen && clawSeen.k === 'anchor') toastOnce('claw', 'An anchor ring. T throws the claw: it reels him to a ring, and the lesser Tuned to him.');
}
