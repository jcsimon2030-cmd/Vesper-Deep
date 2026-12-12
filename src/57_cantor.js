// ---------- The Cantor. He taught the Choir's children to hold one note, and the lattice took him while he was holding it.
// He keeps the Veil in its reliquary: the fight halfway down the cavern. Riff's painting, cut by tools/cantor_cut.py (twelve poses, facing left):
//   0-1 stand and breathe, 2-3 walk, 4 wind-up, 5 commit, 6 strike, 7 recovery, 8 struck, 9 staggered, 10 coming apart, 11 collapsed
// He keeps time. Everything he does starts on a beat, and the score plays in time with him (src/30_audio.js follows his clock): a phrase is eight beats,
// one chord of the music, and he sings his phrases in a fixed order, so the fight can be learned like a song.
// Three songs, each with its own call, its own shape and its own warning:
//   the hymn       a breath drawn in (head back), held (claws up, a gold glint), then a blast straight ahead on the next beat. Turn it at the last moment,
//                  hold the ward, or be behind him: once he starts a song he faces one way until it is done. Angry, it echoes on the beat after.
//   the long note  a low toll, a crouch with light running out along the floor, a leap, and the bell slammed into the floor on the beat: a wave runs
//                  along the ground (both ways, once he is angry). Jump it. He leaps toward Vesper, but means to land out of his reach.
//   the peal       (once he is angry) the high bells, and he rises off the floor while red light gathers into him; on the beat a ring bursts out on
//                  every side, as far as the red circle. The ward will not hold it: dash through it, or be outside the circle.
// After every song he stands open for a beat or more. Struck while he stands, he flinches twice (once, angry); after that he sings straight through it.
// Turn his hymn twice, or break the dust's grip, and he stands open. Let go, he comes apart, the dust pours out, and he lies down.
// He is a person: counted with the freed, and he stays where he lay. ----------
var CD = @@CANTOR@@, CANA = null, CANW = null, CANF = null, CAN_HP = 40;
// his time, his steps and his leaps, in ticks and pixels (port these as data)
var CAN_BEAT = [36, 30];                          // ticks a beat: 100 bpm, then 120 once he is angry
var CAN_STEP = [38, 46];                          // how far one heavy step carries him
var CAN_LEAP = { h: 84, far: 120, keep: 170 };    // the long note's leap: how high, how far at most, how far from Vesper he means to land
var CAN_LIFT = 40;                                // how high the peal lifts him
var CAN_PEAL_R = 360;                             // how far the peal's ring goes
// a phrase is eight beats. app: a step toward Vesper (or stand, once Vesper is in reach; or turn round, if Vesper is behind him). stand: open, swaying in time.
var CAN_SONG = {
  hymn:  ['app', 'app', 'h-in', 'h-hold', 'HYMN', 'rec', 'stand', 'stand'],
  held:  ['app', 'h-in', 'h-hold', 'h-hold', 'HYMN', 'rec', 'stand', 'stand'],      // the breath held a beat longer: watch for the glint, not the count
  long:  ['app', 'l-crouch', 'l-leap', 'LONG', 'rec', 'stand', 'stand', 'stand'],
  hymn2: ['app', 'h-in', 'h-hold', 'HYMN', 'ECHO', 'rec', 'stand', 'stand'],        // angry: the hymn and its echo on the next beat, the same way
  long2: ['l-crouch', 'l-leap', 'LONG', 'rec', 'l-crouch', 'l-leap', 'LONG', 'rec'],
  peal:  ['app', 'p-gather', 'p-rise', 'PEAL', 'rec', 'stand', 'stand', 'stand']
};
var CAN_VERSE = [['hymn', 'hymn', 'held', 'long'], ['hymn2', 'long2', 'peal']];
var CAN_START = { 'h-in': 'hymn', 'h-quick': 'hymn', 'l-crouch': 'wave', 'p-gather': 'peal', 'p-quick': 'peal' };   // the beats a song can start on
var CAN_MID = { 'h-hold': 'hymn', HYMN: 'hymn', ECHO: 'hymn', 'l-leap': 'wave', LONG: 'wave', 'p-rise': 'peal', PEAL: 'peal' };
var CAN_HIT = { HYMN: 1, ECHO: 1, LONG: 1, PEAL: 1 };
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
// which pose: a pure function of what he is doing. Each song has its own shape: the hymn is head back, claws up, then the lunge;
// the long note is a crouch, a leap (head back as he rises) and a stamp; the peal is claws up off the floor, then arms flung wide.
function cantorFrame(e){
  var st = e.state, t = e.t, s = e.sub, a = e.atk;
  if(st === 'rest') return 11;
  if(st === 'die') return t < 70 ? 10 : 11;
  if(st === 'struck') return 8;
  if(st === 'stagger') return 9;
  if(st === 'walk') return t < 22 ? ((e.stepN || 0) % 2 ? 3 : 2) : 0;
  if(st === 'turn') return t < 9 ? 1 : 0;
  if(st === 'intro') return t < 26 ? 0 : t < 56 ? 7 : 1;
  if(st === 'rage') return t < 20 ? 4 : 1;
  if(st === 'wind') return s === 'in' ? 7 : s === 'leap' ? (e.lift > CAN_LEAP.h * 0.75 || e.bt < CAN_BEAT[e.phase - 1] * 0.4 ? 7 : 4) : 4;
  if(st === 'commit') return a === 'hymn' ? 5 : 4;
  if(st === 'strike') return a === 'hymn' ? 6 : a === 'wave' ? 0 : 1;
  if(st === 'recover') return a === 'hymn' ? (t < 10 ? 6 : t < 22 ? 5 : 0) : a === 'peal' ? (t < 14 ? 1 : 0) : 0;
  if(st === 'stand') return ((e.beatN || 0) >> 1) % 2 ? 1 : 0;
  return ((e.anim * 60 / 26 + (e.ph || 0)) | 0) % 2;
}
// where he can be struck: the solid of him in the pose he is in
function cantorBox(e){
  var f = CD.f[cantorFrame(e)], k = CD.k, ax = e.x + e.w / 2, by = e.y + e.h - (e.lift || 0), x0 = f[6] * k, x1 = f[8] * k;
  if(e.dir > 0){ var q = -x1; x1 = -x0; x0 = q; }
  return { x: ax + x0, y: by + f[7] * k, w: x1 - x0, h: -f[7] * k };
}
// the hymn: what it covers on the frames it sounds
function cantorStrike(e){
  if(e.state !== 'strike' || e.atk !== 'hymn' || e.t < 1 || e.t > 8) return null;
  var ax = e.x + e.w / 2, by = e.y + e.h, rw = 210;
  return { x: e.dir > 0 ? ax + 8 : ax - 8 - rw, y: by - 150, w: rw, h: 150 };
}
function cantorMouth(e){ return [e.x + e.w / 2 + e.dir * 34, e.y + e.h - 62 - (e.lift || 0)]; }
// the next phrase: the verse in order, except that he will not sing the hymn across the room, and angry, he answers a climb with the peal
function cantorPhrase(e){
  var p2 = e.phase === 2, v = CAN_VERSE[p2 ? 1 : 0], slot = v[(e.pn || 0) % v.length], name = slot, R = cantorRoom(), ad = Math.abs(heroCX() - e.x - e.w / 2);
  // Vesper is up on a ledge: angry, the Cantor answers the climb with the peal, which reaches up there
  if(p2 && heroCY() < R.floor - 150 && hero.onGround) name = 'peal';
  // Vesper is out of the hymn's reach: the Cantor leaps to him first (once), and the line of the verse still owed comes next
  else if(/^(hymn|held|hymn2)$/.test(slot) && ad > 330 && !/^long/.test(e.song || '')) name = 'long';
  if(name === slot) e.pn = (e.pn || 0) + 1;
  e.song = name; e.q = CAN_SONG[name].slice(); e.armor = false; e.flinch = 0;
}
// start his time from this tick: the beat falls now, and the score picks the phrase up from its first chord
function cantorGrid(e){ e.grid = true; e.clk = 0; e.q = null; e.pn = e.pn || 0; e.clkId = (e.clkId || 0) + 1; e.beatN = 0; }
function cantorBeat(e){
  var k;
  e.pulse = 1; e.beatN = (e.clk / CAN_BEAT[e.phase - 1]) | 0;
  if(!e.q || !e.q.length) cantorPhrase(e);
  k = e.q.shift();
  if(e.state === 'stagger' || e.state === 'rage') return;          // the beat goes by without him
  cantorDo(e, k);
}
function cantorStart(e, atk){ e.atk = atk; e.state = 'wind'; e.n = (e.n || 0) + 1; e.dir = heroCX() > e.x + e.w / 2 ? 1 : -1; }
function cantorDo(e, k){
  var p2 = e.phase === 2, R = cantorRoom(), ax = e.x + e.w / 2, dx = heroCX() - ax, ad = Math.abs(dx), back = dx * e.dir < 0 && ad > 40, tx;
  // the middle of a song only goes on if the song is still going: struck out of it, he stands for that beat instead
  if(CAN_MID[k] && !(e.atk === CAN_MID[k] && /^(wind|commit|strike|recover)$/.test(e.state))) k = 'stand';
  if(k === 'rec' && e.state === 'recover'){ e.k = k; return; }
  e.k = k; e.t = 0;
  switch(k){
    case 'app': case 'stand':
      if(back){ e.state = 'turn'; break; }
      if(k === 'app' && ad > 190){ e.state = 'walk'; e.stepN = (e.stepN || 0) + 1; e.sx0 = ax; e.sx1 = ax + e.dir * Math.min(CAN_STEP[p2 ? 1 : 0], ad - 170); break; }
      e.state = 'stand'; break;
    case 'rec': e.state = 'recover'; break;                         // (a recovery already under way runs on: see above)
    case 'h-in': cantorStart(e, 'hymn'); e.sub = 'in'; sfx('ccall', 0); break;
    case 'h-quick': cantorStart(e, 'hymn'); e.sub = 'hold'; sfx('ccall', 0); break;
    case 'h-hold': e.state = 'wind'; e.sub = 'hold'; break;
    case 'HYMN': case 'ECHO': e.state = 'strike'; e.atk = 'hymn'; cantorSing(e); break;
    case 'l-crouch':
      cantorStart(e, 'wave'); e.sub = 'crouch'; sfx('ccall', 1);
      // where he means to come down: toward Vesper, but out of his reach (back away from him, if Vesper is already close)
      tx = heroCX() - (dx > 0 ? 1 : -1) * CAN_LEAP.keep; e.lx1 = clamp(clamp(tx, ax - CAN_LEAP.far, ax + CAN_LEAP.far), R.minAx, R.maxAx); break;
    case 'l-leap': e.state = 'wind'; e.sub = 'leap'; e.lx0 = ax; sfx('jump'); break;
    case 'LONG': e.state = 'strike'; cantorSing(e); break;
    case 'p-gather': cantorStart(e, 'peal'); e.sub = 'gather'; sfx('ccall', 2); break;
    case 'p-quick': cantorStart(e, 'peal'); e.sub = 'rise'; sfx('ccall', 2); break;
    case 'p-rise': e.state = 'wind'; e.sub = 'rise'; break;
    case 'PEAL': e.state = 'strike'; cantorSing(e); break;
  }
}
// for the tests: begin a song now (the beat falls on this tick)
function cantorSong(e, atk){
  var first = { hymn: ['h-in', 'h-hold', 'HYMN'], wave: ['l-crouch', 'l-leap', 'LONG'], peal: ['p-gather', 'p-rise', 'PEAL'] }[atk];
  e.ring = null; waves.length = 0; e.grid = true; e.clk = 0; e.clkId = (e.clkId || 0) + 1; e.flinch = 0; e.armor = false;
  e.q = first.concat(['rec', 'stand', 'stand', 'stand', 'stand']); if(e.state === 'stagger' || e.state === 'struck') e.state = 'stand'; cantorBeat(e); e.clk = 1;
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
  var h = hero, R = cantorRoom(), ax = e.x + e.w / 2, by = e.y + e.h, hx = heroCX(), hy = heroCY(), dx = hx - ax, ad = Math.abs(dx), p2 = e.phase === 2, B = CAN_BEAT[e.phase - 1], m, sb, hb, mv, inRoom, u, nx;
  e.t++; e.anim += 1 / 60; if(e.flash > 0) e.flash--; if(e.hitT > 0) e.hitT--; e.shown = lerp(e.shown, e.hp, 0.12); e.pulse = (e.pulse || 0) * 0.86;
  if(e.grip > 0 && ++e.gripT > 140) e.grip = Math.max(0, e.grip - 0.03);
  if(e.state === 'rest'){ if(G.cfight) cantorEnd(e); return; }
  if(e.state === 'die'){
    // he comes apart where he stands; the dust pours out of him, he goes down, and the lattice's light goes out of him
    e.lift = (e.lift || 0) * 0.8;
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
    e.phase = 2; e.state = 'rage'; e.t = 0; e.inv = true; e.flinch = 0; e.grip = 0; e.dir = dx > 0 ? 1 : -1; e.ring = null; sfx('tell', 1.4); B = CAN_BEAT[1];
  }
  // his time: on every beat, the next thing in the phrase
  if(e.grid){ e.bt = e.clk % B; if(e.bt === 0) cantorBeat(e); }
  nx = e.q && e.q[0];
  switch(e.state){
    case 'intro':
      e.dir = dx > 0 ? 1 : -1;
      if(e.t === 30){ sfx('hymn', 0); ring(ax, by - 80, 160, 'rgba(160,250,230,0.8)', 40); }
      if(e.t >= 80){ e.state = 'stand'; e.t = 0; cantorGrid(e); e.bt = 0; cantorBeat(e); }
      break;
    case 'walk':
      // a heavy step on the beat: he lurches forward, the foot comes down, he settles
      u = Math.min(1, e.t / 16); m = e.sx0 + (e.sx1 - e.sx0) * (1 - (1 - u) * (1 - u) * (1 - u)) - ax;
      if(e.t <= 16) moveBox(L, e, m, 0, false);
      if(e.t === 15){ dust(ax - e.dir * 10, by, 5, 0); dust(ax + e.dir * 22, by, 3, e.dir); sfx('step'); sfx('land', 0.4); shake(2, 0, 1); }
      break;
    case 'turn':
      // he only turns on a beat, and it takes him a moment: behind him is the place to be
      if(e.t === 9){ e.dir = -e.dir; dust(ax, by, 4, 0); sfx('step'); }
      break;
    case 'wind':
      m = cantorMouth(e); u = e.bt / B;
      if(e.sub === 'leap'){
        // up, a hang at the top, and down hard on the beat
        e.lift = CAN_LEAP.h * (u < 0.6 ? Math.sin(u / 0.6 * Math.PI / 2) : Math.cos((u - 0.6) / 0.4 * Math.PI / 2));
        moveBox(L, e, e.lx0 + (e.lx1 - e.lx0) * (u * u * (3 - 2 * u)) - ax, 0, false);
      }
      else if(e.sub === 'gather') e.lift = CAN_LIFT * 0.5 * Math.sin(u * Math.PI / 2);
      else if(e.sub === 'rise') e.lift = CAN_LIFT * (0.5 + 0.5 * Math.sin(u * Math.PI / 2));
      else if(e.sub === 'crouch') e.lift = 0;
      // the glint, the same moment before every blow: gold for what the ward can turn, red for what it cannot
      if(CAN_HIT[nx] && e.bt === B - 12 && e.atk !== 'wave') glint(m[0], m[1] - 20, e.atk === 'peal');
      if(e.atk !== 'wave' && e.t % 3 === 0){ var ga = rnd(0, 6.283), gd = rnd(50, 90), red = e.atk === 'peal'; part(m[0] + Math.cos(ga) * gd, m[1] + Math.sin(ga) * gd, -Math.cos(ga) * gd / 14, -Math.sin(ga) * gd / 14, 14, 2.4, red ? '#ff9aa8' : '#bfffee', 'glow', 0); }
      if(e.sub === 'crouch' && e.t % 4 === 0) dust(ax + rnd(-30, 30), by, 1, 0);
      // the last moment before the beat: he commits
      if(CAN_HIT[nx] && e.bt >= B - 8){ e.state = 'commit'; e.t = 0; }
      break;
    case 'commit':
      if(e.sub === 'leap'){ u = e.bt / B; e.lift = CAN_LEAP.h * Math.cos((u - 0.6) / 0.4 * Math.PI / 2); moveBox(L, e, e.lx0 + (e.lx1 - e.lx0) * (u * u * (3 - 2 * u)) - ax, 0, false); }
      break;
    case 'strike':
      if(e.atk === 'hymn'){ sb = cantorStrike(e); hb = heroHurt(); if(sb && overlap(sb, hb)){ if(h.dashT > 0) slipped(e); else hurtHero(1, ax, false, e); } }
      if(e.t >= 16){
        // the echo: he gathers again at once and sings it on the next beat, the same way
        if(nx === 'ECHO'){ e.state = 'wind'; e.sub = 'hold'; e.t = 0; }
        else { e.state = 'recover'; e.t = 0; }
      }
      break;
    case 'recover': case 'stand':
      e.lift = (e.lift || 0) * 0.86; if(e.lift < 0.5) e.lift = 0;
      break;
    case 'struck':
      e.lift = (e.lift || 0) * 0.8;
      if(e.t >= 16){ e.state = 'stand'; e.t = 0; }
      break;
    case 'stagger':
      e.vx = 0; e.lift = (e.lift || 0) * 0.8;
      if(e.t > 8 && e.openHp - e.hp >= 8){
        // the dust takes hold of him again all at once, and he throws Vesper off
        e.state = 'stand'; e.t = 0; e.grip = 0; e.flinch = 0; sfx('hymn', 0); shake(6, 0, 0); ring(ax, by - 80, 200, 'rgba(170,255,235,0.85)', 24);
        if(ad < 150 && !h.dead){ h.knockVX = (dx > 0 ? 1 : -1) * 6; h.vy = Math.min(h.vy, -3.5); }
      }
      else if(e.t >= 110){ e.state = 'stand'; e.t = 0; e.grip = 0; e.flinch = 0; }
      break;
    case 'rage':
      // he finds the note again: a great ring that throws Vesper off, then everything faster
      e.lift = (e.lift || 0) * 0.8;
      if(e.t === 20){ sfx('roar'); shake(10, 0, 0); ring(ax, by - 80, 320, 'rgba(170,255,235,0.9)', 40); ring(ax, by - 80, 180, 'rgba(255,255,255,0.8)', 26);
        if(ad < 260 && !h.dead){ h.knockVX = (dx > 0 ? 1 : -1) * 9; h.vy = Math.min(h.vy, -5); } toast('He finds the note again. Faster now.', 160); }
      if(e.t >= 70){ e.state = 'stand'; e.t = 0; e.inv = false; e.pn = 0; cantorGrid(e); e.bt = 0; cantorBeat(e); }
      break;
  }
  if(e.grid) e.clk++;
  // the peal spreads out from him on every side
  if(e.ring){
    var rg = e.ring; rg.t++; rg.r = 40 + rg.t * 9.5;
    var rd = dist(hx, hy, rg.x, rg.y);
    if(!rg.hit && Math.abs(rd - rg.r) < 20 && !h.dead){ if(h.dashT > 0) slipped(e); else if(hurtHero(1, rg.x, true, e)) rg.hit = true; }
    if(rg.r > CAN_PEAL_R) e.ring = null;
  }
  // his body is in the way: walking into him, Vesper is turned aside (a dash still goes through; under him in the air, Vesper passes)
  by = e.y + e.h - (e.lift || 0);
  if(h.dashT <= 0 && !h.dead && Math.abs(dx) < 30 && hy > by - 150 && hy < by + 10){ var push = (dx < 0 ? -1 : 1) * Math.min(3, (30 - Math.abs(dx)) * 0.35 + 0.6); moveBox(L, h, push, 0, false); }
  e.vy = Math.min(14, (e.vy || 0) + 0.55);
  mv = moveBox(L, e, (e.kvx || 0), 0, false); e.kvx = (e.kvx || 0) * 0.8;
  mv = moveBox(L, e, 0, e.vy, false); e.onGround = mv.hitY > 0; if(mv.hitY) e.vy = 0;
  ax = e.x + e.w / 2; if(ax < R.minAx){ e.x = R.minAx - e.w / 2; e.kvx = 0; } else if(ax > R.maxAx){ e.x = R.maxAx - e.w / 2; e.kvx = 0; }
}
// what he sings when the blow comes
function cantorSing(e){
  var m = cantorMouth(e), ax = e.x + e.w / 2, by = e.y + e.h, p2 = e.phase === 2, h = hero;
  if(e.atk === 'hymn'){ sfx('hymn', 1); shake(4, e.dir, 0); }
  else if(e.atk === 'wave'){
    // the bell comes down on the floor: whatever is right under him is struck, and the long note runs out along the ground
    e.lift = 0; sfx('hymn', 2); sfx('wave'); sfx('slam'); shake(9, 0, 1); dust(ax - 40, by, 10, -1); dust(ax + 40, by, 10, 1); ring(ax, by - 6, 90, 'rgba(170,255,235,0.8)', 16);
    if(!h.dead && Math.abs(heroCX() - ax) < 64 && heroCY() > by - 120) hurtHero(1, ax, false, e);
    waves.push({ x: ax + e.dir * 60, y: by, dir: e.dir, sp: p2 ? 6 : 5, life: 220, h: 48, cantor: true });
    if(p2) waves.push({ x: ax - e.dir * 60, y: by, dir: -e.dir, sp: 5, life: 220, h: 48, cantor: true });
  }
  else { sfx('hymn', 3); sfx('wave'); shake(6, 0, 0); e.ring = { x: ax, y: by - 80 - (e.lift || 0), r: 40, t: 0, hit: false }; }
}
function cantorHurt(e, open, kind){
  if(open || e.state === 'die' || e.state === 'rest') return;
  // he flinches twice (once, in his second voice); after that he sings straight through it: on the next beat, a quick song in place of
  // whatever was left of this phrase (close in on him when he is angry and it is mostly the peal, which no ward stops)
  if(/^(stand|walk|turn|recover|intro|struck)$/.test(e.state)){
    if(!e.armor && e.flinch < (e.phase === 2 ? 1 : 2)){ e.flinch++; e.state = 'struck'; e.t = 0; e.vx = 0; e.kvx = (heroCX() < e.x + e.w / 2 ? 1 : -1) * (kind === 'heavy' ? 3 : 1.5); }
    else if(!e.armor){
      e.armor = true; var q = e.q || [], close = Math.abs(heroCX() - e.x - e.w / 2) < 200;
      if(q.length >= 3 && !q.slice(0, 3).some(function(k){ return CAN_START[k] || CAN_MID[k]; })) q.splice(0, 3, e.phase === 2 && close ? 'p-quick' : 'h-quick', e.phase === 2 && close ? 'PEAL' : 'HYMN', 'rec');
    }
  }
}
function cantorBegin(e){
  G.cfight = true; if(G.regionT < 180) G.regionT = 180; setGate(L, 'cseal', false); sfx('gate'); e.state = 'intro'; e.t = 0; e.dir = heroCX() > e.x + e.w / 2 ? 1 : -1;
  banner('The Cantor', 'Keeper of the passage. The relay is singing through him.', 170);
}
function cantorDie(e){
  e.dying = true; e.state = 'die'; e.t = 0; e.vx = 0; e.kvx = 0; e.hp = 0; e.ring = null; e.guard = false; sfx('purge'); hitstop(8); addRes(1); dustPurge(e);
  waves = waves.filter(function(w){ return !w.cantor; });
  if(e.sid && !G.freed[e.sid]){ G.freed[e.sid] = 1; G.freedN++; writeSave(); }
}
function cantorEnd(e){
  G.cfight = false; setGate(L, 'cseal', true); G.freedShown = G.freedN; G.freedPulse = 70; sfx('freed');
  banner('The Cantor', 'He will not sing for the relay again. The Veil is yours to take.', 240);
}
// ---------- drawing him ----------
function drawCantor(e, t){
  if(!CANA) return;
  var i = cantorFrame(e), f = CD.f[i], k = CD.k, ax = e.x + e.w / 2, lift = e.lift || 0, by = e.y + e.h - lift, fx = e.dir > 0 ? -1 : 1, st = e.state, sx = 1, sy = 1, dxo = 0, lean = 0, w = 0, fr = 0,
    B = CAN_BEAT[(e.phase || 1) - 1], u = clamp((e.bt || 0) / B, 0, 1), q, R;
  // the whole of him moves with what he is doing: he settles on every beat, leans back to draw the breath, crouches, stretches into the leap, flattens on the stamp
  if(st === 'stand' || st === 'intro' || st === 'wait') sy = 1 + 0.012 * Math.sin(t * 1.9 + (e.ph || 0)) - 0.025 * (e.pulse || 0);
  if(st === 'walk'){ q = Math.min(1, e.t / 16); sy = 1 + 0.025 * Math.sin(q * Math.PI) - (e.t >= 15 && e.t < 22 ? 0.03 : 0); lean = 0.05 * Math.sin(q * Math.PI); }
  if(st === 'turn' && e.t < 9){ sx = 1 - 0.12 * Math.sin(e.t / 9 * Math.PI); }
  if(st === 'wind'){
    if(e.sub === 'in'){ lean = -0.07 * Math.sin(u * Math.PI / 2); sy = 1 + 0.03 * u; }
    else if(e.sub === 'hold'){ dxo = Math.sin(e.t * 2.1) * 1.8 * u; sy = 1.02 - 0.02 * u; lean = -0.03; }
    else if(e.sub === 'crouch'){ q = Math.sin(Math.min(1, u * 1.4) * Math.PI / 2); sy = 1 - 0.13 * q; sx = 1 + 0.06 * q; }
    else if(e.sub === 'leap'){ sy = u < 0.6 ? 1.07 : 1.04; sx = u < 0.6 ? 0.96 : 0.98; }
    else { dxo = Math.sin(e.t * 2.6) * 1.4 * u; sy = 1 + 0.03 * u; }
  }
  if(st === 'commit'){ if(e.atk === 'hymn'){ lean = 0.05; dxo = -fx * 3; } else if(e.atk === 'wave'){ sy = 1.09; sx = 0.95; } else { dxo = Math.sin(e.t * 3) * 2; sy = 1.04; } }
  if(st === 'strike'){ q = clamp(1 - e.t / 12, 0, 1);
    if(e.atk === 'hymn'){ lean = 0.07 * q; dxo = -fx * 12 * q; }
    else if(e.atk === 'wave'){ sy = 1 - 0.17 * q; sx = 1 + 0.11 * q; }
    else { sy = 1 + 0.07 * q; sx = 1 + 0.04 * q; } }
  if(st === 'struck') dxo = (e.kvx || 0) * 2;
  if(e.flash > 5) w = clamp((e.flash - 5) / 4, 0, 1) * 0.45;
  if(st === 'die') fr = clamp((e.t - 80) / 60, 0, 1); else if(st === 'rest') fr = 1;
  if(st === 'rest') sy = 1 + 0.01 * Math.sin(t * 1.2);
  // the warnings on the floor, under him: where the long note will run, and how far the peal will reach
  if(st === 'wind' || st === 'commit'){
    R = cantorRoom();
    if(e.atk === 'wave' && (e.sub === 'crouch' || e.sub === 'leap')){
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      [e.dir].concat(e.phase === 2 ? [-e.dir] : []).forEach(function(d){
        var x0 = ax + d * 50, x1 = d > 0 ? R.x1 : R.x0, run = (e.sub === 'crouch' ? Math.min(1, u * 1.3) : 1), xe = x0 + (x1 - x0) * run, g = ctx.createLinearGradient(x0, 0, x1, 0);
        g.addColorStop(0, 'rgba(160,255,232,0.75)'); g.addColorStop(1, 'rgba(160,255,232,0.05)'); ctx.fillStyle = g; ctx.fillRect(Math.min(x0, xe), e.y + e.h - 3, Math.abs(xe - x0), 3);
        for(var j = 0; j < 6; j++){ var px = x0 + d * (((t * 220 + j * 90) % 540)); if((px - xe) * d < 0) { ctx.fillStyle = 'rgba(210,255,245,0.5)'; ctx.fillRect(px - 8, e.y + e.h - 5, 16, 2); } }
      });
      ctx.restore();
    }
    if(e.atk === 'peal'){
      q = e.sub === 'gather' ? u * 0.5 : 0.5 + u * 0.5; if(st === 'commit') q = 1;
      ctx.save(); ctx.setLineDash([10, 9]); ctx.lineDashOffset = -t * 30; ctx.strokeStyle = 'rgba(255,110,130,' + (0.2 + 0.4 * q) + ')'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(ax, by - 80, CAN_PEAL_R, 0, 6.283); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
      glowAt('red', ax, by - 80, 60 + 60 * q, 0.2 + 0.35 * q);
    }
    if(e.atk === 'hymn' && (e.sub === 'hold' || st === 'commit')){
      // how far the hymn will carry, faint, growing to the blow
      var m0 = cantorMouth(e); q = st === 'commit' ? 1 : u;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(190,255,238,' + (0.05 + 0.1 * q) + ')';
      ctx.beginPath(); ctx.moveTo(m0[0], m0[1] - 14); ctx.lineTo(m0[0] + e.dir * 210, m0[1] - 70); ctx.lineTo(m0[0] + e.dir * 210, e.y + e.h); ctx.lineTo(m0[0], m0[1] + 30); ctx.closePath(); ctx.fill(); ctx.restore();
    }
  }
  // a shadow under him, smaller the higher he is
  q = 1 - Math.min(0.6, lift / 140);
  ctx.fillStyle = 'rgba(0,0,0,' + (0.32 * q) + ')'; ctx.beginPath(); ctx.ellipse(ax, e.y + e.h - 2, (i === 11 ? 90 : 52) * q, 7 * q, 0, 0, 6.283); ctx.fill();
  ctx.save(); ctx.translate(ax + dxo, by); ctx.rotate(lean * e.dir); ctx.scale(fx * k * sx, k * sy);
  var al = ctx.globalAlpha;
  if(fr < 0.99) ctx.drawImage(CANA, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]);
  if(fr > 0.01){ ctx.globalAlpha = al * fr; ctx.drawImage(CANF, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]); ctx.globalAlpha = al; }
  if(w > 0.01){ ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = w; ctx.drawImage(CANW, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]); }
  ctx.restore();
  if(st === 'rest' || st === 'die') return;
  // the bell's light: it beats in time with him, gathers on the wind-up (red for the peal), and is spent on the blow
  var m = cantorMouth(e), ch = st === 'wind' ? (e.sub === 'in' ? u * 0.5 : 0.5 + u * 0.5) : st === 'commit' ? 1 : st === 'rage' ? 1 : 0, sp = st === 'strike' ? Math.max(0, 1 - e.t / 14) : 0, pu = e.pulse || 0;
  glowAt(e.atk === 'peal' && (st === 'wind' || st === 'commit') ? 'red' : 'teal', ax, by - 40, 70 + ch * 120 + sp * 140 + pu * 40, 0.25 + ch * 0.45 + sp * 0.5 + pu * 0.2); if(ch + sp > 0.1) addLight(ax, by - 60, 200 * Math.max(ch, sp), 0.7);
  if(st === 'stagger') glowAt('gold', ax, by - 170, 60, 0.4);
  // the hymn: arcs of sound going out ahead of him
  if(st === 'strike' && e.atk === 'hymn'){
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    if(e.t < 9){ var sb = { x: e.dir > 0 ? ax + 8 : ax - 218, w: 210 }, cg = ctx.createLinearGradient(e.dir > 0 ? sb.x : sb.x + sb.w, 0, e.dir > 0 ? sb.x + sb.w : sb.x, 0), ca = 0.38 * (1 - e.t / 9);
      cg.addColorStop(0, 'rgba(190,255,238,' + ca + ')'); cg.addColorStop(1, 'rgba(190,255,238,0)'); ctx.fillStyle = cg;
      ctx.beginPath(); ctx.moveTo(m[0], m[1] - 14); ctx.lineTo(m[0] + e.dir * 210, m[1] - 70); ctx.lineTo(m[0] + e.dir * 210, by); ctx.lineTo(m[0], m[1] + 30); ctx.closePath(); ctx.fill(); }
    for(var a = 0; a < 4; a++){ var qq = e.t - a * 2.5; if(qq < 0 || qq > 12) continue; var rr = 24 + qq * 17, al2 = 1 - qq / 12;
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
