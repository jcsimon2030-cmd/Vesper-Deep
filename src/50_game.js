// ================= GAME: state, hero combat, puzzles, pickups, saving =================
var SAVE_KEY = 'vesper-deep-v1', LEGACY_SAVE_KEY = 'hollow-choir-v1';
var saveIssue = '', saveReadBlocked = false, legacySaveForMigration = null;
// which telling of the story a save was made under: from an older one, the camp greets him afresh and says its new lines from the start
var TALE = 2;
// Touch controls use the original migration; game saves wait for a validated restore.
function carryOver(to, from){ try{ var v = localStorage.getItem(from); if(v != null && localStorage.getItem(to) == null) localStorage.setItem(to, v); if(v != null) localStorage.removeItem(from); }catch(e){} }
var boss = null, items = [], mural = null, tones = [];
var FLOOR_Y = 59 * T, ARENA = { x0: 127 * T, x1: 153 * T, y0: 48 * T, cx: 140 * T };

function part(x, y, vx, vy, life, size, color, kind, grav){
  if(parts.length > 520) parts.shift();
  parts.push({ x: x, y: y, vx: vx, vy: vy, life: life, max: life, size: size, color: color, kind: kind || 'spark', grav: grav == null ? 0.25 : grav, rot: Math.random() * 6.28, vr: rnd(-0.3, 0.3) });
}
function burst(x, y, n, color, sp, kind, life, size, grav){
  for(var i = 0; i < n; i++){ var a = Math.random() * 6.283, s = sp * (0.35 + Math.random() * 0.65); part(x, y, Math.cos(a) * s, Math.sin(a) * s - (kind === 'shard' ? 1.5 : 0), life * (0.6 + Math.random() * 0.4), size * (0.6 + Math.random() * 0.6), color, kind, grav); }
}
function ring(x, y, r, color, life){ parts.push({ x: x, y: y, vx: 0, vy: 0, life: life || 22, max: life || 22, size: r, color: color, kind: 'ring', grav: 0, rot: 0, vr: 0 }); }
function dust(x, y, n, dir){ for(var i = 0; i < n; i++) part(x + rnd(-8, 8), y - rnd(0, 4), (dir || 0) * rnd(0.3, 1.6) + rnd(-0.8, 0.8), -rnd(0.2, 1.2), rnd(18, 34), rnd(4, 9), 'rgba(190,215,225,0.5)', 'dust', -0.01); }

// ---------- save ----------
var ERASED_SAVE = '{"v":1,"reset":true}';
function validSaveShape(save){
  function object(v){ return v !== null && typeof v === 'object' && !Array.isArray(v); }
  function nonnegative(n){ return Number.isFinite(n) && n >= 0; }
  function bits(n){ return n === 0 || n === 1 || n === false || n === true; }
  if(!object(save) || save.v !== 1) return false;
  if(save.way != null && typeof save.way !== 'string') return false;
  if(save.shards != null && (typeof save.shards !== 'string' || /[^01]/.test(save.shards))) return false;
  if(save.cracks != null && (!Array.isArray(save.cracks) || !save.cracks.every(function(n){ return Number.isSafeInteger(n) && n >= 0; }))) return false;
  if(save.ex != null && (!Array.isArray(save.ex) || !save.ex.every(bits))) return false;
  return ['elixirs','gates','lore','freed','birds','maps','finds','met','heard'].every(function(k){ return save[k] == null || object(save[k]); })
    && ['time','hits','deaths','res','spent','cape'].every(function(k){ return save[k] == null || nonnegative(save[k]); })
    && ['veil','bossDead','won','morrow','rue'].every(function(k){ return save[k] == null || bits(save[k]); });
}
function loadSave(){
  legacySaveForMigration = null;
  try{
    var raw = localStorage.getItem(SAVE_KEY), fromLegacy = raw == null;
    if(fromLegacy) raw = localStorage.getItem(LEGACY_SAVE_KEY);
    var save = raw == null || (!fromLegacy && raw === ERASED_SAVE) ? null : JSON.parse(raw);
    if(raw != null && (fromLegacy || raw !== ERASED_SAVE) && !validSaveShape(save)) throw new Error('Unrecognized save');
    if(fromLegacy && save) legacySaveForMigration = raw;
    saveReadBlocked = false; saveIssue = '';
    return save;
  }catch(e){ saveReadBlocked = true; saveIssue = 'read'; return null; }
}
function restoreSavedRun(){
  var save = loadSave();
  if(save){
    try{ newGame(save); }
    catch(e){ saveReadBlocked = true; saveIssue = 'read'; save = null; }
  }
  if(!save) newGame(null);
  hasSave = !!save;
  if(save && legacySaveForMigration != null){
    var raw = legacySaveForMigration;
    // The older bytes are valuable until a validated run was restored and
    // an exact copy has been confirmed. If a current save exists, leave both.
    try{
      if(localStorage.getItem(SAVE_KEY) == null && localStorage.getItem(LEGACY_SAVE_KEY) === raw){
        localStorage.setItem(SAVE_KEY, raw);
        if(localStorage.getItem(SAVE_KEY) === raw && localStorage.getItem(LEGACY_SAVE_KEY) === raw) localStorage.removeItem(LEGACY_SAVE_KEY);
      }
    }catch(e){}
  }
  legacySaveForMigration = null;
}
function writeSave(){
  if(saveReadBlocked) return false;
  try{
    var sh = ''; for(var i = 0; i < G.gotShard.length; i++) sh += G.gotShard[i] ? '1' : '0';
    var gates = {}; for(var k in L.gates) if(L.gates[k].perm) gates[k] = 1;
    localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 1, tale: TALE, way: G.way, veil: hero.veil, elixirs: G.elixirs, shards: sh, gates: gates, cracks: G.cracks, bossDead: G.bossDead, won: G.won,
      time: G.time, hits: G.hits, deaths: G.deaths, res: hero.res, lore: G.loreSeen, freed: G.freed, birds: G.birds, morrow: G.morrow ? 1 : 0, spent: G.spent || 0, cape: G.cape || 0, maps: G.maps || {}, rue: G.rue ? 1 : 0, finds: G.finds || {}, met: G.met || {}, heard: G.heard || {}, ways: G.ways || {}, mem: G.mem || {}, ex: Array.prototype.slice.call(explored) }));
    hasSave = true; saveIssue = ''; return true;
  }catch(e){ saveIssue = 'write'; return false; }
}
function wipeSave(){
  try{
    if(localStorage.getItem(LEGACY_SAVE_KEY) == null) localStorage.removeItem(SAVE_KEY);
    else{
      // Clear both logical slots with one authoritative write. If that fails,
      // neither save changes. An interrupted cleanup cannot revive the older one.
      localStorage.setItem(SAVE_KEY, ERASED_SAVE);
      try{ localStorage.removeItem(LEGACY_SAVE_KEY); localStorage.removeItem(SAVE_KEY); }catch(e){}
    }
    hasSave = false; saveReadBlocked = false; saveIssue = '';
    return true;
  }catch(e){ return false; }
}

