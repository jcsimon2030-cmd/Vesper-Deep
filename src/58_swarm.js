// ================= THE SWARM: the lattice's dust, loose, with nobody inside it =================
// Where the dust has nothing to wear it lies on the floor as a shimmer. Let him come near and it lifts and gathers into a cloud that hunts
// him through the air. To strike it draws itself into one bright knot (the tell), marks him, and throws itself at him as a spear of dust;
// then it is spread thin and slow for a while (the opening, when every blow does more). It cannot be held by the claw, the dash goes
// straight through it, and the hammer's note scatters it: three notes and it dies.
// Every number is here, in 60 Hz ticks and pixels.
var SWARM = { n: 72, r: 38, wake: 330, rise: 44, speed: 1.6, keep: 150, see: 300, tell: 48, lock: 30, reach: 220, out: 6, hold: 9, recover: 62, cool: 80, hp: 3 };
function swarmMake(e){
  return { type: 'swarm', w: 52, h: 52, hp: SWARM.hp, state: 'dormant', x: e.px - 26, y: e.py - 52, hx0: e.px, hy0: e.py, dir: 1, cool: 0, vx: 0, vy: 0, seed: (e.c * 7 + e.r * 13) % 97 };
}
function swarmC(e){ return [e.x + e.w / 2, e.y + e.h / 2]; }
// the spear: from the knot along the marked line, as far as it has got
function swarmSpear(e){
  var c = swarmC(e), a = e.lashA, u = clamp(e.t / SWARM.out, 0, 1), len = SWARM.reach * easeOut(u);
  if(e.t > SWARM.out + SWARM.hold) len *= 1 - clamp((e.t - SWARM.out - SWARM.hold) / 8, 0, 1);
  return { x0: c[0], y0: c[1], x1: c[0] + Math.cos(a) * len, y1: c[1] + Math.sin(a) * len, len: len };
}
function swarmTick(e, h, hx, hy, alive){
  var c = swarmC(e), dx = hx - c[0], dy = hy - c[1], d = Math.hypot(dx, dy), S = SWARM;
  if(e.cool > 0) e.cool--;
  if(e.state === 'dormant'){
    if(alive && d < S.wake && losClear(c[0], c[1] - 20, hx, hy)){ enemyState(e, 'rise'); sfx('seize'); }
    return;
  }
  if(e.state === 'rise'){
    // lifts off the floor and gathers at head height
    e.y = lerp(e.hy0 - e.h, e.hy0 - 110 - e.h / 2, easeOut(e.t / S.rise));
    if(e.t >= S.rise){ enemyState(e, 'drift'); e.cool = 30; }
    return;
  }
  if(e.state === 'drift'){
    // hunts him: holds off a little above and to one side of him, closing when it is ready to strike
    var side = c[0] < hx ? -1 : 1, keep = e.cool > 0 ? S.keep + 40 : S.keep * 0.8, tx = hx + side * keep, ty = hy - 70, ux = tx - c[0], uy = ty - c[1], ud = Math.hypot(ux, uy) || 1;
    e.vx = lerp(e.vx, ux / ud * S.speed * Math.min(1, ud / 60), 0.08); e.vy = lerp(e.vy, uy / ud * S.speed * Math.min(1, ud / 60), 0.08);
    e.dir = dx > 0 ? 1 : -1;
    if(alive && e.cool <= 0 && d < S.see && losClear(c[0], c[1], hx, hy) && !threatNear(e)){ enemyState(e, 'tell'); e.aimLocked = false; sfx('tell', 1.8); }
  } else if(e.state === 'tell'){
    e.vx *= 0.85; e.vy *= 0.85;
    if(e.t === S.lock){ lockEnemyAim(e, hx, hy); glint(c[0], c[1], false); }
    if(e.t >= S.tell){
      if(!alive || !e.aimLocked){ enemyState(e, 'drift'); e.cool = S.cool; }
      else { e.lashA = Math.atan2(e.aimY - c[1], e.aimX - c[0]); enemyState(e, 'lash'); sfx('swing', 2.4); e.hitDone = false; }
    }
  } else if(e.state === 'lash'){
    e.vx = 0; e.vy = 0;
    var sp = swarmSpear(e);
    if(alive && !e.hitDone && e.t >= 2 && e.t <= S.out + S.hold){
      var hb = heroHurt();
      for(var k = 0; k <= 10; k++){ var px = lerp(sp.x0, sp.x1, k / 10), py = lerp(sp.y0, sp.y1, k / 10);
        if(px > hb.x - 6 && px < hb.x + hb.w + 6 && py > hb.y - 6 && py < hb.y + hb.h + 6){ e.hitDone = true; if(h.dashT > 0) slipped(e); else hurtHero(1, c[0], false, e); break; } }
    }
    // the spear stops at rock
    if(e.t <= S.out && solidAt(L, Math.floor(sp.x1 / T), Math.floor(sp.y1 / T))) e.t = S.out + 1;
    if(e.state === 'lash' && e.t >= S.out + S.hold + 8){ enemyState(e, 'scatter'); }
  } else if(e.state === 'scatter'){
    e.vx *= 0.9; e.vy = e.vy * 0.9 + 0.02;
    if(e.t >= S.recover){ enemyState(e, 'drift'); e.cool = S.cool; }
  } else if(e.state === 'stagger'){
    e.vx *= 0.9; e.vy = e.vy * 0.9 + 0.03;
    if(e.t >= 96){ enemyState(e, 'drift'); e.cool = S.cool; e.grip = 0; }
  }
  // it drifts through the air but not through rock
  moveBox(L, e, e.vx + e.kvx, 0, false); moveBox(L, e, 0, e.vy, false); e.kvx *= 0.85;
}
// struck: the note scatters it. Caught gathering, it is broken out of the strike.
function swarmHurt(e, kind){
  e.kvx = (e.kdir || 1) * (kind === 'heavy' ? 7 : 4);
  if(e.state === 'tell' || e.state === 'drift'){ enemyState(e, 'scatter'); e.t = Math.max(0, SWARM.recover - 40); }
  e.cool = Math.max(e.cool, 40);
}
function swarmDie(e){
  var c = swarmC(e); e.dead = true; sfx('purge'); sfx('ash'); dustDie(c[0], c[1], 40); ring(c[0], c[1], 80, 'rgba(160,240,255,0.8)', 20); hitstop(4); addRes(0.5);
  G.swarms = (G.swarms || 0) + 1;
}
// ---------- drawing: every mote placed from what it is doing; nothing is kept between frames ----------
// one soft dark puff, drawn once and stamped six times a frame: the smoke the dust hangs in
var SWARM_SMOKE = null;
function swarmSmoke(){
  if(SWARM_SMOKE) return SWARM_SMOKE;
  var c = mk(96, 96), g = c.getContext('2d'), gr = g.createRadialGradient(48, 48, 0, 48, 48, 48);
  gr.addColorStop(0, 'rgba(14,8,26,0.62)'); gr.addColorStop(0.6, 'rgba(18,10,34,0.36)'); gr.addColorStop(1, 'rgba(18,10,34,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 96, 96); return (SWARM_SMOKE = c);
}
function drawSwarm(e, t){
  var S = SWARM, c = [e.x + e.w / 2, e.y + e.h / 2], st = e.state, n = S.n, i, j, a, r, x, y, sz, al, sp = null, u, pts = [];
  if(st === 'lash') sp = swarmSpear(e);
  var fl = e.flash > 0 ? e.flash / 9 : 0, live = st !== 'dormant';
  // how tightly it is drawn in (1: a fist-sized knot, just before it lashes) and how loose (1: blown open)
  var knot = st === 'tell' ? clamp(e.t / S.lock, 0, 1) : 0, loose = st === 'scatter' || st === 'stagger' ? clamp(e.t / 14, 0, 1) : 0;
  var body = st === 'rise' ? easeOut(e.t / S.rise) : st === 'lash' ? 0.35 : loose ? 0.45 : 1;
  for(i = 0; i < n; i++){
    var h1 = ((i * 2654435761 + e.seed * 97) % 1000) / 1000, h2 = ((i * 40503 + e.seed * 31) % 1000) / 1000, sp1 = 0.6 + h2 * 1.4;
    a = h1 * 6.2832 + t * sp1 * (i % 2 ? 1 : -1); r = S.r * (0.3 + 0.7 * h2);
    if(st === 'dormant'){ x = e.hx0 + (h1 - 0.5) * 110; y = e.hy0 - 3 - Math.abs(Math.sin(t * 1.7 + i)) * 4; al = 0.25 + 0.2 * Math.sin(t * 3 + i * 1.3); sz = 2; }
    else if(st === 'rise'){ u = easeOut(e.t / S.rise); x = lerp(e.hx0 + (h1 - 0.5) * 110, c[0] + Math.cos(a) * r, u); y = lerp(e.hy0 - 3, c[1] + Math.sin(a * 1.3) * r * 0.8, u * u); al = 0.45 + 0.5 * u; sz = 2.4; }
    else if(st === 'tell'){ var rr = r * (1 - 0.8 * knot) + (e.t > S.lock ? Math.sin(t * 40 + i) * 1.5 : 0); x = c[0] + Math.cos(a * (1 + knot)) * rr; y = c[1] + Math.sin(a * 1.3 * (1 + knot)) * rr * 0.8; al = 0.7 + 0.3 * knot; sz = 2.4 + knot; }
    else if(st === 'lash' && sp){ var k = i / n, off = Math.sin(i * 12.9 + t * 30) * 6 * (1 - k * 0.5); x = lerp(sp.x0, sp.x1, k) - Math.sin(e.lashA) * off; y = lerp(sp.y0, sp.y1, k) + Math.cos(e.lashA) * off; al = 0.95; sz = 3 - k * 1.2; }
    else if(loose){ var rs = r * (1 + 1.3 * loose); x = c[0] + Math.cos(a * 0.5) * rs; y = c[1] + Math.sin(a * 0.65) * rs * 0.9 + (st === 'stagger' ? e.t * 0.08 : 0); al = 0.4 + 0.15 * Math.sin(t * 9 + i); sz = 2; }
    else { x = c[0] + Math.cos(a) * r; y = c[1] + Math.sin(a * 1.3) * r * 0.8; al = 0.7 + 0.2 * Math.sin(t * 5 + i); sz = 2.5; }
    pts.push(x, y, sz, al);
  }
  // 1. a body of dark smoke behind the dust, so the thing has a shape and reads against lit rock
  if(live && body > 0.02){
    var sm = swarmSmoke(); ctx.save(); ctx.globalAlpha = body;
    for(i = 0; i < 6; i++){
      a = i * 1.0472 + t * (0.7 + (i % 3) * 0.25); r = S.r * 0.38 * (1 - knot) * (1 + 1.4 * loose);
      var bx = c[0] + Math.cos(a) * r, by = c[1] + Math.sin(a * 1.2) * r * 0.75, br = S.r * (0.82 - 0.42 * knot) * (1 + 0.5 * loose) * (0.85 + 0.15 * Math.sin(t * 2.3 + i));
      ctx.drawImage(sm, bx - br, by - br, br * 2, br * 2);
    }
    ctx.restore();
  }
  // 2. the lattice: threads between neighbouring grains (it is the same dust that holds the Tuned)
  if(live && st !== 'lash' && !loose){
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = 1;
    ctx.strokeStyle = fl > 0 ? 'rgba(255,233,184,0.5)' : 'rgba(127,240,255,' + (0.22 + 0.3 * knot) * body + ')'; ctx.beginPath();
    for(i = 0; i < n; i += 2){ j = (i * 7 + 5) % n; var ddx = pts[j * 4] - pts[i * 4], ddy = pts[j * 4 + 1] - pts[i * 4 + 1]; if(ddx * ddx + ddy * ddy < 1300){ ctx.moveTo(pts[i * 4], pts[i * 4 + 1]); ctx.lineTo(pts[j * 4], pts[j * 4 + 1]); } }
    ctx.stroke(); ctx.restore();
  }
  // 3. the spear it throws: a dark shaft with a lit edge
  if(st === 'lash' && sp){
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(12,8,24,0.8)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(sp.x0, sp.y0); ctx.lineTo(sp.x1, sp.y1); ctx.stroke();
    ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(127,240,255,0.6)'; ctx.lineWidth = 3.5; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.4; ctx.stroke(); ctx.restore();
  }
  // 4. the grains: dark shards, then lit motes
  if(live){ ctx.save(); ctx.fillStyle = 'rgba(8,6,16,0.85)'; ctx.beginPath(); for(i = 0; i < n; i += 3){ x = pts[i * 4]; y = pts[i * 4 + 1]; sz = pts[i * 4 + 2] + 1.4; ctx.moveTo(x, y - sz); ctx.lineTo(x + sz * 0.6, y); ctx.lineTo(x, y + sz); ctx.lineTo(x - sz * 0.6, y); ctx.closePath(); } ctx.fill(); ctx.restore(); }
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for(i = 0; i < n; i++){ if(live && i % 3 === 0) continue; sz = pts[i * 4 + 2]; ctx.globalAlpha = pts[i * 4 + 3]; ctx.fillStyle = fl > 0 ? '#ffe9b8' : (i % 5 === 1 ? '#e9fffc' : '#7ff0ff'); ctx.fillRect(pts[i * 4] - sz / 2, pts[i * 4 + 1] - sz / 2, sz, sz); }
  ctx.restore();
  // 5. its heart: the one bright shard everything turns around; blown open it hangs bare
  if(live && st !== 'lash'){
    var hs = (st === 'rise' ? easeOut(e.t / S.rise) : 1) * (6 + 3 * knot + (loose ? 1.5 : 0)) * (1 + 0.12 * Math.sin(t * 6));
    ctx.save(); ctx.fillStyle = fl > 0 ? '#fff4d8' : loose ? '#ffe1a0' : '#dffffb'; ctx.strokeStyle = 'rgba(10,6,20,0.9)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(c[0], c[1] - hs * 1.4); ctx.lineTo(c[0] + hs * 0.7, c[1]); ctx.lineTo(c[0], c[1] + hs * 1.4); ctx.lineTo(c[0] - hs * 0.7, c[1]); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore();
    glowAt(loose ? 'gold' : 'teal', c[0], c[1], 26 + 20 * knot, loose ? 0.5 : 0.45);
  }
  if(st === 'tell'){ u = clamp(e.t / S.tell, 0, 1); glowAt('teal', c[0], c[1], 40 + 70 * u, 0.3 + 0.4 * u); glowAt('white', c[0], c[1], 14 + 20 * u, 0.45 * u); enemyAimLineAny(e, c[0], c[1], S.reach); }
  else if(st === 'lash' && sp) glowAt('teal', sp.x1, sp.y1, 60, 0.6);
  if(live) addLight(c[0], c[1], 120, 0.35);
}
// the marked line, for anything that has locked its aim (the Courier and the elite draw their own)
function enemyAimLineAny(e, x, y, far){
  if(!e.aimLocked) return;
  var dx = e.aimX - x, dy = e.aimY - y, d = Math.min(far, Math.hypot(dx, dy)); if(d < 12) return;
  ctx.save(); ctx.lineWidth = 1.15; ctx.setLineDash([6, 8]); ctx.strokeStyle = 'rgba(255,225,153,' + (0.3 + 0.45 * clamp((e.t - SWARM.lock) / (SWARM.tell - SWARM.lock), 0, 1)) + ')';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx / Math.hypot(dx, dy) * d, y + dy / Math.hypot(dx, dy) * d); ctx.stroke(); ctx.restore();
}
