// Recorrido completo en un móvil simulado. Uso: npm test   (CAP=carpeta guarda capturas)
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '../www'), cap = process.env.CAP;
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : q.url.split('?')[0]); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': mime[path.extname(f)] }); r.end(fs.readFileSync(f)); });
const settingsProt = (t) => t.match(/\d+/)[0];
(async () => {
  await new Promise((k) => srv.listen(0, k)); const url = 'http://localhost:' + srv.address().port + '/';
  const b = await chromium.launch(), errs = [];
  const open = async (o = {}, seed) => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'es-ES', ...o }); const p = await c.newPage(); p.on('pageerror', (e) => errs.push(e.message)); p.on('response', (r) => r.status() >= 400 && !/favicon/.test(r.url()) && errs.push(r.status() + ' ' + r.url())); await p.clock.install({ time: new Date('2026-12-23T11:30:00') }); if (seed) await p.addInitScript(seed); await p.goto(url); await p.clock.runFor(1500); return p; };
  const shot = async (p, n) => { if (cap) { await p.waitForTimeout(250); await p.clock.runFor(1200); await p.waitForTimeout(900); await p.screenshot({ path: path.join(cap, n + '.png') }); } };
  const wide = async (p, n) => assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'desborda en ' + n);
  const go = async (p, t) => { await p.click('.tab[data-tab=' + t + ']'); await p.clock.runFor(600); };
  // 1. Usuario nuevo
  const p = await open(); assert.ok(await p.isVisible('#onb')); await shot(p, '1-bienvenida');
  await p.click('#o-next'); await p.click('#o-next'); assert.ok(/Escribe tu nombre/.test(await p.innerText('#o-nerr')), 'el nombre es obligatorio'); await p.fill('#o-name', '  '); await p.click('#o-next'); assert.ok(await p.isVisible('#o-name')); await shot(p, '1b-nombre'); await p.fill('#o-name', 'Ana'); await p.press('#o-name', 'Enter'); await p.click('[data-ov=lose]'); await shot(p, '2-meta');
  await p.click('#o-next'); await p.click('#o-next'); assert.ok(await p.isVisible('#o-age'), 'no debe avanzar sin datos');
  await p.click('[data-ov=m]'); await p.fill('#o-age', '30'); await p.fill('#o-cm', '165'); await p.fill('#o-kg', '68,5'); await shot(p, '3-datos');
  await p.click('#o-next'); await shot(p, '4a-ritmo'); await p.click('#o-next'); await p.click('[data-ov=veget]'); await shot(p, '4b-dieta');
  await p.click('#o-next'); await p.click('[data-oa=frutos]'); await p.click('[data-on=pepino]'); await shot(p, '4c-evitar');
  await p.click('#o-next'); await p.click('.picks button >> nth=1'); await shot(p, '4d-gustos'); await wide(p, 'gustos');
  await p.click('#o-next'); await p.click('[data-ov="25"]'); await shot(p, '4e-cocina'); await p.click('#o-next'); await shot(p, '5-plan');
  const prot = +settingsProt(await p.innerText('.res3')); const kcal = +(await p.inputValue('#o-kcal')); assert.ok(kcal >= 1400 && kcal < 2200, 'kcal ' + kcal);
  await p.click('#o-next'); await p.clock.runFor(4000); await shot(p, '6-menu'); if (cap) { await p.waitForTimeout(1500); await p.screenshot({ path: cap + '/6b.png', fullPage: true }); } await wide(p, 'menú');
  const st = await p.evaluate(() => ({ bad: plan.flat().filter((id) => isAvoided(DISHES[id])).length, day: [0, 1, 2, 3, 4, 5, 6].map(dayKcal), t: settings.kcal, w: weights.length }));
  assert.equal(st.bad, 0, 'platos prohibidos en el menú'); assert.equal(st.w, 1); console.log('kcal objetivo', st.t, 'días', st.day.join(' '));
  await p.evaluate(() => { for (let n = 0; n < 5; n++) { generateWeek(); if (plan.flat().some((id) => isAvoided(DISHES[id]))) throw new Error('generar semana ignora el filtro'); } });
  console.log('tras generar', await p.evaluate(() => [0, 1, 2, 3, 4, 5, 6].map(dayKcal).join(' ')), 'prot', await p.evaluate(() => [0, 1, 2, 3, 4, 5, 6].map(dayProt).join(' ')), 'de', prot);
  // 2. Marcar, receta, cocina
  await p.click('#menu .meal .check'); assert.equal(await p.evaluate(() => doneSet.size), 1);
  await p.click('#menu .meal:nth-of-type(2) .meal-art'); await p.clock.runFor(900); assert.ok(await p.isVisible('.rhero')); await shot(p, '7-receta');
  await p.click('.cta-cook'); await p.clock.runFor(500); await shot(p, '8-cocina'); await p.click('#cook-next'); await p.click('#cook-next'); await shot(p, '9-paso'); await p.click('#cook-exit'); await p.clock.runFor(400);
  // Menú de opciones de una comida
  const antes = await p.evaluate(() => plan[todayIdx][3]);
  await p.click('#menu .mdots >> nth=3'); await p.waitForSelector('.mrow2'); await shot(p, '9b-opciones'); await p.click('[data-more=portion]'); await p.clock.runFor(500); assert.ok(await p.evaluate(() => !!portions[todayIdx + '-3']));
  await p.click('#menu .mdots >> nth=3'); await p.click('[data-more=surprise]'); await p.clock.runFor(500); assert.notEqual(await p.evaluate(() => plan[todayIdx][3]), antes);
  await p.click('#menu .mdots >> nth=3'); await p.click('[data-more=swap]'); await p.clock.runFor(600); assert.ok(await p.isVisible('#overlay')); await p.evaluate(() => closeSheet()); await p.clock.runFor(400);
  // 3. Recetas: buscar y añadir
  await go(p, 'comodin'); await shot(p, '10-recetas'); await wide(p, 'recetas'); assert.equal(await p.evaluate(() => [...document.querySelectorAll('.rc-open')].filter((x) => isAvoided(DISHES[x.dataset.id])).length), 0);
  await p.fill('#jk-search', 'champinones'); await p.clock.runFor(400); assert.ok(await p.locator('.rc').count() >= 1, 'busca sin tildes');
  await p.click('.rc-add'); await p.clock.runFor(500); await shot(p, '11-anadir'); await p.waitForSelector('.srow2'); await p.click('.srow2:nth-child(5) button:nth-of-type(1)'); await p.clock.runFor(500);
  assert.ok(/champ|ramen/i.test(await p.evaluate(() => DISHES[plan[4][1]].name + JSON.stringify(DISHES[plan[4][1]].items))));
  // 4. Compra y peso
  await go(p, 'compra'); await shot(p, '12-compra'); await wide(p, 'compra'); assert.ok(!/NaN|undefined/.test(await p.innerText('#list'))); assert.ok(!/mercadona/i.test(await p.innerText('body')));
  if (cap) await p.screenshot({ path: cap + '/12b.png', fullPage: true }); await go(p, 'peso'); await shot(p, '13-peso'); await wide(p, 'peso');
  // 5. Todas las recetas abren, y todos los ingredientes están en la compra y tienen precio
  await p.evaluate(() => { for (const k of Object.keys(DISHES)) { openRecipe(k, null, null, null); for (const n of needsOf(k)) { if (!ITEMS.some((i) => i[0] === n[0])) throw new Error('sin compra: ' + n[0]); if (!PRICE[n[0]]) throw new Error('sin precio: ' + n[0]); if (!AISLE_OF[n[0]]) throw new Error('sin pasillo: ' + n[0]); if (!PNAMES[n[0]]) throw new Error('sin nombre: ' + n[0]); } if (/NaN|undefined/.test(document.querySelector('#sheet-body').innerText)) throw new Error('texto roto ' + k); } closeSheet(); });
  await p.clock.runFor(400); await p.click('#gear'); await p.clock.runFor(500); await shot(p, '14-ajustes'); await p.evaluate(() => document.querySelector('[data-diet=vegan]').scrollIntoView()); await shot(p, '14b-gustos'); await p.click('[data-diet=vegan]'); assert.equal(await p.evaluate(() => plan.flat().filter((id) => !isVegan(DISHES[id])).length), 0, 'cambiar a vegana en Ajustes'); await p.click('[data-gear=bat]'); await p.click('[data-tmax="15"]'); assert.deepEqual(await p.evaluate(() => [settings.gear.bat, settings.maxMin]), [0, 15]);
  // 6. Todos los botones del menú
  await p.evaluate(() => closeSheet()); await p.clock.runFor(400); await go(p, 'menu');
  for (const id of ['batch-btn', 'nocook-btn', 'grid-btn', 'next-btn', 'prevw-btn']) { await p.evaluate((i) => document.getElementById(i).click(), id); await p.clock.runFor(400); await p.evaluate(() => closeSheet()); await p.clock.runFor(400); }
  await p.reload(); await p.clock.runFor(1500); assert.ok(!(await p.isVisible('#onb'))); assert.equal(await p.evaluate(() => settings.name), 'Ana');
  // 6b. Agua, pasos, comer fuera, fotos y resumen
  await go(p, 'menu'); await p.click('[data-act=water]'); assert.equal(await p.evaluate(() => water[dayISO(todayIdx)]), 250); await p.click('[data-act=agua]'); await p.clock.runFor(500); await p.click('[data-agua="500"]'); await p.click('[data-agua="-250"]'); assert.equal(await p.evaluate(() => water[dayISO(todayIdx)]), 500); await p.evaluate(() => closeSheet()); await p.clock.runFor(400);
  await p.click('[data-act=pasos]'); await p.clock.runFor(500); await p.fill('#p-n', '8.200'); await p.click('#p-ok'); await p.clock.runFor(400); assert.equal(await p.evaluate(() => pasos[dayISO(todayIdx)]), 8200);
  const f0 = await p.evaluate(() => { doneSet = new Set(); saveDone(); refreshAll(); return { id: plan[todayIdx][0], need: JSON.stringify(computeNeed(plan, portions).need) }; });
  await p.click('.recipe-btn[data-act=fuera]'); await p.clock.runFor(500);
  const f1 = await p.evaluate(() => ({ id: plan[todayIdx][0], done: doneSet.has(todayIdx + '-0'), k: weekSummary().kcal[todayIdx] - xsum(todayIdx, 'k'), need: JSON.stringify(computeNeed(plan, portions).need) })); assert.equal(f1.id, 'F:light1'); assert.ok(f1.done); assert.equal(f1.k, 400, 'cifra fija, sin escalar'); assert.notEqual(f1.need, f0.need, 'sale de la compra');
  await p.click('.tam button:nth-child(3)'); await p.clock.runFor(400); assert.equal(await p.evaluate(() => weekSummary().kcal[todayIdx] - xsum(todayIdx, 'k')), 600);
  await p.reload(); await p.clock.runFor(1200); assert.equal(await p.evaluate(() => plan[todayIdx][0]), 'F:light2', 'se conserva al recargar');
  assert.ok(!(await p.evaluate(() => { const g = generatePlan(plan); return g.flat().some(esFuera); })), 'generar no arrastra comidas fuera');
  assert.equal(await p.evaluate(() => { const f = JSON.parse(store.get('fuera-v1')); const k = planKey(); f[k].w = '2020-01-06'; store.set('fuera-v1', JSON.stringify(f)); const r = loadPlan()[todayIdx][0]; f[k].w = weekStart(); store.set('fuera-v1', JSON.stringify(f)); return r; }), f0.id, 'la semana siguiente vuelve al menú');
  await p.click('.meal.out .mdots'); await p.clock.runFor(500); await p.click('[data-more=nofuera]'); await p.clock.runFor(500); assert.equal(await p.evaluate(() => plan[todayIdx][0]), f0.id); assert.equal(await p.evaluate(() => JSON.stringify(computeNeed(plan, portions).need)), f0.need);
  await p.click('.mdots >> nth=1'); await p.clock.runFor(500); await p.click('[data-more=fuera]'); await p.clock.runFor(500); assert.equal(await p.evaluate(() => plan[todayIdx][1]), 'F:main1');
  await go(p, 'resumen'); assert.ok(/1 fuera de casa/.test(await p.innerText('.res-s'))); assert.ok(!/NaN|undefined|Infinity/.test(await p.innerText('#view-resumen'))); await p.click('[data-ra=img]'); await p.clock.runFor(500); assert.ok(await p.isVisible('.photo-full')); await p.evaluate(() => closeSheet()); await p.clock.runFor(400);
  await go(p, 'peso'); await p.evaluate(() => { const d = document.createElement('canvas').toDataURL(); bodyPhotos = [{ t: 1, d: '2026-01-01', data: d }, { t: 2, d: '2026-03-01', data: d }]; renderBody(); }); assert.ok(await p.locator('.cmp input').count() === 1); assert.ok(!/NaN|undefined/.test(await p.innerText('#view-peso')));
  // Salud del móvil, simulada
  assert.deepEqual(await p.evaluate(async () => { const o = Native.on, s = Native.steps; Native.on = true; Native.steps = async () => ({ days: { [dayISO(todayIdx)]: 9100 } }); await traePasos(true); const a = pasos[dayISO(todayIdx)]; Native.steps = async () => ({ error: 'permiso' }); await traePasos(true); Native.on = o; Native.steps = s; return [a, pasos[dayISO(todayIdx)]]; }), [9100, 9100]);
  // 7. Borrar datos
  await p.click('#gear'); await p.clock.runFor(400); await p.click('#wipe'); await p.click('#wipe'); await p.waitForTimeout(600); await p.clock.runFor(1500); assert.ok(await p.isVisible('#onb'), 'borrado');
  // 8. Datos de la versión anterior: se conservan tal cual, sin bienvenida ni raciones escaladas
  const old = await open({ colorScheme: 'dark' }, () => { if (!localStorage.getItem('target-v1')) { localStorage.setItem('target-v1', JSON.stringify({ kcal: 3300, prot: 120, gym: [1, 1, 1, 0, 1, 1, 1] })); localStorage.setItem('peso-v1', JSON.stringify([{ d: '2026-12-01', w: 74 }, { d: '2026-12-15', w: 74.8 }])); localStorage.setItem('likes-v1', '{"fajitas":1}'); } });
  const o = await old.evaluate(() => ({ onb: !document.querySelector('#onb').hidden, sc: SC(), k: dayKcal(0), w: weights.length })); assert.deepEqual(o, { onb: false, sc: 1, k: 3110, w: 2 });
  await shot(old, '15-oscuro'); await go(old, 'peso'); await shot(old, '16-peso-oscuro');
  for (const v of [{ width: 344, height: 740 }, { width: 820, height: 1180 }]) { const q = await open({ viewport: v }); await q.evaluate(() => { closeOnb(); }); for (const t of ['menu', 'comodin', 'compra', 'resumen', 'peso']) { await go(q, t); await wide(q, t + ' ' + v.width); if (t !== 'peso') await shot(q, 'w' + v.width + '-' + t); } }
  assert.deepEqual(errs, []); console.log('TODO OK'); await b.close(); srv.close();
})().catch((e) => { console.error('FALLO', e.message); process.exit(1); });
