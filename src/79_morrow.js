// ================= MORROW: a small bird with an amber seed at her chest. She flies above his shoulder and a little behind, and does four things when he
// asks her to (the Morrow button, alone or with Up or Down). Sent out with something hostile in reach she stoops on it and throws the seed's light in its
// face: a wind-up breaks at once, and her blow shakes the dust's grip (Interrupt). Sent out with nothing hostile near she fetches the shards he can see
// and cannot get to, knocking down any shot on her way (Reach). With Up she climbs and lets the light go in a ring that marks what is hidden near by
// (Reveal). With Down she comes down over his head, wings wide, and takes the next blow herself (Shelter). The seed needs a while after each.
// The pictures are cut from the concept painting (tools/morrow_cut.py and morrow_sheet.py): a stooping pose with the seed thrown forward, and a flying pose
// in four pieces (body, two wings, tail) so the wings can beat and the tail can trail. =================
var MRW = @@MORROW@@, MRWA = null, morrow = null, MRW_S = 1.3;
var MRW_CD = { strike: 300, reach: 170, scout: 80, reveal: 210, none: 80, shelter: 420, lapse: 150 }, MRW_RANGE = 380, MRW_REACH = 340, MRW_HOLD = 190, MRW_MARK = 600;
(function(){ var im = new Image(); im.onload = function(){ MRWA = im; }; im.src = '@@ART:morrow@@'; })();
function morrowNew(){
  var h = hero, hx = h.x + h.w / 2, x, y;
  morrow = { x: hx, y: h.y - 88, vx: 0, vy: 0, face: h.face, mode: 'follow', t: 0, mt: 0, ph: 0, flap: 0, cd: 0, cdMax: 1, beam: 0, ang: 0, tgt: null, joy: null, marks: [], markT: 0, pulse: 0, got: 0, out: 0,
    trail: [], hist: [], spin: 0, tail: 0, nope: 0, px: 0, py: 0, hintT: 0 };
  if(G.morrow){ morrowHome(); return; }
  // not met yet (a new game, or one saved before she was here): she is in the air a few steps in front of him, wherever he is, and comes to his shoulder
  // as he starts out. If there is no room there she is simply with him.
  x = hx + 70; y = h.y - 22;
  if(shardWall(x, y) || shardWall(x, y - 34)) x = hx - 70;
  if(shardWall(x, y) || shardWall(x, y - 34)){ G.morrow = 1; morrowHome(); return; }
  morrow.mode = 'wait'; morrow.x = morrow.px = x; morrow.y = morrow.py = y; morrow.face = x > hx ? -1 : 1;
}
// where she keeps station: above his shoulder and a little behind; lower, or closer in, where the rock leaves no room
function morrowPost(){
  var h = hero, hx = h.x + h.w / 2, tx = hx - h.face * 22, ty = h.y - 88;
  // clear of the hammer's head where there is room; under a low roof she comes down beside it, and in a crawl she is at his back
  if(shardWall(tx, ty) || shardWall(tx, ty - 22)){ ty = h.y - 62; if(shardWall(tx, ty) || shardWall(tx, ty - 22)){ ty = h.y - 36; if(shardWall(tx, ty) || shardWall(tx, ty - 22)){ tx = hx - h.face * 44; ty = h.y + 6; if(shardWall(tx, ty)){ tx = hx; ty = h.y + 10; } } } }
  return [tx, ty];
}
function morrowHome(){ var m = morrow, p; if(!m || !G.morrow) return; p = morrowPost(); m.x = p[0]; m.y = p[1]; m.vx = m.vy = 0; m.mode = 'follow'; m.mt = 0; m.joy = null; m.beam = 0; m.trail.length = 0; m.hist.length = 0; m.got = 0; m.spin = 0; m.face = hero.face; }
function morrowSees(x0, y0, x1, y1){ var n = Math.ceil(dist(x0, y0, x1, y1) / 12), i; for(i = 1; i < n; i++) if(shardWall(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n)) return false; return true; }
// winding up to strike
function morrowTell(e){
  return e.t >= 0 && ((e.type === 'slime' && !e.mite && e.state === 'tell') || (e.type === 'sentinel' && e.state === 'tell') || (e.type === 'spitter' && e.state === 'charge') || (e.type === 'shrieker' && e.state === 'tell') || (e.type === 'swarm' && e.state === 'tell'));
}
function morrowFoeXY(e){ if(e.type === 'boss') return [e.x, e.y - 24]; var b = foeBox(e); return [b.x + b.w / 2, b.y + Math.min(16, b.h * 0.3)]; }
// what she goes for: the nearest thing he could see from where he stands, sooner one in front of him, soonest one that is winding up
function morrowFoe(){
  var h = hero, hx = heroCX(), hy = heroCY(), best = null, bd = 1e9, i, e, p, d;
  for(i = 0; i < enemies.length; i++){
    e = enemies[i]; if(e.dead || e.dying) continue; p = morrowFoeXY(e); d = dist(p[0], p[1], hx, hy); if(d > MRW_RANGE || !morrowSees(hx, h.y + 10, p[0], p[1])) continue;
    if((p[0] - hx) * h.face < -20) d += 150; if(morrowTell(e)) d -= 220; if(d < bd){ bd = d; best = e; }
  }
  if(!best && boss && G.fight && !boss.dead && !boss.inv && !/^(sleep|intro|dying)$/.test(boss.state) && dist(boss.x, boss.y, hx, hy) < MRW_RANGE + 140) best = boss;
  return best;
}
function morrowShard(x, y, r){ var best = -1, bd = r, i, s, d; for(i = 0; i < L.shards.length; i++){ if(G.gotShard[i]) continue; s = L.shards[i]; d = dist(s[0], s[1], x, y); if(d < bd && morrowSees(x, y, s[0], s[1])){ bd = d; best = i; } } return best; }
function morrowFly(tx, ty, k){ var m = morrow; m.vx += (tx - m.x) * 0.014 * k; m.vy += (ty - m.y) * 0.016 * k; m.vx = clamp(m.vx * 0.9, -13, 13); m.vy = clamp(m.vy * 0.9, -13, 13); m.x += m.vx; m.y += m.vy; if(Math.abs(m.vx) > 0.7) m.face = m.vx > 0 ? 1 : -1; }
function morrowSpend(n){ morrow.cd = morrow.cdMax = n; }
function morrowGo(mode){ var m = morrow; m.mode = mode; m.mt = 0; m.ph = 0; m.joy = null; m.spin = 0; m.trail.length = 0; }

