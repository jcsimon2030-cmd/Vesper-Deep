// ================= THE WAYFARERS: three people the dust never took, because there was no breath in them for it to ride in on. They keep a camp in the Nave.
// Nell mends (and relines the cape, for shards); Orren puts the map back together out of the inscriptions he has been read; Rue marks what she has found
// under the water. The pictures are cut from the concept painting (tools/npc_cut.py, npc_sheet.py): one painted pose each, which breathes. =================
var NPC = @@NPCS@@, NPCA = null;
(function(){ var im = new Image(); im.onload = function(){ NPCA = im; }; im.src = '@@ART:npcs@@'; })();
// Preserve each wayfarer's personality and ground anchor. These are display
// proportions; quest trigger and interaction distances stay the same.
var CAMP_SCALE = { nell:0.88, orren:0.82, rue:0.93 };
function npcPins(who){
  var from=NPC.n[who].p, k=CAMP_SCALE[who]||1, into={};
  Object.keys(from).forEach(function(n){into[n]=[from[n][0]*k,from[n][1]*k];});
  return into;
}
var CAMP_PINS = {nell:npcPins('nell'),orren:npcPins('orren'),rue:npcPins('rue')};
var NPC_COST = { cape1: 15, cape2: 40, find: 10 };
var NPC_MAPS = [['hollow', 0], ['span', 2], ['shaft', 4], ['walk', 6], ['vault', 8], ['reliq', 10], ['sanctum', 12]];
var NPC_WHO = {
  nell: { name: 'Nell, the Mender', ask: 'Down: have her see to your gear',
    hi: 'Hold still, dear. That hem tore the day the Choir went quiet, and you have walked on it ever since. I am Nell. I mend what the dust cannot wear.',
    say: ['The Seam Regent was my apprentice. Clever hands. She came to believe a person is only stitching, and that stitching can always be done over. I told her so last week. Or the week the lattice closed.',
          'This body is fired clay. The dust needs a breath to get in, and I have not drawn one since the kiln. It goes past me like rain past a window.'] },
  orren: { name: 'Orren, the Rememberer', ask: 'Down: have him draw the map from what you have read',
    hi: 'One moment. He straightens the glasses drawn on his own face. Orren. I taught letters in this Nave before I was a slate. Read the stones, and I can set the halls back where they stood.',
    say: ['My face and my maps share the one surface. Each hall I draw for you, I remember a little less of what I looked like. It is a fair trade. Somebody should have the maps.',
          'The Cantor sang at my school once. Every child was to hold the same note, and the ones who could not were asked to mouth it. That is all the Tuning ever was.'] },
  rue: { name: 'Rue, the Salvager', ask: 'Down: ask what she has found',
    hi: 'Oh, you are real! Wait, look at this. She holds up a sliver of amber. Nobody alive knows what it was for. I am Rue. I go where the water went, and I bring back what it kept.',
    say: ['The Mirror Heir came down here once, before. Smiled at me the whole time. I counted four of him in the glass and could not have told you which one was frightened.',
          'This body was built for flooded conduits. I traded my lungs for it before the dust came. Best trade I ever made, as it turned out.'] }
};
var RUE_FINDS = [[1, 'Under the Sunken Span, below a floor that a heavy blow will open.'], [0, 'Above this Nave, behind veilglass. You will have to be less solid than you are now.'],
  [2, 'In the Echoing Shaft, off the climb.'], [4, 'On the Warden\'s Walk, past the one who still stands his post.'], [3, 'At the far end of the Harmonic Vault.']];
