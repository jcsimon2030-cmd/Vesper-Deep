// ================= WORLD ART: painted terrain chunks, parallax, light =================
var RX = 0, RY = 0, mapDirty = true;
function isRockV(v){ return v === ROCK || v === CRACK; }
function clearChunks(){ chunks = {}; chunkCount = 0; }
var PALS = {
  hollow:  { stone: '#587686', dark: '#2a4254', deep: '#070f19', moss: '#3f9e58', rim: 'rgba(214,255,206,0.97)', mossLight: '#86e07a', crystal: 'teal' },
  span:    { stone: '#4f6e86', dark: '#263e56', deep: '#060d18', moss: '#2f9a80', rim: 'rgba(196,255,236,0.97)', mossLight: '#74e2c6', crystal: 'teal' },
  shaft:   { stone: '#5a6890', dark: '#2e3558', deep: '#090a1a', moss: '#4a8f6a', rim: 'rgba(214,250,220,0.97)', mossLight: '#8fd9a0', crystal: 'violet' },
  vault:   { stone: '#6c6a96', dark: '#383660', deep: '#0c0a1c', moss: '#5c8f7a', rim: 'rgba(228,240,255,0.97)', mossLight: '#a6d8c8', crystal: 'gold' },
  reliq:   { stone: '#6a5a92', dark: '#362c5c', deep: '#0d081c', moss: '#6a7fb0', rim: 'rgba(232,222,255,0.97)', mossLight: '#b0a8f0', crystal: 'violet' },
  walk:    { stone: '#4c6a62', dark: '#24392f', deep: '#060d0b', moss: '#4f9a3c', rim: 'rgba(222,255,170,0.97)', mossLight: '#a0dc5a', crystal: 'teal' },
  sanctum: { stone: '#4a4468', dark: '#241f3c', deep: '#070512', moss: '#5a4a8a', rim: 'rgba(220,206,255,0.97)', mossLight: '#9a84d8', crystal: 'violet' }
};
  function makeGlowSprite(color){
    var c = document.createElement('canvas'); c.width = 64; c.height = 64;
    var g = c.getContext('2d');
    var gr = g.createRadialGradient(32, 32, 1, 32, 32, 32);
    gr.addColorStop(0, color);
    gr.addColorStop(0.35, color.replace('0.95', '0.42'));
    gr.addColorStop(1, color.replace('0.95', '0'));
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return c;
  }
  var glowGold = makeGlowSprite('rgba(255,204,110,0.95)');
  var glowTeal = makeGlowSprite('rgba(120,245,255,0.95)');
  var glowViolet = makeGlowSprite('rgba(206,150,255,0.95)');
  var glowRed = makeGlowSprite('rgba(255,90,110,0.95)');
  var glowWhite = makeGlowSprite('rgba(235,250,255,0.95)');
  var GLOWS = { gold: glowGold, teal: glowTeal, violet: glowViolet, red: glowRed, white: glowWhite };
  function glowAt(kind, x, y, size, alpha){
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = alpha;
    ctx.drawImage(GLOWS[kind], x - size / 2, y - size / 2, size, size); ctx.restore();
  }
