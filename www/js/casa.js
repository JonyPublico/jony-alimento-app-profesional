/* ================= Lo que tengo en casa =================
   pantry = cantidades en casa. gasto = lo que han gastado las comidas hechas esta semana:
   { w: semana, r: { 'día-hueco': { id: cantidad } }, eu: euros de la compra ya guardada }.
   La lista suma ese gasto a lo que hay, para no volver a pedir lo que ya te has comido. */
let gasto = null, gastoRef = null, casaTab = 'tengo', casaCat = 'main', casaQ = '';
const red2 = (n) => Math.round(n * 100) / 100, BASICO = ['aceite', 'ajo', 'pimenton', 'curry', 'canela', 'soja', 'miel', 'mayonesa'];
/* De estos solo se apunta si hay o no: como son frescos, cada semana se vuelve a preguntar */
const FRESCO0 = ['lechuga', 'cherry', 'emmental', 'mandarinas', 'fresas', 'melon', 'sandia'];
const siNo = (id) => PRICE[id].size === 0, saveGasto = () => store.set('gasto-v1', JSON.stringify(gasto));
function usoDe(k) {
  const i = +k[0], s = +k[2], id = plan[i][s], f = (portions[k] || 1) * SC() + mfOf(plan, i, s), o = {};
  needsOf(id).forEach((n) => { if (PRICE[n[0]] && !siNo(n[0])) o[n[0]] = (o[n[0]] || 0) + n[1] * f; });
  return o;
}
function gastaUno(k, id, v) {
  const hay = pantry[id] || 0; if (!(hay > 0) || !(v > 0)) return;
  let q = Math.min(hay, v); if (hay - q < PRICE[id].size * 0.04) q = hay; // una pizca suelta no cuenta
  pantry[id] = red2(hay - q); const r = gasto.r[k] = gasto.r[k] || {}; r[id] = red2((r[id] || 0) + q);
}
/* Se llama al guardar las comidas hechas: descuenta las nuevas y devuelve las que se desmarcan */
function cuadraCasa() {
  if (!gasto) return; const w = weekStart();
  if (gasto.w !== w) {
    gasto = { w: w, r: {}, eu: 0 }; doneSet.forEach((k) => { gasto.r[k] = {}; });
    FRESCO0.forEach((id) => { delete pantry[id]; });
  } else if (gastoRef !== doneSet) { // semana generada de nuevo o cambiada entera: lo comido, comido está
    const r = {}; doneSet.forEach((k) => { r[k] = gasto.r[k] || {}; }); gasto.r = r;
  } else {
    doneSet.forEach((k) => { if (gasto.r[k]) return; gasto.r[k] = {}; const u = usoDe(k); Object.keys(u).forEach((id) => gastaUno(k, id, u[id])); });
    Object.keys(gasto.r).forEach((k) => { if (doneSet.has(k)) return; const r = gasto.r[k]; Object.keys(r).forEach((id) => { pantry[id] = red2((pantry[id] || 0) + r[id]); }); delete gasto.r[k]; });
  }
  gastoRef = doneSet; savePantry(); saveGasto();
}
function gastado(id) { return gasto ? Object.keys(gasto.r).reduce((a, k) => a + (gasto.r[k][id] || 0), 0) : 0; }
/* Lo que hay de verdad: lo apuntado y lo marcado en la lista, menos lo que ya se ha comido de esa compra */
function enCasa() {
  const o = {}; Object.keys(pantry).forEach((id) => { if (pantry[id] > 0 && PRICE[id]) o[id] = pantry[id]; });
  const m = marcados(); if (!m.length) return o; const u = {};
  doneSet.forEach((k) => { const x = usoDe(k), r = (gasto && gasto.r[k]) || {}; Object.keys(x).forEach((id) => { u[id] = (u[id] || 0) + Math.max(0, x[id] - (r[id] || 0)); }); });
  m.forEach((id) => { const v = siNo(id) ? 1 : (o[id] || 0) + Math.max(0, bought[id] - (u[id] || 0)); if (v > 0) o[id] = v; });
  return o;
}
const marcados = () => visibleIds.filter((id) => checked.has(id) && PRICE[id] && bought[id]);
function guardaCompra() {
  const ids = marcados(); if (!ids.length) return;
  const antes = { p: JSON.stringify(pantry), g: JSON.stringify(gasto) };
  ids.forEach((id) => { pantry[id] = siNo(id) ? 1 : red2((pantry[id] || 0) + bought[id]); gasto.eu = red2(gasto.eu + (costs[id] || 0)); checked.delete(id); });
  // De esa compra ya se ha comido algo si hay comidas hechas
  doneSet.forEach((k) => { const u = usoDe(k), r = gasto.r[k] || {}; ids.forEach((id) => { if (u[id]) gastaUno(k, id, u[id] - (r[id] || 0)); }); });
  savePantry(); saveGasto(); saveChecked(); renderList(); Native.success();
  toast(ids.length + (ids.length === 1 ? ' producto guardado' : ' productos guardados') + ' en casa.', () => { pantry = JSON.parse(antes.p); gasto = JSON.parse(antes.g); ids.forEach((id) => checked.add(id)); savePantry(); saveGasto(); saveChecked(); renderList(); });
}

