// Una olla, dos objetivos: cuentas, compra, filtros y pantallas. Uso: npm run build && node tools/prueba-pareja.cjs
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert'); const cap = process.env.CAP;
const root = path.join(__dirname, '../www'), mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : q.url.split('?')[0]); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': mime[path.extname(f)] }); r.end(fs.readFileSync(f)); });
(async () => {
  await new Promise((k) => srv.listen(0, k)); const b = await chromium.launch(), errs = [], url = 'http://localhost:' + srv.address().port + '/';
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'es-ES', reducedMotion: 'reduce', colorScheme: process.env.DARK ? 'dark' : 'light' }), p = await c.newPage(); p.on('pageerror', (e) => errs.push(e.stack));
  await p.clock.setFixedTime(new Date('2026-06-17T11:00:00'));
  await p.addInitScript(() => { if (!localStorage.getItem('target-v1')) { localStorage.setItem('onb-v1', '1'); localStorage.setItem('target-v1', JSON.stringify({ kcal: 2900, prot: 130, gym: [1, 0, 1, 0, 1, 1, 0], goal: 'gain', auto: true })); } });
  await p.goto(url); await p.waitForTimeout(400);
  const shot = async (n) => { if (cap) { await p.evaluate(() => document.querySelectorAll('.toast,#toast').forEach((x) => { x.hidden = true; })); await p.waitForTimeout(250); await p.screenshot({ path: path.join(cap, n + '.png') }); } };
  const wide = async (n) => assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector('#sheet-body').scrollWidth <= document.querySelector('#sheet-body').clientWidth + 1), 'desborda: ' + n);
  await p.evaluate(() => { generateWeek(); window.need1 = computeNeed(plan, portions).need; }); const mine = await p.evaluate(() => [0, 1, 2, 3, 4, 5, 6].map(dayKcal));
  await p.locator('#mate-card').scrollIntoViewIfNeeded(); await shot('p1-tarjeta');
  await p.click('#mate-card [data-mate-edit]'); await p.waitForTimeout(300); await shot('p2-ficha');
  await p.click('#mt-save'); assert.equal(await p.evaluate(() => settings.mate), null, 'no guarda sin datos');
  await p.fill('#mt-name', 'Ana'); await p.click('[data-mk=goal][data-mv=lose]'); await p.fill('#mt-age', '29'); await p.fill('#mt-cm', '165'); await p.fill('#mt-kg', '66'); await p.click('[data-ma=pescado]'); await p.click('#mt-save'); await p.waitForTimeout(500);
  const r = await p.evaluate(() => {
    const t = settings.mate, need = computeNeed(plan, portions).need, out = { t, me: [0, 1, 2, 3, 4, 5, 6].map(dayKcal), bad: 0, day: [] };
    plan.forEach((row, i) => { let k = 0; row.forEach((id, s) => { const f = mf(i, s); k += DISHES[id].kcal * f; if (t.slots[s] && flagsOf(DISHES[id]).includes('pescado')) out.bad++; if (!t.slots[s] && f) throw new Error('reparte donde no toca'); }); out.day.push(Math.round(k)); });
    const hand = {}; plan.forEach((row, i) => row.forEach((id, s) => needsOf(id).forEach((n) => { hand[n[0]] = (hand[n[0]] || 0) + n[1] * (pf(i, s) + mf(i, s)); })));
    for (const k in hand) if (Math.abs(hand[k] - need[k]) > 0.01) throw new Error('compra ' + k); return out;
  });
  assert.equal(r.bad, 0); assert.ok(r.t.kcal >= 1400 && r.t.kcal < 2000); console.log('Ana', r.t.kcal, 'kcal; comida+cena por día', r.day.join(' ')); assert.ok(await p.evaluate(() => /tortillas?|./.test(document.querySelector('#list').innerText) && !/NaN|undefined/.test(document.querySelector('#list').innerText)));
  // Con las cuatro comidas compartidas, sus calorías cuadran con su objetivo
  const full = await p.evaluate(() => { const o = settings.mate.slots; settings.mate.slots = [1, 1, 1, 1]; const d = plan.map((row, i) => Math.round(row.reduce((a, id, s) => a + DISHES[id].kcal * mf(i, s), 0))); settings.mate.slots = o; return d; });
  full.forEach((k) => assert.ok(Math.abs(k - r.t.kcal) <= r.t.kcal * 0.06, 'se desvía: ' + k)); console.log('las cuatro juntas', full.join(' '));
  await p.evaluate(() => { const el = document.querySelectorAll('#menu .meal')[1]; scrollTo(0, el.getBoundingClientRect().top + scrollY - 90); }); await shot('p3-menu'); await wide('menú');
  // Todas las recetas: el reparto de cada ingrediente suma el total y no hay textos rotos
  const txt = await p.evaluate(() => { const seen = [], num = (x) => (parseInt(x, 10) || 0) + (x.includes('½') ? 0.5 : 0);
    for (const m of Object.values(DISHES)) for (const [a, b] of [[0.9, 0.55], [1.3, 1.6], [0.45, 0.45], [0.55, 0.9]]) for (const it of m.items) {
      const tot = scaleItem(it, a + b, true), s = splitOf(it, a, b).replace(/<[^>]+>/g, ''); if (/NaN|undefined|^0 /.test(tot + s)) throw new Error(tot + s);
      if (s) { const q = s.match(/Tú (\S+).* (\S+)( g)?$/), mm = s.match(/Tú ([\d½]+).*Ana ([\d½]+)/), T = tot.match(/^[\d½]+/); if (T && Math.abs(num(mm[1]) + num(mm[2]) - num(T[0])) > 0.01) throw new Error('no suma: ' + tot + ' / ' + s); }
      if (!/^\d+ ?(g|ml)\b/.test(it) && /\d|edi|cuarto/.test(it)) seen.push(it + ' → ' + tot + (s ? ' [' + s + ']' : '')); } return [...new Set(seen)]; });
  if (process.env.VER) console.log(txt.join('\n'));
  await p.locator('#menu .meal').nth(1).locator('.meal-art').click(); await p.waitForTimeout(400); await p.fill('#sp-w', '850');
  assert.equal(await p.evaluate(() => ['a', 'b'].reduce((x, k) => x + parseInt(document.querySelector('#sp-' + k).textContent, 10), 0)), 850); await p.locator('.split').scrollIntoViewIfNeeded(); await shot('p4-reparto'); await wide('receta');
  await p.locator('#rec-ing').scrollIntoViewIfNeeded(); await shot('p5-ingredientes');
  await p.click('.cta-cook'); await p.waitForTimeout(200); await shot('p6-cocina'); for (let n = 0; n < 12 && !(await p.locator('#cook .split').count()); n++) await p.click('#cook-next'); await p.fill('#cook #sp-w', '700'); await shot('p7-final'); await p.click('#cook-exit'); await p.evaluate(() => closeSheet()); await p.waitForTimeout(300);
  // Un día come fuera, y persiste al recargar
  const k0 = await p.evaluate(() => mf(2, 1)); assert.ok(k0 > 0); await p.click('[data-mate="2-1"]'); assert.equal(await p.evaluate(() => mf(2, 1)), 0); await p.reload(); await p.waitForTimeout(300); assert.equal(await p.evaluate(() => mf(2, 1) + settings.mate.name), '0Ana'); await p.click('[data-mate="2-1"]'); assert.equal(await p.evaluate(() => mf(2, 1)), k0);
  assert.deepEqual(await p.evaluate(() => { generateWeek(); return plan.flat().filter((id) => mateAvoids(DISHES[id])); }), []);
  // Menor de edad: nunca déficit
  await p.click('#mate-card [data-mate-edit]'); await p.fill('#mt-age', '16'); await p.click('#mt-save'); await p.waitForTimeout(400); assert.equal(await p.evaluate(() => settings.mate.goal), 'keep');
  await p.click('#mate-card [data-mate-edit]'); await p.fill('#mt-own', '1300'); await p.click('#mt-save'); assert.ok(await p.evaluate(() => settings.mate.kcal > 1300), 'menor con déficit a mano');
  // La copia de seguridad la incluye; quitarla devuelve las cantidades de antes
  assert.ok(await p.evaluate(() => exportCode().includes('Ana'))); await p.click('#mt-del'); await p.waitForTimeout(400);
  assert.ok(await p.evaluate(() => settings.mate === null && plan.every((r, i) => r.every((id, s) => tf(i, s) === pf(i, s))) && !document.querySelector('.mate-l,.split')));
  assert.deepEqual(errs, []); await b.close(); srv.close(); console.log('PAREJA OK');
})().catch((e) => { console.error(e); process.exit(1); });