var PROPS = [];
  function makeProps(img){
    var sy = Math.round(img.naturalHeight * 0.36), sh = img.naturalHeight - sy;
    var H = 260, W = Math.round(img.naturalWidth * H / sh);
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d'); g.drawImage(img, 0, sy, img.naturalWidth, sh, 0, 0, W, H);
    var id = g.getImageData(0, 0, W, H), d = id.data;
    var br = d[0], bg = d[1], bb = d[2];
    for(var i = 0; i < d.length; i += 4){
      var dr = d[i] - br, dg = d[i + 1] - bg, db = d[i + 2] - bb;
      var dist = Math.sqrt(dr * dr + dg * dg + db * db);
      var a = clamp((dist - 26) / 60, 0, 1);
      if(a < 1 && a > 0){ d[i] = clamp((d[i] - br * (1 - a)) / a, 0, 255); d[i + 1] = clamp((d[i + 1] - bg * (1 - a)) / a, 0, 255); d[i + 2] = clamp((d[i + 2] - bb * (1 - a)) / a, 0, 255); }
      d[i + 3] = Math.round(a * 255);
    }
    g.putImageData(id, 0, 0);
    PROPS = [];
    var cuts = [[0, 190], [150, 210], [330, 240], [520, 230], [700, 200], [840, 260], [1040, 220], [1210, 250], [1400, 230], [1560, 160]];
    cuts.forEach(function(ct){
      var x0 = Math.round(ct[0] * W / 1730), w = Math.min(W - x0, Math.round(ct[1] * W / 1730));
      if(w < 40) return;
      var pc = document.createElement('canvas'); pc.width = w; pc.height = H;
      var pg = pc.getContext('2d'); pg.drawImage(c, x0, 0, w, H, 0, 0, w, H);
      // feather the cut edges so a slice never ends on a hard line
      pg.globalCompositeOperation = 'destination-out';
      var fe = Math.round(w * 0.2);
      var gl = pg.createLinearGradient(0, 0, fe, 0); gl.addColorStop(0, 'rgba(0,0,0,1)'); gl.addColorStop(1, 'rgba(0,0,0,0)');
      pg.fillStyle = gl; pg.fillRect(0, 0, fe, H);
      var grd = pg.createLinearGradient(w - fe, 0, w, 0); grd.addColorStop(0, 'rgba(0,0,0,0)'); grd.addColorStop(1, 'rgba(0,0,0,1)');
      pg.fillStyle = grd; pg.fillRect(w - fe, 0, fe, H);
      var gb = pg.createLinearGradient(0, H - 26, 0, H); gb.addColorStop(0, 'rgba(0,0,0,0)'); gb.addColorStop(1, 'rgba(0,0,0,1)');
      pg.fillStyle = gb; pg.fillRect(0, H - 26, w, 26);
      PROPS.push(pc);
    });
  }
  var CH = 8, CPX = CH * T, chunks = {}, chunkCount = 0, depth = null, regIdx = null, frameNo = 0;
  function worldChanged(full){
    var W = L.W, H = L.H, i, c, r;
    depth = new Uint8Array(W * H);
    // distance (in tiles, capped) from each rock tile to the nearest open air
    var q = [];
    for(i = 0; i < W * H; i++){ if(isRockV(L.grid[i])) depth[i] = 9; else { depth[i] = 0; q.push(i); } }
    var head = 0;
    while(head < q.length){
      var ix = q[head++], dd = depth[ix]; if(dd >= 4) continue;
      c = ix % W; r = (ix - c) / W;
      for(var k = 0; k < 8; k++){
        var nc = c + [1, -1, 0, 0, 1, 1, -1, -1][k], nr = r + [0, 0, 1, -1, 1, -1, 1, -1][k];
        if(nc < 0 || nr < 0 || nc >= W || nr >= H) continue;
        var ni = nr * W + nc; if(depth[ni] > dd + 1){ depth[ni] = dd + 1; q.push(ni); }
      }
    }
    if(full || !regIdx){
      regIdx = new Uint8Array(W * H);
      for(r = 0; r < H; r++) for(c = 0; c < W; c++){
        var gi = L.regions.length - 1;
        for(i = 0; i < L.regions.length; i++){ var g = L.regions[i]; if(c >= g.c0 && c <= g.c1 && r >= g.r0 && r <= g.r1){ gi = i; break; } }
        regIdx[r * W + c] = gi;
      }
    }
    chunks = {}; chunkCount = 0; mapDirty = true;
  }
  function palAt(c, r){
    c = clamp(c, 0, L.W - 1); r = clamp(r, 0, L.H - 1);
    return PALS[L.regions[regIdx[r * L.W + c]].id] || PALS.hollow;
  }
  function open(c, r){ return !isRockV(tileAt(L, c, r)); }
  function capTopY(gx, y){ return y + 1 + Math.sin(gx * 0.13) * 1.7; }
  function drawCap(g, x, y, w, pal, capH, seedC, seedR, leftEnd, rightEnd, lush){
    var steps = Math.max(2, Math.round(w / 12)), s;
    g.beginPath(); g.moveTo(x - (leftEnd ? 2 : 0), y + capH);
    for(s = 0; s <= steps; s++){ var gx = x + w * (s / steps); g.lineTo(gx, capTopY(gx, y) - (s % 2 ? 1.1 : 0)); }
    g.lineTo(x + w + (rightEnd ? 2 : 0), y + capH); g.closePath();
    g.fillStyle = pal.moss; g.fill();
    // drips off the lip
    g.strokeStyle = pal.moss; g.lineWidth = 2.4; g.lineCap = 'round';
    for(s = 0; s < 2; s++){
      if(h2(seedC, seedR, 30 + s) > 0.55) continue;
      var dx = x + 4 + h2(seedC, seedR, 32 + s) * (w - 8), dl = 3 + h2(seedC, seedR, 34 + s) * 8;
      g.beginPath(); g.moveTo(dx, y + capH - 2); g.lineTo(dx, y + capH - 2 + dl); g.stroke();
    }
    // the bright rim: the exact line he can stand on
    g.strokeStyle = pal.rim; g.lineWidth = 2.4; g.lineJoin = 'round';
    g.beginPath();
    for(s = 0; s <= steps; s++){ var hx = x + w * (s / steps), hy = capTopY(hx, y) - (s % 2 ? 1.1 : 0); if(s === 0) g.moveTo(hx, hy); else g.lineTo(hx, hy); }
    g.stroke();
    g.strokeStyle = 'rgba(226,255,196,0.8)'; g.lineWidth = 2.2;
    if(leftEnd){ g.beginPath(); g.moveTo(x + 0.5, y + 1); g.lineTo(x + 0.5, y + capH); g.stroke(); }
    if(rightEnd){ g.beginPath(); g.moveTo(x + w - 0.5, y + 1); g.lineTo(x + w - 0.5, y + capH); g.stroke(); }
    if(!lush) return;
    // grass tufts and the cave's violet flowers
    var blades = 3;
    g.lineWidth = 1.7;
    for(var b = 0; b < blades; b++){
      var bx = x + 3 + h2(seedC, seedR, 40 + b) * (w - 6), bh = 4 + h2(seedC, seedR, 43 + b) * 7, bend = (h2(seedC, seedR, 46 + b) - 0.5) * 6;
      g.strokeStyle = b % 2 ? pal.mossLight : pal.moss;
      g.beginPath(); g.moveTo(bx, y + 2); g.quadraticCurveTo(bx + 1 + bend * 0.4, y - bh * 0.6, bx + bend, y - bh); g.stroke();
      if(h2(seedC, seedR, 50 + b) > 0.86){
        var fx = bx + bend, fy = y - bh - 1;
        g.fillStyle = '#b07fe8';
        for(var pt = 0; pt < 5; pt++){ var pa = pt / 5 * Math.PI * 2; g.beginPath(); g.arc(fx + Math.cos(pa) * 2.3, fy + Math.sin(pa) * 2.3, 1.8, 0, Math.PI * 2); g.fill(); }
        g.fillStyle = '#ffd9a0'; g.beginPath(); g.arc(fx, fy, 1.2, 0, Math.PI * 2); g.fill();
      }
    }
  }
  var CRYS = {
    teal:   ['#e6fdff', '#7fe7ff', '#2a93ad', '#12566b'],
    violet: ['#f4e6ff', '#c484ff', '#7a3fc0', '#42206e'],
    gold:   ['#fffbd0', '#e9ff7a', '#9fb02c', '#55601a']
  };
  function drawCrystalCluster(g, cx, by, seed, kind, scale, down){
    var cols = CRYS[kind] || CRYS.teal, n = 3 + Math.floor(h2(seed, 1, 3) * 3);
    for(var i = 0; i < n; i++){
      var u = (i + 0.5) / n - 0.5;
      var hgt = (16 + h2(seed, i, 5) * 34) * scale * (1 - Math.abs(u) * 0.7), wid = (5 + h2(seed, i, 6) * 5) * scale;
      var bx = cx + u * 34 * scale, lean = u * 0.9 + (h2(seed, i, 7) - 0.5) * 0.3;
      g.save(); g.translate(bx, by); if(down) g.scale(1, -1); g.rotate(lean);
      var gr = g.createLinearGradient(0, 0, 0, -hgt); gr.addColorStop(0, cols[3]); gr.addColorStop(0.5, cols[2]); gr.addColorStop(1, cols[1]);
      g.fillStyle = gr;
      g.beginPath(); g.moveTo(-wid, 2); g.lineTo(-wid, -hgt * 0.72); g.lineTo(0, -hgt); g.lineTo(wid, -hgt * 0.72); g.lineTo(wid, 2); g.closePath(); g.fill();
      g.fillStyle = cols[0]; g.globalAlpha = 0.55;
      g.beginPath(); g.moveTo(-wid, 2); g.lineTo(-wid, -hgt * 0.72); g.lineTo(0, -hgt); g.lineTo(-wid * 0.25, -hgt * 0.7); g.lineTo(-wid * 0.25, 2); g.closePath(); g.fill();
      g.globalAlpha = 1; g.strokeStyle = 'rgba(8,20,30,0.55)'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(-wid, 2); g.lineTo(-wid, -hgt * 0.72); g.lineTo(0, -hgt); g.lineTo(wid, -hgt * 0.72); g.lineTo(wid, 2); g.stroke();
      g.restore();
    }
  }
  function drawRockTile(g, c, r, pal, d, v){
    var x = c * T, y = r * T;
    if(d >= 3){
      g.fillStyle = pal.deep; g.fillRect(x, y, T, T);
      if(h2(c, r, 3) > 0.7){ g.fillStyle = 'rgba(120,170,200,0.035)'; g.fillRect(x + h2(c, r, 4) * 20, y + h2(c, r, 5) * 20, 22, 14); }
      return;
    }
    var base = d === 1 ? pal.stone : pal.dark;
    g.fillStyle = d === 1 ? shadeColor(pal.dark, -0.07) : shadeColor(pal.deep, 0.02);
    g.fillRect(x, y, T, T);
    for(var course = 0; course < 2; course++){
      var cy = y + course * 24, R = r * 2 + course, off = (R % 2) * 31 + Math.floor(h2(R, 7, 1) * 22);
      var k0 = Math.floor((x + off) / 62);
      for(var k = k0; k * 62 - off < x + T; k++){
        var bx = k * 62 - off, x0 = Math.max(x, bx + 1), x1 = Math.min(x + T, bx + 61);
        if(x1 <= x0) continue;
        var sh = (h2(k, R, 2) - 0.5) * 0.11;
        g.fillStyle = shadeColor(base, sh - (d === 2 ? 0.02 : 0));
        g.fillRect(x0, cy + 1, x1 - x0, 22);
        if(d === 1){ g.fillStyle = 'rgba(255,255,255,0.07)'; g.fillRect(x0, cy + 1, x1 - x0, 2); }
        if(d === 1 && h2(k, R, 9) > 0.8){ g.fillStyle = 'rgba(10,20,30,0.18)'; g.fillRect(Math.max(x0, bx + 14), cy + 9, Math.min(12, x1 - Math.max(x0, bx + 14)), 3); }
      }
    }
    if(d === 2){ g.fillStyle = 'rgba(2,8,14,0.30)'; g.fillRect(x, y, T, T); }
    if(d !== 1) return;
    var gr;
    if(open(c, r + 1)){ gr = g.createLinearGradient(0, y + T - 22, 0, y + T); gr.addColorStop(0, 'rgba(3,10,18,0)'); gr.addColorStop(1, 'rgba(3,10,18,0.62)'); g.fillStyle = gr; g.fillRect(x, y + T - 22, T, 22); }
    if(open(c - 1, r)){ gr = g.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, 'rgba(3,10,18,0.45)'); gr.addColorStop(1, 'rgba(3,10,18,0)'); g.fillStyle = gr; g.fillRect(x, y, 16, T);
      g.fillStyle = 'rgba(200,235,255,0.20)'; g.fillRect(x, y, 1.5, T); }
    if(open(c + 1, r)){ gr = g.createLinearGradient(x + T, 0, x + T - 16, 0); gr.addColorStop(0, 'rgba(3,10,18,0.45)'); gr.addColorStop(1, 'rgba(3,10,18,0)'); g.fillStyle = gr; g.fillRect(x + T - 16, y, 16, T);
      g.fillStyle = 'rgba(200,235,255,0.20)'; g.fillRect(x + T - 1.5, y, 1.5, T); }
    if(v === CRACK){
      // cracked stone with a warm glow in the seams: hammer bait
      g.save(); g.beginPath(); g.rect(x, y, T, T); g.clip();
      for(var pass = 0; pass < 2; pass++){
        g.strokeStyle = pass ? '#ffe2a0' : 'rgba(255,170,60,0.55)'; g.lineWidth = pass ? 1.4 : 5; g.lineJoin = 'round';
        for(var kx = 0; kx < 3; kx++){
          var px = x + 6 + h2(c, r, 60 + kx) * 36, py = y;
          g.beginPath(); g.moveTo(px, py);
          while(py < y + T){ px += (h2(px, py, 61) - 0.5) * 22; py += 7 + h2(px, py, 62) * 9; g.lineTo(px, py); }
          g.stroke();
        }
      }
      g.restore();
    }
  }
  function buildChunk(cx, cy){
    var cv = document.createElement('canvas'); cv.width = cv.height = Math.ceil(CPX * RS);
    var g = cv.getContext('2d'); g.scale(RS, RS); g.translate(-cx * CPX, -cy * CPX);
    var glows = [];
    var c0 = cx * CH - 3, c1 = cx * CH + CH + 2, r0 = cy * CH - 2, r1 = cy * CH + CH + 2, c, r, v, x, y, gr, pal;
    var ic0 = cx * CH, ic1 = cx * CH + CH - 1, ir0 = cy * CH, ir1 = cy * CH + CH - 1;
    // 1. soft shadow where open air meets rock, so the caves have depth against the painting
    for(r = ir0; r <= ir1; r++) for(c = ic0; c <= ic1; c++){
      if(!open(c, r)) continue;
      x = c * T; y = r * T;
      if(!open(c, r - 1)){ gr = g.createLinearGradient(0, y, 0, y + 40); gr.addColorStop(0, 'rgba(2,8,14,0.55)'); gr.addColorStop(1, 'rgba(2,8,14,0)'); g.fillStyle = gr; g.fillRect(x, y, T, 40); }
      if(!open(c - 1, r)){ gr = g.createLinearGradient(x, 0, x + 30, 0); gr.addColorStop(0, 'rgba(2,8,14,0.42)'); gr.addColorStop(1, 'rgba(2,8,14,0)'); g.fillStyle = gr; g.fillRect(x, y, 30, T); }
      if(!open(c + 1, r)){ gr = g.createLinearGradient(x + T, 0, x + T - 30, 0); gr.addColorStop(0, 'rgba(2,8,14,0.42)'); gr.addColorStop(1, 'rgba(2,8,14,0)'); g.fillStyle = gr; g.fillRect(x + T - 30, y, 30, T); }
      if(!open(c, r + 1)){ gr = g.createLinearGradient(0, y + T, 0, y + T - 18); gr.addColorStop(0, 'rgba(2,8,14,0.34)'); gr.addColorStop(1, 'rgba(2,8,14,0)'); g.fillStyle = gr; g.fillRect(x, y + T - 18, T, 18); }
    }
    // 2. rock
    for(r = ir0; r <= ir1; r++) for(c = ic0; c <= ic1; c++){
      v = tileAt(L, c, r);
      if(!isRockV(v) || r >= L.H || c >= L.W) continue;
      drawRockTile(g, c, r, palAt(c, r), depth[r * L.W + c], v);
      if(v === CRACK) glows.push({ x: (c + 0.5) * T, y: (r + 0.5) * T, s: 110, k: 'gold', a: 0.34, ph: c + r });
    }
    // 3. round off the outer corners
    g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';
    for(r = ir0; r <= ir1; r++) for(c = ic0; c <= ic1; c++){
      v = tileAt(L, c, r); if(!isRockV(v)) continue;
      x = c * T; y = r * T;
      var up = open(c, r - 1), dn = open(c, r + 1), lf = open(c - 1, r), rt = open(c + 1, r), R;
      if(up && lf){ R = 8; g.beginPath(); g.moveTo(x - 1, y - 1); g.lineTo(x + R, y - 1); g.arc(x + R, y + R, R + 1, -Math.PI / 2, Math.PI, true); g.closePath(); g.fill(); }
      if(up && rt){ R = 8; g.beginPath(); g.moveTo(x + T + 1, y - 1); g.lineTo(x + T - R, y - 1); g.arc(x + T - R, y + R, R + 1, -Math.PI / 2, 0, false); g.closePath(); g.fill(); }
      if(dn && lf){ R = 13; g.beginPath(); g.moveTo(x - 1, y + T + 1); g.lineTo(x - 1, y + T - R); g.arc(x + R, y + T - R, R + 1, Math.PI, Math.PI / 2, true); g.closePath(); g.fill(); }
      if(dn && rt){ R = 13; g.beginPath(); g.moveTo(x + T + 1, y + T + 1); g.lineTo(x + T + 1, y + T - R); g.arc(x + T - R, y + T - R, R + 1, 0, Math.PI / 2, false); g.closePath(); g.fill(); }
    }
    g.restore();
    // 4. ceilings: stalactites, hanging vines, crystals
    for(r = r0; r <= r1; r++) for(c = c0; c <= c1; c++){
      v = tileAt(L, c, r);
      if(!isRockV(v) || !open(c, r + 1) || !open(c, r + 2) || r + 1 >= L.H) continue;
      if(tileAt(L, c, r + 1) !== AIR) continue;
      pal = palAt(c, r); x = c * T; y = (r + 1) * T;
      var n = h2(c, r, 5) < 0.42 ? (h2(c, r, 8) < 0.4 ? 2 : 1) : 0;
      for(var s = 0; s < n; s++){
        var sx = x + 8 + h2(c, r, 10 + s) * 32, sw = 6 + h2(c, r, 12 + s) * 9, sl = 12 + h2(c, r, 14 + s) * 34;
        g.fillStyle = shadeColor(pal.dark, -0.03);
        g.beginPath(); g.moveTo(sx - sw, y - 3); g.lineTo(sx + (h2(c, r, 16 + s) - 0.5) * 4, y + sl); g.lineTo(sx + sw, y - 3); g.closePath(); g.fill();
        g.fillStyle = 'rgba(200,235,255,0.14)';
        g.beginPath(); g.moveTo(sx - sw, y - 3); g.lineTo(sx, y + sl); g.lineTo(sx - sw * 0.4, y - 3); g.closePath(); g.fill();
      }
      if(h2(c, r, 6) < 0.2 && open(c, r + 3)){
        var vx = x + 6 + h2(c, r, 18) * 36, vl = 26 + h2(c, r, 19) * 60, sway = (h2(c, r, 20) - 0.5) * 16;
        g.strokeStyle = pal.moss; g.lineWidth = 2; g.lineCap = 'round';
        g.beginPath(); g.moveTo(vx, y - 2); g.quadraticCurveTo(vx + sway * 0.3, y + vl * 0.6, vx + sway, y + vl); g.stroke();
        g.fillStyle = pal.mossLight;
        for(var lv = 0.25; lv <= 1; lv += 0.25){ var lx = vx + sway * lv * lv, ly = y + vl * lv; g.beginPath(); g.ellipse(lx + (lv * 4 % 2 ? 3 : -3), ly, 3.2, 1.8, 0.5, 0, Math.PI * 2); g.fill(); }
      }
      if(h2(c, r, 23) < 0.05){
        drawCrystalCluster(g, x + 24, y - 2, c * 7 + r, pal.crystal, 0.8, true);
        glows.push({ x: x + 24, y: y + 16, s: 120, k: pal.crystal, a: 0.3, ph: c * 1.7 });
      }
    }
    // 5. floors: props behind the moss rim, crystal clusters, then the rim itself
    for(r = r0; r <= r1; r++) for(c = c0; c <= c1; c++){
      v = tileAt(L, c, r);
      if(!isRockV(v) || r >= L.H || r < 1) continue;
      var above = tileAt(L, c, r - 1);
      if(isRockV(above)) continue;
      pal = palAt(c, r); x = c * T; y = r * T;
      if(above === AIR && open(c, r - 2) && open(c, r - 3)){
        var hp = h2(c, r, 21);
        /* props and crystal clusters live in the decor layer (66_decor.js) so they are never cut at a chunk seam */
      }
    }
    for(r = r0; r <= r1; r++) for(c = c0; c <= c1; c++){
      v = tileAt(L, c, r);
      x = c * T; y = r * T;
      if(v === LEDGE){
        pal = palAt(c, r);
        var le = tileAt(L, c - 1, r) !== LEDGE && open(c - 1, r), re = tileAt(L, c + 1, r) !== LEDGE && open(c + 1, r);
        g.fillStyle = 'rgba(2,10,16,0.30)'; g.beginPath(); g.ellipse(x + 24, y + 22, 26, 5, 0, 0, Math.PI * 2); g.fill();
        gr = g.createLinearGradient(0, y, 0, y + 15); gr.addColorStop(0, shadeColor(pal.stone, 0.08)); gr.addColorStop(1, pal.dark);
        g.fillStyle = gr;
        g.beginPath();
        var rl = le ? 6 : 0, rr2 = re ? 6 : 0;
        g.moveTo(x + rl, y + 1); g.lineTo(x + T - rr2, y + 1); g.quadraticCurveTo(x + T, y + 1, x + T, y + 7); g.lineTo(x + T - rr2 * 1.4, y + 15); g.lineTo(x + rl * 1.4, y + 15); g.lineTo(x, y + 7); g.quadraticCurveTo(x, y + 1, x + rl, y + 1); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(10,20,30,0.4)'; g.lineWidth = 1.2;
        if(h2(c, r, 70) > 0.4){ var jx = x + 10 + h2(c, r, 71) * 28; g.beginPath(); g.moveTo(jx, y + 6); g.lineTo(jx + 2, y + 15); g.stroke(); }
        drawCap(g, x, y, T, pal, 6, c, r, le, re, h2(c, r, 72) > 0.5);
        continue;
      }
      if(v === SPIKE){
        // thorns: dark bramble with hot pink tips. Nothing else in the cave is this color
        for(var tn = 0; tn < 5; tn++){
          var tx = x + 5 + tn * 9.5 + (h2(c, tn, 80) - 0.5) * 4, th = 24 + h2(c, tn, 81) * 14, tl = (h2(c, tn, 82) - 0.5) * 8;
          gr = g.createLinearGradient(0, y + T, 0, y + T - th); gr.addColorStop(0, '#1c0a22'); gr.addColorStop(0.6, '#5a1848'); gr.addColorStop(1, '#ff5fae');
          g.fillStyle = gr;
          g.beginPath(); g.moveTo(tx - 6, y + T + 1); g.lineTo(tx + tl, y + T - th); g.lineTo(tx + 6, y + T + 1); g.closePath(); g.fill();
          g.strokeStyle = 'rgba(255,150,205,0.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(tx - 6, y + T + 1); g.lineTo(tx + tl, y + T - th); g.stroke();
        }
        if(c % 2 === 0) glows.push({ x: x + 24, y: y + T - 18, s: 90, k: 'red', a: 0.22, ph: c });
        continue;
      }
      if(!isRockV(v) || r >= L.H || r < 1) continue;
      var ab = tileAt(L, c, r - 1);
      if(isRockV(ab)) continue;
      pal = palAt(c, r);
      drawCap(g, x, y, T, pal, 11, c, r, open(c - 1, r), open(c + 1, r), ab !== SPIKE);
    }
    return { cv: cv, glows: glows, used: frameNo };
  }
  function drawTerrain(t){
    var cx0 = Math.floor(RX / CPX), cx1 = Math.floor((RX + VIEW_W) / CPX), cy0 = Math.floor(RY / CPX), cy1 = Math.floor((RY + VIEW_H) / CPX);
    var built = 0, list = [];
    for(var cy = cy0 - 1; cy <= cy1 + 1; cy++) for(var cx = cx0 - 1; cx <= cx1 + 1; cx++){
      if(cx < 0 || cy < 0 || cx * CH >= L.W || cy * CH >= L.H + 2) continue;
      var key = cx + ',' + cy, ch = chunks[key];
      var visible = cx >= cx0 && cx <= cx1 && cy >= cy0 && cy <= cy1;
      if(!ch){
        if(!visible && built >= 1) continue;
        ch = chunks[key] = buildChunk(cx, cy); chunkCount++; built++;
      }
      ch.used = frameNo;
      if(visible){ ctx.drawImage(ch.cv, cx * CPX, cy * CPX, CPX, CPX); list.push(ch); }
    }
    if(chunkCount > 34){
      for(var k in chunks){ if(frameNo - chunks[k].used > 90){ delete chunks[k]; chunkCount--; } }
    }
    // living light: every crystal and glowing seam breathes
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for(var i = 0; i < list.length; i++){
      var gl = list[i].glows;
      for(var j = 0; j < gl.length; j++){
        var q = gl[j], pulse = 0.72 + 0.28 * Math.sin(t * 1.9 + q.ph);
        ctx.globalAlpha = q.a * pulse;
        ctx.drawImage(GLOWS[q.k] || glowTeal, q.x - q.s / 2, q.y - q.s / 2, q.s, q.s); addLight(q.x, q.y, q.s * 1.25, 0.7);
      }
    }
    ctx.restore();
  }

