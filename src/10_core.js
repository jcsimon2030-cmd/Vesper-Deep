// ================= CORE: tile world, level layout, collision, hero movement =================
// Pure logic with no DOM, so the headless level checker runs exactly this code.
var T = 48;
var AIR = 0, ROCK = 1, LEDGE = 2, SPIKE = 3, CRACK = 4, GATE = 5, PHASE = 6, SPEC = 7;
var PW = 28, PH = 56;

function makeLevel(W, H){
  return { W: W, H: H, pxW: W * T, pxH: H * T, grid: new Uint8Array(W * H), ents: [], shards: [], regions: [], anchors: [],
           gates: {}, bridges: {}, spawn: null, pass: false };
}
function tileAt(L, c, r){
  if(c < 0 || c >= L.W || r < 0 || r >= L.H) return ROCK;
  return L.grid[r * L.W + c];
}
function isSolidV(L, v){ return v === ROCK || v === CRACK || v === GATE || (v === PHASE && !L.pass); }
function solidAt(L, c, r){ return isSolidV(L, tileAt(L, c, r)); }
function setTiles(L, o, v){ for(var r = o.r0; r <= o.r1; r++) for(var c = o.c0; c <= o.c1; c++) L.grid[r * L.W + c] = v; }
function setGate(L, id, open){ var g = L.gates[id]; if(!g) return; g.open = open; setTiles(L, g, open ? AIR : GATE); }
function setBridge(L, id, on){ var b = L.bridges[id]; if(!b) return; b.on = on; setTiles(L, b, on ? SPEC : AIR); }