// ---------- what she does when asked ----------
function morrowStrike(e){
  var m = morrow, p = morrowFoeXY(e);
  morrowGo('strike'); m.tgt = e; m.face = p[0] > m.x ? 1 : -1; m.ang = Math.atan2(p[1] - m.y, p[0] - m.x); m.beam = 1; morrowSpend(MRW_CD.strike); sfx('mcall');
  // the light is there at once, and a wind-up breaks on it; she follows it over
  if(e.type !== 'boss' && morrowTell(e)){
    e.t = e.type === 'spitter' || e.type === 'shrieker' ? -40 : -32; e.flash = 7; G.interrupts = (G.interrupts || 0) + 1;
    ring(p[0], p[1], 54, 'rgba(255,214,130,0.95)', 20); part(p[0], p[1], 0, 0, 12, 70, '#fff0c8', 'star', 0); sfx('morrow');
    toastOnce('interrupt', 'Morrow throws the seed\'s light in its face and the wind-up breaks.');
  }
}
function morrowReach(){
  var m = morrow, h = hero, hx = heroCX(), i = morrowShard(hx, h.y + 10, MRW_REACH), d;
  morrowGo('reach'); m.tgt = i; m.got = 0; m.out = 0; sfx('mcall');
  if(i >= 0){ m.px = L.shards[i][0]; m.py = L.shards[i][1]; morrowSpend(MRW_CD.reach); toastOnce('reach', 'Morrow fetches the shards you can see and cannot get to.'); }
  else {
    // nothing to bring back: she goes out along the way he faces, as far as the rock lets her, and shows him what is there
    for(d = 36; d <= 280; d += 12) if(shardWall(hx + h.face * d, h.y + 4)) break;
    m.px = hx + h.face * Math.max(30, d - 30); m.py = h.y + 4; morrowSpend(MRW_CD.scout);
  }
  m.face = m.px > m.x ? 1 : -1; m.ang = Math.atan2(m.py - m.y, m.px - m.x);
}
function morrowReveal(){
  var m = morrow, h = hero, hx = heroCX(), ty = h.y - 112, k;
  for(k = 0; k < 4 && (shardWall(hx, ty) || shardWall(hx, ty - 22)); k++) ty += 22;
  morrowGo('reveal'); m.px = hx; m.py = ty; morrowSpend(MRW_CD.reveal); sfx('mcall');
}
function morrowShelter(){ var m = morrow; morrowGo('shelter'); morrowSpend(MRW_CD.lapse); sfx('mshield'); ring(heroCX(), heroCY(), 70, 'rgba(255,214,130,0.8)', 18); toastOnce('shelterUp', 'Morrow spreads her wings over you. She will take the next blow herself.'); }
// asked of her by hurtHero, as a blow is about to land: true if she takes it
function morrowGuard(fromX){
  var m = morrow, h = hero, hx, dir, gx, gy; if(!m || m.mode !== 'shelter' || !G.morrow) return false;
  hx = heroCX(); dir = fromX < hx ? -1 : 1; gx = hx + dir * 30; gy = h.y + 16;
  h.invuln = Math.max(h.invuln, 40); hitstop(5); shake(5, dir, 0); sfx('mguard'); G.shelters = (G.shelters || 0) + 1; G.flash = Math.max(G.flash, 0.18);
  ring(gx, gy, 84, 'rgba(255,214,130,0.95)', 22); ring(gx, gy, 40, 'rgba(255,255,255,0.9)', 12); burst(gx, gy, 16, '#ffe2a0', 6, 'spark', 24, 3); part(gx, gy, 0, 0, 10, 74, '#fff0c8', 'star', 0);
  burst(gx, gy, 7, '#cfe8d8', 3.5, 'shard', 34, 4, 0.12);
  m.x = gx; m.y = gy; morrowGo('daze'); m.vx = -dir * 6.5; m.vy = -5.5; m.face = dir; morrowSpend(MRW_CD.shelter);
  toastOnce('shelter', 'Morrow takes the blow for you. She needs a while before she can do that again.');
  return true;
}
function morrowTake(i){ var m = morrow, s = L.shards[i]; if(G.gotShard[i]) return; G.gotShard[i] = 1; G.shardCount++; m.got++; sfx('shard', G.shardCount); burst(s[0], s[1], 5, '#9ff3ff', 3, 'spark', 18, 2.5); }
function morrowMarks(){
  var m = morrow, hx = heroCX(), hy = heroCY(), out = [], i, e, s, c, r, c0, c1, r0, r1;
  for(i = 0; i < L.shards.length && out.length < 60; i++){ if(G.gotShard[i]) continue; s = L.shards[i]; if(dist(s[0], s[1], hx, hy) < 620) out.push({ k: 's', i: i, x: s[0], y: s[1] }); }
  for(i = 0; i < items.length; i++){
    e = items[i];
    if(e.type === 'lore' && !G.loreSeen[e.uid] && dist(e.px, e.py, hx, hy) < 720) out.push({ k: 'l', e: e, x: e.px, y: e.py - 34 });
    if(e.type === 'elixir' && !e.got && dist(e.px, e.py, hx, hy) < 720) out.push({ k: 'e', e: e, x: e.px, y: e.py - 18 });
  }
  c0 = Math.floor((hx - 620) / T); c1 = Math.floor((hx + 620) / T); r0 = Math.floor((hy - 620) / T); r1 = Math.floor((hy + 620) / T);
  for(r = r0; r <= r1; r++) for(c = c0; c <= c1; c++) if(tileAt(L, c, r) === CRACK && out.length < 90) out.push({ k: 'c', c: c, r: r, x: (c + 0.5) * T, y: (r + 0.5) * T });
  m.marks = out; m.markT = MRW_MARK; return out.length;
}
function morrowMarkLive(k){ return k.k === 's' ? !G.gotShard[k.i] : k.k === 'l' ? !G.loreSeen[k.e.uid] : k.k === 'e' ? !k.e.got : tileAt(L, k.c, k.r) === CRACK; }

