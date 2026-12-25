/* ================= Escáner de código de barras =================
   La cámara la pone el móvil (Native.scan) y los datos salen de Open Food Facts, una base abierta (ODbL).
   Solo se envía el número del código. Cada producto consultado se queda guardado y luego sale sin conexión. */
const OFF = 'https://world.openfoodfacts.org', OFF_CAMPOS = 'product_name,product_name_es,brands,quantity,product_quantity,product_quantity_unit,serving_quantity,nutriments,allergens_tags,traces_tags,ingredients_text_es,ingredients_tags,ingredients_analysis_tags,image_front_small_url';
let scanDb = {}, scanCtx = { modo: 'comer', d: 0 }, scanN = 0;
function scanGuarda(code, p) {
  scanDb[code] = { ...p, t: Date.now() };
  const ks = Object.keys(scanDb).sort((a, b) => scanDb[b].t - scanDb[a].t); ks.slice(40).forEach((k) => delete scanDb[k]);
  store.set('scan-v1', JSON.stringify(scanDb));
}
/* EAN-8, UPC-A, EAN-13 e ITF-14: la última cifra comprueba las demás */
function codigoOk(c) {
  if (!/^(\d{8}|\d{12,14})$/.test(c)) return false;
  const s = c.split('').reverse().map(Number); return s.reduce((a, n, i) => a + n * (i % 2 ? 3 : 1), 0) % 10 === 0;
}
const num = (v) => { const n = parseFloat(String(v === undefined || v === null ? '' : v).replace(',', '.')); return isFinite(n) && n >= 0 ? n : null; };
function leeProducto(o) {
  const n = o.nutriments || {}, r = (v) => v === null ? null : Math.round(v * 10) / 10, lista = (a) => Array.isArray(a) ? a.filter((x) => typeof x === 'string').slice(0, 150) : [];
  let k = num(n['energy-kcal_100g']); if (k === null && num(n['energy-kj_100g']) !== null) k = num(n['energy-kj_100g']) / 4.184;
  if (k !== null && k > 910) k = null; // más que el aceite puro: el dato está mal
  const g = (key) => { const v = num(n[key]); return v !== null && v <= 100 ? r(v) : null; };
  const img = String(o.image_front_small_url || '');
  return { n: String(o.product_name_es || o.product_name || '').trim().slice(0, 80), b: String(o.brands || '').split(',')[0].trim().slice(0, 40), q: String(o.quantity || '').slice(0, 30),
    env: num(o.product_quantity) || 0, ml: o.product_quantity_unit ? o.product_quantity_unit === 'ml' : /\d\s*(ml|cl|l)\b/i.test(o.quantity || ''), rac: num(o.serving_quantity) || 0,
    k: k === null ? null : Math.round(k), p: g('proteins_100g'), c: g('carbohydrates_100g'), az: g('sugars_100g'), f: g('fat_100g'),
    al: lista(o.allergens_tags), tr: lista(o.traces_tags), an: lista(o.ingredients_analysis_tags), it: lista(o.ingredients_tags), ing: String(o.ingredients_text_es || '').slice(0, 3000),
    img: /^https:\/\/[a-z.]*openfoodfacts\.org\//.test(img) ? img : '' };
}
async function buscaProducto(code) {
  const r = await Native.json(OFF + '/api/v2/product/' + code + '.json?fields=' + OFF_CAMPOS);
  if (r.status === 404 || (r.data && r.data.status === 0)) return null;
  if (r.status !== 200 || !r.data || !r.data.product) throw new Error('red');
  return leeProducto(r.data.product);
}

/* ---- ¿Encaja con lo que comes? Alérgenos declarados + ingredientes en español + ingredientes normalizados ---- */
const ET_ALERG = { lact: ['en:milk'], gluten: ['en:gluten'], huevo: ['en:eggs'], frutos: ['en:nuts', 'en:peanuts'], soja: ['en:soybeans'], pescado: ['en:fish', 'en:crustaceans', 'en:molluscs'] };
const ET_RX = {
  carne: /\b(carnes?|cerdo|ternera|vacuno|pollo|pavo|jam[oó]n|bacon|beicon|panceta|tocino|chorizo|salchich[oó]n|cordero|conejo|pato|buey|gelatina|col[aá]geno)\b/i,
  cerdo: /\b(cerdo|jam[oó]n|bacon|beicon|panceta|tocino|chorizo|salchich[oó]n|gelatina)\b/i,
  pescado: /\b(pescados?|at[uú]n|salm[oó]n|merluza|bacalao|anchoas?|boquerones|sardinas?|gambas?|langostinos?|crust[aá]ceos?|moluscos?|mejill[oó]n|mejillones|calamar|calamares|sepias?|caballas?|surimi)\b/i,
  lact: /\bleche\b(?! de (coco|almendra|soja|avena|arroz))|l[aá]cte[ao]|lactosa|\bsuero\b|case[ií]na|caseinato|\bmantequilla\b(?! de (cacahuete|cacao|almendra))|\bnata\b|\bquesos?\b|\byogur(?! de soja)/i,
  gluten: /\btrigo\b(?! sarraceno)|cebada|centeno|espelta|\bavena\b|gluten|\bmalta\b|kamut|s[eé]mola|seit[aá]n/i,
  huevo: /\bhuevos?\b|ovoproducto|ovoalb[uú]mina|lisozima|\byemas?\b/i,
  frutos: /cacahuete|\bnueces\b|\bnuez\b(?! moscada)|almendra|avellana|anacardo|pistacho|pecana|macadamia/i,
  soja: /\bsoja\b|\btofu\b/i, miel: /\bmiel\b/i,
  fructosa: /fructosa|\bmiel\b|agave|sirope|jarabe|sorbitol|\bE[- ]?420\b|\bzumos?\b(?! (concentrado )?de lim)|\bfrutas\b|concentrado de (fruta|manzana|uva|pera)|manzana|\bperas?\b|mango|sand[ií]a|mel[oó]n|cereza|\bhigos?\b|\buvas?\b|\bpasas\b|d[aá]til|ciruela|melocot|albaricoque|naranja|kiwi|papaya|granada|alcachofa|esp[aá]rrago/i,
  fructanos: /\btrigo\b(?! sarraceno)|centeno|cebada|cebolla|\bajos?\b|puerro|inulina|achicoria|oligofructosa|fructooligosac/i
};
const ET_TAG = {
  carne: 'meat pork beef veal chicken chicken-meat turkey turkey-meat ham bacon lard gelatin lamb duck pork-meat beef-meat', cerdo: 'pork pork-meat ham bacon lard gelatin pork-fat', pescado: 'fish seafood tuna salmon cod anchovy sardine shrimp crustacean mollusc squid mussel',
  lact: 'milk whole-milk skimmed-milk semi-skimmed-milk milk-powder skimmed-milk-powder whole-milk-powder dairy lactose whey whey-powder casein caseinate butter cream cheese yogurt milk-proteins butterfat milkfat',
  gluten: 'wheat wheat-flour barley barley-malt rye oat oat-flakes gluten wheat-gluten spelt malt semolina durum-wheat-semolina', huevo: 'egg egg-white egg-yolk chicken-egg whole-egg egg-powder',
  frutos: 'nut peanut peanut-butter walnut almond hazelnut cashew-nut pistachio-nut pecan-nut macadamia-nut', soja: 'soya soya-bean soy soya-lecithin soya-protein tofu', miel: 'honey',
  fructosa: 'fructose glucose-fructose-syrup fructose-glucose-syrup glucose-syrup high-fructose-corn-syrup invert-sugar honey agave agave-syrup sorbitol e420 raisin sultana grape dried-fruit grape-must grape-juice cranberry prune apple apple-juice apple-juice-concentrate pear pear-juice grape-juice mango date fig cherry peach orange-juice maple-syrup',
  fructanos: 'wheat wheat-flour rye barley onion onion-powder garlic garlic-powder leek inulin chicory chicory-fiber oligofructose'
};
const ET_NOMBRE = { carne: 'carne', cerdo: 'cerdo', pescado: 'pescado o marisco', lact: 'lácteos', gluten: 'gluten', huevo: 'huevo', frutos: 'frutos secos', soja: 'soja', miel: 'miel', fructosa: 'fructosa o fruta', fructanos: 'fructanos (trigo, ajo, cebolla…)' };
function juzga(p) {
  const evita = sinDe(settings.diet, settings.avoid).filter((k, i, a) => a.indexOf(k) === i && ET_RX[k]); if (!evita.length) return null;
  const parte = (p.n + ' | ' + p.ing).split(/puede contener|trazas/i), txt = parte[0].replace(/\bsin (az[uú]car(es)?|lactosa|gluten|huevo|leche|soja|frutos secos)/gi, ''), trazas = parte.slice(1).join(' ');
  const tags = p.it.map((t) => t.replace(/^\w\w:/, '')), no = [], ojo = [], falta = !p.ing && !p.it.length, dieta = DIET_NO[settings.diet] || [];
  evita.forEach((k) => {
    const al = ET_ALERG[k] || [], esta = al.some((x) => p.al.indexOf(x) >= 0) || ET_RX[k].test(txt) || tags.some((t) => ET_TAG[k].split(' ').indexOf(t) >= 0);
    if (esta) no.push(ET_NOMBRE[k]);
    else if (dieta.indexOf(k) < 0 && (al.some((x) => p.tr.indexOf(x) >= 0) || (trazas && ET_RX[k].test(trazas)))) ojo.push('puede llevar trazas de ' + ET_NOMBRE[k]);
  });
  if (evita.indexOf('fructosa') >= 0) {
    FR_OPC.forEach((g) => { if ((settings.tolera || []).indexOf(g[0]) < 0 && g[2].test(txt)) no.push(g[1].toLowerCase()); });
    if (!no.length && tags.indexOf('fruit') >= 0) ojo.push('lleva fruta');
    if (/az[uú]car/i.test(txt) || tags.indexOf('sugar') >= 0) ojo.push('lleva azúcar, que es mitad fructosa');
    if (/maltitol|manitol|xilitol|isomalt/i.test(txt)) ojo.push('lleva edulcorantes que suelen sentar mal');
  }
  if (settings.diet === 'vegan' && !no.length) { if (p.an.indexOf('en:non-vegan') >= 0) no.push('algo de origen animal'); else if (p.an.indexOf('en:maybe-vegan') >= 0) ojo.push('algún ingrediente podría ser animal'); }
  if (settings.diet === 'veget' && !no.length) { if (p.an.indexOf('en:non-vegetarian') >= 0) no.push('algo que no es vegetariano'); else if (p.an.indexOf('en:maybe-vegetarian') >= 0) ojo.push('algún ingrediente podría no ser vegetariano'); }
  return { no, ojo, falta };
}
/* Las calorías tienen que cuadrar con hidratos, proteína y grasa, y con lo normal en ese alimento. Si no, la ficha está mal copiada */
const SC_KCAL = { aceite: 880, cacahuete: 600, nueces: 680, arroz: 350, basmati: 350, avena: 370, macarrones: 355, espaguetis: 355, quinoa: 365, chocolate: 550, miel: 310 };
function raro(p) { if (p.own || p.k === null) return false; const tip = SC_KCAL[ingredienteDe(p)]; if (tip && p.k < tip * 0.6) return true; if ( p.p === null || p.c === null || p.f === null) return false; const m = 4 * p.p + 4 * p.c + 9 * p.f; return Math.abs(m - p.k) > 60 && Math.abs(m - p.k) > 0.3 * Math.max(m, p.k); }
function juicioHTML(p) {
  const j = juzga(p); if (!j) return '';
  const une = (a) => a.length > 1 ? a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1] : a[0], M = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  if (j.no.length) return '<div class="sc-j no">' + icon('x') + '<div><b>No es para ti</b><p>Lleva ' + une(j.no) + '.' + (j.ojo.length ? ' Además, ' + une(j.ojo) + '.' : '') + '</p></div></div>';
  if (j.ojo.length) return '<div class="sc-j ojo">' + icon('search') + '<div><b>Míralo bien</b><p>' + M(une(j.ojo)) + '.' + (j.falta ? ' Y no tengo su lista de ingredientes.' : '') + '</p></div></div>';
  if (j.falta) return '<div class="sc-j ojo">' + icon('search') + '<div><b>No tengo sus ingredientes</b><p>No puedo decirte si encaja contigo. Lee la etiqueta.</p></div></div>';
  return '<div class="sc-j ok">' + icon('check') + '<div><b>No veo nada de lo que evitas</b><p>Los datos los suben otras personas y pueden fallar: compruébalo en la etiqueta.</p></div></div>';
}