function newGame(save){
  L = buildLevel();
  enemies = []; shots = []; parts = []; waves = []; rocks = []; ghosts = [];
  G.gotShard = new Uint8Array(L.shards.length); G.freed = {}; G.freedN = 0; G.birds = {}; G.birdsN = 0; G.elixirs = {}; G.cracks = []; G.loreSeen = {}; G.way = 'hollow'; G.morrow = 0; G.spent = 0; G.cape = 0; G.maps = {}; G.rue = 0; G.finds = {}; G.met = {}; G.heard = {}; G.ways = { hollow: 1 }; G.mem = {}; G.scene = null; G.fresh = !save;
  G.time = 0; G.hits = 0; G.deaths = 0; G.bossDead = false; G.fight = false; G.cfight = false; G.sealOpen = false; G.won = false; G.shardCount = 0; G.freeze = 0; G.seq = 0;
  explored = new Uint8Array(Math.ceil(L.W / 4) * Math.ceil(L.H / 4));
  hero = makeHero(L.spawn.px, L.spawn.py);
  var h = hero;
  h.hp = 5; h.maxHp = 5; h.res = 3; h.resMax = 6; h.invuln = 0; h.flash = 0; h.atk = null; h.comboN = 0; h.comboT = 0; h.atkBuf = 0; h.heavyBuf = 0;
  h.focusT = 0; h.guardT = 0; h.gbreak = 0; h.ward = WARD_MAX; h.wardT = 0; h.passT = 0; h.safeX = h.x; h.safeY = h.y; h.dead = false; h.runPhase = 0; h.landT = 0; h.idleT = 0; h.wallT = 0; h.stepT = 0;
  h.hairX = 0; h.hairY = 0; h.cape = null; h.ox = h.x; h.oy = h.y; h.blockT = 0; h.djT = 0; h.djDir = 1;
  if(save){
    G.way = save.way || 'hollow'; h.veil = !!save.veil; G.elixirs = save.elixirs || {}; G.cracks = save.cracks || []; G.bossDead = !!save.bossDead; G.won = G.bossDead && !!save.won;
    G.time = save.time || 0; G.hits = save.hits || 0; G.deaths = save.deaths || 0; G.loreSeen = save.lore || {}; G.morrow = save.morrow ? 1 : 0; G.spent = save.spent || 0; G.cape = save.cape || 0; G.maps = save.maps || {}; G.rue = save.rue ? 1 : 0; G.finds = save.finds || {}; G.met = save.tale === TALE && save.met || {}; G.heard = save.tale === TALE && save.heard || {}; G.ways = save.ways || {}; G.ways.hollow = 1; G.ways[G.way] = 1; G.mem = save.mem || {}; G.freed = save.freed || {}; G.freedN = Object.keys(G.freed).length; G.birds = save.birds || {}; G.birdsN = Object.keys(G.birds).length; h.res = save.res != null ? save.res : 3;
    if(save.shards) for(var i = 0; i < G.gotShard.length; i++) if(save.shards.charAt(i) === '1'){ G.gotShard[i] = 1; G.shardCount++; }
    G.cracks.forEach(function(ix){ if(L.grid[ix] === CRACK) L.grid[ix] = AIR; });
    for(var k in (save.gates || {})) if(L.gates[k]){ setGate(L, k, true); L.gates[k].perm = true; }
    if(save.ex && save.ex.length === explored.length) explored.set(save.ex);
    G.sealOpen = !!(save.gates && save.gates.seal);
    if(G.bossDead){ sovCreditBirds(); setGate(L, 'seal', true); setGate(L, 'exit', true); }
  }
  h.resMax = 6 + Object.keys(G.elixirs).length; h.ward = wardMax();
  items = L.ents.filter(function(e){ return ['npc', 'lore', 'way', 'elixir', 'relic', 'bell', 'tone', 'mural', 'lever', 'bulb', 'exit'].indexOf(e.type) >= 0; });
  items.forEach(function(e){ e.ph = h2(e.c, e.r, 1) * 6.28; e.hitT = 0; e.got = false; if(e.type === 'elixir' && G.elixirs[e.id]) e.got = true; if(e.type === 'relic' && h.veil) e.got = true; if(e.type === 'lever' && L.gates[e.opens].open) e.pulled = true; });
  mural = items.filter(function(e){ return e.type === 'mural'; })[0]; tones = items.filter(function(e){ return e.type === 'tone'; });
  mural.cueT = 0; mural.lit = -1; mural.solved = L.gates.sq.open;
  placeAtWay(G.way); morrowNew();
  spawnEnemies();
  var ws = L.ents.filter(function(e){ return e.type === 'way' && e.id === G.way; })[0];
  if(ws && ws.after === 'cantor' && !cantorDone()){ G.way = ws.back; placeAtWay(G.way); }   // a save made in his room while he still sang
  cam.x = clamp(h.x - VIEW_W / 2, 0, L.pxW - VIEW_W); cam.y = clamp(h.y - VIEW_H * 0.6, 0, L.pxH - VIEW_H);
  G.region = null; G.banner = null; G.toast = null; G.lore = null;
  if(typeof worldChanged === 'function') worldChanged();
}
function placeAtWay(id){
  var w = L.ents.filter(function(e){ return e.type === 'way' && e.id === id; })[0] || L.ents.filter(function(e){ return e.type === 'way'; })[0];
  hero.x = w.px + 40 - PW / 2; hero.y = w.py - PH; hero.vx = hero.vy = 0; hero.ox = hero.x; hero.oy = hero.y; hero.safeX = hero.x; hero.safeY = hero.y; hero.cape = null; hero.onGround = true;
}
function spawnEnemies(){
  enemies = []; shots = []; waves = []; rocks = []; thorns = []; dustReset(); flown = []; G.cfight = false; setGate(L, 'cseal', true); G.tunedN = 0; G.freedShown = G.freedN; G.freedPulse = 0; G.birdTot = SOV_CAGES.length; G.birdsShown = G.birdsN; G.birdsPulse = 0;
  var thornN = 0;
  L.ents.forEach(function(e){
    var o = null;
    if(e.type === 'slime'){ var b = e.big, room = true; for(var hc = -1; hc <= 1; hc++) for(var hr = 1; hr <= 2; hr++) if(solidAt(L, Math.floor(e.px / T) + hc, Math.floor((e.py - 4) / T) - hr)) room = false;
      o = { type: 'slime', w: room ? (b ? 40 : 36) : (b ? 50 : 34), h: room ? (b ? 120 : 104) : (b ? 36 : 26), hp: b ? 5 : 3, big: !!b, tall: room, state: 'patrol', dir: h2(e.c, e.r, 2) > 0.5 ? 1 : -1 }; o.x = e.px - o.w / 2; o.y = e.py - o.h;
      // every second standing Tender is a thorn Tender: violet, and it plants thorns from range; the pale ones close in and lunge first
      if(room && !b){ o.thorn = (thornN++ % 2) === 1; if(!o.thorn) o.snareCD = 240; } }
    if(e.type === 'cantor') o = cantorMake(e);
    if(e.type === 'swarm') o = swarmMake(e);
    if(e.type === 'shrieker'){ o = { type: 'shrieker', w: 34, h: 24, hp: 2, state: 'hang', cool: 0 }; o.x = e.px - 17; o.y = e.py + 2; o.hx = o.x; o.hy = o.y; birdPlace(o, e); }
    if(e.type === 'sentinel'){ o = { type: 'sentinel', w: 76, h: 110, hp: 7, state: 'idle', dir: -1, guard: true }; o.x = e.px - 38; o.y = e.py - 110; }
    if(e.type === 'spitter'){ o = { type: 'spitter', w: 34, h: 30, hp: 2, state: 'idle', cool: 40, dir: 1 }; o.x = e.px - 17; o.y = e.py;
      var gc = Math.floor(e.px / T), gr0 = Math.floor(e.py / T) + 2; for(var gr = gr0; gr < gr0 + 9; gr++){ var gv = tileAt(L, gc, gr); if(gv === SPIKE) break; if(isSolidV(L, gv) || gv === LEDGE){ o.ground = true; o.h = 90; o.w = 40; o.hp = 3; o.x = e.px - 20; o.y = gr * T - 90; break; } }
      if(!o.ground) birdPlace(o, e); }
    if(!o) return;
    // the ones with someone in them are counted, and the ones already let go do not come back
    o.sid = e.c + '_' + e.r; if(o.type === 'cantor') L.cantorSid = o.sid;
    // the Cantor, once let go, stays where he lay
    if(painted(o)){ G.tunedN++; if(G.freed[o.sid]){ if(o.type !== 'cantor') return; o.dying = true; o.state = 'rest'; } }
    if(o.bird){ G.birdTot++; if(G.birds[o.sid]) return; }
    // never start inside the rock: a figure too tall for its alcove stoops to fit
    while(o.h > 40 && (o.type !== 'spitter' || o.ground) && boxInSolid(L, o)){ o.h -= 6; o.y += 6; o.stoop = (o.stoop || 0) + 6; }
    o.vx = 0; o.vy = 0; o.t = 0; o.flash = 0; o.dead = false; o.kvx = 0; o.ph = h2(e.c, e.r, 5) * 6.28; o.maxHp = o.hp; o.onGround = false; o.anim = 0;
    enemies.push(o);
  });
  boss = { type: 'boss', x: ARENA.cx, y: ARENA.y0 + 70, w: 120, h: 76, hp: 44, maxHp: 44, phase: 1, state: 'sleep', t: 0, flash: 0, inv: false, pat: 0, dir: 1, wing: 0, glow: 0, dead: G.bossDead, second: false, shown: 44 };
  G.fight = false;
  if(!G.bossDead){ setGate(L, 'exit', false); setGate(L, 'seal', G.sealOpen); }
}

