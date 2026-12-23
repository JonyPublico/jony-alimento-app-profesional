/* ================= Jony me Alimento: raciones a medida, recetario, bienvenida y ambiente =================
   Se carga antes que app.js: aquí solo hay funciones y tablas; app.js las llama al arrancar. */

const APP_VERSION = '2.0.0';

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
const AVOID = [['carne', 'Carne'], ['cerdo', 'Cerdo'], ['pescado', 'Pescado y marisco'], ['lact', 'Lácteos'], ['gluten', 'Gluten'], ['huevo', 'Huevo'], ['frutos', 'Frutos secos']];
const AVOID_RX = {
  carne: /pollo|pavo|ternera|cerdo|jam[oó]n|bacon|chorizo|carne|hamburgues|entrecot|contramuslo|pechuga|solomillo/i, cerdo: /cerdo|jam[oó]n|bacon|chorizo|carne picada|hamburgues/i,
  pescado: /at[uú]n|salm[oó]n|merluza|gamba|pescado|marisco/i, lact: /leche(?! de coco)|yogur|skyr|queso|nata|mantequilla|cottage|emmental|parmesano|mozzarella|feta|pesto|prote[ií]na en polvo|chocolate/i,
  gluten: /macarr|espagueti|pasta|gnocchi|cusc|tortillas? de trigo|tortillas? grandes|\bpan\b|\bpanes\b|pita|avena|granola|salsa de soja|empanad|rebanada/i, huevo: /huevo|mayonesa|tortilla de|ensaladilla|empanad/i, frutos: /cacahuete|nuez|nueces|pesto|granola|almendra/i
};
const AVOID_IDS = { carne: 'pechuga contramuslos pollo-empanado ternera solomillo-cerdo chorizo jamon bacon carne-picada hamburguesas entrecot fiambre-pavo', cerdo: 'solomillo-cerdo chorizo jamon bacon carne-picada hamburguesas', pescado: 'salmon atun salmon-ahumado merluza gambas', lact: 'leche yogur skyr cottage rallado emmental lonchas nata parmesano mozzarella feta queso-crema pesto proteina chocolate', gluten: 'macarrones gnocchis cuscus tortillas panes pan pan-molde pan-rallado pita avena granola soja pollo-empanado espaguetis', huevo: 'huevos mayonesa ensaladilla pollo-empanado', frutos: 'cacahuete nueces pesto granola' };
const flagCache = {};
function flagsOf(m) {
  if (!flagCache[m.id]) {
    const txt = m.items.join(' | '), ids = needsOf(m.id).map((n) => n[0]);
    flagCache[m.id] = AVOID.map((a) => a[0]).filter((k) => AVOID_RX[k].test(txt) || ids.some((id) => AVOID_IDS[k].split(' ').indexOf(id) >= 0));
  }
  return flagCache[m.id];
}
function isAvoided(m) { return ((settings.avoid || []).length > 0 && flagsOf(m).some((k) => settings.avoid.indexOf(k) >= 0)) || mateAvoids(m); }
function isVeg(m) { const f = flagsOf(m); return f.indexOf('carne') < 0 && f.indexOf('pescado') < 0; }

/* Cambia los platos del menú que chocan con lo que no comes */
function fixAvoided(base) {
  const np = base.map((r) => r.slice()), all = Object.keys(DISHES).map((k) => DISHES[k]).filter((m) => !m.left && !isAvoided(m));
  const count = {}; let clash = false;
  np.forEach((r, i) => r.forEach((id, s) => {
    if (!isAvoided(DISHES[id])) return;
    const pool = all.filter((m) => m.cat === SLOT_CAT[s] && np[i].indexOf(m.id) < 0);
    if (!pool.length) { clash = true; return; }
    pool.sort((a, b) => (count[a.id] || 0) - (count[b.id] || 0) || Math.abs(a.kcal - DISHES[id].kcal) - Math.abs(b.kcal - DISHES[id].kcal));
    np[i][s] = pool[0].id; count[pool[0].id] = (count[pool[0].id] || 0) + 1;
  }));
  return { plan: np, clash: clash };
}

