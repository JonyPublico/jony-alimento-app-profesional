/* ================= Mealtum: raciones a medida, recetario, bienvenida y ambiente =================
   Se carga antes que app.js: aquí solo hay funciones y tablas; app.js las llama al arrancar. */

const APP_VERSION = '2.12.1';

/* ---- Raciones a medida: los platos base están pensados para unas 3.300 kcal al día ---- */
const BASE_KCAL = 3300;
function scaleFor(kcal) { return Math.min(1.3, Math.max(0.45, Math.round(kcal / BASE_KCAL * 20) / 20)); }
function SC() { return settings.auto ? scaleFor(settings.kcal) : 1; }
function kcOf(m) { return Math.round(m.kcal * SC()); }
const SINGULAR = { huevos: 'huevo', latas: 'lata', tortillas: 'tortilla', rebanadas: 'rebanada', cucharadas: 'cucharada', cucharaditas: 'cucharadita', lonchas: 'loncha', panes: 'pan', tomates: 'tomate', grandes: 'grande', duros: 'duro', colmadas: 'colmada', fritos: 'frito', gruesas: 'gruesa', maduros: 'maduro', dientes: 'diente', hamburguesas: 'hamburguesa', 'plátanos': 'plátano', aguacates: 'aguacate', filetes: 'filete' };
function halfTxt(q) { const h = Math.max(0.5, Math.round(q * 2) / 2), w = Math.floor(h); return (w || '') + (h > w ? '½' : ''); }
function scaleGrams(t, f) { return t.replace(/(\d+)(\s?)(g|ml)\b/g, (_, n, sp, u) => Math.max(1, +n * f >= 20 ? Math.round(+n * f / 5) * 5 : Math.round(+n * f)) + sp + u); }
const PIEZAS = /^(huevo|lata|hamburgues|rebanada|pan\b|panes|tortilla|loncha|entrecot)/i;
function plural(w) {
  if (/s$/i.test(w) || w === 'entrecot') return w === 'entrecot' ? 'entrecots' : w;
  if (/[aeo]$/i.test(w)) return w + 's';
  return w.replace(/ín$/, 'in').replace(/ón$/, 'on').replace(/án$/, 'an').replace(/z$/, 'c') + 'es';
}
/* enteras: para cocinar para dos, huevos, latas o panes se redondean a piezas enteras */
function scaleItem(t, f, enteras) {
  if (Math.abs(f - 1) < 0.02) return t;
  let o = scaleGrams(t, f);
  const q0 = o.match(/^(?:(\d+) (?!g\b|ml\b)|(Media|Medio) |(Un cuarto) de )(.*)$/);
  if (q0) {
    let n = q0[1] ? +q0[1] : q0[2] ? 0.5 : 0.25, rest = q0[4];
    rest = rest.replace(/^(cucharad\S*) y media\b/, (_, w) => { n += 0.5; return w; });
    if (enteras) rest = rest.replace(' (2 wraps)', '');
    let q = Math.max(0.5, Math.round(n * f * 2) / 2);
    if (enteras && PIEZAS.test(rest)) q = Math.max(1, Math.round(n * f));
    if (n < 1 && (q <= n || n * f < 0.4)) return o;
    if (n > 1 && q <= 1) rest = rest.replace(/[a-záéíóúñ]+/gi, (w) => SINGULAR[w] || w);
    if (n < 2 && q > 1) rest = rest.replace(/^([a-záéíóúñ]+)( (?!de\b|y\b|con\b|en\b)[a-záéíóúñ]+)?/i, (_, a, b) => plural(a) + (b ? ' ' + plural(b.trim()) : ''));
    o = halfTxt(q) + ' ' + rest;
  }
  return o.replace(/\bde (\d+) huevos\b/, (_, n) => { const h = enteras ? String(Math.max(1, Math.round(+n * f))) : halfTxt(+n * f); return 'de ' + h + (h === '1' || h === '½' ? ' huevo' : ' huevos'); });
}

/* ---- Lo que no comes ---- */
const AVOID = [['carne', 'Carne'], ['cerdo', 'Cerdo'], ['pescado', 'Pescado y marisco'], ['lact', 'Lácteos'], ['gluten', 'Gluten'], ['huevo', 'Huevo'], ['frutos', 'Frutos secos'], ['soja', 'Soja'], ['fructosa', 'Fructosa'], ['fructanos', 'Fructanos']];
const AVOID_RX = {
  carne: /pollo|pavo|ternera|cerdo|jam[oó]n|bacon|chorizo|carne|hamburgues|entrecot|contramuslo|pechuga|solomillo/i, cerdo: /cerdo|jam[oó]n|bacon|chorizo|carne picada|hamburgues/i,
  pescado: /at[uú]n|salm[oó]n|merluza|gamba|pescado|marisco|bacalao|sepia|mejill|caballa/i, lact: /leche(?! de coco)|yogur(?! de soja)|skyr|queso|nata|mantequilla|cottage|emmental|parmesano|mozzarella|feta|pesto|prote[ií]na en polvo|chocolate/i,
  gluten: /macarr|espagueti|pasta|fideos(?! de arroz)|gnocchi|cusc|tortillas? de trigo|tortillas? grandes|\bpan\b|\bpanes\b|pita|avena|granola|salsa de soja|empanad|rebanada|seit[aá]n/i, huevo: /huevo|mayonesa|tortilla de|ensaladilla|empanad/i, frutos: /cacahuete|nuez|nueces|pesto|granola|almendra/i, soja: /soja|tofu/i
};
const AVOID_IDS = { carne: 'pavo-picado pechuga contramuslos pollo-empanado ternera solomillo-cerdo chorizo jamon bacon carne-picada hamburguesas entrecot fiambre-pavo', cerdo: 'solomillo-cerdo chorizo jamon bacon carne-picada hamburguesas', pescado: 'salmon atun salmon-ahumado merluza gambas bacalao sepia mejillones caballa', lact: 'leche yogur skyr cottage rallado emmental lonchas nata parmesano mozzarella feta queso-crema pesto proteina chocolate', gluten: 'macarrones gnocchis cuscus tortillas panes pan pan-molde pan-rallado pita avena granola soja pollo-empanado espaguetis seitan fideos-sopa', huevo: 'huevos mayonesa ensaladilla pollo-empanado', frutos: 'cacahuete nueces pesto granola', soja: 'soja soja-tex tofu bebida-soja yogur-soja' };
const flagCache = {};
function flagsOf(m) {
  if (!flagCache[m.id]) {
    const txt = m.items.join(' | '), ids = needsOf(m.id).map((n) => n[0]);
    flagCache[m.id] = Object.keys(AVOID_RX).filter((k) => AVOID_RX[k].test(txt) || ids.some((id) => AVOID_IDS[k].split(' ').indexOf(id) >= 0));
  }
  return flagCache[m.id];
}
function isVeg(m) { const f = flagsOf(m); return f.indexOf('carne') < 0 && f.indexOf('pescado') < 0; }

