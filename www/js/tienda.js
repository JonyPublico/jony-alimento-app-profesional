/* ================= Comprar en la web del supermercado =================
   No hay forma oficial de llenar el carrito desde otra app, así que se va producto a producto: se abre la búsqueda en la web o la app
   de la tienda y la persona lo añade. Aquí no se guarda nada de su catálogo ni se consulta su web por detrás. */
const TIENDA = { n: 'Mercadona', web: 'https://tienda.mercadona.es/', busca: (q) => 'https://tienda.mercadona.es/search-results?query=' + encodeURIComponent(q), prod: /^https:\/\/tienda\.mercadona\.es\/product\/[\w.-]+(\/[\w.%-]*)?\/?$/ };
/* Palabras con las que se busca cada ingrediente. Las que faltan usan su nombre de la despensa */
const TQ = { bacalao: 'bacalao desalado', sepia: 'sepia limpia', mejillones: 'mejillón cocido congelado', caballa: 'filetes de caballa', 'pavo-picado': 'pavo picado', 'fideos-sopa': 'fideo fino', puerro: 'puerro', calabaza: 'calabaza troceada', coliflor: 'coliflor', berenjena: 'berenjena', macarrones: 'macarrones', arroz: 'arroz redondo', basmati: 'arroz basmati', gnocchis: 'gnocchi', cuscus: 'cuscús', tortillas: 'tortillas de trigo', panes: 'pan de hamburguesa', patatas: 'patatas', ensaladilla: 'ensaladilla congelada', maiz: 'maíz dulce', alubias: 'alubia roja cocida', lentejas: 'lenteja cocida', garbanzos: 'garbanzo cocido', 'pan-rallado': 'pan rallado', pan: 'barra de pan', 'pan-molde': 'pan de molde', pita: 'pan de pita', fideos: 'fideos de arroz',
  'pollo-empanado': 'pollo empanado', entrecot: 'entrecot vacuno', salmon: 'salmón', pechuga: 'pechuga de pollo', contramuslos: 'contramuslo de pollo', 'carne-picada': 'carne picada', bacon: 'bacon', atun: 'atún al natural', jamon: 'jamón serrano lonchas', hamburguesas: 'burger vacuno', 'fiambre-pavo': 'pechuga de pavo lonchas', huevos: 'huevos', ternera: 'ternera tiras', 'solomillo-cerdo': 'solomillo de cerdo', chorizo: 'chorizo', merluza: 'lomos de merluza', gambas: 'gamba pelada',
  cottage: 'queso cottage', rallado: 'queso rallado', emmental: 'emmental', lonchas: 'queso lonchas', nata: 'nata para cocinar', cherry: 'tomate cherry', tomates: 'tomate ensalada', aguacates: 'aguacate', mayonesa: 'mayonesa', 'tomate-frito': 'tomate frito', guacamole: 'guacamole', aceite: 'aceite de oliva virgen extra', soja: 'salsa de soja', pimenton: 'pimentón', curry: 'curry', ajo: 'ajos', avena: 'copos de avena', chia: 'semillas de chía', cacahuete: 'crema de cacahuete', leche: 'leche entera', yogur: 'yogur griego natural', miel: 'miel', platanos: 'plátano', proteina: 'proteína en polvo', 'frutos-rojos': 'frutos rojos congelados', 'soja-tex': 'soja texturizada', 'bebida-soja': 'bebida de soja', 'yogur-soja': 'yogur de soja', pina: 'piña en su jugo', judias: 'judía verde congelada', nueces: 'nueces', chocolate: 'chocolate negro', caldo: 'caldo de pollo', lechuga: 'lechuga romana', parmesano: 'parmesano', melon: 'melón', sandia: 'sandía', mandarinas: 'mandarina', fresas: 'fresas' };
