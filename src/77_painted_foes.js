// ---------- the painted Tuned: Tender, Courier, Warden. Drawn frame by frame (twelve poses each, cut by tools/foe_frames.py); every state is a run of held poses. ----------
var FOE = {}, FOEW = {}, FOEF = {}, FR = @@FRAMES@@;
// The people inside them, armor off (twelve poses each, posed frame for frame from the armored drawings: tools/free_frames.py), and the plates the fallen drawing breaks into (tools/armor_pieces.py).
var FREEA = {}, FREEW = {}, FRF = @@FREE@@, SHEDA = {}, SHD = @@SHED@@;
function loadFoes(){
  [['tender', '@@ART:fr_tender@@'], ['courier', '@@ART:fr_courier@@'], ['warden', '@@ART:fr_warden@@']].forEach(function(d){
    var img = new Image(); img.onload = function(){ try{ var c = mk(img.naturalWidth, img.naturalHeight); c.getContext('2d').drawImage(img, 0, 0); FOEW[d[0]] = silhouetteOf(c, '#ffffff'); FOEF[d[0]] = freedOf(c); FOE[d[0]] = c;
      if(d[0] === 'tender'){ var v = thornOf(c); FOE.thorn = v; FOEF.thorn = freedOf(v); } }catch(e){} }; img.src = d[1];
  });
  [['tender', '@@ART:free_tender@@', '@@ART:shed_tender@@'], ['courier', '@@ART:free_courier@@', '@@ART:shed_courier@@'], ['warden', '@@ART:free_warden@@', '@@ART:shed_warden@@']].forEach(function(d){
    var a = new Image(), b = new Image();
    a.onload = function(){ try{ var c = mk(a.naturalWidth, a.naturalHeight); c.getContext('2d').drawImage(a, 0, 0); FREEW[d[0]] = silhouetteOf(c, '#ffffff'); FREEA[d[0]] = c; }catch(e){} }; a.src = d[1];
    b.onload = function(){ try{ var c = mk(b.naturalWidth, b.naturalHeight); c.getContext('2d').drawImage(b, 0, 0); SHEDA[d[0]] = freedOf(c); }catch(e){} }; b.src = d[2];
  });
}
// The same drawings with the lattice's light gone out of them: every teal and cyan lamp turned to dark glass, the rest a shade warmer. This is the person.
function freedOf(src){
  var c = mk(src.width, src.height), g = c.getContext('2d'), d, p, i, r, gr, b, mx, mn, h, l;
  g.drawImage(src, 0, 0); d = g.getImageData(0, 0, c.width, c.height); p = d.data;
  for(i = 0; i < p.length; i += 4){
    if(!p[i + 3]) continue; r = p[i]; gr = p[i + 1]; b = p[i + 2]; mx = Math.max(r, gr, b); mn = Math.min(r, gr, b);
    h = mx === mn ? -1 : (mx === gr ? 120 + 60 * (b - r) / (mx - mn) : (mx === b ? 240 + 60 * (r - gr) / (mx - mn) : -1));
    if(h >= 135 && h <= 204 && mx - mn > mx * 0.24 && mx > 92){ l = (r * 0.5 + gr * 0.3 + b * 0.2) * 0.42; p[i] = l * 1.05 + 8; p[i + 1] = l + 8; p[i + 2] = l * 1.1 + 12; }
    else { p[i] = Math.min(255, r * 1.04 + 3); p[i + 2] = b * 0.94; }
  }
  g.putImageData(d, 0, 0); return c;
}
// The thorn Tender: the same drawings with the robe and hair gone to deep violet and the lattice on the skin to dark sea-green. The ones that plant thorns.
function thornOf(src){
  var c = mk(src.width, src.height), g = c.getContext('2d'), d, p, i, r, gr, b, mx, mn, df, h, sa, v, C, X, m, hp, R, G2, B;
  g.drawImage(src, 0, 0); d = g.getImageData(0, 0, c.width, c.height); p = d.data;
  for(i = 0; i < p.length; i += 4){
    if(!p[i + 3]) continue; r = p[i]; gr = p[i + 1]; b = p[i + 2]; mx = Math.max(r, gr, b); mn = Math.min(r, gr, b); df = mx - mn; if(!df) continue;
    sa = df / mx; if(sa <= 0.12) continue; v = mx;
    h = mx === r ? ((60 * (gr - b) / df) % 360 + 360) % 360 : (mx === gr ? 120 + 60 * (b - r) / df : 240 + 60 * (r - gr) / df);
    if(h >= 300 || h < 50){ h = (h + 290) % 360; v *= 0.82; sa = Math.min(1, sa * 1.1); }
    else if(h < 135){ h += 38; v *= 0.78; sa *= 0.85; }
    else continue;
    C = v * sa; X = C * (1 - Math.abs((h / 60) % 2 - 1)); m = v - C; hp = Math.floor(h / 60) % 6;
    R = [C, X, 0, 0, X, C][hp]; G2 = [X, C, C, X, 0, 0][hp]; B = [0, 0, X, C, C, X][hp];
    p[i] = R + m; p[i + 1] = G2 + m; p[i + 2] = B + m;
  }
  g.putImageData(d, 0, 0); return c;
}
// One frame with its feet on (cx, by). o: rot (leans the way it faces), sx, sy, dx, dy, white, dim, free (0..1: how far the lights have gone out).
function foeFrame(name, i, cx, by, hh, fx, o){
  var F = FR[name], f = F.f[i], k = hh / F.hh, w = o.white || 0, sk = o.skin && FOE[o.skin] ? o.skin : name, fr = FOEF[sk] ? (o.free || 0) : 0, al;
  ctx.save(); ctx.translate(cx + (o.dx || 0), by + (o.dy || 0)); if(o.rot) ctx.rotate(o.rot * fx); ctx.scale(fx * k * (o.sx || 1), k * (o.sy || 1));
  if(o.dim != null) ctx.globalAlpha *= o.dim;
  al = ctx.globalAlpha;
  if(fr < 0.99) ctx.drawImage(FOE[sk], f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]);
  if(fr > 0.01){ ctx.globalAlpha = al * (fr < 0.99 ? fr : 1); ctx.drawImage(FOEF[sk], f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]); ctx.globalAlpha = al; }
  if(w > 0.01){ ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, w); ctx.drawImage(FOEW[name], f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]); }
  ctx.restore();
}
// One frame of the person with the armor off. Same anchor, same scale as the armored frame it was posed from, so one can take the other's place.
function freeFrame(name, i, cx, by, hh, fx, o){
  var F = FRF[name], f = F.f[i], k = hh / F.hh, w = o.white || 0;
  if(!FREEA[name]) return;
  ctx.save(); ctx.translate(cx + (o.dx || 0), by + (o.dy || 0)); if(o.rot) ctx.rotate(o.rot * fx); ctx.scale(fx * k * (o.sx || 1), k * (o.sy || 1));
  ctx.drawImage(FREEA[name], f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]);
  if(w > 0.01){ ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= Math.min(1, w); ctx.drawImage(FREEW[name], f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]); }
  ctx.restore();
}
// The body as it is drawn: whole, until the dust in it is dead. Then, in one frame under a flash, it is the person standing there with the armor still hung
// on them: the plates still on are drawn in their places, and the ones that have let go are loose in the air (shards, 78_dust.js).
function foeBody(e, name, i, cx, by, hh, fx, o){
  var u = e.dying && e.plates ? e.t - SHED_T : -1, j, p, h;
  if(u < 0){ foeFrame(name, i, cx, by, hh, fx, o); return; }
  freeFrame(name, SHD[name].pair[1], cx, by, hh, fx * (FREE_TURN[name] || 1), { sy: o.sy, dx: o.dx, dy: o.dy, white: u < 6 ? 0.3 * (1 - u / 6) : 0 });
  for(j = 0; j < e.plates.length; j++){ p = e.plates[j]; if(p.st === 0){ h = shardHome(p); drawPlate(p, h[0] + (o.dx || 0), h[1] + (o.dy || 0), 0); } }
  if(u < 10) glowAt('white', cx, by - hh * 0.5, 130, 0.5 * (1 - u / 10));
}
// where a point of the frame (sheet pixels from the feet) lands on screen; with no point given, the frame's own light (eye, muzzle, core)
function foePoint(name, i, cx, by, hh, fx, o, x, y){
  var F = FR[name], f = F.f[i], k = hh / F.hh, r = (o.rot || 0) * fx, c = Math.cos(r), s = Math.sin(r), X, Y;
  if(x == null){ if(f[6] == null) return null; x = f[6]; y = f[7]; }
  X = x * k * (o.sx || 1) * fx; Y = y * k * (o.sy || 1);
  return [cx + (o.dx || 0) + X * c - Y * s, by + (o.dy || 0) + X * s + Y * c];
}
// A new pose lands with a little overshoot, so a cut between two drawings reads as weight and not as a slide.
function foePop(e, i, o, amt, name, hh, fx){
  if(e.fi !== i){ e.fi = i; e.fiF = G.frame; }
  e.fn = name; e.fhh = hh; e.ffx = fx; e.fdx = o.dx || 0;
  var u = 1 - clamp((G.frame - e.fiF) / 5, 0, 1); if(u > 0){ o.sy = (o.sy || 1) * (1 + amt * u); o.sx = (o.sx || 1) * (1 - amt * 0.6 * u); }
}
function foeShadow(cx, by, r){ ctx.fillStyle = 'rgba(3,4,12,0.4)'; ctx.beginPath(); ctx.ellipse(cx, by + 2, r, 5, 0, 0, 6.283); ctx.fill(); }
// which way a blow shoved it, relative to the way it faces (-1: knocked onto its back foot)
function foeShove(e, fx){ return (e.kdir || -e.dir) * fx; }
// Let go: they never go down. The blow rocks them, the lights go out of the shell, and it shakes on them while the dust in it is driven out; when the dust
// is dead the shell has nothing to hold it on.
function foeDeath(e, o){
  o.free = clamp((e.t - 24) / 30, 0, 1); o.dim = 1; o.white = e.t < 6 ? 0.5 * (1 - e.t / 6) : 0;
  if(e.t > SW_KNOT && e.t < SW_HIT) o.dx = (o.dx || 0) + (e.t % 2 ? 0.8 : -0.8) * clamp((e.t - SW_KNOT) / 14, 0, 1);
  if(e.t >= SW_HIT && e.t < SW_HIT + 5){ o.dy = -1.5; o.sy = (o.sy || 1) * 1.02; }
}