// ---------- hurting and healing the hero ----------
// The ward. Raised in the last moments before a blow lands (PARRY_T ticks) it turns the blow back and breaks the grip of whatever struck: that one is open, and
// one clean note lets it go. Held, it stops light blows from the front, and each one it stops costs a facet of it (WARD_MAX); the last facet goes with the blow
// it stops, and the ward is down until one grows back. A heavy blow goes through a held ward and breaks it outright.
var WARD_MAX = 3, PARRY_T = 12;
// Nell's work on the cape: a fourth facet, then a ward that knits back sooner
function wardMax(){ return WARD_MAX + (G.cape >= 1 ? 1 : 0); }
function wardRegen(){ return hero.guardT > 0 ? (G.cape >= 2 ? 104 : 150) : (G.cape >= 2 ? 56 : 84); }
function wardBreak(gx, gy){
  var h = hero; h.ward = 0; h.wardT = 0; h.gbreak = 50; h.guardT = 0;
  ring(gx, gy, 64, 'rgba(255,90,110,0.9)', 18); burst(gx, gy, 14, '#ff5a6e', 6, 'shard', 30, 5); sfx('gbreak'); shake(6, -h.face, 0);
  toastOnce('wardbreak', 'The ward is broken. It grows back a facet at a time: turn blows at the last moment, or dash through them.');
}
function hurtHero(dmg, fromX, noKnock, src){
  var h = hero;
  if(h.dead || h.invuln > 0 || h.dashT > 0 || G.freeze > 0) return false;
  if(h.guardT > 0 && !noKnock && (fromX - (h.x + h.w / 2)) * h.face >= -8){
    var gx = h.x + h.w / 2 + h.face * 30, gy = h.y + 22;
    if(h.guardT <= PARRY_T){
      // parry: a ward raised at the last moment turns the blow back, and breaks the grip of the dust in whatever threw it
      h.invuln = 30; hitstop(9); shake(6, h.face, 0); addRes(1); sfx('parry'); G.flash = Math.max(G.flash, 0.3); G.parries = (G.parries || 0) + 1; h.ward = Math.min(wardMax(), h.ward + 1); h.wardT = 0; h.parryT = 16;
      ring(gx, gy, 70, 'rgba(255,236,190,0.95)', 20); ring(gx, gy, 34, 'rgba(255,255,255,0.95)', 12); burst(gx, gy, 16, '#ffe9b0', 6, 'spark', 22, 3); part(gx, gy, 0, 0, 10, 70, '#fff6dc', 'star', 0);
      if(src === boss) bossParried(); else if(src && src.type === 'cantor') cantorParried(src); else if(src && !src.dead && !src.dying && src.type) gripBreak(src, true);
      toastOnce('parry', 'Turned. Its grip is broken: strike now, and one clean note lets it go.');
      return 'parry';
    }
    if(dmg < 2){
      h.invuln = 18; h.knockVX = -h.face * 3.6; hitstop(3); burst(gx, gy, 8, '#ff9ab0', 4, 'spark', 16, 3); G.blocks = (G.blocks || 0) + 1; h.wardT = 0;
      if(--h.ward <= 0) wardBreak(gx, gy); else sfx('block');
      return 'guard';
    }
    // a heavy blow breaks the ward outright, but the ward eats half of it
    dmg = 1; wardBreak(gx, gy);
  }
  if(!noKnock && morrowGuard(fromX)) return 'shelter';
  h.guardT = 0;
  h.hp -= dmg; G.hits++; h.invuln = 80; h.flash = 10; h.atk = null; h.plunge = false; h.focusT = 0; h.root = 0;
  if(!noKnock){ h.knockVX = (h.x + h.w / 2 < fromX ? -1 : 1) * 7; h.vy = -6.5; h.lock = 12; h.dashT = 0; }
  hitstop(6); shake(9, h.knockVX > 0 ? 1 : -1, 0); G.vign = 1; sfx('hurt');
  burst(h.x + h.w / 2, h.y + h.h / 2, 12, '#ff5a6e', 5, 'shard', 30, 5);
  if(h.hp <= 0){ h.hp = 0; h.dead = true; G.deadT = 0; G.deaths++; sfx('death'); burst(h.x + h.w / 2, h.y + h.h / 2, 40, '#c9a0ff', 7, 'shard', 60, 6); }
  return true;
}
function respawn(){
  hero.dead = false; hero.hp = hero.maxHp; hero.invuln = 90; hero.plunge = false; hero.atk = null; hero.lock = 0; hero.knockVX = 0;
  placeAtWay(G.way); spawnEnemies(); morrowHome(); G.fade = 1;
  cam.x = clamp(hero.x - VIEW_W / 2, 0, L.pxW - VIEW_W); cam.y = clamp(hero.y - VIEW_H * 0.6, 0, L.pxH - VIEW_H);
}
function addRes(v){ hero.res = Math.min(hero.resMax, hero.res + v); }

// ---------- the hammer ----------
function heroCX(){ return hero.x + hero.w / 2; }
function heroCY(){ return hero.y + hero.h / 2; }
// Where he can be hurt: the body and the mask (the box that meets the world stops at his shoulders so he still fits the old passages).
function heroHurt(){ var h = hero; return { x: h.x - 2, y: h.y - 18, w: h.w + 4, h: h.h + 18 }; }
// Where a strike lands. Every hammer blow is the ring sector its head actually sweeps (the same arc the white blade is drawn on), so what the swing passes through is what it hits.
// Returns { box, sec } : box bounds the whole shape; sec (if any) = { cx, cy, r0, r1, a0, a1, face } in radians, 0 = ahead, -90 deg = up.
var HAM_R0 = 18, HAM_R1 = 100, HAM_PAD = 0.34;
function secBox(s){
  var lo = Math.min(s.a0, s.a1), hi = Math.max(s.a0, s.a1), n = Math.max(2, Math.ceil((hi - lo) / 0.2)), x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for(var i = 0; i <= n; i++){ var th = lo + (hi - lo) * i / n, c = Math.cos(th) * s.face, sn = Math.sin(th);
    for(var k = 0; k < 2; k++){ var r = k ? s.r1 : s.r0, x = s.cx + c * r, y = s.cy + sn * r; if(x < x0) x0 = x; if(x > x1) x1 = x; if(y < y0) y0 = y; if(y > y1) y1 = y; } }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}