/* Cambia los platos del menú que chocan con lo que no comes */
function fixAvoided(base) {
  const np = base.map((r) => r.slice()), all = Object.keys(DISHES).map((k) => DISHES[k]).filter(cabe);
  const count = {}; let clash = false;
  np.forEach((r, i) => r.forEach((id, s) => {
    if (!isAvoided(DISHES[id])) return;
    const suya = all.find((m) => m.de === id && np[i].indexOf(m.id) < 0); if (suya) { np[i][s] = suya.id; return; }
    const pool = all.filter((m) => m.cat === SLOT_CAT[s] && np[i].indexOf(m.id) < 0);
    if (!pool.length) { clash = true; return; }
    pool.sort((a, b) => (count[a.id] || 0) - (count[b.id] || 0) || Math.abs(a.kcal - DISHES[id].kcal) - Math.abs(b.kcal - DISHES[id].kcal));
    np[i][s] = pool[0].id; count[pool[0].id] = (count[pool[0].id] || 0) + 1;
  }));
  return { plan: np, clash: clash };
}

/* ---- Tarjetas ---- */
function artTile(m, cls) { return '<span class="tile ' + (cls || '') + '"><img src="' + artSrc(m.id, m.emoji) + '" alt="" width="360" height="360" loading="lazy" decoding="async"></span>'; }
function artHero(m, cls) { return '<div class="rhero ' + (cls || '') + '"><img src="' + artSrc(m.id, m.emoji, true) + '" alt="' + esc(m.name) + '">' + (fotoOrientativa(m) ? '<span class="orient">Foto orientativa</span>' : m.n && !fotoDe(m.id) ? '<span class="orient">Dibujo orientativo</span>' : '') + '</div>'; }

/* La comida que toca ahora sale en grande; el resto, en una fila */
function mealHTML(m, i, s, big) {
  if (m.fuera !== undefined) return fueraHTML(m, i, s);
  const f = pf(i, s), all = tf(i, s), k = i + '-' + s, done = doneSet.has(k), pos = ' data-d="' + i + '" data-s="' + s + '"', mine = photos[photoKey(i, s)];
  const when = settings.gym[i] && s === 1 ? ' · antes de entrenar' : settings.gym[i] && s === 2 ? ' · recuperación' : '';
  const rate = ratings[noteKey(m.id)], pic = mine || artSrc(m.id, m.emoji, big);
  return '<article class="meal' + (big ? ' big' : '') + (big && !mine && !fotoDe(m.id) ? ' nofoto' : '') + (done ? ' is-done' : '') + '" style="--n:' + s + '">' +
    '<button class="meal-art" data-act="recipe" data-id="' + m.id + '"' + pos + ' aria-label="Ver receta de ' + esc(m.name) + '"><span class="tile"><img src="' + pic + '" alt="" width="360" height="360"></span>' + (big ? '<span class="now-tag">Ahora toca</span>' : '') + '</button>' +
    '<div class="meal-tx" data-act="recipe" data-id="' + m.id + '"' + pos + '><p class="slot">' + SLOT_LABEL[s] + when + '</p><h3>' + esc(m.name) + (likes[m.id] === 1 ? '<span class="marca" title="Me gusta">' + icon('heart') + '</span>' : '') + '</h3>' +
    '<p class="mac"><b>' + Math.round(m.kcal * f) + ' kcal</b><span>' + Math.round((m.prot || 0) * f) + ' g prot.</span>' + (big ? '<span>' + Math.round((m.c || 0) * f) + ' g carb.</span><span>' + esc(m.time) + '</span>' : '') + (rate ? '<span>★ ' + rate + '</span>' : '') + '</p>' + (sobraPara(i, s).length ? '<p class="x2">Cocina doble: hay sobras previstas</p>' : '') + '</div>' +
    '<div class="meal-side"><button class="check" data-act="done"' + pos + ' aria-pressed="' + done + '" aria-label="Marcar ' + SLOT_NAME[s] + ' como hecha">' + icon('check') + '</button>' +
    '<button class="mdots" data-act="more" data-id="' + m.id + '"' + pos + ' aria-label="Más opciones para ' + SLOT_NAME[s] + '">' + icon('dots') + '</button></div>' +
    mateLine(m, i, s) + (big && all > f ? '<p class="ings"><b>Para los dos:</b> ' + m.items.map((t) => esc(scaleItem(t, all, true))).join(' · ') + '</p>' : '') +
    (notes[noteKey(m.id)] ? '<p class="note">' + esc(notes[noteKey(m.id)]) + '</p>' : '') +
    (big ? '<div class="acts"><button class="recipe-btn" data-act="cook" data-id="' + m.id + '"' + pos + '>' + icon('flame') + 'Cocinar</button><button class="recipe-btn ghost" data-act="swap"' + pos + '>' + icon('swap') + 'Cambiar</button><button class="recipe-btn ghost full" data-act="fuera" data-n="1"' + pos + '>' + icon('fork') + 'Como fuera <small>≈ ' + L1(FUERA[m.cat][1][1]) + ' kcal</small></button></div>' : '') + '</article>';
}
function openMore(id, i, s, btn) {
  const m = DISHES[id], pos = ' data-d="' + i + '" data-s="' + s + '"', po = portions[i + '-' + s] || 1, ph = photos[photoKey(i, s)];
  const row = (act, ic, t, sub) => '<button class="mrow2" data-more="' + act + '" data-act="' + act + '" data-id="' + id + '"' + pos + '>' + icon(ic) + '<span><b>' + t + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span></button>';
  openSheet('<div class="chef">' + artTile(m, 'big') + '<div><small>' + DAYS[i].day + ' · ' + SLOT_LABEL[s] + '</small><h2 id="r-title">' + esc(m.name) + '</h2></div></div><div class="mlist">' +
    (m.fuera !== undefined ? row('nofuera', 'undo', 'Volver a mi plato', esc(DISHES[sinFuera(plan)[i][s]].name)) + row('swap', 'swap', 'Elegir otro plato') + row(ph ? 'photoview' : 'photo', 'camera', ph ? 'Ver mi foto' : 'Hacer una foto') + '</div>' :
    '<button class="mrow2" data-more="fuera" data-act="fuera" data-n="1"' + pos + '>' + icon('fork') + '<span><b>Como fuera</b><small>Cuento unas ' + L1(FUERA[m.cat][1][1]) + ' kcal y listo</small></span></button>' + row('cook', 'flame', 'Cocinar paso a paso') + row('swap', 'swap', 'Cambiar por otro plato') + row('surprise', 'dice', 'Sorpréndeme') +
    row('portion', 'plate', 'Tamaño de la ración', 'Ahora ' + (po < 1 ? 'pequeña' : po > 1 ? 'grande' : 'normal') + '. Toca para cambiarla') + row(ph ? 'photoview' : 'photo', 'camera', ph ? 'Ver mi foto' : 'Hacer una foto') + '</div>'), btn);
}

