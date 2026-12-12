// Checks the three in the camp are alive and worth talking to, on the debug build: node tools/npctest.js
// They work through their own idle loop when nobody is near, mutter to the air when he is about, turn to face him, look up when he comes close,
// gesture while a line comes out and nod at the end of it. A tap of Down finishes the sentence or asks for the next one; what they say comes in
// order, the lines held back until the Cantor or the Sovereign are done come up first once they open, and what has been heard is remembered.
const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:960,height:540} });
  const errs=[]; p.on('pageerror',e=>errs.push(e.stack.slice(0,300))); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  let pass=0, fail=0; const ok=(c,msg,x)=>{ if(c) pass++; else fail++; console.log((c?'PASS ':'FAIL ')+msg+(x!==undefined?'  '+JSON.stringify(x):'')); };
  const E=(f,a)=>p.evaluate(f,a);
  const boot=async(clear)=>{ await p.goto('file://'+__dirname+'/../debug.html'); if(clear){ await E(()=>localStorage.clear()); await p.reload(); } await p.waitForTimeout(1500); await p.keyboard.press('Enter'); await p.waitForTimeout(1100); await E(()=>{ window.__man=true; window.__g.step(10); }); };
  // put him dx from one of them, on their floor, still; the Tenders and the rest well away
  // put him dx from one of them, standing on whatever floor is there (the camp is not flat); the Tenders well away
  const at=(who,dx,n)=>E(a=>{ const g=window.__g,h=g.hero,o=g.items().find(e=>e.who===a.who); g.enemies.forEach(q=>{ if(Math.abs(q.x-o.px)<3000){ q.x-=9000; if(q.hx!=null) q.hx-=9000; } });
    window.__put=(x,yRef)=>{ const c=Math.floor(x/g.T); let r=Math.floor(yRef/g.T)-6; for(;r<Math.floor(yRef/g.T)+8;r++) if(g.solid(c,r)&&!g.solid(c,r-1)&&!g.solid(c,r-2)&&!g.solid(c,r-3)) break; h.x=x-h.w/2; h.y=r*g.T-h.h; h.vx=0; h.vy=0; };
    window.__put(o.px+(o.ox||0)+a.dx,o.py); h.invuln=1e9; g.step(a.n||2); return o; },{who,dx,n});
  const tap=()=>E(()=>{ const g=window.__g; g.act('down',true); g.step(2); g.act('down',false); g.step(3); return g.G.lore&&g.G.lore.text; });
  const done=(who)=>E(w=>{ const g=window.__g,o=g.items().find(e=>e.who===w); for(let i=0;i<400&&o.lt<Math.ceil((o.line||'').length/1.5);i++) g.step(1); g.step(14); return o.fr; },who);
  await boot(true);
  await E(()=>{ const g=window.__g; g.morrow.x-=9000; });
  // ---- left alone ----
  let s=await at('orren',900);
  s=await E(()=>{ const g=window.__g,o=g.items().find(e=>e.who==='orren'),fr={}; let bark=0; for(let i=0;i<360;i++){ g.step(1); fr[o.fr]=(fr[o.fr]||0)+1; if(o.bark) bark=1; } return { fr, bark }; });
  ok(Object.keys(s.fr).sort().join()==='0,1,2,3'&&s.fr[2]>s.fr[1]&&!s.bark,'nobody near: he works through his idle loop (0-3, the work frame held longest) and says nothing',s.fr);
  // ---- about, not with them ----
  await at('rue',-330);
  s=await E(()=>{ const g=window.__g,o=g.items().find(e=>e.who==='rue'); const seen=[]; let first=-1; for(let i=0;i<2200;i++){ g.step(1); if(o.bark&&o.bkT===0){ seen.push(o.bark); if(first<0) first=i; } } return { seen, first, near:o.near }; });
  ok(s.seen.length>=2&&new Set(s.seen).size===s.seen.length&&s.first<520&&!s.near,'he is about but not with her: Rue mutters to the air every so often, never the same thing twice running',s);
  s=await E(()=>{ const g=window.__g,o=g.items().find(e=>e.who==='rue'); o.bark='test'; o.bkT=5; const h=g.hero; window.__put(o.px-70,o.py); g.step(3); return { bark:o.bark, near:o.near }; });
  ok(s.bark===null&&s.near===true,'when he comes up to her she stops muttering and talks to him',s);
  // ---- facing ----
  s=await E(()=>{ const g=window.__g,o=g.items().find(e=>e.who==='nell'),h=g.hero; const r={}; h.x=o.px+(o.ox||0)+900; g.step(2); r.rest=o.look;
    window.__put(o.px-200,o.py); g.step(2); r.left=o.look; window.__put(o.px+150,o.py); g.step(2); r.right=o.look; r.hx=Math.round(h.x+h.w/2-o.px); window.__put(o.px+900,o.py); g.step(2); r.back=o.look; return r; });
  ok(s.left===-1&&s.right===1&&s.back===s.rest,'Nell turns to whichever side he stands on, and back to her work when he goes',s);
  // ---- meeting, typing, the nod ----
  await at('nell',-70,1);
  s=await E(()=>{ const g=window.__g,o=g.items().find(e=>e.who==='nell'); const T=Math.ceil(o.line.length/1.5), fr={}; for(let i=0;i<T-2;i++){ g.step(1); fr[o.fr]=1; } return { typing:Object.keys(fr).sort().join(), lt:o.lt, T, name:g.G.lore&&g.G.lore.name, text:(g.G.lore.text||'').slice(0,30) }; });
  ok(/^5,6$/.test(s.typing)&&s.name==='Nell, the Mender','meeting her: she gestures (frames 5 and 6) while her greeting comes out',s);
  s=await E(()=>{ const g=window.__g,o=g.items().find(e=>e.who==='nell'); const seq=[]; for(let i=0;i<60;i++){ g.step(1); if(seq[seq.length-1]!==o.fr) seq.push(o.fr); } return seq; });
  ok(s.join()==='5,7,4'||s.join()==='6,7,4'||s.join()==='7,4','at the end of the line she nods (7), then waits, looking at him (4)',s);
  // a tap while she is mid-sentence finishes it; it does not skip ahead
  await tap();
  s=await E(()=>{ const g=window.__g,o=g.items().find(e=>e.who==='nell'); g.step(16); const said=o.line; g.act('down',true); g.step(2); g.act('down',false); g.step(2);
    return { same:o.line===said, lt:o.lt, T:Math.ceil(o.line.length/1.5) }; });
  ok(s.same&&s.lt>=s.T,'a tap while she is mid-sentence finishes the sentence instead of skipping it',s);
  // ---- what they say, in order ----
  await at('orren',-70,1); await done('orren');
  // meeting him: he asks about the number on the ticket, Vesper answers in a few words, Orren has the last word
  const ex=[]; for(let i=0;i<2;i++){ ex.push(await tap()); await done('orren'); }
  ok(ex[0]==='There was a drawing.'&&/I hope it was you\.$/.test(ex[1]),'meeting Orren: he asks about the ticket, Vesper answers, Orren has the last word',ex);
  s=await E(()=>{ const g=window.__g; g.G.loreSeen={}; g.items().filter(e=>e.type==='lore').forEach(e=>g.G.loreSeen[e.uid]=1); g.G.maps={hollow:1,span:1,shaft:1,walk:1,vault:1,reliq:1,sanctum:1}; return 0; });
  const lines=[];
  for(let i=0;i<5;i++){ await E(()=>{ const g=window.__g,o=g.items().find(e=>e.who==='orren'); for(let k=0;k<400&&o.lt<Math.ceil((o.line||'').length/1.5);k++) g.step(1); g.step(14); }); lines.push(await tap()); }
  s=await E(a=>{ const L=window.__g.NPC_LORE.orren; return { idx:a.map(t=>L.findIndex(q=>q[1]===t)), heard:window.__g.G.heard.orren.slice() }; },lines);
  ok(s.idx[0]===0&&s.idx[1]===1&&s.idx[2]===-1&&s.idx[3]===2&&s.idx[4]===3,'Orren tells what the stones say in order, and every third time where he has got to with the map',{idx:s.idx,third:lines[2].slice(0,40)});
  // a line held back until the Cantor is at rest comes up first once it opens
  s=await E(()=>{ const g=window.__g,o=g.items().find(e=>e.who==='orren'),L=window.__g.NPC_LORE.orren; const gated=L.findIndex(q=>q[0]==='cantor'); const before=window.__g.npcLore({who:'orren',said:1});
    const saved=Object.assign({},g.G.freed); if(g.L.cantorSid) g.G.freed[g.L.cantorSid]=1; const after=window.__g.npcLore({who:'orren',said:1}); g.G.bossDead=true; const boss=window.__g.npcLore({who:'orren',said:1}); g.G.bossDead=false; g.G.freed=saved;
    return { before:L.findIndex(q=>q[1]===before), gated, after:L.findIndex(q=>q[1]===after), boss:L.findIndex(q=>q[1]===boss), bossAt:L.findIndex(q=>q[0]==='boss') }; });
  ok(s.before!==s.gated&&s.after===s.gated&&s.boss===s.bossAt,'the line about the Cantor waits until he is at rest, and comes up next as soon as he is; the Sovereign\'s likewise',s);
  s=await E(()=>{ const g=window.__g,L=window.__g.NPC_LORE.rue,o={who:'rue',said:0}; g.G.heard.rue=[]; const got=[]; for(let i=0;i<L.length+3;i++){ o.said=i; const t=window.__g.npcLore(o); got.push(L.findIndex(q=>q[1]===t)); } return { got, n:L.filter(q=>!q[0]).length }; });
  ok(s.got.slice(0,s.n).join()===[...Array(s.n).keys()].join()&&s.got.slice(s.n).every(i=>i>=0&&i<s.n),'once she has said everything open to her, Rue goes round again (never a locked line)',s);
  // ---- trades are a hold, and offered in the hint only when he can pay ----
  await at('nell',-70,1); await done('nell');
  s=await E(()=>{ const g=window.__g,o=g.items().find(e=>e.who==='nell'); g.G.shardCount=g.G.spent+5; g.step(2); const poor=g.G.lore.hint; g.G.shardCount=g.G.spent+60; g.step(2); const rich=g.G.lore.hint;
    const cape=g.G.cape; g.act('down',true); g.step(20); g.act('down',false); g.step(3); const tapCape=g.G.cape; for(let k=0;k<400&&o.lt<Math.ceil(o.line.length/1.5);k++) g.step(1); g.step(14);
    g.act('down',true); let hold=0; for(let i=0;i<30;i++){ g.step(1); hold=Math.max(hold,g.G.lore.hold); } g.step(10); g.act('down',false); g.step(3);
    return { poor, rich, cape, tapCape, holdCape:g.G.cape, hold:Math.round(hold*100)/100 }; });
  ok(!/Hold/.test(s.poor)&&/Hold Down: have her reline the cape  \(15 shards\)/.test(s.rich),'the hint offers the cape only when he can pay for it',{poor:s.poor,rich:s.rich});
  ok(s.tapCape===s.cape&&s.holdCape===s.cape+1&&s.hold>0.8,'a short press only talks; held, the bar fills and she relines the cape',s);
  // ---- remembered ----
  s=await E(()=>{ const g=window.__g; g.step(5); return JSON.stringify(g.G.heard); });
  await boot(false);
  const s2=await E(()=>JSON.stringify(window.__g.G.heard));
  ok(s2===s&&JSON.parse(s2).orren.length>=4,'what each of them has said is remembered after the game is closed and opened again',JSON.parse(s2));
  ok(errs.length===0,'no console errors',errs.slice(0,3));
  console.log(fail?'FAILED '+fail+' of '+(pass+fail):'ALL PASS '+pass); await b.close(); process.exit(fail?1:0);
})();
