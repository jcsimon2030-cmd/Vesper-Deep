// Checks the level-1 words on the debug build: node tools/wordstest.js
// The title draws its new lines; the camp meets him as the one who fell out of the sky, and Vesper says nothing in level 1; walking past
// cuts a first meeting short without losing it; no stone or camp line keeps the old telling; the ending plays the third bird's tag before the tally,
// with nothing retold under SOMEONE KNOWS HIS NAME; a press skips the tag, and a save from the older telling has the camp meet him afresh.
const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:960,height:540} });
  const errs=[]; p.on('pageerror',e=>errs.push(e.stack.slice(0,300))); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  let pass=0, fail=0; const ok=(c,msg,x)=>{ if(c) pass++; else fail++; console.log((c?'PASS ':'FAIL ')+msg+(x!==undefined?'  '+JSON.stringify(x).slice(0,300):'')); };
  const E=(f,a)=>p.evaluate(f,a);
  await p.addInitScript(()=>{ const f=CanvasRenderingContext2D.prototype.fillText; window.__said=[]; CanvasRenderingContext2D.prototype.fillText=function(t,...a){ if(window.__said.length<4000) window.__said.push(String(t)); return f.call(this,t,...a); }; });
  const drawn=()=>E(()=>{ const d=window.__said.slice(); window.__said.length=0; return d; });
  await p.goto('file://'+__dirname+'/../debug.html'); await E(()=>localStorage.clear()); await p.reload(); await p.waitForTimeout(2600);
  let d=await drawn();
  ok(d.includes('I.   THREE BIRDS')&&d.includes('They sold you a place above the world. Your ticket says one way.')&&d.includes('Morrow found you in the wreck. Now you have a hammer and one true note.'),'the title: I. THREE BIRDS and its two new lines');
  ok(!d.some(t=>/signed away|kept your hands/.test(t)),'the title gives nothing away about the wipe, and does not say he kept his hands');
  await p.keyboard.press('Enter'); await p.waitForTimeout(1100); await E(()=>{ window.__man=true; window.__g.step(10); });
  const at=(who,dx)=>E(a=>{ const g=window.__g,h=g.hero,o=g.items().find(e=>e.who===a.who); g.enemies.forEach(q=>{ if(Math.abs(q.x-o.px)<3000){ q.x-=9000; if(q.hx!=null) q.hx-=9000; } }); g.morrow.x-=9000;
    const x=o.px+(o.ox||0)+a.dx, c=Math.floor(x/g.T); let r=Math.floor(o.py/g.T)-6; for(;r<Math.floor(o.py/g.T)+8;r++) if(g.solid(c,r)&&!g.solid(c,r-1)&&!g.solid(c,r-2)&&!g.solid(c,r-3)) break; h.x=x-h.w/2; h.y=r*g.T-h.h; h.vx=0; h.vy=0; h.invuln=1e9; g.step(2); },{who,dx});
  const settle=(who,extra)=>E(a=>{ const g=window.__g,o=g.items().find(e=>e.who===a.who); for(let i=0;i<600&&o.lt<Math.ceil((o.line||'').length/1.5);i++) g.step(1); g.step(a.extra); return { name:g.G.lore&&g.G.lore.name, text:g.G.lore&&g.G.lore.text, fr:o.fr }; },{who,extra});
  // walking past Orren cuts his greeting short: next time he starts it over, rather than losing it
  await at('orren',-70); await E(()=>window.__g.step(20)); await at('orren',900); await E(()=>window.__g.step(5));
  let s=await E(()=>{ const o=window.__g.items().find(e=>e.who==='orren'); return { met:!!window.__g.G.met.orren, first:o.first }; });
  ok(s.met&&s.first,'walked past Orren mid-greeting: he has met him, but his greeting is still owed',s);
  await at('orren',-70); s=await settle('orren',20);
  ok(/^One moment\..*where they stood\.$/.test(s.text)&&s.name==='Orren, the Rememberer','back again: Orren gives his whole greeting, with no word about the ticket',s.text.slice(-60));
  s=await E(()=>{ const g=window.__g,o=g.items().find(e=>e.who==='orren'); g.step(200); return { name:g.G.lore.name, text:g.G.lore.text, first:o.first }; });
  ok(s.name==='Orren, the Rememberer'&&/where they stood\.$/.test(s.text)&&s.first===false,'nobody answers him: the panel stays his, and the greeting counts as heard',s);
  await at('orren',900); await at('orren',-70); s=await E(()=>window.__g.G.lore.text);
  ok(s==='Ah. The reader.'||s==='Read anything new?','after that, coming back gets a short hello',s);
  // Nell and Rue greet him as the one who fell from the sky
  await at('nell',-70); s=await settle('nell',10); ok(/cradle full of fire.*I mended you\.$/.test(s.text),'Nell: he came down through the roof and she mended him',s.text.slice(0,50));
  s=await E(()=>{ const g=window.__g; g.act('down',true); g.step(2); g.act('down',false); g.step(3); return g.G.lore.text; });
  ok(/^Your fists were cracked through/.test(s),'her first line after that is how she set his fists with heartstone',s.slice(0,50));
  await at('rue',-70); s=await settle('rue',10); ok(/You fell out of the sky, you know\./.test(s.text),'Rue: you fell out of the sky',s.text.slice(0,60));
  // the first stone, hint and all, fits on screen
  s=await E(()=>{ const g=window.__g,h=g.hero,st=g.items().find(e=>e.type==='lore'&&/rescue bells were hung/.test(e.text)); h.x=st.px-h.w/2; h.y=st.py-h.h; h.vx=h.vy=0; g.step(30); return { lore:g.G.lore&&g.G.lore.text.slice(0,40) }; });
  ok(/^The rescue bells/.test(s.lore||''),'the first stone reads the new words',s);
  // none of the words left behind: no Veilwright, no lattice of singing crystal on any stone or camp line
  s=await E(()=>{ const g=window.__g,bad=[]; g.items().filter(e=>e.type==='lore').forEach(e=>{ if(/lattice|Veilwright|oathbound|Tuning/.test(e.text)) bad.push(e.text.slice(0,40)); }); Object.values(g.NPC_LORE).forEach(L=>L.forEach(q=>{ if(/lattice|Tuning|never lose another/i.test(q[1])) bad.push(q[1].slice(0,40)); })); return bad; });
  ok(s.length===0,'no stone or camp line still speaks of the lattice, Veilwrights, the oathbound or the Tuning',s);
  s=await E(()=>JSON.stringify(window.__g.NPC_LORE)); ok(!/Vesper'|'Vesper|There was a drawing|somebody won something/i.test(s),'Vesper says nothing in level 1: no line of his anywhere in the camp');
  // the ending, step by step
  const win=async(n,name)=>{ await E(a=>{ const g=window.__g; g.G.mode='win'; g.G.winT=a-1; g.step(1); },n); };
  await drawn(); await win(470); d=await drawn();
  const v1=d.find(t=>/^"Ves\? If this reaches you/.test(t)), v2=d.find(t=>/^"Please disregard the previous message/.test(t));
  ok(v1&&v2,'the tag plays both lines, the plea and the cold reply',{v1,v2});
  await win(600+330); d=await drawn();
  ok(d.includes('SOMEONE KNOWS HIS NAME')&&!d.some(t=>/third bird|calls him Ves|knows he should/.test(t)),'the tally is headed SOMEONE KNOWS HIS NAME, with nothing retold beneath it');
  // a save from the older telling: the camp greets him afresh
  await E(()=>{ window.__man=false; localStorage.setItem('vesper-deep-v1', JSON.stringify({v:1, way:'hollow', met:{nell:1,orren:1,rue:1}, heard:{nell:[0,1,2]}, time:50})); });
  await p.reload(); await p.waitForTimeout(1800); await p.keyboard.press('Enter'); await p.waitForTimeout(900);
  s=await E(()=>({ mode:window.__g.G.mode, met:window.__g.G.met, heard:window.__g.G.heard, sel:window.__g.titleSel }));
  ok(s.mode==='play'&&Object.keys(s.met).length===0&&Object.keys(s.heard).length===0,'a save made before the new words: CONTINUE resumes, and the camp meets him again from their first line',s);
  await E(()=>window.__g.writeSave()); s=await E(()=>JSON.parse(localStorage.getItem('vesper-deep-v1')).tale);
  ok(s===2,'saves made now carry the telling they were made under',s);
  // a press during the tag skips to the tally; nothing is taken in until the tally is all up
  await E(()=>{ const g=window.__g; g.G.mode='win'; g.G.winT=120; });
  await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
  s=await E(()=>({ mode:window.__g.G.mode, w:window.__g.G.winT }));
  ok(s.mode==='win'&&s.w>=600&&s.w<700,'Enter during the tag skips to the tally, and does not leave the ending',s);
  await p.keyboard.press('Enter'); await p.waitForTimeout(100); s=await E(()=>window.__g.G.mode);
  ok(s==='win','a second press straight after is not taken while the tally is still coming up',s);
  await E(()=>{ window.__g.G.winT=905; }); await p.waitForTimeout(100); await p.keyboard.press('Enter'); await p.waitForTimeout(150);
  s=await E(()=>window.__g.G.mode); ok(s==='play','once it is all up, Enter goes back to exploring',s);
  ok(errs.length===0,'no console errors',errs.slice(0,3));
  console.log(fail?'FAILED '+fail+' of '+(pass+fail):'ALL PASS '+pass); await b.close(); process.exit(fail?1:0);
})();
