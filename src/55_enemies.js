// ================= ENEMIES: every one reads idle -> aggro -> telegraph -> strike -> recovery, flinches when struck, and falls before it breaks =================
// The body that can be struck. The painted Tuned take it from the drawing on screen (the solid of the body in that frame, measured when the sheets are cut);
// the birds are struck where their drawing is (src/77_birds.js), less the thin ends of the feathers.
function foeBox(e){
  if(e.type === 'cantor') return cantorBox(e);
  if(e.fi != null && e.fn && FOE[e.fn]){
    var F = FR[e.fn].f[e.fi], fk = e.fhh / FR[e.fn].hh, fcx = e.x + e.w / 2 + (e.fdx || 0), fby = e.y + e.h, fx0 = F[8] * fk, fx1 = F[10] * fk, fh = Math.max(24, -F[9] * fk);
    return { x: e.ffx > 0 ? fcx + fx0 : fcx - fx1, y: fby - fh, w: fx1 - fx0, h: fh };
  }
  if(e.bird) return birdBox(e);
  if(e.type === 'shrieker') return { x: e.x - 8, y: e.y - 18, w: e.w + 16, h: e.h + 30 };
  if(e.type === 'spitter' && !e.ground) return { x: e.x - 6, y: e.y, w: e.w + 12, h: e.h + 30 };
  // the Tender leans out over her own feet, and the Warden's shield stands in front of him: both can be struck there
  var f = e.type === 'slime' && e.tall ? (e.big ? 30 : 26) : e.type === 'sentinel' ? (FR.warden.sh ? 52 : 34) : 0;
  return f ? { x: e.dir > 0 ? e.x : e.x - f, y: e.y, w: e.w + f, h: e.h } : e;
}
// The part of it that hurts to touch: the core, not the outline.
function foeCore(e){ var b = e.type === 'shrieker' ? foeBox(e) : e, ix = Math.min(9, b.w * 0.2), iy = Math.min(12, b.h * 0.14); return { x: b.x + ix, y: b.y + iy, w: b.w - ix * 2, h: b.h - iy }; }
// What its blow covers on the frames it lands (null between blows).
function foeStrike(e){
  if(e.type === 'cantor') return cantorStrike(e);
  var cx = e.x + e.w / 2;
  if(e.type === 'slime' && e.tall && e.state === 'lunge' && e.t >= 1 && e.t <= 11) { var rw = e.big ? 100 : 86; return e.dir > 0 ? { x: cx + 2, y: e.y + e.h * 0.08, w: rw, h: e.h * 0.86 } : { x: cx - 2 - rw, y: e.y + e.h * 0.08, w: rw, h: e.h * 0.86 }; }
  if(e.type === 'sentinel' && e.state === 'rush' && e.t >= 3){ var rr = ENEMY_MOVES.rush.reach, fl = e.y + e.h; return { x: e.dir > 0 ? cx + 14 : cx - 14 - rr, y: fl - 96, w: rr, h: 96 }; }
  if(e.type === 'sentinel' && e.state === 'strike'){
    var w = ENEMY_MOVES[e.moveId || 'slam'];
    if(e.t >= w.first && e.t <= w.last){
      var floor = e.y + e.h, ht = e.moveId === 'bash' ? Math.min(68,e.h) : Math.min(84,e.h+8);
      return {x:e.dir > 0 ? cx + 8 : cx - 8 - w.reach, y:floor-ht, w:w.reach, h:ht};
    }
  }
  return null;
}
// ---------- grip: how hard the dust is holding on. Blows shake it, a turned blow (a parry) breaks it outright; with its grip broken the thing stands open,
// and the next note goes clean through: the lesser ones are let go by it, a Warden takes it like three. ----------
function lowTier(e){ return e.type !== 'sentinel' && e.type !== 'boss' && e.type !== 'cantor'; }
function gripMax(e){ return e.type === 'boss' ? 10 : e.type === 'cantor' ? 10 : e.type === 'sentinel' ? 6 : e.mite ? 0 : e.big ? 5 : (e.type === 'slime' && e.tall ? 4 : 3); }
function gripAdd(e, v){
  if(e.dead || e.dying || !gripMax(e) || e.state === 'stagger') return;
  if(e.type === 'boss'){ if(e.inv || /^(sleep|intro|dying|rage|fell|stuck|grounded)$/.test(e.state)) return; e.grip = (e.grip || 0) + v * 0.5; e.gripT = 0; if(e.grip >= gripMax(e)) bossFell(); return; }
  if(e.type === 'cantor'){ if(e.inv || /^(wait|intro|rage|die|rest)$/.test(e.state)) return; v *= 0.5; }
  e.grip = (e.grip || 0) + v; e.gripT = 0; if(e.grip >= gripMax(e)) gripBreak(e, false);
}
function gripBreak(e, parry){
  if(e.dead || e.dying) return;
  var cx = e.x + e.w / 2, cy = e.y + e.h * 0.4;
  e.grip = 0; e.gripT = 0; e.state = 'stagger'; e.t = 0; e.hitT = 10; e.vx = 0; e.rip = false; if(e.vy < -2.5) e.vy = -2.5; e.kvx = (cx < heroCX() ? -1 : 1) * (parry ? 5 : 2.5);
  if(e.type === 'sentinel') e.guard = false;
  sfx('break'); ring(cx, cy, 84, 'rgba(255,214,130,0.9)', 22); burst(cx, cy, 14, '#ffe2a0', 6, 'spark', 24, 3); if(!parry) hitstop(5);
  G.breaks = (G.breaks || 0) + 1;
  toastOnce('open', 'Its grip is broken. Strike now: one clean note and the dust lets go.');
}
// the warning before a blow lands: gold for one the ward will hold, red for one that goes through a held ward (turn it at the last moment, or be elsewhere)
function glint(x, y, red){ part(x, y, 0, 0, 12, 64, red ? '#ff6a7e' : '#ffd98a', 'star', 0); ring(x, y, 30, red ? 'rgba(255,90,110,0.95)' : 'rgba(255,214,130,0.95)', 12); if(seen(x, y, 40)) sfx('glint', red ? 1 : 0); }
// a dash taken straight through a blow as it lands: it finds nothing there, and whatever threw it is wrong-footed
function slipped(e){
  if(e.slipF && G.frame - e.slipF < 40) return; e.slipF = G.frame;
  sfx('slip'); addRes(0.5); gripAdd(e, 2); G.slips = (G.slips || 0) + 1; part(heroCX(), heroCY(), 0, 0, 10, 50, '#c9d8ff', 'star', 0);
  toastOnce('slip', 'Through it. A dash taken through a blow wrong-foots whatever threw it.');
}
function painted(e){ return (e.type === 'slime' && e.tall) || (e.type === 'spitter' && e.ground) || e.type === 'sentinel' || e.type === 'cantor'; }
// everything but the little mites goes down before it breaks: the walkers fold, the birds drop out of the air
function falls(e){ return painted(e) || e.type === 'shrieker' || e.type === 'spitter'; }
function hitEnemy(e, dmg, kind, fromX){
  if(e.dead || e.dying) return 'none';
  if(e.type === 'cantor' && (e.inv || e.state === 'wait')) return 'none';
  if(e.type === 'swarm'){ if(e.state === 'dormant' || e.state === 'rise') return 'none'; if(e.state === 'scatter') dmg += 1; }
  var ecx = e.type === 'boss' ? e.x : e.x + e.w / 2, ecy = e.type === 'boss' ? e.y : e.y + e.h / 2;
  if(e.type === 'boss'){
    if(e.inv || e.state === 'sleep' || e.state === 'intro' || e.state === 'dying' || e.state === 'rescue' || (e.phase === 1 && e.hp <= e.maxHp / 2)) return 'none';
    if(e.state === 'stuck' || e.state === 'grounded' || e.state === 'rakeRest' || (e.state === 'pillarRest' && e.t >= 24)) dmg = Math.ceil(dmg * 1.5);
    if(e.state === 'fell') dmg = dmg * 2;
  }
  if(e.type === 'sentinel' && e.guard && e.state !== 'stagger'){
    var front = (fromX - ecx) * e.dir > 0;
    if(kind === 'heavy' || kind === 'burst'){ e.guard = false; e.state = 'stagger'; e.t = 0; e.grip = 0; e.rip = true; sfx('shatter'); burst(ecx + e.dir * 20, e.y + 34, 18, '#bfe9ff', 6, 'shard', 40, 5); dmg = kind === 'heavy' ? 2 : 1; toastOnce('broke', 'Guard broken. Strike while it kneels.'); }
    else if(front && kind === 'fwd'){ gripAdd(e, 1); return 'block'; }   // every blow the shield turns still shakes the hold on him
  }
  // open: the note goes clean through
  var rip = e.type !== 'boss' && e.state === 'stagger' && !e.rip && kind !== 'bolt';
  if(rip){ e.rip = true; dmg = e.type === 'sentinel' || e.type === 'cantor' ? dmg + 3 : Math.max(dmg, e.hp); }
  if(e.type === 'boss' && e.phase === 1) dmg = Math.min(dmg, e.hp - e.maxHp / 2);
  e.hp -= dmg; e.flash = 9; e.hitT = 14;
  var kdir = ecx < fromX ? -1 : 1; e.kdir = kdir;
  // struck: knocked back and out of whatever it was doing, for long enough to read
  var open = e.state === 'stagger';
  if(e.type === 'slime'){ e.kvx = kdir * (kind === 'heavy' ? 8 : 4.5); if(open){} else if(e.tall){ e.state = 'hurt'; e.t = 0; e.hurtDur = kind === 'heavy' ? 24 : 15; } else { e.state = 'recover'; e.t = 20; } }
  if(e.type === 'shrieker' && !open){ e.state = 'rise'; e.t = 0; e.kvx = kdir * 5; e.cool = 70; }
  if(e.type === 'spitter' && !open){ e.state = e.ground ? 'hurt' : 'cool'; e.t = 0; e.cool = 60; }
  if(e.type === 'sentinel' && kind === 'heavy') e.kvx = kdir * 3;
  if(e.type === 'cantor') cantorHurt(e, open, kind);
  if(e.type === 'swarm' && !open) swarmHurt(e, kind);
  // nothing is broken: the note goes in where the hammer met the shell and the dust is driven out of the far side
  var cp = dustHit(e, kind, dmg, fromX);
  burst(cp[0], cp[1], 4, '#fff1c8', 4, 'spark', 12, 3);
  hitstop(kind === 'heavy' ? 4 : 3); shake(kind === 'heavy' ? 8 : 4, kdir, 0); sfx('hit'); sfx('toll', kind === 'heavy' || kind === 'burst' ? 1 : 0); part(cp[0], cp[1], 0, 0, 8, kind === 'heavy' ? 56 : 40, '#fff6dc', 'star', 0);
  if(e.type !== 'boss') toastOnce('dust', 'The hammer breaks nothing. Its note shakes the dust out of them: strike until it lets go.');
  if(rip){ hitstop(11); shake(10, kdir, 0); G.flash = Math.max(G.flash, 0.35); sfx('riposte'); addRes(1); G.ripostes = (G.ripostes || 0) + 1; ring(cp[0], cp[1], 120, 'rgba(255,236,190,0.95)', 26); ring(cp[0], cp[1], 60, 'rgba(255,255,255,0.95)', 14); toll(cp[0], cp[1], 0, 150, true); }
  else if(e.hp > 0) gripAdd(e, kind === 'heavy' || kind === 'bolt' ? 3 : (kind === 'burst' || dmg >= 2 ? 2 : 1));
  if(e.hp <= 0) killEnemy(e);
  return 'hit';
}
function killEnemy(e, atOnce){
  if(e.type === 'boss'){ e.state = 'dying'; e.t = 0; e.hp = 0; shots = []; rocks = []; waves = []; sfx('roar'); return; }
  if(e.type === 'cantor'){ cantorDie(e); return; }
  // the Tuned with someone still in them do not break at all: they go down, the dust pours out of them and dies, and they get up
  if(painted(e)){ e.dying = true; e.state = 'die'; e.t = 0; e.vx = 0; e.kvx = (e.kdir || 0) * 4; e.guard = false; e.hp = 0; sfx('purge'); hitstop(6); addRes(0.25); dustPurge(e);
    if(e.sid && !G.freed[e.sid]){ G.freed[e.sid] = 1; G.freedN++; writeSave(); } return; }
  // a bird is let go the moment its shell is beaten, and does not come back
  if(e.bird && e.sid && !G.birds[e.sid]){ G.birds[e.sid] = 1; G.birdsN++; writeSave(); }
  // the shells fall first, then break
  if(falls(e) && !atOnce){ e.dying = true; e.state = 'die'; e.t = 0; e.vx = 0; e.kvx = (e.kdir || 0) * 4; e.guard = false; e.hp = 0; sfx('die'); hitstop(5); burst(e.x + e.w / 2, e.y + e.h * 0.4, 10, '#7ff0ff', 6, 'spark', 26, 3); addRes(0.25); return; }
  shatterFoe(e, false);
}
var DIE_T = 44;
function shatterFoe(e, late, landed){
  if(e.type === 'swarm'){ swarmDie(e); return; }
  e.dead = true; if(!late) sfx('die'); sfx('shatter');
  var cx = e.x + e.w / 2, cy = e.y + e.h / 2;
  // a mite is nothing but dust; the rest are shells with nobody in them, and the dust that moved them dies in the open
  if(e.mite){ dustDie(cx, cy, 14); hitstop(3); if(!late) addRes(0.25); return; }
  burst(cx, cy, 14, '#dfe6ea', 7, 'rock', 56, 7, 0.4); burst(cx, cy, 10, '#232a38', 6, 'rock', 50, 5, 0.4); burst(cx, cy, 6, '#8ed45c', 4, 'shard', 40, 4, 0.3); hitstop(4); dustDie(cx, cy, 16);
  ring(cx, cy, 60, 'rgba(200,240,255,0.7)', 18); if(!late) addRes(0.25);
  if(e.bird) birdFree(e, landed);
}
function groundAhead(e, dir){
  var fx = dir > 0 ? e.x + e.w + 4 : e.x - 4, c = Math.floor(fx / T), r = Math.floor((e.y + e.h + 4) / T), v = tileAt(L, c, r);
  if(solidAt(L, c, Math.floor((e.y + e.h - 6) / T))) return false;
  if(tileAt(L, c, r - 1) === SPIKE) return false;
  return isSolidV(L, v) || v === LEDGE;
}
function losClear(ax, ay, bx, by){
  for(var i = 1; i < 10; i++){ var u = i / 10; if(solidAt(L, Math.floor(lerp(ax, bx, u) / T), Math.floor(lerp(ay, by, u) / T))) return false; }
  return true;
}
// the Tender's thorns: up through the mark, a moment standing, then down
var thorns = [];
function floorUnder(x, y){
  var c = Math.floor(x / T), r0 = Math.floor((y - 2) / T);
  for(var r = r0; r <= r0 + 5; r++){ var v = tileAt(L, c, r); if((isSolidV(L, v) || v === LEDGE) && !solidAt(L, c, r - 1)) return r * T; }
  return null;
}
function thornBox(o){ var sn = ENEMY_MOVES.snare, g = clamp(o.t / sn.rise, 0, 1); return { x: o.x - sn.w / 2, y: o.y - sn.h * g, w: sn.w, h: sn.h * g }; }
function thornsTick(){
  var sn = ENEMY_MOVES.snare, hb = heroHurt();
  for(var i = thorns.length - 1; i >= 0; i--){
    var o = thorns[i]; o.t++;
    if(o.t <= sn.rise + 1 && o.t % 2 === 0) burst(o.x + rnd(-24, 24), o.y - 4, 3, '#9fe7c4', 4, 'rock', 22, 4, 0.4);
    if(!o.hit && !hero.dead && o.t >= 2 && o.t <= sn.rise + sn.active && overlap(thornBox(o), hb)){ var r = hurtHero(1, o.x, false, o.owner && !o.owner.dying && !o.owner.dead ? o.owner : null); if(r){ o.hit = true; if(r === 'parry'){ o.t = Math.max(o.t, sn.rise + sn.active); burst(o.x, o.y - 40, 10, '#ffe2a0', 5, 'shard', 24, 4); } } }
    if(o.t >= sn.life) thorns.splice(i, 1);
  }
}
function enemiesTick(){
  var h = hero, hx = heroCX(), hy = heroCY();
  thornsTick();
  for(var i = enemies.length - 1; i >= 0; i--){
    var e = enemies[i];
    if(e.dead){ enemies.splice(i, 1); continue; }
    if(e.type === 'cantor'){ cantorTick(e); continue; }
    var ecx = e.x + e.w / 2, ecy = e.y + e.h / 2, dx = hx - ecx, dy = hy - ecy, ad = Math.abs(dx), mv;
    if(e.dying){
      // let go: a painted one is rocked back a step and stays on its feet while the dust is driven out of it; the others fold up and break where they land
      e.t++; if(e.flash > 0) e.flash--; if(e.hitT > 0) e.hitT--; e.vy = Math.min(14, (e.vy || 0) + 0.55);
      moveBox(L, e, e.kvx, 0, false); e.kvx *= 0.86; mv = moveBox(L, e, 0, e.vy, false);
      if(!painted(e)){ e.anim += 1 / 60; if(mv.hitY > 0 || e.t >= 80 || touchesSpike(L, e)) shatterFoe(e, true, mv.hitY > 0); continue; }
      if(mv.hitY) e.vy = 0;
      // what got out of the big ones without dying: two knots of it, loose
      if(e.big && e.t === SW_HIT + 2) for(var mi = -1; mi <= 1; mi += 2) enemies.push({ type: 'slime', w: 26, h: 20, hp: 1, big: false, mite: true, state: 'recover', t: 30, dir: mi, x: ecx - 13 + mi * 26, y: e.y + e.h - 150, vx: mi * 3, vy: -5, flash: 0, dead: false, kvx: 0, ph: Math.random() * 6, maxHp: 1, onGround: false, anim: 0 });
      if(e.t === SHED_T) shedStart(e);
      if(e.t >= FREE_T) releaseFoe(e);
      continue;
    }
    if(ad > 900 || Math.abs(dy) > 620) continue;
    if(e.yank){ clawYankStep(e); continue; }
    if(e.flash > 0) e.flash--; if(e.hitT > 0) e.hitT--; e.t++; e.anim += 1 / 60;
    if(e.grip > 0 && ++e.gripT > 110) e.grip = Math.max(0, e.grip - 0.03);
    var alive = !h.dead, hb = heroHurt(), sb;
    if(e.type === 'slime'){
      e.vy = Math.min(14, e.vy + 0.55); if(e.snareCD > 0) e.snareCD--;
      if(e.state === 'patrol'){
        if(e.tall){
          // two measured steps (their length is the stride in her drawings), then she stops over the flower
          if(!e.rest){ e.rest = 70 + ((e.ph * 9) | 0); e.gt = (e.ph * 12) | 0; }
          e.gt++; if(e.gt > 46 + e.rest){ e.gt = 1; e.rest = 64 + ((Math.random() * 60) | 0); }
          e.vx = e.gt <= 46 ? e.dir * (e.big ? 2.75 : 2.37) * clamp(Math.min(e.gt, 47 - e.gt) / 5, 0.25, 1) : 0;
          if(e.onGround && (!groundAhead(e, e.dir) || npcAhead(e))){ e.dir = -e.dir; e.vx = 0; e.gt = 46 + e.rest - 18; }
        } else {
          e.vx = e.dir * (e.mite ? 1.1 : 0.7);
          if(e.onGround && !groundAhead(e, e.dir)) e.dir = -e.dir;
        }
        if(alive && ad < 230 && Math.abs(dy) < 80 && e.onGround && !threatNear(e) && losClear(ecx, ecy, hx, hy)){
          e.moveId = e.big && e.tall && (ad < 120 || (e.beat || 0) % 2 === 1) ? 'stomp' : 'lunge';
          e.beat = (e.beat || 0) + 1; enemyState(e,'tell'); e.dir = dx > 0 ? 1 : -1; sfx('tell', 1);
        }
        else if(e.tall && alive && ad >= ENEMY_MOVES.snare.min && ad <= ENEMY_MOVES.snare.max && Math.abs(dy) < 150 && e.onGround && !(e.snareCD > 0) && !threatNear(e) && losClear(ecx, ecy, hx, hy)){
          e.moveId = 'snare'; e.snY = null; e.snareCD = Math.round(ENEMY_MOVES.snare.cd * (e.thorn ? ENEMY_MOVES.snare.thornK : ENEMY_MOVES.snare.plainK)); enemyState(e,'tell'); e.dir = dx > 0 ? 1 : -1; sfx('tell', 0.8);
        }
      } else if(e.state === 'tell' && e.moveId === 'snare'){
        // the blade goes up; where he stands is marked; the blade goes into the soil and the thorns come up through the mark
        var sn = ENEMY_MOVES.snare; e.vx = 0;
        if(e.t === sn.lock){ var fy = floorUnder(hx, h.y + h.h); if(fy == null || !alive) enemyState(e,'recover'); else { e.snX = hx; e.snY = fy; glint(hx, fy - 14, false); } }
        if(e.state === 'tell' && e.t >= sn.tell){ if(e.snY != null){ thorns.push({ x: e.snX, y: e.snY, t: 0, owner: e }); sfx('crack'); shake(3, 0, 1); dust(ecx + e.dir * 30, e.y + e.h, 6, 0); } enemyState(e,'recover'); }
      } else if(e.state === 'tell'){
        e.vx = 0;
        var sm = e.moveId === 'stomp';
        if(e.tall && e.t === (sm ? 26 : 13)) glint(ecx + e.dir * 26, e.y + e.h * 0.24, sm);
        if(e.t >= (sm ? ENEMY_MOVES.stomp.tell : e.mite ? 18 : ENEMY_MOVES.lunge.tell)){
          if(sm && e.onGround){
            enemyWave(e,1,ENEMY_MOVES.stomp.wave,25,46); enemyWave(e,-1,ENEMY_MOVES.stomp.wave,25,46);
            sfx('wave'); shake(5,0,1); dust(ecx,e.y+e.h,10,0); enemyState(e,'recover');
          } else if(sm) enemyState(e,'recover');
          else { enemyState(e,'lunge'); e.vx = e.dir * (e.big ? 5.4 : 6.2); e.vy = -6.6; e.onGround = false; }
        }
      } else if(e.state === 'lunge'){
        if(e.onGround && e.t > 4){ e.state = 'recover'; e.t = 0; dust(ecx, e.y + e.h, 4, 0); }
      } else if(e.state === 'recover'){
        e.vx *= 0.8; if(e.t >= (ENEMY_MOVES[e.moveId] || ENEMY_MOVES.lunge).recover){ enemyState(e,'patrol'); e.gt = 47; }
      } else if(e.state === 'hurt'){
        // staggered: then straight back at him if he is still close
        e.vx = 0; if(e.t >= (e.hurtDur || 15)){ if(alive && ad < 230 && Math.abs(dy) < 80 && e.onGround && !threatNear(e)){ e.moveId = 'lunge'; e.state = 'tell'; e.t = 6; e.dir = dx > 0 ? 1 : -1; sfx('tell', 1); } else { e.state = 'patrol'; e.t = 0; e.gt = 47; } }
      } else if(e.state === 'stagger'){
        // open: its grip is broken and it can do nothing until the dust has hold of it again
        e.vx = 0; if(e.t >= 100){ e.state = 'patrol'; e.t = 0; e.gt = 47; }
      }
      sb = foeStrike(e); if(sb && alive && overlap(sb, hb)){ if(h.dashT > 0) slipped(e); else hurtHero(1, ecx, false, e); }
      mv = moveBox(L, e, e.vx + e.kvx, 0, false); if(mv.hitX){ if(e.state === 'patrol'){ e.dir = -e.dir; if(e.tall) e.gt = 46 + (e.rest || 70) - 18; } e.vx = 0; }
      e.kvx *= 0.85;
      mv = moveBox(L, e, 0, e.vy, false); e.onGround = mv.hitY > 0; if(mv.hitY) e.vy = 0;
      if(touchesSpike(L, e)){ killEnemy(e, true); continue; }
    }
    else if(e.type === 'shrieker'){
      var bp = e.bird === 'patrol', bm = birdSwoopMove(e);
      if(e.cool > 0) e.cool--;
      if(e.dropCD > 0) e.dropCD--;
      if(e.state === 'hang'){
        if(bp) patrolBeat(e); else { e.x = lerp(e.x, e.hx, 0.2); e.y = lerp(e.y, e.hy, 0.2); }
        if(bp && alive && !(e.dropCD > 0) && Math.abs(dx) < ENEMY_MOVES.drop.near && dy > 60 && dy < 380 && losClear(ecx, ecy + 10, hx, hy) && onView(ecx, ecy)){
          shots.push({ x: ecx, y: ecy + 12, vx: 0, vy: 1, grav: ENEMY_MOVES.drop.grav, r: 8, owner: e, refl: false, life: 160, kind: 'drop' });
          e.dropCD = ENEMY_MOVES.drop.cd; sfx('shoot'); ring(ecx, ecy + 12, 30, 'rgba(170,255,230,0.8)', 10);
        }
        if(e.grab > 0) e.grab--;
        if(alive && e.cool <= 0 && ad < (bp ? 238 : 300) && dy > (bp ? -12 : 20) && dy < (bp ? 190 : 340) &&
            losClear(ecx, ecy + 10, hx, hy) && onView(ecx, ecy) && !threatNear(e)){
          e.aimLocked = false; enemyState(e,'tell'); sfx('tell', bp ? 1.1 : 1.5);
        }
      } else if(e.state === 'tell'){
        if(bp) e.y = lerp(e.y, e.hy - 8, 0.1);
        if(e.t < bm.lock) e.dir = dx > 0 ? 1 : -1;
        if(e.t === bm.lock){ lockEnemyAim(e,hx,hy); glint(ecx,ecy,false); }
        if(e.t >= bm.tell){
          if(!alive || !e.aimLocked){ finishBirdPass(e); continue; }
          e.sx = e.x; e.sy = e.y; e.pxT = e.aimX - e.w / 2; e.pyT = e.aimY - e.h / 2;
          e.ex = e.sx + clamp((e.pxT - e.sx) * (bp ? 1.65 : 1.25), -294, 294);
          e.ey = bp ? e.pyT - 12 : e.sy + 38;
          e.cx2 = 2 * e.pxT - (e.sx + e.ex) / 2;
          e.cy2 = 2 * e.pyT - (e.sy + e.ey) / 2;
          enemyState(e,'dive'); sfx('swing', bp ? 1.4 : 2);
        }
      } else if(e.state === 'stagger'){
        e.x += e.kvx; e.kvx *= 0.85; e.y += Math.sin(e.t * 0.35) * 0.5;
        if(e.t >= 96){ enemyState(e,'rise'); e.cool = 60; }
      } else if(e.state === 'dive'){
        var u = e.t / bm.duration, nx = (1 - u) * (1 - u) * e.sx + 2 * (1 - u) * u * e.cx2 + u * u * e.ex,
            ny = (1 - u) * (1 - u) * e.sy + 2 * (1 - u) * u * e.cy2 + u * u * e.ey;
        if(Math.abs(nx-e.x)>0.01) e.dir = nx > e.x ? 1 : -1;
        if(u >= bm.end || (e.t > 3 && solidAt(L, Math.floor((nx + e.w / 2) / T), Math.floor((ny + e.h / 2) / T)))) finishBirdPass(e);
        else {
          e.x = nx; e.y = ny;
          if(alive && birdCanHit(e) && overlap(foeCore(e),hb)){
            if(h.dashT > 0) slipped(e); else if(h.passT <= 0) hurtHero(1,e.x+e.w/2,false,e);
          }
        }
      } else if(e.state === 'landOpen'){
        // Brake at the end of the pass, low enough to counter before it climbs.
        if(e.t >= bm.open) enemyState(e,'rise');
      } else if(e.state === 'rise'){
        var rtx = e.hx + (e.bx || 0), rd = dist(e.x, e.y, rtx, e.hy) || 1;
        e.x += (rtx - e.x) / rd * Math.min(rd, 2.8) + e.kvx; e.y += (e.hy - e.y) / rd * Math.min(rd, 2.8); e.kvx *= 0.85;
        if(e.bird){ e.near = rd < 36; if(Math.abs(rtx - e.x) > 3) e.dir = rtx > e.x ? 1 : -1; }
        if(rd < 4){ enemyState(e,'hang'); e.grab = bp ? 0 : 14; }
      }
    }
    else if(e.type === 'sentinel'){
      e.vy = Math.min(14, e.vy + 0.55); e.vx = 0; if(e.rushCD > 0) e.rushCD--;
      var facing = dx * e.dir > 0, rm = ENEMY_MOVES.rush;
      if(e.state === 'idle'){ if(alive && ad < 340 && Math.abs(dy) < 110){ e.state = 'walk'; e.t = 0; } }
      else if(e.state === 'walk'){
        if(!alive || ad > 480 || Math.abs(dy) > 160){ e.state = 'idle'; }
        else if(!facing && ad > 14){ e.state = 'turn'; e.t = 0; }
        else if(ad < 133 && Math.abs(dy) < 68 && facing && !threatNear(e) && losClear(ecx,ecy,hx,hy)){
          e.moveId = ad >= 93 || (e.beat || 0) % 2 === 1 ? 'slam' : 'bash';
          e.beat = (e.beat || 0) + 1; enemyState(e,'tell'); sfx('tell', 0.6);
        }
        else if(ad >= rm.min && ad <= rm.max && Math.abs(dy) < 68 && facing && !(e.rushCD > 0) && !threatNear(e) && losClear(ecx, ecy, hx, hy) && groundAhead(e, e.dir)){
          e.moveId = 'rush'; e.beat = (e.beat || 0) + 1; enemyState(e,'tell'); sfx('tell', 0.5);
        }
        else if(groundAhead(e, e.dir)){ e.vx = e.dir * 0.95;
          // each boot coming down
          if((Math.sin((e.anim - 1 / 60) * 7.5) > 0) !== (Math.sin(e.anim * 7.5) > 0)){ dust(ecx - e.dir * 10, e.y + e.h, 3, 0); if(ad < 420) sfx('land', 0.25); }
        }
      }
      else if(e.state === 'turn'){ if(e.t >= 24){ e.dir = -e.dir; e.state = 'walk'; } }
      else if(e.state === 'tell'){
        var wm = ENEMY_MOVES[e.moveId || 'slam'];
        if(e.t === wm.tell - 13) glint(ecx + e.dir * 42, e.y + 22, e.moveId === 'slam');
        if(e.t >= wm.tell){ if(e.moveId === 'rush'){ enemyState(e,'rush'); e.rushCD = rm.cd; sfx('swing', 1.6); } else { enemyState(e,'strike'); sfx('swing', e.moveId === 'bash' ? 1.3 : 2); } }
      }
      else if(e.state === 'rush'){
        // behind the shield at a run, until the time runs out, the floor does, or it meets him or a wall
        if(e.t >= rm.dur || !groundAhead(e, e.dir)){ enemyState(e,'recover'); e.guard = false; dust(ecx + e.dir * 30, e.y + e.h, 6, 0); }
        else {
          e.vx = e.dir * rm.speed * Math.min(1, (e.t + 2) / 8);
          if(e.t % 4 === 0){ dust(ecx - e.dir * 22, e.y + e.h, 3, -e.dir); if(e.t % 8 === 0 && ad < 520) sfx('land', 0.35); }
          sb = foeStrike(e);
          if(sb && alive && overlap(sb, hb)){ if(h.dashT > 0) slipped(e); else hurtHero(rm.damage, ecx, false, e); if(e.state === 'rush'){ enemyState(e,'recover'); e.guard = false; shake(5, 0, 0); } }
        }
      }
      else if(e.state === 'strike'){
        var attack = ENEMY_MOVES[e.moveId || 'slam'], bash = e.moveId === 'bash';
        if(bash && e.t >= 2 && e.t <= 7 && groundAhead(e,e.dir)) e.vx = e.dir * 4.2;
        sb = foeStrike(e);
        if(sb && alive && overlap(sb,hb)){ if(h.dashT > 0) slipped(e); else hurtHero(attack.damage,ecx,false,e); }
        if(e.state === 'strike' && e.t === (bash ? 3 : 5)){
          dust(ecx + e.dir * (bash ? 52 : 74), e.y + e.h, 6, 0); shake(bash ? 3 : 6, 0, 1);
          if(!bash && e.onGround) enemyWave(e,e.dir,5.6,24,34);
        }
        if(e.state === 'strike' && e.t >= 12){ e.guard = false; enemyState(e,'recover'); }
      }
      else if(e.state === 'recover'){
        var windowM = ENEMY_MOVES[e.moveId || 'slam'];
        if(e.t >= windowM.open) e.guard = true;
        if(e.t >= windowM.recover) enemyState(e,'walk');
      }
      else if(e.state === 'stagger'){ if(e.t >= 170){ e.state = 'walk'; e.guard = true; e.grip = 0; } }
      mv = moveBox(L, e, e.vx + e.kvx, 0, false); e.kvx *= 0.8;
      if(mv.hitX && e.state === 'rush'){ enemyState(e,'recover'); e.guard = false; shake(6, 0, 0); dust(ecx + e.dir * 40, e.y + e.h, 8, 0); sfx('land', 0.8); }
      mv = moveBox(L, e, 0, e.vy, false); e.onGround = mv.hitY > 0; if(mv.hitY) e.vy = 0;
      if(e.wrenchT > 0){ e.wrenchT--; e.guard = false; }
    }
    else if(e.type === 'spitter'){
      if(e.cool > 0) e.cool--;
      if(e.retreatLock > 0) e.retreatLock--;
      var em = e.bird === 'elite' ? ENEMY_MOVES.volley : ENEMY_MOVES.bolt;
      if(e.bird === 'elite') eliteHover(e, dx, alive);
      if(e.state === 'idle'){
        if(e.ground && alive) e.dir = dx > 0 ? 1 : -1;
        if(alive && e.ground && ad < ENEMY_MOVES.hop.near && Math.abs(dy) < 56 && !e.retreatLock && groundAhead(e,-e.dir)){
          e.retreatLock = 125; enemyState(e,'retreat');
        } else if(alive && e.cool <= 0 && dist(ecx,ecy,hx,hy) < 440 && losClear(ecx,ecy+16,hx,hy) && onView(ecx,ecy) && !threatNear(e)){
          e.aimLocked = false; enemyState(e,'charge'); e.dir = dx > 0 ? 1 : -1; sfx('tell',0.8);
        }
      } else if(e.state === 'retreat'){
        var hop = ENEMY_MOVES.hop;
        if(e.t >= hop.t || !groundAhead(e,-e.dir)){ enemyState(e,'idle'); e.cool = Math.max(e.cool,12); dust(ecx, e.y + e.h, 4, 0); }
        else moveBox(L,e,-e.dir * hop.speed * (1 - 0.5 * e.t / hop.t),0,false);
      } else if(e.state === 'charge'){
        if(e.t === em.lock){ lockEnemyAim(e,hx,hy); var mu = shotMuzzle(e); glint(mu[0],mu[1],false); }
        var bu = ENEMY_MOVES.burst, nb = e.burst ? bu.n : 1, k = e.t - em.tell;
        if(k >= 0 && k % bu.gap === 0 && k / bu.gap < nb){
          var from = shotMuzzle(e), off = e.bird === 'elite' ? 1 : 0;
          if(alive && e.aimLocked && losClear(from[0],from[1],e.aimX,e.aimY)){
            var ang = Math.atan2(e.aimY - from[1], e.aimX - from[0]) + (e.burst ? (k / bu.gap - 1) * bu.spread : 0);
            for(var bi = -off; bi <= off; bi++){
              var ba = ang + bi * 0.19;
              shots.push({x:from[0],y:from[1],vx:Math.cos(ba)*em.speed,vy:Math.sin(ba)*em.speed,r:off ? 7 : 9,owner:e,refl:false,life:200,kind:'bolt'});
            }
            sfx('shoot'); if(e.bird || e.burst) ring(from[0],from[1],e.burst ? 36 : 56,'rgba(170,255,230,0.85)',16);
          }
        }
        if(k >= (nb - 1) * bu.gap){ enemyState(e,'cool'); e.cool = em.cool; e.shots = (e.shots || 0) + 1; e.burst = !!e.ground && e.shots % 3 === 2; }
      } else if(e.state === 'cool'){ if(e.t >= em.open) enemyState(e,'idle'); }
      else if(e.state === 'hurt'){ if(e.t >= 18) enemyState(e,'idle'); }
      else if(e.state === 'stagger'){ if(e.t >= 100){ enemyState(e,'idle'); e.cool = 30; } }
    }
    else if(e.type === 'swarm') swarmTick(e, h, hx, hy, alive);
    // touching most of them hurts
    // a raised shield is the one thing the dash does not go through
    if(alive && e.type === 'sentinel' && e.guard && e.state !== 'strike' && e.state !== 'stagger' && h.dashT > 0 && h.dashDir === -e.dir && (hx - ecx) * e.dir > 0 && overlap(foeBox(e), hb)){
      h.dashT = 0; h.passT = 0; h.vx = 0; h.knockVX = -h.dashDir * 6; h.lock = 8; sfx('block'); hitstop(3); burst(ecx + e.dir * 40, e.y + 40, 10, '#e8f6ff', 5, 'spark', 16, 3); gripAdd(e, 1);
      toastOnce('wall', 'The dash goes through the lesser Tuned. Not through a raised shield: turn his blow, or get behind him.');
    }
    if(alive && !e.dead && !e.dying && e.type !== 'swarm' && e.state !== 'stagger' && e.state !== 'hurt' && overlap(foeCore(e), hb)){
      if(h.passT > 0 && lowTier(e)){
        // passing through: no harm in it, and he is carried on out of the far side of it
        if(h.dashT <= 0){ var pd = h.dashDir || h.face; moveBox(L, h, pd * 3.4, 0, false); }
        if(!e.passF || G.frame - e.passF > 30){ sfx('pass'); for(var pi = 0; pi < 5; pi++) part(ecx + rnd(-10, 10), ecy + rnd(-20, 20), -(h.dashDir || h.face) * rnd(1, 3), rnd(-0.5, 0.5), 16, 3, '#c9d8ff', 'spark', 0); }
        e.passF = G.frame;
      }
      else if(e.type === 'slime' && !e.tall && (e.state === 'patrol' || e.state === 'lunge')) hurtHero(1, ecx, false, e);
    }
  }
}

