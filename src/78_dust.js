// ---------- the dust: the lattice's machines, finer than pollen. It wears the Tuned like a glove. A true note, struck hard, shakes it out. ----------
var motes = [], tolls = [], swarms = [], freed = [];
var DUST = '#7ff0ff', DP = new Float32Array(160);
var SW_KNOT = 30, SW_LUNGE = 56, SW_HIT = 63, SW_SEIZE = 69, SW_ASH = 78, SW_END = 150, FREE_T = 108;
function dustReset(){ motes = []; tolls = []; swarms = []; freed = []; }
function grain(x, y, s){ ctx.moveTo(x, y - s); ctx.lineTo(x + s, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s, y); ctx.closePath(); }
function dustFloor(x, y){ var v = tileAt(L, Math.floor(x / T), Math.floor(y / T)); return isSolidV(L, v) || v === LEDGE; }
function seen(x, y, m){ return x > RX - m && x < RX + VIEW_W + m && y > RY - m && y < RY + VIEW_H + m; }

// ----- the note leaving the hammer: wavefronts that travel on through whatever was struck -----
function toll(x, y, ang, size, full, amp, rings){ tolls.push({ x: x, y: y, ang: ang, t: 0, max: full ? 26 : 19, size: size, full: !!full, amp: amp || 1, n: rings || 3 }); }
function drawTolls(){
  var i, k, w, tt, u, r, sp;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for(i = 0; i < tolls.length; i++){
    w = tolls[i]; if(!seen(w.x, w.y, 200)) continue;
    for(k = 0; k < w.n; k++){
      tt = w.t - k * 3; if(tt < 0) continue; u = tt / (w.max - k * 3); if(u >= 1) continue;
      r = w.size * (0.14 + 0.86 * easeOut(u)); sp = w.full ? 3.1416 : 0.98 - 0.3 * u;
      ctx.strokeStyle = 'rgba(255,' + (214 - k * 22) + ',' + (130 - k * 30) + ',' + ((1 - u) * (0.95 - k * 0.22) * w.amp).toFixed(3) + ')'; ctx.lineWidth = ((3.4 - k * 0.9) * (1 - u * 0.55) + 0.6) * (w.amp < 1 ? 0.7 : 1);
      ctx.beginPath(); ctx.arc(w.x, w.y, r, w.ang - sp, w.ang + sp); ctx.stroke();
    }
    if(w.t < 5 && w.amp >= 1) glowAt('gold', w.x, w.y, w.size * (0.9 - w.t * 0.1), 0.75 * (1 - w.t / 5));
  }
  ctx.restore();
}

