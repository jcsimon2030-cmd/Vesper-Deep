// ---------- The Tuned: people who gave their voices to the lattice. Ceramic shells, cable hair, one lit visor, moss in the seams. ----------
var TN = { plate: '#aab3ba', plateHi: '#dfe6ea', plateLo: '#6c7780', suit: '#161b24', joint: '#0b0e14', moss: '#3f8a3a', mossHi: '#8ed45c', cable: '#232a38' };
function seg(x0, y0, x1, y1, w, col){ ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = w + 2.4; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); }
function cableLine(x0, y0, x1, y1, sag, w, col){ ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = w + 1.6; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag, x1, y1); ctx.stroke(); ctx.strokeStyle = col || TN.cable; ctx.lineWidth = w; ctx.stroke(); }
function mossTuft(x, y, r){ ctx.fillStyle = TN.moss; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.55, 0, 0, 6.283); ctx.fill(); ctx.fillStyle = TN.mossHi; ctx.beginPath(); ctx.ellipse(x - r * 0.2, y - r * 0.2, r * 0.5, r * 0.25, 0, 0, 6.283); ctx.fill(); }
// a Tuned head, facing +x: ceramic skull-helm, dark face well, one visor bar, cables off the back of the skull
function tunedHead(x, y, r, visor, t, ph, tilt, lit){
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt || 0);
  for(var k = 0; k < 3; k++){ var sw = Math.sin(t * 2.2 + ph + k * 1.3) * r * 0.35; cableLine(-r * 0.5, -r * 0.2 + k * r * 0.3, -r * (1.9 + k * 0.35), r * (0.5 + k * 0.5) + sw, r * 0.5, Math.max(1.2, r * 0.2)); }
  ctx.beginPath(); ctx.moveTo(-r, r * 0.5); ctx.quadraticCurveTo(-r * 1.05, -r, 0, -r); ctx.quadraticCurveTo(r * 1.05, -r * 0.95, r, r * 0.1); ctx.lineTo(r * 0.55, r * 0.95); ctx.lineTo(-r * 0.5, r * 0.95); ctx.closePath();
  ctx.fillStyle = TN.plate; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.fillStyle = TN.plateHi; ctx.beginPath(); ctx.ellipse(-r * 0.25, -r * 0.55, r * 0.45, r * 0.22, -0.3, 0, 6.283); ctx.fill();
  poly([-r * 0.05, -r * 0.28, r * 0.98, -r * 0.3, r * 0.92, r * 0.4, r * 0.5, r * 0.62, -r * 0.05, r * 0.45], TN.joint, 1.2);
  ctx.fillStyle = visor; ctx.fillRect(r * 0.12, -r * 0.08, r * 0.72, Math.max(1.6, r * 0.22));
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-r * 0.6, -r * 0.1); ctx.lineTo(-r * 0.2, r * 0.9); ctx.stroke();
  ctx.restore();
  if(lit) glowAt(lit, x + r * 0.5, y, r * 5, 0.55);
}
// Husk: a Tuned torso that lost its legs and never noticed, dragging itself along by the arms
function drawSlime(e, cx, by, t){
  if(e.tall && FOE.tender) return drawTender(e, cx, by, t);
  if(e.mite) return drawMite(e, cx, by, t);
  var w = e.tall ? 34 : e.w, h = e.tall ? 26 : e.h, d = e.dir < 0 ? -1 : 1, st = e.state, tell = st === 'tell', u = tell ? clamp(e.t / 28, 0, 1) : 0, cr = Math.sin(t * 6 + e.ph);
  var rear = tell ? u : (st === 'lunge' ? -0.3 : 0), slump = st === 'recover' ? 1 - Math.min(1, e.t / 30) : 0;
  var visor = tell ? '#ffffff' : (st === 'lunge' ? '#ffd27a' : '#7ff0ff');
  ctx.save(); ctx.translate(cx + (tell ? Math.sin(e.t * 2.3) * 1.5 * u : 0), by); ctx.scale(d, 1);
  // severed spine and cables trailing behind
  for(var k = 0; k < 3; k++) cableLine(-w * 0.35, -h * 0.3, -w * (0.75 + k * 0.14), -2 + Math.sin(t * 5 + e.ph + k) * 3, 4, 2.2 - k * 0.4, k === 1 ? '#3a4660' : TN.cable);
  ctx.fillStyle = 'rgba(127,240,255,0.8)'; ctx.fillRect(-w * 0.8, -3 + Math.sin(t * 5 + e.ph) * 3, 2.5, 2.5);
  // back arm
  var reach = st === 'lunge' ? w * 0.75 : w * (0.42 + cr * 0.13);
  seg(w * 0.1, -h * 0.55 - rear * h * 0.3, reach - w * 0.25, -1, 4.2, TN.suit);
  // torso plate, low and hunched
  var top = -h * (0.92 + rear * 0.5 - slump * 0.25);
  poly([-w * 0.45, -2, -w * 0.5, -h * 0.5, -w * 0.15, top + h * 0.12, w * 0.3, top, w * 0.42, -h * 0.35 - rear * h * 0.3, w * 0.2, -2], TN.suit, 2);
  poly([-w * 0.46, -h * 0.45, -w * 0.15, top + h * 0.1, w * 0.28, top - 1, w * 0.2, top + h * 0.34, -w * 0.3, -h * 0.2], TN.plate, 1.6);
  poly([-w * 0.15, top + h * 0.1, w * 0.28, top - 1, w * 0.12, top + h * 0.14], TN.plateHi, 0);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-w * 0.2, top + h * 0.3); ctx.lineTo(w * 0.1, top + h * 0.36); ctx.stroke();
  mossTuft(-w * 0.22, top + h * 0.16, w * 0.13); mossTuft(-w * 0.4, -h * 0.42, w * 0.09);
  // head, low to the ground, lifts on the tell
  tunedHead(w * 0.42, top + h * 0.2 - rear * h * 0.25 + slump * h * 0.2, Math.max(6, h * 0.3), visor, t, e.ph, -0.25 - rear * 0.5 + slump * 0.5);
  // front arm, clawing forward
  var fr = st === 'lunge' ? w * 0.95 : w * (0.5 - cr * 0.13), ey = top + h * 0.45;
  seg(w * 0.16, ey, w * 0.34 + (fr - w * 0.4) * 0.5, ey - h * 0.22 + Math.max(0, -cr) * 3, 4.6, TN.plateLo);
  seg(w * 0.34 + (fr - w * 0.4) * 0.5, ey - h * 0.22 + Math.max(0, -cr) * 3, fr, -1.5 - Math.max(0, cr) * 3, 4, TN.plate);
  poly([fr - 2, -4 - Math.max(0, cr) * 3, fr + 6, -3, fr + 7, 0, fr - 2, 0], TN.plateHi, 1.3);
  ctx.restore();
  glowAt(tell ? 'gold' : 'teal', cx + d * w * 0.45, by - h * 0.7, tell ? 110 + Math.sin(e.t * 0.9) * 20 : 54, tell ? 0.6 : 0.4); addLight(cx, by - 14, 90, 0.5);
}
// Seraph: a Tuned torso strung from the ceiling by its own cables, with two blade vanes for wings
function drawShrieker(e, cx, cy, t){
  var st = e.state, hang = st === 'hang', tell = st === 'tell', inv = hang || tell, d = (e.vx || 0) < 0 ? -1 : 1;
  var open = hang ? 0.06 : (tell ? 1 : 0.8), flap = inv ? 0 : Math.sin(e.anim * (st === 'dive' ? 28 : 18)) * 0.5, visor = tell ? '#ffffff' : (st === 'dive' ? '#ff9a6a' : '#c9a0ff');
  if(inv){ cableLine(cx - 4, cy - 16, cx - 2, cy - 4, 0, 2); cableLine(cx + 5, cy - 16, cx + 2, cy - 4, 0, 1.6, '#3a4660'); }
  ctx.save(); ctx.translate(cx, cy + (tell ? Math.sin(e.t * 1.7) * 1.2 : 0)); if(inv) ctx.scale(1, -1); ctx.scale(d, 1);
  for(var s = -1; s <= 1; s += 2){
    for(var k = 0; k < 3; k++){
      var a = (-0.35 + flap - k * 0.42) * open + (1 - open) * 1.35, ln = (30 - k * 6) * (0.45 + 0.55 * open), bx = s * 6, by2 = -7 + k * 2, tx = bx + s * Math.cos(a) * ln, ty = by2 + Math.sin(a) * ln;
      poly([bx, by2 - 1.5, tx, ty - 1, tx + s * 2, ty + 3, bx, by2 + 3], k === 0 ? TN.plate : TN.plateLo, 1.3);
      ctx.strokeStyle = tell ? 'rgba(255,240,190,0.9)' : 'rgba(190,150,255,0.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(bx, by2 + 2.6); ctx.lineTo(tx + s * 2, ty + 2.6); ctx.stroke();
    }
  }
  // tapering torso, ribs open to a core, cable tail
  cableLine(0, 8, -3 + Math.sin(t * 6 + e.ph) * 3, 21, 0, 2.2); cableLine(1, 8, 4 + Math.sin(t * 5 + e.ph + 1) * 3, 17, 0, 1.4, '#3a4660');
  poly([-7, -9, 7, -9, 8, 0, 3, 10, -3, 10, -8, 0], TN.suit, 1.8); poly([-7, -9, 7, -9, 6, -3, -6, -3], TN.plate, 1.2);
  ctx.fillStyle = tell ? '#fff3c0' : '#b48cff'; ctx.beginPath(); ctx.arc(0, 2, 2.4, 0, 6.283); ctx.fill();
  mossTuft(-5, -9, 3.5);
  tunedHead(1, -16, 6.5, visor, t, e.ph, 0.15);
  ctx.restore();
  glowAt(tell ? 'gold' : 'violet', cx, cy, tell ? 130 + Math.sin(e.t * 0.8) * 20 : 60, tell ? 0.6 : 0.3);
}
// Warden: stood guard until the moss took it. A hard-light shield, a pylon blade.
function drawSentinel(e, cx, by, t){
  if(FOE.warden) return drawWardenArt(e, cx, by, t);
  var d = e.dir, st = e.state, kneel = st === 'stagger', turnU = st === 'turn' ? e.t / 24 : 0, walk = st === 'walk' ? Math.sin(e.anim * 6) : 0, tell = st === 'tell';
  ctx.save(); ctx.translate(cx, by); ctx.scale(d * (1 - turnU * 2 < 0 ? -1 : 1) * Math.max(0.15, Math.abs(1 - turnU * 2)), 1);
  var hip = kneel ? -22 : -32, bodyTop = hip - 30 + (kneel ? 6 : 0);
  var ba = -0.3;
  if(tell) ba = lerp(-0.3, -2.5, ease(e.t / 30)); else if(st === 'strike') ba = lerp(-2.5, 1.1, ease(e.t / 5)); else if(st === 'recover') ba = lerp(1.1, -0.3, ease(e.t / 46)); else if(kneel) ba = 1.5;
  // blade arm: a pylon that carries a hard-light edge
  ctx.save(); ctx.translate(4, bodyTop + 8); ctx.rotate(ba);
  if(tell) glowAt('gold', 0, -44, 90, 0.5 + 0.3 * Math.sin(e.t * 0.7));
  seg(0, 0, 0, -16, 5, TN.suit); poly([-3, -14, 3, -14, 3.5, -30, -3.5, -30], TN.plateLo, 1.5);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = tell ? 'rgba(255,240,190,0.95)' : 'rgba(127,240,255,0.8)'; ctx.beginPath(); ctx.moveTo(-3, -30); ctx.lineTo(3, -30); ctx.lineTo(1.5, -62); ctx.lineTo(0, -68); ctx.lineTo(-1.5, -62); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(0, -66); ctx.stroke();
  ctx.restore();
  if(st === 'strike' && e.t < 9){ ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.7 * (1 - e.t / 9); ctx.fillStyle = '#bff6ff'; ctx.beginPath(); ctx.moveTo(4, bodyTop - 60); ctx.quadraticCurveTo(90, bodyTop - 40, 70, 0); ctx.quadraticCurveTo(60, bodyTop - 10, 4, bodyTop - 30); ctx.closePath(); ctx.fill(); ctx.restore(); }
  // legs: dark undersuit with ceramic greaves
  if(kneel){ poly([-12, 0, -8, hip, 4, hip, 2, -10, 14, -10, 14, 0], TN.suit, 1.8); poly([4, -10, 14, -10, 14, -3, 5, -3], TN.plateLo, 1.2); }
  else {
    poly([-12 + walk * 4, 0, -9, hip, -1, hip, -2 + walk * 4, 0], TN.suit, 1.8); poly([-12 + walk * 4, 0, -11 + walk * 3, -16, -3 + walk * 3, -16, -2 + walk * 4, 0], TN.plateLo, 1.3);
    poly([2 - walk * 4, 0, 1, hip, 10, hip, 13 - walk * 4, 0], TN.suit, 1.8); poly([2 - walk * 4, 0, 2 - walk * 3, -16, 11 - walk * 3, -16, 13 - walk * 4, 0], TN.plate, 1.3);
  }
  // torso: ribbed suit, a chest plate, the core showing through a crack
  poly([-13, hip + 2, -15, bodyTop + 6, -8, bodyTop, 9, bodyTop, 15, bodyTop + 6, 12, hip + 2], TN.suit, 2);
  poly([-12, bodyTop + 18, -14, bodyTop + 6, -8, bodyTop + 1, 9, bodyTop + 1, 14, bodyTop + 6, 11, bodyTop + 18, 0, bodyTop + 23], TN.plate, 1.6);
  poly([-14, bodyTop + 6, -8, bodyTop + 1, 2, bodyTop + 1, -6, bodyTop + 12], TN.plateHi, 0);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1; for(var r = 0; r < 3; r++){ ctx.beginPath(); ctx.moveTo(-10, hip - 3 - r * 4); ctx.lineTo(10, hip - 3 - r * 4); ctx.stroke(); }
  ctx.fillStyle = kneel ? '#40606a' : '#7ff0ff'; poly([3, bodyTop + 8, 7, bodyTop + 13, 3, bodyTop + 18, 0, bodyTop + 13], ctx.fillStyle, 1.2);
  mossTuft(-9, bodyTop + 3, 7); mossTuft(8, hip - 3, 5); mossTuft(-11, hip - 12, 4);
  ctx.fillStyle = '#e8b6ff'; ctx.beginPath(); ctx.arc(-12, bodyTop - 1, 1.6, 0, 6.283); ctx.fill(); ctx.beginPath(); ctx.arc(-6, bodyTop - 2.5, 1.3, 0, 6.283); ctx.fill();
  // neck cables and head
  cableLine(-2, bodyTop, -1, bodyTop - 8, 0, 2.4); cableLine(3, bodyTop, 3, bodyTop - 8, 0, 2, '#3a4660');
  tunedHead(1, bodyTop - 13 + (kneel ? 6 : 0), 9.5, kneel ? '#4a6a72' : (tell ? '#ffffff' : '#7ff0ff'), t, e.x * 0.01, kneel ? 0.5 : 0);
  // hard-light shield
  if(e.guard && !kneel){
    var shx = 17 + (st === 'strike' ? -4 : 0), pu = 0.55 + 0.2 * Math.sin(t * 5 + e.x);
    seg(8, bodyTop + 12, shx - 3, hip - 6, 4, TN.plateLo); poly([shx - 5, hip - 10, shx - 1, hip - 10, shx - 1, hip - 2, shx - 5, hip - 2], TN.plate, 1.2);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(100,230,255,' + (0.30 * pu + 0.1) + ')'; ctx.beginPath(); ctx.moveTo(shx, bodyTop - 6); ctx.lineTo(shx + 9, bodyTop + 4); ctx.lineTo(shx + 10, hip + 6); ctx.lineTo(shx + 2, -4); ctx.lineTo(shx - 2, hip + 4); ctx.lineTo(shx - 3, bodyTop + 2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(190,250,255,' + (0.6 + 0.3 * pu) + ')'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(190,250,255,0.45)'; for(var q = 0; q < 4; q++){ var yy = bodyTop + 4 + q * 13; ctx.beginPath(); ctx.moveTo(shx - 2, yy); ctx.lineTo(shx + 4, yy - 4); ctx.lineTo(shx + 9, yy); ctx.stroke(); }
    ctx.restore();
  }
  ctx.restore();
  if(e.guard && !kneel) glowAt('teal', cx + d * 18, by - 34, 90, 0.35);
  glowAt('teal', cx + d * 5, by - 76 + (kneel ? 16 : 0), 40, kneel ? 0.15 : 0.5);
  if(kneel && e.t % 30 < 15){ ctx.fillStyle = 'rgba(255,240,180,0.9)'; ctx.font = 'bold 13px ' + FONT; ctx.textAlign = 'center'; ctx.fillText('✦', cx, by - 86); }
}
// Cantor: grown into the ceiling by cable and root, head down, still singing the one note it has left
function drawSpitter(e, cx, top, t){
  if(e.ground && FOE.courier) return drawCourier(e, cx, top + e.h, t);
  var ch = e.state === 'charge' ? e.t / 54 : 0, sway = Math.sin(t * 1.6 + e.ph) * 3, x = cx + sway;
  cableLine(cx - 9, top - 4, x - 6, top + 10, 3, 2.6); cableLine(cx + 8, top - 4, x + 6, top + 10, 3, 2.2, '#3a4660'); cableLine(cx, top - 4, x, top + 9, 0, 3);
  ctx.strokeStyle = TN.moss; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(cx - 13, top - 2); ctx.quadraticCurveTo(cx - 16, top + 12, x - 14 + Math.sin(t * 2 + e.ph) * 2, top + 22); ctx.stroke();
  ctx.save(); ctx.translate(x, top + 20);
  // arms hang past the head
  for(var s = -1; s <= 1; s += 2){ var sw = Math.sin(t * 2 + e.ph + s) * 2 - s * ch * 5; seg(s * 9, -8, s * 13 + sw, 6, 3.6, TN.suit); seg(s * 13 + sw, 6, s * 12 + sw * 1.6, 20, 3.2, TN.plateLo); poly([s * 12 + sw * 1.6 - 2, 19, s * 12 + sw * 1.6 + 2, 19, s * 12 + sw * 1.6, 26], TN.plateHi, 1); }
  poly([-10, -12, 10, -12, 8, 2, 0, 6, -8, 2], TN.suit, 1.8); poly([-10, -12, 10, -12, 9, -5, -9, -5], TN.plate, 1.3); mossTuft(-7, -12, 5); mossTuft(6, -13, 3.5);
  ctx.fillStyle = ch > 0 ? '#f0d8ff' : '#8a5cf0'; ctx.beginPath(); ctx.arc(0, -1, 2.6 + ch * 1.5, 0, 6.283); ctx.fill();
  ctx.save(); ctx.scale(1, -1); tunedHead(0, -11, 7.5, ch > 0.6 ? '#ffffff' : '#c9a0ff', t, e.ph, 1.5708); ctx.restore();
  if(ch > 0){ ctx.fillStyle = '#f0d8ff'; ctx.beginPath(); ctx.arc(0, 22, 2 + ch * 7, 0, 6.283); ctx.fill(); }
  ctx.restore();
  glowAt('violet', x, top + 34, 50 + ch * 120, 0.3 + ch * 0.6); if(ch > 0) addLight(cx, top + 30, 120 * ch, 0.6);
}

