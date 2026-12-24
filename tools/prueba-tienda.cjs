// Compra asistida: búsquedas, avanzar, volver, saltar y recordar. No entra en la web real. Uso: npm test
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '../www'), cap = process.env.CAP;
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : q.url.split('?')[0]); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': mime[path.extname(f)] }); r.end(fs.readFileSync(f)); });
(async () => {
  await new Promise((k) => srv.listen(0, k)); const b = await chromium.launch({ proxy: { server: 'http://127.0.0.1:9', bypass: 'localhost' } }), errs = [], fuera = [];
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'es-ES', reducedMotion: 'reduce' }), p = await c.newPage(); p.setDefaultTimeout(5000); p.on('pageerror', (e) => errs.push(e.message));
  await c.route('https://**', (r) => { fuera.push(r.request().url()); return r.abort(); });
  // Se apunta qué enlace se abriría, sin salir a la web real
  await p.addInitScript(() => { window.abre = []; addEventListener('click', (e) => { const a = e.target.closest('a[target=_blank]'); if (a) { window.abre.push(a.href); e.preventDefault(); } }, true); });
  await p.addInitScript(() => { if (localStorage.getItem('target-v1')) return; localStorage.setItem('onb-v1', '1'); localStorage.setItem('target-v1', JSON.stringify({ kcal: 2700, prot: 125, gym: [1, 0, 1, 0, 1, 1, 0], goal: 'gain', auto: true, avoid: [] })); });
  await p.goto('http://localhost:' + srv.address().port + '/'); await p.waitForTimeout(400); const foto = async (n) => { if (cap) { await p.waitForTimeout(500); await p.screenshot({ path: cap + '/td-' + n + '.png' }); } };
  // Todos los ingredientes de la app tienen una búsqueda limpia
  const q = await p.evaluate(() => { const ids = [...new Set(ITEMS.map((x) => x[0]))]; return ids.map((k) => [k, TQ[k] || (PNAMES[k] || '').toLowerCase()]); }); assert.deepEqual(q.filter((x) => !x[1] || /\d/.test(x[1])), []);
  assert.deepEqual(await p.evaluate(() => ['200 g de queso de cabra', '2 cucharadas de vinagre', 'kétchup', '1 lata de tomate (400 g)', 'Medio pimiento'].map(tdLimpia)), ['queso de cabra', 'vinagre', 'kétchup', 'tomate', 'pimiento']);
  await p.evaluate(() => { addShopItem('Kétchup & mostaza', ''); renderList(); setTab('compra'); }); const total = await p.evaluate(() => tdPendientes().length); assert.ok(total > 15); await foto('0');
  await p.click('#tienda-btn'); assert.equal(await p.locator('[data-tden]').count(), 0); await foto('1'); await p.click('[data-td=empezar]'); assert.equal(fuera.length, 0, 'abre la tienda sin que se toque');
  const x0 = await p.evaluate(() => ({ ...td.l[0], url: tdUrl(td.l[0]) })); assert.equal(await p.innerText('#r-title'), x0.txt); await foto('2');
  await p.click('a[data-tdopen]'); assert.deepEqual(await p.evaluate(() => window.abre), [x0.url]); assert.ok(/^https:\/\/tienda\.mercadona\.es\/search-results\?query=[^&]+$/.test(x0.url)); await p.waitForTimeout(400);
  assert.ok(await p.evaluate(() => document.querySelector('[data-td=ok]').classList.contains('primary'))); await p.click('[data-td=ok]'); assert.ok(await p.evaluate((k) => checked.has(k), x0.k)); assert.ok(/^2 de/.test(await p.innerText('.td-pr')));
  await p.click('[data-td=atras]'); assert.ok(!(await p.evaluate((k) => checked.has(k), x0.k))); await p.click('[data-td=saltar]');
  // Recordar un nombre o un producto exacto; un enlace de otro sitio no vale
  const pon = async (v) => { if (!(await p.isVisible('#td-q'))) await p.click('[data-td=editar]'); await p.fill('#td-q', v); await p.click('.td-ed [type=submit]'); }, href = () => p.getAttribute('a[data-tdopen]', 'href');
  await pon('integral & eco'); assert.ok((await href()).endsWith('query=integral%20%26%20eco')); await foto('3'); await pon('https://malo.es/product/1/x'); assert.ok((await href()).includes('integral')); await pon('javascript:alert(1)'); assert.ok((await href()).startsWith('https://tienda.mercadona.es/'));
  await pon('https://tienda.mercadona.es/product/12345/macarron-plato?utm=x'); assert.equal(await href(), 'https://tienda.mercadona.es/product/12345/macarron-plato'); await p.reload(); await p.waitForTimeout(300);
  await p.evaluate(() => setTab('compra')); await p.click('#tienda-btn'); await p.click('[data-td=empezar]'); await p.click('[data-td=saltar]'); assert.ok((await href()).includes('/product/12345')); await p.click('[data-td=editar]'); await p.click('[data-td=olvida]'); assert.ok((await href()).includes('query='));
  // Hasta el final
  const n = await p.evaluate(() => td.l.length); for (let i = 1; i < n; i++) await p.click('[data-td=ok]'); assert.ok(/Te has saltado/.test(await p.innerText('#sheet-body'))); await foto('4'); await p.click('[data-td=otra]'); assert.equal(await p.evaluate(() => td.l.length), 1); await p.click('[data-td=ok]'); assert.ok(/Lista completa/.test(await p.innerText('#sheet-body')));
  assert.equal(await p.evaluate(() => tdPendientes().length), 0); await p.click('#close'); await p.waitForTimeout(300); await p.click('#tienda-btn'); assert.ok(/No te falta nada/.test(await p.innerText('#toast-area')));
  // En el móvil: dentro de la app o con la app de la tienda
  const mov = await p.evaluate(async () => { checked.clear(); saveChecked(); updateList(); const u = []; Native.on = true; Native.web = async (x) => { u.push(x); return true; }; openTienda(); const seg = document.querySelectorAll('[data-tden]').length; document.querySelector('[data-td=empezar]').click(); document.querySelector('a[data-tdopen]').click(); return { u, seg }; }); assert.equal(mov.seg, 2); assert.equal(mov.u.length, 1); assert.ok(mov.u[0].includes('search-results'));
  const w = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); assert.ok(w <= 0); assert.deepEqual(fuera, []);
  assert.deepEqual(errs, []); console.log('TIENDA OK'); await b.close(); srv.close();
})().catch((e) => { console.log('FALLO', e.stack); process.exit(1); });
