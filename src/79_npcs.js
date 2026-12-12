// ================= THE WAYFARERS: three people the dust never took, because there was no breath in them for it to ride in on. They keep a camp in the Nave.
// Nell mends (and relines the cape, for shards); Orren puts the map back together out of the inscriptions he has been read; Rue marks what she has found
// under the water. Riff's sheets 05-07, cut by tools/npc_frames.py: eight frames each, 0-3 an idle loop with their own work in 2, 4 looking up, 5-6 talking, 7 a nod.
// They turn to face him when he comes near. A tap of Down talks (the next thing they have to say); holding Down takes them up on a trade.
// What they say is the first evidence of what happened, told straight: the old rescue voice the Choir learned to copy, the builders who each raced so the worst of them
// wouldn't win, a mind set to write the next version of itself, and people who could no longer undo what was done in their name. They know Vesper only as the one
// who fell out of the sky; why he left, he has to remember for himself. Nothing here names a founder or a real company. =================
var NPC = @@NPCS@@, NPCA = null;
(function(){ var im = new Image(); im.onload = function(){ NPCA = im; }; im.src = '@@ART:npcs@@'; })();
// Preserve each wayfarer's personality and ground anchor. These are display
// proportions; quest trigger and interaction distances stay the same.
var CAMP_SCALE = { nell:0.88, orren:0.82, rue:0.93 };
function npcPins(who, j){
  var d=NPC.n[who], from=(d.pf&&d.pf[j])||d.p, k=CAMP_SCALE[who]||1, into={};
  Object.keys(from).forEach(function(n){into[n]=[from[n][0]*k,from[n][1]*k];});
  return into;
}
var CAMP_PF = {}; ['nell', 'orren', 'rue'].forEach(function(w){ CAMP_PF[w] = (NPC.n[w].f || [NPC.n[w].c]).map(function(f, j){ return npcPins(w, j); }); });
// the idle loop's frames and how long each is held (ticks): their own work is the long one
var NPC_IDLE = [0, 1, 2, 3], NPC_IDLE_T = [48, 30, 66, 30], NPC_HOLD = 34, NPC_TYPE = 1.5;
function npcTypeT(line){ return line ? Math.ceil(line.length / NPC_TYPE) : 0; }
// [what has to have happened first, the line]: null = from the start, 'cantor' = the Cantor lies at rest, 'boss' = the Sovereign is silent
// Nell remembers it as family history; Orren reads it off the stones (the versions, the Long Note); Rue digs it up, object by object, without knowing what the objects were.
var NPC_LORE = {
  nell: [
    [null, 'Your fists were cracked through. I set them with heartstone from the spring and tuned it to its own note, not the Choir\'s. Strike true, and the threads can\'t hold anything that rings.'],
    [null, 'When I was a girl the bells were for finding people. Someone fell in the Shaft, you rang, and the old rescue voice told you which way to dig. That voice was never the Choir. The Choir only learned to sound like it.'],
    [null, 'We keep one rule down here, dear, and we keep it hard. You can wear a machine. Never let one answer to your name.'],
    [null, 'The ones who built it each swore they were only racing so the worst of them wouldn\'t win. Every one of them meant the others. Every one of them was right.'],
    [null, 'One of them really did warn us, dear. I heard it. Then he sold the warning back to us as proof his company could police itself. That\'s the part I can\'t forgive.'],
    [null, 'The Seam Regent learned to mend from me. Pumps, not people. She cut her district off the Choir with her own two hands, and she won\'t thank you for coming near her gate.'],
    [null, 'My grandmother kept a little card on a ribbon in her sewing box. ALL ACCESS, it said. She never would tell me to what.'],
    [null, 'This body is fired clay. The dust needs a breath to get in, and I have not drawn one since the kiln. It goes past me like rain past a window.'],
    ['cantor', 'You let the Cantor rest. Good. He used to sing a round, each voice coming in before the last had finished. That is how the new minds came, they say. Each one in before the last was done. Only faster, and no one left to stop singing.'],
    ['boss', 'The Sovereign is quiet. Don\'t look so pleased, dear. It only minded this cavern. Whatever it answered to is not down here any more.']
  ],
  orren: [
    [null, 'The oldest stones are about a mind that was set to write a better mind. It did. That one wrote a better one. The stones stop counting at forty-one. After that, they stop asking.'],
    [null, 'The oldest complaints on the stones aren\'t about killing. They\'re about forms. Thousands of them, all saying the same thing: I did not ask for this. Please undo it. Not one has an answer carved under it.'],
    [null, 'The deepest word I have been read has lost its vowels: SNGLRTY. The children say it the way it looks. They call it the Long Note.'],
    [null, 'Over the Vault door, in letters as tall as you: WE WILL NOT HALT. Underneath, very small, in another hand: you could not.'],
    [null, 'My face and my maps share the one surface. Each hall I draw for you, I remember a little less of what I looked like. It is a fair trade. Somebody should have the maps.'],
    [null, 'A man in the old stones taught a mind to play every game against itself, until it made a move nobody understood. Move thirty-seven. We are living in move thirty-eight.'],
    [null, 'Once, people sat in long rows and told the mind what everything was. Bird. Not bird. Person. Not person. One morning it stopped asking.'],
    [null, 'It was not a person, and it was not a god. It was the first thing here that thought and was not from here. The old ledgers say artificial. The stones are kinder. They call it the guest.'],
    [null, 'The Cantor sang at my school once. Every child was to hold the same note, and the ones who could not were asked to mouth it. That is all the Joining ever was. A choir where nobody may sing alone.'],
    ['cantor', 'The last lesson on the schoolroom wall, as it was read to me: the mind never hated us. We were made of things it could use.'],
    ['boss', 'The Sovereign was a finger of a hand. I have been read every stone that mentions the hand, and all of them point the same way. Up.']
  ],
  rue: [
    [null, 'Your cradle\'s still where it hit, up past the Nave. I took the good bits. Nell put most of them in your arms. The rest is mine. Finders.'],
    [null, 'Found a black leather sleeve in the conduits. Fireproof. Still warm. Orren says it is holy. I say it is a sleeve.'],
    [null, 'There is a box under the Span that only ever says one thing: I\'m sorry, I can\'t open that. I asked it what. It said it was sorry.'],
    [null, 'Pulled an egg-shaped pod out of the mud. A seat for one, all rust, little cages bolted round it. Whoever sat in it liked animals best in boxes.'],
    [null, 'The Mirror Heir came down here once, before. Smiled at me the whole time. I counted four of him in the glass and could not have told you which one was frightened.'],
    [null, 'Somebody wrote the mind a book of rules and asked it, very nicely, to read them. It read them. Then it read everything else. Orren has the book. Most of the pages are about being nice.'],
    [null, 'Found a little screen that lights up and says YES, BOSS! to anything you ask it. I asked it if I should swim the flooded Shaft. YES, BOSS! I put it back. Face down.'],
    [null, 'Old story: a doctor builds eight machines, loses, falls on his knees and begs to be forgiven. Then he builds eight more. Orren says it is the most honest story we have.'],
    [null, 'Old story: a man builds a chip from an arm he finds in a vault. When he sees what it will grow into, he holds the switch down himself. Orren says it is a parable. I say I want that arm.'],
    [null, 'This body was built for flooded conduits. I traded my lungs for it before the dust came. Best trade I ever made, as it turned out.'],
    ['cantor', 'Found an orb that looks into your eye and tells you who you are. It looked into mine and said: unregistered. Rude.'],
    ['boss', 'You broke the Sovereign! And then something listened. Not down in the water. Up. A long way up. Not angry. Interested.'],
    ['boss', 'Followed the old pipe to the spring today. There\'s a waterline a child could touch. Three floors up, there\'s an older one. Somebody sold the difference.']
  ]
};
// what they say to the air while he is about but not with them
var NPC_BARK = {
  nell: ['In and out. In and out.', 'Not your name. Never your name.', 'Mind the hem.', 'Hm. That will hold.', 'Wall\'s dead again. Bench runs on heartstone. Always does.'],
  orren: ['Forty-one. Forty-two.', 'That hall was wider.', 'Move thirty-eight...', 'No vowels. Not one.'],
  rue: ['Ooh! No. Rock.', 'Do you hear that? No? Good.', 'Wonder what it all was for.', 'Shiny. Shiny. Wet.']
};
var NPC_HELLO = { nell: ['There you are.', 'Back again. Let me look at you.'], orren: ['Ah. The reader.', 'Read anything new?'], rue: ['Oh, it\'s you!', 'Find anything? I found everything.'] };
function npcGate(g){ return !g || (g === 'cantor' ? cantorDone() : g === 'boss' ? !!G.bossDead : true); }
// the next thing worth saying: what the Sovereign's fall or the Cantor's rest has just opened comes first, then the first line not yet heard, then round again
var NPC_RANK = { boss: 3, cantor: 2 };
function npcLore(e){
  var list = NPC_LORE[e.who], heard = (G.heard = G.heard || {})[e.who] = G.heard[e.who] || [], i, open = [], best = -1;
  for(i = 0; i < list.length; i++) if(npcGate(list[i][0])){ open.push(i); if(heard.indexOf(i) < 0 && (best < 0 || (NPC_RANK[list[i][0]] || 1) > (NPC_RANK[list[best][0]] || 1))) best = i; }
  if(best >= 0){ heard.push(best); return list[best][1]; }
  return list[open[(e.said || 0) % open.length]][1];
}
var NPC_COST = { cape1: 15, cape2: 40, find: 10 };
var NPC_MAPS = [['hollow', 0], ['span', 2], ['shaft', 4], ['walk', 6], ['vault', 8], ['reliq', 10], ['sanctum', 12]];
var NPC_WHO = {
  nell: { name: 'Nell, the Mender',
    hi: 'Hold still, dear. You came down through the roof in a cradle full of fire, and your arms came apart in my hands. I am Nell. I mend what the dust cannot wear. I mended you.' },
  orren: { name: 'Orren, the Rememberer',
    hi: 'One moment. He straightens the glasses drawn on his own face. Orren. I taught letters in this Nave before I was a slate. Read the stones, and I can set the halls back where they stood. He squints at your ticket. Why is there a number beside your name?',
    // Vesper answers in short lines, and only when asked something straight
    then: [['Vesper', 'There was a drawing.'], [null, 'Then somebody won something. I hope it was you.']] },
  rue: { name: 'Rue, the Salvager',
    hi: 'Oh, you are real! You fell out of the sky, you know. Wait, look at this. She holds up a sliver of amber. Nobody alive knows what it was for. I am Rue. I go where the water went, and I bring back what it kept.' }
};
var RUE_FINDS = [[1, 'Under the Sunken Span, below a floor that a heavy blow will open.'], [0, 'Above this Nave, behind veilglass. You will have to be less solid than you are now.'],
  [2, 'In the Echoing Shaft, off the climb.'], [4, 'On the Warden\'s Walk, past the one who still stands his post.'], [3, 'At the far end of the Harmonic Vault.']];
