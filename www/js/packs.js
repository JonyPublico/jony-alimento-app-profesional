/* ================= Semanas hechas =================
   Cada pack es una forma de elegir platos, no un menú cerrado: respeta calorías, dieta, alergias, gustos y utensilios.
   doble: se cocina un día y al siguiente se comen las sobras (platos 'L:', que la compra ya suma). */
const PK_ES = 'huevos-rotos ensaladilla tortilla-patatas lentejas arroz-cubana albondigas salmon-patata pollo-patatas cordon-bleu macarrones-atun bocadillo-tortilla entrecot-revuelto'.split(' ');
const PK_MUNDO = 'fajitas burrito-bowl quesadillas chili pollo-curry rancheros carbonara bowl-atun burrito-pollo arroz-3-delicias pollo-cuscus salmon-arroz'.split(' ');
/* Recalentado al día siguiente no queda bien */
const PK_NO2 = 'huevos-rotos entrecot-revuelto quesadillas pizza-tortilla rancheros bocadillo-pollo bocadillo-tortilla hamburguesa shakshuka ensalada-cesar cordon-bleu arroz-cubana poke-salmon poke-tofu salmon-patata salmon-arroz falafel-pita falafel-pita-v ramen-rapido ramen-tofu fideua arroz-marinero arroz-verduras revuelto-gambas sepia-patatas merluza-horno salmon-verduras espaguetis-mejillones tortilla-calabacin guisantes-jamon sopa-fideos fideos-pavo'.split(' ');
const conTag = (m, t) => (Array.isArray(m.tags) ? m.tags : []).indexOf(t) >= 0;
const PACKS = [
  { id: 'barata', n: 'Semana barata', d: 'Platos económicos que comparten ingredientes. Cocinas un día y al siguiente comes las sobras.', f: 'lentejas', doble: 1, tries: 4, pun: (m, sc) => dishCost(m.id) * sc * 75, luz: (m, sc) => dishCost(m.id) * sc * 90 },
  { id: 'examenes', n: 'Exámenes', d: 'Cocinas cuatro días y el resto solo calientas. Nada pasa de 25 minutos.', f: 'pasta-pesto', doble: 1, ok: (m) => minsOf(m) <= 25, pun: (m) => minsOf(m) * 9, luzOk: (m) => minsOf(m) <= 6 },
  { id: 'volumen', n: 'Volumen exprés', d: 'Platos contundentes en 20 minutos o menos, con hidratos y proteína para entrenar.', f: 'fajitas', si: () => settings.goal === 'gain', ok: (m) => minsOf(m) <= 20, pun: (m) => minsOf(m) * 4 - ((m.c || 0) >= 90 ? 90 : 0) - Math.min(60, m.prot || 0) * 2, luzOk: (m) => minsOf(m) <= 6 },
  { id: 'prote', n: 'Más proteína', d: 'Lo que más proteína da por caloría, sin comer pollo cada día.', f: 'pollo-teriyaki', pun: (m) => -(m.prot || 0) / m.kcal * 6000, luz: (m) => -(m.prot || 0) / m.kcal * 4500 },
  { id: 'aqui', n: 'De toda la vida', d: 'Lentejas, tortilla, pisto… Cocina de casa, repartida en la semana.', f: 'tortilla-patatas', ok: (m) => conTag(m, 'es') || PK_ES.indexOf(m.id) >= 0 },
  { id: 'mundo', n: 'Vuelta al mundo', d: 'Cada día un sitio: México, Italia, India, Japón…', f: 'pad-thai', ok: (m) => conTag(m, 'mundo') || PK_MUNDO.indexOf(m.id) >= 0 },
  { id: 'verde', n: 'Semana sin carne', d: 'Verduras, legumbres, huevos y pescado. Sin carne, también en desayunos y meriendas.', f: 'bowl-quinoa', si: () => settings.diet === 'todo' && settings.avoid.indexOf('carne') < 0, ok: (m) => flagsOf(m).indexOf('carne') < 0, luzOk: (m) => flagsOf(m).indexOf('carne') < 0, pun: (m) => conTag(m, 'veg') ? -90 : 0 }
];
const pkPool = (pk) => Object.keys(DISHES).map((k) => DISHES[k]).filter((m) => m.cat === 'main' && cabe(m) && likes[m.id] !== -1 && ratings[m.id] !== 1 && (!pk.ok || pk.ok(m)));
/* Un pack solo se ofrece si hay platos de sobra para esa persona */
function packsHay() { return PACKS.filter((pk) => (!pk.si || pk.si()) && pkPool(pk).filter((m) => !pk.doble || PK_NO2.indexOf(m.id) < 0).length >= (pk.doble ? 8 : 9)); }