// ---------- Vesper Deep: one connected cavern ----------
function buildLevel(){
  var L = makeLevel(170, 66), g = L.grid, W = L.W;
  function fill(c0, r0, c1, r1, v){ for(var r = r0; r <= r1; r++) for(var c = c0; c <= c1; c++) g[r * W + c] = v; }
  function carve(c0, r0, c1, r1){ fill(c0, r0, c1, r1, AIR); }
  function plat(c0, c1, r){ fill(c0, r, c1, r, LEDGE); }
  function spikes(c0, c1, r){ fill(c0, r, c1, r, SPIKE); }
  function chamfer(c0, r0, c1, n, side){
    for(var i = 0; i < n; i++){
      if(side !== 1) fill(c0, r0 + i, c0 + (n - 1 - i), r0 + i, ROCK);
      if(side !== -1) fill(c1 - (n - 1 - i), r0 + i, c1, r0 + i, ROCK);
    }
  }
  function ent(type, c, r, o){ var e = { type: type, c: c, r: r, px: (c + 0.5) * T, py: r * T }; if(o) for(var k in o) e[k] = o[k]; e.uid = type + '@' + c + ',' + r; L.ents.push(e); return e; }
  function gate(id, c0, r0, c1, r1, kind){ L.gates[id] = { id: id, c0: c0, r0: r0, c1: c1, r1: r1, open: false, kind: kind || 'rune' }; fill(c0, r0, c1, r1, GATE); }
  function shard(c, r){ L.shards.push([(c + 0.5) * T, (r + 0.5) * T]); }
  function row(c0, c1, r){ for(var c = c0; c <= c1; c++) shard(c, r); }
  function col(c, r0, r1){ for(var r = r0; r <= r1; r++) shard(c, r); }
  function arc(c0, c1, r, lift){ var n = c1 - c0; for(var i = 0; i <= n; i++) shard(c0 + i, r - Math.sin((n ? i / n : 0) * Math.PI) * lift); }
  fill(0, 0, W - 1, L.H - 1, ROCK);

  // ---- 1. Nave of First Light (region and waystone id stay 'hollow': old saves point at it) ----
  carve(3, 40, 34, 49); chamfer(3, 40, 34, 3);
  fill(15, 48, 19, 49, ROCK);
  plat(21, 23, 45); plat(12, 18, 42);
  carve(11, 34, 13, 39); plat(11, 12, 39);
  carve(3, 35, 9, 38); fill(10, 35, 10, 38, PHASE);
  L.spawn = { c: 7, r: 50, px: 7.5 * T, py: 50 * T };
  ent('way', 5, 50, { id: 'hollow' });
  ent('lore', 10, 50, { text: 'The rescue bells were hung here to find the lost. When the Choir came down the shafts it learned their ring, and now it rings them too. Answer only the ones you can see.\n\nScratched small along the edge: The old bells knew who rang them. This one keeps ringing after I leave.', hint: 'Move with A D or the arrows. Space leaps: hold it to rise higher.' });
  ent('lore', 25, 50, { text: 'Heartstone grows where the water runs, and holds a charge with no line to anything. Our pumps ran on it the year the lines went dead. Then others wanted it more than we wanted water.', hint: 'X strikes, three in a chain. Hold up or, in the air, down to aim. C raises the hammer for a heavy slam that breaks weak stone.' });
  ent('lore', 7, 39, { text: 'We sealed the first vial where only a shadow could pass. If you read this, you have become one.' });
  ent('elixir', 5, 39, { id: 0 });
  // the camp: three who were never Tuned
  ent('npc', 13, 50, { who: 'nell', flip: true }); ent('npc', 17, 48, { who: 'orren', ox: 10 }); ent('npc', 22, 50, { who: 'rue', ox: -6 });
  fill(27, 50, 28, 51, CRACK); carve(27, 52, 28, 56);
  carve(22, 57, 40, 60); carve(41, 59, 47, 60);
  ent('lore', 24, 61, { text: 'Below the Nave the roots have found the old conduits and drink the light out of them. The Sovereign does not look down here.\n\nCut deeper, in an older hand, over and over: IF I HAD NOT, ANOTHER WOULD HAVE.' });
  ent('slime', 30, 50, {}); ent('slime', 34, 61, { big: true }); ent('swarm', 41, 61, {});
  row(16, 18, 47); row(21, 23, 44); row(15, 18, 41); row(4, 8, 37); row(29, 38, 59); arc(30, 33, 48, 1.2);
  carve(35, 46, 40, 49);

  // ---- 2. The Sunken Span ----
  carve(41, 36, 92, 49); chamfer(41, 36, 92, 4, -1);
  // a loft in the roof that only the claw reaches: a ring under the roof of the hall, then one up inside it
  carve(67, 30, 72, 35); plat(70, 72, 33);
  ent('lore', 71, 33, { text: 'Rescue crews hung rings in the high places, for lines and for the ones who carried a claw. The dust climbs nothing it cannot sing to, and nothing up here sings.', hint: 'T throws the claw (hold up or down to aim it). Jump while it reels you in to let go early.' });
  row(70, 72, 32); arc(67, 69, 31, 0.6);
  carve(48, 50, 80, 61); spikes(48, 80, 61); fill(48, 61, 50, 61, ROCK);
  fill(52, 50, 55, 51, ROCK); fill(60, 50, 63, 51, ROCK); fill(68, 50, 71, 51, ROCK); fill(76, 50, 77, 51, ROCK);
  plat(49, 51, 47); plat(52, 54, 45); plat(56, 59, 44); plat(64, 67, 46); plat(70, 75, 44); plat(82, 85, 47);
  fill(44, 50, 45, 50, CRACK); carve(41, 51, 46, 56); plat(41, 42, 55); plat(44, 45, 53);
  ent('elixir', 42, 55, { id: 1 });
  plat(52, 53, 58); plat(56, 57, 55); plat(58, 59, 52);
  carve(81, 57, 86, 60); plat(77, 78, 58); plat(79, 80, 55); plat(78, 79, 52);
  ent('lore', 42, 50, { text: 'The Span carried the ones who said yes to the Vault, to be Joined. The dust went in with a breath and grew its shell over whatever it found. Down here we call what walked back out the Tuned. Most of them are still in there. The dust only wears them.', hint: 'Shift dashes, once in the air. Strike downward onto crystal blooms, thorns or foes to rebound.' });
  ent('lore', 84, 50, { text: 'A hammer is not for breaking people. Heartstone tuned to its own note answers to no one. A true note, struck hard, rings through shell and bone alike, and the Choir\'s threads cannot keep hold of anything that rings.', hint: 'Cracked stone with light in its seams breaks under the heavy slam (C).' });
  ent('lore', 84, 61, { text: 'Veilglass. The Choir grew it over the old doors. It lets its own through and throws everyone else back.' });
  [[50, 48], [58, 48], [66, 48], [74, 47], [62, 58], [66, 57], [70, 58], [74, 57]].forEach(function(b){ ent('bulb', b[0], b[1], {}); });
  ent('slime', 46, 50, {}); ent('slime', 61, 50, {}); ent('slime', 88, 50, {});
  ent('shrieker', 58, 36, {}); ent('shrieker', 70, 36, { patrol: 1 }); ent('shrieker', 80, 36, {}); ent('spitter', 84, 45, {});
  row(53, 54, 49); row(61, 62, 49); row(69, 70, 49); row(57, 58, 43); row(65, 66, 45); row(73, 74, 43); row(83, 84, 46); row(50, 50, 46);
  arc(56, 59, 48, 1.4); arc(64, 67, 48, 1.4); arc(72, 75, 48, 1.4);
  row(52, 53, 57); row(56, 57, 54); row(62, 62, 56); row(66, 66, 55); row(70, 70, 56); row(74, 74, 55); row(82, 85, 60); row(43, 45, 55);

  // ---- 3. The Echoing Shaft ----
  carve(93, 46, 97, 49); carve(98, 8, 107, 49);
  ent('way', 100, 50, { id: 'shaft' });
  ent('lore', 103, 50, { text: 'Sing upward, the builders wrote, and the walls will carry you. They meant it plainly.', hint: 'Press into a wall while falling to slide. Leap from the slide to kick away, wall to wall.' });
  plat(98, 100, 47); plat(104, 107, 44); plat(101, 105, 41);
  fill(98, 35, 101, 38, ROCK); fill(105, 35, 107, 38, ROCK);
  plat(105, 107, 32); plat(100, 104, 29);
  fill(98, 23, 100, 26, ROCK); fill(104, 23, 107, 26, ROCK);
  plat(98, 100, 20); plat(104, 107, 17); plat(98, 100, 15);
  carve(93, 31, 96, 34); fill(97, 31, 97, 34, CRACK);
  ent('elixir', 94, 35, { id: 2 });
  carve(91, 12, 97, 14); gate('short', 95, 12, 96, 14, 'bars');
  ent('lever', 99, 15, { opens: 'short' });
  carve(88, 12, 90, 35);
  ent('lore', 93, 15, { text: 'The Choir took the birds before it took us. It wanted eyes that could fly, so it closed them in shells and hung them where its cables caught. Break the shell and the bird inside goes free.\n\nA torn label, riveted to an empty shell: FIELD EYES: EIGHT. NO JUDGEMENT REQUIRED. RETURN THE EYES WHEN THE JOB IS DONE.' });
  ent('slime', 104, 50, {}); ent('shrieker', 106, 39, {}); ent('spitter', 99, 39, {}); ent('shrieker', 99, 27, {}); ent('spitter', 106, 27, {}); ent('shrieker', 103, 8, { patrol: 1 });
  row(98, 100, 46); row(105, 107, 43); row(102, 104, 40); col(103, 34, 38); row(105, 107, 31); row(101, 103, 28); col(102, 22, 26); row(105, 107, 16); row(93, 96, 33); col(89, 16, 34);

  // ---- 4. The Harmonic Vault ----
  carve(108, 17, 112, 20);
  ent('way', 110, 21, { id: 'vault' });   // the head of the shaft: a fall to the Cantor starts from here, not from the bottom of the climb
  carve(113, 8, 154, 20); chamfer(113, 8, 154, 3);
  fill(121, 8, 122, 20, ROCK); gate('tg1', 121, 17, 122, 20, 'rune');
  plat(117, 119, 18); plat(114, 116, 16);
  ent('bell', 115, 16, { opens: 'tg1', dur: 300, tone: 0 });
  ent('bell', 124, 21, { opens: 'tg1', dur: 300, tone: 0 });
  fill(129, 8, 142, 13, ROCK);
  carve(131, 21, 140, 26); spikes(131, 140, 26);
  L.bridges.br1 = { id: 'br1', c0: 131, c1: 140, r0: 21, r1: 21, on: false };
  ent('bell', 129, 21, { bridge: 'br1', dur: 420, tone: 2 });
  ent('bell', 142, 21, { bridge: 'br1', dur: 420, tone: 2 });
  ent('lore', 113, 21, { text: 'The Vault is the Choir\'s relay for this cavern: heartstone dug out of our springs and strung with its threads. Every pillar holds a voice. Every gate is a rest between notes. Strike, and it answers for a breath.', hint: 'Strike a bell pillar with the hammer. What it opens does not stay open.' });
  ent('lore', 143, 21, { text: 'Four voices closed the old hymn. The wall above still hums their order to anyone who will stand and listen.' });
  [144, 146, 148, 150].forEach(function(c, i){ ent('tone', c, 21, { idx: i }); });
  ent('mural', 147, 15, { order: [2, 0, 3, 1], opens: 'sq' });
  gate('sq', 155, 17, 156, 20, 'rune');
  carve(157, 15, 164, 20);
  ent('elixir', 161, 21, { id: 3 });
  ent('lore', 159, 21, { text: 'They built the Sovereign to keep this cavern for the Choir. It counts everything down here as a part, and the birds as eyes. Those who refused the Joining went down where it does not look.\n\nScratched under it on a slate: v. 30 waited for a witness. v. 31 supplied a witness. v. 32 did not see the difference.' });
  fill(152, 21, 153, 22, CRACK); carve(152, 23, 153, 33);
  plat(127, 129, 17);
  ent('slime', 118, 21, {}); ent('sentinel', 126, 21, {}); ent('spitter', 128, 15, {}); ent('spitter', 133, 14, {}); ent('spitter', 138, 14, {});
  row(117, 119, 17); row(114, 116, 15); row(132, 139, 19); row(158, 163, 19); col(152, 25, 32);

  // ---- 5. Reliquary of the Veil ----
  carve(140, 34, 160, 44); chamfer(140, 34, 160, 3);
  plat(149, 151, 42); plat(154, 156, 39); plat(149, 151, 36);
  // the Cantor keeps the Veil: the fight halfway down (src/57_cantor.js). A seal closes the way down behind you while he sings.
  L.cantorRoom = { c0: 140, c1: 160, r0: 34, r1: 44, relic: 143 }; gate('cseal', 152, 33, 153, 33, 'seal');
  ent('cantor', 147, 45, {});
  ent('relic', 143, 45, {});
  ent('way', 156, 45, { id: 'reliquary', after: 'cantor', back: 'vault' });   // asleep while he sings: claim it mid-fight and every death would drop you back into the fight with the seal shut
  ent('lore', 150, 45, { text: 'The Veil is not a cloak. It is the Choir\'s own pass: for one step the glass takes you for one of its bodies, and lets you by.\n\nA note, wedged behind the stone: My daughter was born deaf. The bell never asked her to answer.' });
  carve(114, 41, 139, 44); fill(137, 41, 137, 44, PHASE);
  row(142, 145, 44); row(132, 135, 44);

  // ---- 6. The Warden's Walk ----
  carve(110, 41, 113, 58);
  plat(110, 111, 48); plat(112, 113, 51); plat(110, 111, 54); plat(112, 113, 56);
  carve(115, 47, 122, 50); fill(114, 47, 114, 50, PHASE);
  ent('elixir', 120, 51, { id: 4 });
  carve(87, 55, 124, 58); fill(90, 55, 90, 58, PHASE);
  ent('way', 116, 59, { id: 'walk' });
  ent('bell', 122, 59, { opens: 'seal', perm: true, heavy: true, tone: 4 });
  ent('lore', 107, 59, { text: 'The Wardens kept the gates before the dust came, and they keep them still. Some of them are still deciding who may pass. Ring the dust out of one and see who gets up.', hint: 'A raised shield turns light blows. Dash through the swing and strike the back, or break the guard with a heavy slam.' });
  ent('lore', 120, 59, { text: 'The Great Bell is the one voice the Sovereign could not rewrite. It answers only a blow with the whole heart behind it.' });
  gate('seal', 125, 55, 126, 58, 'seal');
  ent('slime', 131, 45, {}); ent('sentinel', 124, 45, {}); ent('spitter', 119, 41, {});
  ent('swarm', 94, 59, {}); ent('slime', 99, 59, {}); ent('spitter', 104, 55, {}); ent('sentinel', 113, 59, {});
  row(116, 121, 49); row(110, 111, 47); row(112, 113, 50); row(93, 97, 58); row(126, 129, 44);

  // ---- 7. Sanctum of the Sovereign ----
  carve(127, 48, 152, 58); chamfer(127, 48, 152, 3);
  plat(131, 133, 56); plat(146, 148, 56);
  gate('exit', 153, 55, 154, 58, 'seal');
  carve(155, 53, 166, 58);
  ent('boss', 140, 59, {});
  ent('exit', 163, 59, {});
  row(157, 161, 58);
  L.arena = { c0: 127, c1: 152, r0: 48, r1: 58 };

  // ---- the claw's anchor rings (src/52_claw.js), each hung on a chain from the first rock above it ----
  [[51, 40], [59, 39], [65, 39], [75, 39], [83, 40], [69, 32]].forEach(function(a){
    var top = a[1]; while(top > a[1] - 7 && g[(top - 1) * W + a[0]] === AIR) top--;
    L.anchors.push({ c: a[0], r: a[1], x: (a[0] + 0.5) * T, y: (a[1] + 0.5) * T, top: top * T });
  });

  L.regions = [
    { id: 'sanctum', name: 'Sanctum of the Sovereign', c0: 125, r0: 46, c1: 169, r1: 65 },
    { id: 'reliq',   name: 'Reliquary of the Veil',    c0: 138, r0: 30, c1: 169, r1: 45 },
    { id: 'vault',   name: 'The Harmonic Vault',       c0: 108, r0: 0,  c1: 169, r1: 29 },
    { id: 'shaft',   name: 'The Echoing Shaft',        c0: 86,  r0: 0,  c1: 107, r1: 35 },
    { id: 'shaft',   name: 'The Echoing Shaft',        c0: 93,  r0: 36, c1: 109, r1: 52 },
    { id: 'walk',    name: 'The Warden\'s Walk',       c0: 87,  r0: 53, c1: 137, r1: 65 },
    { id: 'walk',    name: 'The Warden\'s Walk',       c0: 108, r0: 30, c1: 137, r1: 52 },
    { id: 'span',    name: 'The Sunken Span',          c0: 41,  r0: 30, c1: 92,  r1: 65 },
    { id: 'hollow',  name: 'Nave of First Light',    c0: 0,   r0: 0,  c1: 169, r1: 65 }
  ];
  return L;
}
function regionAt(L, c, r){
  for(var i = 0; i < L.regions.length; i++){ var g = L.regions[i]; if(c >= g.c0 && c <= g.c1 && r >= g.r0 && r <= g.r1) return g; }
  return L.regions[L.regions.length - 1];
}