let td = null, tdPref = { m: {}, app: 0 };
const tdGuarda = () => store.set('tienda-v1', JSON.stringify(tdPref));
const tdLimpia = (t) => String(t).replace(/\([^)]*\)/g, ' ').replace(/^(\s*(\d+[.,]?\d*|medi[oa]|un[oa]?|½)\s*(g|kg|ml|l|ud|uds|cucharad\S*|latas?|botes?|paquetes?|tarrinas?|bolsas?|dientes?|puñados?|lonchas?)?(?=\s)\s*(de\s+)?)+/i, '').replace(/\s+/g, ' ').trim().slice(0, 60);
/* Lo pendiente de la lista, en el mismo orden en que se ve. Las cosas de la nevera y lo que no se compra (agua, sal) no están en la lista */
function tdPendientes() {
  return visibleIds.filter((k) => !checked.has(k)).map((k) => {
    const li = document.querySelector('#list li[data-key="' + k + '"]'), txt = li ? li.querySelector('.txt').textContent : k, base = ITEMS.some((x) => x[0] === k);
    return { k, txt, q: base ? TQ[k] || (PNAMES[k] || tdLimpia(txt)).toLowerCase() : tdLimpia(txt) || txt, eu: costs[k] || 0 };
  });
}
const tdMio = (x) => tdPref.m[x.k.replace(/-[a-z0-9]{4}$/, '')] || '', tdQ = (x) => { const m = tdMio(x); return TIENDA.prod.test(m) ? x.q : m || x.q; };
const tdUrl = (x) => { const m = tdMio(x); return TIENDA.prod.test(m) ? m : TIENDA.busca(m || x.q); };
const tdCab = (t, s) => '<div class="chef"><span class="big" aria-hidden="true">' + icon('bag') + '</span><div><small>' + s + '</small><h2 id="r-title">' + t + '</h2></div></div>', tdA = (url, cls, t, extra) => '<a class="tool ' + cls + '" href="' + esc(url) + '" target="_blank" rel="noopener" data-tdopen' + (extra || '') + '>' + t + '</a>';
const TD_PIE = '<p class="field-note">Mealtum es independiente y no tiene relación con ' + TIENDA.n + '. El surtido y el precio que valen son los de su tienda.</p>';
function openTienda(btn) {
  const l = tdPendientes(); td = null;
  if (!l.length) { toast('No te falta nada de la lista.'); return; }
  $('#toast-area').innerHTML = '';
  openSheet(tdCab('Comprar en ' + TIENDA.n, l.length === 1 ? 'Falta 1 producto' : 'Faltan ' + l.length + ' productos') +
    '<p class="intro">Te llevo producto a producto a su tienda online. Tú lo añades al carrito, vuelves aquí y pasas al siguiente. Pagas en su web, como siempre.</p>' +
    '<ol class="td-pasos"><li><b>Tacha lo que ya tengas en casa.</b> Así no lo compras dos veces.</li><li><b>Prepara la tienda.</b> Entra una vez, pon tu código postal e identifícate.</li><li><b>Empieza.</b> Puedes parar cuando quieras: lo hecho se queda tachado.</li></ol>' +
    (Native.on ? '<div class="field-note">Abrir los productos en</div><div class="seg td-en"><button data-tden="0" aria-pressed="' + !tdPref.app + '">Aquí mismo</button><button data-tden="1" aria-pressed="' + !!tdPref.app + '">App de ' + TIENDA.n + '</button></div>' : '') +
    '<div class="tools">' + tdA(TIENDA.web, '', 'Preparar la tienda') + '<button class="tool primary" data-td="empezar">' + icon('next') + 'Empezar</button></div>' + TD_PIE, btn);
}
function tdPinta(fija) {
  const x = td.l[td.i]; $('#toast-area').innerHTML = '';
  if (!x) { tdFin(); return; }
  const n = td.l.length, eu = x.eu > 0 ? '≈ ' + eur(x.eu) : '', m = tdMio(x);
  openSheet('<div class="td-pr"><span>' + (td.i + 1) + ' de ' + n + '</span><div class="meter" role="progressbar" aria-label="Productos repasados" aria-valuemin="0" aria-valuemax="' + n + '" aria-valuenow="' + td.i + '"><i style="width:' + Math.round(td.i / n * 100) + '%"></i></div></div>' +
    '<div class="td-x">' + prodTile(ITEMS.some((q) => q[0] === x.k) ? x.k : '') + '<h2 id="r-title">' + esc(x.txt) + '</h2>' + (eu ? '<p>' + eu + ' en total, orientativo</p>' : '') + '</div>' +
    tdA(tdUrl(x), 'wide td-go' + (td.visto ? '' : ' primary'), icon('search') + (TIENDA.prod.test(m) ? 'Abrir tu producto' : 'Buscar «' + esc(tdQ(x)) + '»')) +
    '<button class="tool wide td-go' + (td.visto ? ' primary' : '') + '" data-td="ok">' + icon('check') + 'Añadido, siguiente</button>' +
    '<div class="tools td-mas"><button class="tool" data-td="atras"' + (td.i ? '' : ' disabled') + '>' + icon('prev') + 'Anterior</button><button class="tool" data-td="saltar">Saltar</button><button class="tool" data-td="editar">Cambiar búsqueda</button></div>' +
    '<form class="td-ed" hidden><label for="td-q">¿Compras siempre el mismo? Escribe su nombre o pega el enlace del producto, y lo recordaré.</label><input id="td-q" type="text" autocomplete="off" maxlength="200" value="' + esc(m || x.q) + '"><div class="tools"><button class="tool primary" type="submit">Guardar</button>' + (m ? '<button class="tool" type="button" data-td="olvida">Volver a la de siempre</button>' : '') + '</div></form>', fija ? lastBtn : null);
}
function tdFin() {
  const ok = td.l.filter((x) => checked.has(x.k)).length, no = td.l.filter((x) => !checked.has(x.k));
  openSheet(tdCab(no.length ? 'Lista repasada' : '¡Lista completa!', TIENDA.n) + '<p class="intro">Has añadido ' + ok + (ok === 1 ? ' producto' : ' productos') + '. Revisa el carrito y termina el pedido en su tienda.</p>' +
    (no.length ? '<h3>Te has saltado</h3><ul class="td-no">' + no.map((x) => '<li>' + esc(x.txt) + '</li>').join('') + '</ul>' : '') +
    '<div class="tools">' + tdA(TIENDA.web, 'primary', 'Ir a ' + TIENDA.n) + (no.length ? '<button class="tool" data-td="otra">Repasar los saltados</button>' : '') + '</div><p class="field-note">Cuando sepas lo que has pagado, apúntalo en «Apuntar gasto real» y saldrá en tu resumen.</p>' + TD_PIE);
}
function tdClick(e) {
  const a = e.target.closest('[data-tdopen]');
  if (a) {
    if (td) td.visto = 1;
    if (Native.on && !tdPref.app) { e.preventDefault(); Native.web(a.href).then((ok) => { if (!ok) toast('No he podido abrir la tienda. Revisa tu conexión.'); }); }
    // Se repinta después, para que el enlace siga en la página mientras se abre
    if (td) setTimeout(() => { if (td && td.visto && !$('#overlay').hidden && $('.td-x')) { document.querySelectorAll('.td-go').forEach((b) => b.classList.toggle('primary', b.dataset.td === 'ok')); } }, 300);
    return;
  }
  const en = e.target.closest('[data-tden]'); if (en) { tdPref.app = +en.dataset.tden; tdGuarda(); document.querySelectorAll('[data-tden]').forEach((x) => x.setAttribute('aria-pressed', x === en)); return; }
  const b = e.target.closest('[data-td]'); if (!b) return; const q = b.dataset.td;
  if (q === 'empezar' || q === 'otra') { td = { l: tdPendientes(), i: 0, visto: 0 }; if (td.l.length) tdPinta(); else closeSheet(); return; }
  if (!td) return; const x = td.l[td.i];
  if (q === 'ok') { checked.add(x.k); saveChecked(); updateList(); td.i++; td.visto = 0; if (td.i >= td.l.length) Native.success(); tdPinta(); return; }
  if (q === 'saltar') { td.i++; td.visto = 0; tdPinta(); return; }
  if (q === 'atras' && td.i) { td.i--; td.visto = 0; checked.delete(td.l[td.i].k); saveChecked(); updateList(); tdPinta(); return; }
  if (q === 'editar') { const f = $('.td-ed'); f.hidden = !f.hidden; if (!f.hidden) { $('#td-q').focus(); f.scrollIntoView({ block: 'center' }); } return; }
  if (q === 'olvida') { delete tdPref.m[x.k.replace(/-[a-z0-9]{4}$/, '')]; tdGuarda(); tdPinta(); }
}
function tdEnvia(e) {
  if (!e.target.closest('.td-ed')) return; e.preventDefault();
  const x = td.l[td.i], v = $('#td-q').value.trim().split(/[?#]/)[0].trim();
  if (/^\w+:|^www\./i.test(v) && !TIENDA.prod.test(v)) { toast('Ese enlace no es de un producto de ' + TIENDA.n + '.'); return; }
  const k = x.k.replace(/-[a-z0-9]{4}$/, ''); if (v && v !== x.q) tdPref.m[k] = v; else delete tdPref.m[k];
  tdGuarda(); tdPinta();
}
function initTienda() {
  const o = leeJSON('tienda-v1', {}); tdPref = { m: {}, app: o.app ? 1 : 0 }; Object.keys(o.m || {}).forEach((k) => { if (typeof o.m[k] === 'string') tdPref.m[k] = o.m[k].slice(0, 200); });
  $('#tienda-btn').addEventListener('click', (e) => openTienda(e.currentTarget));
  $('#sheet-body').addEventListener('click', tdClick); $('#sheet-body').addEventListener('submit', tdEnvia);
}