/* ---- Recetario ---- */
function recipeCard(m, used) {
  return '<article class="rc"><button class="rc-open" data-act="recipe" data-id="' + m.id + '">' + artTile(m) +
    (used ? '<span class="rc-tag">En tu menú</span>' : '') + '<b>' + esc(m.name) + '</b><small>' + esc(m.time) + ' · ' + kcOf(m) + ' kcal · ' + Math.round((m.prot || 0) * SC()) + ' g prot.</small></button>' +
    '<button class="rc-add" data-act="addmenu" data-id="' + m.id + '" aria-label="Añadir ' + esc(m.name) + ' a mi menú">' + icon('plus') + '</button>' +
    '<button class="rc-like" data-act="fav" data-id="' + m.id + '" aria-pressed="' + (likes[m.id] === 1) + '" aria-label="Favorito">' + icon('heart') + '</button></article>';
}
const NORM = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function renderComodin() {
  const used = new Set(); plan.forEach((r) => r.forEach((id) => used.add(String(id).replace(/^L:/, ''))));
  const q = NORM(comodinQuery.trim()), f = comodinFilter;
  let list = Object.keys(DISHES).map((k) => DISHES[k]).filter((m) => f === 'vegan' ? !m.left && !isAvoided(m) : cabe(m));
  const mins = (m) => { const x = parseInt(m.time, 10) || 99; return /fr[ií]o/.test(m.time) ? 99 : x; };
  if (q) list = list.filter((m) => q.split(/\s+/).every((w) => NORM(m.name + ' ' + m.items.join(' ')).indexOf(w) >= 0));
  const T = { new: (m) => m.n, pescado: (m) => esDe(m, 'pescado'), legumbre: (m) => esDe(m, 'legumbre'), cuchara: (m) => conTag(m, 'cuchara') || /^(lentejas|chili|fabada-rapida|ramen|salmorejo|garbanzos-espinacas|lentejas-verduras)/.test(m.id) && m.cat === 'main', ligera: (m) => m.cat === 'main' && m.kcal <= 860, free: (m) => !used.has(m.id), fav: (m) => likes[m.id] === 1, mine: (m) => m.custom, fast: (m) => mins(m) <= 20, prot: (m) => (m.prot || 0) * 4 / m.kcal >= 0.25, veg: isVeg, vegan: isVegan, cheap: (m) => dishCost(m.id) <= (m.cat === 'main' ? 2.6 : 1.4), es: (m) => (m.tags || []).indexOf('es') >= 0 || /tortilla-patatas|ensaladilla|huevos-rotos|lentejas|arroz-cubana|bocadillo-tortilla/.test(m.id), mundo: (m) => (m.tags || []).indexOf('mundo') >= 0 || /fajitas|burrito|curry|chili|rancheros|quesadillas|carbonara|3-delicias/.test(m.id), nooven: (m) => !/airfryer|horno|hornea/i.test(m.steps.join(' ') + ' ' + m.items.join(' ')) };
  if (T[f]) list = list.filter(T[f]);
  if (f === 'ppe') list.sort((a, b) => (b.prot || 0) / Math.max(0.5, dishCost(b.id)) - (a.prot || 0) / Math.max(0.5, dishCost(a.id)));
  const sec = (cat, title) => { const l = list.filter((m) => m.cat === cat); return l.length ? '<h3 class="jk-sub">' + title + ' <span>' + l.length + '</span></h3><div class="rgrid">' + l.map((m) => recipeCard(m, used.has(m.id))).join('') + '</div>' : ''; };
  const home = !q && f === 'all', rail = (t, l) => l.length > 2 ? '<h3 class="jk-sub">' + t + '</h3><div class="rail">' + l.slice(0, 8).map((m) => recipeCard(m, used.has(m.id))).join('') + '</div>' : '';
  const fresh = home ? list.filter((m) => FOTOS.has(m.id) && !used.has(m.id)).filter((_, n) => (n + weekIdx()) % 5 === 0) : [];
  const nuevas = home ? list.filter((m) => m.n && !used.has(m.id)).map((m, n) => [(n * 7 + weekIdx() * 5) % 37, m]).sort((a, b) => a[0] - b[0]).map((x) => x[1]) : [];
  $('#comodin').innerHTML = (home ? rail('Recién llegadas', nuevas) + rail('Para probar esta semana', fresh) + rail('Listas en 15 minutos', list.filter((m) => m.cat === 'main' && mins(m) <= 15)) + rail('Con más proteína', list.filter((m) => m.cat === 'main' && fotoDe(m.id)).sort((a, b) => b.prot / b.kcal - a.prot / a.kcal)) : '') +
    (sec('main', 'Comida o cena') + sec('light', 'Desayuno o merienda') || '<div class="void">' + '<img src="' + artSrc('nada', '🔎') + '" alt=""><b>No hay platos así</b><p>Prueba con otro filtro, otra palabra, o crea el tuyo.</p></div>');
}
function openAdd(id, btn) {
  const m = DISHES[id], slots = m.cat === 'main' ? [1, 3] : [0, 2];
  openSheet('<div class="chef">' + artTile(m, 'big') + '<div><small>Añadir a mi menú</small><h2 id="r-title">' + esc(m.name) + '</h2></div></div>' +
    '<p class="intro">Elige el hueco. Sustituye al plato que hay ahora y la compra se ajusta sola.</p><div class="slots">' +
    DAYS.map((D, i) => '<div class="srow2' + (i === todayIdx ? ' now' : '') + '"><b>' + D.day + '</b>' + slots.map((s) => '<button data-addto="' + i + ',' + s + ',' + esc(id) + '"' + (plan[i][s] === id ? ' disabled' : '') + '><small>' + SLOT_LABEL[s] + '</small>' + esc(DISHES[plan[i][s]].name) + '</button>').join('') + '</div>').join('') + '</div>', btn);
}