// ---------- Parallax: painted far wall, crystal cathedral, mist, ruined arches, playfield, near silhouettes ----------
var BGI = { far: null, mid: null }, LAYER = {};
function loadArt(){
  [['far', '@@ASSET8@@'], ['mid', '@@ASSET9@@']].forEach(function(d){ var img = new Image(); img.onload = function(){ BGI[d[0]] = img; }; img.src = d[1]; });
  var fr = new Image(); fr.onload = function(){ try{ makeProps(fr); clearChunks(); }catch(e){} }; fr.src = '@@ASSET10@@';
  LAYER.spires = makeSpires(); LAYER.arches = makeArches(); LAYER.husks = makeHusks(); LAYER.front = makeFront();
  for(var lk in LAYER) layerBands(LAYER[lk]);
}
function mk(w, h){ var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function makeSpires(){
  var c = mk(1400, 620), g = c.getContext('2d'), i, j;
  for(i = 0; i < 16; i++){
    var bx = h2(i, 1, 1) * 1400, base = 620, n = 3 + Math.floor(h2(i, 2, 1) * 5), tall = 180 + h2(i, 3, 1) * 380, vi = h2(i, 4, 1) > 0.6;
    for(j = 0; j < n; j++){
      var u = (j + 0.5) / n - 0.5, x = bx + u * 150, hgt = tall * (1 - Math.abs(u) * 1.1) * (0.7 + h2(i, j, 5) * 0.5), w = 9 + h2(i, j, 6) * 16, lean = u * 60;
      var gr = g.createLinearGradient(0, base - hgt, 0, base);
      gr.addColorStop(0, vi ? 'rgba(190,150,255,0.55)' : 'rgba(130,235,255,0.55)'); gr.addColorStop(0.5, vi ? 'rgba(90,60,170,0.34)' : 'rgba(40,130,170,0.34)'); gr.addColorStop(1, 'rgba(10,30,50,0)');
      g.fillStyle = gr;
      for(var wrap = -1400; wrap <= 1400; wrap += 1400){
        g.beginPath(); g.moveTo(x - w + wrap, base); g.lineTo(x - w * 0.8 + lean * 0.8 + wrap, base - hgt * 0.86); g.lineTo(x + lean + wrap, base - hgt); g.lineTo(x + w * 0.8 + lean * 0.8 + wrap, base - hgt * 0.82); g.lineTo(x + w + wrap, base); g.closePath(); g.fill();
        g.fillStyle = 'rgba(235,250,255,0.10)'; g.beginPath(); g.moveTo(x - w + wrap, base); g.lineTo(x - w * 0.8 + lean * 0.8 + wrap, base - hgt * 0.86); g.lineTo(x + lean + wrap, base - hgt); g.lineTo(x - w * 0.2 + lean * 0.5 + wrap, base - hgt * 0.5); g.closePath(); g.fill(); g.fillStyle = gr;
      }
    }
  }
  return c;
}
function makeHusks(){
  var W = 2100, H = 700, c = mk(W, H), g = c.getContext('2d');
  function giant(x, base, sc, lean, lit){
    g.save(); g.translate(x, base); g.scale(sc, sc); g.rotate(lean);
    var gr = g.createLinearGradient(0, -300, 0, 0); gr.addColorStop(0, '#12202e'); gr.addColorStop(1, '#070d16'); g.fillStyle = gr;
    g.beginPath(); g.moveTo(-90, 0); g.lineTo(-104, -150); g.lineTo(-70, -214); g.lineTo(-26, -232); g.lineTo(-30, -262); g.quadraticCurveTo(-34, -318, 6, -320); g.quadraticCurveTo(44, -318, 40, -262); g.lineTo(34, -232); g.lineTo(78, -214); g.lineTo(108, -150); g.lineTo(92, 0); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(-104, -150); g.lineTo(-150, -40); g.lineTo(-138, 0); g.lineTo(-112, 0); g.lineTo(-96, -60); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(108, -150); g.lineTo(140, -96); g.lineTo(112, -70); g.lineTo(96, -110); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(120,200,230,0.16)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-70, -214); g.lineTo(-104, -150); g.lineTo(-90, 0); g.moveTo(-30, -262); g.quadraticCurveTo(-34, -318, 6, -320); g.stroke();
    g.fillStyle = 'rgba(0,0,0,0.3)'; for(var r = 0; r < 4; r++) g.fillRect(-60, -170 + r * 26, 120, 3);
    g.fillStyle = 'rgba(60,140,80,0.35)'; g.beginPath(); g.ellipse(-74, -212, 34, 10, -0.3, 0, 6.283); g.fill(); g.beginPath(); g.ellipse(70, -214, 24, 8, 0.3, 0, 6.283); g.fill(); g.beginPath(); g.ellipse(4, -320, 22, 7, 0, 0, 6.283); g.fill();
    if(lit){ g.fillStyle = 'rgba(127,240,255,0.75)'; g.fillRect(-4, -286, 34, 5); var rg = g.createRadialGradient(12, -284, 0, 12, -284, 70); rg.addColorStop(0, 'rgba(127,240,255,0.30)'); rg.addColorStop(1, 'rgba(127,240,255,0)'); g.fillStyle = rg; g.fillRect(-60, -356, 144, 144); }
    g.restore();
  }
  giant(260, 700, 1.25, 0.06, true); giant(900, 720, 0.9, -0.12, false); giant(1420, 700, 1.45, 0.02, true); giant(1860, 730, 0.8, 0.2, false);
  // cables slung between them, with a few lamps still drawing power
  g.lineCap = 'round';
  for(var i = 0; i < 9; i++){
    var x0 = h2(i, 1, 21) * W, x1 = x0 + 260 + h2(i, 2, 21) * 420, y0 = 40 + h2(i, 3, 21) * 260, y1 = 40 + h2(i, 4, 21) * 260, sag = 90 + h2(i, 5, 21) * 160;
    for(var wr = -W; wr <= 0; wr += W){ g.strokeStyle = 'rgba(8,14,24,0.9)'; g.lineWidth = 2 + h2(i, 6, 21) * 3; g.beginPath(); g.moveTo(x0 + wr, y0); g.quadraticCurveTo((x0 + x1) / 2 + wr, Math.max(y0, y1) + sag, x1 + wr, y1); g.stroke(); }
    if(h2(i, 7, 21) > 0.45){ var lx = (x0 + x1) / 2 % W, ly = (y0 + y1) / 2 + sag * 0.5, vi = h2(i, 8, 21) > 0.5; var lg = g.createRadialGradient(lx, ly, 0, lx, ly, 26); lg.addColorStop(0, vi ? 'rgba(200,160,255,0.7)' : 'rgba(127,240,255,0.7)'); lg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = lg; g.fillRect(lx - 26, ly - 26, 52, 52); }
  }
  return c;
}
function makeArches(){
  var W = 1680, H = 700, c = mk(W, H), g = c.getContext('2d'), i;
  var xs = [60, 330, 560, 900, 1130, 1450];
  function pillar(x, w, top, broken){
    var gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, '#16283a'); gr.addColorStop(0.5, '#0e1b2a'); gr.addColorStop(1, '#09121d');
    g.fillStyle = gr; g.beginPath(); g.moveTo(x, H);
    if(broken){ g.lineTo(x, top + 30); g.lineTo(x + w * 0.3, top); g.lineTo(x + w * 0.55, top + 26); g.lineTo(x + w, top + 8); } else { g.lineTo(x, top); g.lineTo(x + w, top); }
    g.lineTo(x + w, H); g.closePath(); g.fill();
    g.fillStyle = 'rgba(130,200,225,0.16)'; g.fillRect(x, top + (broken ? 30 : 0), 2.5, H);
    g.fillStyle = 'rgba(0,0,0,0.25)'; for(var y = top + 40; y < H; y += 46) g.fillRect(x, y, w, 2);
    g.fillStyle = '#0e1b2a'; g.fillRect(x - 8, top + (broken ? 60 : 16), w + 16, 12);
  }
  for(i = 0; i < xs.length; i++){
    var x = xs[i], w = 54 + h2(i, 3, 9) * 26, top = 150 + h2(i, 4, 9) * 160, broken = h2(i, 5, 9) > 0.55;
    pillar(x, w, top, broken);
    if(i < xs.length - 1 && !broken && h2(i, 6, 9) > 0.25){
      var x2 = xs[i + 1], span = x2 - x - w, cxm = x + w + span / 2;
      g.strokeStyle = '#0e1b2a'; g.lineWidth = 34; g.beginPath(); g.arc(cxm, top + span * 0.42, span * 0.62, Math.PI * 1.12, Math.PI * (h2(i, 7, 9) > 0.5 ? 1.88 : 1.55)); g.stroke();
      g.strokeStyle = 'rgba(130,200,225,0.13)'; g.lineWidth = 2; g.beginPath(); g.arc(cxm, top + span * 0.42, span * 0.62 + 17, Math.PI * 1.12, Math.PI * 1.5); g.stroke();
    }
    g.strokeStyle = 'rgba(70,150,110,0.35)'; g.lineWidth = 2;
    for(var v = 0; v < 3; v++){ var vx = x + h2(i, v, 12) * w, vl = 40 + h2(i, v, 13) * 120; g.beginPath(); g.moveTo(vx, top + 20); g.quadraticCurveTo(vx + 8, top + vl * 0.6, vx - 4, top + 20 + vl); g.stroke(); }
  }
  return c;
}
function makeFront(){
  var W = 1800, H = 540, c = mk(W, H), g = c.getContext('2d'), i;
  g.fillStyle = '#02050a';
  for(i = 0; i < 9; i++){
    var x = h2(i, 1, 20) * W, w = 30 + h2(i, 2, 20) * 60, l = 40 + h2(i, 3, 20) * 90;
    g.beginPath(); g.moveTo(x - w, -4); g.quadraticCurveTo(x - w * 0.2, l * 0.4, x + (h2(i, 4, 20) - 0.5) * 20, l); g.quadraticCurveTo(x + w * 0.2, l * 0.4, x + w, -4); g.closePath(); g.fill();
  }
  for(i = 0; i < 12; i++){
    var fx = h2(i, 5, 21) * W, n = 4 + Math.floor(h2(i, 6, 21) * 4);
    for(var j = 0; j < n; j++){
      var a = -1.57 + (j / (n - 1) - 0.5) * 1.5, len = 50 + h2(i, j, 22) * 60;
      g.beginPath(); g.moveTo(fx - 5, H + 4); g.quadraticCurveTo(fx + Math.cos(a) * len * 0.5, H + Math.sin(a) * len * 0.9, fx + Math.cos(a) * len, H + Math.sin(a) * len * 0.75); g.quadraticCurveTo(fx + Math.cos(a) * len * 0.4, H + Math.sin(a) * len * 0.5, fx + 5, H + 4); g.closePath(); g.fill();
    }
  }
  return c;
}
var REG_BG = {
  hollow:  { mid: 1, tint: [8, 46, 40, 0.30], dark: 0.46, ray: 1 },
  span:    { mid: 0, tint: [0, 26, 52, 0.34], dark: 0.52, ray: 0.9 },
  shaft:   { mid: 1, tint: [40, 30, 110, 0.44], dark: 0.56, ray: 0.6 },
  vault:   { mid: 0, tint: [70, 60, 130, 0.40], dark: 0.50, ray: 0.8 },
  reliq:   { mid: 1, tint: [90, 40, 160, 0.48], dark: 0.48, ray: 1 },
  walk:    { mid: 0, tint: [6, 34, 20, 0.52], dark: 0.60, ray: 0.4 },
  sanctum: { mid: 0, tint: [26, 10, 60, 0.62], dark: 0.60, ray: 0.3 }
};
var bgMix = 1, bgTint = [8, 46, 40, 0.3], bgDark = 0.5, bgRay = 1, mists = [], spores = [];
(function(){ var i; for(i = 0; i < 9; i++) mists.push({ bx: Math.random() * 1700, y: 60 + Math.random() * 420, s: 0.8 + Math.random() * 1.5, sp: 3 + Math.random() * 5, a: 0.05 + Math.random() * 0.06 });
  for(i = 0; i < 46; i++) spores.push({ bx: Math.random() * 1500, by: Math.random() * 900, ph: Math.random() * 9, k: i % 3, d: 0.4 + Math.random() * 0.9 }); })();