function pkSemana(pk) {
  const sc0 = SC(), mt = settings.mate, minP = Math.max(settings.prot / sc0, mt ? Math.min(mt.prot / mt.kcal, 0.07) * settings.kcal / sc0 : 0);
  const np = fixAvoided(sinFuera(plan)).plan, pun = {}, tg = {}, todos = pkPool(pk), usos = {};
  todos.forEach((m) => { pun[m.id] = (pk.pun ? pk.pun(m, sc0) : 0) - (likes[m.id] === 1 ? 120 : 0) - ((ratings[m.id] || 3) - 3) * 45; tg[m.id] = tagsOf(m); });
  pickLights(np, minP, sc0, pk);
  const grupos = pk.doble ? [[0, 1], [2, 3], [4, 5], [6]] : [[0], [1], [2], [3], [4], [5], [6]];
  grupos.sort(() => Math.random() - 0.5).forEach((ds) => {
    // Primero lo que no ha salido. Si no llega, repite lo que esté a tres días o más
    const lejos = (m) => (usos[m.id] || []).every((d) => ds.every((x) => Math.abs(x - d) >= 3)), apto = (m) => ds.length < 2 || PK_NO2.indexOf(m.id) < 0;
    let P = todos.filter((m) => apto(m) && !usos[m.id]); if (P.length < 4) P = todos.filter((m) => apto(m) && lejos(m)); if (P.length < 2) P = todos.filter(apto);
    let best = null, bs = 1e9;
    P.forEach((a, x) => P.forEach((b, y) => {
      if (y <= x) return;
      let sc = pun[a.id] + pun[b.id] + Math.random() * 130 + ((usos[a.id] || []).length + (usos[b.id] || []).length) * 200;
      ds.forEach((i) => {
        const l = DISHES[np[i][0]], s = DISHES[np[i][2]], pr = (l.prot || 0) + (s.prot || 0) + (a.prot || 0) + (b.prot || 0);
        sc += (Math.abs(l.kcal + s.kcal + a.kcal + b.kcal - targetKcal(i) / sc0) * 1.3 + Math.max(0, minP - pr) * 24) / ds.length;
        if (settings.maxMin && i < 5) sc += [a, b].filter((m) => minsOf(m) > settings.maxMin).length * 400 / ds.length;
      });
      tg[a.id].forEach((t) => { if (tg[b.id].indexOf(t) >= 0) sc += 250; });
      if (sc < bs) { bs = sc; best = [a, b]; }
    }));
    if (!best) return;
    if (settings.gym[ds[0]]) best.sort((x, y) => (y.c || 0) - (x.c || 0));
    np[ds[0]][1] = best[0].id; np[ds[0]][3] = best[1].id; if (ds.length > 1) { np[ds[1]][1] = 'L:' + best[1].id; np[ds[1]][3] = 'L:' + best[0].id; }
    best.forEach((m) => { usos[m.id] = (usos[m.id] || []).concat(ds); });
  });
  return np;
}
/* Compra completa sin contar la despensa, para poder comparar dos semanas */
function pkDatos(pl) {
  const need = computeNeed(pl, {}).need; let eu = 0, mins = 0, k = 0, p = 0;
  Object.keys(need).forEach((id) => { if (need[id] > 0) { const x = priceInfo(id, need[id]); if (x) eu += x.cost; } });
  pl.forEach((r) => r.forEach((id, s) => { const m = DISHES[id]; k += m.kcal * SC(); p += (m.prot || 0) * SC(); if (!m.left && (s === 1 || s === 3)) mins += minsOf(m); }));
  return { eu, mins, k: Math.round(k / 7), p: Math.round(p / 7) };
}
function pkMejor(pk) {
  const meta = [0, 1, 2, 3, 4, 5, 6].reduce((a, i) => a + targetKcal(i), 0) / 7; let best = null, bs = 1e9;
  for (let n = 0; n < (pk.tries || 3); n++) {
    const pl = pkSemana(pk), d = pkDatos(pl), des = Math.abs(d.k / meta - 1), sc = (des > 0.06 ? des * 1000 : 0) + Math.max(0, settings.prot - d.p) + (pk.id === 'barata' ? d.eu : pk.id === 'examenes' ? d.mins / 6 : 0);
    if (sc < bs) { bs = sc; best = pl; }
  }
  if (pk.id !== 'barata') return best;
  const l = [best, pkSemana(pk), pkSemana(pk), pkSemana(pk), pkSemana(pk)].map((x) => pkAbarata(x, pk)).map((pl) => ({ pl, d: pkDatos(pl) })), v = (x) => x.d.eu + Math.max(0, Math.abs(x.d.k / meta - 1) - 0.05) * 300 + Math.max(0, settings.prot - x.d.p); // varios puntos de partida
  return l.sort((x, y) => v(x) - v(y))[0].pl;
}
/* Los envases son enteros: compartir un paquete ahorra más que elegir platos baratos sueltos. Cambia platos de uno en uno y se queda con lo que baja la cesta */
function pkAbarata(pl, pk) {
  const M = pkPool(pk).filter((m) => PK_NO2.indexOf(m.id) < 0), L = Object.keys(DISHES).map((k) => DISHES[k]).filter((m) => m.cat === 'light' && cabe(m) && likes[m.id] !== -1), az = (l) => l[Math.floor(Math.random() * l.length)], sc0 = SC();
  if (M.length < 8 || L.length < 4) return pl;
  const nota = (q) => {
    let s = pkDatos(q).eu; const v = {};
    q.forEach((r, i) => {
      const m = r.map((id) => DISHES[id]), k = m.reduce((a, x) => a + x.kcal, 0) * sc0 / targetKcal(i), p = m.reduce((a, x) => a + (x.prot || 0), 0) * sc0;
      s += Math.max(0, Math.abs(k - 1) - 0.04) * 200 + Math.max(0, settings.prot - p) * 0.5 + (r[0] === r[2] ? 50 : 0); [0, 2].forEach((x) => { v[r[x]] = (v[r[x]] || 0) + 1; });
      const a = tagsOf(DISHES[m[1].base || r[1]]), b = tagsOf(DISHES[m[3].base || r[3]]); s += a.filter((t) => b.indexOf(t) >= 0).length * 3; [r[1], r[3]].forEach((id) => { if (likes[id] === 1) s -= 1; if (settings.maxMin && i < 5 && !DISHES[id].left && minsOf(DISHES[id]) > settings.maxMin) s += 6; });
    });
    Object.keys(v).forEach((k) => { s += Math.max(0, v[k] - 4) * 20; }); return s;
  };
  // Al principio acepta algún cambio a peor: si no, se atasca y la misma persona ve 55 € un día y 75 € otro
  const N = 2200; let bs = nota(pl), mejor = pl, ms = bs;
  for (let n = 0; n < N; n++) {
    const q = pl.map((r) => r.slice());
    if (n % 2) { const i = Math.floor(Math.random() * 7), s = Math.random() < 0.5 ? 0 : 2; q[i][s] = n % 4 === 1 ? az(L).id : pl[Math.floor(Math.random() * 7)][s]; }
    else { const i = az([0, 2, 4, 6]), s = az([1, 3]), x = az(M).id; if (pl.some((r) => r.indexOf(x) >= 0)) continue; q[i][s] = x; if (i < 6) q[i + 1][4 - s] = 'L:' + x; }
    const v = nota(q); if (v < bs || Math.random() < Math.exp((bs - v) / (7 * Math.pow(1 - n / N, 2) + 0.05))) { bs = v; pl = q; if (v < ms) { ms = v; mejor = q; } }
  }
  return mejor;
}