/* ---- Movimiento ---- */
let lastRing = {}, navReady = false;
function animRings() {
  document.querySelectorAll('.ring [data-to]').forEach((c) => {
    const k = c.dataset.k, to = c.dataset.to; const from = lastRing[k];
    // El hueco tiene que ser mayor que la vuelta entera (327): si no, sale un segundo trozo
    const kn = c.parentNode.querySelector('.kn'), pon = (v) => { c.style.strokeDasharray = v + ' 330'; if (kn) kn.style.transform = 'rotate(' + (v / 326.73 * 360).toFixed(1) + 'deg)'; };
    pon(from === undefined ? 0 : from);
    requestAnimationFrame(() => requestAnimationFrame(() => pon(to)));
    lastRing[k] = to;
  });
}
function countTo(el, v) {
  const from = +el.dataset.v || 0; el.dataset.v = v;
  if (reduceMotion || from === v || document.hidden) { el.textContent = v.toLocaleString('es-ES'); return; }
  const t0 = performance.now();
  const step = (t) => { if (+el.dataset.v !== v) return; const p = Math.min(1, (t - t0) / 700), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(from + (v - from) * e).toLocaleString('es-ES'); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step); setTimeout(() => { if (+el.dataset.v === v) el.textContent = v.toLocaleString('es-ES'); }, 900);
}
function replay(el, cls) {
  if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
  // Si la clase se queda, cada repintado (sumar un vaso, por ejemplo) repite la entrada de todo el menú
  if (cls === 'anim') { clearTimeout(el.quita); el.quita = setTimeout(() => el.classList.remove(cls), 1100); }
}
function moveNav() {
  const on = document.querySelector('.nav .tab[aria-selected="true"]'), ind = $('#nav-ind'); if (!on || !ind) return;
  const ic = on.querySelector('.ic'); const a = ic.getBoundingClientRect(), b = ind.parentElement.getBoundingClientRect();
  ind.style.width = a.width + 'px'; ind.style.height = a.height + 'px'; ind.style.transform = 'translate(' + (a.left - b.left) + 'px,' + (a.top - b.top) + 'px)';
  if (!navReady) { navReady = true; setTimeout(() => ind.classList.add('go'), 60); }
}

/* ---- Ambiente: el cielo cambia con la hora ---- */
function dayPart() { const h = new Date().getHours(); return h < 6 || h >= 21 ? 'night' : h < 10 ? 'dawn' : h < 18 ? 'day' : 'dusk'; }
/* Cada pestaña tiene su foto; la de Menú cambia con la hora */
const TAB_FOTO = { compra: ['compra', 'La compra'], comodin: ['bienvenida', 'Recetas'], chef: ['cocina', 'Chef IA'], resumen: ['completado', 'Tu semana'], peso: ['peso', 'Tu progreso'] };
function paintAmbient() {
  const p = dayPart(), h = new Date().getHours(), t = TAB_FOTO[document.body.dataset.tab]; document.body.dataset.part = p;
  const src = 'img/fondos/' + (t ? t[0] : p) + '.webp', sc = $('#scene'); let im = sc.querySelector('img');
  if (!im || im.getAttribute('src') !== src) { const n = new Image(); n.alt = ''; n.src = src; n.className = 'in'; if (im) im.remove(); sc.append(n); im = n; }
  if (window.Native) Native.theme(!t && p === 'night');
  const hi = h < 6 || h >= 21 ? 'Buenas noches' : h < 14 ? 'Buenos días' : 'Buenas tardes';
  $('#hello').textContent = hi + (settings.name ? ', ' + settings.name : ''); $('#pon-nombre').hidden = !!settings.name; $('#tab-title').textContent = t ? t[1] : '';
}

