// Capturas para las tiendas (iPhone 6,9": 1320x2868). Uso: npm run build && node tools/capturas.cjs
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../www'), dest = path.join(__dirname, '../tienda/capturas'); fs.mkdirSync(dest, { recursive: true });
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : q.url.split('?')[0]); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': mime[path.extname(f)] }); r.end(fs.readFileSync(f)); });
const DIA = new Date('2026-06-17T11:20:00');
(async () => {
  await new Promise((k) => srv.listen(0, k)); const url = 'http://localhost:' + srv.address().port + '/', b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 400, height: 800 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'es-ES', reducedMotion: 'reduce' }), p = await c.newPage();
  await p.clock.setFixedTime(DIA);
  await p.addInitScript(() => {
    if (localStorage.getItem('target-v1')) return;
    localStorage.setItem('onb-v1', '1'); localStorage.setItem('target-v1', JSON.stringify({ kcal: 2400, prot: 125, gym: [1, 0, 1, 0, 1, 1, 0], goal: 'gain', auto: true, water: 2500, budget: 0, avoid: [] }));
    localStorage.setItem('peso-v1', JSON.stringify([['05-04', 70.2], ['05-11', 70.5], ['05-18', 70.8], ['05-25', 71.3], ['06-01', 71.5], ['06-08', 71.9], ['06-15', 72.3]].map((x) => ({ d: '2026-' + x[0], w: x[1] }))));
  });
  await p.goto(url); await p.waitForTimeout(600); const img = {};
  const go = async (t) => { await p.evaluate((x) => { setTab(x); scrollTo(0, 0); }, t); await p.waitForTimeout(500); };
  const clean = () => p.evaluate(() => document.querySelectorAll('#toast,.toast').forEach((x) => { x.style.display = 'none'; }));
  const snap = async (n) => { await clean(); await p.waitForTimeout(300); img[n] = (await p.screenshot()).toString('base64'); };
  await p.evaluate(() => { plan[2] = ['skyr-avena', 'poke-salmon', 'tostada-cottage', 'lentejas-feta']; doneSet = new Set(['2-0']); savePlan(); saveDone(); refreshAll(); });
  await p.reload(); await p.waitForTimeout(600); await go('menu'); await snap('menu');
  await p.evaluate(() => { settings.mate = cleanMate({ name: 'Ana', kcal: 1650, prot: 100, goal: 'lose', slots: [0, 1, 0, 1] }); openCook('pollo-curry' in DISHES ? 'pollo-curry' : 'tofu-curry', null, null); cook.step = cook.m.steps.length + 1; renderCook(); const w = document.querySelector('#cook #sp-w'); w.value = '1050'; weighSplit(w); });
  await p.waitForTimeout(400); await snap('reparto'); await p.evaluate(() => { closeCook(); settings.mate = null; refreshAll(); });
  await p.evaluate(() => openRecipe('shakshuka', null, null, null)); await p.waitForTimeout(500); await snap('receta');
  await p.click('.cta-cook'); await p.waitForTimeout(400); await p.click('#cook-next'); await p.click('#cook-next'); await snap('cocina'); await p.click('#cook-exit'); await p.evaluate(() => closeSheet()); await p.waitForTimeout(400);
  await go('comodin'); await p.evaluate(() => scrollTo(0, 330)); await snap('recetas');
  await go('compra'); await snap('compra'); await go('peso'); await snap('peso');
  await p.evaluate(() => { doneSet = new Set(['0-0', '0-1', '0-2', '0-3', '1-0', '1-1', '1-2', '1-3', '2-0', '2-1']); store.set('steps-v1', '1'); pasos = { [dayISO(0)]: 8450, [dayISO(1)]: 7320, [dayISO(2)]: 4310 }; water = { [dayISO(0)]: 2500, [dayISO(1)]: 2250 }; spend = { [weekStart()]: { real: 58.4, planned: 60 } }; refreshAll(); }); await go('resumen'); await snap('resumen');
  const T = [['reparto', 'Una olla,<br>dos objetivos', '#BFE3EE', '#17301F'], ['menu', 'Tu semana entera,<br>ya pensada', '#17402A', '#fff'], ['receta', '91 recetas<br>para no aburrirte', '#F2B01E', '#2A1E00'], ['cocina', 'Cocina paso a paso,<br>con temporizador', '#D23A25', '#fff'], ['recetas', 'Dinos qué no comes<br>y lo cambiamos', '#F7E3B8', '#17301F'], ['compra', 'La lista de la compra<br>se hace sola', '#83BC62', '#12301D'], ['resumen', 'Tu semana,<br>de un vistazo', '#BFE3EE', '#17301F'], ['peso', 'Mira si vas<br>por buen camino', '#17402A', '#fff']];
  T[2][1] = (await p.evaluate(() => Object.values(DISHES).filter((m) => !m.left && !m.custom && !m.de).length)) + ' recetas<br>para no aburrirte';
  const font = fs.readFileSync(root + '/fonts/gabarito.woff2').toString('base64');
  for (const [name, W, H, z] of [['iphone-6.9', 440, 956, 3], ['google-play', 360, 640, 3]]) {
    const q = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: z })).newPage(); fs.mkdirSync(path.join(dest, name), { recursive: true });
    const fs1 = W * 0.094, w = name === 'google-play' ? 250 : 366;
    for (let i = 0; i < T.length; i++) {
      const [n, t, bg, fg] = T[i];
      await q.setContent(`<style>@font-face{font-family:G;src:url(data:font/woff2;base64,${font});font-weight:400 900}body{margin:0;background:${bg};color:${fg};font-family:G;height:100vh;overflow:hidden;text-align:center}h1{font-size:${fs1}px;line-height:1.08;font-weight:800;margin:${H * 0.065}px 12px ${H * 0.045}px;letter-spacing:-.01em}img{width:${w}px;border-radius:${w * 0.11}px;border:${w * 0.024}px solid #101512;box-shadow:0 24px 50px rgba(0,0,0,.3);display:block;margin:0 auto}</style><h1>${t}</h1><img src="data:image/png;base64,${img[n]}">`);
      await q.waitForTimeout(200); await q.screenshot({ path: path.join(dest, name, `${i + 1}-${n}.png`) });
    }
  }
  await b.close(); srv.close(); console.log('Capturas listas');
})();
