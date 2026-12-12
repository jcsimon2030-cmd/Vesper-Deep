// node tools/titletest.js [shots_dir]  — the title with a save: CONTINUE and NEW DESCENT by keyboard, mouse and touch; New descent always asks first
const { chromium } = require('playwright'); const out = process.argv[2] || __dirname;
(async()=>{
  const b = await chromium.launch(); const res = []; let fails = 0;
  const ok = (n, c, x) => { res.push((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? '  ' + x : '')); if(!c) fails++; };
  for(const phone of [false, true]){
    const ctx = await b.newContext(phone ? { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 200))); p.on('console', m => { if(m.type() === 'error') errs.push(m.text().slice(0, 200)); });
    const url = 'file://' + __dirname + '/../debug.html';
    const mode = () => p.evaluate(() => window.__g.G.mode), dlg = () => p.evaluate(() => document.getElementById('restart-confirm').open);
    const saved = () => p.evaluate(() => localStorage.getItem('vesper-deep-v1'));
    const tap = async (vx, vy) => { const r = await p.evaluate(() => { const r = document.getElementById('game').getBoundingClientRect(); return [r.left, r.top, r.width]; }); const k = r[2] / 960, x = r[0] + vx * k, y = r[1] + vy * k; if(phone) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); };
    const tag = phone ? 'phone: ' : 'desktop: ';
    // make a save: start fresh, walk right a while
    await p.goto(url); await p.waitForTimeout(1500);
    if(phone) await p.touchscreen.tap(300, 100); else await p.keyboard.press('Enter');
    await p.waitForTimeout(800); await p.evaluate(() => { const h = window.__g.hero; h.x += 600; }); await p.waitForTimeout(600);
    await p.evaluate(() => window.__g.writeSave && window.__g.writeSave());
    ok(tag + 'a save exists', !!(await saved()));
    const before = await saved();
    await p.reload(); await p.waitForTimeout(1800);
    const cx = await p.evaluate(() => window.__g.titleCX !== undefined ? window.__g.titleCX : null);
    await p.screenshot({ path: out + '/title_' + (phone ? 'phone' : 'desk') + '.png' });
    ok(tag + 'title with a save', (await mode()) === 'title');
    // a tap on empty art does nothing
    await tap(150, 300); await p.waitForTimeout(200); ok(tag + 'a tap on the art away from the choices does nothing', (await mode()) === 'title' && !(await dlg()));
    // NEW DESCENT asks; Keep progress keeps it
    const C = cx == null ? 330 : cx;
    await tap(C + 96, 459); await p.waitForTimeout(250); ok(tag + 'NEW DESCENT opens the confirmation', await dlg());
    ok(tag + 'Keep progress has focus', await p.evaluate(() => document.activeElement && document.activeElement.id) === 'keep-save');
    await p.screenshot({ path: out + '/title_dialog_' + (phone ? 'phone' : 'desk') + '.png' });
    if(phone) { const r = await p.evaluate(() => { const r = document.getElementById('keep-save').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await p.touchscreen.tap(r[0], r[1]); } else await p.keyboard.press('Enter');
    await p.waitForTimeout(250); ok(tag + 'Keep progress: back on the title, save untouched', !(await dlg()) && (await mode()) === 'title' && (await saved()) === before);
    if(!phone){
      await p.keyboard.press('ArrowRight'); await p.waitForTimeout(100); ok(tag + 'right arrow lights NEW DESCENT', await p.evaluate(() => window.__g.titleSel) === 1);
      await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(100); ok(tag + 'left arrow lights CONTINUE', await p.evaluate(() => window.__g.titleSel) === 0);
      await p.keyboard.press('ArrowRight'); await p.keyboard.press('Enter'); await p.waitForTimeout(250); ok(tag + 'Enter on NEW DESCENT asks too', await dlg());
      await p.keyboard.press('Escape'); await p.waitForTimeout(250); ok(tag + 'Escape closes it', !(await dlg()) && (await mode()) === 'title' && (await saved()) === before);
    }
    // CONTINUE resumes where the save is
    await tap(C - 96, 459); await p.waitForTimeout(400); ok(tag + 'CONTINUE resumes the saved run', (await mode()) === 'play' && (await saved()) === before);
    // and erase from the title: reload, NEW DESCENT, Erase
    await p.reload(); await p.waitForTimeout(1800); await tap(C + 96, 459); await p.waitForTimeout(250);
    const er = await p.evaluate(() => { const r = document.getElementById('erase-save').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    if(phone) await p.touchscreen.tap(er[0], er[1]); else await p.mouse.click(er[0], er[1]);
    await p.waitForTimeout(400); const fresh = await p.evaluate(() => [window.__g.G.mode, Math.round(window.__g.hero.x)]);
    ok(tag + 'Erase starts a fresh run from the start', fresh[0] === 'play' && (await saved()) !== before, JSON.stringify(fresh));
    ok(tag + 'no console errors', errs.length === 0, JSON.stringify(errs.slice(0, 3)));
    await ctx.close();
  }
  console.log(res.join('\n')); console.log(fails ? 'FAILED ' + fails : 'ALL PASS', res.length); await b.close();
})();
