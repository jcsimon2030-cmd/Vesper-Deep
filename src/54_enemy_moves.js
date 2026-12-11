// Level-one choreography. Each attack has a pre-hit tell, active beats, and
// an opening. Counts are 60 Hz simulation ticks, not render frames.
var ENEMY_MOVES = {
  lunge: { tell:28, recover:44 },
  stomp: { tell:42, recover:62, wave:5.2 },
  bash: { tell:27, first:2, last:7, reach:69, damage:1, recover:38, open:26 },
  slam: { tell:42, first:4, last:8, reach:104, damage:2, recover:60, open:44 },
  strafe: { tell:26, lock:14, duration:42, end:0.70, first:9, last:26, open:28 },
  ambush: { tell:40, lock:25, duration:58, end:0.70, first:17, last:38, open:38 },
  bolt: { tell:54, lock:38, cool:110, open:32, speed:4.3 },
  volley: { tell:62, lock:40, cool:132, open:44, speed:4.8 },
  // the Warden's shield charge: from range, a long gold tell with the path marked on the floor, then a run behind the shield.
  // Jump it, turn it at the last moment, or throw the claw at the shield to wrench it aside. It ends open.
  rush: { tell:38, speed:6.4, dur:46, reach:50, path:250, damage:1, recover:62, open:44, min:190, max:380, cd:240 },
  // the Tender's root snare: from range she drives her blade into the soil; the ground under where he stood is marked, then thorns come up through it
  snare: { tell:46, lock:22, rise:7, active:12, life:42, w:72, h:104, recover:48, min:210, max:440, cd:210, thornK:0.6, plainK:2.2 },
  // the Courier: every third charge is a burst of three; too close and he hops back out of reach
  burst: { gap:9, n:3, spread:0.075 },
  hop: { near:120, t:22, speed:3.2, lift:12 },
  // the patrol bird lets a knot of dust fall when it passes over him
  drop: { cd:150, grav:0.22, near:48 }
};
function enemyState(e, state){ e.state = state; e.t = 0; }
function threatNear(e){
  // Avoid stacking tells into one unavoidable attack in a 240 px scrum.
  // Nothing is serialized across rooms, and a completed burst never waits.
  // Near him counts as well as near it: a snare or a lash lands at his feet from far off, so two of those would stack there too.
  var hx = hero.x + hero.w / 2, hy = hero.y + hero.h / 2;
  for(var j = 0; j < thorns.length; j++) if(Math.abs(thorns[j].x - hx) < 200 && Math.abs(thorns[j].y - hy) < 136) return true;
  for(var i = 0; i < enemies.length; i++){
    var q = enemies[i];
    if(q === e || q.dead || q.dying) continue;
    if(q.state === 'tell' && q.moveId === 'snare' && Math.abs(q.x + q.w / 2 - hx) < ENEMY_MOVES.snare.max + 40) return true;
    if((Math.abs(q.x - e.x) >= 240 || Math.abs(q.y - e.y) >= 136) && (Math.abs(q.x + q.w / 2 - hx) >= 260 || Math.abs(q.y + q.h / 2 - hy) >= 136)) continue;
    if(q.state === 'tell' || q.state === 'charge' || q.state === 'strike' || q.state === 'dive' || q.state === 'lunge' || q.state === 'rush' || q.state === 'lash') return true;
  }
  return false;
}
function enemyWave(e, dir, vel, lift, life){
  var x = e.x + e.w / 2, y = e.y + e.h;
  // Start on the actual ledge this enemy stands on, not the boss room floor.
  waves.push({x:x + (dir > 0 ? 18 : -18), y:y, dir:dir, sp:vel, life:life, h:lift, ledge:true, damage:2});
}
function shotMuzzle(e){
  return [e.x + e.w / 2 + (e.ground ? e.dir * 42 : 0),
    e.ground ? e.y + e.h - 62 : e.y + e.h / 2 + (e.bird ? 0 : 22)];
}
function lockEnemyAim(e, hx, hy){
  e.aimX = hx; e.aimY = hy; e.aimLocked = true;
}
function enemyAimLine(e, x, y, far){
  if(!e.aimLocked || e.state !== 'charge' || e.dying) return;
  var v = e.bird === 'elite' ? ENEMY_MOVES.volley : ENEMY_MOVES.bolt;
  var dx = e.aimX - x, dy = e.aimY - y, d = Math.min(far, Math.hypot(dx,dy));
  if(d < 12) return;
  var th = Math.atan2(dy,dx), n = e.bird === 'elite' || e.burst ? 1 : 0, spr = e.burst ? ENEMY_MOVES.burst.spread : 0.19;
  ctx.save();ctx.lineWidth=1.15;ctx.setLineDash([6,8]);
  ctx.strokeStyle = 'rgba(255,225,153,' + (0.24 + 0.45 * clamp((e.t - v.lock) / (v.tell - v.lock),0,1)) + ')';
  for(var i=-n;i<=n;i++){
    var a = th + i * spr;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d);ctx.stroke();
  }
  ctx.restore();
}
function birdSwoopMove(e){return e.bird === 'patrol' ? ENEMY_MOVES.strafe : ENEMY_MOVES.ambush;}
function birdCanHit(e){
  var m = birdSwoopMove(e);
  return e.state === 'dive' && e.t >= m.first && e.t <= m.last;
}
function finishBirdPass(e){
  enemyState(e,'landOpen');
  e.cool = e.bird === 'patrol' ? 52 : 72;
}
function foeGroundTell(cx, y, face, wide, colour, u){
  ctx.save();ctx.translate(cx,y);ctx.scale(face,1);
  ctx.fillStyle = colour + (0.08 + u * 0.13) + ')';ctx.fillRect(0,-7,wide,7);
  ctx.strokeStyle = colour + (0.42 + u * 0.30) + ')';ctx.beginPath();ctx.moveTo(0,-2);ctx.lineTo(wide,-2);ctx.stroke();
  ctx.restore();
}
function birdAimTell(e){
  if(!e.aimLocked || e.state !== 'tell' || e.dying)return;
  var x=e.aimX,y=e.aimY, r=15 + Math.sin(e.t*0.7)*3;
  ctx.save();ctx.strokeStyle='rgba(255,225,157,0.76)';ctx.lineWidth=1.15;ctx.beginPath();
  ctx.moveTo(x-r,y);ctx.lineTo(x,y-r*0.45);ctx.lineTo(x+r,y);ctx.lineTo(x,y+r*0.45);ctx.closePath();ctx.stroke();
  ctx.restore();
}
