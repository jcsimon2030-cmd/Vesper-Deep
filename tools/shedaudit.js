// Frees every painted enemy where it stands in the level, once from each side, and reports any armored body that goes down, any plate that
// comes down onto the ground or does not come apart in the air, and any person who lies down, slides or does not leave: node tools/shedaudit.js
const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport:{width:1280,height:720}, deviceScaleFactor:1 })).newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.stack.slice(0,300))); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  let bad=0, plates=0, worst=0, runs=0, slowest=0, deepest=0, lastBlown=0, least=1e9, nearest=1e9, farthest=0; const hows={};
  for(const side of [1,-1]){
    await p.goto('file://'+__dirname+'/../debug.html'); await p.evaluate(()=>localStorage.clear()); await p.reload(); await p.waitForTimeout(1800); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
    await p.evaluate(()=>{ window.__man = true; window.__g.morrow.mode = 'off'; window.__g.hero.invuln = 1e9; window.__g.step(30); });
    const sids = await p.evaluate(()=>{ const g=window.__g; return g.enemies.filter(e=>g.painted(e)).map(e=>e.sid); });
    for(const sid of sids){
      const r = await p.evaluate(([sid,side])=>{ const g=window.__g, h=g.hero, T=g.T, e=g.enemies.find(o=>o.sid===sid);
        if(!e||e.dead||e.dying) return { skip:1 };
        g.enemies.forEach(o=>{ if(o!==e&&!o.dying){ o.cool=999; o.rest=900; } });
        const hx=e.x-side*120, hy=e.y+e.h-h.h; h.x=hx; h.y=hy; h.vx=h.vy=0; h.invuln=1e9; e.guard=false;
        const kind=e.type+(e.big?' big':''), at=[Math.round(e.x/T),Math.round(e.y/T)], ex=e.x+e.w/2, ey=e.y+e.h;
        const DOWN={tender:[0,10,11],courier:[0,1,2],warden:[0,1]}, FELL={slime:[9,11],spitter:[10,11],sentinel:[9,11]}[e.type];
        g.hitEnemy(e,99,'heavy',h.x); const out=[], t0=performance.now(); let gone=-1, mine=null, flew=0, deep=0, ticks=0, blown=-1, how='', went=0, slid=0, lf=-1, lx=0, touch=0, low=1e9, lay=0, fell=0, drop=0, lost=0;
        for(let t=0;t<900;t++){ g.step(1); ticks++; h.invuln=1e9; h.x=hx; h.y=hy; h.vx=h.vy=0;
          if(g.enemies.indexOf(e)<0&&!e.dead){ out.push({ why:'the level was rebuilt under the test at tick '+t }); break; }
          if(t===140&&!e.dead){ out.push({ why:'not freed by tick 140: e.t '+e.t+' dying '+!!e.dying+' hp '+e.hp+' state '+e.state }); break; }
          if(e.dying&&!e.dead&&FELL.indexOf(e.fi)>=0) fell++;
          if(e.plates&&!mine) mine=e.plates.slice();
          if(mine&&mine.some(q=>q.st===1&&!q.done)) flew=t;
          if(mine) mine.forEach(q=>{ if(q.st!==1||q.done) return;
            if(q.y0==null){ q.y0=q.y; }
            if(g.solid(Math.floor(q.x/T),Math.floor(q.y/T))){ q.inRock=(q.inRock||0)+1; deep=Math.max(deep,q.inRock); }
            // on the ground: its lower edge at a floor while it is coming down. And how near the ground any falling one ever gets.
            if(q.py!=null&&q.y>q.py+0.01){ if(g.floor(q.x,q.y+q.r+2)) touch++; for(let d=0;d<40;d+=2) if(g.floor(q.x,q.y+q.r+d)){ low=Math.min(low,d); break; } }
            q.py=q.y; drop=Math.max(drop,q.y-q.y0);
            if(g.dust.shards.indexOf(q)<0) lost++; });
          const f=g.dust.freed[0]; if(f&&f.s===3){ if(f.fr===lf&&f.x!==lx) slid++; lf=f.fr; lx=f.x; }   // moved while one walk drawing was held: a sliding foot
          if(f&&DOWN[f.name].indexOf(f.fr)>=0) lay++;
          if(f&&f.out&&!how){ how=f.s===4?'stood':f.stop?'stopped':'walking'; } if(f) went=f.go;
          if(e.dead&&gone<0&&!g.dust.freed.length) gone=t;
          if(mine&&blown<0&&mine.every(q=>q.done)) blown=t;
          if(gone>=0&&blown>=0&&!g.dust.grains.length) break; }
        return { kind, at, n: mine?mine.length:0, flew, gone, blown, how, went:Math.round(went), slid, grains:g.dust.grains.length, out, deep, touch, low, lay, fell, drop:Math.round(drop), lost, ms:Math.round(performance.now()-t0), ticks }; }, [sid,side]);
      if(process.argv[2]==='-v') console.log(sid, r.kind, 'side', side, JSON.stringify({n:r.n,blown:r.blown,gone:r.gone,how:r.how,went:r.went,slid:r.slid,touch:r.touch,low:r.low,drop:r.drop,deep:r.deep,ms:r.ms,ticks:r.ticks}));
      if(r.skip) continue; runs++; plates+=r.n; deepest=Math.max(deepest,r.deep); worst=Math.max(worst,r.flew); slowest=Math.max(slowest,r.gone); lastBlown=Math.max(lastBlown,r.blown); nearest=Math.min(nearest,r.low); farthest=Math.max(farthest,r.drop); hows[r.how]=(hows[r.how]||0)+1; if(r.how==='walking') least=Math.min(least,r.went);
      const probs=[]; if(!r.n) probs.push('no plates'); if(r.fell) probs.push('the armored body went down ('+r.fell+' ticks in a fallen drawing)'); if(r.lay) probs.push('the freed person was drawn lying or kneeling ('+r.lay+' ticks)'); if(r.touch) probs.push('a plate came down onto the ground '+r.touch+' times'); if(r.lost) probs.push('a plate vanished whole instead of coming apart'); if(r.deep>8) probs.push('a plate spent '+r.deep+' ticks inside rock'); if(r.gone<0) probs.push('person never left'); if(r.blown<0) probs.push('the armor never blew away'); if(r.blown>170) probs.push('the armor took until tick '+r.blown+' to go'); if(r.grains) probs.push(r.grains+' grains left in the air'); if(r.gone>470) probs.push('took '+r.gone+' ticks to leave'); if(r.slid) probs.push('a planted foot slid '+r.slid+' times'); if(r.how==='stopped') probs.push('walked into a wall or an edge and stopped there before going'); r.out.forEach(o=>probs.push(JSON.stringify(o)));
      if(probs.length){ bad++; console.log(sid, r.kind, 'tile', r.at.join(','), 'hero side', side, '\n   '+probs.join('\n   ')); }
    }
  }
  console.log(runs+' releases, '+plates+' plates; none may touch the ground: the nearest any falling plate came to a floor was '+(nearest>1e8?'more than 40':nearest)+' px, the farthest any fell '+farthest+' px, most ticks any spent inside rock '+deepest+', last plate gone by tick '+lastBlown+', last person gone by tick '+slowest+'; '+(hows.walking||0)+' walked off (shortest walk '+least+' px), '+(hows.stood||0)+' had nowhere to walk and went where they stood, '+(hows.stopped||0)+' stopped at a wall; problems in '+bad+', errs '+JSON.stringify(errs.slice(0,3)));
  console.log(bad||errs.length?'FAILED':'ALL PASS'); await b.close();
})();
