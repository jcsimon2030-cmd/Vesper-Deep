// ---------- the cave is alive: water finds its way down, leaves fall from the growth above, far water runs ----------
var drips = null, drops = [], leaves = [], twinks = [], dripSfxT = 0, FALLCV = null;
function hash2(a, b){ var n = (a * 73856093) ^ (b * 19349663); n = (n ^ (n >>> 13)) * 1274126177; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }
function buildDrips(){
  drips = [];
  for(var c = 1; c < L.W - 1; c++) for(var r = 1; r < L.H - 4; r++){
    if(tileAt(L, c, r) !== ROCK || tileAt(L, c, r + 1) !== AIR || tileAt(L, c, r + 2) !== AIR || tileAt(L, c, r + 3) !== AIR) continue;
    if(hash2(c, r) > 0.23) continue;
    var fr = r + 1, v = AIR; while(fr < L.H){ v = tileAt(L, c, fr); if(v !== AIR && v !== SPEC) break; fr++; }
    if(fr >= L.H) continue;
    drips.push({ x: c * T + 8 + hash2(r, c) * (T - 16), y: (r + 1) * T, fy: fr * T + (v === SPIKE ? 30 : 0), per: 150 + Math.floor(hash2(c + 7, r) * 260), ph: Math.floor(hash2(c, r + 3) * 400), hard: v !== SPIKE });
  }
}
function ambientTick(){
  if(!drips || drips.L !== L){ buildDrips(); drips.L = L; }
  var i, d, x0 = cam.x - 80, x1 = cam.x + VIEW_W + 80, y0 = cam.y - 500, y1 = cam.y + VIEW_H + 60;
  for(i = 0; i < drips.length; i++){ d = drips[i]; if(d.x < x0 || d.x > x1 || d.y < y0 || d.y > y1) continue;
    if((G.frame + d.ph) % d.per === 0 && drops.length < 70) drops.push({ x: d.x, y: d.y + 3, py: d.y + 3, vy: 0.4, fy: d.fy, hard: d.hard }); }
  if(dripSfxT > 0) dripSfxT--;
  for(i = drops.length - 1; i >= 0; i--){ d = drops[i]; d.py = d.y; d.vy = Math.min(d.vy + 0.2, 11); d.y += d.vy;
    if(d.y >= d.fy){
      drops.splice(i, 1);
      if(d.x > x0 && d.x < x1 && d.fy > cam.y - 20 && d.fy < cam.y + VIEW_H + 20){
        for(var k = 0; k < 5; k++) part(d.x + rnd(-2, 2), d.fy - 2, rnd(-1.5, 1.5), -rnd(1.2, 3.2), rnd(12, 22), rnd(1.6, 2.6), '#b9f2ff', 'glow', 0.22);
        if(d.hard) ring(d.x, d.fy - 1, 16, 'rgba(160,235,255,0.55)', 20);
        var hd = Math.abs(d.x - heroCX()) + Math.abs(d.fy - heroCY());
        if(dripSfxT <= 0 && hd < 420){ sfx('drip', 1 - hd / 420); dripSfxT = 9; }
      }
    }
  }
}
function drawDrips(t){
  if(!drips) return; var i, d;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  // the bead swelling on the stone before it lets go
  for(i = 0; i < drips.length; i++){ d = drips[i]; if(d.x < RX - 10 || d.x > RX + VIEW_W + 10 || d.y < RY - 10 || d.y > RY + VIEW_H + 10) continue;
    var q = (G.frame + d.ph) % d.per, left = d.per - q;
    ctx.fillStyle = 'rgba(120,200,215,0.35)'; ctx.fillRect(d.x - 2, d.y - 1, 4, 2);
    if(left < 46){ var s = 1 - left / 46; ctx.fillStyle = 'rgba(190,245,255,' + (0.35 + 0.5 * s) + ')'; ctx.beginPath(); ctx.ellipse(d.x, d.y + 1 + s * 2.5, 1.3 + s * 1.2, 1.5 + s * 2.6, 0, 0, 6.283); ctx.fill(); } }
  for(i = 0; i < drops.length; i++){ d = drops[i]; if(d.x < RX - 10 || d.x > RX + VIEW_W + 10) continue;
    ctx.strokeStyle = 'rgba(190,245,255,0.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(d.x, d.y - Math.max(3, d.vy * 1.6)); ctx.lineTo(d.x, d.y); ctx.stroke();
    ctx.fillStyle = '#eaffff'; ctx.fillRect(d.x - 1, d.y - 1.5, 2, 2.5); }
  ctx.restore();
}
// falling leaves and petals: screen-space, three depths, each one tumbling on its own sway
var LEAF_REG = { hollow: [1, 0], span: [0.7, 0], shaft: [0.45, 1], vault: [0.5, 1], reliq: [0.9, 1], walk: [1.2, 0], sanctum: [0.3, 1] };
var LEAF_COL = [['#3f9c7a', '#7ddcae', '#2a6f5c', '#c7e86a'], ['#8f6be0', '#d9b6ff', '#5b3fa8', '#ff9ad0']];
var leafAmt = 1, leafPal = 0;
(function(){ for(var i = 0; i < 34; i++) leaves.push({ bx: Math.random() * 1200, by: Math.random() * 700, ph: Math.random() * 9, d: i < 6 ? 1.5 : 0.55 + Math.random() * 0.6, sp: 22 + Math.random() * 26, c: i % 4, sz: 4 + Math.random() * 4 });
  for(i = 0; i < 26; i++) twinks.push({ bx: Math.random() * 1500, y: 40 + Math.random() * 330, ph: Math.random() * 9, k: i % 3, s: 0.6 + Math.random() }); })();
