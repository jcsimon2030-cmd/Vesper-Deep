// ---------- set dressing: every prop is its own sprite, drawn whole each frame (never baked into a terrain chunk, so nothing is cut at a seam) ----------
var decor = null, DSPR = {};
function dspr(key, w, h, fn){
  var s = DSPR[key]; if(s) return s;
  var c = mk(w * 2, h * 2), g = c.getContext('2d'); g.scale(2, 2); g.lineCap = 'round'; g.lineJoin = 'round'; fn(g, w, h);
  s = DSPR[key] = { cv: c, w: w, h: h }; return s;
}
function rs(seed){ var n = seed * 9301 + 49297; return function(){ n = (n * 9301 + 49297) % 233280; return n / 233280; }; }
function sprGrass(pal, v, dark){
  return dspr('gr' + pal.moss + v + (dark ? 'd' : ''), 44, dark ? 34 : 26, function(g, w, h){ var R = rs(v * 7 + 3), n = 6 + v;
    for(var i = 0; i < n; i++){ var x = 6 + R() * (w - 12), l = h * (0.45 + R() * 0.5), b = (R() - 0.5) * 16;
      g.strokeStyle = dark ? shadeColor(pal.moss, -0.55) : (i % 3 ? pal.moss : pal.mossLight); g.lineWidth = dark ? 2.6 : 1.8 + R();
      g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x + b * 0.2, h - l * 0.6, x + b, h - l); g.stroke(); } });
}
function sprFern(pal, v, dark){
  return dspr('fe' + pal.moss + v + (dark ? 'd' : ''), 70, 52, function(g, w, h){ var R = rs(v * 13 + 5), n = 5 + (v % 2);
    for(var i = 0; i < n; i++){ var a = -1.5708 + (i - (n - 1) / 2) * 0.42 + (R() - 0.5) * 0.15, l = 30 + R() * 18, px = w / 2, py = h, steps = 9;
      for(var s = 1; s <= steps; s++){ var u = s / steps, an = a + (a + 1.5708) * u * 0.9, x = px + Math.cos(an) * l / steps, y = py + Math.sin(an) * l / steps + u * 0.6;
        g.strokeStyle = dark ? '#040d14' : shadeColor(pal.moss, -0.12); g.lineWidth = 1.6; g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke();
        g.fillStyle = dark ? '#040d14' : (s % 2 ? pal.moss : pal.mossLight); var ll = (1 - u * 0.75) * 7;
        g.save(); g.translate(x, y); g.rotate(an); g.beginPath(); g.ellipse(0, -ll * 0.6, 2, ll * 0.6, 0.5, 0, 6.283); g.ellipse(0, ll * 0.6, 2, ll * 0.6, -0.5, 0, 6.283); g.fill(); g.restore();
        px = x; py = y; } } });
}
var FLOW = { violet: ['#7a4fd6', '#c9a0ff', '#f3e6ff'], teal: ['#1f9aa6', '#7fe7ff', '#eaffff'], gold: ['#c98a2a', '#ffd27a', '#fff6dc'], red: ['#b8324e', '#ff8fa8', '#ffe6ec'] };
function sprFlower(pal, kind, v){
  return dspr('fl' + pal.moss + kind + v, 40, 54, function(g, w, h){ var R = rs(v * 17 + 1), F = FLOW[kind] || FLOW.violet, n = 1 + (v % 2);
    for(var k = 0; k < n; k++){ var bx = w / 2 + (k ? (R() - 0.5) * 18 : 0), top = h - (26 + R() * 20), tx = bx + (R() - 0.5) * 12;
      g.strokeStyle = shadeColor(pal.moss, -0.1); g.lineWidth = 2; g.beginPath(); g.moveTo(bx, h); g.quadraticCurveTo(bx + (R() - 0.5) * 10, (h + top) / 2, tx, top); g.stroke();
      g.fillStyle = pal.moss; g.beginPath(); g.ellipse(bx + 5, h - 10, 6, 2.2, -0.6, 0, 6.283); g.ellipse(bx - 5, h - 15, 6, 2.2, 0.6, 0, 6.283); g.fill();
      for(var p = 0; p < 6; p++){ var an = p / 6 * 6.283 + R() * 0.3, pl = 8 + R() * 3;
        g.save(); g.translate(tx, top); g.rotate(an); g.fillStyle = p % 2 ? F[0] : F[1]; g.strokeStyle = 'rgba(10,8,30,0.55)'; g.lineWidth = 0.8;
        g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(pl * 0.5, -3.4, pl, 0); g.quadraticCurveTo(pl * 0.5, 3.4, 0, 0); g.fill(); g.stroke(); g.restore(); }
      g.fillStyle = F[2]; g.beginPath(); g.arc(tx, top, 2.3, 0, 6.283); g.fill(); } });
}
function sprShroom(kind, v){
  return dspr('sh' + kind + v, 44, 34, function(g, w, h){ var R = rs(v * 23 + 9), F = FLOW[kind] || FLOW.teal, n = 2 + v % 3;
    for(var i = 0; i < n; i++){ var x = 8 + R() * (w - 16), sh = 8 + R() * 16, cw = 6 + R() * 6;
      g.strokeStyle = '#cfd8e6'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x + 2, h - sh * 0.5, x + 1, h - sh); g.stroke();
      g.fillStyle = F[0]; g.strokeStyle = 'rgba(6,10,24,0.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 1 - cw, h - sh + 1); g.quadraticCurveTo(x + 1, h - sh - cw * 1.25, x + 1 + cw, h - sh + 1); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = F[2]; g.beginPath(); g.arc(x - cw * 0.3, h - sh - cw * 0.3, 1.2, 0, 6.283); g.arc(x + cw * 0.45, h - sh - cw * 0.15, 0.9, 0, 6.283); g.fill(); } });
}
function metal(g, x0, y0, x1, y1){ var gr = g.createLinearGradient(x0, y0, x1, y0); gr.addColorStop(0, '#0f1826'); gr.addColorStop(0.45, '#3c4d62'); gr.addColorStop(1, '#141d2c'); return gr; }
function sprLamp(){
  return dspr('lamp', 46, 96, function(g, w, h){
    g.fillStyle = metal(g, 18, 0, 28, 0); g.strokeStyle = '#05080f'; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(19, h); g.lineTo(20.5, 30); g.lineTo(25.5, 30); g.lineTo(27, h); g.closePath(); g.fill(); g.stroke();
    g.fillRect(15, h - 8, 16, 8); g.strokeRect(15, h - 8, 16, 8); g.fillRect(17, 56, 12, 4); g.strokeRect(17, 56, 12, 4);
    // ceramic housing, cracked, the light still in it
    g.fillStyle = '#d9d2c4'; g.beginPath(); g.moveTo(13, 30); g.lineTo(15, 10); g.lineTo(23, 3); g.lineTo(31, 10); g.lineTo(33, 30); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ffd98a'; g.beginPath(); g.moveTo(18, 27); g.lineTo(19, 14); g.lineTo(23, 10); g.lineTo(27, 14); g.lineTo(28, 27); g.closePath(); g.fill();
    g.fillStyle = '#fff7dc'; g.fillRect(21.5, 14, 3, 11);
    g.strokeStyle = '#3a342c'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(15, 12); g.lineTo(18, 18); g.lineTo(16, 24); g.stroke();
    g.strokeStyle = '#3f9e58'; g.lineWidth = 2; g.beginPath(); g.moveTo(20, h - 4); g.quadraticCurveTo(14, 70, 24, 60); g.quadraticCurveTo(30, 50, 22, 40); g.stroke();
    g.fillStyle = '#86e07a'; g.beginPath(); g.ellipse(15, 72, 4, 1.8, 0.6, 0, 6.283); g.ellipse(29, 52, 4, 1.8, -0.6, 0, 6.283); g.fill(); });
}
function sprHelm(v){
  return dspr('helm' + v, 56, 40, function(g, w, h){
    g.save(); g.translate(w / 2, h - 4); g.rotate(v ? 0.5 : -0.35);
    g.fillStyle = '#cfc8bb'; g.strokeStyle = '#05080f'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(-15, 8); g.lineTo(-17, -10); g.lineTo(-8, -24); g.lineTo(8, -24); g.lineTo(17, -10); g.lineTo(13, 8); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(60,70,90,0.35)'; g.beginPath(); g.moveTo(0, -24); g.lineTo(8, -24); g.lineTo(17, -10); g.lineTo(13, 8); g.lineTo(0, 8); g.closePath(); g.fill();
    g.fillStyle = '#0a1320'; g.beginPath(); g.moveTo(-11, -9); g.lineTo(-3, -6); g.lineTo(-4, -2); g.lineTo(-11, -4); g.closePath(); g.fill(); g.beginPath(); g.moveTo(11, -9); g.lineTo(3, -6); g.lineTo(4, -2); g.lineTo(11, -4); g.closePath(); g.fill();
    g.fillStyle = '#7fe7ff'; g.fillRect(-8.5, -6.6, 3, 1.6);
    g.strokeStyle = '#3a342c'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(2, -24); g.lineTo(-1, -15); g.lineTo(3, -10); g.lineTo(0, -3); g.stroke();
    g.restore();
    g.fillStyle = '#3f9e58'; g.beginPath(); g.ellipse(w / 2 - 12, h - 2, 12, 4, 0, 0, 6.283); g.ellipse(w / 2 + 12, h - 1, 9, 3, 0, 0, 6.283); g.fill();
    g.fillStyle = '#86e07a'; g.beginPath(); g.ellipse(w / 2 - 14, h - 4, 6, 2, 0, 0, 6.283); g.fill(); });
}
// the great rings: machinery of the Tuning, half swallowed by the floor
function sprWheel(v){
  return dspr('wheel' + v, 230, 230, function(g, w, h){ var cx = w / 2, cy = h / 2, R0 = 104, R = rs(v * 31 + 2), i;
    g.strokeStyle = '#0a121c'; g.lineWidth = 22; g.beginPath(); g.arc(cx, cy, R0 - 11, 0, 6.283); g.stroke();
    g.strokeStyle = '#27364a'; g.lineWidth = 17; g.beginPath(); g.arc(cx, cy, R0 - 11, 0, 6.283); g.stroke();
    g.strokeStyle = '#3c5068'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R0 - 5, 3.6, 5.6); g.stroke();
    for(i = 0; i < 16; i++){ var a = i / 16 * 6.283; g.strokeStyle = '#0a121c'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * (R0 - 20), cy + Math.sin(a) * (R0 - 20)); g.lineTo(cx + Math.cos(a) * (R0 - 2), cy + Math.sin(a) * (R0 - 2)); g.stroke(); }
    for(i = 0; i < 7; i++){ var a0 = i / 7 * 6.283 + 0.2, on = R() > 0.35; g.strokeStyle = on ? '#6fdcf0' : '#7a4a2c'; g.lineWidth = 5; g.lineCap = 'butt'; g.beginPath(); g.arc(cx, cy, R0 - 32, a0, a0 + 0.62); g.stroke(); }
    g.lineCap = 'round'; g.strokeStyle = '#0a121c'; g.lineWidth = 9;
    for(i = 0; i < 4; i++){ var sa = i / 4 * 6.283 + 0.5 + v; g.beginPath(); g.moveTo(cx + Math.cos(sa) * 24, cy + Math.sin(sa) * 24); g.lineTo(cx + Math.cos(sa) * (R0 - 36), cy + Math.sin(sa) * (R0 - 36)); g.stroke(); }
    g.strokeStyle = '#27364a'; g.lineWidth = 5;
    for(i = 0; i < 4; i++){ sa = i / 4 * 6.283 + 0.5 + v; g.beginPath(); g.moveTo(cx + Math.cos(sa) * 24, cy + Math.sin(sa) * 24); g.lineTo(cx + Math.cos(sa) * (R0 - 36), cy + Math.sin(sa) * (R0 - 36)); g.stroke(); }
    g.fillStyle = '#0a121c'; g.beginPath(); g.arc(cx, cy, 28, 0, 6.283); g.fill(); g.strokeStyle = '#3c5068'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, 22, 0, 6.283); g.stroke();
    g.strokeStyle = '#8fefff'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, 12, 0.4, 5.2); g.stroke(); g.fillStyle = '#8fefff'; g.fillRect(cx - 6, cy - 1.5, 12, 3);
    // growth taking it back
    for(i = 0; i < 7; i++){ var va = 3.3 + R() * 2.8, vr = R0 - 4, vx = cx + Math.cos(va) * vr, vy = cy + Math.sin(va) * vr, vl = 30 + R() * 70;
      g.strokeStyle = '#2f7a4a'; g.lineWidth = 2; g.beginPath(); g.moveTo(vx, vy); g.quadraticCurveTo(vx + (R() - 0.5) * 20, vy + vl * 0.5, vx + (R() - 0.5) * 14, vy + vl); g.stroke();
      g.fillStyle = '#58b96a'; for(var q = 0.3; q < 1; q += 0.25){ g.beginPath(); g.ellipse(vx + (q * 7 % 2 ? 3 : -3), vy + vl * q, 3.4, 1.7, 0.5, 0, 6.283); g.fill(); } } });
}
function sprColumn(v){
  return dspr('col' + v, 70, 240, function(g, w, h){ var R = rs(v * 41 + 6), top = v === 1 ? 70 : 8;
    var gr = g.createLinearGradient(12, 0, 58, 0); gr.addColorStop(0, '#1a2a3a'); gr.addColorStop(0.4, '#3a5066'); gr.addColorStop(1, '#152230'); g.fillStyle = gr; g.strokeStyle = '#060c14'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(16, h); g.lineTo(16, top + 18);
    if(v === 1){ g.lineTo(24, top + 4); g.lineTo(33, top + 16); g.lineTo(43, top); g.lineTo(54, top + 20); } else { g.lineTo(8, top + 18); g.lineTo(8, top); g.lineTo(62, top); g.lineTo(62, top + 18); g.lineTo(54, top + 18); }
    g.lineTo(54, h); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(6,12,20,0.55)'; g.lineWidth = 1; for(var x = 23; x < 54; x += 8){ g.beginPath(); g.moveTo(x, top + 24); g.lineTo(x, h); g.stroke(); }
    for(var y = top + 50; y < h; y += 46 + R() * 20){ g.beginPath(); g.moveTo(16, y); g.lineTo(54, y + (R() - 0.5) * 4); g.stroke(); }
    g.strokeStyle = '#6fdcf0'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(35, h - 20); g.lineTo(35, h - 70); g.lineTo(29, h - 80); g.lineTo(29, h - 110); g.stroke();
    g.fillStyle = '#3f9e58'; for(var i = 0; i < 9; i++){ g.beginPath(); g.ellipse(14 + R() * 42, top + 14 + R() * 30, 7 + R() * 5, 3, R(), 0, 6.283); g.fill(); } });
}
function sprVines(pal, v){
  return dspr('vi' + pal.moss + v, 52, 120, function(g, w, h){ var R = rs(v * 11 + 4), n = 3 + v % 2;
    for(var i = 0; i < n; i++){ var x = 8 + R() * (w - 16), l = 45 + R() * 70, sw = (R() - 0.5) * 14;
      g.strokeStyle = shadeColor(pal.moss, -0.15); g.lineWidth = 1.8; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + sw * 0.2, l * 0.6, x + sw, l); g.stroke();
      for(var q = 0.12; q <= 1; q += 0.13){ var lx = x + sw * q * q, ly = l * q; g.fillStyle = (q * 100 | 0) % 2 ? pal.moss : pal.mossLight; g.beginPath(); g.ellipse(lx + ((q * 77 | 0) % 2 ? 3.4 : -3.4), ly, 3.8, 1.9, (q * 77 | 0) % 2 ? 0.6 : -0.6, 0, 6.283); g.fill(); }
      if(R() > 0.5){ g.fillStyle = '#e6c8ff'; g.beginPath(); g.arc(x + sw, l + 2, 2.4, 0, 6.283); g.fill(); } } });
}
function sprHang(){
  return dspr('hang', 30, 110, function(g, w, h){
    g.strokeStyle = '#05080f'; g.lineWidth = 3; g.beginPath(); g.moveTo(15, 0); g.lineTo(15, h - 30); g.stroke(); g.strokeStyle = '#2c3a4c'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(15, 0); g.lineTo(15, h - 30); g.stroke();
    g.fillStyle = '#d9d2c4'; g.strokeStyle = '#05080f'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(9, h - 32); g.lineTo(21, h - 32); g.lineTo(25, h - 20); g.lineTo(21, h - 4); g.lineTo(9, h - 4); g.lineTo(5, h - 20); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#7fe7ff'; g.beginPath(); g.moveTo(11, h - 27); g.lineTo(19, h - 27); g.lineTo(21, h - 19); g.lineTo(19, h - 9); g.lineTo(11, h - 9); g.lineTo(9, h - 19); g.closePath(); g.fill();
    g.fillStyle = '#eaffff'; g.fillRect(13.5, h - 24, 3, 12); });
}
function sprCrystal(kind, seed, sc){
  return dspr('cr' + kind + seed + '|' + sc.toFixed(1), 150, 150, function(g){ drawCrystalCluster(g, 75, 147, seed, kind, sc, false); });
}
function buildDecor(){
  var D = [[], [], []], c, r, i, near = {};
  for(i = 0; i < L.ents.length; i++){ var e = L.ents[i]; for(var dc = -1; dc <= 1; dc++) for(var dr = -2; dr <= 2; dr++) near[(e.c + dc) + ',' + (e.r + dr)] = 1; }
  function put(layer, o){ D[layer].push(o); }
  for(r = 2; r < L.H; r++) for(c = 1; c < L.W - 1; c++){
    var v = tileAt(L, c, r); if(!isRockV(v)) continue;
    var pal = palAt(c, r), x = c * T + T / 2, y = r * T, busy = near[c + ',' + r] || near[c + ',' + (r - 1)];
    // floors
    if(tileAt(L, c, r - 1) === AIR && open(c, r - 2) && open(c, r - 3)){
      var tall = open(c, r - 4) && open(c, r - 5), fy = y + 3, ph = h2(c, r, 40) * 9;
      if(tall && !busy && h2(c, r, 35) < 0.075) put(0, h2(c, r, 45) < 0.5 ? { s: sprWheel(c % 2), x: x, y: y + 78 + h2(c, r, 46) * 30, glow: ['teal', 150, 0.22, -150], dim: 0.34 } : { s: sprColumn(c % 2), x: x, y: y + 6, dim: 0.42 });
      var hp = h2(c, r, 21);
      if(hp < 0.17 && !busy) put(1, { prop: Math.floor(h2(c, r, 22) * 10), x: x, y: y + 20, ph2: 62 + h2(c, r, 24) * 58 });
      else if(hp > 0.93){ var kind = h2(c, r, 25) > 0.6 ? (pal.crystal === 'teal' ? 'violet' : 'teal') : pal.crystal, sc = Math.round((0.9 + h2(c, r, 26) * 0.7) * 5) / 5; put(1, { s: sprCrystal(kind, (c * 13 + r) % 9, sc), x: x, y: y + 6, glow: [kind, 150, 0.34, -20], ph: c * 2.3, lit: 150 }); }
      if(!busy && h2(c, r, 33) < 0.04 && tall) put(1, { s: sprLamp(), x: x, y: fy, glow: ['gold', 130, 0.5, -76], ph: ph, lit: 210, flick: 1 });
      else if(!busy && h2(c, r, 33) > 0.955) put(1, { s: sprHelm(c % 2), x: x, y: fy + 2, glow: ['teal', 30, 0.35, -14], ph: ph });
      var b = h2(c, r, 32);
      if(b < 0.15) put(1, { s: sprFern(pal, (c * 3 + r) % 3), x: x + (h2(c, r, 41) - 0.5) * 20, y: fy, sway: 0.05, ph: ph });
      else if(b < 0.29 && !busy) put(1, { s: sprFlower(pal, ['violet', 'teal', pal.crystal, 'red'][(c + r) % 4], (c * 5 + r) % 4), x: x + (h2(c, r, 41) - 0.5) * 20, y: fy, sway: 0.09, ph: ph, glow: [['violet', 'teal', pal.crystal, 'red'][(c + r) % 4], 46, 0.3, -36] });
      else if(b < 0.37) put(1, { s: sprShroom(pal.crystal === 'gold' ? 'gold' : (c % 2 ? 'teal' : 'violet'), (c * 7 + r) % 4), x: x + (h2(c, r, 41) - 0.5) * 16, y: fy, glow: [c % 2 ? 'teal' : 'violet', 50, 0.22, -14], ph: ph });
      if(h2(c, r, 31) < 0.6) put(1, { s: sprGrass(pal, (c + r * 3) % 4), x: x + (h2(c, r, 42) - 0.5) * 22, y: fy, sway: 0.13, ph: ph + 2 });
      if(h2(c, r, 34) < 0.13) put(2, { s: sprGrass(pal, (c + r) % 4, true), x: x + (h2(c, r, 44) - 0.5) * 30, y: y + 12, sway: 0.12, ph: ph + 4 });
    }
    // ceilings
    if(tileAt(L, c, r + 1) === AIR && open(c, r + 2) && open(c, r + 3) && r + 3 < L.H){
      var cy = (r + 1) * T - 3, hh = h2(c, r, 36);
      if(hh < 0.15) put(1, { s: sprVines(pal, (c * 3 + r) % 4), x: x, y: cy, top: 1, sway: 0.06, ph: h2(c, r, 40) * 9 });
      else if(hh > 0.968 && open(c, r + 4)) put(1, { s: sprHang(), x: x, y: cy, top: 1, sway: 0.05, ph: h2(c, r, 40) * 9, glow: ['teal', 120, 0.5, 92], lit: 190, flick: 1 });
    }
  }
  decor = D; decor.L = L;
}
function drawDecor(t, layer){
  if(!decor || decor.L !== L) buildDecor();
  var a = decor[layer], h = hero, hx = h.x + PW / 2, hy = h.y + PH, x0 = RX - 130, x1 = RX + VIEW_W + 130, y0 = RY - 140, y1 = RY + VIEW_H + 260;
  for(var i = 0; i < a.length; i++){
    var d = a[i]; if(d.x < x0 || d.x > x1 || d.y < y0 || d.y > y1) continue;
    if(d.prop != null){ var pc = PROPS[d.prop % (PROPS.length || 1)]; if(!pc) continue; var pw = pc.width * d.ph2 / pc.height; ctx.drawImage(pc, d.x - pw / 2, d.y - d.ph2, pw, d.ph2); continue; }
    var s = d.s, sc = d.big || 1, w = s.w * sc, hh = s.h * sc, sw = 0;
    if(d.sway){ sw = Math.sin(t * 1.3 + d.ph) * d.sway + Math.sin(t * 2.9 + d.ph * 1.7) * d.sway * 0.35;
      var dx = d.x - hx, dy = (d.top ? d.y + hh : d.y) - hy; if(dx > -46 && dx < 46 && dy > -70 && dy < 40) sw += clamp(h.vx, -6, 6) * 0.05 * (1 - Math.abs(dx) / 46) * (d.top ? -1 : 1); }
    if(sw){ ctx.save(); ctx.translate(d.x, d.y); ctx.transform(1, 0, d.top ? sw : -sw, 1, 0, 0); ctx.drawImage(s.cv, -w / 2, d.top ? 0 : -hh, w, hh); ctx.restore(); }
    else ctx.drawImage(s.cv, d.x - w / 2, d.top ? d.y : d.y - hh, w, hh);
  }
  if(layer === 2) return;
  var ga = ctx.globalAlpha; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for(i = 0; i < a.length; i++){
    d = a[i]; if(!d.glow || d.x < x0 || d.x > x1 || d.y < y0 || d.y > y1) continue;
    var g = d.glow, pulse = d.flick ? 0.8 + 0.14 * Math.sin(t * 2.2 + d.ph) + 0.06 * Math.sin(t * 17 + d.ph * 3) : 0.72 + 0.28 * Math.sin(t * 1.9 + (d.ph || 0));
    ctx.globalAlpha = g[2] * pulse * (layer ? 1 : 0.6); var im = GLOWS[g[0]] || glowTeal; ctx.drawImage(im, d.x - g[1] / 2, d.y + g[3] - g[1] / 2, g[1], g[1]);
    if(d.lit) addLight(d.x, d.y + g[3], d.lit, 0.8);
  }
  ctx.restore(); ctx.globalAlpha = 1;
}