function morrowTick(){
  var m = morrow, h = hero, hx, hcy, i, e, d, s, p, call, post, sp, tell = null, td = 1e9, busy = false, gone, nx, ny;
  call = take('call');
  if(!m || m.mode === 'off') return; m.t++; m.mt++; if(m.cd > 0) m.cd--; if(m.nope > 0) m.nope--; if(m.pulse > 0 && ++m.pulse > 52) m.pulse = 0;
  if(m.markT > 0 && --m.markT === 0) m.marks = [];
  hx = heroCX(); hcy = heroCY();
  m.hist.unshift([m.x, m.y]); if(m.hist.length > 30) m.hist.pop();
  for(i = m.trail.length - 1; i >= 0; i--) if(--m.trail[i].l <= 0) m.trail.splice(i, 1);
  m.flap += m.mode === 'reveal' && m.mt > 12 ? 0.16 : m.mode === 'shelter' ? 0.2 : 0.4 + Math.min(0.34, (Math.abs(m.vx) + Math.abs(m.vy)) * 0.045);
  // the tail trails behind what she does
  m.tail += (clamp(-m.vx * m.face * 0.06 + m.vy * 0.05, -0.55, 0.6) + 0.07 * Math.sin(m.flap * 0.5) - m.tail) * 0.2;
  if(m.mode === 'wait'){
    morrowFly(m.px, m.py + Math.sin(m.t * 0.07) * 4, 1); m.face = hx > m.x ? 1 : -1; if(m.t === 24 || m.t === 70) sfx('chirp', m.t === 24 ? 0 : 1);
    // she comes to him a moment after he arrives, or at once if he sets off without her
    if(!h.dead && (m.t > 150 || Math.abs(hx - m.px) > 120 || Math.abs(h.y - 22 - m.py) > 70)){
      G.morrow = 1; writeSave(); morrowGo('follow'); m.vy = -3; m.hintT = 330; sfx('chirp', 2); sfx('reveal'); ring(m.x, m.y, 60, 'rgba(255,214,130,0.9)', 24);
      banner('Morrow', 'She has been waiting for someone the dust has no hold on. She flies at your shoulder now.', 300);
    }
    return;
  }
  if(m.hintT > 0 && --m.hintT === 0) toast('G sends Morrow out. Up + G: Reveal. Down + G: Shelter.', 420);
  if(dist(m.x, m.y, hx, hcy) > 900) morrowHome();
  for(i = 0; i < enemies.length; i++){
    e = enemies[i]; if(e.dead || e.dying || e.mite) continue; d = dist(e.x + e.w / 2, e.y + e.h / 2, hx, hcy);
    if(d < 420 && e.state !== 'patrol' && e.state !== 'idle' && e.state !== 'hang' && e.state !== 'stagger') busy = true;
    if(d < 340 && morrowTell(e) && d < td){ td = d; tell = e; }
  }
  if(G.fight) busy = true;
  // something is winding up: she calls it out, brightly if the seed is ready
  if(tell && tell.mrwF !== tell.state + tell.sid && m.mode === 'follow'){ tell.mrwF = tell.state + tell.sid; if(seen(m.x, m.y, 0)) sfx('chirp', m.cd <= 0 ? 2 : 0); m.vy -= 2; }
  // asked
  if(call && !h.dead && G.freeze <= 0){
    if(m.mode !== 'follow'){ }
    else if(m.cd > 0){ m.nope = 22; sfx('mnope'); m.vy -= 1.6; G.mrwFlash = 26; toastOnce('seed', 'The seed is spent for a moment. It brightens again when she is ready.'); }
    else if(held.up) morrowReveal();
    else if(held.down) morrowShelter();
    else { e = morrowFoe(); if(e) morrowStrike(e); else morrowReach(); }
  }
  if(G.mrwFlash > 0) G.mrwFlash--;
  if(m.beam > 0 && m.mode !== 'strike') m.beam = Math.max(0, m.beam - 0.07);

  if(m.mode === 'strike'){
    e = m.tgt; gone = !e || e.dead || e.dying; p = gone ? null : morrowFoeXY(e);
    if(m.ph === 0){
      // gathering: up and back for a moment, the seed already alight
      m.vx = m.vx * 0.6 - m.face * 1.3; m.vy = m.vy * 0.6 - 1; m.x += m.vx; m.y += m.vy; if(p) m.ang = Math.atan2(p[1] - m.y, p[0] - m.x);
      if(m.mt >= 6){ m.ph = 1; m.mt = 0; sfx('mdive'); }
    } else if(m.ph === 1){
      // the stoop: straight at its face
      if(gone){ m.ph = 3; m.mt = 0; m.vx = -m.face * 3; m.vy = -4; }
      else {
        d = dist(m.x, m.y, p[0], p[1]); m.ang = Math.atan2(p[1] - m.y, p[0] - m.x); sp = Math.min(d, 19); m.vx = Math.cos(m.ang) * sp; m.vy = Math.sin(m.ang) * sp; m.x += m.vx; m.y += m.vy;
        if(Math.abs(m.vx) > 0.5) m.face = m.vx > 0 ? 1 : -1; m.trail.push({ x: m.x, y: m.y, a: m.ang, f: m.face, l: 9 });
        if(d <= 22 || m.mt > 32){
          m.ph = 2; m.mt = 0; m.beam = 1; gripAdd(e, 2); if(!e.dead && !e.dying) e.flash = 9; sfx('morrow'); hitstop(2); shake(3, m.face, 0);
          ring(p[0], p[1], 60, 'rgba(255,214,130,0.95)', 20); burst(p[0], p[1], 12, '#ffe2a0', 5, 'spark', 20, 3); part(p[0], p[1], 0, 0, 12, 74, '#fff0c8', 'star', 0);
          m.x = p[0] - m.face * 24; m.y = p[1] - 8; m.vx = m.vy = 0;
        }
      }
    } else if(m.ph === 2){
      // the light held in its face
      if(p){ m.ang = Math.atan2(p[1] - m.y, p[0] - m.x); m.x += (p[0] - m.face * 26 - m.x) * 0.3; m.y += (p[1] - 10 - m.y) * 0.3; }
      m.beam = Math.max(0, 1 - m.mt / 12); if(m.mt >= 9 || gone){ m.ph = 3; m.mt = 0; m.vx = -m.face * 5.5; m.vy = -6; }
    } else {
      // over backwards, and home
      m.spin = Math.min(1, m.mt / 15); post = morrowPost(); s = m.face; morrowFly(post[0], post[1], 1.5); m.face = s; if(m.mt >= 17){ m.mode = 'follow'; m.spin = 0; m.tgt = null; }
    }
    return;
  }
  if(m.mode === 'reach'){
    if(m.ph === 0){
      m.vx = m.vx * 0.6 - m.face * 1.2; m.vy = m.vy * 0.6 - 0.7; m.x += m.vx; m.y += m.vy; m.ang = Math.atan2(m.py - m.y, m.px - m.x);
      if(m.mt >= 5){ m.ph = 1; m.mt = 0; sfx('mdive'); }
    } else if(m.ph === 1){
      if(m.tgt >= 0 && !G.gotShard[m.tgt]){ m.px = L.shards[m.tgt][0]; m.py = L.shards[m.tgt][1]; }
      d = dist(m.x, m.y, m.px, m.py); m.ang = Math.atan2(m.py - m.y, m.px - m.x); sp = Math.min(d, 16); m.vx = Math.cos(m.ang) * sp; m.vy = Math.sin(m.ang) * sp;
      nx = m.x + m.vx; ny = m.y + m.vy; if(shardWall(nx, ny)){ d = 0; } else { m.x = nx; m.y = ny; }
      if(Math.abs(m.vx) > 0.5) m.face = m.vx > 0 ? 1 : -1; m.trail.push({ x: m.x, y: m.y, a: m.ang, f: m.face, l: 9 }); m.out++;
      // whatever is in her way comes with her, or comes down
      for(i = 0; i < L.shards.length; i++) if(!G.gotShard[i] && dist(L.shards[i][0], L.shards[i][1], m.x, m.y) < 28) morrowTake(i);
      for(i = 0; i < shots.length; i++){ s = shots[i]; if(!s.refl && !s.dead && dist(s.x, s.y, m.x, m.y) < 28){ s.dead = true; sfx('pass'); part(s.x, s.y, 0, 0, 10, 46, '#fff0c8', 'star', 0); G.snatched = (G.snatched || 0) + 1; } }
      if(d <= 16 || m.out > 70){
        i = m.got < 9 && m.out <= 70 && m.tgt >= 0 ? morrowShard(m.x, m.y, 110) : -1;
        if(i >= 0){ m.tgt = i; m.px = L.shards[i][0]; m.py = L.shards[i][1]; }
        else { m.ph = 2; m.mt = 0; if(m.tgt < 0){ m.beam = 1; ring(m.x, m.y, 70, 'rgba(255,214,130,0.8)', 22); sfx('chirp', 1); } }
      }
    } else {
      post = morrowPost(); morrowFly(post[0], post[1], 3);
      if(dist(m.x, m.y, post[0], post[1]) < 30 || m.mt > 100){
        if(m.got){ ring(hx, hcy, 46, 'rgba(159,243,255,0.9)', 16); burst(hx, hcy - 10, 4 + m.got, '#9ff3ff', 3, 'spark', 18, 2.5); sfx('chirp', 2); }
        else if(m.tgt < 0) toastOnce('reachNone', 'Nothing within her reach here. She brings back the shards you can see.');
        m.mode = 'follow'; m.got = 0; m.tgt = null;
      }
    }
    return;
  }
  if(m.mode === 'reveal'){
    morrowFly(hx, m.py + (h.y - 112 > m.py ? 0 : 0), 2.6); m.px = hx; m.face = h.face; m.ang = 1.5708;
    if(m.mt === 13){
      m.pulse = 1; sfx('reveal'); G.reveals = (G.reveals || 0) + 1; ring(m.x, m.y, 90, 'rgba(255,226,150,0.9)', 26); burst(m.x, m.y, 14, '#ffe2a0', 5, 'glow', 30, 3, -0.02);
      if(morrowMarks()) toastOnce('reveal', 'Morrow lets the seed\'s light go, and what is hidden near by shows in it for a while.');
      else { toast('Nothing hidden near here.'); morrowSpend(MRW_CD.none); }
    }
    if(m.mt > 13 && m.mt % 5 === 0) part(m.x + rnd(-26, 26), m.y + rnd(-10, 22), rnd(-0.4, 0.4), rnd(0.2, 1), 30, rnd(1.5, 2.6), '#ffe2a0', 'glow', 0.01);
    if(m.mt > 56 || h.dead) m.mode = 'follow';
    return;
  }
  if(m.mode === 'shelter'){
    nx = hx + h.face * 8; ny = h.y - 60; if(shardWall(nx, ny) || shardWall(nx, ny - 20)) ny = h.y - 30; ny += Math.sin(m.t * 0.1) * 2; d = m.mt < 10 ? 0.34 : 0.5; m.vx = (nx - m.x) * d; m.vy = (ny - m.y) * d; m.x += m.vx; m.y += m.vy; m.vx *= 0.3; m.vy *= 0.3; m.face = h.face;
    if(m.mt > MRW_HOLD || h.dead){ m.mode = 'follow'; morrowSpend(MRW_CD.lapse); if(seen(m.x, m.y, 0)) sfx('chirp', 1); }
    return;
  }
  if(m.mode === 'daze'){
    // knocked silly: she tumbles back off the blow and shakes it out
    m.vy += 0.3; m.vx *= 0.95; nx = m.x + m.vx; ny = m.y + m.vy;
    if(shardWall(nx, m.y)){ m.vx = -m.vx * 0.5; nx = m.x; } if(shardWall(nx, ny + 10) || dustFloor(nx, ny + 10)){ m.vy = -Math.abs(m.vy) * 0.4; ny = m.y; }
    m.x = nx; m.y = ny; m.spin += 0.3 * Math.max(0, 1 - m.mt / 46);
    if(m.mt % 9 === 1) part(m.x + rnd(-12, 12), m.y - 20 + rnd(-6, 6), rnd(-0.5, 0.5), -rnd(0.2, 0.8), 22, 2.4, '#fff0c8', 'glow', 0);
    if(m.mt > 52){ m.mode = 'follow'; m.spin = 0; m.vy = -3; if(seen(m.x, m.y, 0)) sfx('chirp', 1); }
    return;
  }
  // someone has just been let go near by: she goes round them once
  if(m.joy){ m.joy.t++; s = m.joy.t * 0.11; morrowFly(m.joy.x + Math.cos(s) * 38, m.joy.y - 60 + Math.sin(s * 2) * 12, 3); if(m.joy.t % 26 === 3 && seen(m.x, m.y, 0)) sfx('chirp', (m.joy.t / 26 | 0) % 3); if(m.joy.t > 115 || busy) m.joy = null; return; }
  // on station: above his shoulder, a little behind
  post = morrowPost(); morrowFly(post[0], post[1] + Math.sin(m.t * 0.07) * 4, 1.15);
  if(Math.abs(m.vx) <= 0.7 && Math.abs(post[0] - m.x) < 26) m.face = h.face;
}