function secHits(s, b){
  var lo = Math.min(s.a0, s.a1), hi = Math.max(s.a0, s.a1), n = Math.max(2, Math.ceil((hi - lo) / 0.13)), m = Math.ceil((s.r1 - s.r0) / 11);
  for(var i = 0; i <= n; i++){ var th = lo + (hi - lo) * i / n, c = Math.cos(th) * s.face, sn = Math.sin(th);
    for(var k = 0; k <= m; k++){ var r = s.r0 + (s.r1 - s.r0) * k / m, x = s.cx + c * r, y = s.cy + sn * r; if(x >= b.x - 4 && x <= b.x + b.w + 4 && y >= b.y - 4 && y <= b.y + b.h + 4) return true; } }
  return false;
}
function shapeHits(sh, b){ return overlap(sh.box, b) && (!sh.sec || secHits(sh.sec, b)); }
function atkShape(){
  var h = hero, a = h.atk; if(!a) return null;
  var cx = heroCX(), feet = h.y + h.h, fc = a.face || h.face, f, s;
  if(a.kind === 'light'){
    if(a.dirn === 'fwd' && a.n === 0){
      // the crystal fist: a straight punch at chest height, as long as the red streak
      if(a.t < a.a0 || a.t > a.a1 + 1) return null;
      return { box: fc > 0 ? { x: cx + 2, y: feet - 70, w: 88, h: 56 } : { x: cx - 90, y: feet - 70, w: 88, h: 56 } };
    }
    f = heroFrame(h, G.t);
    if(f.s === 'gpose'){
      // the ground finisher: the whole overhead arc on the frames it comes down
      if(a.t < a.a0 || a.t > a.a1) return null;
      s = { cx: cx + fc * ((f.ox || 0) + 4), cy: feet - 44, r0: HAM_R0, r1: HAM_R1, a0: -2.45 - 0.1, a1: 0.56 + 0.12, face: fc };
    } else {
      if(a.t < 2 || a.t > a.a1 + 1 || !f.ham) return null;
      var A1 = swingAng(a, a.t), A0 = swingAng(a, Math.max(1, a.t - 3)); if(a.dirn === 'up'){ A1 = Math.max(A1, UPEND); A0 = Math.max(A0, UPEND); }
      A0 *= D2R; A1 *= D2R;
      s = { cx: cx + fc * ((f.ox || 0) + f.ham[0]), cy: feet + f.ham[1], r0: HAM_R0, r1: HAM_R1, a0: Math.min(A0, A1) - HAM_PAD, a1: Math.max(A0, A1) + HAM_PAD, face: fc };
    }
    return { box: secBox(s), sec: s };
  }
  if(a.kind === 'plunge' && h.plunge){
    // the plunge: the head hangs straight down under him
    f = heroFrame(h, G.t); if(!f.ham) return null;
    s = { cx: cx + fc * ((f.ox || 0) + f.ham[0]), cy: feet + f.ham[1], r0: 26, r1: HAM_R1 + 2, a0: 1.5708 + f.ham[2] - 0.42, a1: 1.5708 + f.ham[2] + 0.42, face: fc };
    return { box: secBox(s), sec: s };
  }
  return null;
}
function atkBox(){ var s = atkShape(); return s ? s.box : null; }
function breakCracks(x, y, rad){
  var c0 = Math.floor((x - rad) / T), c1 = Math.floor((x + rad) / T), r0 = Math.floor((y - rad) / T), r1 = Math.floor((y + rad) / T), found = [], c, r;
  for(r = r0; r <= r1; r++) for(c = c0; c <= c1; c++) if(tileAt(L, c, r) === CRACK && dist((c + 0.5) * T, (r + 0.5) * T, x, y) < rad + 24) found.push([c, r]);
  if(!found.length) return false;
  // the whole weak seam goes together
  var seen = {}, q = found.slice();
  while(q.length){
    var p = q.pop(), k = p[0] + ',' + p[1]; if(seen[k]) continue; seen[k] = 1;
    if(tileAt(L, p[0], p[1]) !== CRACK) continue;
    L.grid[p[1] * L.W + p[0]] = AIR; G.cracks.push(p[1] * L.W + p[0]);
    burst((p[0] + 0.5) * T, (p[1] + 0.5) * T, 10, '#8fa6b4', 6, 'rock', 50, 9, 0.4); burst((p[0] + 0.5) * T, (p[1] + 0.5) * T, 5, '#ffd58a', 4, 'spark', 30, 3);
    q.push([p[0] + 1, p[1]], [p[0] - 1, p[1]], [p[0], p[1] + 1], [p[0], p[1] - 1]);
  }
  sfx('crack'); shake(12, 0, 1); worldChanged(); toast('The weak stone gives way');
  return true;
}
function doSlam(x, y, face){
  sfx('slam'); hitstop(4); shake(11, 0, 1);
  ring(x, y - 4, 120, 'rgba(255,120,140,0.9)', 26); ring(x, y - 4, 70, 'rgba(210,160,255,0.8)', 18);
  burst(x, y - 6, 14, '#9fb4c2', 6, 'rock', 46, 7, 0.45); burst(x, y - 8, 16, '#ff7088', 7, 'spark', 26, 4); dust(x, y, 10, 0);
  waves.push({ x: x, y: y, dir: 1, sp: 7, life: 14, h: 26, mine: true }, { x: x, y: y, dir: -1, sp: 7, life: 14, h: 26, mine: true });
  var box = { x: x - 110, y: y - 84, w: 220, h: 100 }, any = false;
  if(G.boxes) G.dbgBox = { b: box, t: 8 };
  enemies.forEach(function(e){ if(!e.dead && !e.dying && overlap(box, foeBox(e))){ if(hitEnemy(e, 3, 'heavy', heroCX()) === 'hit') any = true; } });
  if(boss && G.fight && overlap(box, bossBox())){ if(hitEnemy(boss, 3, 'heavy', heroCX()) === 'hit') any = true; }
  if(any) addRes(0.75);
  rocks.forEach(function(r){ if(r.state === 'fall' && overlap(box, { x: r.x - 12, y: r.y, w: 24, h: 46 })) shatterRock(r, true); });
  items.forEach(function(e){ if(e.type === 'bell' && Math.abs(e.px - x) < 96 && Math.abs(e.py - y) < 90) ringBell(e, true); if(e.type === 'lever' && Math.abs(e.px - x) < 80 && Math.abs(e.py - y) < 80) pullLever(e); });
  breakCracks(x, y, 78);
}
function pogo(){
  var h = hero; h.vy = -11.2; h.bounceT = 18; h.airDash = true; h.airJump = 1; h.jumpCut = true; h.plunge = false;
  if(h.atk && h.atk.kind === 'plunge') h.atk = null;
}
function startLight(){
  var h = hero, dirn = held.up ? 'up' : (!h.onGround && held.down ? 'down' : 'fwd');
  var n = (h.comboT > 0 && dirn === 'fwd') ? (h.comboN + 1) % 3 : 0;
  if(h.atk && h.atk.kind === 'light' && dirn === 'fwd') n = (h.atk.n + 1) % 3;
  var d = (held.right ? 1 : 0) - (held.left ? 1 : 0); if(d && !h.wall) h.face = d;
  var jab = n === 0 && dirn === 'fwd';
  h.atk = { kind: 'light', dirn: dirn, n: n, t: 0, dur: n === 2 ? 24 : (jab ? 12 : 16), a0: n === 2 ? 6 : (jab ? 2 : 3), a1: n === 2 ? 12 : (jab ? 6 : 9), cancel: n === 2 ? 20 : (jab ? 7 : 10), hit: [], face: h.face, dmg: n === 2 ? 2 : 1, pogoed: false, air: !h.onGround };
  if(dirn === 'fwd'){ if(h.onGround) h.vx += h.face * (n === 2 ? 3 : (jab ? 2.6 : 1.8)); else if(n === 2) h.vy = Math.min(h.vy, -3.2); }
  h.atkBuf = 0; sfx('swing', n);
}
function startHeavy(){
  var h = hero; h.heavyBuf = 0;
  if(h.onGround){ h.atk = { kind: 'heavy', t: 0, dur: 52, face: h.face, hit: [] }; sfx('windup'); }
  else { h.atk = { kind: 'plunge', t: 0, dur: 999, face: h.face, hit: [] }; h.vy = -3.5; h.vx *= 0.4; h.dashT = 0; sfx('windup'); }
}
function hitThings(sh, a){
  var box = sh.box;
  var h = hero, cx = heroCX(), landed = false, pg = false, i, e;
  function once(o){ if(a.hit.indexOf(o) >= 0) return false; a.hit.push(o); return true; }
  var heavy = a.kind === 'plunge', dmg = heavy ? 3 : a.dmg;
  for(i = 0; i < enemies.length; i++){
    e = enemies[i]; if(e.dead || e.dying || !shapeHits(sh, foeBox(e)) || !once(e)) continue;
    var res = hitEnemy(e, dmg, heavy ? 'heavy' : (a.dirn === 'down' ? 'down' : (a.dirn === 'up' ? 'up' : 'fwd')), cx);
    if(res === 'hit'){ landed = true; if(a.dirn === 'down' || heavy) pg = true; }
    else if(res === 'block'){ h.knockVX = -a.face * 6; h.blockT = 14; sfx('block'); hitstop(3); burst(e.x + e.w / 2 + e.dir * 22, e.y + 30, 10, '#e8f6ff', 5, 'spark', 16, 3); toastOnce('guard', 'Its shield turns the blow. Strike its back, or break the guard with a heavy slam.'); }
  }
  if(boss && G.fight && !boss.dead && shapeHits(sh, bossBox()) && once(boss)){
    if(hitEnemy(boss, dmg, heavy ? 'heavy' : 'fwd', cx) === 'hit'){ landed = true; if(a.dirn === 'down' || heavy) pg = true; }
  }
  for(i = 0; i < shots.length; i++){
    var s = shots[i]; if(s.refl || s.dead) continue;
    if(shapeHits(sh, { x: s.x - s.r, y: s.y - s.r, w: s.r * 2, h: s.r * 2 })){
      s.refl = true; var ox = s.owner ? s.owner.x + s.owner.w / 2 : s.x - s.vx * 30, oy = s.owner ? s.owner.y + s.owner.h / 2 : s.y - s.vy * 30;
      if(s.owner === boss){ ox = boss.x; oy = boss.y; }
      var d = dist(ox, oy, s.x, s.y) || 1; s.vx = (ox - s.x) / d * 9; s.vy = (oy - s.y) / d * 9; s.life = 120;
      sfx('reflect'); hitstop(3); burst(s.x, s.y, 8, '#ffd0ff', 4, 'spark', 16, 3); landed = true; addRes(0.3);
    }
  }
  for(i = 0; i < rocks.length; i++){ var rk = rocks[i]; if(rk.state === 'fall' && !rk.dead && shapeHits(sh, { x: rk.x - 12, y: rk.y, w: 24, h: 46 })){ shatterRock(rk, true); landed = true; if(a.dirn === 'down') pg = true; } }
  for(i = 0; i < items.length; i++){
    e = items[i];
    var ib = { x: e.px - 16, y: e.py - 70, w: 32, h: 70 };
    if(e.type === 'bell' && shapeHits(sh, ib) && once(e)){ ringBell(e, heavy); landed = true; }
    else if(e.type === 'tone' && shapeHits(sh, ib) && once(e)){ strikeTone(e); landed = true; }
    else if(e.type === 'lever' && shapeHits(sh, ib) && once(e)){ pullLever(e); landed = true; }
    else if(e.type === 'bulb' && shapeHits(sh, { x: e.px - 20, y: e.py - 20, w: 40, h: 40 }) && once(e)){
      e.hitT = 20; sfx('note', (e.c + e.r) % 4); burst(e.px, e.py, 8, '#9ff3ff', 4, 'spark', 22, 3);
      if(a.dirn === 'down' || heavy) pg = true; landed = true;
    }
  }
  if((a.dirn === 'down') && !a.pogoed){
    var c0 = Math.floor(box.x / T), c1 = Math.floor((box.x + box.w) / T), rr = Math.floor((box.y + box.h) / T);
    for(var c = c0; c <= c1; c++) if(tileAt(L, c, rr) === SPIKE && box.y + box.h > rr * T + 14){ pg = true; burst((c + 0.5) * T, rr * T + 20, 6, '#ff8fc8', 4, 'spark', 16, 3); sfx('block'); break; }
  }
  if(pg && !a.pogoed){ a.pogoed = true; pogo(); }
  return landed;
}

