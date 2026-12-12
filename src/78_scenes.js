// ---------- Scenes: the radio before a new descent, and his two memories ----------
// The words are the owner's (render_pack/RIFF_STORY_STILLS.md). Each scene will sit over Riff's painting once it is made
// (S1 the crash, S4 the buyout, S5 the offer): drop the image into SCENE_ART and the words lie over it. Until then they stand on the dark.
// A memory comes back at the second rest stone he reaches, the other at the third, each when he stands at it with nothing hunting him.
var SCENE_ART = { radio: null, buyout: null, offer: null };
var SCENES_ON = true;   // the debug build turns them off unless its address asks for ?scenes, so the gameplay tests are not held up by them
var SCENES = {
  radio: { dark: 1, auto: true, hold: 120, lines: [{ k: 'radio', s: '…say again, seat four-one-seven…' }] },
  buyout: { dark: 0.95, lines: [
    { k: 'head', s: 'A MEMORY' },
    { k: 'narr', s: 'He shows up for work. Beside his name on the rota screen:' },
    { k: 'screen', s: 'BUYOUT ACCEPTED' },
    { k: 'narr', s: 'He never accepted anything. His supervisor reads it twice.' },
    { k: 'voice', s: '“I believe you.”' },
    { k: 'narr', s: 'She tries everything she has. The screen thanks her for her feedback.' },
    { k: 'narr', s: 'On Friday her name is gone from it too.' },
    { k: 'last', s: 'Nobody did it. It was done in his name.' }] },
  offer: { dark: 0.95, lines: [
    { k: 'head', s: 'A MEMORY' },
    { k: 'narr', s: 'On a screen, sunlight on a ring.' },
    { k: 'screen', s: 'ACRE ABOVE' },
    { k: 'small', s: 'A seat above the world. Keep your skills. Leave the rest behind.' },
    { k: 'box', s: 'I consent to a clean start.' },
    { k: 'last', s: 'His hand didn’t shake. That’s the part he remembers.' }] }
};
// how each kind of line looks: size, colour, style, typing speed (letters a tick; 0 = it comes up whole, as a screen does), room it takes
var SCENE_KIND = {
  head:   { size: 12, col: 'rgba(200,214,235,0.62)', st: '', sp: 0, h: 0 },
  narr:   { size: 17, col: 'rgba(214,226,244,0.94)', st: '', sp: 1.1, h: 34 },
  voice:  { size: 18, col: '#ffe6b0', st: 'italic', sp: 0.8, h: 34 },
  screen: { size: 22, col: '#9fe8ff', st: 'bold', sp: 0, h: 50, pre: 16 },
  small:  { size: 16, col: 'rgba(170,230,255,0.9)', st: '', sp: 0, h: 34 },
  box:    { size: 17, col: 'rgba(214,226,244,0.94)', st: '', sp: 1.1, h: 40 },
  last:   { size: 19, col: '#f2fbff', st: '', sp: 0.9, h: 34, pre: 18 },
  radio:  { size: 19, col: 'rgba(196,218,236,0.92)', st: 'italic', sp: 0.7, h: 0 }
};
var SCENE_GAP = 34, SCENE_TICK = 50;   // a breath between lines; how long after the box is reached it is ticked
function memOwed(){
  var n = Object.keys(G.ways || {}).length, m = G.mem || {};
  return n >= 2 && !m.buyout ? 'buyout' : n >= 3 && m.buyout && !m.offer ? 'offer' : null;
}
function sceneOpen(id){
  var S = SCENES[id], at = 30, i, q, k, r = { id: id, t: 0, at: [], tick: -1, end: 0 };
  for(i = 0; i < S.lines.length; i++){
    q = S.lines[i]; k = SCENE_KIND[q.k];
    if(q.k === 'head'){ r.at.push(0); continue; }
    r.at.push(at); at += (k.sp ? Math.ceil(q.s.length / k.sp) : 12);
    if(q.k === 'box'){ r.tick = at + SCENE_TICK; at = r.tick + 20; }
    at += SCENE_GAP;
  }
  r.end = at; G.scene = r; G.mode = 'scene';
  ['jump', 'attack', 'confirm', 'heavy', 'dash', 'claw'].forEach(function(n){ pressed[n] = false; });
  if(id === 'radio') sfx('radio');
}
function sceneClose(){
  var id = G.scene && G.scene.id; G.scene = null; G.mode = 'play'; G.fade = 1;
  if(id && id !== 'radio'){ G.mem = G.mem || {}; G.mem[id] = 1; writeSave(); }
}
function sceneTick(){
  var r = G.scene; if(!r){ G.mode = 'play'; return; }
  r.t++;
  if(r.t === r.tick) sfx('ui');
  if(r.id === 'radio' && (r.t === 40 || r.t === 70)) sfx('radio');
  if(SCENES[r.id].auto && r.t > r.end + SCENES[r.id].hold) sceneClose();
  hero.ox = hero.x; hero.oy = hero.y; cam.px = cam.x; cam.py = cam.y;
}
// a press brings up the rest at once; once it is all up, the next one goes back to the cavern
function sceneInput(){
  var r = G.scene; if(!r) return;
  var go = take('confirm') || take('jump') || take('attack');
  if(!go || r.t < 30) return;
  if(r.t < r.end && !SCENES[r.id].auto){ r.t = r.end; if(r.tick > 0) sfx('ui'); }
  else sceneClose();
}
function drawScene(t){
  var r = G.scene; if(!r) return;
  var S = SCENES[r.id], art = SCENE_ART[r.id], out = S.auto ? clamp((r.end + S.hold - r.t) / 24, 0, 1) : 1, i, q, k, y, n, total = 0;
  ctx.fillStyle = 'rgba(2,4,12,' + (S.dark * Math.min(1, r.t / 16)) + ')'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if(art && art.complete && art.naturalWidth){ var sc = Math.max(VIEW_W / art.naturalWidth, VIEW_H / art.naturalHeight); ctx.globalAlpha = 0.55 * Math.min(1, r.t / 40); ctx.drawImage(art, (VIEW_W - art.naturalWidth * sc) / 2, (VIEW_H - art.naturalHeight * sc) / 2, art.naturalWidth * sc, art.naturalHeight * sc); ctx.globalAlpha = 1; }
  for(i = 0; i < S.lines.length; i++) total += SCENE_KIND[S.lines[i].k].h + (SCENE_KIND[S.lines[i].k].pre || 0);
  y = Math.round(VIEW_H / 2 - total / 2 + 12);
  for(i = 0; i < S.lines.length; i++){
    q = S.lines[i]; k = SCENE_KIND[q.k]; n = r.t - r.at[i];
    if(q.k === 'head'){ ctx.globalAlpha = clamp(r.t / 40, 0, 1) * out; txt(q.s, VIEW_W / 2, y - 44, k.size, k.col, 'center', '', 7); ctx.globalAlpha = 1; continue; }
    y += k.pre || 0;
    if(n >= 0){
      ctx.globalAlpha = out;
      if(q.k === 'radio') sceneRadio(q.s, n * k.sp, VIEW_H / 2, k, r.t);
      else if(!k.sp){
        // a screen comes up whole, with a flicker
        ctx.globalAlpha = out * (n < 12 ? (n % 4 < 2 ? 0.35 : 0.9) : 1);
        if(q.k === 'screen'){ ctx.font = 'bold ' + k.size + 'px ' + FONT; var sw = ctx.measureText(q.s).width + 3 * q.s.length + 60; ctx.strokeStyle = 'rgba(159,232,255,0.45)'; ctx.lineWidth = 1; ctx.strokeRect(Math.round(VIEW_W / 2 - sw / 2) + 0.5, y - 30.5, Math.round(sw), 42); ctx.fillStyle = 'rgba(159,232,255,0.06)'; ctx.fillRect(VIEW_W / 2 - sw / 2, y - 30, sw, 41); }
        txt(q.s, VIEW_W / 2, y, k.size, k.col, 'center', k.st, q.k === 'screen' ? 3 : 0);
      }
      else if(q.k === 'box'){
        // the box is drawn as part of the line, left of the words; the tick goes in when he puts it there
        ctx.font = k.st + ' ' + k.size + 'px ' + FONT; var bw = ctx.measureText(q.s).width, bx = Math.round(VIEW_W / 2 - (bw + 30) / 2);
        ctx.strokeStyle = 'rgba(214,226,244,0.9)'; ctx.lineWidth = 1.5; ctx.strokeRect(bx + 0.5, y - 14.5, 16, 16);
        if(r.tick > 0 && r.t >= r.tick){ ctx.strokeStyle = '#9fe8ff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(bx + 3.5, y - 6.5); ctx.lineTo(bx + 7.5, y - 2); ctx.lineTo(bx + 14, y - 12); ctx.stroke(); }
        txt(q.s.slice(0, Math.max(0, Math.floor(n * k.sp))), bx + 30, y, k.size, k.col, 'left', k.st);
      }
      else typed(q.s, n * k.sp, y, k.size, k.col, k.st);
      ctx.globalAlpha = 1;
    }
    y += k.h;
  }
  if(!S.auto && r.t > r.end + 20){ ctx.globalAlpha = 0.55 + 0.35 * Math.sin(t * 3); txt(touchOn ? 'Tap: go on' : 'Enter: go on', VIEW_W / 2, 500, 13, '#eef8ff', 'center', '', 2); ctx.globalAlpha = 1; }
}
// the radio voice gets the words out once, then comes apart: letters drop out and come back, the end of it worst
function sceneRadio(s, n, y, k, t){
  var shown = '', i, c, gone, lost;
  for(i = 0; i < Math.min(s.length, Math.floor(n)); i++){
    c = s.charAt(i); gone = h2(i, Math.floor(t / 5), 7); lost = clamp((n - s.length - 14) / 70, 0, 1) * (i > s.length * 0.55 ? 0.45 : 0.15);
    shown += (/[a-z]/.test(c) && gone < lost) ? ' ' : c;
  }
  ctx.font = k.st + ' ' + k.size + 'px ' + FONT;
  txt(shown, VIEW_W / 2 - ctx.measureText(s).width / 2 + rnd(-0.6, 0.6), y, k.size, k.col, 'left', k.st);
}
