// ================= INPUT: keyboard, gamepad, touch all feed the same action table =================
var held = {}, pressed = {}, padPrev = {}, touchOn = false, anyKey = false, titleTap = null;
function viewPoint(e){ var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * VIEW_W / r.width, y: (e.clientY - r.top) * VIEW_H / r.height }; }
var KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  Space: 'jump', KeyZ: 'jump', KeyX: 'attack', KeyJ: 'attack', KeyC: 'heavy', KeyK: 'heavy', ShiftLeft: 'dash', ShiftRight: 'dash', KeyL: 'dash',
  KeyE: 'guard', KeyI: 'guard', KeyF: 'focus', KeyH: 'focus', KeyV: 'burst', KeyQ: 'burst', KeyG: 'call', KeyO: 'call', KeyT: 'claw', KeyU: 'claw', KeyM: 'map', Tab: 'map', KeyP: 'pause', Escape: 'pause', KeyN: 'mute', Enter: 'confirm', KeyR: 'restart', Backquote: 'fps' };
function act(name, down){
  if(down){ if(!held[name]) pressed[name] = true; held[name] = true; anyKey = true; audioInit(); }
  else held[name] = false;
}
window.addEventListener('keydown', function(e){
  if(restartDialogOpen() || e.target.id === 'retry-save') return;
  if(e.code === 'F2'){ e.preventDefault(); if(!e.repeat) G.boxes = !G.boxes; return; }
  var a = KEYS[e.code]; if(!a) return;
  e.preventDefault(); if(e.repeat) return;
  if(e.code === 'ArrowUp' || e.code === 'KeyW'){ act('up', true); if(e.code === 'ArrowUp') act('jumpAlt', true); return; }
  act(a, true);
});
window.addEventListener('keyup', function(e){ var a = KEYS[e.code]; if(!a) return; act(a, false); if(e.code === 'ArrowUp') act('jumpAlt', false); });
window.addEventListener('blur', function(){ held = {}; });
cv.addEventListener('mousedown', function(e){ if(!restartDialogOpen()){ audioInit(); anyKey = true; pressed.confirm = true; titleTap = viewPoint(e); } });
var PADMAP = [[0, 'jump'], [2, 'attack'], [3, 'heavy'], [1, 'dash'], [5, 'focus'], [6, 'guard'], [4, 'burst'], [7, 'call'], [8, 'map'], [9, 'pause'], [10, 'claw'], [11, 'claw'], [12, 'up'], [13, 'down'], [14, 'left'], [15, 'right']];
var padHeld = {};
function pollPad(){
  var pads = navigator.getGamepads ? navigator.getGamepads() : [], gp = null;
  for(var i = 0; i < pads.length; i++) if(pads[i] && pads[i].connected){ gp = pads[i]; break; }
  if(!gp) return;
  var now = {};
  PADMAP.forEach(function(m){ var b = gp.buttons[m[0]]; if(b && (b.pressed || b.value > 0.5)) now[m[1]] = true; });
  var ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
  if(ax < -0.4) now.left = true; if(ax > 0.4) now.right = true; if(ay < -0.6) now.up = true; if(ay > 0.6) now.down = true;
  for(var k in now) if(!padHeld[k]){ act(k, true); if(k === 'jump') pressed.confirm = true; }
  for(var k2 in padHeld) if(!now[k2]) act(k2, false);
  padHeld = now;
}
function take(name){ if(pressed[name]){ pressed[name] = false; return true; } return false; }