// Tender: a gardener still tending. Two measured steps down her row, a pause over the flower; then the head locks on, the blade comes up and she is on him.
var TENDER_WALK = [3, 0, 1, 2, 3];
function tenderFrame(e, t, o){
  var st = e.state, bk = foeShove(e, e.dir < 0 ? -1 : 1), g, u;
  if(e.dying){
    foeDeath(e, o);
    o.rot = -0.07 * (1 - clamp(e.t / 16, 0, 1)); return 10;
  }
  if(st === 'tell' && e.moveId === 'snare'){ if(e.t > ENEMY_MOVES.snare.lock) o.dx = (e.t % 2 ? 1 : -1); o.rot = -0.03 * clamp(e.t / 20, 0, 1); return e.t < 16 ? 5 : 6; }
  if(st === 'recover' && e.moveId === 'snare'){ o.rot = e.t < 16 ? 0.05 : 0; return e.t < 16 ? 8 : (e.t < 32 ? 9 : 4); }
  if(st === 'tell'){ if(e.t > 20) o.dx = (e.t % 2 ? 1 : -1); return e.t < (e.moveId === 'stomp' ? 22 : 9) ? 5 : 6; }
  if(st === 'lunge'){ o.rot = e.vy < 0 ? -0.05 : 0.05; o.dx = -e.dir * 20; return e.t < 4 ? 7 : 8; }
  if(st === 'recover'){ o.dx = e.t < 10 ? -e.dir * 20 : (e.t < 34 ? -e.dir * 10 : 0); return e.t < 10 ? 8 : (e.t < 34 ? 9 : 4); }
  if(st === 'stagger'){ o.rot = 0.035 * Math.sin(e.t * 0.19); return 9; }
  if(st === 'hurt'){ u = 1 - clamp(e.t / (e.hurtDur || 15), 0, 1); o.rot = 0.07 * bk * u; return bk < 0 ? 10 : 9; }
  g = e.gt || 0;
  if(g > 0 && g <= 46) return TENDER_WALK[Math.min(4, Math.floor((g - 1) / 9.2))];
  o.sy = 1 + 0.012 * Math.sin(t * 2.1 + e.ph); return 4;
}
function drawTender(e, cx, by, t){
  var d = e.dir < 0 ? -1 : 1, st = e.state, hh = e.big ? 132 : 114, k = hh / 114, o = { rot: 0, sx: 1, sy: 1, dx: 0, dy: 0, white: 0, dim: 1, skin: e.thorn ? 'thorn' : null }, i = tenderFrame(e, t, o), u, a, p;
  foePop(e, i, o, st === 'lunge' || st === 'tell' ? 0.05 : 0.025, 'tender', hh, d);
  if(e.stoop) o.sy = Math.min(o.sy, 1 - e.stoop / hh);
  if(st === 'tell' && !e.dying && e.moveId === 'snare'){
    u = clamp(e.t / ENEMY_MOVES.snare.tell, 0, 1); o.white = (0.12 + 0.12 * Math.sin(e.t * 0.9)) * u;
    if(e.snY != null) drawSnareMark(e.snX, e.snY, clamp((e.t - ENEMY_MOVES.snare.lock) / (ENEMY_MOVES.snare.tell - ENEMY_MOVES.snare.lock), 0, 1), t);
  }
  else if(st === 'tell' && !e.dying){
    var stomp=e.moveId==='stomp';u=clamp(e.t/(stomp?ENEMY_MOVES.stomp.tell:ENEMY_MOVES.lunge.tell),0,1);
    o.white=(0.14+0.14*Math.sin(e.t*0.9))*u;
    if(stomp){ foeGroundTell(cx,by,-1,75,'rgba(255,102,134,',u); foeGroundTell(cx,by,1,75,'rgba(255,102,134,',u); }
  }
  if(e.onGround !== false) foeShadow(cx, e.y + e.h, i === 11 ? 34 : (i === 7 || i === 8 ? 30 : 20));
  // the cut itself: a crescent along the path the blade takes between the three drawings
  if(st === 'lunge' && e.t <= 10 && !e.dying){
    a = 0.8 * (1 - e.t / 10); u = e.t < 4 ? 0 : 1;
    ctx.save(); ctx.translate(cx - d * 20, by); ctx.scale(d * k, k); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a;
    ctx.fillStyle = '#c9ffee'; ctx.beginPath(); ctx.moveTo(34, -119); ctx.quadraticCurveTo(84, -122, 97, -62);
    if(u){ ctx.quadraticCurveTo(104, -28, 84, -10); ctx.quadraticCurveTo(84, -34, 76, -52); }
    ctx.quadraticCurveTo(66, -92, 34, -119); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = a * 0.6; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(34, -119); ctx.quadraticCurveTo(84, -122, 97, -62); if(u) ctx.quadraticCurveTo(104, -28, 84, -10); ctx.stroke();
    ctx.restore();
  }
  foeBody(e, 'tender', i, cx, by, hh, d, o);
  if(!e.dying || e.t < 8){
    p = foePoint('tender', i, cx, by, hh, d, o);
    if(p) glowAt(st === 'tell' ? 'gold' : 'teal', p[0], p[1], st === 'tell' ? 110 + Math.sin(e.t * 0.9) * 20 : 46, st === 'tell' ? 0.6 : 0.45);
    if(i <= 4){ p = foePoint('tender', i, cx, by, hh, d, o, 82, -176); glowAt('violet', p[0], p[1], 34, 0.5 + 0.2 * Math.sin(t * 3 + e.ph)); }
  }
  addLight(cx, by - 50, 110, e.dying ? 0.5 * o.dim : 0.5); if(e.dying && e.t > 80) glowAt('gold', cx, by - 60, 150, 0.22 * clamp((e.t - 80) / 20, 0, 1));
}