// ---------- puzzles: bells, tone crystals, levers ----------
var toasted = {};
function toastOnce(key, text){ if(toasted[key]) return; toasted[key] = 1; toast(text, 300); }
function ringBell(e, heavy){
  if(e.hitT > 20) return;
  e.hitT = 40;
  burst(e.px, e.py - 44, 12, '#ffe9a8', 4, 'spark', 26, 3); ring(e.px, e.py - 44, 90, 'rgba(255,230,160,0.8)', 30);
  if(e.heavy && !heavy){ sfx('dull'); toast('The Great Bell barely stirs. It wants the whole weight of the hammer.'); return; }
  sfx('bell', e.tone);
  if(e.opens){
    var g = L.gates[e.opens];
    if(e.perm){ if(!g.open){ setGate(L, e.opens, true); g.perm = true; G.sealOpen = true; sfx('gate'); shake(8, 0, 1); banner('The Sanctum stands open', 'The Great Bell has been answered'); writeSave(); } }
    else { if(!g.open){ setGate(L, e.opens, true); sfx('gate'); } g.timer = e.dur; }
  }
  if(e.bridge){ var b = L.bridges[e.bridge]; if(!b.on) setBridge(L, e.bridge, true); b.timer = e.dur; }
}
function strikeTone(e){
  e.hitT = 30; burst(e.px, e.py - 40, 10, TONE_COL[e.idx], 4, 'spark', 26, 3); ring(e.px, e.py - 40, 70, TONE_COL[e.idx], 24);
  if(mural.solved){ sfx('note', e.idx); return; }
  sfx('note', e.idx);
  if(e.idx === mural.order[G.seq]){ G.seq++; if(G.seq >= mural.order.length){ mural.solved = true; G.seq = 0; setGate(L, mural.opens, true); L.gates[mural.opens].perm = true; sfx('solve'); sfx('gate'); shake(6, 0, 1); banner('The hymn is whole', 'A sealed shrine answers'); writeSave(); } }
  else { G.seq = e.idx === mural.order[0] ? 1 : 0; if(G.seq === 0){ sfx('dull'); mural.wrongT = 30; } }
}
var TONE_COL = ['#7fe7ff', '#c9a0ff', '#ffd27a', '#ff8fa8'];
function pullLever(e){
  if(e.pulled) return; e.pulled = true; e.hitT = 30;
  setGate(L, e.opens, true); L.gates[e.opens].perm = true; sfx('gate'); shake(6, 1, 0); banner('The well is unbarred', 'A way back to the Span lies open'); writeSave();
}

