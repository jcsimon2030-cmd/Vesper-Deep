// Build first: python3 tools/build.py. Run: node --test tools/save_safety_test.mjs
// Needs jsdom (or its absolute path in VESPER_JSDOM). Uses the actual release bundle,
// keyboard/pointer events and localStorage; canvas and native dialog behavior are stubbed.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
const {JSDOM, VirtualConsole} = createRequire(import.meta.url)(process.env.VESPER_JSDOM || 'jsdom');
const KEY = 'vesper-deep-v1', LEGACY = 'hollow-choir-v1';
const finished = JSON.stringify({v:1, way:'hollow', veil:true, bossDead:true, won:true, freed:{tuned:1}, birds:{bird:1}, morrow:1, elixirs:{sample:1}, spent:3, time:500});
const original = readFileSync(new URL('../dist/Vesper_Deep.html', import.meta.url), 'utf8');
const hook = '\nwindow.safety = {G, winReady: WIN_READY, get hero(){return hero}, writeSave, reachExit(){var e=items.find(x=>x.type==="exit");hero.x=e.px-hero.w/2;hero.y=e.py-hero.h;itemsTick();}}; render = function(){};\n';
const html = original.replace(/\}\)\(\);\s*<\/script>\s*<\/body>/, hook + '})();\n</script>\n</body>');
assert.notEqual(html, original);
// A new descent now opens on the radio scene before play (src/78_scenes.js): either means the run has started.
const descending = G => G.mode === 'play' || (G.mode === 'scene' && G.scene && G.scene.id === 'radio');
function open({save = finished, legacy = null, block = '', mobile = false} = {}){
  let denied = block, raf = null, time = 1000, domErrors = [];
  const out = new VirtualConsole(); out.on('jsdomError', e => domErrors.push(e.message));
  const dom = new JSDOM(html, {
    url: 'https://vesper.test/', runScripts: 'dangerously', pretendToBeVisual:true, virtualConsole:out,
    beforeParse(w){
      if(save != null) w.localStorage.setItem(KEY, save);
      if(legacy != null) w.localStorage.setItem(LEGACY, legacy);
      for(const [method, op] of [['getItem','read'],['setItem','write'],['removeItem','remove']]){
        const real = w.Storage.prototype[method];
        w.Storage.prototype[method] = function(key, ...args){
          if((key === KEY && denied === op) || (key === LEGACY && op === 'remove' && denied === 'legacy-remove')) throw new w.DOMException('Test storage denied', 'QuotaExceededError');
          return real.call(this, key, ...args);
        };
      }
      const gradient = {addColorStop(){}};
      const canvasContext = new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,measureText:()=>({width:10})},{get:(o,k)=>o[k]??(()=>{})});
      w.HTMLCanvasElement.prototype.getContext = () => canvasContext;
      w.requestAnimationFrame = fn => { raf = fn; return 1; };
      w.HTMLDialogElement.prototype.showModal = function(){this.open=true;};
      w.HTMLDialogElement.prototype.close = function(){this.open=false;this.dispatchEvent(new w.Event('close'));};
      if(mobile){
        Object.defineProperty(w.navigator,'maxTouchPoints',{value:5});
        w.matchMedia = () => ({matches:true});
      }
    }
  });
  const w=dom.window, doc=w.document, safety=w.safety;
  assert.equal(domErrors.length,0,domErrors.join('; ')); assert.ok(safety);
  const el = id => doc.getElementById(id);
  const frame = (n=1) => {for(let j=0;j<n;j++){time+=17;assert.ok(raf);raf(time);}};
  function key(code){
    const event = new w.KeyboardEvent('keydown',{code,bubbles:true,cancelable:true});
    const target=doc.activeElement||doc.body; target.dispatchEvent(event);
    target.dispatchEvent(new w.KeyboardEvent('keyup',{code,bubbles:true,cancelable:true}));
    // JSDOM doesn't implement native dialog Escape behavior.
    if(code==='Escape' && el('restart-confirm').open && !event.defaultPrevented) el('restart-confirm').close();
    frame();
  }
  function tap(node){node.dispatchEvent(new w.MouseEvent('pointerdown',{bubbles:true,cancelable:true}));frame();}
  function click(id){el(id).click();frame();}
  const saved=()=>w.localStorage.getItem(KEY);
  function victory(){safety.G.mode='win';safety.G.winT=safety.winReady+10;frame();}
  return {w,doc,safety,key,tap,click,frame,saved,victory,el,allow(op=''){denied=op;},close(){w.close();}};
}