// Courier: still trying to hand the message over. The open hand first; then the head comes up, the cannon swings round and settles on its mark.
function courierFrame(e, t, o){
  var st = e.state, bk = foeShove(e, e.dir < 0 ? -1 : 1), aim, u;
  if(e.dying){ foeDeath(e, o); if(e.t < 12){ o.rot = -0.05 * (1 - e.t / 12); return 8; } return 0; }
  aim = clamp(Math.atan2((e.aimLocked ? e.aimY : heroCY()) - (e.y + e.h - 62), Math.max(60, Math.abs((e.aimLocked ? e.aimX : heroCX()) - (e.x + e.w / 2)))), -0.6, 0.6) * 0.4;
  if(st === 'retreat'){ var hp = ENEMY_MOVES.hop, hu = clamp(e.t / hp.t, 0, 1); o.rot = -0.07 * (1 - hu); o.dy = -hp.lift * Math.sin(hu * 3.1416); return hu < 0.75 ? 8 : 7; }
  if(st === 'charge'){
    if(e.t < 5) return 2; if(e.t < 13) return 3;
    o.rot = aim; if(e.t > 40) o.dx = (e.t % 2 ? 0.7 : -0.7); return 4;
  }
  if(st === 'cool'){ if(e.t < 3){ o.rot = aim; return 5; } if(e.t < 12){ o.rot = aim * (1 - (e.t - 3) / 9); o.dx = -e.dir * 3 * (1 - (e.t - 3) / 9); return 6; } return 7; }
  if(st === 'stagger'){ o.rot = 0.03 * Math.sin(e.t * 0.19); return 9; }
  if(st === 'hurt'){ u = 1 - clamp(e.t / 18, 0, 1); o.rot = 0.06 * bk * u; return bk < 0 ? 8 : 9; }
  o.sy = 1 + 0.01 * Math.sin(t * 2.4 + e.ph);
  return Math.floor((e.anim * 60 + e.ph * 20) / 38) % 2;
}
function drawCourier(e, cx, by, t){
  var st = e.state, fx = e.dir < 0 ? -1 : 1, hh = 98, ch = st === 'charge' ? clamp(e.t / 54, 0, 1) : 0, o = { rot: 0, sx: 1, sy: 1, dx: 0, dy: 0, white: 0, dim: 1 }, i = courierFrame(e, t, o), m, b = Math.sin(t * 2.4 + e.ph);
  foePop(e, i, o, st === 'cool' ? 0.05 : 0.025, 'courier', hh, fx);
  if(e.stoop) o.sy = Math.min(o.sy, 1 - e.stoop / hh);
  if(ch > 0.55 && !e.dying) o.white = (ch - 0.55) * 0.9 * (0.6 + 0.4 * Math.sin(e.t * 1.2));
  foeShadow(cx, by, i === 11 ? 40 : 26); foeBody(e, 'courier', i, cx, by, hh, fx, o);
  m = foePoint('courier', i, cx, by, hh, fx, o);
  var muzzle = shotMuzzle(e); enemyAimLine(e,muzzle[0],muzzle[1],340);
  if(!e.dying && m){
    if(st === 'charge' && i === 4){ glowAt('teal', m[0], m[1], 40 + ch * 110, 0.4 + ch * 0.6); ctx.fillStyle = '#eafff8'; ctx.beginPath(); ctx.arc(m[0], m[1], 2 + ch * 6, 0, 6.283); ctx.fill(); addLight(m[0], m[1], 130 * ch, 0.6); }
    else if(st === 'cool' && e.t < 8){ glowAt('white', m[0], m[1], 150 * (1 - e.t / 8), 0.9 * (1 - e.t / 8)); addLight(m[0], m[1], 160, 0.7 * (1 - e.t / 8)); }
    else glowAt('teal', m[0], m[1], 40, 0.4 + 0.15 * b);
  }
  addLight(cx, by - 50, 100, 0.5 * o.dim); if(e.dying && e.t > 80) glowAt('gold', cx, by - 54, 150, 0.22 * clamp((e.t - 80) / 20, 0, 1));
}

