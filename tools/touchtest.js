// node tools/touchtest.js [shots_dir]  — drives the touch layer with real multi-touch events and checks what the game sees
const { chromium } = require('playwright'); const out = process.argv[2] || __dirname;
(async()=>{
  const b = await chromium.launch(); const res = []; let fails = 0;
  const ok = (name, cond, extra) => { res.push((cond ? 'PASS ' : 'FAIL ') + name + (extra ? '  ' + extra : '')); if(!cond) fails++; };
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 300))); p.on('console', m => { if(m.type() === 'error') errs.push(m.text().slice(0, 200)); });
  await p.goto('file://' + __dirname + '/../debug.html'); await p.waitForTimeout(1800);
  const cdp = await ctx.newCDPSession(p);
  const T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: (pts || []).map(q => ({ id: q[0], x: q[1], y: q[2], radiusX: q[3] || 10, radiusY: q[3] || 10, force: 1 })) });
  const H = () => p.evaluate(() => { const h = window.__g.h, o = {}; for(const k in h) if(h[k]) o[k] = 1; return Object.keys(o).sort().join(','); });
  const S = () => p.evaluate(() => { const t = window.__g.touch; return { on: t.on, bx: t.stick.bx, by: t.stick.by, id: t.stick.id, geo: t.geo, TS: t.TS, drop: t.drop, mode: window.__g.G.mode, nptr: Object.keys(t.ptr).length }; });
  const wait = ms => p.waitForTimeout(ms);
  ok('controls show on a touch device before any touch', (await S()).on);
  await p.screenshot({ path: out + '/touch_title.png' });
  await T('touchStart', [[9, 422, 120]]); await T('touchEnd'); await wait(900);
  ok('a tap starts the game', (await S()).mode === 'play', (await S()).mode);
  await wait(1200);
  // ---- stick ----
  await T('touchStart', [[1, 150, 280]]); let s = await S();
  ok('stick spawns under the thumb', Math.abs(s.bx - 150) < 1 && Math.abs(s.by - 280) < 1 && await p.evaluate(() => document.getElementById('tstick').classList.contains('on')));
  ok('nothing held at rest', (await H()) === '', await H());
  await T('touchMove', [[1, 155, 280]]); ok('5 px sideways is inside the 15% dead zone', (await H()) === '', await H());
  await T('touchMove', [[1, 160, 280]]); ok('10 px sideways runs right', (await H()) === 'right', await H());
  await T('touchMove', [[1, 300, 280]]); s = await S(); ok('past 45 px the base follows the thumb', Math.abs(s.bx - 255) < 1.5, 'base x ' + s.bx.toFixed(1));
  await T('touchMove', [[1, 295, 280]]); ok('5 px back off the rim still runs right', (await H()) === 'right', await H());
  await T('touchMove', [[1, 300, 280]]); await wait(400); T('touchMove', [[1, 296, 280]]); await T('touchMove', [[1, 292, 280]]); ok('after resting on the rim, an 8 px flick back turns him left', (await H()) === 'left', await H());
  await T('touchMove', [[1, 240, 280]]); ok('keeps running left', (await H()) === 'left', await H());
  await T('touchEnd'); ok('lifting the thumb stops and hides the stick', (await H()) === '' && !(await p.evaluate(() => document.getElementById('tstick').classList.contains('on'))), await H());
  // slow pull back from the rim does not flip
  await T('touchStart', [[1, 150, 280]]); await T('touchMove', [[1, 260, 280]]); await wait(200);
  for(let x = 258; x >= 240; x -= 2){ await T('touchMove', [[1, x, 280]]); await wait(60); }
  ok('a slow pull back does not flip', (await H()) === 'right', await H()); await T('touchEnd');
  // angles
  await T('touchStart', [[1, 150, 280]]); await T('touchMove', [[1, 180, 260]]); ok('33 degrees: right only, no look-up', (await H()) === 'right', await H());
  await T('touchMove', [[1, 170, 250]]); ok('56 degrees: right and up', (await H()) === 'right,up', await H());
  await T('touchMove', [[1, 155, 240]]); ok('83 degrees: up only', (await H()) === 'up', await H());
  await T('touchMove', [[1, 195, 280]]); T('touchMove', [[1, 185, 250]]); await T('touchMove', [[1, 165, 237]]); ok('rolling round the rim from right to up is not a turn-around', (await H()).indexOf('left') < 0, await H());
  await T('touchMove', [[1, 150, 320]]); ok('straight down: down only', (await H()) === 'down', await H());
  await T('touchMove', [[1, 150, 290]]); ok('10 px down is not enough', (await H()) === '', await H());
  await T('touchEnd');
  // ---- buttons ----
  s = await S(); const g = s.geo, J = g.jump, A = g.attack, D = g.dash, F = g.focus;
  ok('ring sizes 70 / 60 / 54 / 48', J.r === 35 && A.r === 30 && D.r === 27 && F.r === 24, [J.r, A.r, D.r, F.r].join(' '));
  ok('strike sits left of jump, dash above jump, heal higher still', A.x < J.x - 60 && Math.abs(A.y - J.y) < 25 && D.y < J.y - 70 && F.y < D.y - 80, JSON.stringify([J, A, D, F].map(q => [Math.round(q.x), Math.round(q.y)])));
  await T('touchStart', [[1, 150, 280]]); await T('touchMove', [[1, 200, 280]]);
  await T('touchStart', [[1, 200, 280], [2, J.x, J.y]]); await T('touchStart', [[1, 200, 280], [2, J.x, J.y], [3, A.x, A.y]]);
  ok('move + jump + strike held together', (await H()) === 'attack,jump,right', await H());
  await p.screenshot({ path: out + '/touch_play.png' });
  await T('touchEnd', [[2, J.x, J.y]]); ok('lifting only the jump finger releases only jump', (await H()) === 'attack,right', await H());
  await T('touchEnd', [[1, 200, 280]]); ok('lifting the stick finger leaves strike held', (await H()) === 'attack', await H());
  await T('touchEnd', [[3, A.x, A.y]]); ok('all released', (await H()) === '' && (await S()).nptr === 0, await H());
  // roll one thumb across jump and strike
  await T('touchStart', [[2, J.x, J.y, 12]]); ok('thumb on jump', (await H()) === 'jump', await H());
  await T('touchMove', [[2, (J.x + A.x) / 2, (J.y + A.y) / 2, 12]]); ok('thumb between them presses both', (await H()) === 'attack,jump', await H());
  await T('touchMove', [[2, A.x, A.y, 12]]); ok('rolled onto strike: strike only', (await H()) === 'attack', await H());
  await T('touchMove', [[2, J.x, J.y, 12]]); ok('rolled back: jump only', (await H()) === 'jump', await H());
  await T('touchEnd');
  await T('touchStart', [[2, D.x, D.y, 12]]); await T('touchMove', [[2, F.x, F.y, 12]]); ok('sliding from dash onto heal does not heal', (await H()).indexOf('focus') < 0, await H()); await T('touchEnd');
  // forgiving touch ring
  // the eighth button: Morrow
  { const M = g.call, near = ['heavy', 'guard', 'burst', 'attack', 'dash', 'focus', 'jump'].map(n => [n, Math.hypot(g[n].x - M.x, g[n].y - M.y) - (g[n].r + M.r) * 1.2]).sort((a, b) => a[1] - b[1])[0];
    await T('touchStart', [[2, M.x, M.y]]); ok('the MORROW button sends her, and only her', (await H()) === 'call', await H()); await T('touchEnd'); ok('and lets go', (await H()) === '', await H());
    ok('its touch ring overlaps no other button\'s', near[1] >= 0, JSON.stringify(near)); }
  await T('touchStart', [[2, J.x - 40, J.y, 2]]); ok('5 px outside the jump ring still jumps (touch ring is 20% larger)', (await H()) === 'jump', await H()); await T('touchEnd');
  await T('touchStart', [[2, J.x + 20, J.y + 46, 2]]); ok('well outside the ring does nothing', (await H()) === '', await H()); await T('touchEnd');
  await T('touchStart', [[2, J.x, J.y]]); await T('touchCancel'); ok('a cancelled touch releases', (await H()) === '' && (await S()).nptr === 0, await H());
  await T('touchStart', [[2, J.x, J.y]]); ok('pressed button is marked on at once', await p.evaluate(() => [...document.querySelectorAll('.tbn')][0].classList.contains('on'))); await wait(400); ok('pressed button lights and shrinks to 92%', await p.evaluate(() => { const e = [...document.querySelectorAll('.tbn')][0], c = getComputedStyle(e); return e.classList.contains('on') && c.opacity === '1' && /matrix\(0\.92/.test(c.transform); })); await T('touchEnd', [[2, J.x, J.y]]); await wait(120);
  { const op = await p.evaluate(() => getComputedStyle([...document.querySelectorAll('.tbn')][0]).opacity); ok('idle buttons rest at 40% opacity', Math.abs(parseFloat(op) - 0.4) < 0.005, op); }
  ok('wrapper ignores touches, zones take them', await p.evaluate(() => getComputedStyle(document.getElementById('touch')).pointerEvents === 'none' && getComputedStyle(document.getElementById('tzone')).pointerEvents === 'auto' && getComputedStyle(document.querySelector('.tbn')).touchAction === 'none' && getComputedStyle(document.body).userSelect === 'none'));
  ok('stick zone is the left 45%', await p.evaluate(() => Math.abs(document.getElementById('tzone').getBoundingClientRect().width / innerWidth - 0.45) < 0.002));
  // ---- calibration panel ----
  const gear = await p.evaluate(() => { const r = [...document.querySelectorAll('.tic')][0].getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await T('touchStart', [[5, gear[0], gear[1]]]); await T('touchEnd'); await wait(150);
  s = await S(); ok('gear opens the panel and pauses', s.mode === 'pause' && await p.evaluate(() => document.getElementById('tpanel').classList.contains('open')));
  await p.screenshot({ path: out + '/touch_panel.png' });
  const tr = await p.evaluate(() => [...document.querySelectorAll('#tpanel .ttrack')].map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top + r.height / 2, r.width]; }));
  await T('touchStart', [[5, tr[1][0] + 5, tr[1][1]]]); await T('touchMove', [[5, tr[1][0] + tr[1][2], tr[1][1]]]); await T('touchEnd');
  await T('touchStart', [[5, tr[0][0] + tr[0][2] * 0.6, tr[0][1]]]); await T('touchEnd');
  s = await S(); ok('size slider reaches 140%', Math.abs(s.TS.scale - 1.4) < 0.011, 'scale ' + s.TS.scale); ok('opacity slider sets about 60%', Math.abs(s.TS.op - 0.6) < 0.03, 'op ' + s.TS.op);
  ok('buttons grew with the slider', Math.abs(s.geo.jump.r - 49) < 0.6, 'jump r ' + s.geo.jump.r);
  const seg = await p.evaluate(() => [...document.querySelectorAll('#tpanel .tseg div')].map(e => { const r = e.getBoundingClientRect(); return [e.textContent, r.left + r.width / 2, r.top + r.height / 2]; }));
  const tap = async name => { const q = seg.find(z => z[0] === name); await T('touchStart', [[5, q[1], q[2]]]); await T('touchEnd'); await wait(60); };
  await tap('Fixed pad'); s = await S(); ok('fixed pad selected', s.TS.fixed === true && await p.evaluate(() => document.getElementById('touch').classList.contains('fixed')));
  await p.screenshot({ path: out + '/touch_panel_fixed.png' });
  ok('settings saved', await p.evaluate(() => { try{ const v = JSON.parse(localStorage.getItem('vesper-deep-touch')); return v.fixed === true && Math.abs(v.scale - 1.4) < 0.011; }catch(e){ return 'storage unavailable'; } }) === true);
  await tap('Done'); s = await S(); ok('done closes the panel and resumes', s.mode === 'play' && !(await p.evaluate(() => document.getElementById('tpanel').classList.contains('open'))));
  // fixed pad: direction comes from its own centre and the base does not move
  const pad = await p.evaluate(() => { const r = document.getElementById('tstick').getBoundingClientRect(); return [r.left, r.top]; });
  await T('touchStart', [[1, pad[0] + 30, pad[1]]]); ok('fixed pad: right of centre runs right', (await H()) === 'right', await H());
  await T('touchMove', [[1, pad[0] - 30, pad[1]]]); ok('fixed pad: left of centre runs left', (await H()) === 'left', await H());
  const pad2 = await p.evaluate(() => { const r = document.getElementById('tstick').getBoundingClientRect(); return [r.left, r.top]; });
  ok('fixed pad stays put', Math.abs(pad2[0] - pad[0]) < 0.5 && Math.abs(pad2[1] - pad[1]) < 0.5); await T('touchEnd');
  await p.keyboard.press('ArrowRight'); ok('a key press puts the touch controls away', !(await S()).on);
  await T('touchStart', [[9, 422, 120]]); await T('touchEnd'); ok('a touch brings them back', (await S()).on);
  // reset for the next visitor of this profile
  await p.evaluate(() => localStorage.removeItem('vesper-deep-touch'));
  ok('no console errors', errs.length === 0, JSON.stringify(errs.slice(0, 3)));
  // portrait
  const c2 = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }); const p2 = await c2.newPage();
  await p2.goto('file://' + __dirname + '/../debug.html'); await p2.waitForTimeout(1500); await p2.touchscreen.tap(195, 100); await p2.waitForTimeout(1500); await p2.screenshot({ path: out + '/touch_portrait.png' });
  // turned sideways while the title hides the buttons: every button must still answer where it is drawn once play starts
  const c3 = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true }); const p3 = await c3.newPage(); const e3 = [];
  p3.on('pageerror', e => e3.push(String(e).slice(0, 200)));
  await p3.goto('file://' + __dirname + '/../debug.html'); await p3.waitForTimeout(1500);
  await p3.setViewportSize({ width: 844, height: 390 }); await p3.waitForTimeout(300);
  const cdp3 = await c3.newCDPSession(p3), T3 = (type, pts) => cdp3.send('Input.dispatchTouchEvent', { type, touchPoints: (pts || []).map(q => ({ id: q[0], x: q[1], y: q[2], radiusX: 6, radiusY: 6, force: 1 })) });
  await T3('touchStart', [[9, 422, 80]]); await T3('touchEnd'); await p3.waitForTimeout(1200);
  const dead = [];
  for(const [n, x, y] of await p3.evaluate(() => [...document.querySelectorAll('.tbn')].map(e => { const r = e.getBoundingClientRect(); return [e.tn, r.left + r.width / 2, r.top + r.height / 2]; }))){
    await T3('touchStart', [[2, x, y]]); const held = await p3.evaluate(n => !!window.__g.h[n], n); await T3('touchEnd'); await p3.waitForTimeout(40); if(!held) dead.push(n); }
  ok('turned sideways on the title: all nine buttons answer in play', (await p3.evaluate(() => window.__g.G.mode)) === 'play' && dead.length === 0 && e3.length === 0, 'dead: ' + dead.join(' ') + ' ' + JSON.stringify(e3));
  console.log(res.join('\n')); console.log(fails ? 'FAILED ' + fails : 'ALL PASS', res.length);
  await b.close();
})();