/* ---- Bienvenida y objetivos ---- */
const GOALS = { gain: ['Ganar peso', 'Volumen con un superávit moderado'], keep: ['Mantenerme', 'Comer bien y ser constante'], lose: ['Perder grasa', 'Déficit suave, sin pasar hambre'] };
const ACT = [['1.2', 'Sedentario'], ['1.375', 'Ligero'], ['1.55', 'Activo'], ['1.725', 'Muy activo']];
let onb = null;
/* Mifflin-St Jeor (1990). Nunca por debajo del metabolismo basal ni de 1.400 kcal */
function calcTargets(o) {
  const bmr = 10 * o.kg + 6.25 * o.cm - 5 * o.age + (o.sex === 'h' ? 5 : -161), tdee = bmr * +o.act;
  const d = o.goal === 'gain' ? 350 : o.goal === 'lose' ? -Math.min(450, tdee * 0.18) : 0;
  return { tdee: Math.round(tdee / 10) * 10, kcal: Math.round(Math.max(tdee + d, bmr, 1400) / 50) * 50, prot: Math.round(o.kg * (o.goal === 'lose' ? 1.8 : 1.6) / 5) * 5, water: Math.round(o.kg * 35 / 250) * 250 };
}
const ONB = ['hola', 'nombre', 'meta', 'datos', 'ritmo', 'dieta', 'alergia', 'gustos', 'cocina', 'plan'];
const ONB_FOTOS = ['tacos-ternera', 'poke-salmon', 'pasta-pesto', 'tofu-teriyaki', 'huevos-rotos', 'curry-garbanzos', 'ramen-rapido', 'ensalada-cesar', 'chili-soja', 'espaguetis-gambas', 'tortilla-patatas', 'bowl-quinoa', 'bowl-quinoa-v', 'risotto-champinones', 'risotto-champinones-v', 'tofu-curry', 'falafel-pita', 'falafel-pita-v', 'hamburguesa', 'shakshuka', 'macarrones-soja', 'macarrones-soja-v', 'yogur-granola', 'yogur-granola-v', 'tortitas', 'tortitas-v', 'bolonesa-lentejas-v', 'batido-rojos-v', 'hummus-pita', 'chia-mango-v', 'salmorejo', 'pollo-teriyaki'];
function startOnb(again) {
  const p = settings.body || {};
  onb = { step: again ? 1 : 0, again: !!again, name: settings.name || '', goal: settings.goal || 'gain', sex: p.sex || 'h', age: p.age || '', cm: p.cm || '', kg: p.kg || '', act: p.act || '1.55', gym: settings.gym.slice(), avoid: (settings.avoid || []).slice(), diet: settings.diet, nope: settings.nope.slice(), tolera: settings.tolera.slice(), tmax: String(settings.maxMin || (again ? 0 : 25)), gear: { ...settings.gear }, bud: String(settings.budget || 0), likes: Object.keys(likes).filter((k) => likes[k] === 1) };
  document.body.style.overflow = 'hidden'; $('#onb').hidden = false; renderOnb();
}
/* Platos que enseñar en "¿Qué te apetece?", ya sin lo que no come */
function onbDishes(o) {
  const no = sinDe(o.diet, o.avoid), ok = (m) => !choca(m, no, o.tolera) && !needsOf(m.id).some((n) => o.nope.some((g) => g.split(' ').indexOf(n[0]) >= 0)), seen = {};
  return ONB_FOTOS.concat(Object.keys(DISHES)).map((id) => DISHES[id]).filter((m) => { const f = m && !m.left && (fotoDe(m.id) || (m.n && m.id)); if (!f || seen[f] || !ok(m) || (m.de && ok(DISHES[m.de]))) return false; seen[f] = 1; return true; });
}
function renderOnb() {
  const o = onb, st = ONB[o.step], pr = (v) => ' aria-pressed="' + !!v + '"';
  const seg = (k, list, cls) => '<div class="seg ' + (cls || '') + '">' + list.map((x) => '<button type="button" data-ok="' + k + '" data-ov="' + x[0] + '"' + pr(String(o[k]) === x[0]) + '>' + x[1] + '</button>').join('') + '</div>';
  const cards = (k, list) => '<div class="goals">' + list.map((x) => '<button type="button" data-ok="' + k + '" data-ov="' + x[0] + '"' + pr(o[k] === x[0]) + '><img src="' + artSrc(x[3]) + '" alt=""><span><b>' + x[1] + '</b><small>' + x[2] + '</small></span></button>').join('') + '</div>';
  const H = {
    hola: () => '<h1>Come bien toda la semana sin pensarlo</h1><p>Un menú hecho para ti, la receta de cada plato y la compra ya calculada.</p>',
    nombre: () => '<span class="big-n" aria-hidden="true">' + icon('pen') + '</span><h1><label for="o-name">¿Cómo te llamas?</label></h1><p>Así te saludo cada día.</p><input id="o-name" class="o-nom" type="text" maxlength="24" autocomplete="given-name" autocapitalize="words" enterkeyhint="next" placeholder="Escribe aquí tu nombre" aria-required="true" aria-describedby="o-nerr" value="' + esc(o.name) + '"><p class="o-nerr" id="o-nerr" role="alert"></p>',
    meta: () => '<h1>' + (o.name ? esc(o.name) + ', ¿qué' : '¿Qué') + ' quieres conseguir?</h1>' + cards('goal', Object.keys(GOALS).map((k) => [k, GOALS[k][0], GOALS[k][1], { gain: 'burrito-bowl', keep: 'bowl-quinoa', lose: 'ensalada-cesar' }[k]])),
    datos: () => '<h1>Tus datos</h1><p>Con ellos calculo tus calorías. Se quedan contigo.</p>' + seg('sex', [['h', 'Hombre'], ['m', 'Mujer']]) + '<div class="tri"><label class="fld">Edad<input id="o-age" inputmode="numeric" type="text" value="' + o.age + '" placeholder="años"></label><label class="fld">Altura<input id="o-cm" inputmode="numeric" type="text" value="' + o.cm + '" placeholder="cm"></label><label class="fld">Peso<input id="o-kg" inputmode="decimal" type="text" value="' + String(o.kg).replace('.', ',') + '" placeholder="kg"></label></div>',
    ritmo: () => '<h1>¿Cómo es tu día a día?</h1><h2>Actividad</h2>' + seg('act', ACT, 'wrap2') + '<h2>Días que entrenas</h2><div class="seg days7">' + DAYS.map((D, i) => '<button type="button" data-og="' + i + '"' + pr(o.gym[i]) + ' aria-label="' + D.day + '">' + D.short.charAt(0) + '</button>').join('') + '</div><p class="fine">Esos días pongo más carbohidratos antes de entrenar.</p>',
    dieta: () => '<h1>¿Cómo comes?</h1>' + cards('diet', Object.keys(DIETS).map((k) => [k].concat(DIETS[k]))),
    alergia: () => '<h1>¿Algo que evitar?</h1><p>Si no hay nada, sigue adelante.</p><h2>Alergias e intolerancias</h2><div class="chips">' + AVOID.filter((a) => DIET_NO[o.diet].indexOf(a[0]) < 0 && !(a[0] === 'cerdo' && DIET_NO[o.diet].length)).map((a) => '<button type="button" data-oa="' + a[0] + '"' + pr(o.avoid.indexOf(a[0]) >= 0) + '>' + a[1] + '</button>').join('') + '</div><div id="o-fructo">' + fructoHTML(o) + '</div><h2>No me gusta</h2><div class="chips">' + NOPE.filter((n) => o.diet === 'todo' || o.diet === 'pesc' || !/atun|salmon|gambas|sepia|bacalao|caballa/.test(n[0])).map((n) => '<button type="button" data-on="' + n[0] + '"' + pr(o.nope.indexOf(n[0]) >= 0) + '>' + n[1] + '</button>').join('') + '</div><p class="fine">Es un filtro por ingredientes, no una garantía. Si tienes alergia o celiaquía, comprueba siempre la etiqueta de cada producto.</p>',
    gustos: () => '<h1>¿Qué te apetece?</h1><p>Toca todos los que te comerías. Saldrán más en tu menú.</p><div class="chips pk-f">' + [['', 'Todos'], ['main', 'Comidas y cenas'], ['light', 'Desayunos y meriendas']].map((x) => '<button type="button" data-opf="' + x[0] + '"' + pr(!x[0]) + '>' + x[1] + '</button>').join('') + '</div><div class="picks">' + onbDishes(o).map((m) => '<button type="button" data-c="' + m.cat + '" data-ol="' + m.id + '"' + pr(o.likes.indexOf(m.id) >= 0) + '><img src="' + artSrc(m.id) + '" alt="" width="360" height="360" loading="lazy"><span class="hh">' + icon('heart') + '</span><b>' + esc(m.name) + '</b></button>').join('') + '</div>',
    cocina: () => '<h1>¿Cómo cocinas?</h1><h2>Tiempo entre semana</h2>' + seg('tmax', TIEMPOS) + '<h2>En tu cocina hay</h2><div class="seg">' + GEAR.map((g) => '<button type="button" data-oe="' + g[0] + '"' + pr(o.gear[g[0]]) + '>' + g[1] + '</button>').join('') + '</div><h2>Presupuesto semanal</h2>' + seg('bud', [['50', '50 €'], ['75', '75 €'], ['100', '100 €'], ['0', 'Sin límite']]) + (o.again ? '' : '<h2>¿Para quién cocinas?</h2><div class="seg"><button type="button" data-om="0"' + pr(!o.mate) + '>Solo para mí</button><button type="button" data-om="1"' + pr(o.mate) + '>Para dos</button></div>'),
    plan: () => { const t = o.t, sum = [DIETS[o.diet][0]].concat(AVOID.filter((a) => o.avoid.indexOf(a[0]) >= 0).map((a) => 'Sin ' + a[1].toLowerCase()), o.nope.length ? [o.nope.length + (o.nope.length === 1 ? ' ingrediente fuera' : ' ingredientes fuera')] : [], +o.tmax ? [o.tmax + ' min entre semana'] : [], +o.bud ? [o.bud + ' € a la semana'] : [], o.likes.length ? [o.likes.length + (o.likes.length === 1 ? ' plato favorito' : ' platos favoritos')] : []);
      return '<h1>' + (o.name ? esc(o.name) + ', este' : 'Este') + ' es tu plan</h1><div class="res"><b id="o-k">' + t.kcal.toLocaleString('es-ES') + '</b><span>kcal al día</span></div><div class="res3"><div><b>' + t.prot + ' g</b><small>proteína</small></div><div><b>' + (t.water / 1000).toFixed(1).replace('.', ',') + ' L</b><small>agua</small></div><div><b>' + o.gym.filter(Boolean).length + '</b><small>días de entreno</small></div></div><p class="sums">' + sum.map((x) => '<span>' + x + '</span>').join('') + '</p><label class="fld">¿Ya sabes tus calorías? Ajústalas<input id="o-kcal" inputmode="numeric" type="text" value="' + t.kcal + '"></label>' + (o.diet === 'vegan' ? '<p class="fine"><b>Vitamina B12.</b> ' + B12 + ' Te dejo un recordatorio en Suplementos.</p>' : '') + (o.minor ? '<p class="fine"><b>Tienes menos de 18 años.</b> Te propongo mantenerte, sin déficit. Para cambiar tu peso, habla antes con tu médico.</p>' : '') + '<p class="fine">Gastas unas ' + t.tdee.toLocaleString('es-ES') + ' kcal al día. Es una estimación general y no sustituye a un dietista ni a un médico. Consúltalo si estás embarazada, tienes una enfermedad o has tenido un trastorno de la conducta alimentaria.</p>'; }
  };
  const first = o.again ? 1 : 0, last = o.step === ONB.length - 1;
  $('#onb').innerHTML = (st === 'hola' ? '<img class="onb-bg" src="img/fondos/bienvenida.webp" alt="">' : '') + '<div class="onb-in s-' + st + '">' + (st === 'hola' ? '<p class="onb-logo"><span class="marca" role="img" aria-label="Mealtum"><img src="img/logo.webp" alt=""><span aria-hidden="true">ealtum</span></span></p>' : '<div class="dots5" role="progressbar" aria-valuemin="1" aria-valuemax="' + (ONB.length - 1) + '" aria-valuenow="' + o.step + '" aria-label="Paso ' + o.step + ' de ' + (ONB.length - 1) + '"><i style="width:' + Math.round(o.step / (ONB.length - 1) * 100) + '%"></i></div>') + '<div class="onb-b">' + H[st]() + '</div><div class="onb-n">' + (o.step > first || o.again ? '<button type="button" class="tool" id="o-back">' + (o.step === first ? 'Cancelar' : 'Atrás') + '</button>' : '<button type="button" class="tool" id="o-copy">Tengo una copia</button>') + '<button type="button" class="tool primary" id="o-next">' + (last ? 'Ver mi menú' : o.step === 0 ? 'Empezar' : st === 'gustos' ? onbCuenta(o) : 'Seguir') + '</button></div></div>';
}
const onbCuenta = (o) => (o.likes.length ? 'Seguir con ' + o.likes.length + (o.likes.length === 1 ? ' plato' : ' platos') : 'Seguir');
function onbRead() {
  const v = (id) => { const e = $(id); return e ? e.value.trim() : null; }, n = (x) => parseFloat(String(x).replace(',', '.'));
  if (v('#o-name') !== null) onb.name = v('#o-name');
  if (v('#o-age') !== null) { onb.age = n(v('#o-age')) || ''; onb.cm = n(v('#o-cm')) || ''; onb.kg = n(v('#o-kg')) || ''; }
}
function onbClick(e) {
  const b = e.target.closest('button'); if (!b || !onb) return; Native.tap(); const d = b.dataset, o = onb;
  const flip = (l, k) => { const ix = l.indexOf(k); if (ix >= 0) l.splice(ix, 1); else l.push(k); b.setAttribute('aria-pressed', ix < 0); };
  if (d.ok) { onbRead(); o[d.ok] = d.ov; b.parentElement.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)); return; }
  if (d.om) { o.mate = d.om === '1'; b.parentElement.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)); return; }
  if (d.og) { o.gym[+d.og] = o.gym[+d.og] ? 0 : 1; b.setAttribute('aria-pressed', !!o.gym[+d.og]); return; }
  if (d.oe) { o.gear[d.oe] = o.gear[d.oe] ? 0 : 1; b.setAttribute('aria-pressed', !!o.gear[d.oe]); return; }
  if (d.oa) { flip(o.avoid, d.oa); $('#o-fructo').innerHTML = fructoHTML(o); return; }
  if (d.tol) { flip(o.tolera, d.tol); return; }
  if (d.on) { flip(o.nope, d.on); return; }
  if (d.ol) { flip(o.likes, d.ol); $('#o-next').textContent = onbCuenta(o); return; }
  if (d.opf !== undefined) { $('#onb .picks').dataset.f = d.opf; b.parentElement.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)); return; }
  onbRead();
  if (b.id === 'o-back') { if (o.step === 1 && o.again) { closeOnb(); return; } o.step--; renderOnb(); $('#onb').scrollTop = 0; return; }
  if (b.id === 'o-copy') { closeOnb(); openSettings(null); setTimeout(() => { const t = $('#b-text'); if (t) { t.value = ''; t.scrollIntoView({ block: 'center' }); t.focus(); } }, 350); return; }
  if (b.id !== 'o-next') return;
  const st = ONB[o.step];
  if (st === 'nombre' && !o.name) { const i = $('#o-name'); i.setAttribute('aria-invalid', 'true'); $('#o-nerr').textContent = 'Escribe tu nombre para seguir.'; replay(i, 'no'); i.focus(); return; }
  if (st === 'datos') {
    const bad = bodyIssue(o); if (bad) { toast(bad); return; }
    o.minor = o.age < 18; if (o.minor && o.goal === 'lose') o.goal = 'keep';
    if (o.goal === 'lose' && o.kg / Math.pow(o.cm / 100, 2) < 18.5) { o.goal = 'keep'; toast('Con esa altura y peso no te propongo un déficit. He puesto mantenimiento.'); }
  }
  if (st === 'cocina') o.t = calcTargets(o);
  if (st === 'plan') { finishOnb(); return; }
  o.step++; renderOnb(); $('#onb').scrollTop = 0;
}
function finishOnb() {
  const o = onb, own = parseInt($('#o-kcal').value.replace(/\D/g, ''), 10);
  if (!(own >= 1200 && own <= 6000)) { toast('Pon entre 1200 y 6000 kcal.'); return; }
  Object.assign(settings, { kcal: own, prot: o.t.prot, water: o.t.water, name: o.name, goal: o.goal, gym: o.gym, avoid: o.avoid, auto: true, body: { sex: o.sex, age: o.age, cm: o.cm, kg: o.kg, act: o.act }, diet: o.diet, nope: o.nope, tolera: o.tolera, maxMin: +o.tmax, gear: o.gear, budget: +o.bud });
  store.set('target-v1', JSON.stringify(settings)); store.set('onb-v1', '1');
  Object.keys(likes).forEach((k) => { if (likes[k] === 1 && o.likes.indexOf(k) < 0) delete likes[k]; }); o.likes.forEach((k) => { likes[k] = 1; }); saveLikes();
  if (o.diet === 'vegan' && !supp.list.some((x) => /b12/i.test(x))) { supp.list.push('Vitamina B12'); saveSupp(); }
  if (!weights.length) { weights.push({ d: isoDate(new Date()), w: Math.round(o.kg * 10) / 10, t: Date.now() }); saveWeights(); }
  if (!o.again) { plan = generatePlan(plan); portions = {}; doneSet = new Set(); savePlan(); savePortions(); saveDone(); } // estreno: menú hecho a medida
  applyAvoid(); closeOnb(); paintAmbient(); refreshAll(); setTab('menu'); replay($('#menu'), 'anim'); if (o.mate) openMate(null); else celebrateSoft();
}
function applyAvoid() {
  const before = JSON.stringify(plan), r = fixAvoided(plan); plan = r.plan;
  if (JSON.stringify(plan) !== before) { plan.forEach((row, i) => row.forEach((id, s) => { if (JSON.parse(before)[i][s] !== id) doneSet.delete(i + '-' + s); })); savePlan(); saveDone(); }
  let n = 0; const b0 = JSON.parse(before); plan.forEach((row, i) => row.forEach((id, s) => { if (b0[i][s] !== id) n++; }));
  if (r.clash) setTimeout(() => toast('Con tantos filtros no hay platos para todos los huecos. Crea los tuyos en Recetas.'), 400);
  return n;
}
/* Para quien ya usaba la app sin nombre: un botón bien visible bajo el saludo */
function pideNombre(btn) {
  openSheet('<h2 class="rtitle" id="r-title">¿Cómo te llamas?</h2><p class="intro">Así te saludo cada día.</p><form id="nom-f"><input id="nom-i" class="o-nom" type="text" maxlength="24" autocomplete="given-name" autocapitalize="words" enterkeyhint="done" aria-labelledby="r-title" placeholder="Escribe aquí tu nombre"><p class="o-nerr" role="alert"></p><button class="cta-cook">Guardar</button></form>', btn);
  $('#nom-f').addEventListener('submit', (e) => { e.preventDefault(); const i = $('#nom-i'), n = i.value.trim(); if (!n) { $('#nom-f .o-nerr').textContent = 'Escribe tu nombre.'; replay(i, 'no'); i.focus(); return; } settings.name = n; store.set('target-v1', JSON.stringify(settings)); paintAmbient(); closeSheet(); toast('Hola, ' + n + '.'); });
}
function closeOnb() { $('#onb').hidden = true; document.body.style.overflow = ''; onb = null; }
function celebrateSoft() { if (!reduceMotion) celebrate('Tu menú está listo. Toca un plato para ver la receta.'); else toast('Tu menú está listo.'); }