// ----- loose dust. st 0: alive, darting, trying to hold formation; 1: seized, stuck in the air and strobing; 2: ash -----
function mote(x, y, vx, vy, live, delay){
  if(motes.length > 240) motes.shift();
  motes.push({ x: x, y: y, vx: vx, vy: vy, t: -(delay || 0), live: live, sz: rnd(1.5, 2.6), ph: rnd(0, 6.283), st: 0, life: 0, max: 1 });
}
function motesTick(){
  for(var i = motes.length - 1; i >= 0; i--){
    var m = motes[i]; if(++m.t < 0) continue;
    if(m.st === 0){
      m.x += m.vx; m.y += m.vy; m.vx = m.vx * 0.89 + Math.cos(m.ph + m.t * 0.9) * 0.4; m.vy = m.vy * 0.89 + Math.sin(m.ph * 1.7 + m.t * 1.1) * 0.4;
      if(m.t >= m.live){ m.st = 1; m.life = 5 + (Math.random() * 9 | 0); }
    } else if(m.st === 1){
      if(--m.life <= 0){ m.st = 2; m.life = m.max = 44 + (Math.random() * 30 | 0); m.vx = rnd(-0.4, 0.4); m.vy = rnd(-0.7, 0.1); }
    } else {
      if(!m.rest){ m.vy = Math.min(3, m.vy + 0.13); m.vx *= 0.97; m.x += m.vx + Math.sin(m.ph + m.t * 0.21) * 0.3; m.y += m.vy; if(m.vy > 0 && dustFloor(m.x, m.y + 1)){ m.rest = true; m.y = Math.floor((m.y + 1) / T) * T - 1; m.life = Math.min(m.life, 22); } }
      if(--m.life <= 0) motes.splice(i, 1);
    }
  }
}
function drawMotes(){
  var i, j, m, n, dx, dy, any = false;
  if(!motes.length) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  // the lattice between neighbours: living grains hold on to each other
  ctx.strokeStyle = 'rgba(127,240,255,0.38)'; ctx.lineWidth = 1; ctx.beginPath();
  for(i = 1; i < motes.length; i++){ m = motes[i]; if(m.t < 0 || m.st > 1 || (m.st === 1 && (G.frame + i) % 2)) continue;
    for(j = i - 1; j >= 0 && j >= i - 3; j--){ n = motes[j]; if(n.t < 0 || n.st > 1) continue; dx = m.x - n.x; dy = m.y - n.y; if(dx * dx + dy * dy < 1100){ ctx.moveTo(m.x, m.y); ctx.lineTo(n.x, n.y); } } }
  ctx.stroke();
  ctx.fillStyle = DUST; ctx.beginPath(); for(i = 0; i < motes.length; i++){ m = motes[i]; if(m.t >= 0 && m.st === 0) grain(m.x, m.y, m.sz); } ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); for(i = 0; i < motes.length; i++){ m = motes[i]; if(m.t >= 0 && m.st === 1 && (G.frame + i) % 3) grain(m.x + ((G.frame + i) % 2 ? 1 : -1), m.y, m.sz * 1.25); } ctx.fill();
  ctx.fillStyle = '#ff6a8a'; ctx.beginPath(); for(i = 0; i < motes.length; i++){ m = motes[i]; if(m.t >= 0 && m.st === 1 && !((G.frame + i) % 3)) grain(m.x, m.y, m.sz); } ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  for(i = 0; i < motes.length; i++){ m = motes[i]; if(m.st !== 2) continue; ctx.globalAlpha = Math.min(1, m.life / 18) * 0.85; ctx.fillStyle = i % 3 ? '#7c8694' : '#a9b2bd'; ctx.fillRect(m.x - m.sz * 0.6, m.y - m.sz * 0.6, m.sz * 1.2, m.sz * 1.2); }
  ctx.restore();
}

// ----- a blow: the note rings in at the near face of the shell, and the dust comes out of the far one -----
function dustHit(e, kind, dmg, fromX){
  var isBoss = e.type === 'boss', b = isBoss ? bossBox() : foeBox(e), cx = b.x + b.w / 2, cy = b.y + b.h / 2, dx, dy, d, px, py, ex, ey, n, i, a, sp, across, big = kind === 'heavy' || kind === 'burst';
  if(kind === 'bolt'){ dx = cx - fromX; dy = 0; }
  else { dx = cx - heroCX(); dy = cy - (hero.y + hero.h * 0.3);
    if(kind === 'down' || hero.plunge){ dx *= 0.3; dy = Math.abs(dy) + 40; } else if(kind === 'up'){ dx *= 0.5; dy = -Math.abs(dy) - 40; } else dy *= 0.35; }
  d = Math.sqrt(dx * dx + dy * dy) || 1; dx /= d; dy /= d; a = Math.atan2(dy, dx);
  px = clamp(cx - dx * b.w * 0.7, b.x, b.x + b.w); py = clamp(cy - dy * b.h * 0.6, b.y + 4, b.y + b.h - 4);
  if(kind !== 'burst') toll(px, py, a, big ? 170 : 104 + dmg * 8, false);
  n = Math.min(24, (isBoss ? 4 : 6) + dmg * 4 + (big ? 4 : 0)); across = Math.abs(dx) > Math.abs(dy) ? b.h : b.w;
  ex = cx + dx * b.w * 0.42; ey = cy + dy * b.h * 0.42 - (Math.abs(dx) > Math.abs(dy) ? b.h * 0.12 : 0);
  for(i = 0; i < n; i++){
    d = rnd(-0.4, 0.4) * across; sp = rnd(3.2, 8.4) * (big ? 1.3 : 1); var a2 = a + rnd(-0.55, 0.55);
    mote(ex - dy * d + rnd(-4, 4), ey + dx * d + rnd(-4, 4), Math.cos(a2) * sp, Math.sin(a2) * sp - 0.5, 9 + (Math.random() * 14 | 0), 2 + (i % 4));
  }
  return [px, py];
}
// the shell of something that never had anyone in it gives up its dust all at once
function dustDie(x, y, n){
  for(var i = 0; i < n; i++){ var a = rnd(0, 6.283), sp = rnd(1.5, 5.5); mote(x + rnd(-6, 6), y + rnd(-6, 6), Math.cos(a) * sp, Math.sin(a) * sp - 1.2, 8 + (Math.random() * 14 | 0), 0); }
  sfx('seize');
}