/* ---- Tarjetas ---- */
const CLOTH = ['c-tom', 'c-saf', 'c-oli', 'c-sky'];
function cloth(id) { let h = 0; const k = String(id).replace(/^L:/, ''); for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) >>> 0; return CLOTH[h % 4]; }
function artTile(m, cls) { return '<span class="tile ' + cloth(m.id) + ' ' + (cls || '') + '"><img src="' + artSrc(m.id, m.emoji) + '" alt="" width="200" height="200" loading="lazy" decoding="async"></span>'; }

function mealHTML(m, i, s) {
  const f = pf(i, s), all = tf(i, s), po = portions[i + '-' + s] || 1, k = i + '-' + s, done = doneSet.has(k), pos = ' data-d="' + i + '" data-s="' + s + '"';
  const when = settings.gym[i] && s === 1 ? ' · antes de entrenar' : settings.gym[i] && s === 2 ? ' · recuperación' : '';
  const mark = likes[m.id] === 1 ? '<span class="mk on" title="Me gusta">' + icon('heart') + '</span>' : '';
  const rate = ratings[noteKey(m.id)];
  return '<article class="meal' + (done ? ' is-done' : '') + '" style="--n:' + s + '">' +
    '<button class="meal-art" data-act="recipe" data-id="' + m.id + '"' + pos + ' aria-label="Ver receta de ' + esc(m.name) + '">' + (photos[photoKey(i, s)] ? '<span class="tile"><img class="ph" src="' + photos[photoKey(i, s)] + '" alt="Tu foto"></span>' : artTile(m)) + '</button>' +
    '<div class="meal-tx"><p class="slot">' + SLOT_LABEL[s] + when + '</p><h3>' + esc(m.name) + mark + '</h3>' +
    '<p class="mac"><b>' + Math.round(m.kcal * f) + ' kcal</b><span>' + Math.round((m.prot || 0) * f) + ' g prot.</span><span>' + Math.round((m.c || 0) * f) + ' g carb.</span>' + (rate ? '<span>★ ' + rate + '</span>' : '') + '</p></div>' +
    '<button class="check" data-act="done"' + pos + ' aria-pressed="' + done + '" aria-label="Marcar ' + SLOT_NAME[s] + ' como hecha">' + icon('check') + '</button>' +
    mateLine(m, i, s) + '<p class="ings">' + (all > f ? '<b>Para los dos:</b> ' : '') + m.items.map((t) => esc(scaleItem(t, all, all > f))).join(' · ') + '</p>' +
    (notes[noteKey(m.id)] ? '<p class="note">' + esc(notes[noteKey(m.id)]) + '</p>' : '') +
    '<div class="acts"><button class="recipe-btn" data-act="cook" data-id="' + m.id + '"' + pos + '>' + icon('flame') + 'Cocinar</button><button class="recipe-btn ghost" data-act="swap"' + pos + '>' + icon('swap') + 'Cambiar</button>' +
    '<button class="recipe-btn ghost ib" data-act="surprise"' + pos + ' aria-label="Sorpréndeme con otro plato">' + icon('dice') + '</button>' +
    '<button class="recipe-btn ghost ib" data-act="' + (photos[photoKey(i, s)] ? 'photoview' : 'photo') + '"' + pos + ' aria-label="Foto de la comida">' + icon('camera') + '</button>' +
    '<button class="recipe-btn ghost" data-act="portion"' + pos + ' aria-label="Tamaño de la ración: ' + pfLabel(po) + '">' + icon('plate') + (po < 1 ? 'S' : po > 1 ? 'L' : 'M') + '</button></div></article>';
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
  let list = Object.keys(DISHES).map((k) => DISHES[k]).filter((m) => !m.left && !isAvoided(m));
  const mins = (m) => { const x = parseInt(m.time, 10) || 99; return /fr[ií]o/.test(m.time) ? 99 : x; };
  if (q) list = list.filter((m) => q.split(/\s+/).every((w) => NORM(m.name + ' ' + m.items.join(' ')).indexOf(w) >= 0));
  const T = { new: (m) => m.preset, free: (m) => !used.has(m.id), fav: (m) => likes[m.id] === 1, mine: (m) => m.custom, fast: (m) => mins(m) <= 20, prot: (m) => (m.prot || 0) * 4 / m.kcal >= 0.25, veg: isVeg, cheap: (m) => dishCost(m.id) <= (m.cat === 'main' ? 2.6 : 1.4), es: (m) => (m.tags || []).indexOf('es') >= 0 || /tortilla-patatas|ensaladilla|huevos-rotos|lentejas|arroz-cubana|bocadillo-tortilla/.test(m.id), mundo: (m) => (m.tags || []).indexOf('mundo') >= 0 || /fajitas|burrito|curry|chili|rancheros|quesadillas|carbonara|3-delicias/.test(m.id), nooven: (m) => !/airfryer|horno|hornea/i.test(m.steps.join(' ') + ' ' + m.items.join(' ')) };
  if (T[f]) list = list.filter(T[f]);
  if (f === 'ppe') list.sort((a, b) => (b.prot || 0) / Math.max(0.5, dishCost(b.id)) - (a.prot || 0) / Math.max(0.5, dishCost(a.id)));
  const sec = (cat, title) => { const l = list.filter((m) => m.cat === cat); return l.length ? '<h3 class="jk-sub">' + title + ' <span>' + l.length + '</span></h3><div class="rgrid">' + l.map((m) => recipeCard(m, used.has(m.id))).join('') + '</div>' : ''; };
  const fresh = (!q && f === 'all') ? list.filter((m) => m.preset && !used.has(m.id)).slice(0, 34).filter((_, n) => (n + weekIdx()) % 4 === 0).slice(0, 8) : [];
  $('#comodin').innerHTML = (fresh.length ? '<h3 class="jk-sub">Para probar esta semana</h3><div class="rail">' + fresh.map((m) => recipeCard(m, false)).join('') + '</div>' : '') +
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
    c.style.strokeDasharray = (from === undefined ? '0' : from) + ' 164';
    requestAnimationFrame(() => requestAnimationFrame(() => { c.style.strokeDasharray = to + ' 164'; }));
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
function replay(el, cls) { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
function moveNav() {
  const on = document.querySelector('.nav .tab[aria-selected="true"]'), ind = $('#nav-ind'); if (!on || !ind) return;
  const ic = on.querySelector('.ic'); const a = ic.getBoundingClientRect(), b = ind.parentElement.getBoundingClientRect();
  ind.style.width = a.width + 'px'; ind.style.height = a.height + 'px'; ind.style.transform = 'translate(' + (a.left - b.left) + 'px,' + (a.top - b.top) + 'px)';
  if (!navReady) { navReady = true; setTimeout(() => ind.classList.add('go'), 60); }
}

/* ---- Ambiente: el cielo cambia con la hora ---- */
function dayPart() { const h = new Date().getHours(); return h < 6 || h >= 21 ? 'night' : h < 10 ? 'dawn' : h < 18 ? 'day' : 'dusk'; }
/* Fotos de la cabecera. Al llegar las de atardecer y noche: añadir dusk y night */
const CIELOS = { day: 'img/fondo-dia.jpg', dawn: 'img/fondo-amanecer.jpg' };
function paintAmbient() {
  const p = dayPart(), h = new Date().getHours(); document.body.dataset.part = p;
  const sc = $('#scene'), foto = CIELOS[p]; let im = sc.querySelector('img');
  if (!foto) { if (im) im.remove(); } else if (!im || im.getAttribute('src') !== foto) { if (!im) { im = new Image(); im.alt = ''; im.onerror = () => im.remove(); sc.append(im); } im.src = foto; }
  if (window.Native) Native.theme(p === 'night');
  const hi = h < 6 || h >= 21 ? 'Buenas noches' : h < 14 ? 'Buenos días' : 'Buenas tardes';
  $('#hello').textContent = hi + (settings.name ? ', ' + settings.name : '');
}
function buildScene() {
  const trees = (n, y, w, s, c) => Array.from({ length: n }, (_, i) => '<g transform="translate(' + (i * w + (y % 7) * 3) + ' ' + (y + Math.sin(i * 1.3) * 4) + ') scale(' + s + ')"><path d="M-2 0h4v9h-4z" fill="var(--trunk)"/><circle cy="-5" r="10" fill="var(' + c + ')"/><circle cx="-6" cy="0" r="7" fill="var(' + c + ')"/><circle cx="6" cy="0" r="7" fill="var(' + c + ')"/><circle cx="-3" cy="-3" r="1.8" fill="var(--fruit)"/><circle cx="4" cy="-7" r="1.8" fill="var(--fruit)"/><circle cx="5" cy="1" r="1.8" fill="var(--fruit)"/></g>').join('');
  $('#scene').innerHTML = '<svg viewBox="0 0 560 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g class="stars">' + [[40, 40], [110, 70], [180, 28], [260, 60], [330, 30], [400, 80], [480, 50], [530, 26], [70, 110], [300, 104]].map((q) => '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="1.8" fill="#fff"/>').join('') + '</g>' +
    '<g class="sun"><circle cx="410" cy="96" r="62" fill="var(--glow)" opacity=".35"/><circle cx="410" cy="96" r="38" fill="var(--sun)"/></g>' +
    '<g class="cloud c1" fill="var(--cloud)"><ellipse cx="90" cy="74" rx="44" ry="13"/><ellipse cx="74" cy="64" rx="20" ry="15"/><ellipse cx="102" cy="60" rx="24" ry="18"/></g><g class="cloud c2" fill="var(--cloud)"><ellipse cx="300" cy="42" rx="34" ry="9"/><ellipse cx="310" cy="35" rx="18" ry="12"/></g>' +
    '<path d="M0 176Q90 118 190 160T380 146T560 168V300H0Z" fill="var(--h1)"/><path d="M0 206Q120 158 250 198T560 190V300H0Z" fill="var(--h2)"/>' + trees(12, 204, 50, 0.72, '--t1') +
    '<path d="M0 240Q150 200 300 232T560 222V300H0Z" fill="var(--h3)"/>' + trees(9, 246, 68, 1.12, '--t2') + '</svg>';
  const F = [['cherry', 'left:-22px', 24, 46], ['avo', 'right:-30px', 30, 58], ['lemon', 'right:-24px', 58, 46], ['leaf', 'left:-26px', 70, 50], ['egg', 'right:-26px', 86, 48], ['carrot', 'left:-30px', 46, 54], ['shroom', 'left:-24px', 92, 46]];
  const S = {
    cherry: '<circle cx="24" cy="26" r="18" fill="#E2452F"/><path d="M24 10q-9-6-12 0 8 4 12 0 5-7 12-2-5 6-12 2" fill="#4F8A3B"/><path d="M13 22q2-7 9-8" stroke="#F79883" stroke-width="3.500" fill="none" stroke-linecap="round"/>',
    avo: '<path d="M24 3Q34 4 36 18T40 34A16 16 0 0 1 8 34Q8 28 12 18T24 3Z" fill="#4F7B2F"/><path d="M24 8Q31 9 32 20T35 33A11.500 11.500 0 0 1 13 33Q13 29 16 20T24 8Z" fill="#CFE389"/><circle cx="24" cy="31" r="7" fill="#8B5A2B"/>',
    lemon: '<circle cx="24" cy="24" r="19" fill="#F2C81E"/><circle cx="24" cy="24" r="15" fill="#FFF3B0"/>' + [0, 60, 120, 180, 240, 300].map((a) => '<path transform="rotate(' + a + ' 24 24)" d="M24 22 29 12Q24 9 19 12Z" fill="#F6DA55"/>').join(''),
    leaf: '<path d="M6 40Q4 12 40 7Q42 40 12 38" fill="#6DA848"/><path d="M6 42Q18 24 34 14" stroke="#D3EBB4" stroke-width="2.500" fill="none"/>', egg: '<path d="M10 14Q20 2 32 10T44 28Q38 44 24 42T5 30Q3 20 10 14Z" fill="#fff"/><circle cx="25" cy="25" r="9" fill="#F5B81C"/>',
    carrot: '<path d="M8 42Q14 20 26 14Q36 16 34 24Q26 36 8 42Z" fill="#EE8A35"/><path d="M28 16Q26 4 34 4M31 18Q38 6 43 10M33 20Q44 16 45 21" stroke="#5C9A3E" stroke-width="4" fill="none" stroke-linecap="round"/>', shroom: '<path d="M5 25Q6 6 24 6T43 25Q34 30 29 27L30 40Q24 45 18 40L19 27Q12 30 5 25Z" fill="#E5CFAC"/><path d="M12 22Q14 12 24 12" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>'
  };
  $('#bg').innerHTML = F.map((q, n) => '<i style="' + q[1] + ';top:' + q[2] + '%;width:' + q[3] + 'px;animation-duration:' + (17 + n * 3) + 's;animation-delay:-' + n * 5 + 's"><svg viewBox="0 0 48 48">' + S[q[0]] + '</svg></i>').join('');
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
function startOnb(again) {
  const p = settings.body || {};
  onb = { step: again ? 1 : 0, again: !!again, name: settings.name || '', goal: settings.goal || 'gain', sex: p.sex || 'h', age: p.age || '', cm: p.cm || '', kg: p.kg || '', act: p.act || '1.55', gym: settings.gym.slice(), avoid: (settings.avoid || []).slice() };
  document.body.style.overflow = 'hidden'; $('#onb').hidden = false; renderOnb();
}
function renderOnb() {
  const o = onb, seg = (k, list) => '<div class="seg">' + list.map((x) => '<button type="button" data-ok="' + k + '" data-ov="' + x[0] + '" aria-pressed="' + (String(o[k]) === x[0]) + '">' + x[1] + '</button>').join('') + '</div>';
  let h = '';
  if (o.step === 0) h = '<div class="onb-hero"><div class="orbit">' + ['poke-salmon', 'shakshuka', 'tacos-ternera', 'huevos-rotos', 'smoothie-verde', 'hamburguesa'].map((id, n) => '<img style="--a:' + n * 60 + 'deg" src="' + artSrc(id) + '" alt="">').join('') + '</div><img class="mid" src="' + artSrc('burrito-bowl') + '" alt=""></div><h1>Come bien toda la semana sin pensarlo</h1><p>Un menú con tus calorías, la receta de cada plato y la compra ya hecha. Tardas un minuto en configurarlo.</p>';
  if (o.step === 1) h = '<h1>¿Qué quieres conseguir?</h1><label class="fld">Tu nombre (opcional)<input id="o-name" type="text" maxlength="24" autocomplete="given-name" value="' + esc(o.name) + '"></label><div class="goals">' + Object.keys(GOALS).map((k) => '<button type="button" data-ok="goal" data-ov="' + k + '" aria-pressed="' + (o.goal === k) + '"><img src="' + artSrc({ gain: 'macarrones-carne', keep: 'bowl-quinoa', lose: 'ensalada-cesar' }[k]) + '" alt=""><span><b>' + GOALS[k][0] + '</b><small>' + GOALS[k][1] + '</small></span></button>').join('') + '</div>';
  if (o.step === 2) h = '<h1>Tus datos</h1><p>Sirven para calcular tus calorías con la fórmula de Mifflin-St Jeor. No los comparto con nadie.</p>' + seg('sex', [['h', 'Hombre'], ['m', 'Mujer']]) + '<div class="tri"><label class="fld">Edad<input id="o-age" inputmode="numeric" type="text" value="' + o.age + '" placeholder="años"></label><label class="fld">Altura<input id="o-cm" inputmode="numeric" type="text" value="' + o.cm + '" placeholder="cm"></label><label class="fld">Peso<input id="o-kg" inputmode="decimal" type="text" value="' + String(o.kg).replace('.', ',') + '" placeholder="kg"></label></div><h2>Actividad</h2>' + seg('act', ACT) + '<h2>Días que entrenas</h2><div class="seg days7">' + DAYS.map((D, i) => '<button type="button" data-og="' + i + '" aria-pressed="' + !!o.gym[i] + '">' + D.short.charAt(0) + '</button>').join('') + '</div>';
  if (o.step === 3) h = '<h1>¿Hay algo que no comas?</h1><p>Quito esos platos del menú y del recetario. Puedes cambiarlo cuando quieras.</p><div class="seg wrap2">' + AVOID.map((a) => '<button type="button" data-oa="' + a[0] + '" aria-pressed="' + (o.avoid.indexOf(a[0]) >= 0) + '">' + a[1] + '</button>').join('') + '</div><p class="fine">Es un filtro por ingredientes, no una garantía. Si tienes alergia o celiaquía, comprueba siempre la etiqueta de cada producto.</p>';
  if (o.step === 4) { const t = o.t; h = '<h1>Este es tu plan</h1><div class="res"><b id="o-k">' + t.kcal.toLocaleString('es-ES') + '</b><span>kcal al día</span></div><div class="res3"><div><b>' + t.prot + ' g</b><small>proteína</small></div><div><b>' + (t.water / 1000).toFixed(1).replace('.', ',') + ' L</b><small>agua</small></div><div><b>×' + String(scaleFor(t.kcal)).replace('.', ',') + '</b><small>raciones</small></div></div><label class="fld">¿Ya sabes tus calorías? Ajústalas<input id="o-kcal" inputmode="numeric" type="text" value="' + t.kcal + '"></label>' + (o.again ? '' : '<div class="seg"><button type="button" id="o-mate" aria-pressed="' + !!o.mate + '">También cocino para otra persona</button></div>') + (o.minor ? '<p class="fine"><b>Tienes menos de 18 años.</b> Te propongo mantenerte, sin déficit. Para cambiar tu peso, habla antes con tu médico.</p>' : '') + '<p class="fine">Gastas unas ' + t.tdee.toLocaleString('es-ES') + ' kcal al día. Es una estimación general y no sustituye a un dietista ni a un médico. Consúltalo si estás embarazada, tienes una enfermedad o has tenido un trastorno de la conducta alimentaria.</p>'; }
  $('#onb').innerHTML = '<div class="onb-in s' + o.step + '"><div class="dots5">' + [0, 1, 2, 3, 4].map((n) => '<i class="' + (n <= o.step ? 'on' : '') + '"></i>').join('') + '</div><div class="onb-b">' + h + '</div><div class="onb-n">' + (o.step > (o.again ? 1 : 0) || o.again ? '<button type="button" class="tool" id="o-back">' + (o.step === 1 && o.again ? 'Cancelar' : 'Atrás') + '</button>' : '<button type="button" class="tool" id="o-copy">Tengo una copia</button>') + '<button type="button" class="tool primary" id="o-next">' + (o.step === 4 ? 'Ver mi menú' : o.step === 0 ? 'Empezar' : 'Seguir') + '</button></div></div>';
}
function onbRead() {
  const v = (id) => { const e = $(id); return e ? e.value.trim() : null; }, n = (x) => parseFloat(String(x).replace(',', '.'));
  if (v('#o-name') !== null) onb.name = v('#o-name');
  if (v('#o-age') !== null) { onb.age = n(v('#o-age')) || ''; onb.cm = n(v('#o-cm')) || ''; onb.kg = n(v('#o-kg')) || ''; }
}
function onbClick(e) {
  const b = e.target.closest('button'); if (!b || !onb) return; Native.tap();
  if (b.dataset.ok) { onbRead(); onb[b.dataset.ok] = b.dataset.ov; b.parentElement.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)); return; }
  if (b.id === 'o-mate') { onb.mate = !onb.mate; b.setAttribute('aria-pressed', onb.mate); return; }
  if (b.dataset.og) { const i = +b.dataset.og; onb.gym[i] = onb.gym[i] ? 0 : 1; b.setAttribute('aria-pressed', !!onb.gym[i]); return; }
  if (b.dataset.oa) { const k = b.dataset.oa, ix = onb.avoid.indexOf(k); if (ix >= 0) onb.avoid.splice(ix, 1); else onb.avoid.push(k); b.setAttribute('aria-pressed', ix < 0); return; }
  onbRead();
  if (b.id === 'o-back') { if (onb.step === 1 && onb.again) { closeOnb(); return; } onb.step--; renderOnb(); return; }
  if (b.id === 'o-copy') { closeOnb(); openSettings(null); setTimeout(() => { const t = $('#b-text'); if (t) { t.value = ''; t.scrollIntoView({ block: 'center' }); t.focus(); } }, 350); return; }
  if (b.id !== 'o-next') return;
  if (onb.step === 2) {
    const bad = bodyIssue(onb); if (bad) { toast(bad); return; }
    onb.minor = onb.age < 18; if (onb.minor && onb.goal === 'lose') onb.goal = 'keep';
    if (onb.goal === 'lose' && onb.kg / Math.pow(onb.cm / 100, 2) < 18.5) { onb.goal = 'keep'; toast('Con esa altura y peso no te propongo un déficit. He puesto mantenimiento.'); }
  }
  if (onb.step === 3) onb.t = calcTargets(onb);
  if (onb.step === 4) { finishOnb(); return; }
  onb.step++; renderOnb(); $('#onb').scrollTop = 0;
}
function finishOnb() {
  const o = onb, own = parseInt($('#o-kcal').value.replace(/\D/g, ''), 10);
  if (!(own >= 1200 && own <= 6000)) { toast('Pon entre 1200 y 6000 kcal.'); return; }
  Object.assign(settings, { kcal: own, prot: o.t.prot, water: o.t.water, name: o.name, goal: o.goal, gym: o.gym, avoid: o.avoid, auto: true, body: { sex: o.sex, age: o.age, cm: o.cm, kg: o.kg, act: o.act } });
  store.set('target-v1', JSON.stringify(settings)); store.set('onb-v1', '1');
  if (!weights.length) { weights.push({ d: isoDate(new Date()), w: Math.round(o.kg * 10) / 10, t: Date.now() }); saveWeights(); }
  if (!o.again) { plan = generatePlan(plan); portions = {}; doneSet = new Set(); savePlan(); savePortions(); saveDone(); } // estreno: menú hecho a medida
  applyAvoid(); closeOnb(); paintAmbient(); refreshAll(); setTab('menu'); replay($('#menu'), 'anim'); if (o.mate) openMate(null); else celebrateSoft();
}
function applyAvoid() {
  const before = JSON.stringify(plan), r = fixAvoided(plan); plan = r.plan;
  if (JSON.stringify(plan) !== before) { plan.forEach((row, i) => row.forEach((id, s) => { if (JSON.parse(before)[i][s] !== id) doneSet.delete(i + '-' + s); })); savePlan(); saveDone(); }
  if (r.clash) setTimeout(() => toast('Con tantos filtros no hay platos para todos los huecos. Crea los tuyos en Recetas.'), 400);
}
function closeOnb() { $('#onb').hidden = true; document.body.style.overflow = ''; onb = null; }
function celebrateSoft() { if (!reduceMotion) celebrate('Tu menú está listo. Toca un plato para ver la receta.'); else toast('Tu menú está listo.'); }

/* ---- Confeti de comida ---- */
function celebrate(msg) {
  toast(msg || '¡Día completado!'); Native.success();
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
    '<details class="det"><summary>Privacidad</summary><p>Tu menú, tu peso, tus fotos y los datos de con quien comes se guardan en tu dispositivo' + (syncRef ? ' y en tu cuenta de Claude' : '') + '. No hay anuncios ni rastreadores, y no vendo tus datos.' + (window.claude ? ' Si usas el Chef IA, tu pregunta y un resumen de tu menú se envían a Claude para responderte.' : '') + '</p></details>' +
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
  buildScene(); paintAmbient(); setInterval(paintAmbient, 300000);
  $('#onb').addEventListener('click', onbClick); document.addEventListener('click', mateClick);
  document.addEventListener('input', (e) => { if (e.target.id === 'sp-w') weighSplit(e.target); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (isoDate(new Date()) !== BOOT_DAY && !Object.keys(timers).length && !cook && !onb && $('#overlay').hidden) location.reload(); else paintAmbient(); } });
  document.addEventListener('click', (e) => { if (e.target.closest('button,label.item')) Native.tap(); if (e.target.closest('#wipe')) wipeAll(e.target.closest('#wipe')); if (e.target.closest('#redo-onb')) { closeSheet(); startOnb(true); } });
}
function maybeOnb() {
  const fresh = ['onb-v1', 'target-v1', 'plan-v1', 'done-v1', 'peso-v1', 'compra-v2'].every((k) => store.get(k) === null);
  if (fresh) startOnb(false);
}
