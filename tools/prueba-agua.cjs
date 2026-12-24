// Agua: sube, celebra una sola vez al llegar a la meta, se puede deshacer y no repinta la entrada del menú. Uso: npm test
const { chromium } = require('playwright'); const path = require('path'), assert = require('assert');
(async () => {
  const b = await chromium.launch(), errs = [];
  const abre = async (reducedMotion) => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion }), p = await c.newPage(); p.setDefaultTimeout(5000); p.on('pageerror', (e) => errs.push(e.message));
    await p.goto('file://' + path.join(__dirname, '../www/index.html')); await p.evaluate(() => { localStorage.setItem('onb-v1', '1'); localStorage.setItem('target-v1', JSON.stringify({ kcal: 2700, prot: 125, gym: [1, 0, 1, 0, 1, 1, 0], goal: 'gain', auto: true, avoid: [] })); });
    await p.reload(); await p.evaluate(() => { water[dayISO(todayIdx)] = settings.water - 500; refreshAll(); }); await p.waitForTimeout(1300); return p;
  };
  const ok = (p) => p.evaluate(() => document.querySelector('.qt.agua').classList.contains('ok')), gotas = (p) => p.locator('.gota').count();
  const p = await abre('no-preference'); assert.equal(await p.innerText('.marca'), 'ealtum'); assert.ok(await p.evaluate(() => document.querySelector('.marca img').naturalWidth > 100));
  assert.ok(!(await p.evaluate(() => document.querySelector('#menu').classList.contains('anim'))), 'el menú parpadea con cada vaso');
  await p.click('.qt-p'); assert.ok(!(await ok(p))); assert.equal(await gotas(p), 0);
  await p.click('.qt-p'); assert.ok(await ok(p)); assert.ok(await gotas(p) > 10); assert.ok(/¡Hecho!/.test(await p.innerText('.qt.agua'))); assert.ok(/objetivo cumplido/.test(await p.getAttribute('.qt.agua .qt-o', 'aria-label'))); assert.ok(/Objetivo de agua/.test(await p.innerText('#toast-area')));
  await p.waitForTimeout(1900); assert.equal(await gotas(p), 0, 'quedan gotas'); await p.click('.qt-p'); assert.ok(await ok(p)); assert.equal(await gotas(p), 0, 'celebra dos veces');
  await p.click('.qt.agua .qt-o'); await p.waitForTimeout(400); assert.ok(await p.locator('.vaso.ok').count()); await p.click('[data-agua="-250"]'); assert.ok(await ok(p)); await p.click('[data-agua="-250"]'); assert.ok(!(await ok(p))); assert.equal(await p.locator('.vaso.ok').count(), 0); await p.click('[data-agua="500"]'); assert.ok(await ok(p)); assert.ok(await gotas(p) > 10);
  // Con «reducir movimiento», verde y aviso pero sin salpicar
  const q = await abre('reduce'); await q.click('.qt-p'); await q.click('.qt-p'); assert.ok(await ok(q)); assert.equal(await gotas(q), 0); assert.ok(/Objetivo de agua/.test(await q.innerText('#toast-area')));
  assert.deepEqual(errs, []); console.log('AGUA OK'); await b.close();
})().catch((e) => { console.log('FALLO', e.stack); process.exit(1); });