// ----- the dust on the living: a few grains circling the light it sees through, tethered to it. Every blow leaves fewer. -----
function dustAnchor(e){
  var p = null, b;
  if(e.fn && e.fi != null && FOE[e.fn]) p = foePoint(e.fn, e.fi, e.x + e.w / 2, e.y + e.h, e.fhh, e.ffx, { dx: e.fdx });
  if(!p){ b = foeBox(e); p = [b.x + b.w / 2, b.y + b.h * 0.32]; }
  return p;
}
function drawDustOn(e, t){
  if(e.dying || e.dead || e.mite) return;
  var p = dustAnchor(e), n = 2 + Math.round(4 * e.hp / (e.maxHp || 1)) + (e.type === 'sentinel' ? 2 : 0), k = e.ph || 0, i, a, r, x, y, px = 0, py = 0, hd = heroCX() - p[0], lean = 0, jit = e.hitT > 6 ? 3 : 0;
  // it leans away from the hammer
  if(Math.abs(hd) < 190 && Math.abs(heroCY() - p[1]) < 150) lean = (hd < 0 ? 1 : -1) * 8 * (1 - Math.abs(hd) / 190);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(127,240,255,0.3)'; ctx.lineWidth = 1; ctx.beginPath();
  for(i = 0; i < n; i++){
    a = t * (1.25 + 0.37 * i) * (i % 2 ? 1 : -1) + k + i * 2.4; r = 11 + 6 * Math.sin(t * 1.7 + i * 1.3 + k) + i * 1.7;
    x = p[0] + lean + Math.cos(a) * r * 1.25 + (jit ? rnd(-jit, jit) : 0); y = p[1] - 3 + Math.sin(a) * r * 0.72 + (jit ? rnd(-jit, jit) : 0);
    ctx.moveTo(p[0], p[1]); ctx.lineTo(x, y); if(i){ ctx.moveTo(px, py); ctx.lineTo(x, y); } px = x; py = y; DP[i * 2] = x; DP[i * 2 + 1] = y;
  }
  ctx.stroke(); ctx.fillStyle = DUST; ctx.beginPath(); for(i = 0; i < n; i++) grain(DP[i * 2], DP[i * 2 + 1], i % 3 ? 1.5 : 2.1); ctx.fill();
  ctx.restore();
}

// ----- mites: dust that got out with no body to wear. A knot of it, walking on four threads. -----
function drawMite(e, cx, by, t){
  var st = e.state, tell = st === 'tell', d = e.dir < 0 ? -1 : 1, n = 13, i, a, r, x, y, px = 0, py = 0, sq = st === 'lunge' ? 1.5 : 1, hy = by - 11 - (tell ? 3 * Math.sin(e.t * 1.4) : 0);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = 'rgba(127,240,255,0.6)'; ctx.lineWidth = 1.2; ctx.beginPath();
  for(i = 0; i < 4; i++){ a = t * 11 + i * 1.5708 + e.ph; ctx.moveTo(cx + (i - 1.5) * 3, hy); ctx.lineTo(cx + (i - 1.5) * 7.5 + Math.cos(a) * 3 * d, by - Math.max(0, Math.sin(a)) * 4); }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(127,240,255,0.42)'; ctx.lineWidth = 1; ctx.beginPath();
  for(i = 0; i < n; i++){ a = t * (2.2 + 0.3 * (i % 4)) * (i % 2 ? 1 : -1) + i * 1.9 + e.ph; r = 3 + (i % 5) * 1.7; x = cx + Math.cos(a) * r * 1.3 * sq; y = hy + Math.sin(a) * r * 0.8 / sq; if(i){ ctx.moveTo(px, py); ctx.lineTo(x, y); } px = x; py = y; DP[i * 2] = x; DP[i * 2 + 1] = y; }
  ctx.stroke(); ctx.fillStyle = tell ? '#ffffff' : (st === 'lunge' ? '#ffd27a' : DUST); ctx.beginPath(); for(i = 0; i < n; i++) grain(DP[i * 2], DP[i * 2 + 1], 1.7); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); grain(cx + d * 3, hy, tell ? 3.8 : 2.7); ctx.fill();
  ctx.restore();
  glowAt(tell ? 'gold' : 'teal', cx, hy, tell ? 76 : 46, tell ? 0.6 : 0.45); addLight(cx, by - 10, 70, 0.5);
}

