// ---------- The birds. The lattice took the cavern's birds before it took the people: it wanted eyes that fly, so it closed them in ceramic and cable.
// Riff's paintings, cut by tools/bird_cut.py into art/birds.webp (they face right in the drawings). Three kinds:
//   ambusher  the ceiling singer: hangs by its hooks, lets go, drops on him talons first, climbs back and grips again
//   patrol    flies a beat under the roof; flares when it sees him below, stoops, pulls out and climbs back to its beat
//   elite     the flier: holds the air and pulses from the crystal in its chest
// Break a shell and the bird inside gets out, and is counted apart from the people. A bird let go does not come back. ----------
var BD = @@BIRDS@@, BIRDA = null, BIRDW = null, flown = [];
function loadBirds(){
  var img = new Image(); img.onload = function(){ try{ var c = mk(img.naturalWidth, img.naturalHeight); c.getContext('2d').drawImage(img, 0, 0); BIRDW = silhouetteOf(c, '#ffffff'); BIRDA = c; }catch(e){} }; img.src = '@@ART:birds@@';
}
// the beat of its wings, 0..4 around: one drawing every few ticks, each bird a little out of step with the next
function birdBeat(e, per){ return (e.anim * 60 / per + e.ph * 4) % 4; }
// which drawing it is in: a pure function of what it is doing, so the box it is struck in and the picture never disagree
function birdFrame(e){
  var st = e.state, t = e.t, b = e.bird;
  if(b === 'elite'){
    if(e.dying) return t < 12 ? 9 : t < 30 ? 10 : 11;
    if(e.hitT > 0) return 8;
    if(st === 'stagger') return 9;
    if(st === 'charge') return t < 32 ? 4 : 5;
    if(st === 'cool') return t < 10 ? 6 : 7;
    return birdBeat(e, 8) | 0;
  }
  if(b === 'patrol'){
    if(e.dying) return 6;
    if(st === 'tell') return 5;
    if(st === 'dive') return t < 21 ? 6 : 7;
    if(st === 'landOpen') return 7;
    if(st === 'stagger' || (st === 'rise' && t < 12)) return 7;
    return birdBeat(e, st === 'rise' ? 5 : 6) | 0;
  }
  if(e.dying) return 3;
  if(st === 'hang') return e.grab > 0 ? 7 : 0;
  if(st === 'tell') return t < 10 ? 0 : t < 22 ? 1 : 2;
  if(st === 'dive') return t < 18 ? 3 : t < 30 ? 4 : 5;
  if(st === 'landOpen') return 5;
  if(st === 'stagger') return 5;
  if(st === 'rise') return e.near ? 7 : (((t / 7) | 0) % 2 ? 6 : 5);
  return 0;
}
// a hanging ambusher's hooks stay where they grip the rock whatever its body does under them
function birdDy(e, f){
  if(e.bird !== 'ambusher' || e.dying || (e.state !== 'hang' && e.state !== 'tell')) return 0;
  return (f[5] - BD.ambusher.f[0][5]) * BD.ambusher.k;
}
// where it can be struck: the drawing it is in, less the thin ends of its feathers
function birdBox(e){
  var B = BD[e.bird], f = B.f[birdFrame(e)], k = B.k * 0.84, ax = e.x + e.w / 2, ay = e.y + e.h / 2 + birdDy(e, f), l = f[4] * k, r = (f[2] - f[4]) * k, q;
  if(e.dir < 0){ q = l; l = r; r = q; }
  return { x: ax - l, y: ay - f[5] * k, w: l + r, h: f[3] * k };
}
// where a bird is put when the level is laid out: its box is centred on the body in the drawing
function birdPlace(o, e){
  var k = BD.ambusher.k;
  if(o.type === 'shrieker'){ o.bird = e.patrol ? 'patrol' : 'ambusher'; o.y = e.py + (e.patrol ? 30 : BD.ambusher.f[0][5] * k - o.h / 2); o.hx = o.x; o.hy = o.y; o.dir = 1; }
  else { o.bird = 'elite'; o.y = e.py + 100; o.hx = o.x; o.hy = o.y; }
}
function drawBirdImg(name, i, x, y, fx, o){
  var B = BD[name], f = B.f[i], k = B.k;
  ctx.save(); ctx.translate(x, y);
  if(o.rot){ ctx.translate(o.px || 0, o.py || 0); ctx.rotate(o.rot); ctx.translate(-(o.px || 0), -(o.py || 0)); }
  ctx.scale(fx * k * (o.sx || 1), k * (o.sy || 1));
  if(o.a != null) ctx.globalAlpha *= o.a;
  ctx.drawImage(BIRDA, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]);
  if(o.white > 0.01){ ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, o.white); ctx.drawImage(BIRDW, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]); }
  ctx.restore();
}
function drawBird(e, cx, cy, t){
  var B = BD[e.bird], i = birdFrame(e), f = B.f[i], fx = e.dir < 0 ? -1 : 1, st = e.state, dy = birdDy(e, f), o = { white: e.flash > 5 ? clamp((e.flash - 5) / 4, 0, 1) * 0.55 : 0 };
  if(e.bird === 'ambusher' && (st === 'hang' || st === 'tell') && !e.dying){
    // it sways from its hooks; on the tell it shakes in them
    var u = st === 'tell' ? clamp(e.t / 28, 0, 1) : 0;
    o.rot = Math.sin(t * 1.3 + e.ph) * 0.035 + (u ? Math.sin(e.t * 2.3) * 0.05 * u : 0); o.px = 0; o.py = -f[5] * B.k;
  }
  if(st === 'stagger' && !e.dying) o.rot = Math.sin(e.t * 0.35) * 0.22;
  drawBirdImg(e.bird, i, cx, cy + dy, fx, o);
  if(e.dying) return;
  birdAimTell(e);
  if(e.bird === 'elite'){
    var muzzle = shotMuzzle(e); enemyAimLine(e,muzzle[0],muzzle[1],330);
    // the chest crystal: banked low while it flies, drawing in while it winds up, and spent the instant it fires
    var ch = st === 'charge' ? e.t / ENEMY_MOVES.volley.tell : 0, sp = st === 'cool' ? Math.max(0, 1 - e.t / 12) : 0;
    glowAt('teal', cx, cy, 46 + ch * 130 + sp * 90, 0.28 + ch * 0.55 + sp * 0.5);
    if(ch > 0.6 && e.t % 4 === 0) part(cx + rnd(-40, 40), cy + rnd(-30, 30), 0, 0, 10, 2.2, '#bfffee', 'glow', 0);
    if(ch > 0) addLight(cx, cy, 140 * ch, 0.6);
  } else {
    var tell = st === 'tell';
    glowAt(tell ? 'gold' : 'teal', cx, cy + dy, tell ? 120 + Math.sin(e.t * 0.8) * 20 : 64, tell ? 0.55 : 0.18);
  }
}