// ---------- bolts, floor shockwaves, falling stalactites ----------
function shatterRock(r, byHero){
  if(r.dead) return; r.dead = true; sfx('shatter'); burst(r.x, r.y + 30, 14, '#9a8cc8', 6, 'shard', 40, 6);
  if(byHero) addRes(0.2);
}
function shotsTick(){
  var h = hero, i, s;
  for(i = shots.length - 1; i >= 0; i--){
    s = shots[i]; if(!s) continue; s.x += s.vx; s.y += s.vy; s.life--; if(s.grav && !s.refl) s.vy = Math.min(10, s.vy + s.grav);
    if(G.frame % 3 === 0) part(s.x, s.y, 0, 0, 14, s.r * 0.7, s.refl ? '#ffb0c0' : '#c890ff', 'glow', 0);
    var gone = s.dead || s.life <= 0 || solidAt(L, Math.floor(s.x / T), Math.floor(s.y / T));
    var hb = heroHurt();
    if(!gone && !s.refl && s.x > hb.x - s.r && s.x < hb.x + hb.w + s.r && s.y > hb.y - s.r && s.y < hb.y + hb.h + s.r){ var hr = hurtHero(1, s.x);
      if(hr === 'parry'){ s.refl = true; var pox = s.owner ? (s.owner === boss ? boss.x : s.owner.x + s.owner.w / 2) : s.x - s.vx * 30, poy = s.owner ? (s.owner === boss ? boss.y : s.owner.y + s.owner.h / 2) : s.y - s.vy * 30, pd = dist(pox, poy, s.x, s.y) || 1; s.vx = (pox - s.x) / pd * 9; s.vy = (poy - s.y) / pd * 9; s.life = 120; }
      else if(hr) gone = true; }
    if(!gone && s.refl){
      for(var j = 0; j < enemies.length; j++){ var e = enemies[j], fb = foeBox(e); if(!e.dead && !e.dying && s.x > fb.x - s.r && s.x < fb.x + fb.w + s.r && s.y > fb.y - s.r && s.y < fb.y + fb.h + s.r){ var g0 = e.guard; e.guard = false; hitEnemy(e, 3, 'bolt', s.x - s.vx); if(!e.dead && e.type === 'sentinel') e.guard = g0; addRes(0.5); gone = true; break; } }
      if(!gone && boss && G.fight && !boss.dead){ var bb = bossBox(); if(s.x > bb.x && s.x < bb.x + bb.w && s.y > bb.y && s.y < bb.y + bb.h){ var turnedLance = s.kind === 'sovereignLance';
        if(hitEnemy(boss, turnedLance ? 4 : 2, 'bolt', s.x - s.vx) === 'hit'){
          addRes(0.4);
          if(turnedLance && boss.hp > 0 && boss.state === 'lanceRest'){ boss.sovReturn=true;bossFell(); }
        }
        gone = true; } }
    }
    if(gone){ burst(s.x, s.y, 8, '#d9b0ff', 4, 'spark', 18, 3); shots.splice(i, 1); }
  }
  for(i = waves.length - 1; i >= 0; i--){
    var w = waves[i]; w.x += w.dir * w.sp; w.life--;
    if(G.frame % 2 === 0) part(w.x, w.y - rnd(0, w.h), -w.dir * rnd(0, 1), -rnd(0.5, 2), 18, 4, w.mine ? '#ff9ab0' : w.cantor ? '#c8fff0' : '#b48cff', 'spark', 0.1);
    var dead = w.life <= 0 || solidAt(L, Math.floor(w.x / T), Math.floor((w.y - 10) / T));
    if(w.ledge){ var support=tileAt(L, Math.floor(w.x / T), Math.floor((w.y + 4) / T)); if(!isSolidV(L,support) && support !== LEDGE)dead=true; }
    if(!dead && !w.mine && Math.abs(heroCX() - w.x) < 22 && h.y + h.h > w.y - w.h && h.y + h.h <= w.y + 6) hurtHero(w.damage || 1, w.x);
    if(dead) waves.splice(i, 1);
  }
  for(i = rocks.length - 1; i >= 0; i--){
    var r = rocks[i]; r.t++;
    if(r.state === 'warn'){ if(r.t % 5 === 0) part(r.x + rnd(-10, 10), r.y + 10, 0, rnd(1, 3), 26, 2.5, '#cfd8e6', 'dust', 0.05); if(r.t >= r.delay + 44){ r.state = 'fall'; r.vy = 2; sfx('crack'); } }
    else if(!r.dead){
      r.vy = Math.min(13, r.vy + 0.5); r.y += r.vy;
      if(overlap({ x: r.x - 10, y: r.y + 6, w: 20, h: 38 }, heroHurt())){ hurtHero(1, r.x); shatterRock(r); }
      else if(r.y + 46 >= FLOOR_Y){ shatterRock(r); dust(r.x, FLOOR_Y, 5, 0); }
    }
    if(r.dead) rocks.splice(i, 1);
  }
}

