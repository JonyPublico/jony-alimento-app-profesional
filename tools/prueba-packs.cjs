// Semanas hechas: cada pack cumple lo que promete, respeta a la persona y se puede deshacer. Uso: npm test
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '../www'), cap = process.env.CAP;
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : q.url.split('?')[0]); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': mime[path.extname(f)] }); r.end(fs.readFileSync(f)); });
(async () => {
  await new Promise((k) => srv.listen(0, k)); const b = await chromium.launch(), errs = [];
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'es-ES', reducedMotion: 'reduce' }), p = await c.newPage(); p.setDefaultTimeout(5000); p.on('pageerror', (e) => errs.push(e.message));
  await p.clock.setFixedTime(new Date('2026-06-17T10:00:00')); // miércoles
  await p.addInitScript(() => { if (localStorage.getItem('target-v1')) return; localStorage.setItem('onb-v1', '1'); localStorage.setItem('target-v1', JSON.stringify({ kcal: 2700, prot: 125, gym: [1, 0, 1, 0, 1, 1, 0], goal: 'gain', auto: true, avoid: [] })); });
  await p.goto('http://localhost:' + srv.address().port + '/'); await p.waitForTimeout(400);
  const mide = (cfg) => p.evaluate((cfg) => {
    Object.assign(settings, { diet: 'todo', avoid: [], nope: [], kcal: 2700, prot: 125, goal: 'gain', maxMin: 0 }, cfg); const o = {};
    const normal = pkDatos(generatePlan(plan)); o._normal = normal;
    packsHay().forEach((pk) => { const t = performance.now(), pl = pkMejor(pk), ms = Math.round(performance.now() - t), d = pkDatos(pl), mains = pl.flatMap((r) => [r[1], r[3]]);
      o[pk.id] = { ...d, ms, mal: pl.flat().filter((id) => isAvoided(DISHES[DISHES[id].base || id])), dist: new Set(mains.map((x) => x.replace('L:', ''))).size, max: Math.max(...mains.filter((x) => !/^L:/.test(x)).map((x) => minsOf(DISHES[x]))), igual: pl.filter((r) => r[1].replace('L:', '') === r[3].replace('L:', '')).length, huerf: JSON.stringify(sinHuerfanas(pl, 0)) !== JSON.stringify(pl), carne: pl.flat().filter((x) => flagsOf(DISHES[DISHES[x].base || x]).includes('carne')).length }; });
    return o; }, cfg);
  const casos = { normal: {}, vegano: { diet: 'vegan', prot: 110, kcal: 2300, goal: 'keep' }, veget: { diet: 'veget' }, fructosa: { avoid: ['fructosa', 'fructanos'], kcal: 2000, prot: 110, goal: 'lose' }, gluten: { avoid: ['gluten', 'lact'] }, rapido: { maxMin: 15 } };
  for (const [n, cfg] of Object.entries(casos)) {
    const r = await mide(cfg), kc = cfg.kcal || 2700, pr = cfg.prot || 125; console.log(n, Object.entries(r).map(([k, x]) => k + ' ' + Math.round(x.eu) + '€ ' + x.mins + 'm ' + x.k + 'k ' + x.p + 'p' + (x.dist ? ' ' + x.dist + 'pl ' + x.ms + 'ms' : '')).join(' | '));
    for (const [k, x] of Object.entries(r)) { if (k === '_normal') continue; const q = n + '/' + k; assert.deepEqual(x.mal, [], q); assert.equal(x.igual, 0, q + ' repite el mismo día'); assert.equal(x.huerf, false, q); assert.ok(Math.abs(x.k / kc - 1) < 0.1 || x.k >= r._normal.k * 0.95, q + ' kcal ' + x.k); assert.ok(x.p >= pr * 0.88, q + ' prot ' + x.p); assert.ok(x.ms < 4000, q + ' lento'); }
    if (r.examenes) { assert.ok(r.examenes.max <= 25); assert.ok(r.examenes.mins < r._normal.mins * 0.7, n + ' exámenes no ahorra tiempo'); } if (r.volumen) assert.ok(r.volumen.max <= 20); if (r.barata) assert.ok(r.barata.eu < r._normal.eu, n + ' barata no es más barata'); if (r.verde) assert.equal(r.verde.carne, 0);
    if (n === 'normal') assert.equal(Object.keys(r).length, 8);
  }
  const ini = await p.evaluate(() => { Object.assign(settings, { diet: 'todo', avoid: [], kcal: 2700, prot: 125, goal: 'gain', maxMin: 0 }); const o = [pkDatos(sinFuera(plan))]; for (let n = 0; n < 5; n++) o.push(pkDatos(pkMejor(PACKS[0]))); return o.map((x) => [Math.round(x.eu), x.k, x.p]); });
  console.log('menú inicial y barata x5', JSON.stringify(ini)); assert.ok(ini.slice(1).every((x) => x[0] <= ini[0][0]), 'barata más cara que el menú inicial');
  // En pantalla: miércoles, con cosas hechas y una cena fuera el viernes
  await p.evaluate(() => { Object.assign(settings, { diet: 'todo', avoid: [], kcal: 2700, prot: 125, goal: 'gain', maxMin: 0 }); doneSet = new Set(['0-1', '2-0']); ponFuera(4, 3, 1); refreshAll(); });
  const antes = await p.evaluate(() => ({ plan: JSON.stringify(plan), done: [...doneSet].join() })); await p.locator('#packs').scrollIntoViewIfNeeded(); if (cap) { await p.waitForTimeout(500); await p.screenshot({ path: cap + '/pk-1.png' }); }
  await p.click('[data-pack=barata]'); assert.equal(await p.getAttribute('[data-pkde="2"]', 'aria-pressed'), 'true'); assert.equal(await p.locator('.pk-dias .no').count(), 2); if (cap) { await p.waitForTimeout(500); await p.screenshot({ path: cap + '/pk-2.png' }); }
  const uno = await p.evaluate(() => JSON.stringify(pkVista.pl)); await p.click('[data-pkotra]'); assert.notEqual(await p.evaluate(() => JSON.stringify(pkVista.pl)), uno); assert.equal(await p.evaluate(() => JSON.stringify(plan)), antes.plan, 'mirar no cambia nada');
  await p.click('[data-pkok]'); const q = await p.evaluate((a) => { const v = JSON.parse(a); return { pasado: JSON.stringify(plan.slice(0, 2)) === JSON.stringify(v.slice(0, 2)), hecho: plan[2][0] === v[2][0], fuera: plan[4][3], done: [...doneSet].join(), lista: visibleIds.length, ok: JSON.stringify(sinHuerfanas(plan, 2)) === JSON.stringify(plan), x2: document.querySelectorAll('.x2').length }; }, antes.plan);
  assert.ok(q.pasado && q.hecho && q.ok); assert.ok(/^F:/.test(q.fuera)); assert.equal(q.done, antes.done); assert.ok(q.lista > 10); assert.ok(q.x2 >= 1, 'no avisa de cocinar doble');
  await p.evaluate(() => { for (const s of [1, 3]) if (sobraPara(2, s).length) { openRecipe(plan[2][s], null, 2, s); return; } }); assert.ok(/Cocina el doble/.test(await p.innerText('#sheet-body'))); if (cap) { await p.waitForTimeout(500); await p.locator('.pk-x2').scrollIntoViewIfNeeded(); await p.screenshot({ path: cap + '/pk-3.png' }); } await p.evaluate(() => closeSheet()); await p.waitForTimeout(300);
  await p.click('#undo'); assert.deepEqual(await p.evaluate(() => ({ plan: JSON.stringify(plan), done: [...doneSet].join() })), antes); await p.reload(); await p.waitForTimeout(300); assert.equal(await p.evaluate(() => JSON.stringify(plan)), antes.plan);
  await p.click('[data-pack=mundo]'); await p.click('[data-pkde="0"]'); assert.equal(await p.locator('.pk-dias .no').count(), 0); await p.click('[data-pkok]'); await p.waitForTimeout(300); assert.ok(await p.evaluate(() => conTag(DISHES[plan[0][1]], 'mundo') || PK_MUNDO.includes(plan[0][1])));
  assert.deepEqual(errs, []); console.log('PACKS OK'); await b.close(); srv.close();
})().catch((e) => { console.log('FALLO', e.stack); process.exit(1); });