var BGS = {};
function scaledBg(k, w, h){
  var img = BGI[k]; if(!img) return null; var c = BGS[k];
  if(!c || c.rs !== RS){ c = BGS[k] = mk(Math.round(w * RS), Math.round(h * RS)); c.rs = RS; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); }
  return c;
}
// The rows of a layer that hold anything, as [top, bottom) bands (gaps under 24 rows bridged): the empty rows are never drawn,
// which spares most of the screen-sized blank the front framing would otherwise lay over every frame.
function layerBands(img){
  var w = img.width, h = img.height, d, b = [], s0 = -1, y, x, on;
  try{ d = img.getContext('2d').getImageData(0, 0, w, h).data; }catch(e){ return; }   // unreadable: the layer is drawn whole
  if(!d || d.length < w * h * 4) return;
  for(y = 0; y <= h; y++){
    on = false; if(y < h) for(x = 3 + y * w * 4; x < (y + 1) * w * 4; x += 4) if(d[x]){ on = true; break; }
    if(on && s0 < 0) s0 = y;
    if(!on && s0 >= 0){ if(b.length && s0 - b[b.length - 1][1] < 24) b[b.length - 1][1] = y; else b.push([s0, y]); s0 = -1; }
  }
  img.bands = b;
}
function drawBands(img, x, y){ var b = img.bands || [[0, img.height]], i; for(i = 0; i < b.length; i++) ctx.drawImage(img, 0, b[i][0], img.width, b[i][1] - b[i][0], x, y + b[i][0], img.width, b[i][1] - b[i][0]); }
function tileLayer(img, par, y, alpha, parY){
  if(!img) return; var w = img.width, ox = -((RX * par) % w + w) % w;
  ctx.globalAlpha = alpha; var oy = y - (RY - L.pxH / 2) * (parY || 0);
  for(var x = ox; x < VIEW_W; x += w) drawBands(img, x, oy);
  ctx.globalAlpha = 1;
}
// The backdrop is about eight full-screen layers, the most of what a frame paints (drawBackground, below, says how that is kept down).
var bgLow = false, bgSlow = 0, bgEma = 1 / 60, bgBuf = null;
// A device that keeps missing frames gives up detail one step at a time, each step given time to prove itself before the next:
// first the distant background drops to half resolution, then the whole picture from 1.5x to 1.25x to 1x. Nothing comes back up.
function bgGovern(dt){
  if((bgLow && RS <= 1) || dt <= 0 || dt >= 0.1) return;
  bgEma += (dt - bgEma) * 0.05;
  if(bgEma > 0.0215){ if(++bgSlow > 90){ bgSlow = 0; bgEma = 1 / 60; if(!bgLow) bgLow = true; else { rsCap = Math.max(1, RS - 0.25); resize(); } } } else if(bgSlow > 0) bgSlow -= 2;
}
// The distant layers are soft painting: on a dense screen they are painted at 1x and stretched (the art holds little more detail than that),
// and at half of that once the device shows it is struggling (bgGovern). Ten of the fifteen times a frame paints the screen are back here.
function drawBackground(t, dt){
  var bs = Math.min(RS, 1) * (bgLow ? 0.5 : 1);
  if(bs >= RS){ paintBackground(t, dt); return; }
  var w = Math.ceil(VIEW_W * bs), h = Math.ceil(VIEW_H * bs), main = ctx, rs = RS;
  if(!bgBuf || bgBuf.width !== w || bgBuf.height !== h) bgBuf = mk(w, h);
  ctx = bgBuf.getContext('2d'); RS = bs;
  ctx.setTransform(RS, 0, 0, RS, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  try { paintBackground(t, dt); } finally { ctx = main; RS = rs; }
  ctx.drawImage(bgBuf, 0, 0, w / bs, h / bs);
}
function paintBackground(t, dt){
  var rb = REG_BG[G.region ? G.region.id : 'hollow'] || REG_BG.hollow, i;
  bgMix = damp(bgMix, rb.mid, 1.4, dt); bgDark = damp(bgDark, rb.dark, 1.4, dt); bgRay = damp(bgRay, rb.ray, 1.4, dt);
  for(i = 0; i < 4; i++) bgTint[i] = damp(bgTint[i], rb.tint[i], 1.4, dt);
  var u = clamp(RX / Math.max(1, L.pxW - VIEW_W), 0, 1), v = clamp(RY / Math.max(1, L.pxH - VIEW_H), 0, 1);
  var bf = scaledBg('far', 1600, 1066), bm = scaledBg('mid', 1680, 1120), far = bf && bgMix < 0.99, mid = bm && bgMix > 0.01;
  // both paintings are opaque and always cover the view, so the plain fill is only for the moment before they load
  if(!far && !(mid && bgMix >= 0.99)){ ctx.fillStyle = '#050c16'; ctx.fillRect(0, 0, VIEW_W, VIEW_H); }
  if(far) ctx.drawImage(bf, Math.round(-u * 640 * RS) / RS, Math.round(-v * 420 * RS) / RS, 1600, 1066);
  if(mid){ ctx.globalAlpha = bgMix >= 0.99 ? 1 : bgMix; ctx.drawImage(bm, Math.round(-u * 720 * RS) / RS, Math.round(-v * 480 * RS) / RS, 1680, 1120); ctx.globalAlpha = 1; }
  // the region's tint, then the general darkening (3,9,18 at 0.34), laid down as the one fill they add up to
  var ta = bgTint[3], A = 1 - (1 - ta) * 0.66, k = ta * 0.66 / A, d = 0.34 / A;
  ctx.fillStyle = 'rgba(' + Math.round(bgTint[0] * k + 3 * d) + ',' + Math.round(bgTint[1] * k + 9 * d) + ',' + Math.round(bgTint[2] * k + 18 * d) + ',' + A.toFixed(3) + ')'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // distant crystal cathedral
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; tileLayer(LAYER.spires, 0.16, -60, 0.55, 0.05); ctx.restore();
  drawFarWater(t);
  // drifting mist
  mists.forEach(function(m){
    var mx = ((m.bx + t * m.sp - RX * 0.24) % 1750 + 1750) % 1750 - 395, my = ((m.y - RY * 0.2) % 640 + 640) % 640 - 50;
    var w = 300 * m.s, h = 70 * m.s; ctx.globalAlpha = m.a * 2.2; ctx.drawImage(glowWhite, mx - w / 2, my + Math.sin(t * 0.3 + m.bx) * 5 - h / 2, w, h); ctx.globalAlpha = 1;
  });
  // ruined arches in the middle distance
  tileLayer(LAYER.husks, 0.27, -90, 0.8, 0.08);
  tileLayer(LAYER.arches, 0.42, -70, 0.5, 0.12);
  ctx.fillStyle = 'rgba(6,16,28,0.30)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // god rays
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for(i = 0; i < 4; i++){
    var rx = 80 + i * 270 - (RX * 0.3) % 270 + Math.sin(t * 0.22 + i * 1.7) * 18, a = (0.05 + 0.035 * Math.sin(t * 0.5 + i * 2.1)) * bgRay;
    var gr = ctx.createLinearGradient(rx, 0, rx + 150, VIEW_H); gr.addColorStop(0, 'rgba(140,235,255,' + a.toFixed(3) + ')'); gr.addColorStop(1, 'rgba(140,235,255,0)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(rx, -10); ctx.lineTo(rx + 70, -10); ctx.lineTo(rx + 260, VIEW_H); ctx.lineTo(rx + 110, VIEW_H); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
function drawSpores(t){
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for(var i = 0; i < spores.length; i++){
    var f = spores[i], par = 0.5 + f.d * 0.5;
    var fx = ((f.bx - RX * par + Math.sin(t * 0.35 + f.ph) * 18) % (VIEW_W + 90) + VIEW_W + 90) % (VIEW_W + 90) - 45;
    var fy = ((f.by - RY * par - t * 6 * f.d) % (VIEW_H + 90) + VIEW_H + 90) % (VIEW_H + 90) - 45 + Math.sin(t * 0.8 + f.ph * 1.7) * 10;
    ctx.globalAlpha = 0.25 + 0.55 * Math.pow(0.5 + 0.5 * Math.sin(t * 1.7 + f.ph * 2.6), 2);
    var sz = (12 + f.d * 12) + Math.sin(t * 2.3 + f.ph) * 3;
    ctx.drawImage(f.k === 0 ? glowTeal : (f.k === 1 ? glowViolet : glowWhite), fx - sz / 2, fy - sz / 2, sz, sz);
  }
  ctx.restore();
}
function drawForeground(){
  var img = LAYER.front; if(!img) return; var w = img.width, ox = -((RX * 1.3 + Math.sin(G.t * 0.55) * 5) % w + w) % w;
  ctx.globalAlpha = 0.92; for(var x = ox; x < VIEW_W; x += w) drawBands(img, x, 0); ctx.globalAlpha = 1;
}

// ---------- Living tiles: rune gates, veilglass, spectral bridges ----------
function drawGates(t){
  var k, g, x, y, w, h, i;
  for(k in L.gates){
    g = L.gates[k]; x = g.c0 * T; y = g.r0 * T; w = (g.c1 - g.c0 + 1) * T; h = (g.r1 - g.r0 + 1) * T;
    if(x > RX + VIEW_W + 60 || x + w < RX - 60 || y > RY + VIEW_H + 60 || y + h < RY - 60) continue;
    g.vis = damp(g.vis == null ? (g.open ? 0 : 1) : g.vis, g.open ? 0 : 1, 9, 1 / 60);
    var vis = g.vis; if(vis < 0.02) { if(g.timer > 0 && !g.perm){ ctx.fillStyle = 'rgba(255,220,140,' + (0.25 + 0.2 * Math.sin(t * 12)) + ')'; ctx.fillRect(x, y, w * (g.timer / 300), 3); } continue; }
    var hh = h * vis;
    if(g.kind === 'bars'){
      for(i = 0; i < 4; i++){ var bx = x + 10 + i * (w - 20) / 3; ctx.fillStyle = '#1a2230'; ctx.fillRect(bx - 4, y, 8, hh); ctx.fillStyle = '#5a7088'; ctx.fillRect(bx - 4, y, 2.5, hh); }
      ctx.fillStyle = '#1a2230'; ctx.fillRect(x, y, w, 8); ctx.fillStyle = '#6b8399'; ctx.fillRect(x, y, w, 2);
    } else {
      var seal = g.kind === 'seal', gr = ctx.createLinearGradient(x, 0, x + w, 0);
      gr.addColorStop(0, seal ? '#1c1430' : '#16263a'); gr.addColorStop(0.5, seal ? '#34285a' : '#2a4662'); gr.addColorStop(1, seal ? '#1c1430' : '#16263a');
      ctx.fillStyle = gr; ctx.fillRect(x + 4, y, w - 8, hh);
      ctx.strokeStyle = '#05080f'; ctx.lineWidth = 2; ctx.strokeRect(x + 4, y, w - 8, hh);
      ctx.save(); ctx.beginPath(); ctx.rect(x + 4, y, w - 8, hh); ctx.clip();
      var pulse = 0.6 + 0.4 * Math.sin(t * 2.4 + x);
      ctx.strokeStyle = seal ? 'rgba(200,150,255,' + pulse + ')' : 'rgba(140,235,255,' + pulse + ')'; ctx.lineWidth = 2.2;
      for(i = 0; i < Math.ceil(h / 48); i++){ var gy = y + 24 + i * 48, cxm = x + w / 2; ctx.beginPath(); ctx.moveTo(cxm, gy - 14); ctx.lineTo(cxm + 12, gy); ctx.lineTo(cxm, gy + 14); ctx.lineTo(cxm - 12, gy); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(cxm, gy - 6); ctx.lineTo(cxm, gy + 6); ctx.stroke(); }
      ctx.restore();
      glowAt(seal ? 'violet' : 'teal', x + w / 2, y + hh / 2, 170, 0.28 * pulse * vis);
    }
  }
  // veilglass: solid to the living, open to the Veil
  ctx.save();
  var c0 = Math.floor(RX / T) - 1, c1 = Math.floor((RX + VIEW_W) / T) + 1, r0 = Math.floor(RY / T) - 1, r1 = Math.floor((RY + VIEW_H) / T) + 1, c, r, v;
  for(r = r0; r <= r1; r++) for(c = c0; c <= c1; c++){
    v = tileAt(L, c, r); if(c < 0 || r < 0 || c >= L.W || r >= L.H) continue;
    if(v === PHASE){
      x = c * T; y = r * T; var sh = 0.5 + 0.5 * Math.sin(t * 1.6 + r * 0.9 + c);
      ctx.fillStyle = 'rgba(120,70,200,' + (hero.veil ? 0.16 : 0.30) + ')'; ctx.fillRect(x + 6, y, T - 12, T);
      ctx.strokeStyle = 'rgba(214,170,255,' + (0.55 + 0.35 * sh) + ')'; ctx.lineWidth = 1.6; ctx.beginPath();
      ctx.moveTo(x + 6, y); ctx.lineTo(x + T - 6, y + T); ctx.moveTo(x + T - 6, y); ctx.lineTo(x + 6, y + T); ctx.moveTo(x + 6, y + T / 2); ctx.lineTo(x + T / 2, y); ctx.lineTo(x + T - 6, y + T / 2); ctx.lineTo(x + T / 2, y + T); ctx.closePath();
      ctx.moveTo(x + 6, y); ctx.lineTo(x + 6, y + T); ctx.moveTo(x + T - 6, y); ctx.lineTo(x + T - 6, y + T); ctx.stroke();
      if((c + r) % 2 === 0) glowAt('violet', x + T / 2, y + T / 2, 130, 0.22 + 0.12 * sh);
    }
  }
  ctx.restore();
  for(k in L.bridges){
    var b = L.bridges[k]; x = b.c0 * T; y = b.r0 * T; w = (b.c1 - b.c0 + 1) * T;
    if(x > RX + VIEW_W || x + w < RX) continue;
    if(b.on){
      var fl = b.timer < 90 ? (Math.floor(b.timer / 6) % 2 ? 0.35 : 0.9) : 1;
      var gr2 = ctx.createLinearGradient(0, y, 0, y + 16); gr2.addColorStop(0, 'rgba(190,250,255,' + 0.9 * fl + ')'); gr2.addColorStop(1, 'rgba(90,200,255,0)');
      ctx.fillStyle = gr2; ctx.fillRect(x, y, w, 16);
      ctx.fillStyle = 'rgba(240,255,255,' + fl + ')'; ctx.fillRect(x, y, w, 2.5);
      for(i = 0; i < w / T; i++){ ctx.strokeStyle = 'rgba(160,240,255,' + 0.5 * fl + ')'; ctx.lineWidth = 1.2; ctx.strokeRect(x + i * T + 3, y + 3, T - 6, 9); glowAt('teal', x + i * T + 24, y + 6, 110, 0.25 * fl); }
    } else {
      ctx.strokeStyle = 'rgba(150,230,255,0.22)'; ctx.setLineDash([6, 10]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y + 1); ctx.lineTo(x + w, y + 1); ctx.stroke(); ctx.setLineDash([]);
    }
  }
}

// ---------- Light: a darkness layer with holes cut by every glowing thing ----------
var lightCv = mk(240, 135), lightCtx = lightCv.getContext('2d'), lights = [];
var lightVig = lightCtx.createRadialGradient(120, 67.5, 135 * 0.42, 120, 67.5, 135 * 0.98); lightVig.addColorStop(0, 'rgba(0,0,0,0)'); lightVig.addColorStop(1, 'rgba(0,2,8,0.62)');
function addLight(x, y, r, a){ lights.push(x, y, r, a == null ? 1 : a); }
function drawLight(){
  var g = lightCtx, s = 0.25, i;
  g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 240, 135);
  g.fillStyle = 'rgba(2,5,12,' + bgDark.toFixed(3) + ')'; g.fillRect(0, 0, 240, 135);
  g.globalCompositeOperation = 'destination-out';
  for(i = 0; i < lights.length; i += 4){
    var x = (lights[i] - RX) * s, y = (lights[i + 1] - RY) * s, r = lights[i + 2] * s;
    if(x < -r || y < -r || x > 240 + r || y > 135 + r) continue;
    g.globalAlpha = lights[i + 3]; g.drawImage(glowWhite, x - r, y - r, r * 2, r * 2);
  }
  g.globalAlpha = 1; lights.length = 0;
  // layered over the dark the same way they would be over the scene, so the one stretched draw below is the same picture
  g.globalCompositeOperation = 'source-over'; g.fillStyle = lightVig; g.fillRect(0, 0, 240, 135);
  if(G.vign > 0){ var dv = g.createRadialGradient(120, 67.5, 135 * 0.3, 120, 67.5, 135 * 0.9); dv.addColorStop(0, 'rgba(255,0,40,0)'); dv.addColorStop(1, 'rgba(255,20,60,' + (0.45 * G.vign).toFixed(3) + ')'); g.fillStyle = dv; g.fillRect(0, 0, 240, 135); }
  ctx.imageSmoothingEnabled = true; ctx.drawImage(lightCv, 0, 0, VIEW_W, VIEW_H);
}
