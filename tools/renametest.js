// A game and touch settings saved under the old name ("The Hollow Choir") carry over to the new keys, once.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 960, height: 540 } });
  const errs = []; let pass = 0, fail = 0; const ok = (m, v) => { if(v) pass++; else { fail++; console.log('FAIL', m); } };
  const url = 'file://' + __dirname + '/../debug.html';
  let p = await c.newPage(); p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if(m.type() === 'error') errs.push(m.text()); });
  await p.goto(url); await p.waitForTimeout(800);
  ok('page title is Vesper Deep', await p.title() === 'Vesper Deep');
  await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  // play a little so there is a real save, then move it back under the old names
  // free one of the Tuned: the game saves at the killing blow
  await p.evaluate(() => { const g = window.__g; g.killEnemy(g.enemies.find(e => g.painted(e) && !e.dying)); });
  await p.waitForTimeout(300);
  const sv = await p.evaluate(() => localStorage.getItem('vesper-deep-v1'));
  ok('a save exists under the new key, with one person freed', !!sv && Object.keys(JSON.parse(sv).freed).length === 1);
  ok('nothing is written under the old key', await p.evaluate(() => localStorage.getItem('hollow-choir-v1')) === null);
  await p.evaluate(s => { localStorage.clear(); localStorage.setItem('hollow-choir-v1', s); localStorage.setItem('hollow-choir-touch', JSON.stringify({ op: 0.7, scale: 1.2, fixed: true, snap: true, buzz: false })); }, sv || '{}');
  await p.close();
  p = await c.newPage(); p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if(m.type() === 'error') errs.push(m.text()); });
  await p.goto(url); await p.waitForTimeout(1500); await p.screenshot({ path: (process.argv[2] || __dirname) + '/r_title.png' });
  const st = await p.evaluate(() => ({ n: localStorage.getItem('vesper-deep-v1'), o: localStorage.getItem('hollow-choir-v1'), tn: localStorage.getItem('vesper-deep-touch'), to: localStorage.getItem('hollow-choir-touch'), ts: window.__g.touch.TS }));
  ok('old save moved to the new key', st.n === sv && st.o === null);
  ok('old touch settings moved to the new key', !!st.tn && st.to === null);
  ok('touch settings were read from the moved copy', st.ts.fixed === true && Math.abs(st.ts.op - 0.7) < 1e-9 && st.ts.buzz === false);
  await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  ok('the carried-over game still has its freed person', await p.evaluate(() => window.__g.G.freedN) === 1);
  await p.close();
  // a newer save under the new key is never overwritten by a leftover old one
  p = await c.newPage(); await p.goto(url); await p.waitForTimeout(500);
  const current = JSON.stringify({ v:1, way:'hollow', morrow:1 });
  const legacy = JSON.stringify({ v:1, way:'hollow', morrow:0 });
  await p.evaluate(([current, legacy]) => { localStorage.setItem('vesper-deep-v1', current); localStorage.setItem('hollow-choir-v1', legacy); }, [current, legacy]);
  await p.close(); p = await c.newPage(); p.on('pageerror', e => errs.push(String(e))); await p.goto(url); await p.waitForTimeout(500);
  const st2 = await p.evaluate(() => ({ n: localStorage.getItem('vesper-deep-v1'), o: localStorage.getItem('hollow-choir-v1') }));
  ok('an existing current save takes precedence without deleting its older copy', st2.n === current && st2.o === legacy);
  ok('no console errors', errs.length === 0); if(errs.length) console.log(errs);
  console.log(fail ? 'FAILED ' + fail : 'ALL PASS ' + pass);
  await b.close(); process.exit(fail ? 1 : 0);
})();