function drawLeaves(t, dt, near){
  var rg = LEAF_REG[G.region ? G.region.id : 'hollow'] || LEAF_REG.hollow;
  if(!near){ leafAmt = damp(leafAmt, rg[0], 1.2, dt); leafPal = rg[1]; }
  var W = VIEW_W + 120, H = VIEW_H + 120, n = Math.min(leaves.length, Math.round(leaves.length * Math.min(1, leafAmt)));
  for(var i = 0; i < n; i++){
    var f = leaves[i]; if((f.d > 1.2) !== !!near) continue;
    var sway = Math.sin(t * 0.9 + f.ph) * 34 + Math.sin(t * 2.3 + f.ph * 2) * 8;
    var x = ((f.bx - RX * f.d + sway - t * 9) % W + W) % W - 60, y = ((f.by - RY * f.d + t * f.sp * f.d) % H + H) % H - 60;
    var rot = Math.sin(t * 1.7 + f.ph) * 1.1 + Math.cos(t * 0.9 + f.ph) * 0.6, flip = Math.cos(t * 2.6 + f.ph * 3), s = f.sz * f.d;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1, 0.35 + 0.65 * Math.abs(flip));
    ctx.globalAlpha = near ? 0.55 : 0.5 + 0.35 * f.d * 0.6;
    ctx.fillStyle = near ? '#0b1a22' : LEAF_COL[leafPal][f.c];
    ctx.beginPath(); ctx.moveTo(-s, 0); ctx.quadraticCurveTo(0, -s * 0.75, s, 0); ctx.quadraticCurveTo(0, s * 0.75, -s, 0); ctx.fill();
    if(!near){ ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(-s, 0); ctx.lineTo(s, 0); ctx.stroke(); }
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}
// far water: thin falls in the deep distance, their streaks running, mist boiling where they land
function fallTex(){
  var c = mk(48, 256), g = c.getContext('2d');
  for(var i = 0; i < 70; i++){ var x = Math.random() * 48, y = Math.random() * 256, l = 20 + Math.random() * 70; g.fillStyle = 'rgba(190,240,255,' + (0.08 + Math.random() * 0.22) + ')'; g.fillRect(x, y, 1 + Math.random() * 2, l); if(y + l > 256) g.fillRect(x, y - 256, 1 + Math.random() * 2, l); }
  g.globalCompositeOperation = 'destination-in'; var gr = g.createLinearGradient(0, 0, 48, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.3, '#000'); gr.addColorStop(0.7, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 48, 256);
  return c;
}
function drawFarWater(t){
  if(!FALLCV) FALLCV = fallTex();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  var per = 760, par = 0.2, base = -((RX * par) % per + per) % per, oy = -(RY - L.pxH / 2) * 0.06;
  for(var x = base - 100, k = 0; x < VIEW_W + 100; x += per, k++){
    var id = Math.floor((RX * par + x + 100) / per), w = 26 + hash2(id, 3) * 30, fx = x + 180 + hash2(id, 1) * 300, top = -20 + oy + hash2(id, 5) * 60, h = 330 + hash2(id, 2) * 120, sc = (t * (150 + hash2(id, 4) * 60)) % 256;
    ctx.globalAlpha = 0.5;
    for(var y = -sc; y < h; y += 256){ var sy = Math.max(0, -y), dh = Math.min(256, h - y) - sy; if(dh > 0) ctx.drawImage(FALLCV, 0, sy, 48, dh, fx, top + y + sy, w, dh); }
    ctx.globalAlpha = 0.16 + 0.05 * Math.sin(t * 1.3 + id); ctx.drawImage(glowWhite, fx + w / 2 - 90, top + h - 50, 180, 90);
    ctx.globalAlpha = 0.10; ctx.drawImage(glowTeal, fx + w / 2 - 60 + Math.sin(t * 0.7 + id) * 12, top + h - 80 - ((t * 14 + id * 30) % 50), 120, 70);
  }
  // crystal light winking in the far cathedral
  for(var i = 0; i < twinks.length; i++){ var s = twinks[i], tx = ((s.bx - RX * 0.16) % 1500 + 1500) % 1500 - 60, tw = Math.pow(0.5 + 0.5 * Math.sin(t * (1.1 + s.s) + s.ph), 6);
    if(tw < 0.03) continue; var z = 10 + 26 * tw * s.s; ctx.globalAlpha = 0.75 * tw; ctx.drawImage(s.k === 0 ? glowTeal : s.k === 1 ? glowViolet : glowWhite, tx - z / 2, s.y + oy - z / 2, z, z);
    ctx.fillStyle = 'rgba(220,250,255,' + (0.8 * tw) + ')'; ctx.fillRect(tx - z * 0.45, s.y + oy - 0.5, z * 0.9, 1); ctx.fillRect(tx - 0.5, s.y + oy - z * 0.45, 1, z * 0.9); }
  ctx.restore(); ctx.globalAlpha = 1;
}
