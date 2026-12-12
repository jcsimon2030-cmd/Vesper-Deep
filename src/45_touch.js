// ================= TOUCH: a floating stick under the left thumb, an arc of buttons under the right, a calibration panel =================
// It only feeds act(), the same table the keyboard and the gamepad feed. Every zone captures its pointer, and what is held is worked out
// from the fingers that are down right now, so a lifted or cancelled finger can never leave a button stuck.
var TKEY = 'vesper-deep-touch', TS = { op: 0.4, scale: 1, fixed: false, snap: true, buzz: true }, hudDrop = 0;
carryOver(TKEY, 'hollow-choir-touch');   // defined in 50_game.js; settings saved under the old name carry over once
try{ var tsv = JSON.parse(localStorage.getItem(TKEY) || 'null'); if(tsv) for(var tk in TS) if(typeof tsv[tk] === typeof TS[tk]) TS[tk] = tsv[tk]; }catch(e){}
// name, label, ring diameter, centre in from the right edge, centre up from the bottom edge, rolls: a thumb sliding across the three big ones presses whichever it covers
var TBTN = [['jump', 'JUMP', 70, 74, 66, 1], ['attack', 'STRIKE', 60, 152, 50, 1], ['dash', 'DASH', 54, 58, 150, 1], ['focus', 'HEAL', 48, 50, 238, 0],
            ['heavy', 'SLAM', 46, 150, 128, 0], ['guard', 'GUARD', 46, 236, 50, 0], ['burst', 'BURST', 46, 140, 208, 0], ['call', 'MORROW', 54, 238, 130, 0], ['claw', 'CLAW', 50, 232, 214, 0]];
