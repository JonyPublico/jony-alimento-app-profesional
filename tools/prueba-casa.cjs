// Lo que tengo en casa: apuntar, descontar de la lista, gastar al comer, guardar la compra y qué cocinar. Uso: npm test
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '../www'), cap = process.env.CAP;
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : q.url.split('?')[0]); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': mime[path.extname(f)] }); r.end(fs.readFileSync(f)); });
(async () => {
  await new Promise((k) => srv.listen(0, k)); const b = await chromium.launch(), errs = [];
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' })).newPage(); p.setDefaultTimeout(6000); p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript(() => { if (localStorage.getItem('target-v1')) return; localStorage.setItem('onb-v1', '1'); localStorage.setItem('target-v1', JSON.stringify({ name: 'Ana', kcal: 1900, prot: 95, gym: [0, 0, 0, 0, 0, 0, 0], goal: 'keep', auto: true, avoid: [] })); });
  const url = 'http://localhost:' + srv.address().port + '/', foto = async (n) => { if (cap) { await p.waitForTimeout(350); await p.screenshot({ path: cap + '/ca-' + n + '.png' }); } };
  await p.goto(url); await p.waitForTimeout(400);
  // Vacío: se ofrece, y desde ahí se añade tocando
  await p.evaluate(() => { plan = plan.map(() => ['yogur-nueces-f', 'arroz-pollo-verduras', 'yogur-nueces-f', 'lentejas-estofadas']); portions = {}; savePlan(); refreshAll(); setTab('compra'); });
  await foto(1); const total0 = await p.evaluate(() => [visibleIds.length, Object.values(costs).reduce((a, x) => a + x, 0)]);
  await p.click('#pantry-btn'); assert.equal(await p.getAttribute('[data-ct=mas]', 'aria-pressed'), 'true'); await foto(2);
  await p.click('#casa-b'); assert.ok(await p.evaluate(() => pantry.aceite === 1 && pantry.ajo === 1));
  await p.fill('#casa-q', 'lent'); await p.click('[data-casa=lentejas]'); assert.equal(await p.evaluate(() => pantry.lentejas === PRICE.lentejas.size), true);
  await p.fill('#casa-q', 'zzz'); assert.ok(/No encuentro/.test(await p.innerText('#casa-g'))); await p.fill('#casa-q', '');
  for (const id of ['arroz', 'huevos', 'patatas', 'chorizo', 'atun']) await p.click('[data-casa=' + id + ']');
  await p.click('[data-casa=atun]'); assert.equal(await p.evaluate(() => pantry.atun), 0); await p.click('[data-casa=atun]');
  await p.click('[data-ct=tengo]'); await foto(3);
  // Cantidades a mano, con botones y a cero con deshacer
  const paso = await p.evaluate(() => pasoCasa('arroz')); await p.click('.casa-r[data-id=arroz] [data-cq="1"]'); assert.equal(await p.evaluate(() => pantry.arroz), 1000 + paso);
  await p.fill('[data-pn=huevos]', '1'); await p.locator('[data-pn=huevos]').blur(); assert.equal(await p.evaluate(() => pantry.huevos), 1);
  await p.click('.casa-r[data-id=huevos] [data-cq="-1"]'); assert.equal(await p.locator('.casa-r[data-id=huevos]').count(), 0); await p.click('#toast-area button'); assert.equal(await p.evaluate(() => pantry.huevos), 1);
  await p.click('[data-exp-add=huevos]'); const manana = await p.evaluate(() => isoDate(new Date(Date.now() + 864e5))); await p.fill('[data-exp=huevos]', manana); await p.locator('[data-exp=huevos]').blur(); assert.ok(/Caduca mañana/.test(await p.innerText('.casa-r[data-id=huevos]'))); assert.equal(await p.locator('.casa-r').first().getAttribute('data-id'), 'huevos');
  // Qué cocino: lo que dice que tienes, lo tienes
  await p.evaluate(() => { Object.assign(pantry, { huevos: 12, zanahoria: 500, cebolla: 4, pan: 2, tomates: 6 }); guardaCasa(); }); await p.click('[data-ct=cocinar]'); await foto(4);
  const c = await p.evaluate(() => ['main', 'light'].map((k) => cocinables(k).map((x) => ({ id: x.m.id, f: x.falta.length, ok: needsOf(x.m.id).filter((n) => BASICO.indexOf(n[0]) < 0 && PRICE[n[0]] && (siNo(n[0]) ? !pantry[n[0]] : (pantry[n[0]] || 0) < n[1] * SC() * 0.8)).length === x.falta.length })))); console.log('cocinables', c.map((l) => l.filter((x) => !x.f).length + '/' + l.length)); assert.ok(c[0].length > 5 && c[0].some((x) => !x.f)); c.flat().forEach((x) => assert.ok(x.ok, x.id));
  await p.locator('[data-cr]').first().click(); assert.ok(/todo en casa/.test(await p.innerText('.casa-n'))); await foto(5); await p.click('#casa-volver'); assert.equal(await p.getAttribute('[data-ct=cocinar]', 'aria-pressed'), 'true'); await p.locator('[data-ca2]').first().click(); assert.ok(await p.locator('[data-addto]').count() > 5); await p.click('#close'); await p.waitForTimeout(80);
  // Lista: lo que hay no se pide, y comer no vuelve a pedirlo
  const lista = () => p.evaluate(() => { renderList(); return JSON.stringify([visibleIds, netNeed(computeNeed(plan, portions).need).lentejas > 0]); });
  await p.evaluate(() => { pantry = { arroz: 5000, lentejas: 5000 }; expiry = {}; savePantry(); refreshAll(); }); const l0 = await lista(); assert.ok(!/"arroz"|"lentejas"/.test(l0)); await foto(6);
  const come = (k) => p.evaluate((x) => { setTab('menu'); selDay = +x[0]; renderMenu(); document.querySelector('#menu .check[data-d="' + x[0] + '"][data-s="' + x[2] + '"]').click(); }, k);
  const u = await p.evaluate(() => usoDe('0-1').arroz); assert.ok(u > 20); await come('0-1'); assert.ok(Math.abs(await p.evaluate(() => pantry.arroz) - (5000 - u)) < 0.02); assert.equal(await lista(), l0);
  await come('0-1'); assert.equal(await p.evaluate(() => pantry.arroz), 5000); await come('0-1'); await come('0-3');
  await p.reload(); await p.waitForTimeout(400); assert.ok(Math.abs(await p.evaluate(() => pantry.arroz) - (5000 - u)) < 0.02, 'recargar no descuenta otra vez'); assert.equal(await lista(), l0);
  // Justo lo de la semana: comerse un plato no hace que la lista pida más
  await p.evaluate(() => { doneSet = new Set(); saveDone(); pantry = { arroz: computeNeed(plan, portions).need.arroz }; savePantry(); }); for (const k of ['0-1', '1-1', '2-1']) await come(k); assert.ok(!/"arroz"/.test(await lista()), 'no vuelve a pedir lo comido');
  await p.evaluate(() => generateWeek()); assert.ok(await p.evaluate(() => pantry.arroz > 0 && pantry.arroz < 7 * 200), 'generar no devuelve lo comido');
  // Guardar la compra: pasa a casa, desaparece de la lista, cuenta en el gasto y se puede deshacer
  await p.evaluate(() => { pantry = {}; gasto.eu = 0; doneSet = new Set(); plan = plan.map(() => ['yogur-nueces-f', 'arroz-pollo-verduras', 'yogur-nueces-f', 'lentejas-estofadas']); savePlan(); savePantry(); saveDone(); refreshAll(); setTab('compra'); });
  const eu = () => p.evaluate(() => Math.round(Object.values(costs).reduce((a, x) => a + x, 0) * 100)); const e0 = await eu(); assert.equal(e0, Math.round(total0[1] * 100));
  await p.evaluate(() => ['arroz', 'lentejas', 'chorizo'].forEach((k) => document.querySelector('#list input[data-key="' + k + '"]').click())); await come('0-1'); await p.evaluate(() => setTab('compra')); await foto(7); await p.click('#casa-save');
  const g = await p.evaluate(() => [pantry.arroz, pantry.chorizo, [...checked], visibleIds.indexOf('arroz'), ahorroCasa]); assert.ok(Math.abs(g[0] - (Math.ceil(7 * u / 1000 - 1e-9) * 1000 - u)) < 0.02, 'arroz ' + g[0]); assert.ok(g[1] > 0); assert.deepEqual(g[2], []); assert.equal(g[3], -1); assert.ok(g[4] < 0.01, 'no llama ahorro a lo recién pagado'); assert.equal(await eu(), e0);
  await p.click('#toast-area button'); assert.deepEqual(await p.evaluate(() => [pantry.arroz || 0, checked.size, gasto.eu]), [0, 3, 0]);
  assert.ok(await p.evaluate(() => { const h = enCasa(); return h.arroz > 0 && h.chorizo > 0; }), 'lo marcado también se puede cocinar');
  // Semana nueva: aprovecha lo de casa y respeta calorías; al cambiar de semana se olvidan los frescos
  const w = await p.evaluate(() => { checked.clear(); doneSet = new Set(); saveDone(); const f = () => { let n = 0; for (let i = 0; i < 12; i++) { const pl = generatePlan(plan); n += pl.flatMap((r) => [r[1], r[3]]).filter((id) => needsOf(id).some((x) => ['calabaza', 'bacalao', 'sepia'].includes(x[0]))).length; } return n; }; pantry = {}; const a = f(); pantry = { calabaza: 2000, bacalao: 800, sepia: 800 }; expiry = { sepia: isoDate(new Date()) }; const b = f(); generateWeek(); const k = Math.round([0, 1, 2, 3, 4, 5, 6].reduce((s, j) => s + dayKcal(j), 0) / 7); pantry.lechuga = 1; gasto.w = '2020-01-06'; cuadraCasa(); return { a, b, k, l: pantry.lechuga }; }); console.log(JSON.stringify(w)); assert.ok(w.b > w.a * 1.5); assert.ok(Math.abs(w.k / 1900 - 1) < 0.09); assert.equal(w.l, undefined);
  // Dieta: no ofrece carne a quien no la come. Copia de seguridad
  assert.ok(await p.evaluate(() => { settings.diet = 'vegan'; const l = casaProductos(); settings.diet = 'todo'; return !l.some((x) => ['pechuga', 'huevos', 'leche', 'atun'].includes(x)) && l.includes('lentejas') && BACKUP_KEYS.includes('gasto-v1'); }));
  await p.evaluate(() => { plan = plan.map(() => ['yogur-nueces-f', 'arroz-pollo-verduras', 'yogur-nueces-f', 'lentejas-estofadas']); pantry = { arroz: 800, huevos: 12, patatas: 2000, lentejas: 800, chorizo: 200, atun: 6, tomates: 6, cebolla: 4, aceite: 1 }; expiry = {}; savePantry(); renderList(); setTab('comodin'); }); assert.ok(/plato/.test(await p.innerText('#casa-rec'))); await foto(8);
  if (cap) { await p.evaluate(() => { document.documentElement.dataset.theme = 'dark'; }); await p.click('#casa-que'); await foto(9); await p.click('[data-ct=tengo]'); await foto(10); await p.click('[data-ct=mas]'); await foto(11); }
  await p.setViewportSize({ width: 320, height: 640 }); if (!cap) await p.click('#casa-que'); for (const t of ['tengo', 'mas', 'cocinar']) { await p.click('[data-ct=' + t + ']'); assert.ok(await p.evaluate(() => { const s = document.querySelector('#sheet-body'); return s.scrollWidth <= s.clientWidth + 1; }), 'se sale ' + t); }
  assert.deepEqual(errs, []); console.log('CASA OK'); await b.close(); srv.close();
})().catch((e) => { console.log('FALLO', e.stack); process.exit(1); });