/* ---- Confeti de comida ---- */
function celebrate(msg) {
  if (msg) toast(msg); else openSheet('<div class="rhero fin"><img src="img/fondos/completado.webp" alt=""></div><h2 class="rtitle" id="r-title">Día completado</h2><p class="intro">Has hecho las cuatro comidas de hoy. Mañana, más.</p><button class="cta-cook" data-close>Genial</button>');
  Native.success();
  if (reduceMotion) return;
  const col = ['#F2B01E', '#D9412B', '#6DA848', '#EE8A35', '#FFFFFF', '#4F8A3B'];
  for (let n = 0; n < 34; n++) {
    const s = document.createElement('i'); s.className = 'confetti'; s.style.left = Math.random() * 98 + 'vw'; s.style.animationDelay = Math.random() * 0.5 + 's';
    s.style.background = col[n % col.length]; s.style.width = 7 + Math.random() * 8 + 'px'; s.style.height = 9 + Math.random() * 10 + 'px'; s.style.borderRadius = n % 3 ? '3px' : '50%';
    document.body.appendChild(s); setTimeout(() => s.remove(), 3400);
  }
}

/* ---- Acerca de, fuentes y borrar datos ---- */
function aboutHTML() {
  return '<h3>Información</h3><details class="det"><summary>De dónde salen los cálculos</summary><ul><li><b>Calorías:</b> Mifflin MD, St Jeor ST y otros. A new predictive equation for resting energy expenditure in healthy individuals. <a href="https://doi.org/10.1093/ajcn/51.2.241" target="_blank" rel="noopener">Am J Clin Nutr, 1990</a>.</li><li><b>Proteína:</b> Morton RW y otros. <a href="https://doi.org/10.1136/bjsports-2017-097608" target="_blank" rel="noopener">Br J Sports Med, 2018</a> (unos 1,6 g por kilo al entrenar fuerza).</li><li><b>Fibra y agua:</b> valores de referencia de la EFSA, 2010 (<a href="https://doi.org/10.2903/j.efsa.2010.1462" target="_blank" rel="noopener">fibra</a> y <a href="https://doi.org/10.2903/j.efsa.2010.1459" target="_blank" rel="noopener">agua</a>).</li><li><b>Macros:</b> valores medios de composición de alimentos. Cambian según la marca.</li></ul><p>La app da información general. No diagnostica ni trata nada. Antes de cambiar tu dieta, habla con un profesional sanitario.</p></details>' +
    '<details class="det"><summary>Privacidad</summary><p>Tu menú, tu peso, tus pasos, tus fotos y los datos de con quien comes se guardan en tu dispositivo' + (syncRef ? ' y en tu cuenta de Claude' : '') + '. No hay anuncios ni rastreadores, y no vendo tus datos. Si escaneas un producto, se envía el número de su código de barras a Open Food Facts para buscarlo, y nada más sobre ti. Si usas «Comprar online», se abre la web de la tienda con las palabras del producto que buscas y allí se aplican sus condiciones.' + (window.claude ? ' Si usas el Chef IA, tu pregunta y un resumen de tu menú se envían a Claude para responderte.' : '') + '</p></details>' +
    '<div class="tools"><button class="tool danger" id="wipe">' + icon('trash') + 'Borrar todos mis datos</button></div><p class="field-note">Versión ' + APP_VERSION + '</p>';
}
let wipeArmed = false;
async function wipeAll(b) {
  if (!wipeArmed) { wipeArmed = true; b.textContent = 'Toca otra vez: no se puede deshacer'; setTimeout(() => { wipeArmed = false; if (b.isConnected) b.innerHTML = icon('trash') + 'Borrar todos mis datos'; }, 4000); return; }
  b.disabled = true;
  try {
    clearTimeout(syncTimer);
    if (syncRef) await syncRef.set({ ts: Date.now(), keys: {}, kts: {} });
    if (photoCol) { for (const k of Object.keys(photos)) await cloudDelPhoto('meal', k); for (const x of bodyPhotos) await cloudDelPhoto('body', x.t); }
  } catch (e) { b.disabled = false; toast('No he podido borrar la copia de tu cuenta. Prueba otra vez con conexión.'); return; }
  syncRef = null; await Native.cancelAll();
  await Native.forget();
  try { localStorage.clear(); } catch (e) {}
  try { if (PDB.db) PDB.db.close(); indexedDB.deleteDatabase('jony-fotos'); } catch (e) {}
  location.reload();
}