// ---------- one tick of the hero ----------
function heroTick(){
  var h = hero, ev = {}, frozen = h.dead || G.freeze > 0;
  h.ox = h.x; h.oy = h.y;
  if(h.invuln > 0) h.invuln--; if(h.flash > 0) h.flash--; if(h.comboT > 0) h.comboT--; if(h.atkBuf > 0) h.atkBuf--; if(h.heavyBuf > 0) h.heavyBuf--; if(h.blockT > 0) h.blockT--;
  if(take('attack')) h.atkBuf = 9; if(take('heavy')) h.heavyBuf = 9;
  var wantBurst = take('burst');
  var inp = { dir: (held.right ? 1 : 0) - (held.left ? 1 : 0), up: !!held.up, down: !!held.down, jump: !!(held.jump || held.jumpAlt), jumpP: false, dashP: false };
  var jp = take('jump'), ja = take('jumpAlt'), dp = take('dash');
  inp.jumpP = jp || ja; inp.dashP = dp;
  if(frozen){ inp = { dir: 0, up: false, down: false, jump: false, jumpP: false, dashP: false }; h.atkBuf = h.heavyBuf = 0; wantBurst = false; }
  clawTick(h, inp);
  // focus: kneel and trade resonance for a mended vessel
  var a = h.atk;
  if(!frozen && held.focus && h.onGround && !a && h.dashT <= 0 && h.res >= 3 && h.hp < h.maxHp){
    if(h.focusT === 0) sfx('focus');
    h.focusT++; h.root = 2; inp.jumpP = false; inp.dashP = false;
    if(h.focusT % 4 === 0) part(heroCX() + rnd(-30, 30), h.y + h.h - rnd(0, 50), 0, -rnd(0.5, 1.5), 30, 3, '#ff9ab0', 'glow', -0.02);
    if(h.focusT >= 54){ h.focusT = 0; h.res -= 3; h.hp++; sfx('heal'); ring(heroCX(), heroCY(), 80, 'rgba(255,150,170,0.9)', 26); burst(heroCX(), heroCY(), 16, '#ff9ab0', 4, 'glow', 34, 4, -0.03); }
  } else h.focusT = 0;
  // guard: raise the crystal ward. Raised just in time it parries; held, it stops light blows from the front
  if(h.gbreak > 0) h.gbreak--; if(h.parryT > 0) h.parryT--;
  if(h.ward < wardMax() && ++h.wardT >= wardRegen()){ h.ward++; h.wardT = 0; if(h.ward === 1) sfx('guard'); }
  // the dash goes through the lesser Tuned: for a moment after it he is still passing through them, and is carried out of the far side
  if(h.dashT > 0) h.passT = 14; else if(h.passT > 0) h.passT--;
  if(!frozen && held.guard && h.ward > 0 && h.onGround && !a && h.dashT <= 0 && h.focusT === 0 && h.lock <= 0 && !(h.gbreak > 0) && !jp && !ja && !dp && h.atkBuf <= 0 && h.heavyBuf <= 0){
    if(!h.guardT){ sfx('guard'); h.guardT = 0; }
    h.guardT++; h.root = 2;
    if(held.left && !held.right) h.face = -1; else if(held.right && !held.left) h.face = 1;
  } else h.guardT = 0;
  if(wantBurst && h.res < 2 && !h.dead){ G.resFlash = 26; sfx('block'); burst(heroCX(), heroCY(), 7, '#6f8a98', 3, 'spark', 16, 2.5); toast('Shatter Burst needs 2 resonance. Land strikes to gather it.'); }
  if(!frozen && pressed.focus && !(h.res >= 3 && h.hp < h.maxHp) && !h.dead){ G.resFlash = 26; sfx('block'); toast(h.hp >= h.maxHp ? 'Focus mends a vessel. None of yours are broken.' : 'Focus needs 3 resonance. Land strikes to gather it.'); }
  pressed.focus = false; if(G.resFlash > 0) G.resFlash--;
  if(wantBurst && h.res >= 2 && !h.dead){
    h.res -= 2; sfx('burst'); hitstop(5); shake(10, 0, 0); h.invuln = Math.max(h.invuln, 24); G.flash = 0.5;
    var bx = heroCX(), by = heroCY(); ring(bx, by, 190, 'rgba(160,240,255,0.95)', 30); ring(bx, by, 120, 'rgba(255,255,255,0.9)', 18); ring(bx, by, 60, 'rgba(255,220,140,0.9)', 12); toll(bx, by, 0, 190, true); burst(bx, by, 20, '#ffe9a8', 10, 'spark', 30, 4); burst(bx, by, 18, '#ffe9a8', 6, 'glow', 30, 5); G.burstT = 16; h.vy = Math.min(h.vy, -2);
    enemies.forEach(function(e){ if(!e.dead && !e.dying && dist(clamp(bx, e.x, e.x + e.w), clamp(by, e.y, e.y + e.h), bx, by) < 150) hitEnemy(e, 2, 'burst', bx); });
    if(boss && G.fight && dist(boss.x, boss.y, bx, by) < 220) hitEnemy(boss, 2, 'burst', bx);
    shots.forEach(function(s){ if(dist(s.x, s.y, bx, by) < 180){ s.dead = true; burst(s.x, s.y, 6, '#d9b0ff', 3, 'spark', 16, 3); } });
    rocks.forEach(function(r){ if(r.state === 'fall' && dist(r.x, r.y, bx, by) < 180) shatterRock(r, true); });
  } else if(wantBurst && !h.dead) sfx('dull');
  // attacks
  var canAct = !frozen && h.lock <= 0 && h.focusT === 0 && h.dashT <= 0;
  if(canAct && h.heavyBuf > 0 && !a) startHeavy();
  else if(canAct && h.atkBuf > 0 && (!a || (a.kind === 'light' && a.t >= a.cancel))) startLight();
  a = h.atk;
  if(a){
    a.t++;
    if(a.kind === 'light'){
      if(a.t >= a.dur){ h.comboN = a.n; h.comboT = a.n < 2 && a.dirn === 'fwd' ? 16 : 0; h.atk = null; }
    } else if(a.kind === 'heavy'){
      h.root = 2; inp.jumpP = false; inp.dashP = false;
      if(a.t === 11) sfx('tick');
      if(a.t === 22) doSlam(heroCX() + a.face * 46, h.y + h.h, a.face);
      if(a.t >= a.dur) h.atk = null;
    } else if(a.kind === 'plunge'){
      if(a.t === 7) h.plunge = true;
      if(a.t < 7){ h.vy = Math.min(h.vy, -0.5); h.vx *= 0.8; }
    } else if(a.kind === 'rec'){ h.root = 2; if(a.t >= a.dur) h.atk = null; }
  }
  stepHero(L, h, inp, ev);
  a = h.atk;
  if(a && a.kind === 'light' && !h.wall) h.face = a.face;
  if(a && a.kind === 'light' && a.n === 2 && a.dirn === 'fwd' && a.t === a.a0 && h.onGround){ shake(5, 0, 1); dust(heroCX() + a.face * 46, h.y + h.h, 7, 0); burst(heroCX() + a.face * 46, h.y + h.h - 4, 6, '#9fb4c2', 4, 'rock', 30, 5, 0.4); sfx('land', 0.6); part(heroCX() + a.face * 50, h.y + h.h - 8, 0, 0, 9, 46, '#ffffff', 'star', 0); }
  if(a && a.kind === 'plunge' && h.onGround){ h.plunge = false; doSlam(heroCX(), h.y + h.h, h.face); h.atk = { kind: 'rec', t: 0, dur: 18, face: h.face }; }
  if(a && (a.kind === 'light' || a.kind === 'plunge')){
    var box = atkShape();
    if(box && hitThings(box, a)){
      if(!a.resGiven){ a.resGiven = true; addRes(a.kind === 'plunge' ? 0.75 : (a.n === 2 ? 0.5 : 0.34)); }
    }
  }
  // movement feedback
  var cx = heroCX(), feet = h.y + h.h;
  if(ev.jump){ sfx('jump'); dust(cx, feet, 5, 0); toastOnce('dj', 'Jump again in the air: a pane of crystal forms under him.'); }
  // the second jump: he stamps on a pane of his own red crystal, and it breaks under him
  if(ev.jump2){ h.djT = 18; h.djDir = h.face; sfx('jump2'); parts.push({ x: cx, y: feet + 3, vx: 0, vy: 0.7, life: 16, max: 16, size: 30, color: '#ff5d7c', kind: 'pane', grav: 0.06, rot: 0, vr: 0 });
    ring(cx, feet + 3, 54, 'rgba(255,150,170,0.95)', 16); burst(cx, feet + 4, 9, '#ff6b88', 4.5, 'shard', 28, 5, 0.4); burst(cx, feet + 2, 6, '#ffe6ec', 3.5, 'spark', 14, 3); }
  if(h.djT > 0){ h.djT--; if(h.onGround || h.wall || h.dashT > 0 || h.plunge) h.djT = 0; }
  if(ev.wallJump){ sfx('wall'); for(var i = 0; i < 7; i++) part(cx + ev.wallJump * 14, h.y + 30 + rnd(-10, 10), -ev.wallJump * rnd(1, 3), rnd(-2, 1), 18, 3, '#ffd9a8', 'spark'); }
  if(ev.dash){ sfx(h.veil ? 'veil' : 'dash'); dust(cx, feet, 6, -h.dashDir); h.atk = null; h.plunge = false; }
  if(ev.dashing && G.frame % 2 === 0) ghosts.push({ x: h.x, y: h.y, face: h.face, life: 16 });
  if(ev.rebuff){ sfx('block'); toast('The veilglass throws him back'); }
  if(ev.land != null){ h.landT = 10; sfx('land', ev.land); dust(cx, feet, 4 + Math.round(ev.land * 8), 0); }
  if(h.wall && h.vy > 1){ h.wallT++; if(h.wallT % 5 === 0){ part(cx + h.wall * 14, h.y + 22, -h.wall * rnd(0.3, 1.2), rnd(-1, 0.5), 16, 2.5, '#ffe2b0', 'spark'); part(cx + h.wall * 14, h.y + 26, -h.wall * 0.4, 0.3, 24, 5, 'rgba(190,215,225,0.4)', 'dust', 0); } if(h.wallT % 14 === 1) sfx('wall'); } else h.wallT = 0;
  if(h.onGround && Math.abs(h.vx) > 1.5){ var sp0 = Math.floor(h.runPhase / 3.1416); h.runPhase += Math.abs(h.vx) * RUN_RATE; if(Math.floor(h.runPhase / 3.1416) !== sp0){ sfx('step'); dust(cx + h.face * 10, feet, 2, -h.face); } }
  if(h.landT > 0) h.landT--;
  h.idleT = (h.onGround && Math.abs(h.vx) < 0.3 && !h.atk) ? h.idleT + 1 : 0;
  if(h.onGround && !h.onLedge && tileAt(L, Math.floor(cx / T), Math.floor((feet + 2) / T)) === ROCK && !touchesSpike(L, h) && !G.fight){ h.safeX = h.x; h.safeY = h.y; }
  if(ev.hazard && !h.dead){
    var was = h.invuln; h.invuln = 0;
    hurtHero(1, cx, true); if(was > 0 && h.hp > 0 && false) h.hp++;
    if(!h.dead){ h.x = h.safeX; h.y = h.safeY; h.vx = h.vy = 0; h.knockVX = 0; h.lock = 24; h.invuln = 100; h.plunge = false; h.atk = null; G.fade = 1; h.cape = null; }
  }
  if(h.dead){ G.deadT++; if(G.deadT > 130) respawn(); }
  clawLook();
}