/* ---- ¿Qué ingrediente de la app es? El nombre tiene que empezar por él («galletas de avena» no son avena); gana el más largo ---- */
const SC_ALIAS = { arroz: 'arroz', basmati: 'arroz basmati', avena: 'copos de avena|avena', leche: 'leche', yogur: 'yogur griego|yogur natural', huevos: 'huevos', atun: 'atun', pechuga: 'pechuga de pollo|pechugas de pollo', aceite: 'aceite de oliva', cacahuete: 'crema de cacahuete|mantequilla de cacahuete', 'tomate-frito': 'tomate frito', 'pan-molde': 'pan de molde|pan molde', macarrones: 'macarrones|macarron', rallado: 'queso rallado', cottage: 'cottage', soja: 'salsa de soja', 'frutos-rojos': 'frutos rojos', maiz: 'maiz', tortillas: 'tortillas de trigo|wraps', chocolate: 'chocolate', miel: 'miel', nata: 'nata', nueces: 'nueces' };
const llano = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function ingredienteDe(p) {
  const t = ' ' + llano(p.n).replace(llano(p.b || '~'), ' ').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^((filetes?|lonchas?|latas?|pack|bote|bolsa|tarro|barra) (de )?)+/, '') + ' '; let mejor = null;
  if (/^ leche /.test(t) && /almendra|avena|arroz|soja|avellana/.test(t)) return null;
  Object.keys(PNAMES).filter((id) => PRICE[id]).forEach((id) => (SC_ALIAS[id] || llano(PNAMES[id])).split('|').forEach((w) => {
    if (!t.startsWith(' ' + w + ' ') || (PUNIT[id] === 'ml') !== p.ml && ((PUNIT[id] || 'g') === 'g' || !p.ml)) return;
    if (!mejor || w.length > mejor.l) mejor = { id, l: w.length };
  }));
  return mejor && mejor.id;
}

