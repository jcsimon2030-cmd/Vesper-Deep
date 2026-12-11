// ================= ACTORS: the articulated hero, enemies, boss, objects =================
var INK = '#07060f', D2R = Math.PI / 180;
function ik(ax, ay, bx, by, l1, l2, bend){
  var dx = bx - ax, dy = by - ay, d = Math.sqrt(dx * dx + dy * dy), m = Math.min(d, l1 + l2 - 0.01);
  if(d > m){ bx = ax + dx / d * m; by = ay + dy / d * m; dx = bx - ax; dy = by - ay; d = m; }
  var a = Math.atan2(dy, dx), k = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * (d || 0.001)), -1, 1));
  return [ax + Math.cos(a + bend * k) * l1, ay + Math.sin(a + bend * k) * l1, bx, by];
}
function limb(ax, ay, kx, ky, bx, by, w, col){
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = w + 3; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(kx, ky); ctx.lineTo(bx, by); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(kx, ky); ctx.lineTo(bx, by); ctx.stroke();
}
function poly(pts, fill, lw){
  ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for(var i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath();
  if(fill){ ctx.fillStyle = fill; ctx.fill(); } if(lw !== 0){ ctx.strokeStyle = INK; ctx.lineWidth = lw || 1.6; ctx.lineJoin = 'round'; ctx.stroke(); }
}
// swing angle in degrees for a light or heavy attack at tick tt
function swingAng(a, tt){
  if(a.kind === 'light'){
    var u = easeOut(clamp((tt - 1) / (a.a1 - 1), 0, 1));
    if(a.dirn === 'up') return lerp(-5, -185, u);
    if(a.dirn === 'down') return lerp(15, 160, u);
    if(a.n === 0) return lerp(-145, 40, u);
    if(a.n === 1) return lerp(34, -150, u);
    return lerp(-175, 75, u);
  }
  if(a.kind === 'heavy'){
    if(tt < 10) return lerp(-150, -96, ease(tt / 10));
    if(tt < 20) return -100 - (tt - 10) * 1.4 + Math.sin(tt * 2.6) * 1.5;
    if(tt < 24) return lerp(-114, 80, ease((tt - 20) / 3));
    if(tt < 34) return 80;
    return lerp(80, 60, (tt - 34) / 18);
  }
  return 0;
}
var POSE = { lean: 0, hipY: 25, ang: 90, gx: 13, gy: -38 };
function capeStep(ax, ay, face, h){
  var n = 7, i, c = h.cape;
  if(!c || Math.abs(c[0].x - ax) > 200 || Math.abs(c[0].y - ay) > 200){ c = h.cape = []; for(i = 0; i < n; i++) c.push({ x: ax - face * i * 2, y: ay + i * 8, px: ax - face * i * 2, py: ay + i * 8 }); }
  c[0].x = ax; c[0].y = ay;
  var floorY = h.y + h.h - 1, onG = h.onGround;
  for(i = 1; i < n; i++){
    var p = c[i], vx = (p.x - p.px) * 0.9, vy = (p.y - p.py) * 0.9; p.px = p.x; p.py = p.y;
    p.x += vx - face * 0.16 + Math.sin(G.t * 3 + i) * 0.05; p.y += vy + 0.42;
    if(h.dashT > 0) p.x -= h.dashDir * 1.6;
  }
  for(var it = 0; it < 3; it++) for(i = 1; i < n; i++){
    var a = c[i - 1], b = c[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy) || 0.01, L0 = 8.2;
    if(d > L0 || d < L0 * 0.6){ var k = (d - (d > L0 ? L0 : L0 * 0.6)) / d; b.x -= dx * k; b.y -= dy * k; }
    if(onG && b.y > floorY) b.y = floorY;
  }
  return c;
}
function drawCape(c, face, flash){
  var n = c.length, i, L = [], R = [];
  for(i = 0; i < n; i++){
    var a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)], dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy) || 1, w = 5 + i * 1.9;
    L.push(c[i].x - dy / d * w, c[i].y + dx / d * w); R.push(c[i].x + dy / d * w * 0.8, c[i].y - dx / d * w * 0.8);
  }
  ctx.beginPath(); ctx.moveTo(L[0], L[1]);
  for(i = 1; i < n; i++) ctx.lineTo(L[i * 2], L[i * 2 + 1]);
  // tattered hem
  var ex = c[n - 1].x, ey = c[n - 1].y; ctx.lineTo(lerp(L[n * 2 - 2], ex, 0.4), lerp(L[n * 2 - 1], ey, 0.4) + 5); ctx.lineTo(ex, ey - 1); ctx.lineTo(lerp(R[n * 2 - 2], ex, 0.4), lerp(R[n * 2 - 1], ey, 0.4) + 6);
  for(i = n - 1; i >= 0; i--) ctx.lineTo(R[i * 2], R[i * 2 + 1]);
  ctx.closePath();
  var gr = ctx.createLinearGradient(c[0].x, c[0].y, ex, ey); gr.addColorStop(0, flash ? '#fff' : '#7440c8'); gr.addColorStop(0.55, flash ? '#fff' : '#4a2390'); gr.addColorStop(1, flash ? '#fff' : '#2a1058');
  ctx.fillStyle = gr; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.strokeStyle = 'rgba(190,150,255,0.5)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(c[0].x, c[0].y + 2); for(i = 1; i < n; i++) ctx.lineTo(lerp(c[i].x, L[i * 2], 0.35), lerp(c[i].y, L[i * 2 + 1], 0.35)); ctx.stroke();
  ctx.strokeStyle = 'rgba(20,6,50,0.6)'; ctx.beginPath(); ctx.moveTo(c[1].x, c[1].y); for(i = 2; i < n; i++) ctx.lineTo(lerp(c[i].x, R[i * 2], 0.4), lerp(c[i].y, R[i * 2 + 1], 0.4)); ctx.stroke();
}
function drawFist(x, y, s, glow){
  poly([x - 4.5 * s, y - 1 * s, x - 1 * s, y - 5 * s, x + 4 * s, y - 3.5 * s, x + 5 * s, y + 2 * s, x + 0.5 * s, y + 5 * s, x - 4 * s, y + 3 * s], '#e8203c', 1.5);
  poly([x - 1 * s, y - 5 * s, x + 4 * s, y - 3.5 * s, x + 0.5 * s, y - 0.5 * s], '#ff9aa6', 0);
}
function drawHammer(gx, gy, ang, len, flare){
  var c = Math.cos(ang), s = Math.sin(ang), x0 = gx - c * 9, y0 = gy - s * 9, x1 = gx + c * len, y1 = gy + s * len;
  ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 6.5; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.strokeStyle = '#5a4636'; ctx.lineWidth = 3.6; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.strokeStyle = '#8a7058'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x0 - s, y0 + c); ctx.lineTo(x1 - s, y1 + c); ctx.stroke();
  ctx.save(); ctx.translate(x1, y1); ctx.rotate(ang);
  poly([-9, -15, 7, -17, 11, -11, 11, 11, 7, 17, -9, 15, -11, 8, -11, -8], '#1b1d2e', 2);
  poly([-9, -15, 7, -17, 9, -12, -8, -10], '#3a3e5a', 0);
  ctx.fillStyle = '#0c0d18'; ctx.fillRect(-9, 9, 18, 5);
  poly([0, -7, 6, 0, 0, 7, -6, 0], '#ff2a48', 1.4);
  poly([0, -7, 6, 0, 0, 0], '#ffb0b8', 0);
  ctx.restore();
  glowAt('red', x1, y1, 56 + flare * 70, 0.5 + flare * 0.45);
  return [x1, y1];
}
function drawHeroRig(t, al){
  var h = hero; if(h.dead && G.deadT > 8) return;
  var hx = lerp(h.ox, h.x, al) + PW / 2, feet = lerp(h.oy, h.y, al) + PH, face = h.face, a = h.atk;
  var flash = h.flash > 0;
  if(h.invuln > 0 && !flash && Math.floor(G.frame / 3) % 2 === 0 && h.dashT <= 0 && G.freeze <= 0) ctx.globalAlpha = 0.45;
  // ---- pose ----
  var lean = 0.03, hipY = 25, fA = [-6, 0], fB = [6, 0], ang = 90, gx = 13, gy = -38, hlen = 30, back = false, armB = null, sq = 1, flare = 0, headTilt = 0, snap = false;
  var br = Math.sin(t * 2.2), run = h.onGround && Math.abs(h.vx) > 0.6, p = h.runPhase;
  if(run){
    lean = 0.24; hipY = 23.5 + Math.abs(Math.sin(p)) * 2.6;
    fA = [Math.sin(p) * 12 - 2, -Math.max(0, Math.cos(p)) * 8]; fB = [Math.sin(p + Math.PI) * 12 - 2, -Math.max(0, Math.cos(p + Math.PI)) * 8];
    gx = 7; gy = -hipY - 8 + Math.sin(p * 2) * 1.2; ang = -152 + Math.sin(p * 2) * 4; hlen = 34; armB = [-8 + Math.sin(p) * 8, -hipY - 2];
  } else if(h.onGround){
    hipY = 25 + br * 0.7; gy = -39 - br * 0.7; armB = [-7, -hipY + 2];
  }
  if(!h.onGround){
    back = true; gx = 3; gy = -22; ang = -118; hlen = 34;
    if(h.vy < -2){ lean = 0.1; sq = 1.07; fA = [-7, -9]; fB = [5, -4]; armB = [9, -hipY - 6]; }
    else if(h.vy < 3){ lean = 0.02; fA = [-8, -8]; fB = [7, -7]; armB = [11, -hipY - 12]; }
    else { lean = -0.06; sq = 1.04; fA = [-5, -1]; fB = [7, -5]; armB = [10, -hipY - 22]; }
  }
  if(h.landT > 0 && h.onGround && !a){ var lt = h.landT / 10; hipY -= 7 * lt; sq = 1 - 0.14 * lt; fA[0] -= 3 * lt; fB[0] += 3 * lt; }
  if(h.wall){ lean = -0.14; fA = [9, -3]; fB = [8, -17]; hipY = 25; back = true; gx = -2; gy = -22; ang = -112; armB = [13, -42]; }
  if(h.dashT > 0){ lean = 0.8; hipY = 19; fA = [-15, -5]; fB = [-7, -1]; back = false; gx = -2; gy = -24; ang = 172; hlen = 34; armB = [-10, -20]; sq = 0.9; snap = true; }
  if(h.focusT > 0){ lean = 0.12; hipY = 16; fA = [-8, 0]; fB = [8, 0]; headTilt = 0.3; gx = 13; gy = -30; ang = 90; hlen = 22; flare = h.focusT / 54; armB = [4, -22]; }
  if(a){
    snap = true; back = false;
    if(a.kind === 'light'){
      var u = clamp(a.t / a.a1, 0, 1); ang = swingAng(a, a.t + al); hlen = 34;
      lean = a.dirn === 'fwd' ? 0.14 + 0.26 * u * (a.n === 2 ? 1.4 : 1) : (a.dirn === 'up' ? -0.1 : 0.2);
      var sx = Math.sin(lean) * 19 + 1, sy = -hipY - Math.cos(lean) * 19 + 2; gx = sx + Math.cos(ang * D2R) * 12; gy = sy + Math.sin(ang * D2R) * 12;
      if(h.onGround && a.dirn === 'fwd'){ fA = [-9, 0]; fB = [10 + u * 3, 0]; hipY = 23; }
      armB = [gx - Math.cos(ang * D2R) * 7, gy - Math.sin(ang * D2R) * 7];
    } else if(a.kind === 'heavy'){
      ang = swingAng(a, a.t + al); hlen = 36;
      if(a.t < 22){ var w = clamp(a.t / 20, 0, 1); lean = -0.3 * w; hipY = 25 - 5 * w; flare = w; fA = [-10, 0]; fB = [8, 0]; if(a.t > 10) hx += Math.sin(a.t * 2.4) * 0.8; }
      else { var r = clamp((a.t - 22) / 30, 0, 1); lean = lerp(0.55, 0.1, r); hipY = lerp(18, 25, r); fA = [-11, 0]; fB = [11, 0]; sq = lerp(0.86, 1, r); flare = 1 - r; }
      var sx2 = Math.sin(lean) * 19 + 1, sy2 = -hipY - Math.cos(lean) * 19 + 2; gx = sx2 + Math.cos(ang * D2R) * 13; gy = sy2 + Math.sin(ang * D2R) * 13;
      armB = [gx - Math.cos(ang * D2R) * 8, gy - Math.sin(ang * D2R) * 8];
    } else if(a.kind === 'plunge'){
      if(a.t < 7){ ang = -92; gx = 2; gy = -50; lean = -0.1; flare = a.t / 7; armB = [0, -44]; fA = [-7, -8]; fB = [6, -6]; }
      else { ang = 90; gx = 3; gy = -20; hlen = 38; lean = 0.06; fA = [-6, -12]; fB = [7, -10]; armB = [1, -26]; sq = 1.1; flare = 1; }
    } else if(a.kind === 'rec'){ ang = 82; gx = 12; gy = -22; hipY = 16; lean = 0.3; fA = [-10, 0]; fB = [10, 0]; hlen = 30; armB = [8, -20]; flare = 1 - a.t / 18; sq = 0.9; }
  }
  var k = snap ? 1 : 0.3;
  POSE.lean = lerp(POSE.lean, lean, k); POSE.hipY = lerp(POSE.hipY, hipY, k);
  var da = ang - POSE.ang; while(da > 180) da -= 360; while(da < -180) da += 360;
  POSE.ang = snap ? ang : POSE.ang + da * 0.3; POSE.gx = lerp(POSE.gx, gx, k); POSE.gy = lerp(POSE.gy, gy, k);
  lean = POSE.lean; hipY = POSE.hipY; ang = POSE.ang * D2R; gx = POSE.gx; gy = POSE.gy;
  var Hx = 0, Hy = -hipY, Sx = Math.sin(lean) * 19, Sy = Hy - Math.cos(lean) * 19, hdx = Sx + Math.sin(lean + headTilt) * 10 + 1.5, hdy = Sy - Math.cos(lean + headTilt) * 10;
  // ---- cape (world space, behind everything) ----
  var cape = capeStep(hx + face * (Sx - 3), feet + Sy * sq + 2, face, h);
  drawCape(cape, face, flash);
  ctx.save(); ctx.translate(hx, feet); ctx.scale(face / Math.sqrt(sq), sq);
  var C_LEG = flash ? '#fff' : '#1d1b2e', C_BODY = flash ? '#fff' : '#2b2440', C_ARM = flash ? '#fff' : '#3a2f58';
  if(back) drawHammer(gx, gy, ang, hlen, flare);
  // back arm
  var bsx = Sx - 3, bsy = Sy + 2; if(!armB) armB = [-6, -hipY];
  var ab = ik(bsx, bsy, armB[0], armB[1], 9, 9, 1); limb(bsx, bsy, ab[0], ab[1], ab[2], ab[3], 4.6, C_ARM); drawFist(ab[2], ab[3], 0.85);
  // legs
  var lb = ik(Hx - 2, Hy, fB[0], fB[1] - 2, 13, 13, -1), la = ik(Hx + 2, Hy, fA[0], fA[1] - 2, 13, 13, -1);
  limb(Hx - 2, Hy, lb[0], lb[1], lb[2], lb[3], 5.4, flash ? '#fff' : '#15142a');
  poly([lb[2] - 4, lb[3] - 2, lb[2] + 6, lb[3] - 1, lb[2] + 7, lb[3] + 2, lb[2] - 4, lb[3] + 2], flash ? '#fff' : '#2c2030', 1.4);
  // torso
  var nx = Math.cos(lean), ny = Math.sin(lean);
  poly([Hx - 5.5 * nx, Hy - 5.5 * ny, Sx - 7 * nx, Sy - 7 * ny + 1, Sx + 6.5 * nx, Sy + 6.5 * ny + 1, Hx + 5 * nx, Hy + 5 * ny + 2], C_BODY, 1.8);
  ctx.strokeStyle = '#c9a45a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(Hx - 5 * nx, Hy - 5 * ny - 4); ctx.lineTo(Hx + 5 * nx, Hy + 5 * ny - 3); ctx.stroke();
  limb(Hx + 2, Hy, la[0], la[1], la[2], la[3], 5.6, C_LEG);
  poly([la[2] - 4, la[3] - 2, la[2] + 6.5, la[3] - 1, la[2] + 8, la[3] + 2, la[2] - 4, la[3] + 2], flash ? '#fff' : '#3a2a3c', 1.4);
  // mantle over the shoulders
  poly([Sx - 9, Sy - 2, Sx + 1, Sy - 5, Sx + 9, Sy - 1, Sx + 7, Sy + 7, Sx, Sy + 10, Sx - 8, Sy + 7], flash ? '#fff' : '#6a38bc', 1.8);
  ctx.strokeStyle = 'rgba(200,165,255,0.6)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(Sx - 7, Sy); ctx.lineTo(Sx + 1, Sy - 3); ctx.lineTo(Sx + 7, Sy); ctx.stroke();
  // hair: wild red spikes with a lazy follow-through
  h.hairX = lerp(h.hairX, clamp(-h.vx * face * 1.5, -9, 9), 0.2); h.hairY = lerp(h.hairY, clamp(-h.vy * 0.8, -9, 9), 0.2);
  var SP = [[-158, 15], [-128, 18], [-100, 17], [-74, 14], [-48, 10], [172, 15], [198, 12]];
  for(var i = 0; i < SP.length; i++){
    var aa = SP[i][0] * D2R + lean * 0.6, ln = SP[i][1] + Math.sin(t * 3 + i) * 0.8, kx = Math.cos(aa), ky = Math.sin(aa), wv = i > 4 ? 1.2 : 0.9;
    var tx = hdx + kx * ln + h.hairX * wv, ty = hdy + ky * ln + h.hairY * wv;
    poly([hdx + kx * 5 - ky * 4.5, hdy + ky * 5 + kx * 4.5, tx, ty, hdx + kx * 5 + ky * 4.5, hdy + ky * 5 - kx * 4.5], flash ? '#fff' : (i % 2 ? '#d81e38' : '#f0403a'), 1.5);
  }
  ctx.beginPath(); ctx.arc(hdx - 0.5, hdy, 8.4, 0, 6.283); ctx.fillStyle = flash ? '#fff' : '#c81a34'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
  // the mask
  ctx.save(); ctx.translate(hdx + 2.2, hdy + 0.8); ctx.rotate(lean * 0.5 + headTilt);
  ctx.beginPath(); ctx.moveTo(-3.5, -7.5); ctx.quadraticCurveTo(6.5, -8, 6.8, 0); ctx.quadraticCurveTo(6.5, 6, 1.5, 9.5); ctx.quadraticCurveTo(-4.5, 6, -4.5, 0); ctx.closePath();
  ctx.fillStyle = '#f4f1ea'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = 'rgba(160,170,200,0.45)'; ctx.beginPath(); ctx.moveTo(-3.5, -7); ctx.quadraticCurveTo(-1, 0, 1.5, 9); ctx.quadraticCurveTo(-4.5, 6, -4.5, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(0.2, -0.8, 1.5, 2.5, 0.35, 0, 6.283); ctx.fill(); ctx.beginPath(); ctx.ellipse(4.2, -0.9, 1.3, 2.4, 0.25, 0, 6.283); ctx.fill();
  ctx.strokeStyle = 'rgba(7,6,15,0.5)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(2, -7.5); ctx.lineTo(2.6, -4.6); ctx.lineTo(1.8, -3.4); ctx.stroke();
  ctx.restore();
  // swing smear
  if(a && (a.kind === 'light' || a.kind === 'heavy')){
    var t0 = a.kind === 'light' ? 1 : 20, t1 = a.kind === 'light' ? a.a1 + 3 : 27;
    if(a.t >= t0 && a.t <= t1){
      var px0 = Sx + 1, py0 = Sy + 2, steps = 7, outer = [], inner = [];
      for(var s2 = 0; s2 <= steps; s2++){ var tt = Math.max(t0 - 1, a.t + al - s2 * (a.kind === 'heavy' ? 0.5 : 0.8)), an = swingAng(a, tt) * D2R; outer.push(px0 + Math.cos(an) * 66, py0 + Math.sin(an) * 66); inner.push(px0 + Math.cos(an) * (30 + s2 * 3.5), py0 + Math.sin(an) * (30 + s2 * 3.5)); }
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for(var q = 0; q < steps; q++){
        ctx.globalAlpha = (1 - q / steps) * 0.85;
        ctx.fillStyle = q < 2 ? '#ffd0d8' : (a.kind === 'heavy' || a.n === 2 ? '#ff3a5a' : (q < 4 ? '#ff5a78' : '#a050ff'));
        ctx.beginPath(); ctx.moveTo(outer[q * 2], outer[q * 2 + 1]); ctx.lineTo(outer[q * 2 + 2], outer[q * 2 + 3]); ctx.lineTo(inner[q * 2 + 2], inner[q * 2 + 3]); ctx.lineTo(inner[q * 2], inner[q * 2 + 1]); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
  }
  // front arm and hammer
  if(!back) var head = drawHammer(gx, gy, ang, hlen, flare);
  var fsx = Sx + 2, fsy = Sy + 2, hand = back ? (h.wall ? [14, -40] : [armB[0] - 3, armB[1] + 6]) : [gx, gy];
  var af = ik(fsx, fsy, hand[0], hand[1], 9.5, 9.5, -1); limb(fsx, fsy, af[0], af[1], af[2], af[3], 5, C_ARM); drawFist(af[2], af[3], 1);
  if(flare > 0.05 || h.focusT > 0) glowAt('red', af[2], af[3], 40 + flare * 40, 0.5);
  ctx.restore(); ctx.globalAlpha = 1;
  addLight(hx, feet - 30, 230, 0.95);
  glowAt('violet', hx, feet - 30, 130, 0.10);
}
function drawGhostsRig(){
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for(var i = 0; i < ghosts.length; i++){
    var g = ghosts[i], al = g.life / 16, x = g.x + PW / 2, y = g.y + PH;
    ctx.globalAlpha = al * 0.55; ctx.fillStyle = hero.veil ? '#c9a0ff' : '#7a4ad8';
    ctx.beginPath(); ctx.moveTo(x + g.face * 16, y - 34); ctx.quadraticCurveTo(x + g.face * 4, y - 56, x - g.face * 10, y - 46); ctx.lineTo(x - g.face * 34, y - 22); ctx.lineTo(x - g.face * 14, y - 4); ctx.lineTo(x + g.face * 6, y - 8); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

// ---------- enemies ----------
function whiteOut(x, y, w, h){ ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(x, y, w, h, 0, 0, 6.283); ctx.fill(); ctx.restore(); }
// How hard the dust is holding on: a thin bar over it that fills from the middle as blows shake it, and, once its grip is broken, a mark that it stands open
// (closing as the dust gets its hold back).
function drawGrip(e, cx, t){
  if(e.dying || e.dead) return;
  var m = gripMax(e), top = foeBox(e).y - 12, w = 36, u, s;
  if(e.state === 'stagger'){
    u = clamp(1 - e.t / (e.type === 'sentinel' ? 170 : 100), 0, 1); s = 7 + 1.5 * Math.sin(t * 10);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(cx, top - 8); ctx.rotate(0.7854);
    ctx.strokeStyle = 'rgba(255,224,150,' + (0.45 + 0.5 * u) + ')'; ctx.lineWidth = 2; ctx.strokeRect(-s, -s, s * 2, s * 2); ctx.fillStyle = 'rgba(255,244,210,0.95)'; ctx.fillRect(-2.5, -2.5, 5, 5); ctx.restore();
    ctx.fillStyle = 'rgba(8,10,20,0.7)'; ctx.fillRect(cx - w / 2 - 1, top + 5, w + 2, 4); ctx.fillStyle = '#fff0c0'; ctx.fillRect(cx - w * u / 2, top + 6, w * u, 2);
    glowAt('gold', cx, top - 8, 64, 0.5); return;
  }
  if(!m || !(e.grip > 0.05)) return;
  u = clamp(e.grip / m, 0, 1);
  ctx.fillStyle = 'rgba(8,10,20,0.7)'; ctx.fillRect(cx - w / 2 - 1, top - 1, w + 2, 5);
  ctx.fillStyle = u > 0.66 ? '#ffb24a' : '#ffe2a0'; ctx.fillRect(cx - w * u / 2, top, w * u, 3);
}
function drawEnemies(t){
  drawThorns(t);
  for(var i = 0; i < enemies.length; i++){
    var e = enemies[i], cx = e.x + e.w / 2, by = e.y + e.h;
    if(cx < RX - 120 || cx > RX + VIEW_W + 120 || by < RY - 120 || e.y > RY + VIEW_H + 120) continue;
    if(e.type === 'cantor'){ drawCantor(e, t); drawCantorRing(e); drawDustOn(e, t); drawGrip(e, cx, t); continue; }
    if(e.type === 'swarm'){ drawSwarm(e, t); if(e.state !== 'dormant' && e.state !== 'rise') drawGrip(e, cx, t); continue; }
    var bird = e.bird && BIRDA, ks = bird ? 1 : e.type === 'slime' ? (e.tall && FOE.tender ? 1 : e.mite ? 1.2 : 1.4) : e.type === 'shrieker' ? 1.45 : e.type === 'sentinel' ? (FOE.warden ? 1 : 1.0) : (e.ground && FOE.courier ? 1 : 1.3), py = bird ? e.y + e.h / 2 : e.type === 'spitter' ? e.y : (e.type === 'shrieker' ? e.y + e.h / 2 : by), fl = e.flash > 0 ? 1 : 0;
    ctx.save(); ctx.translate(cx + (fl ? rnd(-2.5, 2.5) : 0), py); ctx.scale(ks * (1 + fl * 0.08), ks * (1 - fl * 0.06)); ctx.translate(-cx, -py);
    if(e.dying && !painted(e)){ var dcy = e.y + e.h / 2; ctx.translate(cx, dcy); ctx.rotate((e.kdir || 1) * (e.bird === 'elite' ? Math.min(e.t, 40) * 0.012 : Math.min(e.t, 44) * 0.11)); ctx.translate(-cx, -dcy); ctx.globalAlpha = 0.9; }
    if(bird) drawBird(e, cx, e.y + e.h / 2, t);
    else if(e.type === 'slime') drawSlime(e, cx, by, t);
    else if(e.type === 'shrieker') drawShrieker(e, cx, e.y + e.h / 2, t);
    else if(e.type === 'sentinel') drawSentinel(e, cx, by, t);
    else drawSpitter(e, cx, e.y, t);
    ctx.restore();
    drawDustOn(e, t); drawGrip(e, cx, t);
    // the flash of a blow: bright for an instant, then out of the way so the flinch can be seen
    if(fl){ var gw = Math.min(e.w, 40), ga = clamp((e.flash - 4) / 5, 0, 1); glowAt('white', cx, e.y + e.h / 2, gw * 2.1, 0.55 * ga); glowAt('gold', cx, e.y + e.h / 2, gw * 4.4, 0.7 * ga); }
  }
}
function drawSlimeRig(e, cx, by, t){
  var w = e.w * 0.62, h = e.h * 1.15, tell = e.state === 'tell', sx = 1, sy = 1, tr = 0;
  if(tell){ var u = e.t / 28; sy = 1 - 0.34 * u; sx = 1 + 0.26 * u; tr = Math.sin(e.t * 2.3) * 1.6 * u; }
  else if(e.state === 'lunge'){ sy = 1.22; sx = 0.84; }
  else if(e.state === 'recover'){ sy = 0.86 + Math.min(1, e.t / 30) * 0.14; sx = 1.1; }
  else { sy = 1 + Math.sin(t * 5 + e.ph) * 0.06; sx = 1 - Math.sin(t * 5 + e.ph) * 0.05; }
  ctx.save(); ctx.translate(cx + tr, by); ctx.scale(sx, sy);
  // crystals grown into its back
  for(var k = 0; k < 3; k++){ var a = (-1.9 + k * 0.5 + (e.dir < 0 ? 0.6 : 0)), l = h * (0.55 + k % 2 * 0.25); poly([Math.cos(a) * w * 0.5 - 4, -h * 0.55, Math.cos(a) * (w * 0.5 + l * 0.4), -h * 0.6 + Math.sin(a) * l, Math.cos(a) * w * 0.5 + 4, -h * 0.5], k % 2 ? '#bff6ff' : '#6fd8f0', 1.3); }
  ctx.beginPath(); ctx.moveTo(-w, 0); ctx.bezierCurveTo(-w * 1.05, -h * 0.9, -w * 0.4, -h, 0, -h); ctx.bezierCurveTo(w * 0.4, -h, w * 1.05, -h * 0.9, w, 0); ctx.closePath();
  var gr = ctx.createLinearGradient(0, -h, 0, 0); gr.addColorStop(0, '#5fe0cf'); gr.addColorStop(0.6, '#1f7a80'); gr.addColorStop(1, '#0e3a46');
  ctx.fillStyle = gr; ctx.fill(); ctx.strokeStyle = tell ? 'rgba(255,255,255,' + (0.5 + 0.5 * Math.sin(e.t * 0.9)) + ')' : INK; ctx.lineWidth = tell ? 3 : 2; ctx.stroke();
  ctx.fillStyle = 'rgba(220,255,250,0.5)'; ctx.beginPath(); ctx.ellipse(-w * 0.35, -h * 0.68, w * 0.22, h * 0.12, -0.5, 0, 6.283); ctx.fill();
  ctx.fillStyle = tell ? '#fff' : '#eafff0'; var ex = e.dir * w * 0.28;
  ctx.beginPath(); ctx.ellipse(ex - 5, -h * 0.42, 2.6, tell ? 2 : 3.6, 0, 0, 6.283); ctx.fill(); ctx.beginPath(); ctx.ellipse(ex + 6, -h * 0.42, 2.6, tell ? 2 : 3.6, 0, 0, 6.283); ctx.fill();
  ctx.restore();
  glowAt('teal', cx, by - h * 0.5, tell ? 150 : 80, tell ? 0.5 : 0.2); addLight(cx, by - 14, 90, 0.5);
}
function drawShriekerRig(e, cx, cy, t){
  var st = e.state, tell = st === 'tell', open = st === 'hang' ? 0.08 : (tell ? 1 : 0.75), flap = st === 'hang' ? 0 : Math.sin(e.anim * (st === 'dive' ? 28 : 18)) * (tell ? 0.1 : 0.45);
  ctx.save(); ctx.translate(cx, cy); if(st === 'hang' || tell) ctx.scale(1, -1);
  for(var s = -1; s <= 1; s += 2){
    var a = (-0.5 + flap) * open, wl = 12 + 26 * open, tx = s * Math.cos(a) * wl, ty = Math.sin(a) * wl - 2;
    poly([s * 5, -6, tx, ty - 10 * open, tx + s * 8 * open, ty + 2, tx - s * 4, ty + 9, s * (4 + wl * 0.5), 9 + 3 * open, s * 3, 10], tell ? '#5a3a9a' : '#2c2050', 1.6);
    ctx.strokeStyle = 'rgba(190,150,255,0.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(s * 5, -4); ctx.lineTo(tx, ty - 8 * open); ctx.stroke();
  }
  poly([-8, -9, -11, -19, -4, -12, 4, -12, 11, -19, 8, -9, 9, 6, 0, 13, -9, 6], '#1c1436', 1.8);
  ctx.fillStyle = tell ? '#fff' : '#ffb04a'; ctx.beginPath(); ctx.ellipse(-3.5, -3, 2, tell ? 3 : 2, 0, 0, 6.283); ctx.fill(); ctx.beginPath(); ctx.ellipse(3.5, -3, 2, tell ? 3 : 2, 0, 0, 6.283); ctx.fill();
  ctx.restore();
  glowAt(tell ? 'gold' : 'violet', cx, cy, tell ? 130 + Math.sin(e.t * 0.8) * 20 : 50, tell ? 0.6 : 0.2);
}
function drawSentinelRig(e, cx, by, t){
  var d = e.dir, st = e.state, kneel = st === 'stagger', turnU = st === 'turn' ? e.t / 24 : 0, walk = st === 'walk' ? Math.sin(e.anim * 6) : 0;
  ctx.save(); ctx.translate(cx, by); ctx.scale(d * (1 - turnU * 2 < 0 ? -1 : 1) * Math.max(0.15, Math.abs(1 - turnU * 2)), 1);
  var hip = kneel ? -22 : -32, bodyTop = hip - 30 + (kneel ? 6 : 0);
  // blade arm (behind)
  var ba = -0.3;
  if(st === 'tell') ba = lerp(-0.3, -2.5, ease(e.t / 30)); else if(st === 'strike') ba = lerp(-2.5, 1.1, ease(e.t / 5)); else if(st === 'recover') ba = lerp(1.1, -0.3, ease(e.t / 46)); else if(kneel) ba = 1.5;
  ctx.save(); ctx.translate(4, bodyTop + 8); ctx.rotate(ba);
  if(st === 'tell') glowAt('gold', 0, -44, 90, 0.5 + 0.3 * Math.sin(e.t * 0.7));
  poly([-3, 0, 3, 0, 4, -14, -4, -14], '#2a3a40', 1.5);
  poly([-4, -14, 4, -14, 5, -56, 0, -66, -5, -56], st === 'tell' ? '#fff3c0' : '#aecbd6', 1.8);
  ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-2, -16); ctx.lineTo(-2, -58); ctx.stroke();
  ctx.restore();
  if(st === 'strike' && e.t < 9){ ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.7 * (1 - e.t / 9); ctx.fillStyle = '#fff0b0'; ctx.beginPath(); ctx.moveTo(4, bodyTop - 60); ctx.quadraticCurveTo(90, bodyTop - 40, 70, 0); ctx.quadraticCurveTo(60, bodyTop - 10, 4, bodyTop - 30); ctx.closePath(); ctx.fill(); ctx.restore(); }
  // legs
  if(kneel){ poly([-12, 0, -8, hip, 4, hip, 2, -10, 14, -10, 14, 0], '#22323a', 1.8); }
  else { poly([-12 + walk * 4, 0, -9, hip, -1, hip, -2 + walk * 4, 0], '#22323a', 1.8); poly([2 - walk * 4, 0, 1, hip, 10, hip, 13 - walk * 4, 0], '#2a3c44', 1.8); }
  // body plate and moss
  poly([-13, hip + 2, -15, bodyTop + 6, -8, bodyTop, 9, bodyTop, 15, bodyTop + 6, 12, hip + 2], '#3f525c', 2);
  poly([-13, hip + 2, -15, bodyTop + 6, -10, bodyTop + 2, -7, hip + 2], '#5d7682', 0);
  ctx.fillStyle = '#4f9a3c'; ctx.beginPath(); ctx.ellipse(-8, bodyTop + 5, 7, 4, 0.3, 0, 6.283); ctx.fill(); ctx.beginPath(); ctx.ellipse(8, hip - 4, 5, 3, 0, 0, 6.283); ctx.fill();
  ctx.fillStyle = '#86d05a'; ctx.beginPath(); ctx.ellipse(-9, bodyTop + 3.5, 4, 2, 0.3, 0, 6.283); ctx.fill();
  // helm
  var hy = bodyTop - 9 + (kneel ? 5 : 0);
  poly([-9, hy + 9, -10, hy - 4, -4, hy - 12, 5, hy - 12, 10, hy - 3, 10, hy + 9], '#34464f', 2);
  poly([-1, hy - 12, 2, hy - 22, 4, hy - 12], '#4f9a3c', 1.4);
  ctx.fillStyle = INK; ctx.fillRect(0, hy - 3, 10, 4);
  ctx.fillStyle = kneel ? '#5a7a80' : (st === 'tell' ? '#fff' : '#7ff0ff'); ctx.fillRect(4, hy - 2.5, 4, 3);
  // shield
  if(e.guard && !kneel){
    var shx = 15 + (st === 'strike' ? -4 : 0);
    poly([shx - 7, bodyTop + 2, shx + 7, bodyTop - 2, shx + 10, hip, shx + 4, -6, shx - 5, -10, shx - 8, hip], '#6fa0b2', 2.2);
    poly([shx - 5, bodyTop + 4, shx + 2, bodyTop + 1, shx + 2, -10, shx - 5, -12], '#a8d4e0', 0);
    poly([shx, hip - 12, shx + 5, hip - 4, shx, hip + 4, shx - 5, hip - 4], '#7ff0ff', 1.3);
  }
  ctx.restore();
  if(e.guard && !kneel) glowAt('teal', cx + d * 16, by - 34, 80, 0.3);
  if(kneel && e.t % 30 < 15){ ctx.fillStyle = 'rgba(255,240,180,0.9)'; ctx.font = 'bold 13px ' + FONT; ctx.textAlign = 'center'; ctx.fillText('✦', cx, by - 86); }
}
function drawSpitterRig(e, cx, top, t){
  var ch = e.state === 'charge' ? e.t / 54 : 0, sway = Math.sin(t * 1.6 + e.ph) * 3;
  ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx, top - 4); ctx.quadraticCurveTo(cx + sway, top + 6, cx + sway, top + 12); ctx.stroke();
  ctx.strokeStyle = '#4a2c6a'; ctx.lineWidth = 3; ctx.stroke();
  ctx.save(); ctx.translate(cx + sway, top + 20);
  for(var s = -1; s <= 1; s++){ var a = s * (0.5 + ch * 0.5); poly([s * 5 - 4, -4, s * 5 + 4, -4, Math.sin(a) * 20 + s * 4, 16 + Math.cos(a) * 6 - Math.abs(s) * 4, s * 5, 4], '#7a3ca8', 1.5); }
  ctx.beginPath(); ctx.ellipse(0, 0, 13, 11, 0, 0, 6.283); ctx.fillStyle = '#34184e'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = 'rgba(200,150,255,0.45)'; ctx.beginPath(); ctx.ellipse(-4, -4, 5, 3, -0.4, 0, 6.283); ctx.fill();
  if(ch > 0){ ctx.fillStyle = '#f0d8ff'; ctx.beginPath(); ctx.arc(0, 14, 2 + ch * 7, 0, 6.283); ctx.fill(); }
  ctx.restore();
  glowAt('violet', cx + sway, top + 34, 50 + ch * 120, 0.3 + ch * 0.6); if(ch > 0) addLight(cx, top + 30, 120 * ch, 0.6);
}
function drawBossRig(t){
  var b = boss; if(!b || b.dead || (b.state === 'sleep' && !G.fight && Math.abs(b.x - RX - VIEW_W / 2) > 800)) return;
  var st = b.state, tell = b.glow, p2 = b.phase === 2, grounded = st === 'grounded' || st === 'stuck' || st === 'fell' || st === 'shockTell', sleep = st === 'sleep';
  var flap = sleep ? -0.9 : (grounded ? 0.5 + Math.sin(t * 2) * 0.04 : Math.sin(b.wing) * 0.5), dive = st === 'dive' || st === 'slamFall';
  if(dive) flap = -0.7;
  ctx.save(); ctx.translate(b.x, b.y); if(sleep) ctx.scale(1, -1);
  if(st === 'dying'){ ctx.translate(rnd(-3, 3), rnd(-3, 3)); ctx.globalAlpha = 1 - b.t / 220; }
  var eye = p2 ? '#ff4a6a' : '#c9a0ff';
  for(var s = -1; s <= 1; s += 2){
    var span = sleep ? 60 : 170, a1 = -0.35 + flap * (grounded ? 0.3 : 1), sx = s * 30, sy = -14;
    var ex = sx + s * Math.cos(a1) * span * 0.55, ey = sy + Math.sin(a1) * span * 0.55 - 20, tx = ex + s * Math.cos(a1 + 0.5) * span * 0.6, ty = ey + Math.sin(a1 + 0.5) * span * 0.6;
    var m1x = lerp(sx, tx, 0.75) , m1y = lerp(sy, ty, 0.75) + 62, m2x = lerp(sx, tx, 0.45), m2y = lerp(sy, ty, 0.45) + 78, m3x = lerp(sx, tx, 0.2), m3y = sy + 64;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(tx, ty);
    ctx.quadraticCurveTo(lerp(tx, m1x, 0.5), lerp(ty, m1y, 0.5) - 16, m1x, m1y); ctx.quadraticCurveTo(lerp(m1x, m2x, 0.5), lerp(m1y, m2y, 0.5) - 22, m2x, m2y); ctx.quadraticCurveTo(lerp(m2x, m3x, 0.5), lerp(m2y, m3y, 0.5) - 22, m3x, m3y); ctx.lineTo(s * 14, 26); ctx.closePath();
    var wg = ctx.createLinearGradient(sx, sy, tx, ty + 60); wg.addColorStop(0, '#1a1232'); wg.addColorStop(1, p2 ? '#4a1640' : '#2c1c5c');
    ctx.fillStyle = wg; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.strokeStyle = p2 ? 'rgba(255,120,150,0.55)' : 'rgba(180,140,255,0.5)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(m1x, m1y); ctx.moveTo(ex, ey); ctx.lineTo(m2x, m2y); ctx.moveTo(sx, sy); ctx.lineTo(m3x, m3y); ctx.stroke();
    poly([ex - 3, ey + 2, ex + s * 6, ey - 16, ex + 4, ey + 1], '#d9c8ff', 1.3);
  }
  // obsidian body, faceted
  poly([-34, -22, -14, -40, 14, -40, 34, -22, 40, 6, 24, 34, 0, 44, -24, 34, -40, 6], '#141024', 2.6);
  poly([-34, -22, -14, -40, 0, -18, -22, 4], '#2a2248', 0); poly([14, -40, 34, -22, 22, 4, 0, -18], '#1e1838', 0);
  poly([-22, 4, 0, -18, 22, 4, 0, 44], '#0e0b1c', 0);
  ctx.strokeStyle = 'rgba(160,130,255,0.35)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-14, -40); ctx.lineTo(0, -18); ctx.lineTo(14, -40); ctx.moveTo(0, -18); ctx.lineTo(0, 44); ctx.moveTo(-22, 4); ctx.lineTo(0, -18); ctx.lineTo(22, 4); ctx.stroke();
  // crown of crystal horns
  var hc = p2 ? '#ff7a96' : '#b48cff';
  poly([-22, -34, -34, -70, -12, -42], hc, 1.8); poly([22, -34, 34, -70, 12, -42], hc, 1.8); poly([-6, -40, 0, -62, 6, -40], '#e8dcff', 1.6);
  poly([-30, -26, -52, -44, -34, -18], '#3a2a70', 1.6); poly([30, -26, 52, -44, 34, -18], '#3a2a70', 1.6);
  // heart crystal and eyes
  var pulse = 0.6 + 0.4 * Math.sin(t * (p2 ? 7 : 3.4));
  poly([0, 2, 10, 14, 0, 30, -10, 14], p2 ? '#ff4a6a' : '#8a5cf0', 1.6); poly([0, 2, 10, 14, 0, 14], 'rgba(255,255,255,0.4)', 0);
  ctx.fillStyle = (tell > 0.5 || st === 'dive') ? '#fff' : eye;
  poly([-22, -16, -8, -12, -10, -6, -20, -8], ctx.fillStyle, 1.2); ctx.fillStyle = (tell > 0.5 || st === 'dive') ? '#fff' : eye; poly([22, -16, 8, -12, 10, -6, 20, -8], ctx.fillStyle, 1.2);
  poly([-7, -2, -3, 8, -1, -2], '#f2ecff', 1); poly([7, -2, 3, 8, 1, -2], '#f2ecff', 1);
  ctx.restore();
  glowAt(p2 ? 'red' : 'violet', b.x, b.y + 10, 150 + pulse * 40 + tell * 160, 0.35 + tell * 0.45);
  glowAt(p2 ? 'red' : 'violet', b.x - 15, b.y - 11, 44, 0.8); glowAt(p2 ? 'red' : 'violet', b.x + 15, b.y - 11, 44, 0.8);
  addLight(b.x, b.y, 260 + tell * 120, 0.8);
  if(b.flash > 0) whiteOut(b.x, b.y, 50, 44);
  if(st === 'stuck' || st === 'grounded' || st === 'fell'){ ctx.fillStyle = 'rgba(255,240,180,' + (0.6 + 0.4 * Math.sin(t * 10)) + ')'; ctx.font = 'bold 20px ' + FONT; ctx.textAlign = 'center'; ctx.fillText('✦', b.x, b.y - 84); }
  // telegraph lines
  if(st === 'diveTell'){ ctx.save(); ctx.globalAlpha = 0.25 + 0.25 * Math.sin(b.t * 0.8); ctx.strokeStyle = eye; ctx.lineWidth = 3; ctx.setLineDash([10, 12]); ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.quadraticCurveTo(clamp(heroCX(), ARENA.x0 + 90, ARENA.x1 - 90), 2 * (FLOOR_Y - 56) - (b.y + FLOOR_Y - 290) / 2, b.side > 0 ? ARENA.x0 + 90 : ARENA.x1 - 90, FLOOR_Y - 290); ctx.stroke(); ctx.restore(); }
  if(st === 'slamTell' || st === 'slamTrack'){ ctx.save(); ctx.globalAlpha = st === 'slamTell' ? 0.5 : 0.18; ctx.fillStyle = eye; ctx.fillRect(b.x - 3, b.y + 40, 6, FLOOR_Y - b.y - 40); ctx.beginPath(); ctx.ellipse(b.x, FLOOR_Y - 2, 70, 7, 0, 0, 6.283); ctx.fill(); ctx.restore(); }
}

// ---------- objects ----------
function crystalShape(x, y, w, h, c0, c1, lean){
  ctx.save(); ctx.translate(x, y); ctx.rotate(lean || 0);
  poly([-w, 0, -w, -h * 0.72, 0, -h, w, -h * 0.72, w, 0], c1, 1.6); poly([-w, 0, -w, -h * 0.72, 0, -h, -w * 0.2, -h * 0.7, -w * 0.2, 0], c0, 0);
  ctx.restore();
}
function drawItems(t){
  var i, e, x, y;
  for(i = 0; i < L.shards.length; i++){
    if(G.gotShard[i]) continue; var s = L.shards[i]; x = s[0]; y = s[1];
    if(x < RX - 30 || x > RX + VIEW_W + 30 || y < RY - 30 || y > RY + VIEW_H + 30) continue;
    y += Math.sin(t * 2.4 + i * 0.7) * 2.5; var tw = 0.75 + 0.25 * Math.sin(t * 5 + i);
    glowAt('teal', x, y, 34, 0.5 * tw);
    ctx.beginPath(); ctx.moveTo(x, y - 7); ctx.lineTo(x + 4.5, y); ctx.lineTo(x, y + 7); ctx.lineTo(x - 4.5, y); ctx.closePath(); ctx.fillStyle = '#9ff3ff'; ctx.fill(); ctx.strokeStyle = '#0b3a4a'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#f2ffff'; ctx.beginPath(); ctx.moveTo(x, y - 7); ctx.lineTo(x + 4.5, y); ctx.lineTo(x, y); ctx.closePath(); ctx.fill();
  }
  for(i = 0; i < items.length; i++){
    e = items[i]; x = e.px; y = e.py;
    if(x < RX - 160 || x > RX + VIEW_W + 160 || y < RY - 160 || y > RY + VIEW_H + 200) continue;
    var hit = e.hitT > 0 ? e.hitT / 40 : 0, wob = Math.sin(e.hitT * 0.9) * hit * 0.25;
    switch(e.type){
      case 'npc': drawNpc(e, t); break;
      case 'lore':
        poly([x - 13, y, x - 11, y - 28, x - 4, y - 36, x + 6, y - 35, x + 12, y - 26, x + 13, y], '#33495a', 2); poly([x - 13, y, x - 11, y - 28, x - 4, y - 36, x - 3, y], '#4a667a', 0);
        ctx.strokeStyle = 'rgba(150,240,255,' + (0.5 + 0.4 * Math.sin(t * 2 + e.ph)) + ')'; ctx.lineWidth = 1.5;
        for(var k = 0; k < 3; k++){ ctx.beginPath(); ctx.moveTo(x - 6, y - 26 + k * 7); ctx.lineTo(x + 6 - (k === 2 ? 5 : 0), y - 26 + k * 7); ctx.stroke(); }
        glowAt('teal', x, y - 20, 70, 0.3); addLight(x, y - 20, 90, 0.5); break;
      case 'way':
        var on = G.way === e.id, pu = 0.7 + 0.3 * Math.sin(t * 2.2 + e.ph);
        poly([x - 16, y, x - 12, y - 12, x + 12, y - 12, x + 16, y], '#2c4050', 2);
        poly([x - 8, y - 12, x - 7, y - 58, x, y - 66, x + 7, y - 58, x + 8, y - 12], '#3d5668', 2); poly([x - 8, y - 12, x - 7, y - 58, x, y - 66, x - 1, y - 12], '#54748a', 0);
        crystalShape(x, y - 64, 6, 24, on ? '#f2ffff' : '#9fd0e0', on ? '#7fe7ff' : '#3a7a90');
        ctx.strokeStyle = 'rgba(150,240,255,' + (on ? pu : 0.3) + ')'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x, y - 36, 4.5, 0, 6.283); ctx.moveTo(x, y - 46); ctx.lineTo(x, y - 20); ctx.stroke();
        glowAt('teal', x, y - 76, on ? 150 : 70, (on ? 0.6 : 0.25) * pu + hit); addLight(x, y - 60, on ? 220 : 120, 0.8); break;
      case 'elixir':
        if(e.got) break; y = y - 34 + Math.sin(t * 2 + e.ph) * 4;
        glowAt('red', x, y, 120, 0.55 + 0.2 * Math.sin(t * 3)); addLight(x, y, 150, 0.8);
        ctx.beginPath(); ctx.arc(x, y + 4, 10, 0, 6.283); ctx.fillStyle = 'rgba(255,220,230,0.25)'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
        ctx.beginPath(); ctx.arc(x, y + 4, 8.4, 0.15, Math.PI - 0.15); ctx.closePath(); ctx.fillStyle = '#e01838'; ctx.fill();
        ctx.fillStyle = '#ff8098'; ctx.fillRect(x - 7.5, y + 4.5, 15, 1.5);
        poly([x - 3.5, y - 5, x - 3.5, y - 11, x + 3.5, y - 11, x + 3.5, y - 5], 'rgba(255,220,230,0.35)', 1.6);
        poly([x - 4.5, y - 11, x, y - 19, x + 4.5, y - 11], '#ff5a78', 1.4);
        ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.ellipse(x - 4, y, 1.6, 3.2, 0.4, 0, 6.283); ctx.fill(); break;
      case 'relic':
        poly([x - 22, y, x - 16, y - 10, x + 16, y - 10, x + 22, y], '#30264e', 2); poly([x - 12, y - 10, x - 9, y - 30, x + 9, y - 30, x + 12, y - 10], '#46387a', 2);
        if(!e.got){
          // while the Cantor holds the note the Veil is held in it: dim, and bound in his teal
          var held = !cantorDone(), ga0 = ctx.globalAlpha; if(held) ctx.globalAlpha = ga0 * 0.4;
          var ry = y - 62 + Math.sin(t * 1.8) * 5; glowAt('violet', x, ry, 190, 0.7); addLight(x, ry, 260, 1);
          ctx.save(); ctx.translate(x, ry); ctx.rotate(t * 0.6); ctx.strokeStyle = '#e8d8ff'; ctx.lineWidth = 2; ctx.strokeRect(-13, -13, 26, 26); ctx.rotate(-t * 1.2); ctx.strokeStyle = '#b48cff'; ctx.strokeRect(-9, -9, 18, 18); ctx.restore();
          poly([x, ry - 9, x + 6, ry, x, ry + 9, x - 6, ry], '#f6f0ff', 1.4);
          ctx.globalAlpha = ga0;
          if(held){ ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(140,250,225,' + (0.45 + 0.2 * Math.sin(t * 3)) + ')'; ctx.lineWidth = 2; for(var hk = 0; hk < 3; hk++){ ctx.beginPath(); ctx.ellipse(x, ry, 24 + hk * 3, 8, hk * 1.05 + t * 0.4, 0, 6.283); ctx.stroke(); } ctx.restore(); }
        } break;
      case 'bell':
        var big = e.heavy, col = big ? ['#ffe9a8', '#c8902c'] : [shadeColor(TONE_COL[e.tone === 2 ? 0 : 2], 0.5), TONE_COL[e.tone === 2 ? 0 : 2]], bh = big ? 84 : 62;
        poly([x - 14, y, x - 10, y - 8, x + 10, y - 8, x + 14, y], '#2c3c4c', 2);
        ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x - 12, y - 8); ctx.lineTo(x - 12, y - bh); ctx.quadraticCurveTo(x, y - bh - 16, x + 12, y - bh); ctx.lineTo(x + 12, y - 8); ctx.stroke();
        ctx.strokeStyle = '#4a6274'; ctx.lineWidth = 4; ctx.stroke();
        ctx.save(); ctx.translate(x, y - bh - 4); ctx.rotate(wob);
        if(big){ poly([-4, 4, -13, 34, -16, 52, 16, 52, 13, 34, 4, 4], col[1], 2); poly([-4, 4, -13, 34, -16, 52, -6, 52, -4, 30], col[0], 0); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 56, 4, 0, 6.283); ctx.fill(); }
        else { poly([-6, 6, -6, 34, 0, 44, 6, 34, 6, 6, 0, 0], col[1], 1.8); poly([-6, 6, -6, 34, 0, 44, -1, 6, 0, 0], col[0], 0); }
        ctx.restore();
        glowAt(big ? 'gold' : (e.tone === 2 ? 'teal' : 'gold'), x, y - bh + 24, 90 + hit * 120, 0.35 + hit * 0.6); addLight(x, y - 40, 130, 0.6); break;
      case 'tone':
        var tc = TONE_COL[e.idx];
        poly([x - 12, y, x - 9, y - 8, x + 9, y - 8, x + 12, y], '#2c3050', 2);
        crystalShape(x, y - 8, 9, 54 + e.idx * 5, shadeColor(tc, 0.55), tc, wob * 0.4);
        glowAt(['teal', 'violet', 'gold', 'red'][e.idx], x, y - 40, 80 + hit * 160, 0.35 + hit * 0.6); addLight(x, y - 40, 110, 0.6); break;
      case 'mural':
        ctx.fillStyle = 'rgba(12,16,34,0.85)'; ctx.strokeStyle = '#6a6a9a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.rect(x - 86, y - 30, 172, 54); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(160,160,220,0.35)'; ctx.strokeRect(x - 80, y - 24, 160, 42);
        for(var m = 0; m < 4; m++){
          var mx = x - 60 + m * 40, lit = e.solved || e.lit === m || (!e.solved && m < G.seq), mc = TONE_COL[e.order[m]];
          ctx.globalAlpha = lit ? 1 : 0.28; poly([mx, y - 18, mx + 10, y - 3, mx, y + 12, mx - 10, y - 3], mc, 1.5); ctx.globalAlpha = 1;
          if(lit) glowAt(['teal', 'violet', 'gold', 'red'][e.order[m]], mx, y - 3, 70, 0.7);
          ctx.fillStyle = 'rgba(200,200,240,0.6)'; for(var d2 = 0; d2 <= m; d2++) ctx.fillRect(mx - m * 3 + d2 * 6 - 1, y + 15, 2.5, 2.5);
        }
        if(e.wrongT > 0){ ctx.fillStyle = 'rgba(255,60,80,' + e.wrongT / 60 + ')'; ctx.fillRect(x - 86, y - 30, 172, 54); }
        addLight(x, y, 160, 0.5); break;
      case 'lever':
        poly([x - 12, y, x - 8, y - 10, x + 8, y - 10, x + 12, y], '#2c3c4c', 2);
        ctx.save(); ctx.translate(x, y - 10); ctx.rotate(e.pulled ? -0.8 : 0.8); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -30); ctx.stroke(); ctx.strokeStyle = '#7a8fa0'; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = e.pulled ? '#7fe7ff' : '#ffb04a'; ctx.beginPath(); ctx.arc(0, -32, 5, 0, 6.283); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore();
        glowAt(e.pulled ? 'teal' : 'gold', x, y - 36, 70, 0.4); break;
      case 'bulb':
        var bs = 1 - Math.sin(Math.min(1, e.hitT / 20) * Math.PI) * 0.3, by2 = y + Math.sin(t * 1.5 + e.ph) * 3;
        var sg = ctx.createLinearGradient(0, by2, 0, by2 + 90); sg.addColorStop(0, 'rgba(60,170,150,0.8)'); sg.addColorStop(1, 'rgba(60,170,150,0)');
        ctx.strokeStyle = sg; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, by2 + 8); ctx.quadraticCurveTo(x + Math.sin(t + e.ph) * 6, by2 + 50, x - 4, by2 + 90); ctx.stroke();
        ctx.save(); ctx.translate(x, by2); ctx.scale(1 / bs, bs);
        for(var pt = -2; pt <= 2; pt++) poly([pt * 4 - 3, 6, pt * 9, -8 - (2 - Math.abs(pt)) * 6, pt * 4 + 3, 6], pt % 2 ? '#7fe7ff' : '#c8fbff', 1.4);
        ctx.beginPath(); ctx.ellipse(0, 7, 12, 6, 0, 0, 6.283); ctx.fillStyle = '#2a8f9a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke(); ctx.restore();
        glowAt('teal', x, by2, 90 + e.hitT * 4, 0.45); addLight(x, by2, 120, 0.6); break;
      case 'exit':
        var op = G.bossDead;
        poly([x - 34, y, x - 34, y - 96, x - 20, y - 122, x + 20, y - 122, x + 34, y - 96, x + 34, y], '#2a2644', 2.4);
        ctx.beginPath(); ctx.moveTo(x - 22, y); ctx.lineTo(x - 22, y - 90); ctx.quadraticCurveTo(x, y - 116, x + 22, y - 90); ctx.lineTo(x + 22, y); ctx.closePath();
        var eg = ctx.createLinearGradient(0, y - 110, 0, y); eg.addColorStop(0, op ? '#f6fbff' : '#141226'); eg.addColorStop(1, op ? '#8fd8ff' : '#0a0916'); ctx.fillStyle = eg; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
        if(op){ glowAt('white', x, y - 56, 300, 0.7); addLight(x, y - 56, 360, 1); } break;
    }
  }
}
function drawProjectiles(t){
  var i;
  for(i = 0; i < shots.length; i++){
    var s = shots[i]; glowAt(s.kind==='sovereignLance' ? 'gold' : s.refl ? 'red' : 'violet', s.x, s.y, s.r * 6, 0.8); addLight(s.x, s.y, 90, 0.6);
    if(s.kind === 'sovereignLance'){
      ctx.save();ctx.translate(s.x,s.y);ctx.rotate(Math.atan2(s.vy,s.vx));
      poly([17,0,0,9,-24,0,0,-9],s.refl?'#fff6c9':'#ffd281',2);
      poly([16,0,0,3,-10,0,0,-3],'#fff7dc',0);ctx.restore();
    } else if(s.kind === 'shard'){ var a = Math.atan2(s.vy, s.vx); ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(a); poly([12, 0, 0, 5, -10, 0, 0, -5], s.refl ? '#ffb0c0' : '#c9a0ff', 1.3); ctx.restore(); }
    else { ctx.fillStyle = s.refl ? '#ffd0d8' : '#f0d8ff'; ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 0.7, 0, 6.283); ctx.fill(); }
  }
  for(i = 0; i < waves.length; i++){
    var w = waves[i], hh = w.h * Math.min(1, w.life / 8);
    if(w.cantor){ drawCantorWave(w); continue; }
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    var gr = ctx.createLinearGradient(0, w.y - hh, 0, w.y); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, w.mine ? 'rgba(255,110,140,0.9)' : w.cantor ? 'rgba(130,245,220,0.95)' : 'rgba(180,130,255,0.95)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(w.x - w.dir * 26, w.y); ctx.quadraticCurveTo(w.x + w.dir * 4, w.y - hh * 0.5, w.x + w.dir * 8, w.y - hh); ctx.quadraticCurveTo(w.x + w.dir * 16, w.y - hh * 0.4, w.x + w.dir * 14, w.y); ctx.closePath(); ctx.fill(); ctx.restore();
    if(!w.mine) addLight(w.x, w.y - 20, 100, 0.6);
  }
  for(i = 0; i < rocks.length; i++){
    var r = rocks[i];
    if(r.state === 'warn'){ ctx.fillStyle = 'rgba(255,90,120,' + (0.25 + 0.2 * Math.sin(r.t * 0.6)) + ')'; ctx.fillRect(r.x - 1.5, r.y + 20, 3, FLOOR_Y - r.y - 20); ctx.beginPath(); ctx.ellipse(r.x, FLOOR_Y - 2, 18, 4, 0, 0, 6.283); ctx.fill(); }
    var sh = r.state === 'warn' ? Math.sin(r.t * 1.3) * 1.5 : 0;
    poly([r.x - 12 + sh, r.y, r.x + 12 + sh, r.y, r.x + 5 + sh, r.y + 26, r.x + sh, r.y + 46, r.x - 6 + sh, r.y + 24], '#4a3f78', 2); poly([r.x - 12 + sh, r.y, r.x - 2 + sh, r.y, r.x - 3 + sh, r.y + 30, r.x - 6 + sh, r.y + 24], '#8a7cc8', 0);
  }
}
function drawParticles(){
  for(var i = 0; i < parts.length; i++){
    var p = parts[i], a = p.life / p.max;
    if(p.x < RX - 40 || p.x > RX + VIEW_W + 40 || p.y < RY - 40 || p.y > RY + VIEW_H + 40) continue;
    if(p.kind === 'star'){ // impact flash: a four-point star that snaps open and is gone, three held sizes
      var sk = p.life > p.max * 0.66 ? 0.6 : p.life > p.max * 0.33 ? 1 : 0.75, sz = p.size * sk; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(p.x, p.y); ctx.rotate(0.4); ctx.fillStyle = p.color; ctx.globalAlpha = p.life > p.max * 0.33 ? 1 : 0.6;
      for(var sq = 0; sq < 4; sq++){ ctx.rotate(1.5708); ctx.beginPath(); ctx.moveTo(0, -sz * (sq % 2 ? 0.55 : 1)); ctx.lineTo(sz * 0.11, 0); ctx.lineTo(-sz * 0.11, 0); ctx.closePath(); ctx.fill(); }
      ctx.beginPath(); ctx.arc(0, 0, sz * 0.2, 0, 6.283); ctx.fill(); ctx.restore(); }
    else if(p.kind === 'pane'){ // the crystal pane of the second jump: whole for a moment, then it splits and falls away
      var pu = 1 - a, w = p.size * (1 + pu * 0.25), gap = pu > 0.3 ? (pu - 0.3) * 14 : 0; ctx.save(); ctx.translate(p.x, p.y); ctx.globalAlpha = Math.min(1, a * 1.6);
      for(var ps = -1; ps <= 1; ps += 2){ ctx.save(); ctx.translate(ps * gap, gap * 0.4); ctx.rotate(ps * pu * 0.35); ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(ps * w * 0.62, -4); ctx.lineTo(ps * w, 0); ctx.lineTo(ps * w * 0.6, 5); ctx.lineTo(0, 4); ctx.lineTo(ps * -3, 0); ctx.closePath();
        ctx.fillStyle = p.color; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.lineJoin = 'round'; ctx.stroke(); ctx.fillStyle = 'rgba(255,176,190,0.8)'; ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(ps * w * 0.62, -4); ctx.lineTo(ps * w * 0.5, -1); ctx.lineTo(0, -2); ctx.closePath(); ctx.fill(); ctx.restore(); }
      ctx.restore(); if(pu < 0.35){ ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (0.35 - pu) * 0.9; ctx.fillStyle = '#ff5d7c'; ctx.beginPath(); ctx.ellipse(p.x, p.y, w * 1.15, 7, 0, 0, 6.283); ctx.fill(); ctx.restore(); } }
    else if(p.kind === 'ring'){ ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.strokeStyle = p.color; ctx.lineWidth = 2 + a * 5; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.size * (1 - a * a), p.size * (1 - a * a) * 0.55, 0, 0, 6.283); ctx.stroke(); ctx.restore(); }
    else if(p.kind === 'dust'){ ctx.globalAlpha = a * 0.7; ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1.4 - a * 0.6), 0, 6.283); ctx.fill(); ctx.globalAlpha = 1; }
    else if(p.kind === 'glow'){ ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * a + 0.5, 0, 6.283); ctx.fill(); ctx.restore(); }
    else if(p.kind === 'spark'){ ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.strokeStyle = p.color; ctx.lineWidth = p.size * 0.7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 2.2, p.y - p.vy * 2.2); ctx.stroke(); ctx.restore(); }
    else { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); var s = p.size;
      ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.6, 0); ctx.lineTo(0, s * 0.8); ctx.lineTo(-s * 0.6, 0); ctx.closePath(); ctx.fillStyle = p.color; ctx.fill();
      if(p.kind === 'rock'){ ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.stroke(); } else { ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.6, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill(); }
      ctx.restore(); }
  }
}