// ---------- pickups, waystones, lore, gates ----------
function itemsTick(){
  var h = hero, cx = heroCX(), cy = heroCY(), i, e, talk = false;
  for(i = 0; i < L.shards.length; i++){
    if(G.gotShard[i]) continue; var s = L.shards[i], d = dist(s[0], s[1], cx, cy);
    if(d < 150 && d > 26){ s[0] += (cx - s[0]) / d * Math.max(0, (90 - d)) * 0.08; s[1] += (cy - s[1]) / d * Math.max(0, (90 - d)) * 0.08; }
    if(d < 30){ G.gotShard[i] = 1; G.shardCount++; sfx('shard', G.shardCount); burst(s[0], s[1], 5, '#9ff3ff', 3, 'spark', 18, 2.5); }
  }
  G.lore = null; G.prompt = null;
  for(i = 0; i < items.length; i++){
    e = items[i]; if(e.hitT > 0) e.hitT--;
    var near = Math.abs(e.px - cx) < 46 && Math.abs(e.py - 30 - cy) < 60;
    if(e.type === 'npc'){ if(npcTick(e)) talk = true; continue; }
    if(e.type === 'lore' && !talk && !G.cfight && Math.abs(e.px - cx) < 70 && Math.abs(e.py - 30 - cy) < 70){ G.lore = e; G.loreSeen[e.uid] = 1; }
    else if(e.type === 'way'){
      if(e.after === 'cantor' && !cantorDone()){ e.rested = false; continue; }
      if(near && G.way !== e.id){ G.way = e.id; writeSave(); }
      if(near && !G.ways[e.id]){ G.ways[e.id] = 1; writeSave(); }
      if(near && SCENES_ON && h.onGround && !h.dead && !G.cfight && !G.fight && memOwed() && musWant() < 0.5){ sceneOpen(memOwed()); return; }
      if(near && h.onGround && !G.cfight){ G.prompt = 'Down: rest at the waystone'; if(take('down') || (held.down && h.idleT > 6 && !e.rested)){ e.rested = true; h.hp = h.maxHp; G.way = e.id; spawnEnemies(); writeSave(); sfx('rest'); e.hitT = 60; toast('Rested. The cavern stirs again.'); ring(e.px, e.py - 40, 100, 'rgba(160,240,255,0.8)', 40); } }
      else e.rested = false;
    }
    else if(e.type === 'elixir' && !e.got && near){
      e.got = true; G.elixirs[e.id] = 1; h.resMax = 6 + Object.keys(G.elixirs).length; h.res = h.resMax; sfx('heal'); sfx('relic');
      burst(e.px, e.py - 30, 24, '#ff5a6e', 6, 'glow', 50, 5, -0.02); banner('Crimson Elixir', 'Resonance deepens  ' + Object.keys(G.elixirs).length + ' of 5'); writeSave();
    }
    else if(e.type === 'relic' && !e.got && near && h.onGround && cantorDone()){
      e.got = true; h.veil = true; G.freeze = 150; sfx('relic'); G.flash = 1; shake(6, 0, 0);
      burst(e.px, e.py - 50, 50, '#d9b0ff', 8, 'glow', 80, 6, -0.02); banner('The Veil', 'Dash through veilglass. The barred ways are open to you.', 420); writeSave();
    }
    else if(e.type === 'exit' && G.bossDead && near && !G.won){ G.won = true; G.mode = 'win'; G.winT = 0; writeSave(); sfx('solve'); }
  }
  // timed gates and spectral bridges fall silent again
  for(var k in L.gates){
    var g = L.gates[k];
    if(g.timer > 0 && !g.perm){
      g.timer--; if(g.timer < 180 && g.timer % (g.timer < 70 ? 10 : 30) === 0) sfx('tick');
      if(g.timer <= 0){
        var gb = { x: g.c0 * T - 2, y: g.r0 * T, w: (g.c1 - g.c0 + 1) * T + 4, h: (g.r1 - g.r0 + 1) * T };
        if(overlap(gb, h)) g.timer = 6; else { setGate(L, k, false); sfx('gate'); }
      }
    }
  }
  for(var bk in L.bridges){ var b = L.bridges[bk]; if(b.timer > 0){ b.timer--; if(b.timer < 150 && b.timer % (b.timer < 60 ? 10 : 30) === 0) sfx('tick'); if(b.timer <= 0) setBridge(L, bk, false); } }
  // the mural hums the order of the hymn
  if(mural && !mural.solved && Math.abs(mural.px - cx) < 520 && Math.abs(mural.py - cy) < 400){
    mural.cueT++; var step = Math.floor(mural.cueT / 34);
    if(mural.cueT % 34 === 0 && step < 4){ mural.lit = step; sfx('note', mural.order[step], true); }
    if(mural.cueT % 34 === 24) mural.lit = -1;
    if(mural.cueT > 34 * 4 + 170) mural.cueT = -1;
  }
  if(mural && mural.wrongT > 0) mural.wrongT--;
  // region title cards and the map's memory
  var rg = regionAt(L, Math.floor(cx / T), Math.floor(cy / T));
  if(!G.region || G.region.id !== rg.id){ G.region = rg; G.regionT = 0; }
  G.regionT++;
  if(G.frame % 12 === 0){
    var mw = Math.ceil(L.W / 4), c0 = Math.floor(cam.x / T / 4), c1 = Math.floor((cam.x + VIEW_W) / T / 4), r0 = Math.floor(cam.y / T / 4), r1 = Math.floor((cam.y + VIEW_H) / T / 4);
    for(var r = r0; r <= r1; r++) for(var c = c0; c <= c1; c++) if(c >= 0 && r >= 0 && c < mw && r * mw + c < explored.length) explored[r * mw + c] = 1;
  }
  // the Sanctum closes behind him
  if(!G.bossDead && !G.fight && !h.dead && cx > ARENA.x0 + 90 && cx < ARENA.x1 && cy > ARENA.y0){
    G.fight = true; setGate(L, 'seal', false); setGate(L, 'exit', false); sfx('gate'); boss.state = 'intro'; boss.t = 0;
  }
}