/* ---- Arranque ---- */
function initExtra() {
  paintAmbient(); setInterval(paintAmbient, 300000);
  $('#onb').addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'o-name') { e.preventDefault(); $('#o-next').click(); } });
  $('#pon-nombre').addEventListener('click', (e) => pideNombre(e.currentTarget));
  $('#onb').addEventListener('click', onbClick); $('#sheet-body').addEventListener('click', tasteClick);
  $('#sheet-body').addEventListener('click', (e) => { if (e.target.closest('[data-close]')) { closeSheet(); return; } const b = e.target.closest('[data-more]'); if (!b) return; if (b.dataset.more !== 'swap' && b.dataset.more !== 'photoview') closeSheet(); onAct({ target: b }); }); document.addEventListener('click', mateClick);
  document.addEventListener('input', (e) => { if (e.target.id === 'sp-w') weighSplit(e.target); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (isoDate(new Date()) !== BOOT_DAY && !Object.keys(timers).length && !cook && !onb && $('#overlay').hidden) location.reload(); else paintAmbient(); } });
  document.addEventListener('click', (e) => { if (e.target.closest('button,label.item')) Native.tap(); if (e.target.closest('#wipe')) wipeAll(e.target.closest('#wipe')); if (e.target.closest('#redo-onb')) { closeSheet(); startOnb(true); } });
}
function maybeOnb() {
  const fresh = ['onb-v1', 'target-v1', 'plan-v1', 'done-v1', 'peso-v1', 'compra-v2'].every((k) => store.get(k) === null);
  if (fresh) startOnb(false);
}