// Warden: guarding the line of a city that is gone. Shield first, always. (Painted with the shield on the left, so he is drawn mirrored when he faces right.)
// A sheet that carries its own shield points (FR.warden.sh) was painted with him facing that shield, as he should; the first sheet had him facing away from it.
var WARDEN_WALK = [2, 3, 4, 1], WARDEN_SHIELD = FR.warden.sh || [[-90, -92], [-88, -94], [-90, -90], [-88, -94], [-90, -90], [-84, -112], [-70, -150], [-128, -92], [-100, -92]];
// The armor-off drawings all face right. Against an armored sheet painted facing left they are turned round, so the person stands the way the armor did.
var FREE_TURN = { warden: FR.warden.sh ? -1 : 1 };
function wardenFrame(e, t, o){
  var st = e.state, bk = foeShove(e, e.dir < 0 ? 1 : -1), u;
  if(e.dying){ foeDeath(e, o); o.rot = 0.04 * (1 - clamp(e.t / 14, 0, 1)); return 10; }
  if(st === 'stagger'){ if(e.t > 140) o.dx = (e.t % 4 < 2 ? 0.6 : -0.6); return 9; }
  if(st === 'rush'){ o.rot = 0.06; o.dy = -Math.abs(Math.sin(e.t * 0.52)) * 3; return e.t % 12 < 6 ? 5 : 1; }
  if(st === 'tell'){
    if(e.moveId === 'rush'){ if(e.t > 24) o.dx = (e.t % 2 ? 1 : -1); o.rot = e.t < 18 ? -0.02 : 0.05 * clamp((e.t - 18) / 12, 0, 1); return e.t < 18 ? 8 : 5; }
    if(e.moveId === 'bash'){o.rot = 0.075;return e.t < 13 ? 5 : 1;}
    if(e.t>26) o.dx = (e.t % 2 ? 1 : -1); return e.t < 13 ? 5 : 6;
  }
  if(st === 'strike') return 7;
  if(st === 'recover') return e.t < 12 ? 7 : (e.t < 36 ? 8 : 0);
  if(e.hitT > 6){ o.rot = -0.03 * bk; return 10; }
  if(st === 'walk' && e.vx) return WARDEN_WALK[Math.floor(((e.anim * 7.5) % 6.2832) / 1.5708) % 4];
  if(st === 'turn'){ o.sx = 1 - 0.22 * Math.max(0, 1 - Math.abs(e.t - 12) / 5); return e.t < 12 ? 4 : 2; }
  o.sy = 1 + 0.008 * Math.sin(t * 1.8 + e.ph); return 0;
}
function drawWardenArt(e, cx, by, t){
  var d = e.dir, st = e.state, kneel = st === 'stagger', tell = st === 'tell', hh = 122, o = { rot: 0, sx: 1, sy: 1, dx: 0, dy: 0, white: 0, dim: 1 }, i, fx, core, sc, pu, u;
  if(st === 'turn' && e.t >= 12) d = -d;
  fx = -d; i = wardenFrame(e, t, o);
  foePop(e, i, o, st === 'strike' ? 0.05 : 0.02, 'warden', hh, fx);
  if(e.stoop) o.sy = Math.min(o.sy, 1 - e.stoop / hh);
  if(tell && !e.dying){ u = ease(e.t / 30); o.white = 0.2 * u + 0.15 * u * Math.sin(e.t * 0.7); }
  if(kneel) o.dim = 0.8;
  foeShadow(cx, e.y + e.h, 44);
  foeBody(e, 'warden', i, cx, by, hh, fx, o);
  // the slam: a wedge of air driven down ahead of the stone
  var rush=e.moveId==='rush', lightBash=e.moveId==='bash'||rush, wmove=ENEMY_MOVES[e.moveId||'slam'];
  if(tell&&!e.dying) foeGroundTell(cx + d*8,by,d,rush?wmove.path:wmove.reach,lightBash?'rgba(255,222,156,':'rgba(255,102,134,',e.t/wmove.tell);
  if(st==='rush'&&!e.dying){ ctx.save(); ctx.globalCompositeOperation='lighter'; for(var sl=0;sl<4;sl++){ var sy0=by-20-sl*24-((e.t*7+sl*13)%9); ctx.strokeStyle='rgba(255,226,170,'+(0.28-sl*0.05)+')'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(cx-d*(40+sl*6),sy0); ctx.lineTo(cx-d*(96+sl*10),sy0); ctx.stroke(); } ctx.restore(); }
  if(st==='strike'&&e.t>=wmove.first&&e.t<=wmove.last&&!e.dying){
    ctx.save();ctx.translate(cx,by);ctx.scale(d,1);ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=0.44;ctx.fillStyle=lightBash?'#ffe4a7':'#ff8ca5';
    var reach=wmove.reach, h0=lightBash?66:82;
    ctx.beginPath();ctx.moveTo(16,-h0);ctx.quadraticCurveTo(reach+10,-h0+6,reach+6,-2);ctx.quadraticCurveTo(reach-21,-25,19,-h0+18);ctx.closePath();ctx.fill();ctx.restore();
  }
  if(e.guard && !kneel && !e.dying && i < 9){
    pu = 0.5 + 0.2 * Math.sin(t * 5 + e.ph); sc = foePoint('warden', i, cx, by, hh, fx, o, WARDEN_SHIELD[i][0], WARDEN_SHIELD[i][1]);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(160,255,230,' + (0.35 + 0.3 * pu) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sc[0] - d * 34, sc[1], 62, d > 0 ? -1.15 : 3.1416 - 1.15, d > 0 ? 1.15 : 3.1416 + 1.15); ctx.stroke(); ctx.restore(); glowAt('teal', sc[0], sc[1], 110, 0.3 + 0.1 * pu);
  }
  if(tell && !e.dying) glowAt(lightBash ? 'gold' : 'red', cx + d * 30, by - 60, 150, 0.45 + 0.25 * Math.sin(e.t * 0.7));
  core = foePoint('warden', i, cx, by, hh, fx, o);
  if(core && (!e.dying || e.t < 8)) glowAt('teal', core[0], core[1], 50, kneel ? 0.15 : 0.55);
  addLight(cx, by - 60, 150, 0.6 * o.dim); if(e.dying && e.t > 80) glowAt('gold', cx, by - 66, 170, 0.22 * clamp((e.t - 80) / 20, 0, 1));

}

// the snare's mark: a ring of gold on the floor, closing as the blade goes in
function drawSnareMark(x, y, u, t){
  var w = ENEMY_MOVES.snare.w;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = 'rgba(255,222,156,' + (0.35 + 0.5 * u) + ')'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x, y - 2, w * (1.1 - 0.45 * u), 7 * (1.1 - 0.4 * u), 0, 0, 6.2832); ctx.stroke();
  ctx.fillStyle = 'rgba(255,214,140,' + (0.08 + 0.16 * u) + ')'; ctx.beginPath(); ctx.ellipse(x, y - 2, w * 0.55, 6, 0, 0, 6.2832); ctx.fill();
  for(var i = 0; i < 5; i++){ var a = i / 5 * 6.2832 + t * 2; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * w * 0.5, y - 2); ctx.lineTo(x + Math.cos(a) * w * 0.5, y - 2 - 8 * u); ctx.stroke(); }
  ctx.restore(); glowAt('gold', x, y - 6, 70 + 50 * u, 0.25 + 0.35 * u);
}
// the thorns: dark wood grown through with green crystal, up through the mark, a moment standing, then down and to splinters
function drawThorns(t){
  var sn = ENEMY_MOVES.snare;
  for(var i = 0; i < thorns.length; i++){
    var o = thorns[i], up = clamp(o.t / sn.rise, 0, 1), down = clamp((o.t - sn.rise - sn.active) / (sn.life - sn.rise - sn.active), 0, 1), g = easeOut(up) * (1 - down * down);
    if(!seen(o.x, o.y, 120)) continue;
    for(var k = -3; k <= 3; k++){
      var hk = sn.h * g * (1 - Math.abs(k) * 0.16) * (0.85 + 0.15 * Math.sin(k * 7.1 + i)), bx = o.x + k * sn.w / 7, lean = k * 0.09, tip = bx + Math.sin(lean) * hk, w0 = 7 - Math.abs(k) * 0.6;
      if(hk < 2) continue;
      ctx.beginPath(); ctx.moveTo(bx - w0, o.y); ctx.lineTo(tip, o.y - hk); ctx.lineTo(bx + w0, o.y); ctx.closePath();
      ctx.fillStyle = '#10140f'; ctx.fill(); ctx.strokeStyle = '#0a0c09'; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bx - w0 * 0.4, o.y - hk * 0.35); ctx.lineTo(tip, o.y - hk); ctx.lineTo(bx + w0 * 0.5, o.y - hk * 0.4); ctx.closePath();
      ctx.fillStyle = 'rgba(140,240,200,' + (0.85 * (1 - down)) + ')'; ctx.fill();
    }
    glowAt('teal', o.x, o.y - sn.h * g * 0.5, 120, 0.3 * g); addLight(o.x, o.y - 40, 120, 0.4 * g);
  }
}