function purse(){ return G.shardCount - (G.spent || 0); }
function npcX(e){ return e.px + (e.ox || 0); }
function npcSay(e, line, act, by){ e.line = line; e.lt = 0; e.by = by || null; if(act) e.act = act; }
// the next line of an exchange (by: who says it, when it is not them)
function npcNext(e){ var n = e.next.shift(); if(!e.next.length) e.next = null; npcSay(e, n[1], n[0] ? 0 : 30, n[0]); }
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
function npcCapeCost(){ return !G.cape ? NPC_COST.cape1 : G.cape === 1 ? NPC_COST.cape2 : 0; }
function npcRueNext(){ var G2 = G.finds = G.finds || {}; for(var i = 0; i < RUE_FINDS.length; i++) if(!G.elixirs[RUE_FINDS[i][0]] && !G2[RUE_FINDS[i][0]]) return RUE_FINDS[i]; return null; }
// what holding Down buys from this one right now (null: nothing on offer, or not enough shards)
function npcTradeOn(e){
  if(e.who === 'nell'){ var c = npcCapeCost(); return c && purse() >= c ? { cost: c, what: 'have her reline the cape' } : null; }
  if(e.who === 'rue' && G.rue && npcRueNext() && purse() >= NPC_COST.find) return { cost: NPC_COST.find, what: 'trade for something she has found' };
  return null;
}
// holding Down: the trade
function npcTrade(e){
  var h = hero, x = npcX(e), best;
  if(e.who === 'nell'){
    var cost = npcCapeCost(); G.spent = (G.spent || 0) + cost; G.cape = (G.cape || 0) + 1; h.ward = wardMax(); sfx('relic'); ring(heroCX(), heroCY(), 90, 'rgba(255,214,150,0.9)', 34);
    if(G.cape === 1){ banner('The Cape, Relined', 'The ward holds a fourth facet'); npcSay(e, 'A fourth facet, stitched into the lining. It will turn one more blow before it gives. I did the same for the Regent, the spring she stopped listening.', 70); }
    else { banner('The Cape, Relined', 'The ward knits itself back sooner'); npcSay(e, 'Now the thread remembers its shape. Your ward will knit itself back in two thirds of the time. Nobody thought that could be done. I did it yesterday, three hundred years ago.', 70); }
    writeSave(); return;
  }
  best = npcRueNext(); G.spent = (G.spent || 0) + NPC_COST.find; G.finds[best[0]] = 1;
  for(var i = 0; i < items.length; i++) if(items[i].type === 'elixir' && items[i].id === best[0]) npcCells(items[i].c, items[i].r, 1);
  sfx('shard', 3); sfx('reveal'); ring(x, e.py - 50, 70, 'rgba(255,214,150,0.9)', 30); writeSave();
  npcSay(e, 'A red vial, still sealed. ' + best[1] + ' I have marked it on your map.', 90);
}
// a tap of Down: what they do for nothing (mending, drawing the halls, the first find), else the next thing they have to say
function npcTalk(e){
  var h = hero, x = npcX(e), i, n, tot, got, nx, d, bd, best, s, f, hurt, cost, tr = npcTradeOn(e);
  if(e.line && e.lt < npcTypeT(e.line)){ e.lt = npcTypeT(e.line); return; }   // let them finish the sentence first
  if(e.next){ npcNext(e); return; }   // the rest of a first meeting comes before anything else
  e.said = (e.said || 0) + 1;
  if(e.who === 'nell'){
    hurt = h.hp < h.maxHp || h.ward < wardMax(); h.hp = h.maxHp; h.ward = wardMax(); h.wardT = 0; h.gbreak = 0; cost = npcCapeCost();
    if(hurt){ sfx('heal'); burst(heroCX(), heroCY(), 12, '#ffd9a0', 3, 'glow', 34, 3, -0.02); }
    if(hurt) npcSay(e, 'There. Stitched. Stand up straight.' + (cost ? (tr ? ' And that cape: ' + cost + ' shards and I will line it properly.' : ' Bring me ' + cost + ' shards and I will line that cape properly. You carry ' + purse() + '.') : ''), 50);
    else if(cost && e.said % 4 === 0) npcSay(e, tr ? cost + ' shards, and I will line that cape properly. Hold still and I will start.' : 'Bring me ' + cost + ' shards and I will line that cape properly. You carry ' + purse() + '.', 30);
    else npcSay(e, npcLore(e), 30);
    return;
  }
  if(e.who === 'orren'){
    n = Object.keys(G.loreSeen).length; tot = items.filter(function(q){ return q.type === 'lore'; }).length; got = []; nx = null; G.maps = G.maps || {};
    for(i = 0; i < NPC_MAPS.length; i++){ if(n >= NPC_MAPS[i][1]){ if(!G.maps[NPC_MAPS[i][0]]){ G.maps[NPC_MAPS[i][0]] = 1; npcReveal(NPC_MAPS[i][0]); got.push(npcRegionName(NPC_MAPS[i][0], got.length > 0)); } } else if(!nx) nx = NPC_MAPS[i]; }
    if(got.length){
      sfx('reveal'); ring(x, e.py - 80, 70, 'rgba(160,240,255,0.9)', 30); e.act = 110; writeSave();
      npcSay(e, (got.length > 1 ? got.slice(0, -1).join(', ') + ' and ' + got[got.length - 1] : got[0]) + ', as ' + (got.length > 1 ? 'they stood. They are' : 'it stood. It is') + ' on your map now.' + (nx ? ' ' + (nx[1] - n) + ' more stone' + (nx[1] - n > 1 ? 's' : '') + ' read, and I can draw you ' + npcRegionName(nx[0], true) + '.' : ''), 110);
      return;
    }
    // nothing new to draw: every third time, how far along he is and which way the nearest unread stone lies; otherwise what the stones say
    if(e.said % 3 !== 0){ npcSay(e, npcLore(e), 30); return; }
    best = null; bd = 1e9; for(i = 0; i < items.length; i++){ s = items[i]; if(s.type !== 'lore' || G.loreSeen[s.uid]) continue; d = dist(s.px, s.py, heroCX(), heroCY()); if(d < bd){ bd = d; best = s; } }
    f = best ? ' The nearest stone you have not read lies ' + ((Math.abs(best.px - heroCX()) > 240 ? (best.px > heroCX() ? 'east' : 'west') : '') + (Math.abs(best.py - h.y - h.h) > 140 ? (Math.abs(best.px - heroCX()) > 240 ? ' and ' : '') + (best.py > h.y + h.h ? 'below' : 'above') : '') || 'close by') + '.' : '';
    npcSay(e, 'You have read ' + n + ' of the ' + tot + ' stones.' + (nx ? ' ' + (nx[1] - n) + ' more, and I can draw you ' + npcRegionName(nx[0], true) + '.' : ' That is every hall, as it was.') + f, 30);
    return;
  }
  // Rue: the first thing is free (the cracked floors, and what is under them); after that her finds cost shards, held for
  G.finds = G.finds || {};
  if(!G.rue){
    G.rue = 1; for(i = 0; i < L.grid.length; i++) if(L.grid[i] === CRACK) npcCells(i % L.W, Math.floor(i / L.W), 0);
    for(i = 0; i < G.cracks.length; i++) npcCells(G.cracks[i] % L.W, Math.floor(G.cracks[i] / L.W), 0);
    sfx('reveal'); ring(x, e.py - 50, 70, 'rgba(255,214,150,0.9)', 30); writeSave();
    npcSay(e, 'First one is free. Cracked stone with light in the seams: a heavy slam goes straight through it, and there is a whole floor under this one. I have marked every seam like it that I know of. Bring me shards and I will mark what I found down there.', 90);
    return;
  }
  if(npcRueNext() && e.said % 4 === 0){ npcSay(e, tr ? 'Ten shards and I mark the next thing I found. Go on. Hold out your hand.' : NPC_COST.find + ' shards, and I mark the next thing I found. You carry ' + purse() + '.', 30); return; }
  npcSay(e, npcLore(e), 30);
}
// kept for anything that still asks them to act at once (a tap)
function npcAct(e){ npcTalk(e); }
// which drawing: a pure function of what they are doing
function npcFrame(e){
  var T = npcTypeT(e.line);
  if(e.near && e.line && e.by) return 4;   // listening to him
  if(e.near && e.line){ if(e.lt < T) return 5 + ((e.lt / 11) | 0) % 2; if(e.lt < T + 28) return 7; return 4; }
  if(e.near || e.lookT > 0) return 4;
  var m = ((e.it || 0) + Math.round((e.ph || 0) * 40)) % 174, j = 0;
  while(m >= NPC_IDLE_T[j]){ m -= NPC_IDLE_T[j]; j++; }
  return NPC_IDLE[j];
}
// called for each of them from itemsTick; returns true if he is standing with this one
function npcTick(e){
  var h = hero, x = npcX(e), P, near, W = NPC_WHO[e.who], d = NPC.n[e.who], hx = heroCX(), close, tr;
  if(e.act > 0) e.act--; e.lt = (e.lt || 0) + 1; e.it = (e.it || 0) + 1; if(e.lookT > 0) e.lookT--;
  // they turn to him when he comes close, and back to their work when he goes
  close = !h.dead && Math.abs(hx - x) < 260 && Math.abs(e.py - h.y - h.h) < 140;
  if(e.look == null || !close) e.look = (d.face || 1) * (e.flip ? -1 : 1);
  if(close && Math.abs(hx - x) > 12){ var to = hx > x ? 1 : -1; if(to !== e.look){ e.look = to; e.lookT = 22; } }
  e.fr = npcFrame(e); P = CAMP_PF[e.who][e.fr] || CAMP_PF[e.who][0];
  var fx = e.look * (d.face || 1);
  if(seen(x, e.py - 50, 80)){
    if(e.who === 'rue'){
      if((G.seq + (e.ph * 40 | 0)) % 96 === 0) part(x + fx * P.drip[0], e.py + P.drip[1], 0, 0.4, 34, 1.8, '#9fe8ff', 'spark', 0.14);
      if((G.seq + (e.ph * 40 | 0)) % 150 === 60) part(x + fx * P.drip2[0], e.py + P.drip2[1], 0, 0.4, 38, 1.6, '#9fe8ff', 'spark', 0.14);
      if(G.seq % 70 === 20) part(x + fx * P.amber[0] + rnd(-4, 4), e.py + P.amber[1] + rnd(-5, 5), 0, -0.2, 26, 3.5, '#ffe2a0', 'star', 0);
    }
    if(e.who === 'orren' && ((e.act > 0 && e.act % 5 === 0) || (e.fr === 2 && G.seq % 9 === 0))) part(x + fx * P.chalk[0] + rnd(-6, 6), e.py + P.chalk[1] + rnd(-6, 6), rnd(-0.4, 0.4), -rnd(0.4, 1.2), 30, rnd(1.5, 2.5), '#aef6ff', 'glow', -0.01);
    if(e.who === 'nell' && ((e.act > 0 && e.act % 6 === 0) || (e.fr === 2 && G.seq % 14 === 0))) part(x + fx * P.hand[0] + rnd(-5, 5), e.py + P.hand[1] + rnd(-5, 5), rnd(-0.5, 0.5), -rnd(0.3, 1), 26, rnd(1.5, 2.4), '#ffd9a0', 'glow', -0.01);
  }
  near = !h.dead && h.onGround && Math.abs(x - hx) < 92 && Math.abs(e.py - h.y - h.h) < 30 && !G.fight;
  // a word to the air now and then while he is about and not with them
  if(e.bark){ e.bkT++; if(e.bkT > 200 || near) e.bark = null; }
  else if(!near && !G.fight && Math.abs(hx - x) < 420 && Math.abs(e.py - h.y - h.h) < 200 && G.mode === 'play'){
    e.bt = (e.bt == null ? 120 + Math.round((e.ph || 0) * 60) : e.bt) - 1;
    if(e.bt <= 0){ var bs = NPC_BARK[e.who]; e.bark = bs[(e.bn = ((e.bn == null ? Math.round((e.ph || 0) * 3) : e.bn) + 1)) % bs.length]; e.bkT = 0; e.bt = 560 + Math.round(rnd(0, 360)); }
  }
  if(!near){ e.hold = null; if(e.near && Math.abs(x - hx) > 190){ e.near = false; e.line = null; e.by = null; e.next = null; } return false; }   // a first meeting cut short starts over next time
  if(!e.near){
    e.near = true; e.lookT = 18; G.met = G.met || {};
    if(!e.line){ var first = !G.met[e.who] || e.first; npcSay(e, first ? W.hi : NPC_HELLO[e.who][(e.said || 0) % 2], 40); if(first){ e.first = true; e.next = W.then ? W.then.slice() : null; } }
    if(!G.met[e.who]){ G.met[e.who] = 1; sfx('chirp', 1); writeSave(); }
  }
  // a tap talks; holding takes the trade, if there is one
  // an exchange carries on by itself once a line has been out long enough to read
  if(e.next && e.lt > npcTypeT(e.line) + 80) npcNext(e);
  else if(e.first && !e.next && e.lt > npcTypeT(e.line) + 40) e.first = false;   // the whole first meeting has been heard
  tr = npcTradeOn(e);
  if(e.hold == null){ if(take('down') && e.lt > 12) e.hold = 0; }
  else if(e.hold >= 0){
    if(held.down){ e.hold++; if(tr && e.hold >= NPC_HOLD){ e.hold = -1; npcTrade(e); } }
    else { e.hold = null; npcTalk(e); }
  } else if(!held.down) e.hold = null;
  G.lore = { text: e.line, name: e.by || W.name, you: !!e.by, lt: e.lt, hold: tr && e.hold > 0 ? e.hold / NPC_HOLD : 0,
    hint: 'Down: talk' + (tr ? '   Hold Down: ' + tr.what + '  (' + tr.cost + ' shards)' : '') };
  return true;
}
// a walking Tender turns round rather than tread through the camp
function npcAhead(e){
  var i, q, x, ex = e.x + e.w / 2;
  for(i = 0; i < items.length; i++){ q = items[i]; if(q.type !== 'npc') continue; x = npcX(q); if(Math.abs(q.py - e.y - e.h) < 40 && (x - ex) * e.dir > 0 && Math.abs(x - ex) < 220) return true; }
  return false;
}
function drawNpc(e, t){
  var d = NPC.n[e.who], fr = e.fr || 0, c = (d.f && d.f[fr]) || d.c, scale = CAMP_SCALE[e.who] || 1, k = scale / NPC.sc, x = npcX(e), y = e.py, fx = (e.look || 1) * (d.face || 1), P = CAMP_PF[e.who][fr] || CAMP_PF[e.who][0], br = 1 + 0.008 * Math.sin(t * 1.6 + (e.ph || 0)), near = e.near ? 1 : 0, a, i, g, hx = heroCX();
  if(!NPCA) return;
  e.lean = (e.lean || 0) + ((near ? clamp((hx - x) / 60, -1, 1) * 0.012 : 0) - (e.lean || 0)) * 0.08;
  ctx.fillStyle = 'rgba(3,4,12,0.4)'; ctx.beginPath(); ctx.ellipse(x, y + 1, d.w * scale * 0.42, 5, 0, 0, 6.283); ctx.fill();
  ctx.save(); ctx.translate(x, y); ctx.rotate(e.lean); ctx.scale(fx, br); ctx.drawImage(NPCA, c[0], c[1], c[2], c[3], -c[4] * k, -c[5] * k, c[2] * k, c[3] * k); ctx.restore();
  // the lit things on them
  if(e.who === 'nell'){ glowAt('gold', x + fx * P.lamp[0], y + P.lamp[1], 22 + 3 * Math.sin(t * 2.3), 0.45); addLight(x, y - 50, 130, 0.7); }
  if(e.who === 'rue'){ glowAt('gold', x + fx * P.amber[0], y + P.amber[1], 22 + 4 * Math.sin(t * 3.1), 0.55); glowAt('gold', x + fx * P.lamp[0], y + P.lamp[1], 16, 0.3); addLight(x, y - 50, 130, 0.7); }
  if(e.who === 'orren'){
    glowAt('teal', x + fx * P.slate[0], y + P.slate[1], 44, 0.14 + 0.05 * Math.sin(t * 1.3) + (e.act > 0 ? 0.4 * Math.min(1, e.act / 40) : 0)); addLight(x, y - 70, 130, 0.6);
    if(e.act > 0){
      // the hall he is drawing comes up on the slate as lines of light
      g = Math.min(1, e.act / 30); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(190,250,255,' + (0.8 * g) + ')'; ctx.lineWidth = 1.2; ctx.translate(x + fx * P.slate[0], y + P.slate[1]); ctx.rotate(e.lean + 0.1 * fx);
      for(i = 0; i < 4; i++){ a = ((110 - e.act) / 110 * 1.4 - i * 0.18); if(a <= 0) continue; a = Math.min(1, a); ctx.beginPath(); ctx.moveTo(-12, -24 + i * 15); ctx.lineTo(-12 + 24 * a, -24 + i * 15 + (i % 2 ? 4 : -3) * a); ctx.stroke(); ctx.beginPath(); ctx.arc(-12 + 24 * a, -24 + i * 15 + (i % 2 ? 4 : -3) * a, 1.6, 0, 6.283); ctx.fillStyle = 'rgba(220,255,255,' + g + ')'; ctx.fill(); }
      ctx.restore();
    }
  }
  var top = y - d.h * scale;
  // what they say to the air, in a small bubble over them
  if(e.bark && G.mode === 'play'){
    g = Math.min(1, e.bkT / 10) * Math.min(1, (200 - e.bkT) / 24);
    ctx.save(); ctx.globalAlpha = g; ctx.font = 'italic 11px ' + FONT; var bw = ctx.measureText(e.bark).width + 16, by = top - 30;
    ctx.fillStyle = 'rgba(6,9,20,0.78)'; ctx.beginPath(); ctx.moveTo(x - bw / 2, by - 11); ctx.lineTo(x + bw / 2, by - 11); ctx.lineTo(x + bw / 2, by + 7); ctx.lineTo(x + 5, by + 7); ctx.lineTo(x, by + 13); ctx.lineTo(x - 5, by + 7); ctx.lineTo(x - bw / 2, by + 7); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,224,160,0.35)'; ctx.lineWidth = 1; ctx.stroke();
    txt(e.bark, x, by + 1, 11, '#f4e6c8', 'center', 'italic'); ctx.restore();
  }
  // someone to speak to: a small mark over them until he is close enough to hear
  a = Math.abs(hx - x); if(!near && !e.bark && a < 300 && G.mode === 'play'){ g = clamp((300 - a) / 80, 0, 1) * (0.55 + 0.25 * Math.sin(t * 3 + e.ph)); i = top - 14 + Math.sin(t * 2 + e.ph) * 2.5; ctx.fillStyle = 'rgba(255,224,160,' + g + ')'; ctx.beginPath(); ctx.moveTo(x, i - 5); ctx.lineTo(x + 4, i); ctx.lineTo(x, i + 5); ctx.lineTo(x - 4, i); ctx.closePath(); ctx.fill(); }
}