function cameraTick(){
  var h = hero, tx = heroCX() - VIEW_W / 2, ty = h.y + h.h / 2 - VIEW_H * 0.56;
  cam.px = cam.x; cam.py = cam.y;
  cam.lookX = lerp(cam.lookX, h.face * 64 + h.vx * 9, 0.045);
  if(h.idleT > 40 && (held.up || held.down) && !(G.lore && G.lore.name)) cam.lookHold++; else cam.lookHold = 0;
  cam.lookY = lerp(cam.lookY, cam.lookHold > 20 ? (held.up ? -130 : 130) : (h.vy > 6 ? 60 : 0), 0.06);
  tx += cam.lookX; ty += cam.lookY;
  var bt = G.fight ? null : birdCamTop(); if(bt != null) ty = Math.min(ty, Math.max(bt, h.y + h.h + 50 - VIEW_H));
  var x0 = 0, x1 = L.pxW - VIEW_W, y0 = 0, y1 = L.pxH - VIEW_H;
  if(G.fight){ x0 = ARENA.x0 - 40; x1 = ARENA.x1 + 40 - VIEW_W; y0 = y1 = FLOOR_Y + 62 - VIEW_H; }
  // the Cantor's room is framed the same way whenever Vesper is in it: in the fight, after it, and coming back
  else if(G.cfight || (L.cantorRoom && (function(R){ return heroCX() > R.x0 && heroCX() < R.x1 && heroCY() > R.y0 && heroCY() < R.floor; })(cantorRoom()))){ var CR = cantorRoom(); x0 = CR.x0 - 24; x1 = Math.max(x0, CR.x1 + 24 - VIEW_W); y0 = CR.y0 - 40; y1 = CR.floor + 100 - VIEW_H; }
  tx = clamp(tx, x0, x1); ty = clamp(ty, y0, y1);
  cam.x = lerp(cam.x, tx, 0.12); cam.y = lerp(cam.y, ty, h.onGround ? 0.1 : 0.14);
  if(Math.abs(cam.x - tx) > 700 || Math.abs(cam.y - ty) > 500){ cam.x = tx; cam.y = ty; cam.px = tx; cam.py = ty; }
}
function partsTick(){
  var i, p;
  for(i = parts.length - 1; i >= 0; i--){ p = parts[i]; p.life--; if(p.life <= 0){ parts.splice(i, 1); continue; } p.x += p.vx; p.y += p.vy; p.vy += p.grav; p.rot += p.vr; if(p.kind === 'dust' || p.kind === 'glow'){ p.vx *= 0.94; p.vy *= 0.96; } }
  for(i = ghosts.length - 1; i >= 0; i--){ if(--ghosts[i].life <= 0) ghosts.splice(i, 1); }
}
function tick(){
  G.frame++; G.t += 1 / 60;
  if(G.shakeT > 0) G.shakeT--; else G.shakeMag = 0;
  if(G.flash > 0) G.flash = Math.max(0, G.flash - 0.03); if(G.vign > 0) G.vign = Math.max(0, G.vign - 0.02); if(G.fade > 0) G.fade = Math.max(0, G.fade - 0.04);
  if(G.banner && ++G.banner.t > G.banner.dur) G.banner = null;
  if(G.toast && ++G.toast.t > G.toast.dur) G.toast = null;
  if(G.mode === 'title'){ G.titleT++; hero.ox = hero.x; hero.oy = hero.y; hero.idleT++; partsTick(); cam.px = cam.x; cam.py = cam.y; return; }
  if(G.mode === 'win'){ G.winT++; if(G.winT === 50) sfx('chirp', 1); partsTick(); return; }
  if(G.mode === 'scene'){ sceneTick(); return; }
  if(G.mode !== 'play') return;
  if(G.hitstop > 0){ G.hitstop--; hero.ox = hero.x; hero.oy = hero.y; cam.px = cam.x; cam.py = cam.y; return 'hold'; }
  if(G.freeze > 0){ G.freeze--; if(G.freeze % 6 === 0) part(heroCX() + rnd(-40, 40), hero.y + hero.h, 0, -rnd(1, 3), 40, 3, '#d9b0ff', 'glow', -0.03); }
  if(!G.won) G.time += 1 / 60;
  heroTick(); enemiesTick(); bossTick(); shotsTick(); itemsTick(); ambientTick(); partsTick(); dustTick(); morrowTick(); cameraTick();
}