// ---------- The Obsidian Sovereign ----------
// the Sovereign: struck anywhere on the helm and trunk and the roots of the wings; only the trunk hurts to touch
function bossBox(){ return { x: boss.x - 60, y: boss.y - 92, w: 120, h: 162 }; }
function bossCore(){ return { x: boss.x - 40, y: boss.y - 66, w: 80, h: 124 }; }
function bossFly(tx, ty, sp){
  var d = dist(boss.x, boss.y, tx, ty); if(d < sp){ boss.x = tx; boss.y = ty; return true; }
  boss.x += (tx - boss.x) / d * sp; boss.y += (ty - boss.y) / d * sp; boss.dir = tx > boss.x ? 1 : -1; return false;
}
function bossNext(){
  var b = boss, list = b.phase === 1 ? ['dive', 'rake', 'shock', 'stal'] : ['pillar', 'dive', 'lance', 'slam', 'barr', 'stal'];
  var a = list[b.pat % list.length]; b.pat++; b.t = 0; b.second = false;
  b.sovMark=null; b.sovBox=null; b.sovAim=null; b.sovBoxes=null;
  b.state={ dive:'diveMove', shock:'shockMove', stal:'stalMove', barr:'barrMove', slam:'slamTrack',
    rake:'rakeMove', pillar:'pillarMove', lance:'lanceMove' }[a];
}
function bossWaves(x, big){
  sfx('wave'); shake(big ? 12 : 8, 0, 1); dust(x, FLOOR_Y, 14, 0); burst(x, FLOOR_Y - 6, 16, '#7a6cb0', 7, 'rock', 46, 8, 0.45);
  waves.push({ x: x, y: FLOOR_Y, dir: 1, sp: big ? 7 : 5.6, life: 200, h: 40 }, { x: x, y: FLOOR_Y, dir: -1, sp: big ? 7 : 5.6, life: 200, h: 40 });
}
// A turned blow: the Sovereign is thrown back up out of its dive, and its hold on itself is shaken hard. Twice, and it falls.
function bossParried(){
  var b = boss; if(!b || b.dead) return;
  b.grip = (b.grip || 0) + 5; b.gripT = 0; b.flash = 10; sfx('break'); ring(b.x, b.y, 140, 'rgba(255,214,130,0.9)', 26);
  if(b.grip >= gripMax(b)) bossFell(); else { b.state = 'hover'; b.t = 0; b.side = 0; b.second = false; b.y -= 20; }
}
function bossFell(){
  var b = boss; b.grip = 0; b.state = 'fell'; b.t = 0; b.side = 0; b.second = false; b.tx = 0; b.thud = 0; shots = []; sfx('break'); sfx('roar'); hitstop(8); G.flash = Math.max(G.flash, 0.4);
  ring(b.x, b.y, 220, 'rgba(255,214,130,0.95)', 34); banner('Its grip is broken', 'Strike while it lies open', 150);
}
function bossTick(){
  var b = boss; if(!b || b.dead) return;
  var h = hero, hx = heroCX(), p2 = b.phase === 2, X0 = ARENA.x0 + 90, X1 = ARENA.x1 - 90, HOV = FLOOR_Y - 250;
  if(b.flash > 0) b.flash--; b.t++; b.wing += 0.16 + (b.state.indexOf('dive') === 0 ? 0.1 : 0);
  b.shown = lerp(b.shown, b.hp, 0.12); b.glow = lerp(b.glow, /Tell$/.test(b.state) ? 1 : 0, 0.15);
  if(b.state === 'sleep'){ b.x = ARENA.cx; b.y = ARENA.y0 + 3 * T + 20; return; }
  if(b.state === 'rescue'){ sovRescueTick(b); return; }
  if(h.dead && b.state !== 'dying'){ if(bossFly(ARENA.cx, HOV, 3)){} return; }
  if(b.phase === 1 && b.hp <= b.maxHp / 2 && b.state !== 'dying' && b.state !== 'rage'){ b.phase = 2; b.state = 'rage'; b.t = 0; b.inv = true; b.pat = 0; b.tx=0; b.side=0; b.second=false; shots = []; waves=[]; rocks=[]; }
  if(sovMoveTick(b,hx)){ if(b.grip > 0 && ++b.gripT > 150) b.grip=Math.max(0,b.grip-0.02); return; }
  switch(b.state){
    case 'intro':
      if(b.t === 1) banner('The Obsidian Sovereign', 'It keeps this cavern for the Choir. It wants the birds for eyes.', 260);
      if(b.t === 40){ sfx('roar'); shake(10, 0, 0); }
      bossFly(ARENA.cx, HOV, 2.4); if(b.t >= 130) bossNext(); break;
    case 'hover':
      bossFly(clamp(hx + (b.x < hx ? -150 : 150), X0, X1), HOV + Math.sin(b.t * 0.08) * 12, 3.2);
      if(b.t >= (p2 ? 34 : 58)) bossNext(); break;
    case 'diveMove':
      if(!b.side) b.side = hx < ARENA.cx ? 1 : -1;
      if(bossFly(b.side > 0 ? X1 : X0, FLOOR_Y - 300, 8) || b.t > 90){ b.state = 'diveTell'; b.t = 0; sfx('tell', 0.5); b.dir = -b.side; }
      break;
    case 'diveTell':
      if(b.t >= (b.second ? 20 : (p2 ? 30 : 44))){
        b.state = 'dive'; b.t = 0; b.sx = b.x; b.sy = b.y; b.pxT = clamp(hx, X0, X1); b.pyT = FLOOR_Y - 56; b.ex = b.side > 0 ? X0 : X1; b.ey = FLOOR_Y - 290; b.cy2 = 2 * b.pyT - (b.sy + b.ey) / 2; sfx('roar');
      } break;
    case 'dive':
      var D = p2 ? 60 : 78, u = b.t / D;
      if(b.t === Math.round(D * 0.5) - 20) glint(b.x, b.y + 20, true);
      b.x = (1 - u) * (1 - u) * b.sx + 2 * (1 - u) * u * b.pxT + u * u * b.ex; b.y = (1 - u) * (1 - u) * b.sy + 2 * (1 - u) * u * b.cy2 + u * u * b.ey;
      b.dir = b.ex > b.sx ? 1 : -1;
      if(b.t % 3 === 0) part(b.x - b.dir * 40, b.y, 0, 0, 20, 12, 'rgba(150,110,255,0.5)', 'glow', 0);
      if(u >= 1){ if(p2 && !b.second){ b.second = true; b.side = -b.side; b.state = 'diveTell'; b.t = 0; sfx('tell', 0.5); } else { b.side = 0; b.state = 'hover'; b.t = 0; } }
      break;
    case 'shockMove':
      if(!b.tx) b.tx = clamp(hx + (hx < ARENA.cx ? 230 : -230), X0, X1);
      if(bossFly(b.tx, FLOOR_Y - b.h / 2, 7)){ b.state = 'shockTell'; b.t = 0; b.tx = 0; sfx('tell', 0.5); dust(b.x, FLOOR_Y, 10, 0); shake(5, 0, 1); b.dir = hx > b.x ? 1 : -1; }
      break;
    case 'shockTell': if(b.t >= 40){ sfx('roar'); bossWaves(b.x, false); b.state = 'grounded'; b.t = 0; } break;
    case 'grounded': if(b.t >= (p2 ? 60 : 84)){ b.state = 'hover'; b.t = 0; } break;
    case 'stalMove':
      if(bossFly(ARENA.cx, ARENA.y0 + 130, 7)){ b.state = 'stalTell'; b.t = 0; sfx('tell', 0.5); } break;
    case 'stalTell':
      if(b.t >= 36){
        sfx('roar'); shake(9, 0, 1); var n = p2 ? 8 : 5;
        for(var i = 0; i < n; i++){ var rx = clamp(hx + (i - (n - 1) / 2) * 78 + rnd(-22, 22), ARENA.x0 + 30, ARENA.x1 - 30); rocks.push({ x: rx, y: ARENA.y0 + (Math.abs(rx - ARENA.cx) > 11 * T ? 2.2 * T : 0) - 4, vy: 0, state: 'warn', t: 0, delay: i * 11 }); }
        b.state = 'wait'; b.t = 0; b.waitFor = 80;
      } break;
    case 'barrMove': if(bossFly(ARENA.cx, FLOOR_Y - 240, 7)){ b.state = 'barrTell'; b.t = 0; sfx('tell', 0.5); } break;
    case 'barrTell':
      if(b.t === 36 || b.t === 62){
        sfx('shoot'); sfx('shatter'); var off = b.t === 62 ? Math.PI / 12 : 0;
        for(var k = 0; k < 12; k++){ var an = k / 12 * 6.283 + off; shots.push({ x: b.x + Math.cos(an) * 40, y: b.y + Math.sin(an) * 30, vx: Math.cos(an) * 4.1, vy: Math.sin(an) * 4.1, r: 8, owner: b, refl: false, life: 200, kind: 'shard' }); }
      }
      if(b.t >= 100){ b.state = 'hover'; b.t = 0; } break;
    case 'slamTrack':
      bossFly(clamp(hx, X0, X1), FLOOR_Y - 310, 6.5);
      if(b.t >= 46){ b.state = 'slamTell'; b.t = 0; sfx('tell', 0.4); } break;
    case 'slamTell': b.y -= 0.6; if(b.t >= 26){ b.state = 'slamFall'; b.t = 0; sfx('swing', 2); } break;
    case 'slamFall':
      b.y += 21; if(b.t % 2 === 0) part(b.x + rnd(-40, 40), b.y - 30, 0, -2, 18, 10, 'rgba(150,110,255,0.5)', 'glow', 0);
      if(b.y >= FLOOR_Y - b.h / 2){ b.y = FLOOR_Y - b.h / 2; sfx('slam'); bossWaves(b.x, true); hitstop(4); b.state = 'stuck'; b.t = 0; }
      break;
    case 'stuck': if(b.t >= 124){ b.state = 'hover'; b.t = 0; } break;
    // its grip broken: it comes down out of the air and lies open
    case 'fell': b.y = Math.min(FLOOR_Y - b.h / 2, b.y + 9); if(b.t === 1 || (b.t < 30 && b.y >= FLOOR_Y - b.h / 2 && !b.thud)){ if(b.y >= FLOOR_Y - b.h / 2){ b.thud = 1; sfx('slam'); shake(10, 0, 1); dust(b.x, FLOOR_Y, 12, 0); } } if(b.t >= 130){ b.state = 'hover'; b.t = 0; b.grip = 0; b.thud = 0; } break;
    case 'wait': if(b.t >= b.waitFor){ b.state = 'hover'; b.t = 0; } else bossFly(clamp(hx + (b.x < hx ? -200 : 200), X0, X1), HOV, 2.4); break;
    case 'rage':
      bossFly(ARENA.cx, HOV, 4);
      if(b.t === 20){ sfx('roar'); shake(14, 0, 0); G.flash = 0.6; ring(b.x, b.y, 260, 'rgba(180,130,255,0.9)', 40); banner('The Obsidian Sovereign molts', 'The inner shell wakes', 124); }
      if(b.t===36||b.t===56||b.t===76){
        var sig = b.t===56?-1:1;
        burst(b.x+sig*68,b.y-18,17,'#d5a7fc',7,'shard',52,7);
        sfx('shatter');shake(5,sig,0);
      }
      if(b.t % 6 === 0) burst(b.x + rnd(-50, 50), b.y + rnd(-30, 30), 3, '#b48cff', 5, 'shard', 30, 5);
      if(b.t >= 100){ b.inv = false; b.state = 'hover'; b.t = 0; } break;
    case 'dying':
      b.y = Math.min(FLOOR_Y - b.h / 2, b.y + 1.4);
      if(b.t % 8 === 0){ burst(b.x + rnd(-60, 60), b.y + rnd(-40, 40), 10, '#b48cff', 7, 'shard', 50, 6); sfx('shatter'); shake(6, 0, 0); }
      if(b.t >= 110){
        b.state='rescue';b.t=0;b.inv=true;
        G.flash=0.66;sfx('slam');shake(13,0,1);
        burst(b.x,b.y,68,'#d9c0ff',10,'shard',80,7);ring(b.x,b.y,285,'rgba(242,222,255,.88)',44);
      } break;
  }
  if(b.grip > 0 && ++b.gripT > 150) b.grip = Math.max(0, b.grip - 0.02);
  if(!h.dead && (b.state === 'dive' || b.state === 'slamFall') && overlap(bossCore(), heroHurt())){
    hurtHero(2, b.x, false, b);
  }
}