// ----- the purge: the dust pours out of the one it wore, knots above them, loses its grip thread by thread, dives to get back in, is thrown off, seizes and falls as ash -----
function dustPurge(e){
  var p = dustAnchor(e), n = e.type === 'sentinel' ? 62 : (e.big ? 56 : 46), i, m = [];
  for(i = 0; i < n; i++) m.push({ x: p[0], y: p[1], vx: 0, vy: 0, d: 1 + ((i * 24 / n) | 0), on: false, st: 0, a: rnd(0, 6.283), r: 4 + 22 * Math.sqrt(Math.random()), w: rnd(0.1, 0.26) * (i % 2 ? 1 : -1), sz: rnd(1.5, 2.9), k: Math.random(), fr: 9, life: 0, max: 1, rest: false });
  swarms.push({ e: e, t: 0, m: m, kd: e.kdir || 1, ax: p[0], ay: p[1], bx: e.x + e.w / 2, by: e.y + e.h, kx: p[0], ky: p[1], tend: 4, big: !!e.big, tall: e.type === 'sentinel' ? 150 : 136 });
}
function swarmsTick(){
  for(var s = swarms.length - 1; s >= 0; s--){
    var sw = swarms[s], t = ++sw.t, e = sw.e, p, i, m, tx, ty, gx, gy, sq, dx, dy, d;
    if(t > SW_END){ swarms.splice(s, 1); continue; }
    // the body it is leaving slides as it falls: keep hold of it
    if(e && !e.dead){ sw.bx = e.x + e.w / 2; sw.by = e.y + e.h; if(t < SW_KNOT + 4){ p = dustAnchor(e); sw.ax += (p[0] - sw.ax) * 0.3; sw.ay += (p[1] - sw.ay) * 0.3; } else { sw.ax += (sw.bx - sw.ax) * 0.2; sw.ay += (sw.by - 26 - sw.ay) * 0.2; } }
    if(t < SW_LUNGE){ tx = sw.bx + sw.kd * 16 + Math.sin(t * 0.13) * 9; ty = sw.by - sw.tall + Math.sin(t * 0.21) * 5; d = 0.1; }
    else if(t < SW_HIT){ tx = sw.bx; ty = sw.by - 44; d = 0.3; }
    else { tx = sw.bx + sw.kd * 30; ty = sw.by - sw.tall - 16; d = t < SW_SEIZE ? 0.22 : 0.03; }
    sw.kx += (tx - sw.kx) * d; sw.ky += (ty - sw.ky) * d;
    // threads back into the body, cut one at a time by the note still ringing in there
    if(sw.tend > 0 && t >= SW_KNOT && (t === 36 || t === 43 || t === 49 || t === 54)){ sw.tend--; sfx('snap'); toll(sw.ax, sw.ay, 0, 40, true, 0.7, 1); burst((sw.ax + sw.kx) / 2, (sw.ay + sw.ky) / 2, 5, '#eaffff', 3, 'spark', 14, 2); }
    if(t === SW_LUNGE) sfx('tell', 1.6);
    if(t === SW_HIT){ toll(sw.bx, sw.by - 40, 0, 120, true); sfx('repel'); shake(5, 0, 1); glowKick(sw); }
    if(t === SW_SEIZE){ sfx('seize'); part(sw.kx, sw.ky, 0, 0, 9, 46, '#ffffff', 'star', 0); }
    if(t === SW_ASH) sfx('ash');
    sq = t >= SW_LUNGE && t < SW_HIT ? 0.5 : 1 + 0.22 * Math.sin(t * 0.33);
    for(i = 0; i < sw.m.length; i++){
      m = sw.m[i];
      if(!m.on){ if(t < m.d) continue; m.on = true; m.x = sw.ax + rnd(-5, 5); m.y = sw.ay + rnd(-5, 5); m.vx = sw.kd * rnd(1.5, 6.5) + rnd(-1, 1); m.vy = rnd(-6.5, -1.5); }
      if(m.st === 0){
        if(m.fr > 0) m.fr--;
        else if(t < SW_HIT || t >= SW_HIT + 4){ gx = sw.kx + Math.cos(m.a + t * m.w) * m.r * sq * 1.15; gy = sw.ky + Math.sin(m.a + t * m.w * 1.3) * m.r * sq * 0.85; d = t >= SW_HIT ? 0.03 : 0.1; m.vx += (gx - m.x) * d; m.vy += (gy - m.y) * d; }
        m.vx *= 0.84; m.vy *= 0.84; m.x += m.vx; m.y += m.vy;
        if(t >= SW_SEIZE + m.k * 6){ m.st = 1; m.life = SW_ASH - t + ((m.k * 31) % 1) * 16; }
      } else if(m.st === 1){
        if(--m.life <= 0){ m.st = 2; m.life = m.max = 50 + (Math.random() * 26 | 0); m.vx = rnd(-0.5, 0.5); m.vy = rnd(-0.8, 0.1); }
      } else if(m.life > 0){
        if(!m.rest){ m.vy = Math.min(4.4, m.vy + 0.2); m.vx *= 0.97; m.x += m.vx + Math.sin(m.a + t * 0.2) * 0.35; m.y += m.vy; if(m.vy > 0 && dustFloor(m.x, m.y + 1)){ m.rest = true; m.y = Math.floor((m.y + 1) / T) * T - 1; m.life = Math.min(m.life, 26); } }
        m.life--;
      }
    }
  }
}
// thrown off: everything flies away from the one it tried to take back
function glowKick(sw){
  for(var i = 0; i < sw.m.length; i++){ var m = sw.m[i], dx = m.x - sw.bx, dy = m.y - (sw.by - 30), d = Math.sqrt(dx * dx + dy * dy) || 1, sp = rnd(5, 10); if(!m.on) continue; m.vx = dx / d * sp + sw.kd * 2; m.vy = dy / d * sp - 3; }
}
function drawSwarms(t){
  for(var s = 0; s < swarms.length; s++){
    var sw = swarms[s], st = sw.t, i, j, m, n, dx, dy, k, u, mx, my, alive = st < SW_ASH + 4, fl;
    if(!seen(sw.kx, sw.ky, 260)) continue;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    // the threads it still has in them
    if(st >= SW_KNOT - 10 && sw.tend > 0 && st < SW_LUNGE + 2){
      ctx.strokeStyle = 'rgba(127,240,255,0.65)'; ctx.lineWidth = 1.3; ctx.beginPath();
      for(k = 0; k < sw.tend; k++){ u = (k - 1.5) * 9; mx = (sw.ax + sw.kx) / 2 + u * 1.6 + Math.sin(t * 7 + k * 2.1) * 6; my = (sw.ay + sw.ky) / 2 + Math.cos(t * 5 + k) * 4; ctx.moveTo(sw.ax + u * 0.5, sw.ay); ctx.quadraticCurveTo(mx, my, sw.kx + u, sw.ky + 8); }
      ctx.stroke();
    }
    // lattice
    ctx.strokeStyle = 'rgba(127,240,255,' + (st < SW_SEIZE ? 0.34 : 0.5) + ')'; ctx.lineWidth = 1; ctx.beginPath();
    for(i = 1; i < sw.m.length; i++){ m = sw.m[i]; if(!m.on || m.st > 1 || (m.st === 1 && (G.frame + i) % 2)) continue;
      for(j = i - 1; j >= 0 && j >= i - 4; j--){ n = sw.m[j]; if(!n.on || n.st > 1) continue; dx = m.x - n.x; dy = m.y - n.y; if(dx * dx + dy * dy < 1300){ ctx.moveTo(m.x, m.y); ctx.lineTo(n.x, n.y); } } }
    ctx.stroke();
    ctx.fillStyle = DUST; ctx.beginPath(); for(i = 0; i < sw.m.length; i++){ m = sw.m[i]; if(m.on && m.st === 0) grain(m.x, m.y, m.sz); } ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); for(i = 0; i < sw.m.length; i++){ m = sw.m[i]; if(m.on && m.st === 1 && (G.frame + i) % 3) grain(m.x + ((G.frame + i) % 2 ? 1.2 : -1.2), m.y, m.sz * 1.3); } ctx.fill();
    ctx.fillStyle = '#ff6a8a'; ctx.beginPath(); for(i = 0; i < sw.m.length; i++){ m = sw.m[i]; if(m.on && m.st === 1 && !((G.frame + i) % 3)) grain(m.x, m.y, m.sz); } ctx.fill();
    // the bright grain the rest turn about: what the lattice looks out of. It breaks when the swarm seizes.
    if(st >= SW_KNOT - 12 && st < SW_SEIZE){ u = 3.2 + 1.2 * Math.sin(st * 0.5); ctx.fillStyle = '#ffffff'; ctx.beginPath(); grain(sw.kx, sw.ky, u); ctx.fill(); }
    ctx.globalCompositeOperation = 'source-over';
    for(i = 0; i < sw.m.length; i++){ m = sw.m[i]; if(m.st !== 2 || m.life <= 0) continue; ctx.globalAlpha = Math.min(1, m.life / 20) * 0.85; ctx.fillStyle = i % 3 ? '#7c8694' : '#a9b2bd'; ctx.fillRect(m.x - m.sz * 0.6, m.y - m.sz * 0.6, m.sz * 1.2, m.sz * 1.2); }
    ctx.restore();
    if(alive && st > 6){ fl = st >= SW_SEIZE ? (G.frame % 2 ? 0.5 : 0.1) : 0.3 + 0.1 * Math.sin(st * 0.5); glowAt(st >= SW_SEIZE ? 'white' : 'teal', sw.kx, sw.ky, st >= SW_LUNGE && st < SW_HIT ? 70 : 96, fl); addLight(sw.kx, sw.ky, 120, 0.5); }
  }
}