/* ---- Pantallas ---- */
const scanCab = (t) => '<div class="chef"><span class="big" aria-hidden="true">' + icon('scan') + '</span><div><small>' + (scanCtx.modo === 'comer' ? DAYS[scanCtx.d].day : 'Compra') + '</small><h2 id="r-title">' + t + '</h2></div></div>';
const OFF_PIE = '<p class="field-note">Datos de <a href="' + OFF + '" target="_blank" rel="noopener">Open Food Facts</a> (licencia ODbL).</p>';
function abreHoja(html, btn) { $('#toast-area').innerHTML = ''; document.body.classList.toggle('en-super', !$('#super').hidden); openSheet(html, btn || lastBtn); }
function openScan(modo, d, btn) {
  scanCtx = { modo, d }; if (Native.on) { escanea(btn); return; } scanMano('', btn);
}
async function escanea(btn) {
  const r = await Native.scan();
  if (r.code) { const c = r.code.replace(/\D/g, ''); if (codigoOk(c)) buscaCodigo(c, btn); else scanMano('Ese código no es de un producto de alimentación. Prueba con el de barras.', btn); return; }
  scanMano(r.error === 'permiso' ? 'No tengo permiso para usar la cámara. Puedes dármelo en los ajustes del móvil.' : r.error === 'fallo' ? 'La cámara no ha podido leerlo. Escribe el número.' : '', btn);
}
function scanMano(aviso, btn) {
  const rec = Object.keys(scanDb).filter((k) => scanDb[k].n).sort((a, b) => scanDb[b].t - scanDb[a].t).slice(0, 8);
  abreHoja(scanCab('Escanear producto') + (aviso ? '<p class="sc-av" role="status">' + esc(aviso) + '</p>' : '') +
    (Native.on ? '<button class="tool primary sc-go" data-sc="cam">' + icon('scan') + 'Abrir la cámara</button>' : '<p class="intro">La cámara funciona en la app del móvil. Aquí puedes escribir el número que hay debajo del código de barras.</p>') +
    '<div class="w-form"><label class="wide">Número del código<input id="sc-code" type="text" inputmode="numeric" autocomplete="off" maxlength="18" placeholder="Ej. 8410000000000"></label><button class="tool wide" data-sc="buscar">Buscar</button></div>' +
    (rec.length ? '<h3>Últimos</h3><div class="sc-rec">' + rec.map((k) => '<button data-sc="ver" data-c="' + k + '"><b>' + esc(scanDb[k].n) + '</b><small>' + (scanDb[k].k === null ? 'Sin calorías' : scanDb[k].k + ' kcal / 100 ' + (scanDb[k].ml ? 'ml' : 'g')) + '</small></button>').join('') + '</div>' : '') + OFF_PIE, btn);
}
async function buscaCodigo(code, btn) {
  const yo = ++scanN, ya = scanDb[code];
  if (ya && ya.n && (ya.own || Date.now() - ya.t < 30 * 86400000)) { scanGuarda(code, ya); fichaScan(code, btn); return; }
  abreHoja(scanCab('Buscando…') + '<p class="intro" role="status">Buscando el código ' + code + '.</p><div class="sc-load"><i></i></div>', btn);
  let p = null, red = false; try { p = await buscaProducto(code); } catch (e) { red = true; }
  if (yo !== scanN || $('#overlay').hidden || $('#overlay').classList.contains('bye')) return; // cerró o escaneó otro mientras tanto
  if (red && ya) { fichaScan(code, btn); return; }
  if (p && p.n) { scanGuarda(code, p); Native.success(); fichaScan(code, btn); return; }
  scanDatos(code, red ? 'No he podido conectar. Copia los datos de la etiqueta o prueba más tarde.' : 'Este producto no está en la base, o le falta el nombre. Copia los datos de la etiqueta y lo recordaré.', p, btn);
}
function scanDatos(code, aviso, p, btn) {
  p = p || {}; const v = (x) => x === null || x === undefined ? '' : x;
  abreHoja(scanCab('Copia la etiqueta') + '<p class="intro" role="status">' + aviso + '</p><div class="w-form"><label class="wide">Nombre<input id="sd-n" type="text" maxlength="60" autocomplete="off" value="' + esc(p.n || '') + '"></label><label>Kcal por 100 g<input id="sd-k" type="text" inputmode="decimal" value="' + v(p.k) + '"></label><label>Proteína por 100 g<input id="sd-p" type="text" inputmode="decimal" value="' + v(p.p) + '"></label><button class="tool primary wide" data-sc="datos" data-c="' + code + '">Guardar producto</button></div><div class="tools"><button class="tool" data-sc="otro">' + icon('scan') + 'Escanear otro</button></div>', btn);
}
function fichaScan(code, btn) {
  const p = scanDb[code], u = p.ml ? 'ml' : 'g', id = ingredienteDe(p), nm = id && PNAMES[id], falta = id && visibleIds.indexOf(id) >= 0 && !checked.has(id), g0 = p.rac > 0 && p.rac <= 1000 ? Math.round(p.rac) : 100;
  const dato = (v, t, s) => '<div><b>' + (v === null || v === undefined ? '—' : String(v).replace('.', ',') + (s || '')) + '</b><small>' + t + '</small></div>';
  const comer = p.k === null ? '<div class="sc-box"><b>¿Te lo comes?</b><p>No tengo sus calorías. Cópialas de la etiqueta.</p><button class="tool" data-sc="editar" data-c="' + code + '">Copiar la etiqueta</button></div>'
    : '<div class="sc-box"><label for="sc-g"><b>¿Cuánto has ' + (p.ml ? 'tomado' : 'comido') + '?</b></label><div class="sc-cant"><input id="sc-g" type="text" inputmode="decimal" value="' + g0 + '" data-c="' + code + '"><span>' + u + '</span><output id="sc-tot"></output></div><div class="chips">' +
      [[100, '100 ' + u]].concat(p.rac > 0 && p.rac !== 100 && p.rac <= 1000 ? [[Math.round(p.rac), '1 ración (' + Math.round(p.rac) + ' ' + u + ')']] : [], p.env > 0 && p.env <= 1500 && p.env !== 100 && p.env !== p.rac ? [[Math.round(p.env), 'Todo el envase']] : []).map((x) => '<button type="button" data-sg="' + x[0] + '" aria-pressed="' + (x[0] === g0) + '">' + x[1] + '</button>').join('') +
      '</div><button class="tool ' + (scanCtx.modo === 'comer' ? 'primary ' : '') + 'wide" data-sc="comer" data-c="' + code + '">Apuntar en ' + (scanCtx.d === todayIdx ? 'hoy' : 'el ' + DAYS[scanCtx.d].day.toLowerCase()) + '</button></div>';
  const compra = '<div class="sc-box"><b>En la compra</b><div class="tools">' + (falta ? '<button class="tool ' + (scanCtx.modo === 'compra' ? 'primary' : '') + '" data-sc="tachar" data-id="' + id + '">' + icon('check') + 'Tachar «' + nm + '»</button>' : '') +
    '<button class="tool" data-sc="lista" data-c="' + code + '">' + icon('plus') + 'Añadir a la lista</button>' + (id ? '<button class="tool" data-sc="casa" data-id="' + id + '" data-c="' + code + '">' + icon('jar') + 'Lo tengo en casa</button>' : '') + '</div></div>';
  abreHoja('<div class="sc-top">' + (p.img ? '<img src="' + esc(p.img) + '" alt="" onerror="this.remove()">' : '') + '<div><small>' + esc([p.b, p.q].filter(Boolean).join(' · ') || 'Producto') + '</small><h2 id="r-title">' + esc(p.n) + '</h2></div></div>' + juicioHTML(p) +
    '<div class="sc-n"><p>Por 100 ' + u + '</p>' + dato(p.k, 'kcal') + dato(p.p, 'proteína', ' g') + dato(p.c, 'hidratos', ' g') + dato(p.az, 'azúcares', ' g') + dato(p.f, 'grasas', ' g') + '</div>' + (raro(p) ? '<p class="sc-av"><b>Estos números no me cuadran.</b> Compáralos con la etiqueta y corrígelos si hace falta.</p>' : '') +
    (scanCtx.modo === 'compra' ? compra + comer : comer + compra) + '<div class="tools"><button class="tool" data-sc="otro">' + icon('scan') + 'Escanear otro</button><button class="tool" data-sc="editar" data-c="' + code + '">Corregir datos</button></div>' + (p.own ? '<p class="field-note">Datos copiados por ti de la etiqueta.</p>' : OFF_PIE), btn);
  scanTotal();
}
function scanTotal() {
  const i = $('#sc-g'); if (!i) return null; const p = scanDb[i.dataset.c], g = num(i.value), ok = g > 0 && g <= 5000;
  $('#sc-tot').textContent = ok ? Math.round(p.k * g / 100) + ' kcal' + (p.p === null ? '' : ' · ' + Math.round(p.p * g / 100) + ' g prot.') : '';
  document.querySelectorAll('[data-sg]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.sg === g)); return ok ? g : null;
}
function scanClick(e) {
  const sg = e.target.closest('[data-sg]'); if (sg) { $('#sc-g').value = sg.dataset.sg; scanTotal(); return; }
  const b = e.target.closest('[data-sc]'); if (!b) return; const a = b.dataset.sc, c = b.dataset.c, p = scanDb[c], id = b.dataset.id;
  const hecho = (t) => { if (!$('#super').hidden) renderSuper(); closeSheet(); toast(t); };
  if (a === 'cam' || a === 'otro') { if (Native.on) escanea(); else scanMano(''); return; }
  if (a === 'buscar') { const n = $('#sc-code').value.replace(/\D/g, ''); if (!codigoOk(n)) { toast('Revisa el número: no parece un código de barras.'); return; } buscaCodigo(n); return; }
  if (a === 'ver') { fichaScan(c); return; }
  if (a === 'editar') { scanDatos(c, 'Copia lo que pone la etiqueta en la columna de 100 g o 100 ml.', p); return; }
  if (a === 'datos') {
    const n = $('#sd-n').value.trim(), k = num($('#sd-k').value), pr = num($('#sd-p').value);
    if (!n) { toast('Escribe el nombre del producto.'); return; } if (k === null || k > 910) { toast('Escribe las kcal por 100 g (de 0 a 910).'); return; } if (pr !== null && pr > 100) { toast('La proteína por 100 g no puede pasar de 100.'); return; }
    scanGuarda(c, { b: '', q: '', env: 0, ml: false, rac: 0, c: null, az: null, f: null, al: [], tr: [], an: [], it: [], ing: '', img: '', ...(p || {}), n, k: Math.round(k), p: pr, own: 1 }); fichaScan(c); return;
  }
  if (a === 'comer') {
    const g = scanTotal(); if (!g) { toast('Escribe cuánto has comido.'); return; }
    const k = Math.round(p.k * g / 100), n = p.n.slice(0, 32) + ' (' + Math.round(g) + ' ' + (p.ml ? 'ml' : 'g') + ')';
    (extras[scanCtx.d] = extras[scanCtx.d] || []).push({ n, k, p: Math.round((p.p || 0) * g / 100) }); saveDone(); renderMenu(); hecho('Apuntado: ' + n + ', ' + k + ' kcal.'); return;
  }
  if (a === 'tachar') { checked.add(id); saveChecked(); updateList(); hecho(PNAMES[id] + ', tachado de la lista.'); return; }
  if (a === 'lista') { addShopItem(p.n, ''); renderList(); hecho('Añadido a la lista: ' + p.n); return; }
  if (a === 'casa') {
    const un = PUNIT[id] || 'g', peso = un === 'g' || un === 'ml', mas = PRICE[id].size === 0 ? 1 : peso && p.env > 0 ? p.env : PRICE[id].size;
    pantry[id] = PRICE[id].size === 0 ? 1 : Math.round(((pantry[id] || 0) + mas) * 100) / 100; savePantry(); renderList(); hecho('En tu despensa: ' + PNAMES[id] + (PRICE[id].size === 0 ? '' : ', ' + String(pantry[id]).replace('.', ',') + ' ' + un) + '.');
  }
}
function initEscaner() {
  scanDb = leeJSON('scan-v1', {});
  $('#sheet-body').addEventListener('click', scanClick);
  $('#sheet-body').addEventListener('input', (e) => { if (e.target.id === 'sc-g') scanTotal(); });
  $('#sheet-body').addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'sc-code') { e.preventDefault(); $('[data-sc=buscar]').click(); } }); // sin preventDefault, el Intro pulsa también el botón de cerrar
  $('#scan-btn').addEventListener('click', (e) => openScan('compra', todayIdx, e.currentTarget));
  $('#super').addEventListener('click', (e) => { if (e.target.closest('#super-scan')) openScan('compra', todayIdx, e.target.closest('#super-scan')); });
}
