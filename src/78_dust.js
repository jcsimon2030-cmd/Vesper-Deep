// ---------- the dust: the lattice's machines, finer than pollen. It wears the Tuned like a glove. A true note, struck hard, shakes it out. ----------
var motes = [], tolls = [], swarms = [], freed = [], shards = [], grains = [];
var DUST = '#7ff0ff', DP = new Float32Array(160);
var SW_KNOT = 30, SW_LUNGE = 56, SW_HIT = 63, SW_SEIZE = 69, SW_ASH = 78, SW_END = 150, SHED_T = 84, FREE_T = 108;
function dustReset(){ motes = []; tolls = []; swarms = []; freed = []; shards = []; grains = []; }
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
  swarms.push({ e: e, t: 0, m: m, kd: e.kdir || 1, ax: p[0], ay: p[1], bx: e.x + e.w / 2, by: e.y + e.h, kx: p[0], ky: p[1], tend: 4, big: !!e.big, tall: e.type === 'sentinel' ? 150 : 136, mid: Math.round((e.fhh || e.h) * 0.48) });
}
function swarmsTick(){
  for(var s = swarms.length - 1; s >= 0; s--){
    var sw = swarms[s], t = ++sw.t, e = sw.e, p, i, m, tx, ty, gx, gy, sq, dx, dy, d;
    if(t > SW_END){ swarms.splice(s, 1); continue; }
    // the body it is leaving is knocked back a step: keep hold of it
    if(e && !e.dead){ sw.bx = e.x + e.w / 2; sw.by = e.y + e.h; if(t < SW_KNOT + 4){ p = dustAnchor(e); sw.ax += (p[0] - sw.ax) * 0.3; sw.ay += (p[1] - sw.ay) * 0.3; } else { sw.ax += (sw.bx - sw.ax) * 0.2; sw.ay += (sw.by - sw.mid - sw.ay) * 0.2; } }
    if(t < SW_LUNGE){ tx = sw.bx + sw.kd * 16 + Math.sin(t * 0.13) * 9; ty = sw.by - sw.tall + Math.sin(t * 0.21) * 5; d = 0.1; }
    else if(t < SW_HIT){ tx = sw.bx; ty = sw.by - sw.mid; d = 0.3; }
    else { tx = sw.bx + sw.kd * 30; ty = sw.by - sw.tall - 16; d = t < SW_SEIZE ? 0.22 : 0.03; }
    sw.kx += (tx - sw.kx) * d; sw.ky += (ty - sw.ky) * d;
    // threads back into the body, cut one at a time by the note still ringing in there
    if(sw.tend > 0 && t >= SW_KNOT && (t === 36 || t === 43 || t === 49 || t === 54)){ sw.tend--; sfx('snap'); toll(sw.ax, sw.ay, 0, 40, true, 0.7, 1); burst((sw.ax + sw.kx) / 2, (sw.ay + sw.ky) / 2, 5, '#eaffff', 3, 'spark', 14, 2); }
    if(t === SW_LUNGE) sfx('tell', 1.6);
    if(t === SW_HIT){ toll(sw.bx, sw.by - sw.mid, 0, 120, true); sfx('repel'); shake(5, 0, 1); glowKick(sw); }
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
  for(var i = 0; i < sw.m.length; i++){ var m = sw.m[i], dx = m.x - sw.bx, dy = m.y - (sw.by - sw.mid), d = Math.sqrt(dx * dx + dy * dy) || 1, sp = rnd(5, 10); if(!m.on) continue; m.vx = dx / d * sp + sw.kd * 2; m.vy = dy / d * sp - 3; }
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

// ----- the shell. It was never metal: it is dust, packed into the shape of armor and held there. With the dust dead nothing holds it on
// or together. The one inside is still on their feet. The plates let go from the top down, slip off, and come apart in the air on the way down, grain by grain,
// and the grains lift and blow away: nothing of it ever reaches the ground. -----
// st 0: still on the body (drawn with it, foeBody); 1: loose, falling a little way and sifting away as it goes.
var SIFT = 30, CELL = 4, SHDC = {}, GCOL = [], GCI = {}, GBK = [];
// grains keep the colour of the bit of plate they were, rounded to a small palette so a whole cloud of them is drawn in a few fills
function gcol(r, g, b){
  var k = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4), i = GCI[k];
  if(i == null){ i = GCI[k] = GCOL.length; GCOL.push('rgb(' + ((r & 240) | 8) + ',' + ((g & 240) | 8) + ',' + ((b & 240) | 8) + ')'); GBK.push([]); }
  return i;
}
// a few of a plate's own colours, for the grains it sheds in the air
function plateCols(name, j){
  var K = name + j, P, c, g, d, i, out;
  if(SHDC[K]) return SHDC[K];
  out = []; P = SHD[name].p[j];
  try { c = document.createElement('canvas'); c.width = c.height = 6; g = c.getContext('2d'); g.drawImage(SHEDA[name], P[0], P[1], P[2], P[3], 0, 0, 6, 6); d = g.getImageData(0, 0, 6, 6).data;
    for(i = 0; i < d.length; i += 4) if(d[i + 3] > 200) out.push(gcol(d[i], d[i + 1], d[i + 2])); } catch(err){}
  if(!out.length) out.push(gcol(143, 138, 130));
  return (SHDC[K] = out);
}
// one grain of it, loose. It hangs where it was a moment, then the air takes it: up, and the way the blow went.
function grainGo(x, y, wx, col, slow){
  if(grains.length > 720) grains.shift();
  grains.push({ x: x, y: y, vx: rnd(-0.25, 0.25), vy: rnd(-0.3, 0.15), wx: wx, t: 0, max: 58 + (Math.random() * 46 | 0), sz: rnd(1.7, 3.1), ph: rnd(0, 6.283), c: col, hot: Math.random() < 0.18, lag: slow ? 24 : 16 });
}
function grainsTick(){
  for(var i = grains.length - 1; i >= 0; i--){
    var g = grains[i], u = Math.min(1, ++g.t / g.lag);
    // they leave as a stream, not a cloud: each is drawn toward the same rising line and winds about it
    g.vx += (g.wx * (1.5 + 0.5 * Math.sin(g.ph)) * u * u - g.vx) * 0.06 + Math.cos(g.ph + g.t * 0.21) * 0.09;
    g.vy += (-(1.15 + 0.45 * Math.cos(g.ph * 1.3)) * u - g.vy) * 0.06 + Math.sin(g.ph * 1.7 + g.t * 0.17) * 0.09;
    g.x += g.vx; g.y += g.vy;
    if(g.t >= g.max) grains.splice(i, 1);
  }
}
function drawGrains(){
  var i, j, g, b, z, any = false;
  if(!grains.length) return;
  ctx.save(); ctx.globalAlpha = 0.95;
  for(i = 0; i < grains.length; i++){ g = grains[i]; if(seen(g.x, g.y, 8)) GBK[g.c].push(g); }
  // they do not fade: each one dwindles to nothing
  for(i = 0; i < GBK.length; i++){
    b = GBK[i]; if(!b.length) continue; ctx.fillStyle = GCOL[i]; ctx.beginPath();
    for(j = 0; j < b.length; j++){ g = b[j]; z = g.t < g.max - 26 ? g.sz : g.sz * (g.max - g.t) / 26; ctx.rect(g.x - z / 2, g.y - z / 2, z, z); }
    ctx.fill(); b.length = 0;
  }
  // here and there one of them still has a little of its light, and it goes out on the way
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6; ctx.fillStyle = DUST; ctx.beginPath();
  for(i = 0; i < grains.length; i++){ g = grains[i]; if(g.hot && g.t > 4 && g.t < g.max * 0.6 && (G.frame + i) % 6 < 2 && seen(g.x, g.y, 8)){ grain(g.x, g.y, g.sz); any = true; } }
  if(any) ctx.fill();
  ctx.restore();
}
// a plate that has lain its breath: cut it into cells and put them in the order they will go, the downwind edge first
function plateSift(p){
  var P = SHD[p.name].p[p.j], w = P[2], h = P[3], c = document.createElement('canvas'), g = c.getContext('2d'), d = null, x, y, i, cs = Math.cos(p.rot), sn = Math.sin(p.rot), ox, oy, wx, wy, R = Math.max(w, h) * 0.5 * p.k || 1, cells = [];
  c.width = w; c.height = h; g.drawImage(SHEDA[p.name], P[0], P[1], w, h, 0, 0, w, h);
  try { d = g.getImageData(0, 0, w, h).data; } catch(err){}
  for(y = 0; y < h; y += CELL) for(x = 0; x < w; x += CELL){
    i = (Math.min(h - 1, y + 2) * w + Math.min(w - 1, x + 2)) * 4; if(d && d[i + 3] < 70) continue;
    ox = (x + 2 - w / 2) * p.k * p.fx; oy = (y + 2 - h / 2) * p.k; wx = ox * cs - oy * sn; wy = ox * sn + oy * cs;
    cells.push({ x: x, y: y, ox: wx, oy: wy, th: clamp(0.5 - (wx * p.wx * 0.6 - wy * 0.8) / R * 0.42, 0, 1) * 0.72 + Math.random() * 0.28, c: d ? gcol(d[i], d[i + 1], d[i + 2]) : gcol(143, 138, 130) });
  }
  cells.sort(function(a, b){ return a.th - b.th; });
  p.cv = c; p.cg = g; p.cells = cells; p.ci = 0;
}
// what the painted draw would have left on it, for one struck down before it was ever on screen
function foeLook(e){
  if(e.fn) return;
  e.fn = e.type === 'sentinel' ? 'warden' : (e.type === 'spitter' ? 'courier' : 'tender');
  e.fhh = e.fn === 'warden' ? 122 : e.fn === 'courier' ? 98 : (e.big ? 132 : 114); e.ffx = e.fn === 'warden' ? -e.dir : (e.dir < 0 ? -1 : 1);
}
function shedStart(e){
  var name, S, k, i, P, ord, n;
  foeLook(e); name = e.fn; S = SHD[name];
  if(!S || !SHEDA[name] || !FREEA[name]) return;
  k = e.fhh / FR[name].hh; e.plates = []; n = S.p.length;
  ord = S.p.map(function(p, j){ return j; }).sort(function(a, b){ return S.p[a][5] - S.p[b][5]; });
  for(i = 0; i < n; i++){ P = S.p[ord[i]]; e.plates.push({ e: e, name: name, j: ord[i], wait: 3 + Math.round(i * 32 / n), ord: i, wx: e.kdir < 0 ? -1 : 1, st: 0, x: 0, y: 0, vx: 0, vy: 0, rot: 0, vr: 0, k: k, fx: e.ffx || 1, r: Math.max(3, Math.min(P[2], P[3]) * k * 0.42), big: Math.max(P[2], P[3]) * k, t: 0, life: 0 }); }
  for(i = 0; i < n; i++) shards.push(e.plates[i]);
  while(shards.length > 140) shards.shift();
  // the shell fails all at once, though the plates take their time: a breath of loose dust off every one of them
  for(i = 0; i < n; i++){ P = shardHome(e.plates[i]); ord = plateCols(name, e.plates[i].j); if(seen(P[0], P[1], 40)) grainGo(P[0] + rnd(-6, 6), P[1] + rnd(-6, 6), e.plates[i].wx, ord[(Math.random() * ord.length) | 0], true); }
  sfx('unlatch'); shake(2, 0, 1);
}
function shardHome(p){ var e = p.e, P = SHD[p.name].p[p.j], sy = e.stoop ? Math.min(1, 1 - e.stoop / e.fhh) : 1; return [e.x + e.w / 2 + P[4] * p.k * p.fx, e.y + e.h + P[5] * p.k * sy]; }
function shardWall(x, y){ return isSolidV(L, tileAt(L, Math.floor(x / T), Math.floor(y / T))); }
// how far it is from the plate's lower edge down to the first floor under it (a big number if there is none near)
function shardDrop(p){ var y = p.y + p.r, d; for(d = 0; d < 96; d += 6) if(dustFloor(p.x, y + d)) return Math.floor((y + d) / T) * T - y; return 999; }
function shardGo(p){
  var e = p.e, h = shardHome(p), cx = e.x + e.w / 2, dx = h[0] - cx, w = clamp(p.big / 26, 0.7, 1.7), i;
  // a plate that was drawn poking into a wall starts beside it
  for(i = 0; i < 12 && shardWall(h[0], h[1]); i++) h[0] += cx > h[0] ? 4 : -4;
  p.x = h[0]; p.y = h[1]; p.st = 1; p.t = 0; p.hx = cx;
  // it slips off the one it was on, away from the middle of them, and starts down. One that was already near the ground (a boot, a greave) has nowhere to fall:
  // it lifts instead.
  p.low = shardDrop(p) < 26;
  p.vx = (Math.abs(dx) < 6 ? (Math.random() < 0.5 ? -1 : 1) : (dx > 0 ? 1 : -1)) * (rnd(0.3, 1.1) + Math.abs(dx) * 0.006) + rnd(-0.2, 0.2); p.vy = p.low ? -rnd(0.5, 1) : -rnd(0.2, 1.2) / w; p.vr = rnd(0.02, 0.07) * (Math.random() < 0.5 ? -1 : 1) / w;
  p.life = (p.low ? 2 : 5) + (Math.random() * 7 | 0);
  sfx('plate', w); burst(h[0], h[1], 2, '#ffe9b8', 2.4, 'spark', 12, 2);
}
function shardsTick(){
  for(var i = shards.length - 1; i >= 0; i--){
    var p = shards[i], e = p.e, u, px, c, see;
    if(p.st === 0){ if(--p.wait <= 0 || (!e.dying && !e.dead)) shardGo(p); continue; }
    p.t++; px = p.x;
    // loose: it drifts down slowly, as if the air were holding it up a little, and never as far as the ground
    p.vy = p.low ? p.vy * 0.96 : Math.min(1.4, p.vy + 0.14); p.vx *= 0.97; p.x += p.vx; p.y += p.vy;
    if(shardWall(p.x + (p.vx > 0 ? p.r : -p.r), p.y)){ p.x = px; p.vx = 0; }
    if(p.vy > 0 && shardDrop(p) < 5){ p.y -= p.vy; p.vy = 0; }
    if(p.vy < 0 && shardWall(p.x, p.y - p.r)){ p.y -= p.vy; p.vy = 0; }
    if(p.t <= p.life){ p.rot += p.vr; continue; }
    // and comes apart from its downwind edge as it goes, each cell of it a grain on the air
    see = seen(p.x, p.y, 60);
    if(!p.cells){ plateSift(p); if(see && G.frame - (G.siftF || 0) > 7){ G.siftF = G.frame; sfx('sift', p.big > 30 ? 1.3 : 1); } }
    u = (p.t - p.life) / SIFT;
    while(p.ci < p.cells.length && p.cells[p.ci].th < u){ c = p.cells[p.ci++]; p.cg.clearRect(c.x, c.y, CELL, CELL); if(see && p.ci % (p.big > 30 ? 3 : 2) === 0) grainGo(p.x + c.ox, p.y + c.oy, p.wx, c.c); }
    if(u >= 1){ p.done = true; shards.splice(i, 1); }
  }
}
function drawPlate(p, x, y, rot){
  var P = SHD[p.name].p[p.j], img = SHEDA[p.name]; if(!img) return;
  ctx.save(); ctx.translate(x, y); if(rot) ctx.rotate(rot); ctx.scale(p.fx * p.k, p.k);
  if(p.cv) ctx.drawImage(p.cv, -P[2] / 2, -P[3] / 2); else ctx.drawImage(img, P[0], P[1], P[2], P[3], -P[2] / 2, -P[3] / 2, P[2], P[3]);
  ctx.restore();
}
// lying plates are drawn behind the people and the Tuned (rest: true); flying ones, and the grains, in front of them
function drawShards(){
  var i, p, u, k, n, a, b;
  for(i = 0; i < shards.length; i++){ p = shards[i]; if(p.st === 0 || !seen(p.x, p.y, 90)) continue; drawPlate(p, p.x, p.y, p.rot); }
  // what held each plate in its shape shows for a moment as it fails: a few threads of the lattice, strobing, then nothing
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = 1; ctx.strokeStyle = DUST;
  for(i = 0; i < shards.length; i++){
    p = shards[i]; if(!p.cells || !seen(p.x, p.y, 90)) continue; u = (p.t - p.life) / SIFT; n = p.cells.length; if(u > 0.5 || n < 8 || (G.frame + i) % 3 === 0) continue;
    ctx.globalAlpha = 0.6 * (1 - u / 0.5); ctx.beginPath();
    for(k = 0; k < 5; k++){ a = p.cells[(k * 37 + i * 11) % n]; b = p.cells[(k * 61 + 17 + i * 7) % n]; ctx.moveTo(p.x + a.ox, p.y + a.oy); ctx.lineTo(p.x + b.ox, p.y + b.oy); }
    ctx.stroke();
  }
  ctx.restore();
  drawGrains();
}

// ----- the ones let go. They lie where the shell left them; then they get up, find their breath, look at who did it, and leave. -----
// rise: pairs (until this tick, hold this frame); then the look back (wave), then the walk. low: how many of the first frames are on the ground.
// rise: coming back to themselves, as pairs (until this tick, this drawing); the first is the drawing the armor came off (art/shed.json, pair). low: the
// drawings that are bent right down. adv: how far the body moves when each walk
// drawing gives way to the next, measured off the drawings so the foot that is down stays where it was put (tools: the feet in art/free_*.webp on a ruled
// floor). The Warden leads with the same foot every time and drags the other up to it. far: how far they walk before they are gone.
var FREED_SEQ = {
  tender:  { rise: [30, 8, 44, 1, 56, 2, 84, 3], wave: 9, idle: 3, walk: [4, 5, 6, 7], step: 9, adv: [22, 32, 27, 30], hh: 114, low: [1], sh: [26, 20], far: 260 },
  courier: { rise: [34, 4, 62, 5], wave: 6, idle: 7, walk: [8, 9, 10, 11], step: 8, adv: [26, 24, 24, 26], hh: 98, low: [], sh: [22, 22], far: 260 },
  warden:  { rise: [28, 2, 54, 3, 78, 4, 100, 5], wave: 6, idle: 7, walk: [8, 9, 10, 11], step: 12, adv: [0, 33, 19, 19], hh: 122, low: [], sh: [36, 36], far: 200 } };
var FREED_WAVE = 34, FREED_FADE = 46;
function releaseFoe(e){
  var name, cx = e.x + e.w / 2, i;
  foeLook(e); name = e.fn;
  e.dead = true;
  // fx: the way the drawing is turned. It starts the way they stood in the armor (the armor-off drawings all face right, so from here on it is also the way they face).
  // plates: the armor still on them. It goes on letting go in its own time and is drawn over whoever is standing under it.
  freed.push({ name: name, x: e.x, y: e.y, w: e.w, h: e.h, vy: 0, hh: e.fhh, fx: (e.ffx || 1) * (FREE_TURN[name] || 1), t: 0, ph: e.ph || 0, stoop: e.stoop || 0, s: 0, pt: 0, fr: SHD[name] ? SHD[name].pair[1] : 0, frT: -9, plates: e.plates || null, wd: 0, walk: 0, wi: 0, go: 0, run: 0, lead: 0, stop: 0, out: 0 });
  G.freedShown = G.freedN; G.freedPulse = 70; sfx('freed'); ring(cx, e.y + e.h * 0.5, 84, 'rgba(255,214,130,0.75)', 28);
  for(i = 0; i < 8; i++) part(cx + (i % 2 ? 1 : -1) * rnd(16, 38), e.y + e.h - rnd(2, (e.fhh || 60) * 0.7), rnd(-0.3, 0.3), -rnd(0.5, 1.4), 46 + (Math.random() * 20 | 0), rnd(1.4, 2.6), '#ffd9a0', 'glow', -0.012);
  toastOnce('freed', 'The dust lets go. Someone was still in there.');
  if(morrow && G.morrow && morrow.mode === 'follow' && !G.fight) morrow.joy = { x: cx, y: e.y + e.h, t: 0 };
}
// how far there is to walk that way on this floor before a wall, an edge or thorns
function freedRun(f, dir){
  var x0 = dir > 0 ? f.x + f.w : f.x, by = f.y + f.h, d, c;
  for(d = 8; d <= 304; d += 8){
    c = Math.floor((x0 + dir * d) / T);
    if(solidAt(L, c, Math.floor((by - 6) / T)) || solidAt(L, c, Math.floor((by - f.h * 0.5) / T)) || solidAt(L, c, Math.floor((f.y + 3) / T))) break;
    if(!dustFloor(x0 + dir * d, by + 4) || tileAt(L, c, Math.floor((by - 6) / T)) === SPIKE) break;
  }
  return d - 8;
}
function freedTick(){
  for(var i = freed.length - 1; i >= 0; i--){
    var f = freed[i], S = FREED_SEQ[f.name], R = S.rise, mv, cx = f.x + f.w / 2, hd = heroCX() - cx, fr = f.fr, j, a, b, k = f.hh / S.hh;
    f.t++; f.vy = Math.min(14, f.vy + 0.55); mv = moveBox(L, f, 0, f.vy, false); if(mv.hitY) f.vy = 0;
    if(f.plates){ for(j = 0, a = 0; j < f.plates.length; j++) if(f.plates[j].st === 0) a++; if(!a || f.t > 40) f.plates = null; }   // (a plate crowded out of the world by a great many others never lets go: it is dropped with the rest)
    if(f.s === 0){            // getting up
      for(j = 0; j < R.length; j += 2) if(f.t < R[j]){ fr = R[j + 1]; break; }
      if(f.t >= R[R.length - 2]){ f.s = 1; f.pt = 0; fr = S.wave; }
      // once they are off the ground they turn to whoever is standing there. A turn is always part of a change of pose, never a move of its own.
      if(fr !== f.fr && S.low.indexOf(fr) < 0 && Math.abs(hd) > 12) f.fx = hd > 0 ? 1 : -1;
    } else if(f.s === 1){     // looks at who did it
      fr = S.wave;
      if(++f.pt > FREED_WAVE){
        // and goes: away from him if there is room that way, else whichever way there is more of
        j = hd > 0 ? -1 : 1; a = freedRun(f, j); b = freedRun(f, -j); if(a < 170 && b > a){ j = -j; a = b; }
        f.wd = j; f.run = Math.min(a, S.far);
        if(f.run < 40){ f.s = 4; f.out = f.t; fr = S.idle; }
        else { f.s = 3; f.fx = j; fr = S.walk[0]; f.lead = (S.adv[0] + S.adv[1] + S.adv[2] + S.adv[3]) * k / (4 * S.step) * (FREED_FADE - 4); }
      }
    } else if(f.s === 3){     // and leaves. The body moves when the drawing changes, by the stride that drawing took, so the foot that is down stays down.
      if(!f.stop && ++f.walk % S.step === 0){
        a = S.adv[f.wi % 4] * k;
        if(f.go + a > f.run) f.stop = f.t;
        else { mv = moveBox(L, f, f.wd * a, 0, false); f.go += a; f.wi++; if(mv.hitX) f.stop = f.t; else if(f.wi % 2 === 0 && seen(cx, f.y, 60)) sfx('step'); }
      }
      fr = S.walk[f.wi % 4];
      if(!f.out && (f.stop || f.go >= f.run - f.lead)) f.out = f.t;   // going while they are still walking, well before the way runs out
    }
    if(fr !== f.fr){ f.fr = fr; f.frT = f.t; }
    // a little of the light stays about them: beside and below, never across a face
    if(f.t % 9 === 0 && !f.out){ a = Math.random() < 0.5 ? -1 : 1; part(cx + a * (f.w * 0.5 + rnd(6, 22)), f.y + f.h - rnd(2, f.h * 0.5), rnd(-0.2, 0.2), -rnd(0.4, 1.1), 40, rnd(1.2, 2.2), '#ffd9a0', 'glow', -0.01); }
    if(f.out && f.t > f.out + FREED_FADE) freed.splice(i, 1);
  }
}
function drawFreed(t){
  for(var i = 0; i < freed.length; i++){
    var f = freed[i], S = FREED_SEQ[f.name], cx = f.x + f.w / 2, by = f.y + f.h, o = { rot: 0, sx: 1, sy: 1, dx: 0, dy: 0, white: 0 }, fx = f.fx, u, j, p, h, a = f.out ? clamp(1 - (f.t - f.out) / FREED_FADE, 0, 1) : 1, low = S.low.indexOf(f.fr) >= 0;
    if(!seen(cx, by, 160)) continue;
    if(!FREEA[f.name]){ if(FOEF[f.name]){ ctx.save(); ctx.globalAlpha = a; foeFrame(f.name, f.name === 'tender' ? 4 : 0, cx, by, f.hh, fx, { free: 1 }); ctx.restore(); } continue; }
    if(f.s !== 3){
      // a new pose lands with a little overshoot, like the armored ones; and they breathe
      u = 1 - clamp((f.t - f.frT) / 5, 0, 1); if(u > 0 && f.t > 6){ o.sy *= 1 + 0.03 * u; o.sx *= 1 - 0.018 * u; }
      o.sy *= 1 + (low ? 0.02 : 0.011) * Math.sin(t * (low ? 1.6 : 2) + f.ph);
    }
    if(f.stoop) o.sy = Math.min(o.sy, 1 - f.stoop / f.hh);
    ctx.save(); ctx.globalAlpha = a; foeShadow(cx, by, S.sh[low ? 0 : 1]); freeFrame(f.name, f.fr, cx, by, f.hh, fx, o); ctx.restore();
    if(f.plates) for(j = 0; j < f.plates.length; j++){ p = f.plates[j]; if(p.st === 0){ h = shardHome(p); drawPlate(p, h[0], h[1], 0); } }
    glowAt('gold', cx, by - f.hh * (low ? 0.25 : 0.55), 150, 0.22 * a); addLight(cx, by - 50, 130, 0.6 * a);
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
function dustTick(){ var i; for(i = tolls.length - 1; i >= 0; i--) if(++tolls[i].t > tolls[i].max) tolls.splice(i, 1); hammerHum(); motesTick(); swarmsTick(); shardsTick(); grainsTick(); freedTick(); flownTick(); }
function drawDust(t){ drawSwarms(t); drawMotes(); drawTolls(); }