// ---------- Collision: a box against the tile grid; thin ledges are solid only from above ----------
function moveBox(L, b, dx, dy, dropThrough){
  var res = { hitX: 0, hitY: 0, ledge: false }, EPS = 0.001, c, r, r0, r1, c0, c1, v;
  if(dx !== 0){
    b.x += dx;
    r0 = Math.floor(b.y / T); r1 = Math.floor((b.y + b.h - EPS) / T);
    if(dx > 0){ c = Math.floor((b.x + b.w - EPS) / T); for(r = r0; r <= r1; r++) if(solidAt(L, c, r)){ b.x = c * T - b.w; res.hitX = 1; break; } }
    else { c = Math.floor(b.x / T); for(r = r0; r <= r1; r++) if(solidAt(L, c, r)){ b.x = (c + 1) * T; res.hitX = -1; break; } }
  }
  if(dy !== 0){
    var prevBottom = b.y + b.h;
    b.y += dy;
    c0 = Math.floor(b.x / T); c1 = Math.floor((b.x + b.w - EPS) / T);
    if(dy > 0){
      r = Math.floor((b.y + b.h - EPS) / T);
      for(c = c0; c <= c1; c++){
        v = tileAt(L, c, r);
        var sol = isSolidV(L, v);
        if(sol || ((v === LEDGE || v === SPEC) && !dropThrough && prevBottom <= r * T + 0.01)){
          b.y = r * T - b.h; res.hitY = 1; res.ledge = !sol; if(sol) break;
        }
      }
    } else {
      r = Math.floor(b.y / T);
      for(c = c0; c <= c1; c++) if(solidAt(L, c, r)){ b.y = (r + 1) * T; res.hitY = -1; break; }
    }
  }
  return res;
}
function boxInSolid(L, b){
  var c0 = Math.floor(b.x / T), c1 = Math.floor((b.x + b.w - 0.01) / T), r0 = Math.floor(b.y / T), r1 = Math.floor((b.y + b.h - 0.01) / T);
  for(var r = r0; r <= r1; r++) for(var c = c0; c <= c1; c++) if(solidAt(L, c, r)) return true;
  return false;
}
function touchesSpike(L, b){
  var c0 = Math.floor((b.x + 4) / T), c1 = Math.floor((b.x + b.w - 4) / T), r0 = Math.floor((b.y + 4) / T), r1 = Math.floor((b.y + b.h - 2) / T);
  for(var r = r0; r <= r1; r++) for(var c = c0; c <= c1; c++) if(tileAt(L, c, r) === SPIKE && b.y + b.h > r * T + 20) return true;
  return false;
}
function wallBeside(L, b, dir){
  var c = Math.floor((dir > 0 ? b.x + b.w + 1 : b.x - 1) / T);
  return solidAt(L, c, Math.floor((b.y + 8) / T)) && solidAt(L, c, Math.floor((b.y + b.h - 14) / T));
}
// about to touch down? then a jump pressed now is meant for the ground: keep it buffered and keep the air jump
function landingSoon(L, p){
  if(p.vy <= 1) return false;
  var d = Math.min(46, p.vy * 4), b = { x: p.x, y: p.y + d, w: p.w, h: p.h };
  if(boxInSolid(L, b)) return true;
  var r = Math.floor((p.y + p.h + d) / T), r0 = Math.floor((p.y + p.h - 0.01) / T);
  if(r > r0) for(var c = Math.floor(p.x / T); c <= Math.floor((p.x + p.w - 0.01) / T); c++) if(tileAt(L, c, r0 + 1) === LEDGE) return true;
  return false;
}
function approach(v, target, d){ return v < target ? Math.min(target, v + d) : Math.max(target, v - d); }

