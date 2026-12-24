// Escáner: lectura, veredicto, apuntar, tachar, despensa y fallos de red (todo simulado). Uso: npm test
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '../www'), cap = process.env.CAP, REAL = process.env.REAL;
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : q.url.split('?')[0]); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': mime[path.extname(f)] }); r.end(fs.readFileSync(f)); });
const N = (k, p, c, a, f) => ({ 'energy-kcal_100g': k, proteins_100g: p, carbohydrates_100g: c, sugars_100g: a, fat_100g: f });
const BASE = {
  8410000000016: { product_name_es: 'Leche semidesnatada', brands: 'Marca', quantity: '1 l', product_quantity: 1000, product_quantity_unit: 'ml', serving_quantity: 250, nutriments: N(46, 3.2, 4.8, 4.8, 1.6), allergens_tags: ['en:milk'], traces_tags: [], ingredients_text_es: 'Leche semidesnatada de vaca', ingredients_tags: ['en:semi-skimmed-milk', 'en:dairy', 'en:milk'] },
  8410000000023: { product_name_es: 'Galletas de avena', quantity: '200 g', product_quantity: '200', nutriments: N(460, 7, 62, 20, 19), allergens_tags: ['en:gluten'], traces_tags: ['en:nuts'], ingredients_text_es: 'Copos de avena, azúcar, jarabe de glucosa y fructosa, aceite. Puede contener cacahuetes.', ingredients_tags: ['en:oat', 'en:sugar'] },
  8410000000030: { product_name_es: 'Pan <b>raro</b>', nutriments: { 'energy-kj_100g': 1000 }, ingredients_tags: [] },
  8410000000047: { product_name_es: 'Crema de cacahuete', quantity: '500 g', product_quantity: 500, product_quantity_unit: 'g', nutriments: N(103, 26, 12, 5, 50), allergens_tags: ['en:peanuts'], ingredients_text_es: 'Cacahuetes 100 %', ingredients_tags: ['en:peanut'] }
};
(async () => {
  await new Promise((k) => srv.listen(0, k)); const b = await chromium.launch(), errs = [];
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'es-ES', reducedMotion: 'reduce' })).newPage(); p.setDefaultTimeout(5000); p.on('pageerror', (e) => errs.push(e.message));
  let corta = false; const urls = [];
  await p.route('https://world.openfoodfacts.org/**', (r) => { urls.push(r.request().url()); if (corta) return r.abort(); const c = r.request().url().match(/product\/(\d+)/)[1], d = BASE[c]; return r.fulfill({ status: d ? 200 : 404, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: JSON.stringify(d ? { status: 1, product: d } : { status: 0 }) }); });
  await p.addInitScript(() => { if (localStorage.getItem('target-v1')) return; localStorage.setItem('onb-v1', '1'); localStorage.setItem('target-v1', JSON.stringify({ kcal: 2400, prot: 125, gym: [1, 0, 1, 0, 1, 1, 0], goal: 'gain', auto: true, avoid: [] })); });
  await p.goto('http://localhost:' + srv.address().port + '/'); await p.waitForTimeout(400);
  const foto = async (n) => { if (cap) { await p.waitForTimeout(500); await p.screenshot({ path: cap + '/sc-' + n + '.png' }); } }, hoja = () => p.innerText('#sheet-body');
  const dv = (s) => s + (10 - s.split('').reverse().reduce((a, n, i) => a + n * (i % 2 ? 1 : 3), 0) % 10) % 10; for (const c of Object.keys(BASE)) assert.equal(dv(c.slice(0, 12)), c);
  // A mano, desde Comida extra
  await p.evaluate(() => openExtra(todayIdx, null)); await p.click('#x-scan'); assert.ok(/funciona en la app del móvil/.test(await hoja()));
  await p.fill('#sc-code', '8410000000017'); await p.click('[data-sc=buscar]'); assert.equal(urls.length, 0, 'consulta un código mal escrito');
  await p.fill('#sc-code', '8410000000016'); await p.press('#sc-code', 'Enter'); await p.waitForSelector('#sc-g'); assert.equal(await p.inputValue('#sc-g'), '250'); assert.ok(/115 kcal · 8 g/.test(await p.innerText('#sc-tot'))); await foto('leche');
  await p.fill('#sc-g', '0'); await p.click('[data-sc=comer]'); assert.ok(await p.isVisible('#sc-g')); await p.click('[data-sg="100"]'); await p.click('[data-sc=comer]');
  assert.deepEqual(await p.evaluate(() => extras[todayIdx]), [{ n: 'Leche semidesnatada (100 ml)', k: 46, p: 3 }]); assert.ok(!/semi|avoid|2400/.test(urls.join())); await p.waitForTimeout(300);
  // Compra: tachar, casa y lista
  await p.evaluate(() => { setTab('compra'); plan[0][0] = Object.values(DISHES).find((m) => needsOf(m.id).some((n) => n[0] === 'leche')).id; pantry = {}; checked.delete('leche'); renderList(); });
  await p.click('#super-btn'); await p.click('#super-scan'); await p.waitForTimeout(100); await foto('mano'); await p.click('[data-c="8410000000016"]'); await foto('compra'); await p.click('[data-sc=tachar]'); assert.ok(await p.evaluate(() => checked.has('leche'))); assert.equal(await p.getAttribute('#super [data-skey=leche]', 'aria-checked'), 'true'); await p.waitForTimeout(300);
  await p.click('#super-scan'); await p.click('[data-c="8410000000016"]'); assert.equal(await p.locator('[data-sc=tachar]').count(), 0); await p.click('[data-sc=casa]'); assert.equal(await p.evaluate(() => pantry.leche), 1000); await p.waitForTimeout(300); await p.click('#super-close');
  await p.click('#scan-btn'); await p.fill('#sc-code', '8410000000023'); await p.click('[data-sc=buscar]'); await p.waitForSelector('#sc-g'); assert.equal(await p.locator('.sc-j').count(), 0, 'sin nada que evitar no hay veredicto'); assert.equal(await p.locator('[data-sc=casa]').count(), 0, 'galletas de avena no son avena');
  await p.click('[data-sc=lista]'); assert.ok(await p.evaluate(() => extras_shop.some((x) => x.n === 'Galletas de avena'))); await p.waitForTimeout(300);
  // Veredicto
  const v = (avoid, code, diet, tolera) => p.evaluate(([a, c, d, t]) => { settings.avoid = a; settings.diet = d || 'todo'; settings.tolera = t || []; return juzga(scanDb[c]); }, [avoid, code, diet, tolera]);
  let j = await v(['fructosa'], '8410000000023'); assert.deepEqual(j.no, ['fructosa o fruta']); assert.ok(/azúcar/.test(j.ojo.join())); await p.evaluate(() => fichaScan('8410000000023')); assert.ok(/No es para ti/.test(await hoja())); await foto('fructosa');
  j = await v(['frutos'], '8410000000023'); assert.deepEqual(j.no, []); assert.ok(/trazas de frutos secos/.test(j.ojo.join())); j = await v(['lact'], '8410000000016'); assert.equal(j.no.length, 1); j = await v([], '8410000000016', 'vegan'); assert.ok(j.no.includes('lácteos'));
  j = await v(['gluten'], '8410000000016'); assert.deepEqual(j, { no: [], ojo: [], falta: false }); await p.evaluate(() => fichaScan('8410000000016')); assert.ok(/compruébalo en la etiqueta/.test(await hoja()));
  // Datos flojos: kJ, sin ingredientes, HTML en el nombre y números que no cuadran
  await p.evaluate(() => buscaCodigo('8410000000030')); await p.waitForSelector('.sc-n'); assert.equal(await p.evaluate(() => scanDb['8410000000030'].k), 239); assert.ok(/No tengo sus ingredientes/.test(await hoja())); assert.equal(await p.locator('#r-title b').count(), 0);
  await p.evaluate(() => buscaCodigo('8410000000047')); await p.waitForFunction(() => /no me cuadran/.test(document.querySelector('#sheet-body').innerText)); assert.equal(await p.evaluate(() => ingredienteDe(scanDb['8410000000047'])), 'cacahuete');
  // No está: se copia la etiqueta y se recuerda. Sin red, lo guardado sigue saliendo
  await p.evaluate(() => buscaCodigo('8410000000054')); await p.waitForSelector('#sd-n'); await p.click('[data-sc=datos]'); assert.ok(await p.isVisible('#sd-n')); await p.fill('#sd-n', 'Queso del pueblo'); await p.fill('#sd-k', '390,4'); await p.fill('#sd-p', '25'); await p.click('[data-sc=datos]'); assert.ok(/Queso del pueblo/.test(await hoja()));
  corta = true; await p.evaluate(() => buscaCodigo('8410000000061')); await p.waitForSelector('#sd-n'); assert.ok(/No he podido conectar/.test(await hoja())); await p.reload(); await p.waitForTimeout(400); const u = urls.length; await p.evaluate(() => buscaCodigo('8410000000054')); assert.ok(/390/.test(await hoja())); assert.equal(urls.length, u);
  // En el móvil: cámara, cancelar y permiso negado
  corta = false; const cam = (r) => p.evaluate(async (r) => { Native.on = true; Native.scan = async () => r; openScan('compra', todayIdx); await new Promise((k) => setTimeout(k, 150)); return document.querySelector('#sheet-body').innerText; }, r);
  assert.ok(/Leche semi/.test(await cam({ code: '8410000000016' }))); assert.ok(/no es de un producto/.test(await cam({ code: 'https://web.es' }))); assert.ok(/ajustes del móvil/.test(await cam({ error: 'permiso' }))); assert.ok(/Abrir la cámara/.test(await cam({ error: 'cancelado' }))); await foto('camara');
  if (REAL) console.log(await p.evaluate((l) => { settings.avoid = ['fructosa', 'gluten']; settings.tolera = []; return l.map((o) => { const x = leeProducto(o), j = juzga(x); return [x.n.slice(0, 34), x.k, x.ml ? 'ml' : 'g', ingredienteDe(x) || '-', raro(x) ? 'RARO' : '', 'NO:' + j.no, 'OJO:' + j.ojo.map((s) => s.slice(0, 22)), j.falta ? 'falta' : ''].join(' | '); }).join('\n'); }, JSON.parse(fs.readFileSync(REAL)).products));
  assert.deepEqual(errs, []); console.log('ESCÁNER OK'); await b.close(); srv.close();
})().catch((e) => { console.log('FALLO', e.stack); process.exit(1); });