// ---------- the bird inside: it gets out of the broken shell, comes to, sings once to the one who freed it, turns and flies ----------
var FLOWN_T = 84;
function birdFree(e, landed){
  var cx = e.x + e.w / 2, by = e.y + e.h, away = cx < heroCX() ? -1 : 1, ground = landed && !touchesSpike(L, e);
  flown.push({ x: cx, y: ground ? by : e.y + e.h / 2, t: ground ? 0 : FLOWN_T, dir: away, vx: 0, vy: 0, ph: e.ph || 0 });
  G.birdsShown = G.birdsN; G.birdsPulse = 70;
  ring(cx, e.y + e.h / 2, 60, 'rgba(255,226,170,0.7)', 22);
}
function flownFrame(b){
  var t = b.t;
  if(t < FLOWN_T) return t < 14 ? 0 : t < 30 ? 1 : t < 56 ? 2 : t < 68 ? 3 : 4;
  if(t < FLOWN_T + 6) return 5;
  return [5, 6, 7, 6][(((t - FLOWN_T - 6) / 4) | 0) % 4];
}
function flownTick(){
  for(var i = flown.length - 1; i >= 0; i--){
    var b = flown[i]; b.t++;
    if(b.t === 36) sfx('chirp', 0); if(b.t === 46) sfx('chirp', 2);
    if(b.t >= 56 && b.t < FLOWN_T) b.x += b.dir * (b.t < 68 ? 0.5 : 1.1);
    if(b.t === FLOWN_T){ sfx('chirp', 4); for(var k = 0; k < 4; k++) part(b.x + rnd(-8, 8), b.y - rnd(0, 10), rnd(-1, 1), -rnd(0.3, 1), 30, 2, '#e8d6ff', 'spark', 0.02); }
    if(b.t >= FLOWN_T){ b.vx = lerp(b.vx, b.dir * 3.4, 0.05); b.vy = lerp(b.vy, -2.4 + Math.sin(b.t * 0.39) * 0.6, 0.1); b.x += b.vx; b.y += b.vy; }
    if((b.t > FLOWN_T + 30 && !seen(b.x, b.y, 80)) || b.t > 480) flown.splice(i, 1);
  }
}
function drawFlown(t){
  if(!BIRDA) return;
  for(var i = 0; i < flown.length; i++){
    var b = flown[i], fr = flownFrame(b), fx = b.t < 56 ? -b.dir : b.dir, sh = b.t < 14 ? 0.86 + 0.14 * b.t / 14 : 1;
    if(!seen(b.x, b.y, 120)) continue;
    drawBirdImg('woodland', fr, b.x, b.y, fx, { sx: sh, sy: sh, white: b.t < 10 ? 0.6 * (1 - b.t / 10) : 0 });
    glowAt('gold', b.x, b.y - 18, 90, 0.2);
  }
}