test('fresh title starts without erasing or requiring a dialog',()=>{const g=open({save:null});try{
  g.frame(45);g.key('Enter');assert.ok(descending(g.safety.G));assert.equal(g.saved(),null);
}finally{g.close();}});

for(const mode of ['title','pause','win']){
  test(mode + ' restart starts with Keep progress focused and repeated R does not erase',()=>{const g=open();try{
    if(mode==='win')g.victory();
    if(mode==='pause'){g.frame(45);g.key('Enter');g.key('KeyP');}
    g.key('KeyR');assert.equal(g.el('restart-confirm').open,true);assert.equal(g.doc.activeElement.id,'keep-save');
    g.key('KeyR');g.frame(200);assert.equal(g.saved(),finished);
    g.click('keep-save');assert.equal(g.el('restart-confirm').open,false);assert.equal(g.saved(),finished);assert.equal(g.safety.G.mode,mode);
  }finally{g.close();}});
}

test('Escape cancels after victory; Enter then keeps exploring',()=>{const g=open();try{
  g.victory();g.key('KeyR');g.key('Escape');assert.equal(g.el('restart-confirm').open,false);
  g.key('Enter');assert.equal(g.safety.G.mode,'play');assert.equal(g.saved(),finished);
}finally{g.close();}});

test('the real exit trigger records victory and reloading with reset open preserves it',()=>{const g=open({save:JSON.stringify({...JSON.parse(finished),won:false})});try{
  g.frame(45);g.key('Enter');g.safety.reachExit();
  assert.equal(g.safety.G.mode,'win');assert.equal(JSON.parse(g.saved()).won,true);
  g.frame(g.safety.winReady+5);g.key('KeyR');assert.equal(g.el('restart-confirm').open,true);
  const reload=open({save:g.saved()});try{
    assert.equal(reload.el('restart-confirm').open,false);assert.equal(reload.safety.G.won,true);
  }finally{reload.close();}
}finally{g.close();}});

test('touch gear → Begin anew shares the same safe confirmation',()=>{const g=open({mobile:true});try{
  g.victory();g.tap(g.doc.querySelector('.tic'));
  const action=Array.from(g.doc.querySelectorAll('#tpanel .tseg div')).find(n=>n.textContent==='Begin anew');
  assert.ok(action);g.tap(action);assert.equal(g.el('restart-confirm').open,true);assert.equal(g.saved(),finished);
  const tapButton=new g.w.Event('touchstart',{bubbles:true,cancelable:true});
  g.el('keep-save').dispatchEvent(tapButton);assert.equal(tapButton.defaultPrevented,false);
  g.click('keep-save');assert.equal(g.saved(),finished);assert.equal(g.safety.G.mode,'win');
  g.tap(action);g.click('erase-save');assert.equal(g.saved(),null);assert.ok(descending(g.safety.G));assert.equal(g.safety.G.won,false);
}finally{g.close();}});

test('failed erase stays in victory and preserves the saved run',()=>{const g=open({block:'remove'});try{
  g.victory();g.key('KeyR');g.click('erase-save');assert.equal(g.el('reset-error').hidden,false);
  assert.equal(g.el('restart-confirm').open,true);assert.equal(g.safety.G.mode,'win');assert.equal(g.saved(),finished);
  g.allow();g.click('erase-save');assert.equal(g.saved(),null);assert.ok(descending(g.safety.G));assert.equal(g.safety.G.won,false);
}finally{g.close();}});

test('a failed write retains old bytes; retry restores exact victories, rescues and upgrades',()=>{const g=open({block:'write'});try{
  const state=g.safety.G;state.freed.second=1;state.birds.next=1;state.time=550;state.spent=4;
  assert.equal(g.safety.writeSave(),false);g.frame();
  assert.equal(g.el('save-notice').hidden,false);assert.equal(g.saved(),finished);
  g.click('retry-save');assert.equal(g.saved(),finished);assert.equal(g.el('save-notice').hidden,false);
  g.allow();g.click('retry-save');assert.equal(g.el('save-notice').hidden,true);
  const after=JSON.parse(g.saved());assert.equal(after.won,true);assert.equal(after.spent,4);assert.equal(after.time,550);
  assert.equal(after.freed.second,1);assert.equal(after.birds.next,1);assert.equal(after.veil,true);assert.equal(after.elixirs.sample,1);
  const reload=open({save:g.saved()});try{
    assert.equal(reload.safety.G.won,true);assert.equal(reload.safety.G.bossDead,true);
    assert.equal(reload.safety.G.freed.second,1);assert.equal(reload.safety.G.birds.next,1);assert.equal(reload.safety.hero.veil,true);
    reload.frame(45);reload.key('Enter');assert.equal(reload.safety.G.mode,'play');
  }finally{reload.close();}
}finally{g.close();}});