/* ---- Pantallas ---- */
let pkVista = null;
function renderPacks() {
  const l = packsHay(), el = $('#packs'); if (!el) return;
  el.innerHTML = l.length ? '<h2>Semanas hechas</h2><div class="rail fot pks">' + l.map((pk) => '<button data-pack="' + pk.id + '"><img src="' + artSrc(pkFoto(pk), '', true) + '" alt="" loading="lazy"><span><b>' + pk.n + '</b></span></button>').join('') + '</div>' : '';
}
/* La foto es de un plato que la persona puede comer */
function pkFoto(pk) { const m = DISHES[pk.f]; if (m && cabe(m) && (!pk.ok || pk.ok(m))) return pk.f; const x = pkPool(pk).filter((q) => FOTOS.has(q.id)); return x.length ? x[PACKS.indexOf(pk) * 3 % x.length].id : pk.f; }
const hm = (m) => m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + String(m % 60).padStart(2, '0') : '');
function openPack(id, btn, otra) {
  const pk = PACKS.find((x) => x.id === id); if (!pk) return;
  if (!pkVista || pkVista.id !== id || otra !== undefined) pkVista = { id, pl: pkMejor(pk), de: pkVista && pkVista.id === id ? pkVista.de : todayIdx > 0 && todayIdx < 5 ? todayIdx : 0 };
  $('#toast-area').innerHTML = ''; const pl = pkVista.pl, d = pkDatos(pl), a = pkDatos(sinFuera(plan)), de = Math.round(a.eu - d.eu), dm = a.mins - d.mins, dif = [];
  if (Math.abs(de) >= 3) dif.push('unos ' + Math.abs(de) + ' € ' + (de > 0 ? 'menos' : 'más')); if (Math.abs(dm) >= 20) dif.push(hm(Math.round(Math.abs(dm) / 5) * 5).replace(/ /g, '\u00a0') + ' ' + (dm > 0 ? 'menos' : 'más') + ' de cocina');
  const n = (id2) => { const m = DISHES[id2]; return m.left ? '<i>Sobras</i> ' + esc(DISHES[m.base].name) : esc(m.name); }, t = (v, l) => '<div><b>' + v + '</b><small>' + l + '</small></div>';
  openSheet('<div class="pk-top"><img src="' + artSrc(pkFoto(pk), '', true) + '" alt=""><div><small>Semanas hechas</small><h2 id="r-title">' + pk.n + '</h2></div></div><p class="intro">' + pk.d + '</p>' +
    '<div class="sc-n pk-n">' + t('≈ ' + Math.round(d.eu) + ' €', 'compra') + t(hm(d.mins), 'cocinando') + t(d.k, 'kcal al día') + t(d.p + ' g', 'proteína al día') + '</div>' +
    (dif.length ? '<p class="pk-dif">Frente a tu menú de ahora: <b>' + dif.join(' y ') + '</b>.' + (id === 'barata' && de < 0 ? ' Tu menú ya es muy económico.' : '') + '</p>' : '') +
    (todayIdx > 0 ? '<div class="seg pk-de"><button data-pkde="' + todayIdx + '" aria-pressed="' + (pkVista.de > 0) + '">Desde hoy</button><button data-pkde="0" aria-pressed="' + (pkVista.de === 0) + '">Toda la semana</button></div><p class="field-note" id="pk-nota">' + pkNota() + '</p>' : '') +
    '<div class="tools"><button class="tool primary" data-pkok>' + icon('check') + 'Usar esta semana</button><button class="tool" data-pkotra>' + icon('dice') + 'Otra combinación</button></div>' +
    '<div class="pk-dias">' + pl.map((r, i) => '<div class="' + (i < pkVista.de ? 'no' : '') + '" data-i="' + i + '"><b>' + DAYS[i].short + '</b><span class="pk-f"><img src="' + artSrc(DISHES[r[1]].base || r[1]) + '" alt="" loading="lazy"><img src="' + artSrc(DISHES[r[3]].base || r[3]) + '" alt="" loading="lazy"></span><p>' + n(r[1]) + '<br>' + n(r[3]) + '</p></div>').join('') + '</div>' +
    '<p class="field-note">Compra de la semana completa con precios orientativos, sin restar tu despensa. El tiempo cuenta comidas y cenas. También cambian los desayunos y las meriendas.</p>', btn || lastBtn);
}
const pkNota = () => pkVista.de > 0 ? 'Los días que ya han pasado y lo que has marcado hoy se quedan como están.' : 'Ideal para preparar la semana que viene. Se desmarcan los platos que cambian en los días pasados.';
/* Unas sobras necesitan que el plato se haya cocinado antes, dentro de lo que se aplica */
function sinHuerfanas(pl, antes) { return pl.map((r, i) => r.map((id, s) => { if (id.indexOf('L:') !== 0 || i < antes) return id; const b = id.slice(2), n = i * 4 + s; for (let j = Math.max(0, n - 11); j < n; j++) if (pl[Math.floor(j / 4)][j % 4] === b) return id; return b; })); }
function usaPack() {
  const pk = PACKS.find((x) => x.id === pkVista.id), de = pkVista.de, foto = { p: JSON.stringify(plan), po: JSON.stringify(portions), d: Array.from(doneSet), f: store.get('fuera-v1'), k: planKey() }, fu = fueraDe();
  let np = plan.map((r, i) => r.map((id, s) => i < de || (de > 0 && i === todayIdx && doneSet.has(i + '-' + s)) ? id : pkVista.pl[i][s]));
  // Lo que ya habías apuntado como «fuera» desde hoy se respeta; debajo queda el plato nuevo por si vuelves a él
  const fuera = []; plan.forEach((r, i) => r.forEach((id, s) => { if (esFuera(id) && i >= todayIdx && np[i][s] !== id) { fuera.push([i, s, id]); fu[planKey()].m[i + '-' + s] = np[i][s].replace(/^L:/, ''); np[i][s] = id; } }));
  np = sinHuerfanas(np, de);
  np.forEach((r, i) => r.forEach((id, s) => { if (id !== plan[i][s]) { const k = i + '-' + s; delete portions[k]; doneSet.delete(k); } }));
  plan = np; store.set('fuera-v1', JSON.stringify(fu)); savePlan(); savePortions(); saveDone(); pkVista = null; refreshAll(); replay($('#menu'), 'anim'); closeSheet(); Native.success();
  toast('«' + pk.n + '» ya está en tu menú y en la compra.', () => {
    if (planKey() !== foto.k) return; plan = JSON.parse(foto.p); portions = JSON.parse(foto.po); doneSet = new Set(foto.d); if (foto.f) store.set('fuera-v1', foto.f); savePlan(); savePortions(); saveDone(); refreshAll();
  });
}
/* ¿De este plato se guardan sobras? Entonces hay que cocinar el doble */
function sobraPara(i, s) {
  const id = plan[i][s]; if (DISHES[id].left || SLOT_CAT[s] !== 'main') return [];
  const r = []; for (let n = i * 4 + s + 1; n < Math.min(28, i * 4 + s + 12); n++) { const x = plan[Math.floor(n / 4)][n % 4]; if (x === id) break; if (x === 'L:' + id) r.push(SLOT_NAME[n % 4] + ' del ' + DAYS[Math.floor(n / 4)].day.toLowerCase()); }
  return r;
}
function sobraNota(i, s) { const l = sobraPara(i, s); return l.length ? '<p class="pk-x2"><b>Cocina ' + (l.length > 1 ? l.length + 1 + ' raciones' : 'el doble') + '.</b> También es ' + l.join(' y ') + '. Las cantidades de abajo son para una vez. Guarda el resto en la nevera antes de 1 hora.</p>' : ''; }
function initPacks() {
  $('#packs').addEventListener('click', (e) => { const b = e.target.closest('[data-pack]'); if (b) openPack(b.dataset.pack, b); });
  $('#sheet-body').addEventListener('click', (e) => {
    if (e.target.closest('[data-pkok]')) { usaPack(); return; }
    if (e.target.closest('[data-pkotra]')) { openPack(pkVista.id, null, 1); return; }
    const b = e.target.closest('[data-pkde]'); if (!b) return;
    pkVista.de = +b.dataset.pkde; document.querySelectorAll('[data-pkde]').forEach((x) => x.setAttribute('aria-pressed', x === b)); $('#pk-nota').textContent = pkNota(); document.querySelectorAll('.pk-dias > div').forEach((x) => x.classList.toggle('no', +x.dataset.i < pkVista.de));
  });
}
