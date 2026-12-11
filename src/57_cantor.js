// ---------- The Cantor. He taught the Choir's children to hold one note, and the lattice took him while he was holding it.
// He keeps the Veil in its reliquary: the fight halfway down the cavern. Riff's painting, cut by tools/cantor_cut.py (twelve poses, facing left):
//   0-1 stand and breathe, 2-3 walk, 4 wind-up, 5 commit, 6 strike, 7 recovery, 8 struck, 9 staggered, 10 coming apart, 11 collapsed
// Three things he sings, all out of the bell he has become:
//   the hymn   a blast of sound straight ahead, as far as two of him. A gold glint: hold the ward, or turn it at the last moment.
//   the long note   the bell struck against the floor: a wave runs along the ground (both ways, once he is angry). Jump it.
//   the peal   (once he is angry) a ring that spreads out from him on every side. A red glint: the ward will not hold it. Dash through it, or be far away.
// Struck, he flinches twice and then sings through it. Break his grip and he stands open. Let go, he comes apart, the dust pours out, and he lies down.
// He is a person: counted with the freed, and he stays where he lay. ----------
var CD = @@CANTOR@@, CANA = null, CANW = null, CANF = null, CAN_HP = 40;
function loadCantor(){
  var img = new Image(); img.onload = function(){ try{ var c = mk(img.naturalWidth, img.naturalHeight); c.getContext('2d').drawImage(img, 0, 0); CANW = silhouetteOf(c, '#ffffff'); CANF = freedOf(c); CANA = c; }catch(e){} }; img.src = '@@ART:cantor@@';
}
// his room; he never steps up onto the Veil's dais (so he never lies down across it either)
function cantorRoom(){ var r = L.cantorRoom; return { x0: r.c0 * T, x1: (r.c1 + 1) * T, y0: r.r0 * T, floor: (r.r1 + 1) * T, minAx: (r.relic + 0.5) * T + 130, maxAx: (r.c1 + 1) * T - 60 }; }
function cantorMake(e){
  var R = cantorRoom(), o = { type: 'cantor', w: 70, h: 160, hp: CAN_HP, state: 'wait', dir: 1, phase: 1, flinch: 0, inv: false, shown: CAN_HP, fi: null };
  o.x = e.px - o.w / 2; o.y = R.floor - o.h; return o;
}
function cantorDone(){ return !L.cantorSid || !!G.freed[L.cantorSid]; }
function cantorFoe(){ for(var i = 0; i < enemies.length; i++) if(enemies[i].type === 'cantor') return enemies[i]; return null; }
// which pose: a pure function of what he is doing
function cantorFrame(e){
  var st = e.state, t = e.t;
  if(st === 'rest') return 11;
  if(st === 'die') return t < 70 ? 10 : 11;
  if(st === 'struck') return 8;
  if(st === 'stagger') return 9;
  if(st === 'walk') return ((t / 15) | 0) % 2 ? 3 : 2;
  if(st === 'wind' || st === 'rage') return 4;
  if(st === 'commit') return 5;
  if(st === 'strike') return 6;
  if(st === 'recover') return t < 10 ? 6 : 7;
  return ((e.anim * 60 / 26 + (e.ph || 0)) | 0) % 2;
}
// where he can be struck: the solid of him in the pose he is in
function cantorBox(e){
  var f = CD.f[cantorFrame(e)], k = CD.k, ax = e.x + e.w / 2, by = e.y + e.h, x0 = f[6] * k, x1 = f[8] * k;
  if(e.dir > 0){ var q = -x1; x1 = -x0; x0 = q; }
  return { x: ax + x0, y: by + f[7] * k, w: x1 - x0, h: -f[7] * k };
}
// the hymn: what it covers on the frames it sounds
function cantorStrike(e){
  if(e.state !== 'strike' || e.atk !== 'hymn' || e.t < 1 || e.t > 8) return null;
  var ax = e.x + e.w / 2, by = e.y + e.h, rw = 210;
  return { x: e.dir > 0 ? ax + 8 : ax - 8 - rw, y: by - 150, w: rw, h: 150 };
}
function cantorMouth(e){ return [e.x + e.w / 2 + e.dir * 34, e.y + e.h - 62]; }
function cantorPick(e, dx, ad, above){
  var p2 = e.phase === 2, r = Math.random();
  if(p2 && (above || (e.n % 3 === 2 && ad < 320))) return 'peal';
  if(ad > 250) return p2 || r < 0.45 ? 'wave' : null;
  if(ad < 230) return 'hymn';
  return null;
}
function cantorAttack(e, atk, quick){
  e.atk = atk; e.state = 'wind'; e.t = 0; e.flinch = 0; e.n = (e.n || 0) + 1; e.dir = heroCX() > e.x + e.w / 2 ? 1 : -1; e.chain = !!quick;
  e.windT = { hymn: 34, wave: 42, peal: 48 }[atk] - (e.phase === 2 ? 8 : 0);
  // sometimes he holds the note before he lets it go: the glint still comes the same moment before the blow, so watch for the glint, not the breath
  if(atk === 'hymn' && !quick && Math.random() < 0.35) e.windT += 22;
  if(quick) e.windT = 16;
  sfx('tell', atk === 'peal' ? 1.4 : 0.7);
}
// a turned hymn: the dust's grip on him loosens by half and he reels; turned twice (or struck on top of it), it lets go
function cantorParried(e){
  if(e.dying || e.state === 'die' || e.state === 'rest') return;
  e.grip = (e.grip || 0) + 5; e.gripT = 0; e.flash = 10;
  if(e.grip >= gripMax(e)){ gripBreak(e, true); return; }
  var ax = e.x + e.w / 2; sfx('break'); ring(ax, e.y + e.h - 90, 120, 'rgba(255,214,130,0.9)', 22);
  e.state = 'struck'; e.t = -10; e.flinch = 2; e.kvx = (heroCX() < ax ? 1 : -1) * 4;
}
function cantorTick(e){
  var h = hero, R = cantorRoom(), ax = e.x + e.w / 2, by = e.y + e.h, hx = heroCX(), hy = heroCY(), dx = hx - ax, ad = Math.abs(dx), p2 = e.phase === 2, m, sb, hb, mv, inRoom;
  e.t++; e.anim += 1 / 60; if(e.flash > 0) e.flash--; if(e.hitT > 0) e.hitT--; e.shown = lerp(e.shown, e.hp, 0.12);
  if(e.grip > 0 && ++e.gripT > 140) e.grip = Math.max(0, e.grip - 0.03);
  if(e.state === 'rest'){ if(G.cfight) cantorEnd(e); return; }
  if(e.state === 'die'){
    // he comes apart where he stands; the dust pours out of him, he goes down, and the lattice's light goes out of him
    if(e.t < 70 && e.t % 6 === 0) part(ax + rnd(-30, 30), by - rnd(40, 140), rnd(-1, 1), rnd(0.5, 2), 30, 3, '#dfe6ea', 'shard', 0.2);
    if(e.t === 70){ sfx('land'); shake(6, 0, 1); dust(ax - e.dir * 30, by, 10, 0); dust(ax + e.dir * 40, by, 10, 0); }
    if(e.t >= 150){ cantorEnd(e); e.state = 'rest'; }
    return;
  }
  inRoom = hx > R.x0 + 24 && hx < R.x1 - 24 && hy > R.y0 + 2 * T && hy < R.floor;
  if(e.state === 'wait'){
    // singing to himself, too softly to hear, until someone comes down into his room
    if(inRoom && h.onGround && !h.dead) cantorBegin(e);
    return;
  }
  if(h.dead) return;
  // how much he has taken since the dust last let go of him: enough, and it takes hold again
  if(e.state !== 'stagger') e.openHp = e.hp;
  if(e.phase === 1 && e.hp <= CAN_HP / 2){
    e.phase = 2; e.state = 'rage'; e.t = 0; e.inv = true; e.flinch = 0; e.grip = 0; e.dir = dx > 0 ? 1 : -1; sfx('tell', 1.4);
  }
  switch(e.state){
    case 'intro':
      e.dir = dx > 0 ? 1 : -1;
      if(e.t === 30){ sfx('hymn', 0); ring(ax, by - 80, 160, 'rgba(160,250,230,0.8)', 40); }
      if(e.t >= 80){ e.state = 'stand'; e.t = 0; e.wait = 20; }
      break;
    case 'stand':
      if(e.t >= (e.wait || 40)){
        var atk = cantorPick(e, dx, ad, hy < R.floor - 150 && h.onGround);
        if(atk) cantorAttack(e, atk); else { e.state = 'walk'; e.t = 0; e.dir = dx > 0 ? 1 : -1; }
      }
      break;
    case 'walk':
      e.dir = dx > 0 ? 1 : -1; e.vx = e.dir * (p2 ? 1.5 : 1.15);
      if(e.t % 15 === 0){ dust(ax - e.dir * 14, by, 3, 0); sfx('step'); }
      if(ad < 200 || e.t > 150){ e.vx = 0; cantorAttack(e, ad < 230 ? 'hymn' : 'wave'); }
      break;
    case 'wind':
      m = cantorMouth(e);
      if(e.t === e.windT - 12) glint(m[0], m[1] - 20, e.atk === 'peal');
      if(e.t % 3 === 0){ var ga = rnd(0, 6.283), gd = rnd(50, 90); part(m[0] + Math.cos(ga) * gd, m[1] + Math.sin(ga) * gd, -Math.cos(ga) * gd / 14, -Math.sin(ga) * gd / 14, 14, 2.4, '#bfffee', 'glow', 0); }
      if(e.t >= e.windT){ e.state = 'commit'; e.t = 0; }
      break;
    case 'commit':
      if(e.t >= 8){ e.state = 'strike'; e.t = 0; cantorSing(e); }
      break;
    case 'strike':
      if(e.atk === 'hymn'){ sb = cantorStrike(e); hb = heroHurt(); if(sb && overlap(sb, hb)){ if(h.dashT > 0) slipped(e); else hurtHero(1, ax, false, e); } }
      if(e.t >= 16){ e.state = 'recover'; e.t = 0; }
      break;
    case 'recover':
      if(p2 && e.atk === 'hymn' && !e.chain && e.t === 8 && ad < 240 && Math.random() < 0.5){ cantorAttack(e, 'hymn', true); break; }
      if(e.t >= (p2 ? 30 : 46)){ e.state = 'stand'; e.t = 0; e.wait = p2 ? 14 : 30; }
      break;
    case 'struck':
      if(e.t >= 16){ e.state = 'stand'; e.t = 0; e.wait = 8; }
      break;
    case 'stagger':
      e.vx = 0;
      if(e.t > 8 && e.openHp - e.hp >= 8){
        // the dust takes hold of him again all at once, and he throws her off
        e.state = 'stand'; e.t = 0; e.wait = 16; e.grip = 0; e.flinch = 0; sfx('hymn', 0); shake(6, 0, 0); ring(ax, by - 80, 200, 'rgba(170,255,235,0.85)', 24);
        if(ad < 150 && !h.dead){ h.knockVX = (dx > 0 ? 1 : -1) * 6; h.vy = Math.min(h.vy, -3.5); }
      }
      else if(e.t >= 110){ e.state = 'stand'; e.t = 0; e.wait = 6; e.grip = 0; e.flinch = 0; }
      break;
    case 'rage':
      // he finds the note again: a great ring that throws him off, then everything faster
      if(e.t === 20){ sfx('roar'); shake(10, 0, 0); ring(ax, by - 80, 320, 'rgba(170,255,235,0.9)', 40); ring(ax, by - 80, 180, 'rgba(255,255,255,0.8)', 26);
        if(ad < 260 && !h.dead){ h.knockVX = (dx > 0 ? 1 : -1) * 9; h.vy = Math.min(h.vy, -5); } toast('He finds the note again.', 160); }
      if(e.t >= 70){ e.state = 'stand'; e.t = 0; e.wait = 10; e.inv = false; }
      break;
  }
  // the peal spreads out from him on every side
  if(e.ring){
    var rg = e.ring; rg.t++; rg.r = 40 + rg.t * 9.5;
    var rd = dist(hx, hy, rg.x, rg.y);
    if(!rg.hit && Math.abs(rd - rg.r) < 20 && !h.dead){ if(h.dashT > 0) slipped(e); else if(hurtHero(1, rg.x, true, e)) rg.hit = true; }
    if(rg.r > 360) e.ring = null;
  }
  // his body is in the way: walking into him, she is turned aside (a dash still goes through)
  if(h.dashT <= 0 && !h.dead && Math.abs(dx) < 30 && hy > by - 150 && hy < by + 10){ var push = (dx < 0 ? -1 : 1) * Math.min(3, (30 - Math.abs(dx)) * 0.35 + 0.6); moveBox(L, h, push, 0, false); }
  e.vy = Math.min(14, (e.vy || 0) + 0.55);
  mv = moveBox(L, e, (e.state === 'walk' ? e.vx : 0) + (e.kvx || 0), 0, false); e.kvx = (e.kvx || 0) * 0.8;
  mv = moveBox(L, e, 0, e.vy, false); e.onGround = mv.hitY > 0; if(mv.hitY) e.vy = 0;
  ax = e.x + e.w / 2; if(ax < R.minAx){ e.x = R.minAx - e.w / 2; e.kvx = 0; } else if(ax > R.maxAx){ e.x = R.maxAx - e.w / 2; e.kvx = 0; }
}
// what he sings when the blow comes
function cantorSing(e){
  var m = cantorMouth(e), by = e.y + e.h, p2 = e.phase === 2;
  if(e.atk === 'hymn'){ sfx('hymn', 1); shake(4, e.dir, 0); }
  else if(e.atk === 'wave'){
    sfx('hymn', 2); sfx('wave'); shake(7, 0, 1); dust(m[0], by, 8, e.dir);
    waves.push({ x: e.x + e.w / 2 + e.dir * 60, y: by, dir: e.dir, sp: p2 ? 6 : 5, life: 220, h: 48, cantor: true });
    if(p2) waves.push({ x: e.x + e.w / 2 - e.dir * 60, y: by, dir: -e.dir, sp: 5, life: 220, h: 48, cantor: true });
  }
  else { sfx('hymn', 3); sfx('wave'); shake(6, 0, 0); e.ring = { x: e.x + e.w / 2, y: by - 80, r: 40, t: 0, hit: false }; }
}
function cantorHurt(e, open, kind){
  if(open || e.state === 'die' || e.state === 'rest') return;
  // he flinches twice (once, in his second voice); after that he sings straight through it, and he chooses what:
  // close in on him when he is angry and it is mostly the peal, which no ward stops
  if(/^(stand|walk|recover|intro|struck)$/.test(e.state)){
    if(e.flinch < (e.phase === 2 ? 1 : 2)){ e.flinch++; e.state = 'struck'; e.t = 0; e.vx = 0; e.kvx = (heroCX() < e.x + e.w / 2 ? 1 : -1) * (kind === 'heavy' ? 3 : 1.5); }
    else if(e.state !== 'recover' || e.t > 20) cantorAttack(e, e.phase === 2 && Math.random() < 0.6 ? 'peal' : 'hymn');
  }
}
function cantorBegin(e){
  G.cfight = true; if(G.regionT < 180) G.regionT = 180; setGate(L, 'cseal', false); sfx('gate'); e.state = 'intro'; e.t = 0; e.dir = heroCX() > e.x + e.w / 2 ? 1 : -1;
  banner('The Cantor', 'Master of the Choir. He is holding the note still.', 170);
}
function cantorDie(e){
  e.dying = true; e.state = 'die'; e.t = 0; e.vx = 0; e.kvx = 0; e.hp = 0; e.ring = null; e.guard = false; sfx('purge'); hitstop(8); addRes(1); dustPurge(e);
  waves = waves.filter(function(w){ return !w.cantor; });
  if(e.sid && !G.freed[e.sid]){ G.freed[e.sid] = 1; G.freedN++; writeSave(); }
}
function cantorEnd(e){
  G.cfight = false; setGate(L, 'cseal', true); G.freedShown = G.freedN; G.freedPulse = 70; sfx('freed');
  banner('The Cantor', 'Let go. The Veil is yours to take.', 240);
}
// ---------- drawing him ----------
function drawCantor(e, t){
  if(!CANA) return;
  var i = cantorFrame(e), f = CD.f[i], k = CD.k, ax = e.x + e.w / 2, by = e.y + e.h, fx = e.dir > 0 ? -1 : 1, st = e.state, sx = 1, sy = 1, dxo = 0, w = 0, fr = 0;
  if(st === 'stand' || st === 'intro' || st === 'wait') sy = 1 + 0.012 * Math.sin(t * 1.9 + (e.ph || 0));
  if(st === 'wind' || st === 'rage'){ var u = clamp(e.t / (e.windT || 40), 0, 1); dxo = Math.sin(e.t * 2.1) * 1.4 * u; sy = 1 - 0.02 * u; }
  if(st === 'struck') dxo = (e.kvx || 0) * 2;
  if(e.flash > 5) w = clamp((e.flash - 5) / 4, 0, 1) * 0.45;
  if(st === 'die') fr = clamp((e.t - 80) / 60, 0, 1); else if(st === 'rest') fr = 1;
  if(st === 'rest') sy = 1 + 0.01 * Math.sin(t * 1.2);
  // a shadow under him
  ctx.fillStyle = 'rgba(0,0,0,0.32)'; ctx.beginPath(); ctx.ellipse(ax, by - 2, i === 11 ? 90 : 52, 7, 0, 0, 6.283); ctx.fill();
  ctx.save(); ctx.translate(ax + dxo, by); ctx.scale(fx * k * sx, k * sy);
  var al = ctx.globalAlpha;
  if(fr < 0.99) ctx.drawImage(CANA, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]);
  if(fr > 0.01){ ctx.globalAlpha = al * fr; ctx.drawImage(CANF, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]); ctx.globalAlpha = al; }
  if(w > 0.01){ ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = w; ctx.drawImage(CANW, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]); }
  ctx.restore();
  if(st === 'rest' || st === 'die') return;
  // the bell's light: low while he breathes, gathering on the wind-up, spent on the blow
  var m = cantorMouth(e), ch = st === 'wind' ? clamp(e.t / e.windT, 0, 1) : st === 'commit' ? 1 : st === 'rage' ? 1 : 0, sp = st === 'strike' ? Math.max(0, 1 - e.t / 14) : 0;
  glowAt('teal', ax, by - 40, 70 + ch * 120 + sp * 140, 0.25 + ch * 0.45 + sp * 0.5); if(ch + sp > 0.1) addLight(ax, by - 60, 200 * Math.max(ch, sp), 0.7);
  if(st === 'stagger') glowAt('gold', ax, by - 170, 60, 0.4);
  // the hymn: arcs of sound going out ahead of him
  if(st === 'strike' && e.atk === 'hymn'){
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    if(e.t < 9){ var sb = { x: e.dir > 0 ? ax + 8 : ax - 218, w: 210 }, cg = ctx.createLinearGradient(e.dir > 0 ? sb.x : sb.x + sb.w, 0, e.dir > 0 ? sb.x + sb.w : sb.x, 0), ca = 0.38 * (1 - e.t / 9);
      cg.addColorStop(0, 'rgba(190,255,238,' + ca + ')'); cg.addColorStop(1, 'rgba(190,255,238,0)'); ctx.fillStyle = cg;
      ctx.beginPath(); ctx.moveTo(m[0], m[1] - 14); ctx.lineTo(m[0] + e.dir * 210, m[1] - 70); ctx.lineTo(m[0] + e.dir * 210, by); ctx.lineTo(m[0], m[1] + 30); ctx.closePath(); ctx.fill(); }
    for(var a = 0; a < 4; a++){ var q = e.t - a * 2.5; if(q < 0 || q > 12) continue; var rr = 24 + q * 17, al2 = 1 - q / 12;
      ctx.strokeStyle = 'rgba(200,255,240,' + (0.85 * al2) + ')'; ctx.lineWidth = 5 - a; ctx.beginPath(); ctx.arc(m[0], m[1], rr, e.dir > 0 ? -0.75 : Math.PI - 0.75, e.dir > 0 ? 0.75 : Math.PI + 0.75); ctx.stroke(); }
    ctx.restore();
  }
}
function drawCantorRing(e){
  var rg = e.ring; if(!rg) return; var al = clamp(1 - rg.r / 380, 0, 1);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = 'rgba(150,255,230,' + (0.35 * al) + ')'; ctx.lineWidth = 34; ctx.beginPath(); ctx.arc(rg.x, rg.y, rg.r, 0, 6.283); ctx.stroke();
  ctx.strokeStyle = 'rgba(235,255,250,' + (0.9 * al) + ')'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(rg.x, rg.y, rg.r, 0, 6.283); ctx.stroke();
  ctx.restore();
}
// the long note running along the floor: a standing crest of sound, two smaller ones behind it, lit from under.
// Outlined dark so it reads against his teal room.
function drawCantorWave(w){
  var hh = w.h * Math.min(1, w.life / 8), d = w.dir, k, x, s, gr;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  gr = ctx.createRadialGradient(w.x, w.y, 0, w.x, w.y, 80); gr.addColorStop(0, 'rgba(120,255,225,0.5)'); gr.addColorStop(1, 'rgba(120,255,225,0)');
  ctx.fillStyle = gr; ctx.fillRect(w.x - 80, w.y - 80, 160, 84);
  ctx.globalCompositeOperation = 'source-over'; ctx.lineJoin = 'round';
  for(k = 2; k >= 0; k--){
    x = w.x - d * k * 22; s = hh * [1, 0.6, 0.34][k];
    ctx.beginPath(); ctx.moveTo(x - d * 30, w.y); ctx.quadraticCurveTo(x + d * 2, w.y - s * 0.55, x + d * 8, w.y - s); ctx.quadraticCurveTo(x + d * 18, w.y - s * 0.45, x + d * 16, w.y); ctx.closePath();
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(4,14,22,' + (0.6 - k * 0.18) + ')'; ctx.stroke();
    gr = ctx.createLinearGradient(0, w.y - s, 0, w.y); gr.addColorStop(0, 'rgba(248,255,253,' + (0.97 - k * 0.3) + ')'); gr.addColorStop(1, 'rgba(60,215,185,' + (0.92 - k * 0.3) + ')');
    ctx.fillStyle = gr; ctx.fill();
  }
  ctx.restore(); addLight(w.x, w.y - 20, 120, 0.7);
}
function drawCantorBar(){
  var e = G.cfight ? cantorFoe() : null; if(!e || e.state === 'wait') return;
  var bw = 460, bx = (VIEW_W - bw) / 2, by = VIEW_H - 44, fr = clamp(e.shown / CAN_HP, 0, 1);
  txt('THE CANTOR', VIEW_W / 2, by - 8, 13, 'rgba(220,255,245,0.92)', 'center', '', 4);
  ctx.fillStyle = 'rgba(8,6,18,0.8)'; ctx.fillRect(bx - 2, by - 2, bw + 4, 12);
  var bg = ctx.createLinearGradient(bx, 0, bx + bw, 0); bg.addColorStop(0, e.phase === 2 ? '#2fae9a' : '#3a8a9a'); bg.addColorStop(1, e.phase === 2 ? '#d8ffe8' : '#a8f0e8');
  ctx.fillStyle = bg; ctx.fillRect(bx, by, bw * fr, 8); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(bx, by, bw * fr, 2);
  ctx.strokeStyle = 'rgba(200,255,240,0.7)'; ctx.lineWidth = 1; ctx.strokeRect(bx - 2.5, by - 2.5, bw + 5, 13); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(bx + bw / 2 - 1, by - 4, 2, 16);
}