// ---------- how they fly ----------
// a bird only commits once it is on his screen: the warning is part of the fight, and a warning nobody can see is not one.
// Across, it must be well inside; above, it may be a little out of sight: once it starts, the camera lifts to show it (birdCamTop).
function onView(x, y){ return x > cam.x + 30 && x < cam.x + VIEW_W - 30 && y > cam.y - 70 && y < cam.y + VIEW_H - 30; }
// the top of any bird over him that is winding up or coming down: the camera keeps it in the picture, clear of the dark fringe across the top of the screen
function birdCamTop(){
  var top = null, hx = heroCX(), i, e, b;
  for(i = 0; i < enemies.length; i++){ e = enemies[i];
    if(!e.bird || e.dying || e.dead || Math.abs(e.x + e.w / 2 - hx) > VIEW_W * 0.45) continue;
    if(e.state === 'tell' || (e.state === 'dive' && e.t < 30) || e.state === 'charge'){ b = birdBox(e); if(top == null || b.y - 80 < top) top = b.y - 80; } }
  return top;
}
// the patrol bird's beat: up and down a short stretch of the roof, turning at the rock or the end of it
function patrolBeat(e){
  if(e.bx == null){ e.bx = 0; e.bd = e.dir || 1; }
  var nb = e.bx + e.bd * 1.1, ahead = e.hx + nb + e.w / 2 + e.bd * 44;
  if(Math.abs(nb) > 90 || solidAt(L, Math.floor(ahead / T), Math.floor((e.hy + e.h / 2) / T))) e.bd = -e.bd; else e.bx = nb;
  e.dir = e.bd;
  e.x = lerp(e.x, e.hx + e.bx, 0.2); e.y = lerp(e.y, e.hy + Math.cos(birdBeat(e, 6) * 1.5708) * 3, 0.2);
}
// the elite holds its place in the air, rising on each downstroke; it holds still to aim, and sags when its grip is broken
function eliteHover(e, dx, alive){
  var st = e.state, tx = e.hx + Math.sin(e.anim * 0.7 + e.ph) * 20, ty = e.hy + Math.cos((birdBeat(e, 8) - 1) * 1.5708) * 3;
  if(st === 'charge') ty = e.hy - 4; else if(st === 'cool' || st === 'stagger') { var below=tileAt(L,Math.floor((e.x+e.w/2)/T),Math.floor((e.hy+e.h+48)/T)); if(!isSolidV(L,below) && below!==SPIKE)ty=e.hy+(st==='cool'?36:24); }
  e.x = lerp(e.x, tx, 0.06) + (e.kvx || 0); e.kvx = (e.kvx || 0) * 0.85; e.y = lerp(e.y, ty, 0.1);
  if(alive && st !== 'stagger' && st !== 'charge') e.dir = dx > 0 ? 1 : -1;
}