// ----- the ones let go. They get up, look at who did it, and leave. -----
function releaseFoe(e){
  var name = e.type === 'sentinel' ? 'warden' : (e.type === 'spitter' ? 'courier' : 'tender'), cx = e.x + e.w / 2;
  e.dead = true;
  freed.push({ name: name, x: e.x, y: e.y, w: e.w, h: e.h, vy: 0, hh: e.fhh || (name === 'warden' ? 122 : name === 'courier' ? 98 : 114), face: (e.ffx || 1) * (name === 'warden' ? -1 : 1), t: 0, ph: e.ph || 0, stoop: e.stoop || 0, wd: 0, walk: 0, stop: 0, out: 0 });
  G.freedShown = G.freedN; G.freedPulse = 70; sfx('freed'); ring(cx, e.y + e.h * 0.5, 84, 'rgba(255,214,130,0.75)', 28);
  for(var i = 0; i < 10; i++) part(cx + rnd(-18, 18), e.y + rnd(10, e.h), rnd(-0.3, 0.3), -rnd(0.5, 1.4), 46 + (Math.random() * 20 | 0), rnd(2, 3.4), '#ffd9a0', 'glow', -0.012);
  toastOnce('freed', 'The dust lets go. Someone was still in there.');
}
var FREED_WALK = { tender: [0, 1, 2, 3], warden: [2, 3, 4, 1] };
function freedTick(){
  for(var i = freed.length - 1; i >= 0; i--){
    var f = freed[i], mv, cx = f.x + f.w / 2, hd = heroCX() - cx, sp;
    f.t++; f.vy = Math.min(14, f.vy + 0.55); mv = moveBox(L, f, 0, f.vy, false); if(mv.hitY) f.vy = 0;
    if(f.t < 30){ if(f.t > 8 && Math.abs(hd) > 12) f.look = hd > 0 ? 1 : -1; }
    else if(!f.wd){ f.wd = hd > 0 ? -1 : 1; if(!groundAhead(f, f.wd) && groundAhead(f, -f.wd) && Math.abs(hd) > 90) f.wd = -f.wd; f.turn = f.t; }
    else if(FREED_WALK[f.name] && !f.stop && f.t > f.turn + 10){
      sp = f.name === 'warden' ? 0.95 : 1.15;
      if(mv.hitY > 0 && !groundAhead(f, f.wd)) f.stop = f.t; else { mv = moveBox(L, f, f.wd * sp, 0, false); if(mv.hitX) f.stop = f.t; f.walk++; if(f.walk % (f.name === 'warden' ? 25 : 18) === 9) sfx('step'); }
    }
    if(!f.out && (f.stop || f.t > 210 || (!FREED_WALK[f.name] && f.t > 120))) f.out = f.t;
    if(f.t % 6 === 0) part(cx + rnd(-16, 16), f.y + rnd(6, f.h), rnd(-0.2, 0.2), -rnd(0.4, 1.1), 40, rnd(1.6, 3), '#ffd9a0', 'glow', -0.01);
    if(f.out && f.t > f.out + 50) freed.splice(i, 1);
  }
}
function drawFreed(t){
  for(var i = 0; i < freed.length; i++){
    var f = freed[i], cx = f.x + f.w / 2, by = f.y + f.h, o = { rot: 0, sx: 1, sy: 1, dx: 0, dy: 0, white: 0, dim: 1, free: 1 }, fr, fx, u, W = FREED_WALK[f.name], a = f.out ? clamp(1 - (f.t - f.out) / 50, 0, 1) : 1;
    if(!FOEF[f.name] || !seen(cx, by, 160)) continue;
    fx = f.wd ? f.wd : (f.look || f.face); if(f.name === 'warden') fx = -fx;
    if(f.wd && f.t < f.turn + 10){ u = (f.t - f.turn) / 10; o.sx = Math.max(0.25, Math.abs(1 - 2 * u)); if(u < 0.5) fx = (f.look || f.face) * (f.name === 'warden' ? -1 : 1); }
    if(W && f.wd && f.t > f.turn + 10 && !f.stop) fr = W[Math.floor(f.walk / (f.name === 'warden' ? 12.5 : 9)) % 4];
    else { fr = f.name === 'tender' ? 4 : (f.name === 'courier' ? Math.floor((f.t + 10) / 38) % 2 : 0); o.sy = 1 + 0.012 * Math.sin(t * 2 + f.ph); }
    if(f.stoop) o.sy = Math.min(o.sy, 1 - f.stoop / f.hh);
    if(f.t < 6) o.white = 0.5 * (1 - f.t / 6);
    ctx.save(); ctx.globalAlpha = a; foeShadow(cx, by, f.name === 'warden' ? 44 : 22); foeFrame(f.name, fr, cx, by, f.hh, fx, o); ctx.restore();
    glowAt('gold', cx, by - f.hh * 0.55, 150, 0.22 * a); addLight(cx, by - 50, 130, 0.6 * a);
  }
}
// The hammer hums when the dust is near: a faint wave off its head toward whatever it has taken, before a blow is ever struck.
function hammerHum(){
  var h = hero, i, e, d, best = 1e9, bx = 0, by = 0, hx, hy, b;
  if(h.dead || !h.onGround || h.atk || G.frame % 46) return;
  hx = heroCX() - h.face * 46; hy = h.y + h.h - 54;
  for(i = 0; i < enemies.length; i++){ e = enemies[i]; if(e.dead || e.dying) continue; b = foeBox(e); d = dist(b.x + b.w / 2, b.y + b.h / 2, hx, hy); if(d < best){ best = d; bx = b.x + b.w / 2; by = b.y + b.h / 2; } }
  if(best < 240) toll(hx, hy, Math.atan2(by - hy, bx - hx), 64, false, 0.8, 2);
}
function dustTick(){ var i; for(i = tolls.length - 1; i >= 0; i--) if(++tolls[i].t > tolls[i].max) tolls.splice(i, 1); hammerHum(); motesTick(); swarmsTick(); freedTick(); }
function drawDust(t){ drawSwarms(t); drawMotes(); drawTolls(); }