// ---------- The hero's body: one fixed 60 Hz tick ----------
var MOVE = { run: 4.6, accelG: 0.9, accelA: 0.55, jump: -12.6, jump2: -11.0, wallJumpX: 7.2, wallJumpY: -11.8, slide: 2.6, dash: 11.5, dashT: 11, dashCD: 26, fall: 15.5, coyote: 6, buffer: 7 };
function makeHero(x, feetY){
  return { x: x - PW / 2, y: feetY - PH, w: PW, h: PH, vx: 0, vy: 0, face: 1, onGround: false, wasGround: false, onLedge: false,
    coyote: 0, jumpBuffer: 0, jumpCut: false, jumpHeld: false, dropT: 0, bounceT: 0, airJump: 1,
    wall: 0, wallCoyote: 0, wallDir: 0, wjLock: 0,
    dashT: 0, dashCD: 0, dashDir: 1, airDash: true, dashX0: 0, dashY0: 0, dashExt: 0,
    veil: false, knockVX: 0, lock: 0, root: 0, plunge: false, fallSpeed: 0 };
}
// inp: {dir, up, down, jump, jumpP, dashP}
function stepHero(L, p, inp, ev){
  var M = MOVE, rooted = p.root > 0, dir = (p.lock > 0 || rooted) ? 0 : inp.dir, jumped = false;
  if(p.dashCD > 0) p.dashCD--; if(p.coyote > 0) p.coyote--; if(p.jumpBuffer > 0) p.jumpBuffer--;
  if(p.dropT > 0) p.dropT--; if(p.bounceT > 0) p.bounceT--; if(p.wallCoyote > 0) p.wallCoyote--;
  if(p.wjLock > 0) p.wjLock--; if(p.lock > 0) p.lock--; if(p.root > 0) p.root--;
  var canAct = p.lock <= 0 && !rooted && !p.plunge;
  if(inp.jumpP && canAct){
    if(inp.down && p.onGround && p.onLedge){ p.dropT = 10; p.onGround = false; p.coyote = 0; }
    else p.jumpBuffer = M.buffer;
  }
  if(inp.dashP && canAct && p.dashT <= 0 && p.dashCD <= 0 && (p.onGround || p.airDash)){
    p.dashT = M.dashT; p.dashCD = M.dashCD + M.dashT; p.dashExt = 0;
    p.dashDir = p.wall ? -p.wall : (dir !== 0 ? dir : p.face); p.face = p.dashDir;
    if(!p.onGround) p.airDash = false;
    p.vy = 0; p.wall = 0; p.dashX0 = p.x; p.dashY0 = p.y; ev.dash = true;
  }
  L.pass = p.veil && p.dashT > 0;
  if(p.plunge){
    p.vx *= 0.8; p.vy = Math.min(19, p.vy + 1.8);
  } else if(p.dashT > 0){
    p.dashT--; p.vx = p.dashDir * M.dash; p.vy = 0; ev.dashing = true;
    if(p.dashT <= 0){
      // a Veil dash that would end inside veilglass carries on until he is clear of it
      L.pass = false; var stuck = boxInSolid(L, { x: p.x + p.vx, y: p.y, w: p.w, h: p.h }) || boxInSolid(L, p); L.pass = true;
      if(p.veil && stuck && p.dashExt < 14){ p.dashT = 1; p.dashExt++; }
      else p.vx = p.dashDir * M.run;
    }
  } else if(p.zip){
    // reeled in on the claw's cable (src/52_claw.js sets the pull each tick)
    p.vx = p.zip.vx; p.vy = p.zip.vy; ev.zipping = true;
  } else {
    if(p.wjLock > 0){ /* the kick off a wall carries him for a moment */ }
    else if(dir !== 0){ p.vx = approach(p.vx, dir * M.run, p.onGround ? M.accelG : M.accelA); if(p.lock <= 0) p.face = dir; }
    else if(p.onGround) p.vx = approach(p.vx, 0, 1.0);
    else p.vx *= 0.985;
    if(rooted) p.vx = approach(p.vx, 0, 1.2);
    if(p.jumpBuffer > 0 && (p.onGround || p.coyote > 0)){
      p.jumpBuffer = 0; p.coyote = 0; p.vy = M.jump; p.onGround = false; jumped = true; p.jumpCut = false; p.bounceT = 0; ev.jump = true;
    } else if(p.jumpBuffer > 0 && !p.onGround && (p.wall || p.wallCoyote > 0)){
      var wd = p.wall || p.wallDir;
      p.jumpBuffer = 0; p.wallCoyote = 0; p.vx = -wd * M.wallJumpX; p.vy = M.wallJumpY; p.face = -wd; p.wjLock = 9; p.jumpCut = false; p.bounceT = 0; p.wall = 0; ev.wallJump = wd;
    } else if(p.jumpBuffer > 0 && !p.onGround && p.airJump > 0 && p.lock <= 0 && !landingSoon(L, p)){
      // the second jump, off nothing: once each time he leaves the ground (a wall or a pogo gives it back). It can turn him round in the air.
      p.jumpBuffer = 0; p.airJump--; p.vy = M.jump2; p.jumpCut = false; p.bounceT = 0; p.wjLock = 0;
      if(dir !== 0){ p.vx = dir * Math.max(Math.abs(p.vx), M.run * 0.9); p.face = dir; }
      ev.jump2 = true;
    }
    if(!inp.jump && p.jumpHeld && p.vy < -4.2 && !p.jumpCut && p.bounceT <= 0){ p.vy *= 0.45; p.jumpCut = true; }
    var grav = p.vy < 0 ? ((inp.jump || p.bounceT > 0) ? 0.50 : 0.85) : 0.72;
    p.vy += grav; if(p.vy > M.fall) p.vy = M.fall;
    if(p.wall && p.vy > M.slide) p.vy = M.slide;
  }
  p.jumpHeld = inp.jump;
  p.fallSpeed = p.vy;
  var mx = moveBox(L, p, p.vx + p.knockVX, 0, false);
  if(mx.hitX){
    if(p.dashT > 0){ p.dashT = 0; p.dashExt = 99; }
    p.vx = 0; p.knockVX = 0;
  }
  p.knockVX *= 0.82; if(Math.abs(p.knockVX) < 0.05) p.knockVX = 0;
  p.wasGround = p.onGround; p.onGround = false;
  var my = moveBox(L, p, 0, p.vy + (p.vy === 0 ? 0.01 : 0), p.dropT > 0);
  if(my.hitY > 0){ p.onGround = !jumped; p.onLedge = my.ledge; if(!jumped) p.vy = 0; }
  else if(my.hitY < 0){ if(p.vy < 0) p.vy = 0; ev.bonk = true; }
  if(p.zip && (mx.hitX || (my.hitY > 0 && p.zip.vy > 0.5) || (my.hitY < 0 && p.zip.vy < -0.5))) p.zip.hit = true;
  // if a dash died inside veilglass (blocked beyond it), put him back where the dash began
  L.pass = false;
  if(p.dashT <= 0 && boxInSolid(L, p)){ p.x = p.dashX0; p.y = p.dashY0; p.vx = 0; ev.rebuff = true; }
  // wall slide
  p.wall = 0;
  if(!p.onGround && p.dashT <= 0 && !p.plunge && !p.zip && p.vy > -1 && p.wjLock <= 0){
    if(inp.dir !== 0 && p.lock <= 0 && wallBeside(L, p, inp.dir)){ p.wall = inp.dir; p.wallDir = inp.dir; p.wallCoyote = 6; p.face = inp.dir; }
  }
  if(p.onGround || p.wall){ p.airJump = 1; }
  if(p.onGround){ p.coyote = M.coyote; p.airDash = true; p.bounceT = 0; p.wallCoyote = 0; }
  if(p.onGround && !p.wasGround && !jumped) ev.land = Math.min(1, p.fallSpeed / 14);
  if(touchesSpike(L, p)) ev.hazard = true;
  return ev;
}
