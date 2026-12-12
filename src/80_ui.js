// ================= UI: diegetic HUD, map, title, summary, main loop =================
function heartVessel(x, y, s, fill){
  ctx.beginPath(); ctx.moveTo(x, y + s); ctx.lineTo(x - s, y - s * 0.1); ctx.lineTo(x - s * 0.55, y - s * 0.8); ctx.lineTo(x, y - s * 0.4); ctx.lineTo(x + s * 0.55, y - s * 0.8); ctx.lineTo(x + s, y - s * 0.1); ctx.closePath();
  ctx.fillStyle = fill ? '#e8203c' : 'rgba(20,12,30,0.75)'; ctx.fill(); ctx.strokeStyle = fill ? '#ffd0d8' : 'rgba(150,130,180,0.6)'; ctx.lineWidth = 1.5; ctx.stroke();
  if(fill){ ctx.fillStyle = '#ff8a9a'; ctx.beginPath(); ctx.moveTo(x - s, y - s * 0.1); ctx.lineTo(x - s * 0.55, y - s * 0.8); ctx.lineTo(x, y - s * 0.4); ctx.lineTo(x - s * 0.3, y + s * 0.1); ctx.closePath(); ctx.fill(); }
}
function txt(s, x, y, size, col, align, weight, spacing){
  ctx.font = (weight || '') + ' ' + size + 'px ' + FONT; ctx.textAlign = align || 'left'; ctx.fillStyle = col;
  if(spacing && ctx.letterSpacing !== undefined) ctx.letterSpacing = spacing + 'px';
  ctx.fillText(s, x, y); if(spacing && ctx.letterSpacing !== undefined) ctx.letterSpacing = '0px';
}
function wrap(text, maxW, size){
  // a blank line in the text (\n\n) stays a blank line: the second hand on a stone
  if(text.indexOf('\n') >= 0){ var out = []; text.split(/\n+/).forEach(function(p, j){ if(j) out.push(''); out = out.concat(wrap(p, maxW, size)); }); return out; }
  ctx.font = size + 'px ' + FONT; var words = text.split(' '), lines = [], cur = '';
  for(var i = 0; i < words.length; i++){ var tr = cur ? cur + ' ' + words[i] : words[i]; if(ctx.measureText(tr).width > maxW && cur){ lines.push(cur); cur = words[i]; } else cur = tr; }
  if(cur) lines.push(cur); return lines;
}
var hudHp = 5;
function drawHUD(t){
  var h = hero, i;
  // vessels
  for(i = 0; i < h.maxHp; i++){ var pop = (i === h.hp && h.flash > 0) ? 1.3 : 1; heartVessel(34 + i * 30, 34, 11 * pop, i < h.hp); if(i < h.hp) glowAt('red', 34 + i * 30, 34, 36, 0.35); }
  // resonance gauge: a row of crystal pips
  for(i = 0; i < h.resMax; i++){
    var x = 30 + i * 17, y = 62, f = clamp(h.res - i, 0, 1), ready = h.res >= 3 && i < Math.floor(h.res / 3) * 3;
    ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x + 6, y); ctx.lineTo(x, y + 8); ctx.lineTo(x - 6, y); ctx.closePath();
    ctx.fillStyle = 'rgba(10,16,30,0.75)'; ctx.fill();
    if(f > 0){ ctx.save(); ctx.clip(); ctx.fillStyle = (G.resFlash > 0 && G.resFlash % 8 < 4) ? '#ff6a7e' : (ready ? '#aef6ff' : '#4fb8d8'); ctx.fillRect(x - 6, y + 8 - 16 * f, 12, 16 * f); ctx.restore(); }
    ctx.strokeStyle = f >= 1 ? 'rgba(220,255,255,0.95)' : 'rgba(120,170,200,0.55)'; ctx.lineWidth = 1.3; ctx.stroke();
    if(f >= 1 && ready) glowAt('teal', x, y, 26, 0.5 + 0.2 * Math.sin(t * 4 + i));
  }
  // ability sigils
  var ax = 30, ay = 88;
  function sig(label, on, col){ ctx.globalAlpha = on ? 1 : 0.35; ctx.strokeStyle = col; ctx.lineWidth = 1.4; ctx.strokeRect(ax - 8, ay - 8, 16, 16); txt(label, ax, ay + 4, 10, col, 'center', 'bold'); ctx.globalAlpha = 1; ax += 24; }
  sig('D', h.dashCD <= 0 && (h.onGround || h.airDash), '#c9d8ff'); sig('T', !h.claw && !(h.clawCD > 0), '#ffd36a'); if(h.veil) sig('V', true, '#d9b0ff'); sig('B', h.res >= 2, '#9ff3ff'); sig('F', h.res >= 3 && h.hp < h.maxHp, '#ff9ab0'); if(G.morrow && morrow && morrow.mode !== 'off'){ var mr = morrow.cd <= 0, mx = ax; sig('M', mr, G.mrwFlash > 0 && G.mrwFlash % 8 < 4 ? '#ff6a7e' : '#ffd27a'); if(!mr){ ctx.fillStyle = 'rgba(255,210,122,0.85)'; ctx.fillRect(mx - 8, ay + 10, 16 * (1 - morrow.cd / morrow.cdMax), 2); } }
  // shards, elixirs
  var sx = VIEW_W - 30;
  ctx.save(); ctx.translate(0, hudDrop);
  ctx.beginPath(); ctx.moveTo(sx, 24); ctx.lineTo(sx + 6, 33); ctx.lineTo(sx, 42); ctx.lineTo(sx - 6, 33); ctx.closePath(); ctx.fillStyle = '#9ff3ff'; ctx.fill(); glowAt('teal', sx, 33, 34, 0.5);
  txt(purse() + '', sx - 14, 39, 17, '#e8fbff', 'right', 'bold');
  var ne = Object.keys(G.elixirs).length;
  for(i = 0; i < 5; i++){ ctx.beginPath(); ctx.arc(sx - i * 14, 58, 4.5, 0, 6.283); ctx.fillStyle = i < ne ? '#e8203c' : 'rgba(20,12,30,0.7)'; ctx.fill(); ctx.strokeStyle = i < ne ? '#ffb0b8' : 'rgba(150,130,180,0.5)'; ctx.lineWidth = 1.2; ctx.stroke(); }
  if(G.tunedN){ txt('FREED', sx - 44, 82, 9, 'rgba(255,224,170,0.7)', 'right', '', 2); txt((G.freedShown || 0) + ' / ' + G.tunedN, sx + 6, 83, 13, G.freedPulse > 0 ? '#ffffff' : '#ffe6b0', 'right', 'bold'); if(G.freedPulse > 0){ glowAt('gold', sx - 14, 78, 70, 0.5 * G.freedPulse / 60); G.freedPulse--; } }
  if(G.birdTot){ txt('BIRDS', sx - 44, 99, 9, 'rgba(225,205,255,0.7)', 'right', '', 2); txt((G.birdsShown || 0) + ' / ' + G.birdTot, sx + 6, 100, 13, G.birdsPulse > 0 ? '#ffffff' : '#e6d8ff', 'right', 'bold'); if(G.birdsPulse > 0){ glowAt('violet', sx - 14, 95, 70, 0.5 * G.birdsPulse / 60); G.birdsPulse--; } }
  if(!touchOn) txt('M  map', VIEW_W - 24, G.birdTot ? 117 : 100, 10, 'rgba(180,200,220,0.5)', 'right', '', 1);
  ctx.restore();
  if(G.showFps) txt(Math.round(G.fps) + ' fps', touchOn ? VIEW_W / 2 + 20 : VIEW_W - 24, VIEW_H - 12, 10, 'rgba(180,200,220,0.45)', 'right');
  drawCantorBar();
  // boss bar
  if(G.fight && boss && boss.state !== 'sleep'){
    var bw = 520, bx = (VIEW_W - bw) / 2, by = VIEW_H - 44, fr = clamp(boss.shown / boss.maxHp, 0, 1);
    txt('THE OBSIDIAN SOVEREIGN', VIEW_W / 2, by - 8, 13, 'rgba(232,220,255,0.92)', 'center', '', 4);
    ctx.fillStyle = 'rgba(8,6,18,0.8)'; ctx.fillRect(bx - 2, by - 2, bw + 4, 12);
    var bg = ctx.createLinearGradient(bx, 0, bx + bw, 0); bg.addColorStop(0, boss.phase === 2 ? '#ff3a5a' : '#8a5cf0'); bg.addColorStop(1, boss.phase === 2 ? '#ff9a6a' : '#d9b0ff');
    ctx.fillStyle = bg; ctx.fillRect(bx, by, bw * fr, 8); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(bx, by, bw * fr, 2);
    ctx.strokeStyle = 'rgba(220,200,255,0.7)'; ctx.lineWidth = 1; ctx.strokeRect(bx - 2.5, by - 2.5, bw + 5, 13); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(bx + bw / 2 - 1, by - 4, 2, 16);
    // its grip, under its life: full, and it falls
    var gu = boss.state === 'fell' ? clamp(1 - boss.t / 130, 0, 1) : clamp((boss.grip || 0) / gripMax(boss), 0, 1);
    if(gu > 0.01){ ctx.fillStyle = 'rgba(8,6,18,0.8)'; ctx.fillRect(VIEW_W / 2 - 132, by + 13, 264, 5); ctx.fillStyle = boss.state === 'fell' ? '#fff0c0' : (gu > 0.66 ? '#ffb24a' : '#ffe2a0'); ctx.fillRect(VIEW_W / 2 - 130 * gu, by + 14, 260 * gu, 3); }
  }
  // region card
  if(G.region && G.regionT < 230 && G.mode === 'play'){
    var a = Math.min(1, G.regionT / 40) * Math.min(1, (230 - G.regionT) / 50);
    ctx.globalAlpha = a; txt(G.region.name.toUpperCase(), VIEW_W / 2, 132, 26, '#eef8ff', 'center', '', 7);
    ctx.fillStyle = 'rgba(200,235,255,0.7)'; ctx.fillRect(VIEW_W / 2 - 120 * a, 146, 240 * a, 1.2); ctx.globalAlpha = 1;
  }
  if(G.banner){
    var b = G.banner, ba = Math.min(1, b.t / 30) * Math.min(1, (b.dur - b.t) / 40);
    ctx.globalAlpha = ba; ctx.fillStyle = 'rgba(4,6,14,0.55)'; ctx.fillRect(0, 196, VIEW_W, 78);
    txt(b.title.toUpperCase(), VIEW_W / 2, 234, 24, '#fff4d8', 'center', '', 6); txt(b.sub, VIEW_W / 2, 258, 14, 'rgba(220,230,255,0.9)', 'center', 'italic'); ctx.globalAlpha = 1;
  }
  // lore
  if(G.lore && G.mode === 'play'){
    var nm = G.lore.name ? 20 : 0, lines = wrap(G.lore.text, 560, 15), ph = 30 + nm + lines.length * 21 + (G.lore.hint ? 26 : 0), py = VIEW_H - ph - (G.fight || G.cfight ? 70 : 26);
    ctx.fillStyle = 'rgba(5,8,18,0.82)'; ctx.fillRect(VIEW_W / 2 - 310, py, 620, ph); ctx.strokeStyle = 'rgba(150,230,255,0.45)'; ctx.lineWidth = 1; ctx.strokeRect(VIEW_W / 2 - 310.5, py + 0.5, 620, ph);
    if(nm) txt(G.lore.name.toUpperCase(), VIEW_W / 2, py + 22, 11, '#ffd9a0', 'center', 'bold', 3);
    // spoken lines come out a few letters at a time; the layout is fixed from the whole line, so nothing jumps
    var shown = G.lore.lt == null ? 1e9 : Math.floor(G.lore.lt * NPC_TYPE);
    for(i = 0; i < lines.length && shown > 0; i++){
      if(shown >= lines[i].length) txt(lines[i], VIEW_W / 2, py + 28 + nm + i * 21, 15, '#e6f2ff', 'center', nm ? '' : 'italic');
      else { ctx.font = (nm ? '' : 'italic') + ' 15px ' + FONT; txt(lines[i].slice(0, shown), VIEW_W / 2 - ctx.measureText(lines[i]).width / 2, py + 28 + nm + i * 21, 15, '#e6f2ff', 'left', nm ? '' : 'italic'); }
      shown -= lines[i].length + 1;
    }
    if(G.lore.hold > 0){ ctx.fillStyle = 'rgba(255,214,150,0.25)'; ctx.fillRect(VIEW_W / 2 - 120, py + ph - 4, 240, 2); ctx.fillStyle = 'rgba(255,224,160,0.95)'; ctx.fillRect(VIEW_W / 2 - 120, py + ph - 4, 240 * Math.min(1, G.lore.hold), 2); }
    if(G.lore.hint){ var hl = wrap(touchWords(G.lore.hint), 590, 11.5); txt(hl[0] + (hl[1] ? ' ' + hl[1] : ''), VIEW_W / 2, py + ph - 12, hl[1] ? 10.5 : 11.5, 'rgba(160,235,255,0.9)', 'center'); }
  } else if(G.prompt && G.mode === 'play') txt(touchWords(G.prompt), VIEW_W / 2, VIEW_H - 34, 13, 'rgba(200,240,255,0.85)', 'center', '', 1);
  if(G.toast){ var ta = Math.min(1, G.toast.t / 14) * Math.min(1, (G.toast.dur - G.toast.t) / 30); ctx.globalAlpha = ta; txt(touchWords(G.toast.text), VIEW_W / 2, 176, 14, '#ffeecb', 'center', 'italic'); ctx.globalAlpha = 1; }
}
var MAPCOL = { hollow: '#2f6a58', span: '#2a5f7c', shaft: '#4a4f96', vault: '#6a66a8', reliq: '#7a50b0', walk: '#4a7a3c', sanctum: '#5a3a86' };
var mapCv = null;
function buildMap(){
  var S = 5, mw = Math.ceil(L.W / 4); mapCv = mapCv || mk(L.W * S, L.H * S); var g = mapCv.getContext('2d'); g.clearRect(0, 0, mapCv.width, mapCv.height);
  for(var r = 0; r < L.H; r++) for(var c = 0; c < L.W; c++){
    if(!explored[Math.floor(r / 4) * mw + Math.floor(c / 4)]) continue;
    var v = L.grid[r * L.W + c];
    if(v === ROCK || v === CRACK){ g.fillStyle = v === CRACK ? '#6a5a3a' : '#0c1220'; g.fillRect(c * S, r * S, S, S); continue; }
    g.fillStyle = MAPCOL[regionAt(L, c, r).id]; g.fillRect(c * S, r * S, S, S);
    if(v === LEDGE){ g.fillStyle = '#d8f5c8'; g.fillRect(c * S, r * S, S, 1.5); }
    else if(v === SPIKE){ g.fillStyle = '#d8407a'; g.fillRect(c * S, r * S + 2, S, 3); }
    else if(v === GATE){ g.fillStyle = '#ffd27a'; g.fillRect(c * S, r * S, S, S); }
    else if(v === PHASE){ g.fillStyle = '#d9a0ff'; g.fillRect(c * S + 1, r * S, S - 2, S); }
  }
}
function drawMap(t){
  buildMap();
  ctx.fillStyle = 'rgba(2,4,10,0.9)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  var S = 5, ox = (VIEW_W - L.W * S) / 2, oy = 86, mw = Math.ceil(L.W / 4);
  txt('VESPER DEEP', VIEW_W / 2, 44, 22, '#eef8ff', 'center', '', 8); txt(G.region ? G.region.name : '', VIEW_W / 2, 66, 13, 'rgba(180,230,255,0.8)', 'center', 'italic');
  ctx.strokeStyle = 'rgba(150,230,255,0.3)'; ctx.strokeRect(ox - 8.5, oy - 8.5, L.W * S + 17, L.H * S + 17);
  ctx.imageSmoothingEnabled = false; ctx.drawImage(mapCv, ox, oy); ctx.imageSmoothingEnabled = true;
  function seen(e){ return explored[Math.floor(e.r / 4) * mw + Math.floor(e.c / 4)] || explored[Math.floor((e.r - 1) / 4) * mw + Math.floor(e.c / 4)]; }
  items.forEach(function(e){
    if(!seen(e)) return; var x = ox + e.px / T * S, y = oy + e.py / T * S - 4;
    if(e.type === 'way'){ ctx.fillStyle = G.way === e.id ? '#aef6ff' : '#5a9ab0'; ctx.fillRect(x - 2.5, y - 4, 5, 8); }
    if(e.type === 'elixir' && !e.got){ ctx.fillStyle = '#ff3048'; ctx.beginPath(); ctx.arc(x, y, 3, 0, 6.283); ctx.fill(); }
    if(e.type === 'relic' && !e.got){ ctx.strokeStyle = '#e8d8ff'; ctx.lineWidth = 1.5; ctx.strokeRect(x - 3, y - 6, 6, 6); }
    if(e.type === 'exit'){ ctx.fillStyle = G.bossDead ? '#f6fbff' : '#6a6a8a'; ctx.fillRect(x - 3, y - 6, 6, 10); }
  });
  if(!G.bossDead && explored[Math.floor(52 / 4) * mw + Math.floor(124 / 4)]){ var bx = ox + 140 * S, by = oy + 53 * S; ctx.fillStyle = '#ff4a6a'; ctx.beginPath(); ctx.moveTo(bx, by - 7); ctx.lineTo(bx + 7, by); ctx.lineTo(bx, by + 7); ctx.lineTo(bx - 7, by); ctx.closePath(); ctx.fill(); txt('SOVEREIGN', bx, by + 20, 9, '#ff9ab0', 'center', '', 2); }
  var hx = ox + heroCX() / T * S, hy = oy + heroCY() / T * S, pu = 0.5 + 0.5 * Math.sin(t * 6);
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(hx, hy, 3 + pu * 1.5, 0, 6.283); ctx.fill(); ctx.strokeStyle = 'rgba(255,90,110,0.9)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(hx, hy, 6 + pu * 3, 0, 6.283); ctx.stroke();
  var ly = oy + L.H * S + 34, lx = VIEW_W / 2 - 300;
  [['#aef6ff', 'Waystone'], ['#ffd27a', 'Sealed gate'], ['#d9a0ff', 'Veilglass'], ['#ff3048', 'Elixir'], ['#ff4a6a', 'Sovereign']].forEach(function(k, i){ ctx.fillStyle = k[0]; ctx.fillRect(lx + i * 124, ly - 8, 8, 8); txt(k[1], lx + i * 124 + 14, ly, 11, 'rgba(210,225,240,0.85)', 'left'); });
  txt('Shards ' + G.shardCount + ' / ' + L.shards.length + '     Elixirs ' + Object.keys(G.elixirs).length + ' / 5     M or Tab to close', VIEW_W / 2, VIEW_H - 16, 11, 'rgba(170,190,210,0.7)', 'center', '', 1);
}
function fmtTime(s){ var m = Math.floor(s / 60), ss = Math.floor(s % 60); return m + ':' + (ss < 10 ? '0' : '') + ss; }
var CONTROLS = [['Move', 'A D  /  Arrows'], ['Jump  (hold to rise, again in the air, kick off walls)', 'Space  Z  Up'], ['Strike  (aim with Up, or Down in the air)', 'X  J'], ['Heavy slam', 'C  K'], ['Dash  (goes through the lesser Tuned, and their blows)', 'Shift  L'], ['Ward  (raised as a blow lands, it turns it; held, it stops light ones)', 'hold E  I'], ['Focus: mend a vessel (3 resonance)', 'hold F  H'], ['Shatter burst (2 resonance)', 'V  Q'], ['Morrow  (strikes a foe, or fetches.  Up: reveal.  Down: shelter)', 'G  O   + Up / Down'], ['Rest at a waystone, speak to someone', 'Down'], ['Map', 'M  Tab'], ['Pause    Sound', 'P  Esc    N']];
var TCONTROLS = [['Move', 'left thumb, anywhere on the left'], ['Aim up or down, drop through, rest at a waystone, speak', 'push the stick steeply up or down'], ['Jump  (hold to rise, again in the air, kick off walls)', 'JUMP'], ['Strike, three in a chain', 'STRIKE'], ['Heavy slam', 'SLAM'], ['Dash  (goes through the lesser Tuned, and their blows)', 'DASH'], ['Ward  (raised as a blow lands, it turns it; held, it stops light ones)', 'hold GUARD'], ['Focus: mend a vessel (3 resonance)', 'hold HEAL'], ['Shatter burst (2 resonance)', 'BURST'], ['Morrow  (strikes a foe, or fetches.  Up: reveal.  Down: shelter)', 'MORROW, with the stick'], ['Size, opacity, fixed pad', 'the gear, top right']];
function drawControls(y0){
  var C = touchOn ? TCONTROLS : CONTROLS;
  for(var i = 0; i < C.length; i++){ txt(C[i][0], VIEW_W / 2 - 16, y0 + i * 19.5, 12.5, 'rgba(215,228,245,0.9)', 'right'); txt(C[i][1], VIEW_W / 2 + 16, y0 + i * 19.5, 12.5, '#aef6ff', 'left', 'bold'); }
}
// the same hints, worded for thumbs
function touchWords(s){
  if(!touchOn || !s) return s;
  return s.replace('Move with A D or the arrows', 'Move with the left thumb').replace('Space leaps', 'JUMP leaps').replace('X strikes', 'STRIKE swings').replace('Hold up or', 'Push the stick up or')
    .replace('C raises the hammer', 'SLAM raises the hammer').replace('Shift dashes', 'DASH darts').replace('the heavy slam (C)', 'the heavy SLAM').replace('Down: rest', 'Pull the stick down: rest').replace(/^Down: /, 'Pull the stick down: ').replace('G sends Morrow out. Up + G: Reveal. Down + G: Shelter.', 'MORROW sends her out. Stick up + MORROW: Reveal. Stick down + MORROW: Shelter.')
    .replace('T throws the claw (hold up or down to aim it)', 'CLAW throws it (push the stick up or down to aim)').replace('T throws the claw', 'CLAW throws the claw');
}
var hasSave = false, lastSaveIssue = null;
var restartConfirm = document.getElementById('restart-confirm'), resetError = document.getElementById('reset-error');
var saveNotice = document.getElementById('save-notice'), saveMessage = document.getElementById('save-message'), retrySave = document.getElementById('retry-save');
function restartDialogOpen(){ return !!(restartConfirm && restartConfirm.open); }
function releaseMenuInput(){
  touchRelease();
  for(var k in held) held[k] = false;
  for(var p in pressed) pressed[p] = false;
  anyKey = false;
}
function updateSaveNotice(){
  if(saveIssue === lastSaveIssue) return;
  lastSaveIssue = saveIssue;
  saveNotice.hidden = !saveIssue;
  saveMessage.textContent = saveIssue === 'read' ? 'Could not read your save. Your saved data has not been replaced.' : saveIssue === 'write' ? 'Progress hasn’t been saved. Stay here and retry before closing.' : '';
  retrySave.textContent = saveIssue === 'read' ? 'Retry loading save' : 'Retry save';
}
retrySave.addEventListener('click', function(){
  if(saveIssue === 'read') restoreSavedRun();
  else if(saveIssue === 'write' && writeSave()) toast('Progress saved.');
  updateSaveNotice();
  if(!saveIssue) cv.focus({ preventScroll: true });
});
function requestRestart(){
  if(restartDialogOpen()) return;
  releaseMenuInput();
  resetError.textContent = ''; resetError.hidden = true;
  restartConfirm.showModal();
  document.getElementById('keep-save').focus();
}
document.getElementById('keep-save').addEventListener('click', function(){ restartConfirm.close(); });
document.getElementById('erase-save').addEventListener('click', function(){
  if(!startPlay(true)){
    resetError.textContent = 'Could not erase the save. Your descent has not been restarted.';
    resetError.hidden = false;
    return;
  }
  restartConfirm.close();
  cv.focus({ preventScroll: true });
});
restartConfirm.addEventListener('close', function(){ releaseMenuInput(); titleSel = 0; });
// With a save, the title offers two choices: CONTINUE (picked first) and NEW DESCENT, which opens the same confirmation as R.
var titleSel = 0, titleCX = VIEW_W / 2, TPICK = [['CONTINUE', -96], ['NEW DESCENT', 96]], TPW = 176, TPH = 42, TPY = 438;
function titleChoices(){ return hasSave && !saveReadBlocked; }
function titleHit(p){ for(var i = 0; i < 2; i++) if(Math.abs(p.x - titleCX - TPICK[i][1]) <= TPW / 2 + 10 && p.y >= TPY - 12 && p.y <= TPY + TPH + 12) return i; return -1; }
function titleGo(pick){ if(pick === 0) startPlay(false); else if(pick === 1) requestRestart(); }
cv.addEventListener('mousemove', function(e){
  var h = G.mode === 'title' && titleChoices() && !restartDialogOpen() ? titleHit(viewPoint(e)) : -1;
  if(h >= 0) titleSel = h; cv.style.cursor = h >= 0 ? 'pointer' : '';
});
function rbox(x, y, w, h, r){ ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function drawTitle(t){
  var a = Math.min(1, G.titleT / 60), g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, 'rgba(2,4,12,0.78)'); g.addColorStop(0.5, 'rgba(2,4,12,0.30)'); g.addColorStop(1, 'rgba(2,4,12,0.82)'); ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.globalAlpha = a;
  var tsh = TITLEART ? 150 : 0; if(TITLEART){ ctx.globalAlpha = a * 0.62; ctx.drawImage(TITLEART, VIEW_W - 372, 0, 360, 540); ctx.globalAlpha = a; }
  ctx.save(); ctx.translate(-tsh, 0); titleCX = VIEW_W / 2 - tsh;
  glowAt('teal', VIEW_W / 2, 118, 620, 0.2);
  if(LOGO){
    // the painted logo: it settles in from a little above, its amber seed breathing
    var lw = 316, lh = lw * LOGO.naturalHeight / LOGO.naturalWidth, ly = 10 - 10 * (1 - ease(Math.min(1, G.titleT / 80)));
    glowAt('gold', VIEW_W / 2, ly + lh * 0.2, 92, 0.2 + 0.1 * Math.sin(t * 1.7));
    ctx.drawImage(LOGO, VIEW_W / 2 - lw / 2, ly, lw, lh);
    txt('I.   THREE BIRDS', VIEW_W / 2, 226, 14, 'rgba(190,235,255,0.9)', 'center', '', 6);
  } else {
    txt('VESPER DEEP', VIEW_W / 2, 158, TITLEART ? 42 : 54, '#f2fbff', 'center', '', TITLEART ? 9 : 12);
    ctx.fillStyle = 'rgba(190,235,255,0.75)'; ctx.fillRect(VIEW_W / 2 - 210, 178, 420, 1.2);
    txt('I.   THREE BIRDS', VIEW_W / 2, 204, 15, 'rgba(190,235,255,0.9)', 'center', '', 6);
  }
  txt('They sold you a place above the world. Your ticket says one way.', VIEW_W / 2, 254, 14, 'rgba(225,232,245,0.85)', 'center', 'italic');
  txt('Morrow found you in the wreck. Now you have a hammer and one true note.', VIEW_W / 2, 275, 14, 'rgba(225,232,245,0.85)', 'center', 'italic');
  var bl = 0.55 + 0.45 * Math.sin(t * 3);
  if(titleChoices()){
    for(var i = 0; i < 2; i++){
      var on = i === titleSel, cx = VIEW_W / 2 + TPICK[i][1];
      if(on) glowAt('gold', cx, TPY + TPH / 2, 120, 0.16 + 0.06 * Math.sin(t * 3));
      rbox(cx - TPW / 2, TPY, TPW, TPH, 8); ctx.fillStyle = on ? 'rgba(34,24,8,0.78)' : 'rgba(4,8,18,0.62)'; ctx.fill();
      ctx.lineWidth = on ? 1.6 : 1; ctx.strokeStyle = on ? 'rgba(255,217,138,' + (0.7 + 0.3 * Math.sin(t * 3)).toFixed(3) + ')' : 'rgba(170,190,210,0.42)'; ctx.stroke();
      txt(TPICK[i][0], cx + 2, TPY + 27, 15, on ? '#fff4d8' : 'rgba(215,228,242,0.72)', 'center', '', 4);
    }
    txt(touchOn ? 'Tap a choice' : 'Left or right to choose, Enter to go', VIEW_W / 2, 501, 11, 'rgba(170,190,210,0.75)', 'center', '', 1);
  } else {
  ctx.globalAlpha = a * bl; txt(saveReadBlocked ? 'RETRY LOADING YOUR SAVE' : touchOn ? (hasSave ? 'TAP TO CONTINUE THE DESCENT' : 'TAP TO DESCEND') : (hasSave ? 'PRESS ENTER OR JUMP TO CONTINUE THE DESCENT' : 'PRESS ANY KEY TO DESCEND'), VIEW_W / 2, 470, 15, '#fff4d8', 'center', '', 4); ctx.globalAlpha = a;
  if(hasSave || saveReadBlocked) txt(touchOn ? 'Begin anew: the gear, top right' : 'R: begin anew', VIEW_W / 2, 494, 11, 'rgba(170,190,210,0.75)', 'center', '', 1);
  }
  txt('Keyboard, gamepad or touch.  Sound on: N mutes.', VIEW_W / 2, 518, 10.5, 'rgba(170,190,210,0.6)', 'center', '', 1);
  ctx.restore();
  ctx.globalAlpha = 1;
}
function drawPause(){
  ctx.fillStyle = 'rgba(2,4,10,0.84)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  txt('PAUSED', VIEW_W / 2, 92, 30, '#eef8ff', 'center', '', 10);
  drawControls(150);
  if(touchOn){ txt('Tap the pause button to return', VIEW_W / 2, 440, 14, '#fff4d8', 'center', '', 3); return; }
  txt('Gamepad:  A jump   X strike   Y slam   B dash   LT ward   RT Morrow   RB focus   LB burst   Back map', VIEW_W / 2, 386, 11.5, 'rgba(190,205,225,0.8)', 'center');
  txt('P or Esc to return', VIEW_W / 2, 440, 14, '#fff4d8', 'center', '', 3);
  txt('R: begin anew        `: frame counter', VIEW_W / 2, 470, 11, 'rgba(170,190,210,0.7)', 'center');
}
function rankOf(){
  var sh = G.shardCount / L.shards.length, ne = Object.keys(G.elixirs).length;
  var pts = sh * 30 + ne * 6 + Math.max(0, 30 - G.hits * 1.5) + Math.max(0, 10 - Math.max(0, (G.time - 900) / 120));
  return pts >= 84 ? 'S' : pts >= 68 ? 'A' : pts >= 50 ? 'B' : 'C';
}
// the ending: the third bird's tag, pressed to his crystal, then the tally. A press skips the tag; the tally takes input once it is all up.
var WIN_TAG = 600, WIN_READY = WIN_TAG + 300;
var TAG_SET = 'The third bird lands on his fist. There is a tag on its foot. Pressed to his crystal, it plays:';
var TAG_V = [[130, 0.8, '"Ves? If this reaches you, please don\'t let them answer for me."', '#ffe6b0', 'italic'], [320, 1, '"Please disregard the previous message. This resident is safe and does not wish to be contacted."', '#ffe6b0', 'italic']];   // the same voice, the same hand: only the words have changed
// a line typed out from the left edge it will have when whole, so nothing jumps
function typed(s, n, y, size, col, st){ ctx.font = st + ' ' + size + 'px ' + FONT; txt(s.slice(0, Math.max(0, Math.floor(n))), VIEW_W / 2 - ctx.measureText(s).width / 2, y, size, col, 'left', st); }
function drawWin(t){
  var w = G.winT, a = Math.min(1, w / 90), i; ctx.fillStyle = 'rgba(240,250,255,' + (0.9 * Math.max(0, 1 - w / 60)) + ')'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = 'rgba(2,4,12,' + (w < WIN_TAG ? 0.94 : 0.86) * a + ')'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if(w < WIN_TAG){
    var out = Math.min(1, (WIN_TAG - w) / 40);
    ctx.globalAlpha = out * clamp((w - 40) / 40, 0, 1); txt(TAG_SET, VIEW_W / 2, 214, 14, 'rgba(200,214,235,0.75)', 'center', 'italic');
    for(i = 0; i < TAG_V.length; i++){ ctx.globalAlpha = out; typed(TAG_V[i][2], (w - TAG_V[i][0]) * TAG_V[i][1], 262 + i * 34, 17, TAG_V[i][3], TAG_V[i][4]); }
    ctx.globalAlpha = 1; return;
  }
  w -= WIN_TAG; a = Math.min(1, w / 50); ctx.globalAlpha = a;
  txt('SOMEONE KNOWS HIS NAME', VIEW_W / 2, 118, 34, '#f2fbff', 'center', '', 8);
  var rows = [['Time', fmtTime(G.time)], ['People freed', G.freedN + ' / ' + G.tunedN], ['Birds set free', G.birdsN + ' / ' + G.birdTot], ['Cavern shards', G.shardCount + ' / ' + L.shards.length], ['Crimson elixirs', Object.keys(G.elixirs).length + ' / 5'], ['Wounds taken', G.hits + ''], ['Times fallen', G.deaths + '']];
  for(i = 0; i < rows.length; i++){ var show = w > 100 + i * 24 ? 1 : 0; ctx.globalAlpha = a * show; txt(rows[i][0], VIEW_W / 2 - 20, 176 + i * 31, 17, 'rgba(210,225,245,0.9)', 'right'); txt(rows[i][1], VIEW_W / 2 + 20, 176 + i * 31, 19, i === 1 ? '#ffe6b0' : '#aef6ff', 'left', 'bold'); }
  if(w > 240){ ctx.globalAlpha = Math.min(1, (w - 240) / 40); var rk = rankOf(); glowAt('gold', VIEW_W / 2, 422, 220, 0.5); txt('RANK', VIEW_W / 2, 398, 12, 'rgba(255,244,216,0.8)', 'center', '', 6); txt(rk, VIEW_W / 2, 452, 60, '#fff4d8', 'center', 'bold'); }
  if(w > 300){ ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 3); txt(touchOn ? 'Tap: keep exploring        Begin anew: the gear, top right' : 'Enter: keep exploring        R: begin anew', VIEW_W / 2, 500, 13, '#eef8ff', 'center', '', 2); }
  ctx.globalAlpha = 1;
}
function render(t, dt, al){
  var sh = G.shakeT > 0 ? G.shakeMag * (G.shakeT / 12) : 0, sx = 0, sy = 0;
  if(sh > 0){ if(G.shakeDX || G.shakeDY){ var o = Math.sin(G.frame * 2.4) * sh; sx = G.shakeDX * o; sy = G.shakeDY * o; } else { sx = rnd(-sh, sh) * 0.6; sy = rnd(-sh, sh) * 0.6; } }
  RX = Math.round((lerp(cam.px, cam.x, al) + sx) * RS) / RS; RY = Math.round((lerp(cam.py, cam.y, al) + sy) * RS) / RS;
  frameNo++;
  ctx.setTransform(RS, 0, 0, RS, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  drawBackground(t, dt);
  ctx.save(); ctx.translate(-RX, -RY);
  ctx.globalAlpha = 0.62; drawDecor(t, 0); ctx.globalAlpha = 1; drawTerrain(t); drawDecor(t, 1); drawDrips(t); drawGates(t); drawItems(t); drawAnchors(t); drawFreed(t); drawEnemies(t); drawFlown(t); drawShards(); drawSovCages(t); drawBoss(t); drawSovAttacks(t); drawGhosts(); drawHero(t, al); drawClaw(t, al); drawMorrow(t); drawProjectiles(t); drawParticles(); drawDust(t); drawDecor(t, 2); if(G.boxes) drawBoxes();
  ctx.restore();
  drawLeaves(t, dt, false); drawSpores(t); drawLight(); drawForeground(); drawLeaves(t, dt, true);
  if(G.flash > 0){ ctx.fillStyle = 'rgba(255,255,255,' + (G.flash * 0.7).toFixed(3) + ')'; ctx.fillRect(0, 0, VIEW_W, VIEW_H); }
  if(G.fade > 0){ ctx.fillStyle = 'rgba(0,0,0,' + G.fade.toFixed(3) + ')'; ctx.fillRect(0, 0, VIEW_W, VIEW_H); }
  if(hero.dead){ var da = clamp((G.deadT - 30) / 80, 0, 1); ctx.fillStyle = 'rgba(0,0,0,' + da + ')'; ctx.fillRect(0, 0, VIEW_W, VIEW_H); ctx.globalAlpha = da; txt('THE NOTE FALTERS', VIEW_W / 2, VIEW_H / 2, 26, '#e8dcff', 'center', '', 8); ctx.globalAlpha = 1; }
  if(G.mode === 'title') drawTitle(t);
  else if(G.mode === 'win') drawWin(t);
  else if(G.mode === 'scene') drawScene(t);
  else { drawHUD(t); if(G.map) drawMap(t); else if(G.mode === 'pause') drawPause(); }
}
var lastT = 0, acc = 0, fpsAcc = 0, fpsN = 0;
function startPlay(fresh){
  if(fresh){
    if(!wipeSave()) return false;
    tPanelPaused = false; tPanelOpen(false); newGame(null); G.map = false;
  }else if(saveReadBlocked) return false;
  G.mode = 'play'; G.regionT = 0; G.region = null; audioInit();
  if(G.fresh && SCENES_ON){ G.fresh = false; sceneOpen('radio'); } else sfx('rest');   // a new descent opens on the radio, in the dark
  return true;
}
function frame(now){
  requestAnimationFrame(frame);
  var dt = Math.min(0.1, (now - lastT) / 1000 || 0); lastT = now;
  fpsAcc += dt; fpsN++; if(fpsAcc >= 0.5){ G.fps = fpsN / fpsAcc; fpsAcc = 0; fpsN = 0; }
  updateSaveNotice();
  if(restartDialogOpen()){ acc = 0; render(G.t, 0, 1); return; }
  if(G.mode === 'play' && !G.map) bgGovern(dt);
  pollPad(); audioTick(); if(touchOn) touchMenu(G.mode === 'title' || G.mode === 'scene');
  if(take('mute')) setMute(!AU.muted);
  if(take('fps')) G.showFps = !G.showFps;
  if(G.mode === 'title'){
    if(take('restart') && (hasSave || saveReadBlocked)){ requestRestart(); }
    else if(titleChoices()){
      var tl = take('left'), tu = take('up'), tr = take('right'), td = take('down');
      if((tl || tu) && titleSel !== 0){ titleSel = 0; sfx('ui'); } else if((tr || td) && titleSel !== 1){ titleSel = 1; sfx('ui'); }
      // a tap or click picks the choice under it (elsewhere on the art does nothing); Enter, jump or strike take the one lit
      if(anyKey && G.titleT > 30){
        if(pressed.confirm && titleTap){ pressed.confirm = false; var hit = titleHit(titleTap); if(hit >= 0){ titleSel = hit; titleGo(hit); } }
        else if(take('confirm') || pressed.jump || pressed.attack) titleGo(titleSel);
      }
    }
    else if(anyKey && G.titleT > 30 && (take('confirm') || pressed.jump || pressed.attack || (!hasSave && anyKey))){ startPlay(false); }
    pressed.confirm = false; pressed.map = pressed.pause = false; titleTap = null;
  } else if(G.mode === 'scene'){
    sceneInput(); pressed.confirm = pressed.restart = pressed.map = pressed.pause = false;
  } else if(G.mode === 'win'){
    if(G.winT < WIN_TAG){ if(G.winT < 90) pressed.jump = pressed.attack = false; else if(take('confirm') || take('jump') || take('attack')) G.winT = WIN_TAG; }
    else if(G.winT > WIN_READY){ if(take('restart')){ requestRestart(); } else if(take('confirm')){ G.mode = 'play'; } }
    pressed.confirm = pressed.restart = false;
  } else {
    if(take('map')) { G.map = !G.map; sfx('ui'); }
    if(take('pause')){ if(G.map) G.map = false; else G.mode = G.mode === 'pause' ? 'play' : 'pause'; sfx('ui'); }
    if(G.mode === 'pause' && take('restart')) requestRestart();
    pressed.confirm = pressed.restart = false;
  }
  anyKey = false;
  if(restartDialogOpen()){ acc = 0; render(G.t, 0, 1); return; }
  acc += dt; var steps = 0, playing = G.mode !== 'pause' && !G.map;
  while(acc >= 1 / 60 && steps < 5){
    acc -= 1 / 60; steps++;
    if(playing && tick() === 'hold') continue;
    ['jump', 'jumpAlt', 'dash', 'attack', 'heavy', 'burst', 'down', 'up', 'left', 'right', 'focus'].forEach(function(k){ pressed[k] = false; });
  }
  if(steps >= 5) acc = 0;
  render(G.t, dt, playing && G.hitstop <= 0 ? clamp(acc * 60, 0, 1) : 1);
}
function boot(){
  resize(); loadArt(); loadSprites(); loadFoes(); loadBirds(); loadCantor(); loadSovereign();
  restoreSavedRun();
  hero.onGround = true; G.mode = 'title'; G.titleT = 0;
  requestAnimationFrame(frame);
}
boot();

// ---------- hit-box overlay (F2): white = the box that meets the world, green = where he can be hurt, red = what his strike covers this frame, cyan = where a foe can be struck, orange = what hurts him ----------
function drawBoxes(){
  function bx(b, col, thin){ if(!b) return; ctx.strokeStyle = col; ctx.lineWidth = thin ? 1 : 1.5; ctx.strokeRect(b.x + 0.5, b.y + 0.5, b.w, b.h); if(!thin){ ctx.globalAlpha = 0.14; ctx.fillStyle = col; ctx.fillRect(b.x, b.y, b.w, b.h); ctx.globalAlpha = 1; } }
  function sec(s, col){
    var lo = Math.min(s.a0, s.a1), hi = Math.max(s.a0, s.a1), n = Math.max(3, Math.ceil((hi - lo) / 0.1)), i, th;
    ctx.beginPath();
    for(i = 0; i <= n; i++){ th = lo + (hi - lo) * i / n; ctx.lineTo(s.cx + Math.cos(th) * s.face * s.r1, s.cy + Math.sin(th) * s.r1); }
    for(i = n; i >= 0; i--){ th = lo + (hi - lo) * i / n; ctx.lineTo(s.cx + Math.cos(th) * s.face * s.r0, s.cy + Math.sin(th) * s.r0); }
    ctx.closePath(); ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.stroke(); ctx.globalAlpha = 0.16; ctx.fillStyle = col; ctx.fill(); ctx.globalAlpha = 1;
  }
  var h = hero, i, sh = atkShape();
  bx(h, '#ffffff', true); bx(heroHurt(), '#59ff7a', true);
  if(sh){ if(sh.sec) sec(sh.sec, '#ff3b3b'); else bx(sh.box, '#ff3b3b'); }
  if(G.dbgBox && G.dbgBox.t > 0){ bx(G.dbgBox.b, '#ff3b3b'); if(!G.paused) G.dbgBox.t--; }
  for(i = 0; i < enemies.length; i++){ var e = enemies[i]; if(e.dead) continue; if(!e.dying){ bx(foeBox(e), '#3be8ff'); if(foeBox(e) !== e) bx(e, '#9aa', true); } bx(foeStrike(e), '#ff9a2e'); }
  if(boss && !boss.dead && boss.state !== 'sleep'){ bx(bossBox(), '#3be8ff'); bx(bossCore(), '#ff9a2e', true); }
  for(i = 0; i < shots.length; i++){ var s = shots[i]; ctx.strokeStyle = '#ff9a2e'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.stroke(); }
  for(i = 0; i < waves.length; i++){ var w = waves[i]; bx({ x: w.x - 22, y: w.y - w.h, w: 44, h: w.h }, '#ff9a2e', true); }
}
