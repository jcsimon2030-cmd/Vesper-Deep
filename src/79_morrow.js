// ================= MORROW: a small bird with an amber seed at her chest. She keeps to his shoulder and settles when he does (beside a Tender, if one is near
// and still at her gardening); when something winds up to strike she throws the seed's light in its face and the wind-up breaks, once in a while; and when
// nothing is going on she turns that light on things he has walked past. The pictures are cut from the concept painting (tools/morrow_cut.py and
// morrow_sheet.py): a perched pose, a pose with the seed thrown forward, and a flying pose whose two wings are separate so they can beat. =================
var MRW = @@MORROW@@, MRWA = null, morrow = null, MRW_CD = 540, MRW_S = 1.3;
(function(){ var im = new Image(); im.onload = function(){ MRWA = im; }; im.src = '@@ART:morrow@@'; })();
function morrowNew(){
  var h = hero, x, fy, ft = h.y + h.h;
  morrow = { x: h.x + h.w / 2 + 64, y: h.y - 20, vx: 0, vy: 0, face: -1, mode: 'follow', t: 0, flap: 0, cd: 0, still: 0, rev: 200, beam: 0, ang: 0, tgt: null, by: null, px: 0, py: 0, hx0: 0, joy: null, look: 0 };
  if(G.morrow){ morrow.x = h.x + h.w / 2 - h.face * 30; morrow.y = h.y - 20; return; }
  // not met yet (a new game, or one saved before she was here): she is on the ground a few steps in front of him, wherever he is, and comes up to his
  // shoulder as he starts out. If there is no ground there she is simply with him.
  x = h.x + h.w / 2 + 64; fy = morrowFloor(x, ft - 30);
  if(fy == null || Math.abs(fy - ft) > 8 || shardWall(x, fy - 12)){ x = h.x + h.w / 2 - 64; fy = morrowFloor(x, ft - 30); }
  if(fy == null || Math.abs(fy - ft) > 8 || shardWall(x, fy - 12)){ G.morrow = 1; morrow.x = h.x + h.w / 2; morrow.y = h.y - 30; return; }
  morrow.mode = 'wait'; morrow.x = x; morrow.y = fy; morrow.face = -1;
}
function morrowHome(){ var m = morrow, h = hero; if(!m || !G.morrow) return; m.x = h.x + h.w / 2 - h.face * 30; m.y = h.y - 20; m.vx = m.vy = 0; m.mode = 'follow'; m.still = 0; m.by = null; m.joy = null; m.beam = 0; }
function morrowFloor(x, y){ for(var d = 0; d < 200; d += 6) if(dustFloor(x, y + d)) return Math.floor((y + d) / T) * T; return null; }
// winding up to strike, early enough that breaking it is some use
function morrowTell(e){
  return (e.type === 'slime' && !e.mite && e.state === 'tell' && e.t >= 0 && e.t < 9) || (e.type === 'sentinel' && e.state === 'tell' && e.t >= 0 && e.t < 14) ||
    (e.type === 'spitter' && e.state === 'charge' && e.t >= 0 && e.t < 24) || (e.type === 'shrieker' && e.state === 'tell' && e.t >= 0 && e.t < 12);
}
function morrowFly(tx, ty, k){ var m = morrow; m.vx += (tx - m.x) * 0.014 * k; m.vy += (ty - m.y) * 0.016 * k; m.vx = clamp(m.vx * 0.9, -11, 11); m.vy = clamp(m.vy * 0.9, -11, 11); m.x += m.vx; m.y += m.vy; if(Math.abs(m.vx) > 0.7) m.face = m.vx > 0 ? 1 : -1; }
function morrowTick(){
  var m = morrow, h = hero, hx, hcy, i, e, d, tell = null, td = 1e9, calm = null, cd0 = 1e9, busy = false, tx, ty, fy, px, s, best, bd;
  if(!m || m.mode === 'off') return; m.t++; if(m.cd > 0) m.cd--;
  hx = heroCX(); hcy = heroCY();
  m.flap += 0.42 + Math.min(0.4, (Math.abs(m.vx) + Math.abs(m.vy)) * 0.05);
  if(m.mode === 'wait'){
    m.face = hx > m.x ? 1 : -1; if(m.t === 24 || m.t === 70) sfx('chirp', m.t === 24 ? 0 : 1);
    // she comes up to him a moment after he arrives, or at once if he sets off without her
    if(!h.dead && (m.t > 150 || Math.abs(hx - m.x) > 110 || Math.abs(h.y + h.h - m.y) > 60)){
      G.morrow = 1; writeSave(); m.mode = 'follow'; m.vy = -4; m.still = 0; sfx('chirp', 2); sfx('reveal'); ring(m.x, m.y - 14, 60, 'rgba(255,214,130,0.9)', 24);
      banner('Morrow', 'She has been waiting for someone the dust has no hold on. She keeps to your shoulder now.', 300);
    }
    return;
  }
  if(dist(m.x, m.y, hx, hcy) > 900){ morrowHome(); }
  for(i = 0; i < enemies.length; i++){
    e = enemies[i]; if(e.dead || e.dying || e.mite) continue; d = dist(e.x + e.w / 2, e.y + e.h / 2, hx, hcy);
    if(d < 420 && e.state !== 'patrol' && e.state !== 'idle' && e.state !== 'hang' && e.state !== 'stagger') busy = true;
    if(d < 340 && morrowTell(e) && d < td){ td = d; tell = e; }
    if(e.type === 'slime' && e.tall && e.state === 'patrol' && d < 250 && Math.abs(e.y + e.h - h.y - h.h) < 30 && d < cd0){ cd0 = d; calm = e; }
  }
  if(G.fight) busy = true;
  // Interrupt: the seed's light in its face, and the wind-up breaks. The light is there at once; she follows it over.
  if(tell && m.cd <= 0 && !h.dead && m.mode !== 'dive'){
    e = tell; e.t = e.type === 'spitter' || e.type === 'shrieker' ? -40 : -32; e.flash = 7; gripAdd(e, 1.5); m.cd = MRW_CD; m.mode = 'dive'; m.tgt = e; m.t0 = m.t; m.by = null; m.beam = 1; m.still = 0;
    tx = e.x + e.w / 2; ty = foeBox(e).y + 14; m.ang = Math.atan2(ty - m.y, tx - m.x);
    sfx('morrow'); ring(tx, ty, 54, 'rgba(255,214,130,0.95)', 20); burst(tx, ty, 12, '#ffe2a0', 5, 'spark', 20, 3); part(tx, ty, 0, 0, 12, 70, '#fff0c8', 'star', 0); G.interrupts = (G.interrupts || 0) + 1;
    toastOnce('interrupt', 'Morrow throws the seed\'s light in its face and the wind-up breaks. The seed needs a while before it can do that again.');
  } else if(tell && m.cd > 0 && tell.mrwF !== tell.state + tell.sid){
    // she can do nothing about this one, and says so
    tell.mrwF = tell.state + tell.sid; if(seen(m.x, m.y, 0)) sfx('chirp', 0); m.vy -= 2.2; m.vx += (m.x < tell.x ? -2 : 2); if(m.mode === 'perch' || m.mode === 'land'){ m.mode = 'follow'; m.by = null; }
  }
  if(m.mode === 'dive'){
    e = m.tgt; tx = e.x + e.w / 2 - (e.x + e.w / 2 > hx ? 26 : -26); ty = foeBox(e).y - 4; morrowFly(tx, ty, 4.5); m.face = e.x + e.w / 2 > m.x ? 1 : -1; m.ang = Math.atan2(foeBox(e).y + 14 - m.y, e.x + e.w / 2 - m.x);
    m.beam = Math.max(0, 1 - (m.t - m.t0) / 26); if(m.t - m.t0 > 30 || e.dead || e.dying){ m.mode = 'follow'; m.tgt = null; }
    return;
  }
  if(m.mode === 'reveal'){
    s = m.tgt; morrowFly(m.px, m.py + Math.sin(m.t * 0.08) * 3, 1.6); m.face = s[0] > m.x ? 1 : -1; m.ang = Math.atan2(s[1] - m.y, s[0] - m.x); m.beam = Math.min(1, m.beam + 0.08);
    if(m.t % 9 === 0) part(s[0] + rnd(-10, 10), s[1] + rnd(-10, 10), 0, -rnd(0.3, 1), 26, rnd(1.5, 2.6), '#ffe2a0', 'glow', -0.01);
    if(m.t - m.t0 > 120 || busy || dist(hx, hcy, s[0], s[1]) < 90 || dist(hx, hcy, m.px, m.py) > 260 || (s[2] != null && G.gotShard[s[2]])){ m.mode = 'follow'; m.tgt = null; m.rev = 0; }
    return;
  }
  if(m.beam > 0) m.beam = Math.max(0, m.beam - 0.07);
  // someone has just been let go near by: she goes round them once
  if(m.joy){ m.joy.t++; s = m.joy.t * 0.11; morrowFly(m.joy.x + Math.cos(s) * 38, m.joy.y - 60 + Math.sin(s * 2) * 12, 3); if(m.joy.t % 26 === 3 && seen(m.x, m.y, 0)) sfx('chirp', (m.joy.t / 26 | 0) % 3); if(m.joy.t > 115 || busy) m.joy = null; m.still = 0; return; }
  // settling: when he has stood a while and nothing is after him
  if(h.onGround && Math.abs(h.vx) < 0.4 && !h.atk && !busy && !h.dead && h.guardT === 0 && h.focusT === 0) m.still++; else m.still = 0;
  if(m.mode === 'perch' || m.mode === 'land'){
    e = m.by;
    if(m.still === 0 || Math.abs(hx - m.hx0) > 60 || (e && (e.state !== 'patrol' || e.dead || e.dying))){
      // up again; and if it was the Tender that changed, she is quick about it
      if(e && e.state !== 'patrol' && !e.dead && !e.dying){ m.vy = -5; m.vx = (m.x < e.x + e.w / 2 ? -3 : 3); if(seen(m.x, m.y, 0)) sfx('chirp', 0); for(i = 0; i < 4; i++) part(m.x + rnd(-6, 6), m.y - rnd(4, 14), rnd(-1.5, 1.5), -rnd(0.5, 2), 22, 2.5, '#cfe8d8', 'spark', 0.05); }
      else m.vy = -2.6;
      m.mode = 'follow'; m.by = null;
    } else if(m.mode === 'land'){
      if(e){ m.px = e.x + e.w / 2 - e.dir * 40; m.py = e.y + e.h; }
      morrowFly(m.px, m.py - 3, 2.2); if(dist(m.x, m.y, m.px, m.py - 3) < 7 && Math.abs(m.vy) < 2){ m.mode = 'perch'; m.x = m.px; m.y = m.py; m.vx = m.vy = 0; m.look = m.t; }
    } else {
      if(e){ if(Math.abs(e.x + e.w / 2 - e.dir * 40 - m.x) > 46){ m.mode = 'land'; } m.face = e.x + e.w / 2 > m.x ? 1 : -1; } else m.face = hx > m.x ? 1 : -1;
      if((m.t - m.look) % 260 === 150 && seen(m.x, m.y, 0)) sfx('chirp', ((m.t / 260) | 0) % 3);
    }
    if(m.mode !== 'follow') return;
  }
  if(m.still > 130){
    e = calm; px = e ? e.x + e.w / 2 - e.dir * 40 : hx + h.face * 46; fy = e ? e.y + e.h : h.y + h.h;
    // in front of him, where she can be seen; behind the hammer only if there is no room in front
    if(!e && !(dustFloor(px, fy + 3) && !shardWall(px, fy - 8))) px = hx - h.face * 78;
    if(dustFloor(px, fy + 3) && !shardWall(px, fy - 8)){ m.mode = 'land'; m.by = e || null; m.px = px; m.py = fy; m.hx0 = hx; return; }
    m.still = 60;
  }
  // Reveal: with nothing going on, the nearest thing he has not found gets the seed's light
  if(!busy && ++m.rev > 400 && m.still < 130 && h.onGround){
    best = null; bd = 560;
    for(i = 0; i < L.shards.length; i++){ if(G.gotShard[i]) continue; s = L.shards[i]; d = dist(s[0], s[1], hx, hcy); if(d > 120 && d < bd){ bd = d; best = [s[0], s[1], i]; } }
    for(i = 0; i < items.length; i++){ e = items[i]; if(e.type !== 'lore' || G.loreSeen[e.uid]) continue; d = dist(e.px, e.py - 30, hx, hcy); if(d > 120 && d < bd){ bd = d; best = [e.px, e.py - 34, null]; } }
    m.rev = best ? 0 : 240;
    if(best){ m.mode = 'reveal'; m.tgt = best; m.t0 = m.t; m.px = hx + (best[0] > hx ? 34 : -34); m.py = h.y - 58; if(shardWall(m.px, m.py)) m.py = h.y - 20; sfx('reveal'); toastOnce('reveal', 'Morrow turns the seed\'s light on something you have not found yet.'); return; }
  }
  // at his shoulder
  tx = hx - h.face * 20; ty = h.y - 56 + Math.sin(m.t * 0.07) * 5; if(shardWall(tx, ty)){ tx = hx - h.face * 30; ty = h.y - 20; if(shardWall(tx, ty)){ tx = hx; ty = h.y - 8; } }
  morrowFly(tx, ty, 1); if(Math.abs(m.vx) <= 0.7 && Math.abs(tx - m.x) < 20) m.face = h.face;
}
function mCell(n, sy){ var c = MRW.c[n], k = MRW_S / MRW.sc; if(sy != null) ctx.scale(1, sy); ctx.drawImage(MRWA, c[0], c[1], c[2], c[3], -c[4] * k, -c[5] * k, c[2] * k, c[3] * k); }
function drawMorrow(t){
  var m = morrow, k = MRW ? MRW_S / MRW.sc : 0, fx, a, th, tilt, sd, sx, sy, g, L2, ready, w;
  if(!m || m.mode === 'off' || !MRWA || !seen(m.x, m.y, 120)) return;
  // a little light of her own behind her, so she does not vanish into the leaves
  glowAt('gold', m.x, m.y - (m.mode === 'wait' || m.mode === 'perch' ? 16 : 0), 44, 0.2);
  fx = m.face < 0 ? -1 : 1; ready = m.cd <= 0;
  if(m.mode === 'wait' || m.mode === 'perch'){
    // settled: she breathes, and now and then tips her head
    a = (m.t - m.look) % 260; tilt = a > 150 && a < 190 ? 0.12 * Math.sin((a - 150) / 40 * Math.PI) : 0;
    ctx.fillStyle = 'rgba(3,4,12,0.35)'; ctx.beginPath(); ctx.ellipse(m.x, m.y + 1, 15, 3.5, 0, 0, 6.283); ctx.fill();
    ctx.save(); ctx.translate(m.x, m.y); ctx.scale(fx, 1); ctx.rotate(tilt); mCell('perch', 1 + 0.02 * Math.sin(t * 2.6)); ctx.restore(); sd = MRW.seed.perch;
  } else if(m.mode === 'dive' || m.mode === 'reveal'){
    // the seed thrown forward: the pose leans the way the light goes
    tilt = fx > 0 ? m.ang - 0.5 : Math.PI - 0.5 - m.ang; tilt = clamp(Math.atan2(Math.sin(tilt), Math.cos(tilt)), -0.7, 0.7);
    ctx.save(); ctx.translate(m.x, m.y + Math.sin(m.flap * 0.5) * 1.5); ctx.scale(fx, 1); ctx.rotate(tilt); mCell('beam'); ctx.restore(); sd = MRW.seed.beam;
  } else {
    // flying: the wings beat about the shoulders, the far one a little behind the near one, and she leans into the way she is going
    a = Math.sin(m.flap); th = 0.1 + 0.55 * a; tilt = clamp(m.vx * fx * 0.035, -0.2, 0.32) + clamp(m.vy * 0.02, -0.2, 0.2);
    ctx.save(); ctx.translate(m.x, m.y - a * 1.6); ctx.scale(fx, 1); ctx.rotate(tilt);
    ctx.save(); ctx.translate(MRW.off.wr[0] * k, MRW.off.wr[1] * k); ctx.rotate(-(0.1 + 0.5 * Math.sin(m.flap - 0.5))); mCell('wr', 1 - 0.3 * Math.max(0, -a)); ctx.restore();
    ctx.save(); ctx.translate(MRW.off.wl[0] * k, MRW.off.wl[1] * k); ctx.rotate(th); mCell('wl', 1 - 0.3 * Math.max(0, -a)); ctx.restore();
    mCell('body'); ctx.restore(); sd = MRW.seed.fly;
  }
  sx = m.x + fx * sd[0] * k; sy = m.y + sd[1] * k;
  // the seed: bright when it can break a wind-up, low while it gathers itself
  glowAt('gold', sx, sy, ready ? 30 + 4 * Math.sin(t * 3) : 18, ready ? 0.55 : 0.2 + 0.25 * (1 - m.cd / MRW_CD)); addLight(m.x, m.y - 8, 80, 0.5);
  if(m.beam > 0.02){
    // its light, thrown: a narrow fan from the seed along the way she is looking
    L2 = m.mode === 'reveal' && m.tgt ? Math.min(170, dist(sx, sy, m.tgt[0], m.tgt[1])) : 120; w = 0.17;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(sx, sy); ctx.rotate(m.ang);
    g = ctx.createLinearGradient(0, 0, L2, 0); g.addColorStop(0, 'rgba(255,226,150,' + (0.55 * m.beam) + ')'); g.addColorStop(1, 'rgba(255,200,110,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L2, -L2 * w); ctx.lineTo(L2, L2 * w); ctx.closePath(); ctx.fill(); ctx.restore();
    if(m.mode === 'reveal' && m.tgt){ glowAt('gold', m.tgt[0], m.tgt[1], 60 + 10 * Math.sin(t * 5), 0.5 * m.beam); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,226,150,' + (0.7 * m.beam) + ')'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(m.tgt[0], m.tgt[1], 16 + 4 * Math.sin(t * 5), 0, 6.283); ctx.stroke(); ctx.restore(); }
  }
}