// ---------- drawing ----------
function mCell(n, sx, sy){ var c = MRW.c[n], k = MRW_S / MRW.sc; ctx.save(); ctx.scale(sx == null ? 1 : sx, sy == null ? 1 : sy); ctx.drawImage(MRWA, c[0], c[1], c[2], c[3], -c[4] * k, -c[5] * k, c[2] * k, c[3] * k); ctx.restore(); }
// The flying pose from its pieces. a: where the wings are in their beat (1 at the top, -1 at the bottom); base and amp: where the beat is centred and how far
// it goes; wsc: how wide they are held. Coming down they flatten towards the eye, going up they fold a little.
function mBird(a, a2, base, amp, tl, wsc){
  var k = MRW_S / MRW.sc, o = MRW.off;
  ctx.save(); ctx.translate(o.tail[0] * k, o.tail[1] * k); ctx.rotate(tl); mCell('tail'); ctx.restore();
  ctx.save(); ctx.translate(o.wr[0] * k, o.wr[1] * k); ctx.rotate(-(base + amp * a2)); mCell('wr', wsc * (1 - 0.13 * Math.max(0, a2)), 1 - 0.36 * Math.max(0, -a2)); ctx.restore();
  ctx.save(); ctx.translate(o.wl[0] * k, o.wl[1] * k); ctx.rotate(base + amp * a); mCell('wl', wsc * (1 - 0.13 * Math.max(0, a)), 1 - 0.36 * Math.max(0, -a)); ctx.restore();
  mCell('body');
}
// The stooping pose, turned to lie along the way she is going (ang) and drawn out along it a little.
function mStoop(x, y, fx, ang, stretch){
  var tilt = fx > 0 ? ang - 0.5 : Math.PI - 0.5 - ang; tilt = clamp(Math.atan2(Math.sin(tilt), Math.cos(tilt)), -2.1, 1.1);
  ctx.save(); ctx.translate(x, y); ctx.scale(fx, 1); ctx.rotate(tilt); ctx.rotate(0.5); ctx.scale(stretch, 1 / Math.sqrt(stretch)); ctx.rotate(-0.5); mCell('beam'); ctx.restore(); return tilt;
}
function mDiamond(x, y, r, col, lw){ ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.66, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.66, y); ctx.closePath(); ctx.stroke(); }
function drawMorrowMarks(t){
  var m = morrow, i, k, a, fade, x, y, n = 0, cx = RX + VIEW_W / 2, cy = RY + VIEW_H / 2, an, ex, ey;
  if(!m.markT) return; fade = Math.min(1, m.markT / 70) * Math.min(1, (MRW_MARK - m.markT) / 16);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for(i = 0; i < m.marks.length; i++){
    k = m.marks[i]; if(!morrowMarkLive(k)) continue; x = k.x; y = k.y; if(k.k === 's'){ x = L.shards[k.i][0]; y = L.shards[k.i][1]; }
    a = fade * (0.6 + 0.4 * Math.sin(t * 5 + i * 1.3));
    if(seen(x, y, 30)){
      glowAt('gold', x, y, k.k === 's' ? 46 : 72, 0.5 * a); addLight(x, y, k.k === 's' ? 46 : 80, 0.5 * fade);
      if(k.k === 'c'){ ctx.strokeStyle = 'rgba(255,214,130,' + (0.8 * a).toFixed(3) + ')'; ctx.lineWidth = 1.6; ctx.strokeRect(x - T / 2 + 3, y - T / 2 + 3, T - 6, T - 6); ctx.beginPath(); ctx.moveTo(x - 12, y - 14); ctx.lineTo(x - 2, y - 2); ctx.lineTo(x - 8, y + 4); ctx.lineTo(x + 6, y + 15); ctx.stroke(); }
      else mDiamond(x, y, (k.k === 's' ? 12 : 17) + 2 * Math.sin(t * 5 + i), 'rgba(255,226,150,' + (0.85 * a).toFixed(3) + ')', 1.5);
    } else if(n < 4 && k.k !== 's' || (k.k === 's' && n < 2)){
      // not on the screen: a small arrowhead at its edge, the way to it
      n++; an = Math.atan2(y - cy, x - cx); ex = clamp(x, RX + 26, RX + VIEW_W - 26); ey = clamp(y, RY + 64, RY + VIEW_H - 40);
      ctx.save(); ctx.translate(ex, ey); ctx.rotate(an); ctx.fillStyle = 'rgba(255,226,150,' + (0.75 * a).toFixed(3) + ')'; ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-6, -7); ctx.lineTo(-2, 0); ctx.lineTo(-6, 7); ctx.closePath(); ctx.fill(); ctx.restore();
    }
  }
  ctx.restore();
}
function drawMorrow(t){
  var m = morrow, h = hero, k = MRW ? MRW_S / MRW.sc : 0, fx, a, a2, tilt, sd, sx, sy, g, L2, ready, w, i, q, p, r, c, s, hx, hy, bob, rot = 0, lit;
  if(!m || m.mode === 'off' || !MRWA) return;
  drawMorrowMarks(t);
  // Reveal: the ring of light going out from her
  if(m.pulse > 0 && seen(m.x, m.y, 700)){
    p = m.pulse / 52; r = 640 * (1 - (1 - p) * (1 - p));
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,226,150,' + (0.6 * (1 - p)).toFixed(3) + ')'; ctx.lineWidth = 2 + 5 * (1 - p); ctx.beginPath(); ctx.arc(m.x, m.y, r, 0, 6.283); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.35 * (1 - p)).toFixed(3) + ')'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(m.x, m.y, r * 0.82, 0, 6.283); ctx.stroke(); ctx.restore();
  }
  if(!seen(m.x, m.y, 140)) return;
  fx = m.face < 0 ? -1 : 1; ready = m.cd <= 0; hx = heroCX(); hy = heroCY();
  // Shelter: the light she holds round him
  if(m.mode === 'shelter'){
    a = Math.min(1, m.mt / 8) * (m.mt > MRW_HOLD - 46 ? 0.45 + 0.55 * (Math.floor(m.mt / 5) % 2) : 1); c = h.y + 22;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    g = ctx.createRadialGradient(hx, c, 20, hx, c, 56); g.addColorStop(0, 'rgba(255,214,130,0)'); g.addColorStop(0.8, 'rgba(255,214,130,' + (0.16 * a).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,214,130,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx, c, 56, 0, 6.283); ctx.fill();
    ctx.strokeStyle = 'rgba(255,226,150,' + (0.3 * a).toFixed(3) + ')'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(hx, c, 50, 0, 6.283); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,236,190,' + (0.85 * a).toFixed(3) + ')'; ctx.lineWidth = 3; q = h.face > 0 ? 0 : Math.PI; ctx.beginPath(); ctx.arc(hx, c, 50, q - 1.15, q + 1.15); ctx.stroke();
    for(i = 0; i < 3; i++){ s = t * 1.6 + i * 2.094; ctx.fillStyle = 'rgba(255,240,200,' + (0.8 * a).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(hx + Math.cos(s) * 50, c + Math.sin(s) * 50, 2.2, 0, 6.283); ctx.fill(); }
    ctx.restore();
  }
  // a little light of her own behind her, so she does not vanish into the leaves
  glowAt('gold', m.x, m.y, 48, 0.2);
  // what she has left behind her in the air: a ribbon of the seed's light, and a ghost or two of herself
  if(m.trail.length > 1){
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for(i = 1; i < m.trail.length; i++){ p = m.trail[i - 1]; q = m.trail[i]; ctx.strokeStyle = 'rgba(255,214,130,' + (0.5 * q.l / 9).toFixed(3) + ')'; ctx.lineWidth = 1 + 7 * q.l / 9; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
      ctx.strokeStyle = 'rgba(150,235,220,' + (0.3 * q.l / 9).toFixed(3) + ')'; ctx.lineWidth = 1 + 3 * q.l / 9; ctx.beginPath(); ctx.moveTo(p.x, p.y - 7); ctx.lineTo(q.x, q.y - 7); ctx.stroke(); }
    ctx.restore();
    for(i = m.trail.length - 3; i >= 0; i -= 3){ q = m.trail[i]; ctx.globalAlpha = 0.3 * q.l / 9; mStoop(q.x, q.y, q.f, q.a, 1.25); } ctx.globalAlpha = 1;
  }
  // the shards she is bringing back, strung out behind her
  if(m.mode === 'reach' && m.got){ for(i = 0; i < Math.min(m.got, 8); i++){ q = m.hist[Math.min(m.hist.length - 1, 3 + i * 3)]; if(!q) break; sx = q[0]; sy = q[1] + 8 + Math.sin(t * 9 + i) * 2;
      glowAt('teal', sx, sy, 26, 0.5); ctx.beginPath(); ctx.moveTo(sx, sy - 6); ctx.lineTo(sx + 4, sy); ctx.lineTo(sx, sy + 6); ctx.lineTo(sx - 4, sy); ctx.closePath(); ctx.fillStyle = '#9ff3ff'; ctx.fill(); ctx.strokeStyle = '#0b3a4a'; ctx.lineWidth = 1; ctx.stroke(); } }

  lit = m.mode === 'strike' || (m.mode === 'reach' && m.ph < 2);
  if(lit && m.ph === 1){
    // going: the stoop, laid along the way she goes
    tilt = mStoop(m.x, m.y, fx, m.ang, 1.22); sd = MRW.seed.beam; rot = tilt;
  } else if(m.mode === 'strike' && m.ph === 2){
    tilt = mStoop(m.x, m.y + Math.sin(m.flap) * 1.2, fx, m.ang, 1); sd = MRW.seed.beam; rot = tilt;
  } else {
    a = Math.sin(m.flap + 0.4 * Math.sin(m.flap)); a2 = Math.sin(m.flap - 0.45 + 0.4 * Math.sin(m.flap - 0.45)); bob = -a * 1.8;
    tilt = clamp(m.vx * fx * 0.035, -0.22, 0.34) + clamp(m.vy * 0.02, -0.2, 0.2); q = 0.04; w = 0.8; s = 1;
    if(lit && m.ph === 0){ q = 0.62; w = 0.12; tilt -= 0.3; }                                             // gathering: wings up, leaning back
    else if(m.mode === 'reveal'){ p = Math.min(1, m.mt / 12); q = 0.04 + 0.48 * p; w = 0.8 - 0.7 * p; s = 1 + 0.1 * p; tilt = -0.16 * p; }   // wings held wide, the light let go
    else if(m.mode === 'shelter'){ p = Math.min(1, m.mt / 7); q = 0.04 + 0.3 * p; w = 0.8 - 0.7 * p; s = 1 + 0.2 * p; tilt = -0.12 * p; bob *= 0.4; }
    else if(m.mode === 'daze'){ q = -0.35; w = 0.2; bob = 0; }
    else if(m.nope > 0){ tilt += 0.2 * Math.sin(m.nope * 0.9); }
    rot = tilt - (m.mode === 'strike' ? m.spin * 6.283 : m.mode === 'daze' ? m.spin : 0);
    ctx.save(); ctx.translate(m.x, m.y + bob); ctx.scale(fx, 1); ctx.rotate(rot); mBird(a, a2, q, w, m.tail, s); ctx.restore(); sd = MRW.seed.fly;
  }
  c = Math.cos(rot); s = Math.sin(rot); sx = m.x + fx * (sd[0] * k * c - sd[1] * k * s); sy = m.y + sd[0] * k * s + sd[1] * k * c;
  // the seed: bright when she can be asked, low while it gathers itself
  w = m.nope > 0 && m.nope % 8 < 4 ? 0.1 : (ready || lit || m.mode === 'reveal' || m.mode === 'shelter' ? 0.6 : 0.16 + 0.3 * (1 - m.cd / m.cdMax));
  glowAt('gold', sx, sy, ready ? 32 + 4 * Math.sin(t * 3) : (lit || m.mode === 'reveal' ? 44 : 18), w); addLight(m.x, m.y - 4, m.mode === 'reveal' ? 190 : (lit ? 120 : 84), 0.55);
  if(m.mode === 'reveal' && m.mt > 10){
    // the light let go: slow spokes of it round the seed
    p = Math.min(1, (m.mt - 10) / 10) * Math.min(1, (58 - m.mt) / 14); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(sx, sy); ctx.rotate(t * 0.5);
    for(i = 0; i < 10; i++){ ctx.rotate(0.6283); g = ctx.createLinearGradient(0, 0, 150, 0); g.addColorStop(0, 'rgba(255,226,150,' + (0.34 * p).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,200,110,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(150, -9 - (i % 2) * 7); ctx.lineTo(150, 9 + (i % 2) * 7); ctx.closePath(); ctx.fill(); }
    ctx.restore(); glowAt('gold', sx, sy, 120, 0.5 * p);
  }
  if(m.beam > 0.02 && (m.mode === 'strike' || m.mode === 'reach' || m.mode === 'follow')){
    // its light, thrown: a narrow fan from the seed along the way she is looking
    L2 = 120; w = 0.2;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(sx, sy); ctx.rotate(m.ang);
    g = ctx.createLinearGradient(0, 0, L2, 0); g.addColorStop(0, 'rgba(255,226,150,' + (0.6 * m.beam).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,200,110,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L2, -L2 * w); ctx.lineTo(L2, L2 * w); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  if(m.mode === 'daze'){ for(i = 0; i < 3; i++){ s = t * 6 + i * 2.094; ctx.fillStyle = 'rgba(255,240,200,0.9)'; ctx.beginPath(); ctx.arc(m.x + Math.cos(s) * 16, m.y - 30 + Math.sin(s) * 5, 1.8, 0, 6.283); ctx.fill(); } }
}