/* ---- Qué puedo cocinar ---- */
function faltaDe(m, h, f) {
  const o = { hay: [], falta: [], poco: [] }; // poco: especias y básicos, que no impiden cocinar
  needsOf(m.id).forEach((n) => { if (!PRICE[n[0]]) return; if (siNo(n[0]) ? h[n[0]] > 0 : (h[n[0]] || 0) >= n[1] * f * 0.8) o.hay.push(n[0]); else (BASICO.indexOf(n[0]) >= 0 ? o.poco : o.falta).push(n[0]); });
  return o;
}
const caducaEn = (id) => expiry[id] ? dayNum(expiry[id]) - dayNum(isoDate(new Date())) : 99;
function cocinables(cat) {
  const h = enCasa(), l = [];
  Object.keys(DISHES).forEach((k) => {
    const m = DISHES[k]; if (m.cat !== cat || m.fuera !== undefined || !cabe(m) || likes[m.id] === -1 || !needsOf(k).length) return;
    const x = faltaDe(m, h, SC()), suyo = x.hay.filter((id) => BASICO.indexOf(id) < 0); if (!suyo.length || x.falta.length > 2) return;
    l.push({ m: m, falta: x.falta, poco: x.poco, corre: x.hay.filter((id) => caducaEn(id) <= 3), p: suyo.length });
  });
  return l.sort((a, b) => a.falta.length - b.falta.length || b.corre.length - a.corre.length || (likes[b.m.id] === 1) - (likes[a.m.id] === 1) || a.poco.length - b.poco.length || b.p - a.p);
}
const nomb = (ids) => ids.map((id) => PNAMES[id].replace(/ \(.*/, '').toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' y $1');
function casaNota(m, f) {
  const h = enCasa(); if (!Object.keys(h).length || !needsOf(m.id).length) return '';
  const x = faltaDe(m, h, f), n = x.falta.concat(x.poco);
  return '<p class="casa-n' + (n.length ? '' : ' ok') + '">' + icon(n.length ? 'jar' : 'check') + '<span>' + (n.length ? '<b>Te falta:</b> ' + nomb(n) + '.' : '<b>Lo tienes todo en casa.</b>') + '</span></p>';
}
/* «Generar semana» prefiere platos que gasten lo que hay, antes lo que caduca pronto */
function premioCasa(m, h) {
  const l = needsOf(m.id).filter((n) => PRICE[n[0]] && !siNo(n[0])); if (!l.length) return 0;
  const f = SC(); let v = 0, prisa = 0;
  l.forEach((n) => { const c = Math.min(1, (h[n[0]] || 0) / (n[1] * f)); v += c; if (c > 0.6 && caducaEn(n[0]) <= 4) prisa = 1; });
  return 190 * v / l.length + 160 * prisa;
}
function gastaCopia(m, h) { needsOf(m.id).forEach((n) => { if (h[n[0]]) h[n[0]] = Math.max(0, h[n[0]] - n[1] * SC()); }); }

/* ---- Pantalla ---- */
function casaProductos() {
  const vale = new Set(), alguno = new Set();
  Object.keys(DISHES).forEach((k) => { const m = DISHES[k]; if (m.left) return; const c = cabe(m); needsOf(k).forEach((n) => { alguno.add(n[0]); if (c) vale.add(n[0]); }); });
  return ITEMS.map((it) => it[0]).filter((id) => PNAMES[id] && PRICE[id] && (vale.has(id) || !alguno.has(id) || pantry[id] > 0));
}
const tengo = () => Object.keys(pantry).filter((id) => pantry[id] > 0 && PNAMES[id] && PRICE[id]);
const unCasa = (id) => PUNIT[id] || 'g', pasoCasa = (id) => /^(g|ml)$/.test(unCasa(id)) ? Math.max(25, Math.round(PRICE[id].size / 4 / 25) * 25) : 1;
const cantidad = (id) => /^(g|ml)$/.test(unCasa(id)) ? Math.round(pantry[id]) : Math.round(pantry[id] * 10) / 10;
function openPantry(btn, tab) {
  const el = $('#sheet-body'); if (!tab && el.querySelector('#casa')) { pintaCasa(); return; }
  casaTab = tab || (tengo().length ? 'tengo' : 'mas'); casaQ = '';
  openSheet('<div class="chef"><span class="big" aria-hidden="true">' + icon('fridge') + '</span><div><small>Nevera y despensa</small><h2 id="r-title">Lo que tengo en casa</h2></div></div><div id="casa"></div>', btn); pintaCasa();
}
function pintaCasa() {
  const el = $('#casa'); if (!el) return; const ids = tengo(), seg = (k, t) => '<button data-ct="' + k + '" aria-pressed="' + (casaTab === k) + '">' + t + '</button>';
  el.innerHTML = '<div class="seg casa-seg">' + seg('tengo', 'Tengo' + (ids.length ? ' (' + ids.length + ')' : '')) + seg('mas', 'Añadir') + seg('cocinar', 'Qué cocino') + '</div>' + ({ tengo: casaTengo, mas: casaMas, cocinar: casaCocinar })[casaTab](ids);
}
function casaVacia(t) { return '<div class="void casa-v"><b>Aún no has apuntado nada</b><p>' + t + '</p><button class="cta-cook" data-ct="mas">' + icon('plus') + 'Añadir lo que tengo</button></div>'; }
function casaTengo(ids) {
  if (!ids.length) return casaVacia('Toca lo que hay en tu nevera y te digo qué puedes cocinar. También lo quito de la lista de la compra.');
  const bas = (id) => +(BASICO.indexOf(id) >= 0); ids.sort((a, b) => caducaEn(a) - caducaEn(b) || bas(a) - bas(b) || PNAMES[a].localeCompare(PNAMES[b], 'es'));
  return '<p class="field-note">Se descuenta solo cuando marcas una comida como hecha.</p><div class="casa-l">' + ids.map((id) => {
    const d = caducaEn(id), cad = expiry[id];
    return '<div class="casa-r" data-id="' + id + '">' + prodTile(id) + '<div class="casa-t"><b>' + PNAMES[id] + '</b>' + (cad ? '<label class="casa-c' + (d <= 3 ? ' ya' : '') + '"><span>' + (d < 0 ? 'Caducado' : d === 0 ? 'Caduca hoy' : d === 1 ? 'Caduca mañana' : 'Caduca') + '</span><input type="date" data-exp="' + id + '" value="' + cad + '" aria-label="Fecha de caducidad de ' + PNAMES[id] + '"></label>' : BASICO.indexOf(id) >= 0 ? '' : '<button class="casa-c" data-exp-add="' + id + '">' + icon('calendar') + 'Caducidad</button>') + '</div>' +
      (siNo(id) ? '<button class="casa-x" data-cq="0" aria-label="Ya no tengo ' + PNAMES[id] + '">' + icon('x') + '</button>' :
        '<div class="casa-q"><button data-cq="-1" aria-label="Menos ' + PNAMES[id] + '">' + icon('minus') + '</button><label><input class="pn" data-pn="' + id + '" type="number" inputmode="decimal" min="0" value="' + cantidad(id) + '" aria-label="Cantidad de ' + PNAMES[id] + '"><small>' + unCasa(id) + '</small></label><button data-cq="1" aria-label="Más ' + PNAMES[id] + '">' + icon('plus') + '</button></div>') + '</div>';
  }).join('') + '</div><button class="tool wide2" id="pn-clear">' + icon('trash') + 'Vaciar todo</button>';
}
function casaMas() {
  const faltanB = casaProductos().filter((id) => BASICO.indexOf(id) >= 0 && !(pantry[id] > 0));
  return '<input class="search" id="casa-q" type="search" placeholder="Buscar: huevos, arroz, pollo…" autocomplete="off" value="' + esc(casaQ) + '" aria-label="Buscar un producto">' +
    (faltanB.length > 2 ? '<button class="tool wide2" id="casa-b">' + icon('jar') + 'Tengo lo básico: aceite, ajo y especias</button>' : '') +
    '<p class="field-note">Toca lo que tengas. Apunto un envase, y luego puedes cambiar la cantidad.</p><div id="casa-g">' + casaGrid() + '</div>';
}
function casaGrid() {
  const q = NORM(casaQ.trim()), l = casaProductos().filter((id) => !q || NORM(PNAMES[id]).indexOf(q) >= 0);
  const g = AISLES.map((a) => { const x = l.filter((id) => AISLE_OF[id] === a.k); return x.length ? '<h3>' + a.title + '</h3><div class="casa-g">' + x.map((id) => '<button data-casa="' + id + '" aria-pressed="' + (pantry[id] > 0) + '">' + prodTile(id) + '<span>' + PNAMES[id] + '</span></button>').join('') + '</div>' : ''; }).join('');
  return g || '<p class="intro">No encuentro «' + esc(casaQ) + '». Prueba con otra palabra.</p>';
}
function casaCocinar(ids) {
  if (!Object.keys(enCasa()).length) return casaVacia('Dime qué hay en tu cocina y te enseño los platos que puedes hacer ahora mismo.');
  const l = cocinables(casaCat), g = (n, t) => { const x = l.filter((r) => r.falta.length === n).slice(0, 12); return x.length ? '<h3>' + t + '</h3><div class="casa-p">' + x.map(casaPlato).join('') + '</div>' : ''; };
  return '<div class="seg casa-cat">' + [['main', 'Comida o cena'], ['light', 'Desayuno o merienda']].map((c) => '<button data-cc="' + c[0] + '" aria-pressed="' + (casaCat === c[0]) + '">' + c[1] + '</button>').join('') + '</div>' +
    (g(0, 'Lo tienes todo') + g(1, 'Te falta una cosa') + g(2, 'Te faltan dos') || '<p class="intro">Con lo que has apuntado no me sale ningún plato todavía. Añade más cosas: el arroz, los huevos o una lata de atún dan mucho juego.</p><button class="tool primary wide2" data-ct="mas">' + icon('plus') + 'Añadir más cosas</button>');
}
function casaPlato(r) {
  const m = r.m;
  return '<div class="casa-d"><button class="casa-o" data-cr="' + m.id + '">' + artTile(m) + '<span class="casa-dt"><b>' + esc(m.name) + '</b><small>' + esc(m.time) + ' · ' + kcOf(m) + ' kcal</small>' +
    (r.corre.length ? '<em class="ya">Gasta ' + nomb(r.corre) + ', que caduca pronto</em>' : '') + (r.falta.length ? '<em>Falta: ' + nomb(r.falta) + '</em>' : '') + (r.poco.length ? '<small>Mira si tienes ' + nomb(r.poco) + '</small>' : '') + '</span></button><button class="casa-a" data-ca2="' + m.id + '" aria-label="Añadir ' + esc(m.name) + ' a mi menú">' + icon('plus') + '</button></div>';
}
/* Tarjetas de entrada en Compra y en Recetas */
function renderCasa() {
  const n = tengo().length, c = $('#casa-card'), r = $('#casa-rec'); if (!c || !gasto) return;
  const m = marcados().length, nota = !n ? 'Apúntalo y lo quito de la lista' : n + (n === 1 ? ' producto' : ' productos') + (ahorroCasa >= 1 ? ' · te ahorran unos ' + Math.round(ahorroCasa) + ' €' : '');
  const h = (id, ic, t, s) => '<button class="casa-b" id="' + id + '"><span class="casa-i" aria-hidden="true">' + icon(ic) + '</span><span><b>' + t + '</b><small>' + s + '</small></span>' + icon('next') + '</button>';
  c.innerHTML = h('pantry-btn', 'fridge', 'Lo que tengo en casa', nota) + (m ? '<button class="tool primary wide2" id="casa-save">' + icon('check') + 'Guardar en casa lo marcado (' + m + ')</button>' : '');
  const k = n || m ? cocinables('main').filter((x) => !x.falta.length).length : 0;
  r.innerHTML = h('casa-que', 'fridge', '¿Qué cocino con lo que tengo?', k ? k + (k === 1 ? ' plato listo' : ' platos listos') + ' para hacer ya' : n ? 'Mira qué te falta para cada plato' : 'Dime qué hay en tu nevera');
}
let ahorroCasa = 0;
/* Lo que cuesta de menos la lista por tener cosas en casa (sin contar la compra de esta semana ya guardada) */
function calculaAhorro(full, net) {
  ahorroCasa = Math.max(0, Object.keys(full).reduce((a, id) => { const p = PRICE[id]; if (!p || hiddenBase[id] || !(pantry[id] > 0 || gastado(id) > 0)) return a; const x = priceInfo(id, full[id]); return a + x.cost - (net[id] > 0 ? priceInfo(id, net[id]).cost : 0); }, 0) - (gasto ? gasto.eu : 0));
}
function initCasa() {
  const g = leeJSON('gasto-v1', null);
  gasto = g && g.r ? { w: g.w, r: g.r, eu: +g.eu || 0 } : { w: weekStart(), r: {}, eu: 0 }; gastoRef = doneSet;
  if (!g) doneSet.forEach((k) => { gasto.r[k] = {}; }); // lo ya comido antes de estrenar esto no descuenta
  cuadraCasa(); renderList();
  $('#casa-card').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'casa-save') guardaCompra(); else openPantry(b, tengo().length ? 'tengo' : 'mas'); });
  $('#casa-rec').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) openPantry(b, 'cocinar'); });
  const sb = $('#sheet-body');
  sb.addEventListener('input', (e) => { if (e.target.id === 'casa-q') { casaQ = e.target.value; $('#casa-g').innerHTML = casaGrid(); } });
  sb.addEventListener('change', (e) => { if ($('#casa') && (e.target.dataset.exp || e.target.dataset.pn)) { if (e.target.dataset.pn && !(pantry[e.target.dataset.pn] > 0)) delete expiry[e.target.dataset.pn]; if (e.target.dataset.exp && !e.target.value) delete expiry[e.target.dataset.exp]; saveExpiry(); pintaCasa(); } });
  sb.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (b.id === 'casa-volver') { openPantry(lastBtn, 'cocinar'); return; }
    if (!$('#casa')) return;
    if (d.ct) { casaTab = d.ct; pintaCasa(); sb.scrollTop = 0; }
    else if (d.cc) { casaCat = d.cc; pintaCasa(); }
    else if (d.casa) {
      const id = d.casa, old = pantry[id] || 0, exp = expiry[id];
      if (old > 0) { pantry[id] = 0; delete expiry[id]; if (Math.abs(old - PRICE[id].size) > 1 && !siNo(id)) toast('Quitado: ' + PNAMES[id] + '.', () => { pantry[id] = old; if (exp) expiry[id] = exp; guardaCasa(); }); } else pantry[id] = siNo(id) ? 1 : PRICE[id].size;
      b.setAttribute('aria-pressed', pantry[id] > 0); savePantry(); saveExpiry(); renderList(); Native.tap(); document.querySelector('[data-ct=tengo]').textContent = 'Tengo' + (tengo().length ? ' (' + tengo().length + ')' : '');
    } else if (d.cq !== undefined) {
      const id = b.closest('.casa-r').dataset.id, old = pantry[id], exp = expiry[id], v = d.cq === '0' ? 0 : Math.max(0, red2(old + d.cq * pasoCasa(id)));
      pantry[id] = v; if (!v) { delete expiry[id]; toast('Quitado: ' + PNAMES[id] + '.', () => { pantry[id] = old; if (exp) expiry[id] = exp; guardaCasa(); }); } guardaCasa(); Native.tap();
    } else if (b.id === 'casa-b') { casaProductos().filter((id) => BASICO.indexOf(id) >= 0).forEach((id) => { if (!(pantry[id] > 0)) pantry[id] = siNo(id) ? 1 : PRICE[id].size; }); guardaCasa(); toast('Básicos apuntados.'); }
    else if (b.id === 'pn-clear') { const p = JSON.stringify(pantry), x = JSON.stringify(expiry); pantry = {}; expiry = {}; guardaCasa(); toast('Todo vacío.', () => { pantry = JSON.parse(p); expiry = JSON.parse(x); guardaCasa(); }); }
    else if (d.cr) { const o = lastBtn; openRecipe(d.cr, o); sb.insertAdjacentHTML('afterbegin', '<button id="casa-volver">' + icon('prev') + 'Volver</button>'); }
    else if (d.ca2) openAdd(d.ca2, lastBtn);
  });
}
function guardaCasa() { savePantry(); saveExpiry(); renderList(); pintaCasa(); }