var TICON = { jump: 'M5 13l7-7 7 7M5 20l7-7 7 7', attack: 'M3.5 9.5l6-6 5 5-6 6zM11.5 11.5l9 9', dash: 'M4 6l7 6-7 6M12 6l7 6-7 6', focus: 'M12 5v14M5 12h14',
  heavy: 'M12 3v11M6.5 9.5L12 15l5.5-5.5M4 20.5h16', guard: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z', burst: 'M12 2v6M12 16v6M2 12h6M16 12h6M5 5l4 4M15 15l4 4M19 5l-4 4M9 15l-4 4', call: 'M3 8c4-3 7-2 9 3 2-5 5-6 9-3-2 1-4 3-5 6l-4 6-4-6c-1-3-3-5-5-6zM12 11v5',
  claw: 'M12 21v-6M12 15l-5.5-3.5L5 4.5M12 15l5.5-3.5L19 4.5M12 15V6M9 18h6',
  map: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14', pause: 'M8 5v14M16 5v14', gear: 'M12 8.6a3.4 3.4 0 100 6.8 3.4 3.4 0 000-6.8zM12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1' };
var tMenuOn = false, tWrap = document.getElementById('touch'), tEl = {}, tGeo = {}, tPtr = {}, tDown = {}, tBuilt = false, tPanel = null, tPanelPaused = false;
var stick = { id: null, bx: 0, by: 0, dir: 0, trail: [], el: null, nub: null, zone: null };
function tSvg(d){ return '<svg viewBox="0 0 24 24"><path d="' + d + '"/></svg>'; }
function tBuzz(){ if(TS.buzz && navigator.vibrate) try{ navigator.vibrate(10); }catch(e){} }
function tSet(n, on){ on = !!on; if(!!tDown[n] === on) return false; tDown[n] = on; act(n, on); if(tEl[n]) tEl[n].classList.toggle('on', on); return on; }
function tSlop(e){ return clamp(Math.max(e.width || 0, e.height || 0) * 0.3, 4, 14); }

// ---------- the right thumb ----------
function tRefresh(){
  var now = {}, id, p, i, b, g, d;
  for(id in tPtr){ p = tPtr[id];
    for(i = 0; i < TBTN.length; i++){ b = TBTN[i]; g = tGeo[b[0]]; if(!g) continue; d = Math.hypot(p.x - g.x, p.y - g.y);
      // the button the finger landed on holds a little past its edge; a neighbour is pressed once the finger is over its (20% larger) touch ring
      if(b[0] === p.o ? d <= g.r * 1.2 * 1.35 + p.s : (b[5] && p.roll && d <= g.r * 1.2 + p.s)) now[b[0]] = 1; } }
  for(i = 0; i < TBTN.length; i++) if(tSet(TBTN[i][0], now[TBTN[i][0]])){ tBuzz(); if(TBTN[i][0] === 'jump' || G.mode !== 'play') pressed.confirm = true; }
}
function tBtnDown(e){
  e.preventDefault(); try{ this.setPointerCapture(e.pointerId); }catch(x){}
  tPtr[e.pointerId] = { o: this.tn, roll: this.troll, x: e.clientX, y: e.clientY, s: tSlop(e) }; tRefresh();
}
function tBtnMove(e){ var p = tPtr[e.pointerId]; if(!p) return; p.x = e.clientX; p.y = e.clientY; p.s = tSlop(e); tRefresh(); }
function tBtnUp(e){ if(tPtr[e.pointerId]){ delete tPtr[e.pointerId]; tRefresh(); } }

// ---------- the left thumb ----------
// Offsets in stick radii. Sideways counts past 15%; up and down only when the push is steeper than 45 degrees, so running never crouches or looks up.
function stickDirs(nx, ny){
  var ax = Math.abs(nx), ay = Math.abs(ny), hz = ax > 0.15 && ay <= ax * 2.414, vt = ay > 0.35 && ay > ax;
  tSet('left', hz && nx < 0); tSet('right', hz && nx > 0); tSet('up', vt && ny < 0); tSet('down', vt && ny > 0);
  stick.dir = hz ? (nx < 0 ? -1 : 1) : 0;
}
function stickMove(x, y, t){
  var R = 45 * TS.scale, dx = x - stick.bx, dy = y - stick.by, d = Math.hypot(dx, dy), i, q, ext = null, tr = stick.trail;
  if(!TS.fixed){
    // past the rim the base is pulled along, so the thumb is never more than one radius from centre
    if(d > R){ stick.bx = x - dx / d * R; stick.by = y - dy / d * R; dx = x - stick.bx; dy = y - stick.by; d = R; }
    // Pushed out sideways to the rim, a flick straight back of about a millimetre turns him at once: the base jumps behind the thumb
    // instead of making it drag the nub all the way across. Rolling round the rim towards up or down is not a flick and does nothing.
    if(TS.snap && stick.dir){
      for(i = 0; i < tr.length; i++){ q = tr[i]; if(q[3] * stick.dir > 0 && Math.hypot(q[3], q[4]) >= 0.8 && Math.abs(q[4]) < 0.5 * Math.abs(q[3]) && (!ext || (q[1] - ext[1]) * stick.dir > 0)) ext = q; }
      if(ext && (ext[1] - x) * stick.dir >= 7 * TS.scale && Math.abs(y - ext[2]) <= 0.6 * Math.abs(x - ext[1])){ stick.bx = x + stick.dir * R * 0.3; dx = x - stick.bx; d = Math.hypot(dx, dy); tr.length = 0; }
    }
    // the last 110 ms of the thumb's path, plus where it rested before that
    tr.push([t, x, y, dx / R, dy / R]); while(tr.length > 1 && t - tr[1][0] > 110) tr.shift();
  }
  var k = d > R ? R / d : 1;
  stickDirs(dx * k / R, dy * k / R);
  if(!TS.fixed) stick.el.style.transform = 'translate(' + stick.bx.toFixed(1) + 'px,' + stick.by.toFixed(1) + 'px)';
  stick.nub.style.transform = 'translate(' + (dx * k).toFixed(1) + 'px,' + (dy * k).toFixed(1) + 'px)';
}
function stickDown(e){
  if(stick.id != null) return;
  e.preventDefault(); try{ stick.zone.setPointerCapture(e.pointerId); }catch(x){}
  stick.id = e.pointerId; stick.trail.length = 0; stick.dir = 0;
  if(TS.fixed){ var r = stick.el.getBoundingClientRect(); stick.bx = r.left; stick.by = r.top; }
  else { stick.bx = e.clientX; stick.by = e.clientY; stick.el.classList.add('on'); }
  if(G.mode !== 'play') pressed.confirm = true;
  stickMove(e.clientX, e.clientY, e.timeStamp);
}
function stickUp(e){
  if(e && e.pointerId !== stick.id) return;
  stick.id = null; stick.dir = 0; stick.trail.length = 0;
  tSet('left', false); tSet('right', false); tSet('up', false); tSet('down', false);
  stick.el.classList.remove('on'); stick.nub.style.transform = 'translate(0px,0px)'; if(TS.fixed) stick.el.style.transform = '';
}
function touchRelease(){ tPtr = {}; if(tBuilt){ tRefresh(); stickUp(null); } }

// ---------- layout and settings ----------
function tLayout(){
  if(!tBuilt || !touchOn) return;
  // hidden buttons (the title screen) measure as zero: keep the last real places, and touchMenu measures again when they come back
  if(!tMenuOn) TBTN.forEach(function(b){ var r = tEl[b[0]].getBoundingClientRect(); tGeo[b[0]] = { x: r.left + r.width / 2, y: r.top + r.height / 2, r: b[2] * TS.scale / 2 }; });
  // the three corner icons sit over the shard counter only when the picture reaches that corner: then the counter steps down out of their way
  var c = cv.getBoundingClientRect(); hudDrop = (c.right > window.innerWidth - 132 && c.top < 44) ? Math.round((48 - c.top) * VIEW_H / c.height) : 0;
}
function tApply(save){
  tWrap.style.setProperty('--ts', TS.scale.toFixed(3)); tWrap.style.setProperty('--op', TS.op.toFixed(3)); tWrap.classList.toggle('fixed', TS.fixed);
  if(tBuilt){ stickUp(null); tPtr = {}; tRefresh(); tLayout(); }
  if(save) try{ localStorage.setItem(TKEY, JSON.stringify(TS)); }catch(e){}
}
function tSlider(host, label, key, lo, hi){
  var row = document.createElement('div'); row.className = 'trow'; row.innerHTML = '<label><span>' + label + '</span><span></span></label><div class="ttrack"><i></i><b></b><u></u></div>';
  var val = row.querySelector('label span:last-child'), track = row.querySelector('.ttrack'), fill = track.querySelector('b'), knob = track.querySelector('u');
  function show(){ var u = (TS[key] - lo) / (hi - lo); fill.style.width = (u * 100) + '%'; knob.style.left = (u * 100) + '%'; val.textContent = Math.round(TS[key] * 100) + '%'; }
  function drag(e){ var r = track.getBoundingClientRect(); TS[key] = Math.round((lo + (hi - lo) * clamp((e.clientX - r.left) / r.width, 0, 1)) * 100) / 100; show(); tApply(true); }
  track.addEventListener('pointerdown', function(e){ e.preventDefault(); try{ track.setPointerCapture(e.pointerId); }catch(x){} track.tdrag = true; drag(e); });
  track.addEventListener('pointermove', function(e){ if(track.tdrag) drag(e); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function(n){ track.addEventListener(n, function(){ track.tdrag = false; }); });
  host.appendChild(row); row.tshow = show; show(); return row;
}
function tSeg(host, label, opts, get, set){
  var row = document.createElement('div'); row.className = 'trow'; row.innerHTML = '<label><span>' + label + '</span></label><div class="tseg"></div>';
  var seg = row.querySelector('.tseg');
  function show(){ for(var i = 0; i < seg.children.length; i++) seg.children[i].classList.toggle('sel', i === get()); }
  opts.forEach(function(o, i){ var d = document.createElement('div'); d.textContent = o; d.addEventListener('pointerdown', function(e){ e.preventDefault(); set(i); show(); tBuzz(); }); seg.appendChild(d); });
  host.appendChild(row); row.tshow = show; show(); return row;
}
function tPanelOpen(open){
  if(!tPanel) return;
  tPanel.classList.toggle('open', open); tEl.gear.classList.toggle('on', open);
  if(open){ touchRelease(); if(G.mode === 'play'){ G.mode = 'pause'; tPanelPaused = true; } }
  else if(tPanelPaused){ tPanelPaused = false; if(G.mode === 'pause') G.mode = 'play'; }
}
function touchBuild(){
  if(tBuilt) return; tBuilt = true;
  var z = document.createElement('div'); z.id = 'tzone'; tWrap.appendChild(z); stick.zone = z;
  var s = document.createElement('div'); s.id = 'tstick';
  s.innerHTML = '<div id="tbase"><svg viewBox="0 0 124 124" fill="none" stroke="rgba(220,245,255,.9)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M55 20l7-8 7 8M55 104l7 8 7-8M20 55l-8 7 8 7M104 55l8 7-8 7"/></svg></div><div id="tnub"></div>';
  tWrap.appendChild(s); stick.el = s; stick.nub = s.lastChild;
  z.addEventListener('pointerdown', stickDown); z.addEventListener('pointermove', function(e){ if(e.pointerId === stick.id) stickMove(e.clientX, e.clientY, e.timeStamp); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function(n){ z.addEventListener(n, stickUp); });
  TBTN.forEach(function(b, i){
    var el = document.createElement('div'); el.className = 'tbn' + (i > 3 ? ' sec' : ''); el.tn = b[0]; el.troll = !!b[5];
    el.style.setProperty('--d', b[2]); el.style.setProperty('--x', b[3]); el.style.setProperty('--y', b[4]);
    el.innerHTML = tSvg(TICON[b[0]]) + '<span>' + b[1] + '</span>';
    el.addEventListener('pointerdown', tBtnDown); el.addEventListener('pointermove', tBtnMove);
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function(n){ el.addEventListener(n, tBtnUp); });
    tWrap.appendChild(el); tEl[b[0]] = el;
  });
  [['gear', 8], ['pause', 50], ['map', 92]].forEach(function(d){
    var el = document.createElement('div'); el.className = 'tic'; el.style.right = 'calc(var(--sr) + ' + d[1] + 'px)'; el.innerHTML = tSvg(TICON[d[0]]);
    el.addEventListener('pointerdown', function(e){
      e.preventDefault(); try{ el.setPointerCapture(e.pointerId); }catch(x){} tBuzz();
      if(d[0] === 'gear'){ tPanelOpen(!tPanel.classList.contains('open')); return; }
      if(tPanel.classList.contains('open')) tPanelOpen(false);
      el.classList.add('on'); act(d[0], true);
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function(n){ el.addEventListener(n, function(){ if(d[0] !== 'gear'){ el.classList.remove('on'); act(d[0], false); } }); });
    tWrap.appendChild(el); tEl[d[0]] = el;
  });
  var hint = document.createElement('div'); hint.id = 'trot'; hint.textContent = 'TURN THE PHONE SIDEWAYS FOR A LARGER VIEW'; tWrap.appendChild(hint);
  tPanel = document.createElement('div'); tPanel.id = 'tpanel'; tPanel.innerHTML = '<h4>TOUCH CONTROLS</h4><div id="tgrid"></div>'; tWrap.appendChild(tPanel); var p = tPanel.lastChild;
  var rows = [tSlider(p, 'Opacity', 'op', 0.15, 0.9), tSlider(p, 'Button size', 'scale', 0.7, 1.4),
    tSeg(p, 'Left thumb', ['Floating stick', 'Fixed pad'], function(){ return TS.fixed ? 1 : 0; }, function(i){ TS.fixed = i === 1; tApply(true); }),
    tSeg(p, 'Quick turn-around', ['On', 'Off'], function(){ return TS.snap ? 0 : 1; }, function(i){ TS.snap = i === 0; tApply(true); }),
    tSeg(p, 'Vibration', ['On', 'Off'], function(){ return TS.buzz ? 0 : 1; }, function(i){ TS.buzz = i === 0; tApply(true); })];
  var acts = ['Defaults', 'Done'], root = document.documentElement;
  if(document.fullscreenEnabled && root.requestFullscreen) acts.splice(1, 0, 'Full screen');
  tSeg(p, '\u00a0', acts, function(){ return -1; }, function(i){
    if(acts[i] === 'Defaults'){ TS.op = 0.4; TS.scale = 1; TS.fixed = false; TS.snap = true; TS.buzz = true; tApply(true); rows.forEach(function(r){ r.tshow(); }); }
    else if(acts[i] === 'Done') tPanelOpen(false);
    else try{ if(document.fullscreenElement) document.exitFullscreen(); else root.requestFullscreen({ navigationUI: 'hide' }); }catch(e){}
  });
  // Touch and keyboard share the same explicit confirmation.
  var anew = tSeg(p, '', ['Begin anew'], function(){ return -1; }, function(){
    requestRestart();
  });
  anew.style.gridColumn = '1 / -1'; anew.firstChild.style.display = 'none';
}
// on the title the painting is the screen: the stick and the fighting buttons stand aside (a tap on the art starts), only the small top icons stay
function touchMenu(on){ on = !!on; if(on === tMenuOn) return; tMenuOn = on; if(on) touchRelease(); tWrap.classList.toggle('menu', on); if(!on) tLayout(); }
function touchShow(on){
  if(on === touchOn) return;
  if(on) touchBuild(); else { if(tPanel) tPanelOpen(false); touchRelease(); }
  touchOn = on; tWrap.classList.toggle('on', on);
  if(on){ tApply(false); tLayout(); } else hudDrop = 0;
}
// a finger shows the controls; a key puts them away again
window.addEventListener('pointerdown', function(e){ if(!restartDialogOpen() && (e.pointerType === 'touch' || e.pointerType === 'pen')){ touchShow(true); anyKey = true; } }, true);
window.addEventListener('keydown', function(e){ if(!restartDialogOpen() && touchOn && KEYS[e.code]) touchShow(false); });
window.addEventListener('pointerup', function(e){ if(e.pointerType !== 'mouse') audioInit(); }, true);
window.addEventListener('touchend', function(){ audioInit(); }, { passive: true, capture: true });
cv.addEventListener('pointerdown', function(e){ if(!restartDialogOpen() && e.pointerType !== 'mouse'){ pressed.confirm = true; titleTap = viewPoint(e); if(tPanel && tPanel.classList.contains('open')) tPanelOpen(false); } });
// nothing on the page scrolls, zooms, selects or opens a menu
['touchstart', 'touchmove'].forEach(function(n){ document.addEventListener(n, function(e){
  // Save UI uses native buttons: cancelling touchstart would suppress their clicks.
  if(e.cancelable && !(e.target.closest && e.target.closest('#restart-confirm, #save-notice'))) e.preventDefault();
}, { passive: false }); });
['gesturestart', 'gesturechange', 'dblclick', 'contextmenu', 'selectstart'].forEach(function(n){ document.addEventListener(n, function(e){ e.preventDefault(); }); });
window.addEventListener('resize', function(){ touchRelease(); setTimeout(tLayout, 60); });
window.addEventListener('blur', touchRelease);
document.addEventListener('visibilitychange', function(){ if(document.hidden) touchRelease(); });
if(window.matchMedia && window.matchMedia('(pointer: coarse)').matches && (navigator.maxTouchPoints || 0) > 0) touchShow(true);
