// Dietas, gustos, tiempo, utensilios y fotos. Uso: npm test
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '../www'), cap = process.env.CAP;
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : q.url.split('?')[0]); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': mime[path.extname(f)] }); r.end(fs.readFileSync(f)); });
(async () => {
  await new Promise((k) => srv.listen(0, k)); const b = await chromium.launch(), errs = [];
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })).newPage(); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:' + srv.address().port + '/'); await p.waitForTimeout(500);
  const nx = () => p.click('#o-next'); await nx(); await p.click('[data-ov=gain]'); await nx(); await p.fill('#o-age', '28'); await p.fill('#o-cm', '178'); await p.fill('#o-kg', '72'); await nx(); await nx();
  await p.click('[data-ov=vegan]'); await nx(); assert.equal(await p.locator('[data-oa=lact],[data-oa=huevo],[data-on="atun"]').count(), 0, 'pregunta por algo que un vegano ya no come'); await nx();
  const picks = await p.$$eval('.picks button', (l) => l.map((x) => x.dataset.ol)); assert.equal(picks.length, 12); assert.ok(await p.evaluate((l) => l.every((k) => isVegan(DISHES[k])), picks), 'enseña platos no veganos');
  await p.click('.picks button'); await nx(); await p.click('[data-ov="25"]'); await nx(); assert.ok(/B12/.test(await p.innerText('#onb'))); if (cap) await p.screenshot({ path: cap + '/v1-plan.png', fullPage: true });
  await nx(); await p.waitForTimeout(600); if (cap) await p.screenshot({ path: cap + '/v2-menu.png' });
  const r = await p.evaluate(() => {
    const ANIMAL = ['pollo', 'ternera', 'solomillo-cerdo', 'chorizo', 'jamon', 'atun', 'salmon', 'salmon-ahumado', 'merluza', 'gambas', 'huevos', 'claras', 'leche', 'skyr', 'yogur', 'yogur-griego', 'queso', 'queso-crema', 'feta', 'mozzarella', 'parmesano', 'cottage', 'miel', 'proteina', 'mayonesa', 'pesto', 'mantequilla', 'nata', 'granola'];
    const animal = (id) => needsOf(id).map((n) => n[0]).filter((x) => ANIMAL.includes(x)), out = { ids: [] };
    const todos = Object.values(DISHES).filter((m) => !m.left);
    out.falsos = todos.filter((m) => isVegan(m) && animal(m.id).length).map((m) => m.id + ':' + animal(m.id));
    out.marcados = todos.filter((m) => /vegana/.test((m.tags || []).join(' ')) && !isVegan(m)).map((m) => m.id + ':' + flagsOf(m));
    out.n = todos.filter(isVegan).length; out.prot = []; out.kcal = []; out.lento = 0; out.rep = [];
    for (let k = 0; k < 12; k++) { if (k) generateWeek(); plan.flat().forEach((id) => { if (!isVegan(DISHES[id])) out.ids.push(id); }); out.lento += [0, 1, 2, 3, 4].filter((i) => [1, 3].some((s) => minsOf(DISHES[plan[i][s]]) > 25)).length; out.rep.push(new Set(plan.map((x) => [x[1], x[3]]).flat()).size); out.prot.push(Math.round([0, 1, 2, 3, 4, 5, 6].reduce((a, i) => a + dayProt(i), 0) / 7)); out.kcal.push(Math.round([0, 1, 2, 3, 4, 5, 6].reduce((a, i) => a + dayKcal(i), 0) / 7)); }
    out.t = [settings.kcal, settings.prot]; out.supp = supp.list; out.lista = document.querySelector('#list').textContent.match(/(leche(?! de coco)|yogur(?! de soja)|skyr|queso|pollo|huevo|miel)[^,]{0,20}/ig);
    return out;
  });
  console.log(JSON.stringify(r));
  assert.deepEqual(r.falsos, []); assert.deepEqual(r.marcados, []); assert.deepEqual(r.ids, []); assert.ok(r.supp.some((x) => /B12/.test(x)));
  assert.ok(Math.min(...r.prot) >= r.t[1] * 0.9, 'proteína baja'); assert.ok(r.kcal.every((k) => Math.abs(k / r.t[0] - 1) < 0.08), 'kcal lejos del objetivo');
  // Quien come de todo no ve versiones duplicadas; sin horno ni batidora tampoco salen
  const q = await p.evaluate(() => {
    const all = () => Object.values(DISHES).filter(cabe), o = {};
    settings.diet = 'todo'; o.dup = all().filter((m) => m.de).length; o.todo = all().length; settings.diet = 'veget'; o.veget = all().length; settings.diet = 'pesc'; o.pesc = all().length;
    settings.diet = 'vegan'; o.fotos = all().filter((m) => !fotoDe(m.id)).map((m) => m.id); settings.gear = { cal: 0, bat: 0 }; o.sin = all().filter((m) => /airfryer|horno/i.test(m.steps.join(' '))).length; o.quedan = all().filter((m) => m.cat === 'main').length;
    settings.gear = { cal: 1, bat: 1 }; settings.nope = ['tofu', 'champinones']; o.tofu = all().filter((m) => needsOf(m.id).some((n) => n[0] === 'tofu')).length; o.sinTofu = all().filter((m) => m.cat === 'main').length;
    settings.nope = []; o.parecida = fotoDe('nada'); DISHES['c-x'] = { id: 'c-x', custom: true, cat: 'main', name: 'Lasaña de pollo con arroz', items: ['200 g de pollo', '100 g de arroz'], steps: [], time: '20 min' }; o.inventado = fotoDe('c-x'); delete DISHES['c-x'];
    return o;
  });
  console.log(JSON.stringify(q)); assert.equal(q.dup, 0); assert.equal(q.sin, 0); assert.equal(q.tofu, 0); assert.ok(q.sinTofu >= 8 && q.quedan >= 8);
  assert.deepEqual(errs, []); console.log('DIETA OK'); await b.close(); srv.close();
})().catch((e) => { console.error('FALLO', e.message); process.exit(1); });