test('the title waits when storage cannot be read and reloads the saved run on retry',()=>{const g=open({block:'read'});try{
  g.frame(45);g.key('Enter');assert.equal(g.safety.G.mode,'title');assert.equal(g.safety.writeSave(),false);
  assert.equal(g.el('save-notice').hidden,false);g.allow();assert.equal(g.saved(),finished);g.click('retry-save');
  assert.equal(g.el('save-notice').hidden,true);assert.equal(g.safety.G.won,true);assert.equal(g.saved(),finished);
}finally{g.close();}});

test('an unrecognized save is not silently overwritten',()=>{const raw='not-json';const g=open({save:raw});try{
  g.frame(45);g.key('Enter');assert.equal(g.safety.G.mode,'title');assert.equal(g.safety.writeSave(),false);assert.equal(g.saved(),raw);
}finally{g.close();}});

test('an existing v1 save and an interrupted legacy migration still load',()=>{const old=JSON.stringify({v:1,way:'hollow',veil:true,elixirs:{sample:1}});
  const before=open({save:old});try{assert.equal(before.safety.hero.veil,true);}finally{before.close();}
  const legacy=open({save:null,legacy:old,block:'write'});try{
    assert.equal(legacy.safety.hero.veil,true);assert.equal(legacy.w.localStorage.getItem(LEGACY),old);
  }finally{legacy.close();}
});

test('corrupt current save preserves a valid older copy and blocks overwriting either',()=>{
  const g=open({save:'broken current',legacy:finished});try{
    g.frame(45);g.key('Enter');assert.equal(g.safety.G.mode,'title');assert.equal(g.safety.writeSave(),false);
    assert.equal(g.el('save-notice').hidden,false);g.click('retry-save');
    assert.equal(g.saved(),'broken current');assert.equal(g.w.localStorage.getItem(LEGACY),finished);
  }finally{g.close();}
});

test('wrongly typed v1 fields show the recovery message instead of crashing boot',()=>{
  for(const bad of [{cracks:'bad'}, {shards:{a:1}}, {ex:'1001'}, {maps:1}]){
    const raw=JSON.stringify({...JSON.parse(finished),...bad});const g=open({save:raw,legacy:finished});try{
      g.frame(45);g.key('Enter');assert.equal(g.safety.G.mode,'title');assert.equal(g.el('save-notice').hidden,false);
      assert.equal(g.safety.writeSave(),false);assert.equal(g.saved(),raw);assert.equal(g.w.localStorage.getItem(LEGACY),finished);
    }finally{g.close();}
  }
});

test('a valid legacy save migrates after restoration and an existing current save takes precedence',()=>{
  const migration=open({save:null,legacy:finished});try{
    assert.equal(migration.safety.G.won,true);assert.equal(migration.saved(),finished);assert.equal(migration.w.localStorage.getItem(LEGACY),null);
  }finally{migration.close();}
  const latest=JSON.stringify({v:1,way:'hollow',veil:false,morrow:0});
  const both=open({save:latest,legacy:finished});try{
    assert.equal(both.safety.G.won,false);assert.equal(both.saved(),latest);assert.equal(both.w.localStorage.getItem(LEGACY),finished);
  }finally{both.close();}
});

test('a refused two-slot reset leaves both copies and interrupted cleanup cannot revive a legacy save',()=>{
  const g=open({save:'broken current',legacy:finished,block:'write'});try{
    g.key('KeyR');g.click('erase-save');assert.equal(g.el('reset-error').hidden,false);
    assert.equal(g.saved(),'broken current');assert.equal(g.w.localStorage.getItem(LEGACY),finished);
    g.allow('legacy-remove');g.click('erase-save');assert.ok(descending(g.safety.G));
    const reload=open({save:g.saved(),legacy:g.w.localStorage.getItem(LEGACY)});try{
      reload.frame();assert.equal(reload.el('save-notice').hidden,true);assert.equal(reload.safety.G.won,false);
      assert.equal(reload.w.localStorage.getItem(LEGACY),finished);
    }finally{reload.close();}
  }finally{g.close();}
});