function purse(){ return G.shardCount - (G.spent || 0); }
function npcX(e){ return e.px + (e.ox || 0); }
function npcSay(e, line, act){ e.line = line; e.lt = 0; if(act) e.act = act; }
function npcCells(c, r, m){ var mw = Math.ceil(L.W / 4), mh = Math.ceil(L.H / 4), cc, cr; for(cr = Math.floor(r / 4) - m; cr <= Math.floor(r / 4) + m; cr++) for(cc = Math.floor(c / 4) - m; cc <= Math.floor(c / 4) + m; cc++) if(cc >= 0 && cr >= 0 && cc < mw && cr < mh) explored[cr * mw + cc] = 1; }
// every part of one region that is not solid rock goes onto the map
function npcReveal(id){
  var mw = Math.ceil(L.W / 4), mh = Math.ceil(L.H / 4), n = 0, cc, cr, c, r, open;
  for(cr = 0; cr < mh; cr++) for(cc = 0; cc < mw; cc++){
    if(explored[cr * mw + cc]) continue; open = false;
    for(r = cr * 4; r < cr * 4 + 4 && !open; r++) for(c = cc * 4; c < cc * 4 + 4; c++) if(c < L.W && r < L.H && L.grid[r * L.W + c] !== ROCK && regionAt(L, c, r).id === id){ open = true; break; }
    if(open){ explored[cr * mw + cc] = 1; n++; }
  }
  return n;
}
function npcRegionName(id, mid){ for(var i = 0; i < L.regions.length; i++) if(L.regions[i].id === id) return mid ? L.regions[i].name.replace(/^The /, 'the ') : L.regions[i].name; return id; }
function npcAct(e){
  var h = hero, W = NPC_WHO[e.who], x = npcX(e), i, n, tot, got, cost, hurt, nx, d, bd, best, s, f;
  e.said = (e.said || 0) + 1;
  if(e.who === 'nell'){
    hurt = h.hp < h.maxHp || h.ward < wardMax(); h.hp = h.maxHp; h.ward = wardMax(); h.wardT = 0; h.gbreak = 0;
    if(hurt){ sfx('heal'); burst(heroCX(), heroCY(), 12, '#ffd9a0', 3, 'glow', 34, 3, -0.02); }
    cost = !G.cape ? NPC_COST.cape1 : G.cape === 1 ? NPC_COST.cape2 : 0;
    if(cost && purse() >= cost){
      G.spent = (G.spent || 0) + cost; G.cape = (G.cape || 0) + 1; h.ward = wardMax(); sfx('relic'); ring(heroCX(), heroCY(), 90, 'rgba(255,214,150,0.9)', 34);
      if(G.cape === 1){ banner('The Cape, Relined', 'The ward holds a fourth facet'); npcSay(e, 'A fourth facet, stitched into the lining. It will turn one more blow before it gives. I did the same for the Regent, the spring she stopped listening.', 70); }
      else { banner('The Cape, Relined', 'The ward knits itself back sooner'); npcSay(e, 'Now the thread remembers its shape. Your ward will knit itself back in two thirds of the time. Nobody thought that could be done. I did it yesterday, three hundred years ago.', 70); }
      writeSave(); return;
    }
    if(hurt || e.said === 1) npcSay(e, 'There. Stitched. Stand up straight.' + (cost ? ' Bring me ' + cost + ' shards of the lattice and I will line that cape properly. You carry ' + purse() + '.' : ''), 50);
    else npcSay(e, e.said % 3 === 0 && cost ? 'Bring me ' + cost + ' shards of the lattice and I will line that cape properly. You carry ' + purse() + '.' : W.say[e.said % 2], 30);
    return;
  }
  if(e.who === 'orren'){
    n = Object.keys(G.loreSeen).length; tot = items.filter(function(q){ return q.type === 'lore'; }).length; got = []; nx = null; G.maps = G.maps || {};
    for(i = 0; i < NPC_MAPS.length; i++){ if(n >= NPC_MAPS[i][1]){ if(!G.maps[NPC_MAPS[i][0]]){ G.maps[NPC_MAPS[i][0]] = 1; npcReveal(NPC_MAPS[i][0]); got.push(npcRegionName(NPC_MAPS[i][0], got.length > 0)); } } else if(!nx) nx = NPC_MAPS[i]; }
    if(got.length){
      sfx('reveal'); ring(x, e.py - 80, 70, 'rgba(160,240,255,0.9)', 30); writeSave();
      npcSay(e, (got.length > 1 ? got.slice(0, -1).join(', ') + ' and ' + got[got.length - 1] : got[0]) + ', as ' + (got.length > 1 ? 'they stood. They are' : 'it stood. It is') + ' on your map now.' + (nx ? ' ' + (nx[1] - n) + ' more stone' + (nx[1] - n > 1 ? 's' : '') + ' read, and I can draw you ' + npcRegionName(nx[0], true) + '.' : ''), 110);
      return;
    }
    // nothing new to draw: how far along he is, and which way the nearest unread stone lies
    best = null; bd = 1e9; for(i = 0; i < items.length; i++){ s = items[i]; if(s.type !== 'lore' || G.loreSeen[s.uid]) continue; d = dist(s.px, s.py, heroCX(), heroCY()); if(d < bd){ bd = d; best = s; } }
    f = best ? ' The nearest stone you have not read lies ' + ((Math.abs(best.px - heroCX()) > 240 ? (best.px > heroCX() ? 'east' : 'west') : '') + (Math.abs(best.py - h.y - h.h) > 140 ? (Math.abs(best.px - heroCX()) > 240 ? ' and ' : '') + (best.py > h.y + h.h ? 'below' : 'above') : '') || 'close by') + '.' : '';
    if(e.said % 2 === 0 && !nx) npcSay(e, W.say[(e.said >> 1) % 2], 30);
    else npcSay(e, e.said % 3 === 2 ? W.say[e.said % 2] : 'You have read ' + n + ' of the ' + tot + ' stones.' + (nx ? ' ' + (nx[1] - n) + ' more, and I can draw you ' + npcRegionName(nx[0], true) + '.' : ' That is every hall, as it was.') + f, 30);
    return;
  }
  // Rue: the first thing is free (the cracked floors, and what is under them); after that each find costs shards
  G.finds = G.finds || {};
  if(!G.rue){
    G.rue = 1; for(i = 0; i < L.grid.length; i++) if(L.grid[i] === CRACK) npcCells(i % L.W, Math.floor(i / L.W), 0);
    for(i = 0; i < G.cracks.length; i++) npcCells(G.cracks[i] % L.W, Math.floor(G.cracks[i] / L.W), 0);
    sfx('reveal'); ring(x, e.py - 50, 70, 'rgba(255,214,150,0.9)', 30); writeSave();
    npcSay(e, 'First one is free. Cracked stone with light in the seams: a heavy slam goes straight through it, and there is a whole floor under this one. I have marked every seam like it that I know of. Bring me shards and I will mark what I found down there.', 90);
    return;
  }
  best = null; for(i = 0; i < RUE_FINDS.length; i++){ if(!G.elixirs[RUE_FINDS[i][0]] && !G.finds[RUE_FINDS[i][0]]){ best = RUE_FINDS[i]; break; } }
  if(!best){ npcSay(e, e.said % 2 ? 'That is everything the water has given up. For now.' : W.say[(e.said >> 1) % 2], 30); return; }
  if(purse() < NPC_COST.find){ npcSay(e, e.said % 3 === 1 ? W.say[e.said % 2] : NPC_COST.find + ' shards, and I mark the next thing I found. You carry ' + purse() + '.', 30); return; }
  G.spent = (G.spent || 0) + NPC_COST.find; G.finds[best[0]] = 1;
  for(i = 0; i < items.length; i++) if(items[i].type === 'elixir' && items[i].id === best[0]) npcCells(items[i].c, items[i].r, 1);
  sfx('shard', 3); sfx('reveal'); ring(x, e.py - 50, 70, 'rgba(255,214,150,0.9)', 30); writeSave();
  npcSay(e, 'A red vial, still sealed. ' + best[1] + ' I have marked it on your map.', 90);
}
// called for each of them from itemsTick; returns true if he is standing with this one
function npcTick(e){
  var h = hero, x = npcX(e), P = CAMP_PINS[e.who], near, W = NPC_WHO[e.who], cost;
  if(e.act > 0) e.act--; e.lt = (e.lt || 0) + 1;
  if(seen(x, e.py - 50, 80)){
    if(e.who === 'rue'){
      if((G.seq + (e.ph * 40 | 0)) % 96 === 0) part(x + P.drip[0], e.py + P.drip[1], 0, 0.4, 34, 1.8, '#9fe8ff', 'spark', 0.14);
      if((G.seq + (e.ph * 40 | 0)) % 150 === 60) part(x + P.drip2[0], e.py + P.drip2[1], 0, 0.4, 38, 1.6, '#9fe8ff', 'spark', 0.14);
      if(G.seq % 70 === 20) part(x + P.amber[0] + rnd(-4, 4), e.py + P.amber[1] + rnd(-5, 5), 0, -0.2, 26, 3.5, '#ffe2a0', 'star', 0);
    }
    if(e.who === 'orren' && e.act > 0 && e.act % 5 === 0) part(x + P.slate[0] + rnd(-16, 16), e.py + P.slate[1] + rnd(-30, 30), rnd(-0.4, 0.4), -rnd(0.4, 1.2), 30, rnd(1.5, 2.5), '#aef6ff', 'glow', -0.01);
    if(e.who === 'nell' && e.act > 0 && e.act % 6 === 0) part(x + (e.flip ? -1 : 1) * P.hand[0] + rnd(-5, 5), e.py + P.hand[1] + rnd(-5, 5), rnd(-0.5, 0.5), -rnd(0.3, 1), 26, rnd(1.5, 2.4), '#ffd9a0', 'glow', -0.01);
  }
  near = !h.dead && h.onGround && Math.abs(x - heroCX()) < 92 && Math.abs(e.py - h.y - h.h) < 30 && !G.fight;
  if(!near){ if(e.near && Math.abs(x - heroCX()) > 190){ e.near = false; e.line = null; } return false; }
  if(!e.near){ e.near = true; if(!e.line) npcSay(e, (G.met = G.met || {})[e.who] ? W.say[(e.said || 0) % 2] : W.hi, 40); if(!G.met[e.who]){ G.met[e.who] = 1; sfx('chirp', 1); writeSave(); } }
  if(take('down') && e.lt > 12) npcAct(e);
  cost = e.who === 'nell' ? (!G.cape ? NPC_COST.cape1 : G.cape === 1 ? NPC_COST.cape2 : 0) : 0;
  G.lore = { text: e.line, name: W.name, hint: e.who === 'nell' && cost && purse() >= cost ? 'Down: have her reline the cape  (' + cost + ' shards)' : e.who === 'rue' && G.rue ? 'Down: trade ' + NPC_COST.find + ' shards for something she has found' : W.ask };
  return true;
}
// a walking Tender turns round rather than tread through the camp
function npcAhead(e){
  var i, q, x, ex = e.x + e.w / 2;
  for(i = 0; i < items.length; i++){ q = items[i]; if(q.type !== 'npc') continue; x = npcX(q); if(Math.abs(q.py - e.y - e.h) < 40 && (x - ex) * e.dir > 0 && Math.abs(x - ex) < 220) return true; }
  return false;
}
function drawNpc(e, t){
  var d = NPC.n[e.who], c = d.c, scale = CAMP_SCALE[e.who] || 1, k = scale / NPC.sc, x = npcX(e), y = e.py, fx = e.flip ? -1 : 1, P = CAMP_PINS[e.who], br = 1 + 0.011 * Math.sin(t * 1.6 + e.ph), near = e.near ? 1 : 0, a, i, g, hx = heroCX();
  if(!NPCA) return;
  e.lean = (e.lean || 0) + ((near ? clamp((hx - x) / 60, -1, 1) * 0.022 : 0) - (e.lean || 0)) * 0.08;
  a = e.act > 0 ? Math.sin(Math.min(1, (e.act % 40) / 40) * Math.PI) * 0.02 : 0;
  ctx.fillStyle = 'rgba(3,4,12,0.4)'; ctx.beginPath(); ctx.ellipse(x, y + 1, d.w * scale * 0.42, 5, 0, 0, 6.283); ctx.fill();
  ctx.save(); ctx.translate(x, y); ctx.rotate(e.lean); ctx.scale(fx, br + a); ctx.drawImage(NPCA, c[0], c[1], c[2], c[3], -c[4] * k, -c[5] * k, c[2] * k, c[3] * k); ctx.restore();
  // the lit things on them
  if(e.who === 'nell'){ glowAt('gold', x + fx * P.lamp[0], y + P.lamp[1], 26 + 3 * Math.sin(t * 2.3), 0.5); addLight(x, y - 50, 130, 0.7); }
  if(e.who === 'rue'){ glowAt('gold', x + fx * P.amber[0], y + P.amber[1], 24 + 4 * Math.sin(t * 3.1), 0.55); glowAt('gold', x + fx * P.lamp[0], y + P.lamp[1], 20, 0.4); addLight(x, y - 50, 130, 0.7); }
  if(e.who === 'orren'){
    glowAt('teal', x + fx * P.slate[0], y + P.slate[1], 44, 0.16 + 0.05 * Math.sin(t * 1.3) + (e.act > 0 ? 0.4 * Math.min(1, e.act / 40) : 0)); addLight(x, y - 70, 130, 0.6);
    if(e.act > 0){
      // the hall he is drawing comes up on the slate as lines of light
      g = Math.min(1, e.act / 30); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(190,250,255,' + (0.8 * g) + ')'; ctx.lineWidth = 1.2; ctx.translate(x + fx * P.slate[0], y + P.slate[1]); ctx.rotate(e.lean + 0.1 * fx);
      for(i = 0; i < 4; i++){ a = ((110 - e.act) / 110 * 1.4 - i * 0.18); if(a <= 0) continue; a = Math.min(1, a); ctx.beginPath(); ctx.moveTo(-12, -24 + i * 15); ctx.lineTo(-12 + 24 * a, -24 + i * 15 + (i % 2 ? 4 : -3) * a); ctx.stroke(); ctx.beginPath(); ctx.arc(-12 + 24 * a, -24 + i * 15 + (i % 2 ? 4 : -3) * a, 1.6, 0, 6.283); ctx.fillStyle = 'rgba(220,255,255,' + g + ')'; ctx.fill(); }
      ctx.restore();
    }
  }
  // someone to speak to: a small mark over them until he is close enough to hear
  a = Math.abs(hx - x); if(!near && a < 300 && G.mode === 'play'){ g = clamp((300 - a) / 80, 0, 1) * (0.55 + 0.25 * Math.sin(t * 3 + e.ph)); i = y - d.h * scale - 14 + Math.sin(t * 2 + e.ph) * 2.5; ctx.fillStyle = 'rgba(255,224,160,' + g + ')'; ctx.beginPath(); ctx.moveTo(x, i - 5); ctx.lineTo(x + 4, i); ctx.lineTo(x, i + 5); ctx.lineTo(x - 4, i); ctx.closePath(); ctx.fill(); }
}