function drawBoss(t){
  var b = boss; if(!b || b.dead || b.state==='rescue' || (b.state === 'sleep' && !G.fight && Math.abs(b.x - RX - VIEW_W / 2) > 800)) return;
  var st = b.state, tell = b.glow, p2 = b.phase === 2, grounded = st === 'grounded' || st === 'stuck' || st === 'fell' || st === 'shockTell', sleep = st === 'sleep';
  var flap = sleep ? -0.9 : (grounded ? 0.5 + Math.sin(t * 2) * 0.04 : Math.sin(b.wing) * 0.5), dive = st === 'dive' || st === 'slamFall';
  if(dive) flap = -0.7;
  ctx.save(); ctx.translate(b.x, b.y); if(sleep) ctx.scale(1, -1);
  if(st === 'dying'){ ctx.translate(rnd(-3, 3), rnd(-3, 3)); ctx.globalAlpha = 1 - b.t / 220; }
  var eye = p2 ? '#ff4a6a' : '#c9a0ff';
  if(!drawSovereignBody(b,t)){
  // The Sovereign: the lattice's governing mind, wearing the largest shell it could build. Blade vanes for wings, a halo of cut crystal, roots and cables where legs would be.
  var edge = p2 ? 'rgba(255,120,150,0.85)' : 'rgba(180,140,255,0.8)', dark = '#141024', mid = '#2a2248', pale = p2 ? '#c9b0b8' : '#b9b4cc';
  var white = tell > 0.5 || st === 'dive';
  // halo ring behind the head
  ctx.save(); ctx.translate(0, -34); ctx.rotate(t * (p2 ? 0.9 : 0.35));
  ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 30, 0, 6.283); ctx.stroke(); ctx.strokeStyle = p2 ? '#ff7a96' : '#b48cff'; ctx.lineWidth = 2.4; ctx.stroke();
  for(var hk = 0; hk < 8; hk++){ var ha = hk * 0.7854; poly([Math.cos(ha - 0.09) * 30, Math.sin(ha - 0.09) * 30, Math.cos(ha) * (hk % 2 ? 40 : 48), Math.sin(ha) * (hk % 2 ? 40 : 48), Math.cos(ha + 0.09) * 30, Math.sin(ha + 0.09) * 30], hk % 2 ? '#e8dcff' : (p2 ? '#ff7a96' : '#b48cff'), 1.2); }
  ctx.restore();
  // blade-vane wings
  for(var s = -1; s <= 1; s += 2){
    var span = sleep ? 70 : 168, a0 = -0.5 + flap * (grounded ? 0.3 : 1), sx = s * 26, sy = -16;
    seg(s * 14, -14, sx + s * 12, sy - 6, 7, dark);
    for(var k = 0; k < 6; k++){
      var a = a0 + k * (sleep ? 0.12 : 0.27) + (sleep ? 1.5 : 0), ln = span * (1 - k * 0.1), bx = sx + s * (10 - k * 2), by = sy - 6 + k * 5, tx = bx + s * Math.cos(a) * ln, ty = by + Math.sin(a) * ln, nx = -Math.sin(a) * 7, ny = Math.cos(a) * 7;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + s * Math.cos(a) * ln * 0.3 - s * nx, by + Math.sin(a) * ln * 0.3 - ny); ctx.lineTo(tx, ty); ctx.lineTo(bx + s * Math.cos(a) * ln * 0.55 + s * nx * 1.5, by + Math.sin(a) * ln * 0.55 + ny * 1.5); ctx.closePath();
      var wg = ctx.createLinearGradient(bx, by, tx, ty); wg.addColorStop(0, mid); wg.addColorStop(1, k % 2 ? (p2 ? '#4a1640' : '#3a2a70') : dark);
      ctx.fillStyle = wg; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.strokeStyle = edge; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(tx, ty); ctx.stroke();
    }
  }
  // roots and cables where legs would be
  for(var c = -2; c <= 2; c++){ var sw = Math.sin(t * 2.4 + c * 1.1) * (grounded ? 2 : 7); cableLine(c * 5, 34, c * 9 + sw, 62 + (2 - Math.abs(c)) * 12, 0, 3.4 - Math.abs(c) * 0.6, c % 2 ? '#3a2a70' : TN.cable); }
  ctx.strokeStyle = TN.moss; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-8, 36); ctx.quadraticCurveTo(-18, 52, -12 + Math.sin(t * 2) * 4, 70); ctx.stroke();
  // arms: long, plated, hands open
  for(s = -1; s <= 1; s += 2){
    var raise = (st === 'shockTell' || st === 'slamTell' || st === 'barrTell' || st === 'rage') ? 1 : 0, ex = s * (38 + raise * 8), ey = 6 - raise * 34, hx2 = s * (34 + raise * 20), hy2 = 34 - raise * 62 + Math.sin(t * 2 + s) * 2;
    seg(s * 24, -14, ex, ey, 7, dark); seg(ex, ey, hx2, hy2, 6, mid);
    poly([ex - 5, ey - 6, ex + 5, ey - 6, ex + 4, ey + 6, ex - 4, ey + 6], pale, 1.3);
    for(var f = -1; f <= 1; f++) poly([hx2 + f * 3 - 1.5, hy2, hx2 + f * 3 + 1.5, hy2, hx2 + f * 5 + s * 2, hy2 + (raise ? -13 : 13)], '#e8dcff', 1);
  }
  // torso: obsidian plates over a ribbed core
  poly([-26, -22, -10, -30, 10, -30, 26, -22, 20, 8, 10, 36, -10, 36, -20, 8], dark, 2.6);
  poly([-26, -22, -10, -30, 0, -12, -18, 4], mid, 0); poly([10, -30, 26, -22, 18, 4, 0, -12], '#1e1838', 0);
  poly([-30, -26, -12, -32, -14, -20, -28, -14], pale, 1.5); poly([30, -26, 12, -32, 14, -20, 28, -14], pale, 1.5);
  ctx.strokeStyle = 'rgba(160,130,255,0.35)'; ctx.lineWidth = 1.1; for(var rb = 0; rb < 3; rb++){ ctx.beginPath(); ctx.moveTo(-12 + rb * 2, 14 + rb * 7); ctx.lineTo(12 - rb * 2, 14 + rb * 7); ctx.stroke(); }
  mossTuft(-22, -27, 6); mossTuft(19, -28, 4);
  var pulse = 0.6 + 0.4 * Math.sin(t * (p2 ? 7 : 3.4));
  poly([0, -10, 9, 0, 0, 14, -9, 0], p2 ? '#ff4a6a' : '#8a5cf0', 1.6); poly([0, -10, 9, 0, 0, 0], 'rgba(255,255,255,0.4)', 0);
  // head: a tall crowned helm with one wide visor
  cableLine(-3, -30, -3, -38, 0, 3); cableLine(4, -30, 4, -38, 0, 2.4, '#3a2a70');
  poly([-12, -36, -13, -52, -6, -62, 0, -74, 6, -62, 13, -52, 12, -36, 5, -30, -5, -30], pale, 2);
  poly([-13, -52, -6, -62, 0, -74, -2, -56, -9, -46], '#ecebf5', 0);
  poly([-10, -50, 10, -50, 9, -40, 0, -34, -9, -40], '#0b0914', 1.3);
  ctx.fillStyle = white ? '#ffffff' : eye; poly([-8, -47, 0, -44, 8, -47, 7, -43, 0, -40, -7, -43], ctx.fillStyle, 0);
  poly([-13, -52, -20, -66, -9, -58], p2 ? '#ff7a96' : '#b48cff', 1.4); poly([13, -52, 20, -66, 9, -58], p2 ? '#ff7a96' : '#b48cff', 1.4);
  }
  ctx.restore();
  glowAt(p2 ? 'red' : 'violet', b.x, b.y + 10, 150 + pulse * 40 + tell * 160, 0.35 + tell * 0.45);
  glowAt(p2 ? 'red' : 'violet', b.x, b.y - 30 * (sleep ? -1 : 1), 70, 0.9);
  addLight(b.x, b.y, 260 + tell * 120, 0.8);
  if(b.flash > 0) whiteOut(b.x, b.y, 50, 44);
  if(st === 'stuck' || st === 'grounded' || st === 'fell'){ ctx.fillStyle = 'rgba(255,240,180,' + (0.6 + 0.4 * Math.sin(t * 10)) + ')'; ctx.font = 'bold 20px ' + FONT; ctx.textAlign = 'center'; ctx.fillText('\u2726', b.x, b.y - 84); }
  // telegraph lines
  if(st === 'diveTell'){ ctx.save(); ctx.globalAlpha = 0.25 + 0.25 * Math.sin(b.t * 0.8); ctx.strokeStyle = eye; ctx.lineWidth = 3; ctx.setLineDash([10, 12]); ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.quadraticCurveTo(clamp(heroCX(), ARENA.x0 + 90, ARENA.x1 - 90), 2 * (FLOOR_Y - 56) - (b.y + FLOOR_Y - 290) / 2, b.side > 0 ? ARENA.x0 + 90 : ARENA.x1 - 90, FLOOR_Y - 290); ctx.stroke(); ctx.restore(); }
  if(st === 'slamTell' || st === 'slamTrack'){ ctx.save(); ctx.globalAlpha = st === 'slamTell' ? 0.5 : 0.18; ctx.fillStyle = eye; ctx.fillRect(b.x - 3, b.y + 40, 6, FLOOR_Y - b.y - 40); ctx.beginPath(); ctx.ellipse(b.x, FLOOR_Y - 2, 70, 7, 0, 0, 6.283); ctx.fill(); ctx.restore(); }
}

