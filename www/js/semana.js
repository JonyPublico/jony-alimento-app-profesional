/* ================= Comer fuera, agua, pasos, progreso y resumen semanal ================= */
const L1 = (n) => n.toLocaleString('es-ES');
const leeJSON = (k, d) => { try { return JSON.parse(store.get(k) || 'null') || d; } catch (e) { return d; } };

/* ---- Comer fuera: una cifra estándar para no tener que contar nada ----
   No depende de tu ración: un plato principal de restaurante ronda las 1.000 kcal */
const FUERA = { main: [['Ligera', 650, 30, 65], ['Normal', 1000, 40, 100], ['Abundante', 1400, 55, 135]], light: [['Ligera', 250, 8, 35], ['Normal', 400, 12, 50], ['Abundante', 600, 18, 75]] };
Object.keys(FUERA).forEach((cat) => FUERA[cat].forEach((x, n) => {
  const id = 'F:' + cat + n, fijo = (v) => ({ get: () => v / SC(), enumerable: true });
  DISHES[id] = Object.defineProperties({ id: id, base: id, left: true, fuera: n, cat: cat, emoji: '🍽️', name: 'Fuera de casa', time: '', items: [], steps: [], needs: [], tags: '' }, { kcal: fijo(x[1]), prot: fijo(x[2]), c: fijo(x[3]), fi: fijo(0) });
}));
const esFuera = (id) => /^F:/.test(id);
/* Guarda qué plato había, para volver a él y para que la semana siguiente empiece con el menú normal */
function fueraDe() { const f = leeJSON('fuera-v1', {}), k = planKey(); if (!f[k] || f[k].w !== weekStart()) f[k] = { w: weekStart(), m: {} }; return f; }
function sinFuera(pl, key) {
  if (!pl.some((r) => r.some(esFuera))) return pl;
  const f = (leeJSON('fuera-v1', {})[key || planKey()] || {}).m || {};
  return pl.map((r, i) => r.map((id, s) => !esFuera(id) ? id : DISHES[f[i + '-' + s]] ? f[i + '-' + s] : DEFAULT_PLAN[i][s]));
}
function restauraFuera(pl, key) { const f = leeJSON('fuera-v1', {})[key]; return f && f.w === weekStart() ? pl : sinFuera(pl, key); }
function ponFuera(i, s, n) {
  const k = i + '-' + s, old = plan[i][s], hecha = doneSet.has(k), ya = esFuera(old), f = fueraDe();
  if (!ya) { f[planKey()].m[k] = old; store.set('fuera-v1', JSON.stringify(f)); }
  plan[i][s] = 'F:' + SLOT_CAT[s] + n; delete portions[k]; if (i <= todayIdx && !ya) doneSet.add(k);
  savePlan(); savePortions(); saveDone(); refreshAll(); Native.success();
  if (ya) return;
  if (i === todayIdx && [0, 1, 2, 3].every((x) => doneSet.has(i + '-' + x)) && store.get('cele-' + dayISO(i)) !== '1') { store.set('cele-' + dayISO(i), '1'); celebrate(); }
  toast((i <= todayIdx ? 'Hecho: ' : 'Apuntado: ') + SLOT_NAME[s] + ' fuera, unas ' + L1(FUERA[SLOT_CAT[s]][n][1]) + ' kcal.', () => { plan[i][s] = old; if (!hecha) doneSet.delete(k); savePlan(); saveDone(); refreshAll(); });
}
function quitaFuera(i, s) { const k = i + '-' + s; plan[i][s] = sinFuera(plan)[i][s]; doneSet.delete(k); savePlan(); saveDone(); applyAvoid(); refreshAll(); toast('Vuelves a tu plato: ' + DISHES[plan[i][s]].name + '.'); }
function fueraHTML(m, i, s) {
  const k = i + '-' + s, done = doneSet.has(k), pos = ' data-d="' + i + '" data-s="' + s + '"', x = FUERA[m.cat], mine = photos[photoKey(i, s)];
  return '<article class="meal out' + (done ? ' is-done' : '') + '" style="--n:' + s + '"><button class="meal-art" data-act="more" data-id="' + m.id + '"' + pos + ' aria-label="Opciones"><span class="tile"><img src="' + (mine || artSrc(m.id)) + '" alt=""></span></button>' +
    '<div class="meal-tx"><p class="slot">' + SLOT_LABEL[s] + '</p><h3>Fuera de casa</h3><p class="mac"><b>≈ ' + L1(x[m.fuera][1]) + ' kcal</b><span>estimadas</span></p></div>' +
    '<div class="meal-side"><button class="check" data-act="done"' + pos + ' aria-pressed="' + done + '" aria-label="Marcar ' + SLOT_NAME[s] + ' como hecha">' + icon('check') + '</button><button class="mdots" data-act="more" data-id="' + m.id + '"' + pos + ' aria-label="Más opciones para ' + SLOT_NAME[s] + '">' + icon('dots') + '</button></div>' +
    '<div class="seg tam">' + x.map((t, n) => '<button data-act="fuera" data-n="' + n + '"' + pos + ' aria-pressed="' + (n === m.fuera) + '">' + t[0] + '</button>').join('') + '</div></article>';
}

/* ---- Agua y pasos, siempre a la vista ---- */
let pasos = {};
const pasosMeta = () => settings.stepsGoal || { lose: 10000, keep: 8000, gain: 7000 }[settings.goal];
const litros = (ml) => (ml / 1000).toFixed(ml % 1000 && ml % 500 ? 2 : 1).replace('.', ',');
const pct = (a, b) => b ? Math.min(100, Math.round(a / b * 100)) : 0;
function quickHTML(i) {
  const iso = dayISO(i), ml = water[iso] || 0, st = pasos[iso] || 0, tk = supp.log[iso] || [], out = [];
  if (settings.uiWater) out.push('<div class="qt agua' + (ml >= settings.water ? ' ok' : '') + '" style="--p:' + pct(ml, settings.water) + '%"><button class="qt-o" data-act="agua" data-d="' + i + '" aria-label="Agua: ' + litros(ml) + ' de ' + litros(settings.water) + ' litros' + (ml >= settings.water ? ', objetivo cumplido' : '') + '. Abrir">' + icon(ml >= settings.water ? 'check' : 'drop') + '<span><b>' + litros(ml) + ' L</b><small>' + (ml >= settings.water ? '¡Hecho!' : 'de ' + litros(settings.water)) + '</small></span></button><button class="qt-p" data-act="water" data-d="' + i + '" data-v="250" aria-label="Añadir un vaso de 250 ml">' + icon('plus') + '</button></div>');
  if (settings.uiSteps) out.push('<div class="qt pas' + (st >= pasosMeta() ? ' ok' : '') + '" style="--p:' + pct(st, pasosMeta()) + '%"><button class="qt-o" data-act="pasos" data-d="' + i + '" aria-label="Pasos: ' + st + ' de ' + pasosMeta() + (st >= pasosMeta() ? ', objetivo cumplido' : '') + '. Abrir">' + icon(st >= pasosMeta() ? 'check' : 'steps') + '<span><b>' + (st ? L1(st) : 'Pasos') + '</b><small>' + (st >= pasosMeta() ? '¡Hecho!' : (st ? 'de ' : 'meta ') + L1(pasosMeta())) + '</small></span></button></div>');
  return (out.length ? '<div class="quick">' + out.join('') + '</div>' : '') +
    (settings.uiWater && supp.list.length ? '<div class="sups">' + supp.list.map((n, x) => '<button data-act="supp" data-d="' + i + '" data-n="' + x + '" aria-pressed="' + (tk.indexOf(n) >= 0) + '">' + icon('check') + esc(n) + '</button>').join('') + '</div>' : '');
}
/* Suma o quita agua. El vaso sube desde donde estaba y, al llegar a la meta, se pone verde y salpica una sola vez */
function ponAgua(i, v, hoja) {
  const iso = dayISO(i), a = water[iso] || 0, n = Math.max(0, a + v), pa = pct(a, settings.water), meta = a < settings.water && n >= settings.water;
  water[iso] = n; store.set('water-v1', JSON.stringify(water)); renderMenu(); if (hoja) openAgua(i);
  const t = [document.querySelector('.qt.agua'), hoja && $('#sheet-body .vaso')].filter(Boolean);
  if (!reduceMotion) t.forEach((el) => { const p = el.style.getPropertyValue('--p'), ok = el.classList.contains('ok'); el.style.setProperty('--p', pa + '%'); if (meta) el.classList.remove('ok'); void el.offsetWidth; el.style.setProperty('--p', p); if (ok) el.classList.add('ok'); if (meta) el.classList.add('gana'); });
  if (!meta) { Native.tap(); return; }
  Native.success(); toast('¡Objetivo de agua cumplido!'); if (!reduceMotion && t.length) salpica(t[t.length - 1]);
}
function salpica(el) {
  const r = el.getBoundingClientRect();
  for (let n = 0; n < 16; n++) {
    const g = document.createElement('i'), x = Math.random(); g.className = 'gota'; g.style.left = r.left + r.width * (0.1 + x * 0.8) + 'px'; g.style.top = r.top + 8 + 'px';
    g.style.setProperty('--x', ((x - 0.5) * 130).toFixed(0) + 'px'); g.style.setProperty('--y', (-34 - Math.random() * 58).toFixed(0) + 'px'); g.style.setProperty('--t', (0.5 + Math.random() * 0.75).toFixed(2)); g.style.animationDelay = (0.42 + Math.random() * 0.16).toFixed(2) + 's';
    document.body.appendChild(g); setTimeout(() => g.remove(), 1700);
  }
}
function openAgua(i) {
  const iso = dayISO(i), ml = water[iso] || 0, p = pct(ml, settings.water);
  openSheet('<div class="aguah"><div class="vaso' + (p >= 100 ? ' ok' : '') + '" style="--p:' + p + '%" aria-hidden="true"></div><div><small>' + DAYS[i].day + '</small><h2 class="rtitle" id="r-title">' + litros(ml) + ' L</h2><p class="intro">de ' + litros(settings.water) + ' L. ' + (p >= 100 ? '<b>¡Objetivo cumplido!</b>' : 'Te faltan ' + litros(settings.water - ml) + ' L.') + '</p></div></div>' +
    '<div class="vasos"><button data-agua="-250" data-d="' + i + '"' + (ml ? '' : ' disabled') + '>' + icon('minus') + 'Quitar vaso</button><button data-agua="250" data-d="' + i + '">Vaso<b>250 ml</b></button><button data-agua="500" data-d="' + i + '">Botella<b>500 ml</b></button></div>' +
    '<h3>Suplementos</h3><div class="tools"><button class="tool" data-more="suppedit" data-act="suppedit">' + icon('pen') + (supp.list.length ? 'Editar suplementos' : 'Añadir suplementos') + '</button></div><p class="field-note">El objetivo de agua se cambia en Ajustes.</p>');
}
function openPasos(i) {
  const iso = dayISO(i), st = pasos[iso] || 0, on = store.get('salud-v1') === '1', app = Native.ios ? 'Salud' : 'Health Connect', dias = [0, 1, 2, 3, 4, 5, 6];
  openSheet('<div class="chef"><span class="big" aria-hidden="true">' + icon('steps') + '</span><div><small>' + DAYS[i].day + '</small><h2 id="r-title">' + (st ? L1(st) + ' pasos' : 'Tus pasos') + '</h2></div></div>' +
    '<div class="card-g">' + barras(dias.map((d) => pasos[dayISO(d)] || 0), dias.map(pasosMeta), 'pasos', 'Pasos de esta semana', semana(weekStart()).st) + '</div>' +
    (Native.on ? '<button class="cta-cook" id="p-salud">' + icon('heart') + (on ? 'Actualizar desde ' + app : 'Conectar con ' + app) + '</button><p class="field-note">Solo leo tus pasos. Se quedan en tu móvil.</p>' : '<p class="field-note">En la app instalada los pasos llegan solos desde Salud (iPhone) o Health Connect (Android). Aquí puedes escribirlos.</p>') +
    '<div class="w-form"><label class="wide">Pasos del ' + DAYS[i].day.toLowerCase() + '<input id="p-n" type="text" inputmode="numeric" placeholder="Ej. 7500" value="' + (st || '') + '"></label><button class="tool" id="p-ok" data-d="' + i + '">Guardar pasos</button></div>' +
    '<h3>Tu meta diaria</h3><div class="seg wrap3">' + [5000, 7000, 8000, 10000, 12000].map((n) => '<button data-meta="' + n + '" aria-pressed="' + (n === pasosMeta()) + '">' + L1(n) + '</button>').join('') + '</div><p class="field-note">Te propongo una según tu objetivo. Los beneficios para la salud ya se notan mucho a partir de 7.000. Los pasos no suman calorías a tu menú: tu nivel de actividad ya cuenta en el cálculo.</p>');
}
async function traePasos(pedir) {
  if (!Native.on || (!pedir && store.get('salud-v1') !== '1')) return;
  const r = await Native.steps(pedir);
  if (r.error) { if (pedir) toast(r.error === 'no' ? 'No he podido leer tus pasos. Revisa que Salud esté disponible y que hayas dado permiso.' : 'Falta el permiso de pasos. Puedes darlo en los ajustes de tu móvil.'); return; }
  store.set('salud-v1', '1'); let hay = false;
  Object.keys(r.days).forEach((d) => { if (r.days[d] > 0) { pasos[d] = r.days[d]; hay = true; } });
  store.set('steps-v1', JSON.stringify(pasos)); renderMenu(); if (document.body.dataset.tab === 'resumen') renderResumen();
  if (pedir) toast(hay ? 'Pasos actualizados.' : 'Conectado, pero no me llegan pasos. Si no ves ninguno, revisa el permiso en Salud.');
}

/* ---- Gráficos ---- */
/* Barras por día con la línea del objetivo. Al tocar una se lee su valor. */
function barras(v, meta, u, titulo, media) {
  const W = 340, H = 168, B = 24, T = 30, bw = W / 7, max = Math.max.apply(null, v.concat(meta)) * 1.05 || 1, Y = (n) => T + (1 - n / max) * (H - T - B), hoy = resW === weekStart() || u === 'pasos' ? todayIdx : -1;
  let s = '<svg class="bars" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + titulo + ': ' + v.map((n, i) => DAYS[i].short + ' ' + n).join(', ') + ' ' + u + '"><line x1="0" x2="' + W + '" y1="' + (H - B) + '" y2="' + (H - B) + '" stroke="var(--line)"/>';
  v.forEach((n, i) => {
    const x = i * bw + bw / 2, w = 22, y = Y(n), h = H - B - y;
    s += '<g data-b tabindex="0"><rect x="' + i * bw + '" y="0" width="' + bw + '" height="' + H + '" fill="transparent"/>' + (n ? '<path d="M' + (x - w / 2) + ' ' + (H - B) + 'v' + -(h - Math.min(6, h)) + 'q0 ' + -Math.min(6, h) + ' ' + Math.min(6, h) + ' ' + -Math.min(6, h) + 'h' + (w - 2 * Math.min(6, h)) + 'q' + Math.min(6, h) + ' 0 ' + Math.min(6, h) + ' ' + Math.min(6, h) + 'V' + (H - B) + 'z" fill="var(--leaf)"/>' : '') +
      '<line x1="' + (x - 17) + '" x2="' + (x + 17) + '" y1="' + Y(meta[i]) + '" y2="' + Y(meta[i]) + '" stroke="var(--ink)" stroke-width="2" stroke-dasharray="4 3"/>' +
      '<text class="bl" x="' + Math.min(W - 26, Math.max(26, x)) + '" y="14" text-anchor="middle">' + (n ? L1(n) : '–') + '</text><text x="' + x + '" y="' + (H - 6) + '" text-anchor="middle" class="' + (i === hoy ? 'hoyt' : '') + '">' + DAYS[i].short + '</text></g>';
  });
  return '<h3>' + titulo + '</h3>' + s + '</svg><p class="ley"><i></i>Hecho <i class="m"></i>Objetivo' + (media ? '<b>Media: ' + L1(media) + ' ' + u + '</b>' : '') + '</p>';
}
/* Peso: curva suave que no se inventa picos, con la zona objetivo detrás */
let pesoR = 0, pesoL = [];
function curva(P) {
  if (P.length < 2) return '';
  const d = [], m = [], n = P.length;
  for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / ((P[i + 1][0] - P[i][0]) || 1));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
  let s = 'M' + P[0].map((v) => v.toFixed(1)).join(' ');
  for (let i = 0; i < n - 1; i++) { const h = (P[i + 1][0] - P[i][0]) / 3; s += 'C' + [P[i][0] + h, P[i][1] + m[i] * h, P[i + 1][0] - h, P[i + 1][1] - m[i + 1] * h, P[i + 1][0], P[i + 1][1]].map((v) => v.toFixed(1)).join(' '); }
  return s;
}
function pesoSVG(todos) {
  const W = 360, H = 224, L = 34, R = 16, T = 34, B = 26, hoy = dayNum(isoDate(new Date()));
  let l = pesoR ? todos.filter((x) => dayNum(x.d) >= hoy - pesoR) : todos; if (!l.length) l = todos.slice(-1);
  const a = dayNum(l[0].d), z = Math.max(dayNum(l[l.length - 1].d) + 7, a + 28), sem = (z - a) / 7, g = tgt(), w0 = l[0].w, f0 = w0 + g[0] * sem, f1 = w0 + g[1] * sem, ws = l.map((x) => x.w).concat([f0, f1]);
  let lo = Math.floor(Math.min.apply(null, ws) - 0.3), hi = Math.ceil(Math.max.apply(null, ws) + 0.3); if (hi - lo < 2) hi = lo + 2;
  const X = (d) => L + (d - a) / (z - a) * (W - L - R), Y = (w) => T + (hi - w) / (hi - lo) * (H - T - B), st = Math.max(1, Math.ceil((hi - lo) / 4)), P = l.map((x) => [X(dayNum(x.d)), Y(x.w)]), c = curva(P), u = P[P.length - 1];
  pesoL = l.map((x, i) => ({ x: P[i][0], y: P[i][1], t: fmtKg(x.w) + ' kg · ' + fmtDate(x.d) }));
  let s = '<svg id="peso-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Tu peso: de ' + fmtKg(w0) + ' a ' + fmtKg(l[l.length - 1].w) + ' kg"><defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2B01E" stop-opacity=".55"/><stop offset="1" stop-color="#F2B01E" stop-opacity="0"/></linearGradient><filter id="pf" x="-20%" y="-40%" width="140%" height="200%"><feDropShadow dx="0" dy="7" stdDeviation="6" flood-color="#04140B" flood-opacity=".6"/></filter></defs>';
  for (let v = lo; v <= hi; v += st) s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="#fff" stroke-opacity=".1"/><text x="' + (L - 7) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + v + '</text>';
  s += '<polygon points="' + X(a) + ',' + Y(w0) + ' ' + X(z) + ',' + Y(f1) + ' ' + X(z) + ',' + Y(f0) + '" fill="#fff" opacity=".13"/>';
  if (c) s += '<path d="' + c + 'L' + u[0].toFixed(1) + ' ' + (H - B) + 'L' + P[0][0].toFixed(1) + ' ' + (H - B) + 'z" fill="url(#pg)"/><path d="' + c + '" fill="none" stroke="#F2B01E" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" filter="url(#pf)"/>';
  if (P.length <= 14) P.slice(0, -1).forEach((q) => { s += '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="4" fill="#17402A" stroke="#F2B01E" stroke-width="2"/>'; });
  s += '<circle cx="' + u[0].toFixed(1) + '" cy="' + u[1].toFixed(1) + '" r="13" fill="#F2B01E" opacity=".25"/><circle cx="' + u[0].toFixed(1) + '" cy="' + u[1].toFixed(1) + '" r="6.5" fill="#fff" stroke="#F2B01E" stroke-width="3"/>';
  s += '<text x="' + L + '" y="' + (H - 6) + '">' + fmtDate(l[0].d) + '</text><text x="' + (W - R) + '" y="' + (H - 6) + '" text-anchor="end">' + fmtDate(isoDate(new Date(z * 86400000 + 43200000))) + '</text><g id="peso-tip" visibility="hidden"><line y1="' + T + '" y2="' + (H - B) + '" stroke="#fff" stroke-opacity=".6"/><circle r="6" fill="#F2B01E" stroke="#fff" stroke-width="2"/><rect y="2" width="118" height="25" rx="12.5" fill="#fff"/><text y="19" text-anchor="middle" class="tt"></text></g>';
  return s + '</svg>';
}
function pesoPunto(e) {
  const v = e.target.closest('#peso-svg'); if (!v || !pesoL.length) return;
  const r = v.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 360, p = pesoL.reduce((a, b) => Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a), g = v.querySelector('#peso-tip'), tx = Math.min(300, Math.max(60, p.x));
  g.setAttribute('visibility', 'visible'); const li = g.querySelector('line'); li.setAttribute('x1', p.x); li.setAttribute('x2', p.x); const ci = g.querySelector('circle'); ci.setAttribute('cx', p.x); ci.setAttribute('cy', p.y); g.querySelector('rect').setAttribute('x', tx - 59); const t = g.querySelector('text'); t.setAttribute('x', tx); t.textContent = p.t;
}
function pintaPeso(list) {
  const u = list[list.length - 1], g = { gain: 'Ganar peso', keep: 'Mantenerme', lose: 'Perder grasa' }[settings.goal];
  if (!u) { $('#w-now').innerHTML = '<small>' + g + '</small><b>¿Cuánto pesas hoy?</b>'; $('#w-chart').innerHTML = '<p class="vacio">Apunta tu primer peso y aquí crecerá tu gráfica, con la zona a la que quieres llegar.</p>'; $('#w-rng').hidden = true; return; }
  const df = u.w - list[0].w, r = list.length > 1 ? weeklyRate(list) : null;
  $('#w-now').innerHTML = '<small>' + g + ' · ' + fmtDate(u.d) + '</small><b>' + fmtKg(u.w) + '<i>kg</i></b>' + (list.length > 1 ? '<p><span>' + (df >= 0 ? '+' : '') + fmtKg(df) + ' kg en total</span>' + (r !== null ? '<span>' + (r >= 0 ? '+' : '') + fmtKg(r) + ' kg por semana</span>' : '') + '</p>' : '');
  $('#w-chart').innerHTML = pesoSVG(list) + '<p class="ley cl"><i class="z"></i>Zona objetivo: ' + tgtTxt() + '</p>';
  $('#w-rng').hidden = list.length < 3; document.querySelectorAll('#w-rng button').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.r === pesoR));
}

/* ---- Fotos de progreso: antes y después ---- */
let cmp = { a: 0, b: 0 };
function pesoEn(d) { const l = dailyWeights().filter((x) => Math.abs(dayNum(x.d) - dayNum(d)) <= 10).sort((a, b) => Math.abs(dayNum(a.d) - dayNum(d)) - Math.abs(dayNum(b.d) - dayNum(d))); return l.length ? fmtKg(l[0].w) + ' kg' : ''; }
function pintaProgreso() {
  const l = bodyPhotos.slice().sort((a, b) => a.t - b.t), box = $('#body-cmp'), n = l.length;
  const et = (x, t) => '<span class="et-' + t + '"><b>' + (t === 'an' ? 'Antes' : 'Ahora') + '</b>' + fmtDate(x.d) + (pesoEn(x.d) ? ' · ' + pesoEn(x.d) : '') + '</span>';
  if (!n) box.innerHTML = '<div class="cmp0"><img src="img/fondos/peso.webp" alt=""><div><b>Tu primera foto</b><p>La báscula no lo cuenta todo. Hazte una hoy y otra cada mes, con la misma luz y postura, y verás el cambio aquí.</p></div></div>';
  else if (n === 1) box.innerHTML = '<div class="cmp uno"><img src="' + l[0].data + '" alt="Tu primera foto">' + et(l[0], 'an') + '</div><p class="field-note">Cuando añadas la segunda, podrás compararlas deslizando.</p>';
  else {
    const A = l.find((x) => x.t === cmp.a) || l[0], B = l.find((x) => x.t === cmp.b) || l[n - 1], dd = Math.abs(dayNum(B.d) - dayNum(A.d));
    box.innerHTML = '<div class="cmp" style="--x:50%"><img src="' + B.data + '" alt="Ahora"><img class="an" src="' + A.data + '" alt="Antes">' + et(A, 'an') + et(B, 'ah') + '<i></i><input type="range" min="0" max="100" value="50" aria-label="Desliza para comparar el antes y el ahora"></div><p class="field-note">Desliza para comparar' + (dd ? ': ' + dd + (dd === 1 ? ' día' : ' días') + ' de diferencia' : '') + '. Toca una foto de abajo para elegirla.</p>';
  }
  $('#body-album').innerHTML = l.slice().reverse().map((x) => '<button data-body-open="' + x.t + '" aria-label="Foto del ' + fmtDate(x.d) + '"><img src="' + x.data + '" alt=""><span>' + fmtDate(x.d) + '</span></button>').join('');
}

/* ---- Resumen de la semana ---- */
let resW = '';
const masDias = (iso, n) => { const q = iso.split('-'); return isoDate(new Date(+q[0], +q[1] - 1, +q[2] + n)); };
function semana(w) {
  const cur = w === weekStart(), h = hist.find((x) => x.w === w), s = cur ? weekSummary() : h ? h.s : { kcal: [0, 0, 0, 0, 0, 0, 0], prot: [0, 0, 0, 0, 0, 0, 0], n: [0, 0, 0, 0, 0, 0, 0] };
  const dias = [0, 1, 2, 3, 4, 5, 6].map((i) => masDias(w, i)), entero = (i) => !cur || i !== todayIdx || s.n[i] === 4, med = (l) => l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length) : 0, wl = dailyWeights(), en = wl.filter((x) => dias.indexOf(x.d) >= 0), antes = wl.filter((x) => x.d < w).pop();
  /* El día de hoy, a medias, no entra en las medias (salvo que sea el único) */
  const dia = (f) => { const l = [0, 1, 2, 3, 4, 5, 6].filter((i) => f(i) > 0), c = l.filter(entero); return med((c.length ? c : l).map(f)); };
  const pr = cur ? { pl: plan, k: doneSet } : prevWeek && prevWeek.w === w && prevWeek.pl ? { pl: prevWeek.pl, k: new Set(prevWeek.k) } : null, pl = [];
  if (pr) pr.pl.forEach((r, i) => r.forEach((id, j) => { if (pr.k.has(i + '-' + j) && DISHES[id]) pl.push({ id: id, i: i, s: j }); }));
  return { cur: cur, s: s, dias: dias, n: s.n.reduce((a, b) => a + b, 0), k: dia((i) => s.kcal[i]), p: dia((i) => s.prot[i]), st: dia((i) => pasos[dias[i]] || 0), ag: dia((i) => water[dias[i]] || 0), kg: en.length ? en[en.length - 1].w : null, dk: en.length && (antes || en.length > 1) ? en[en.length - 1].w - (antes || en[0]).w : null, eu: spend[w] ? spend[w].real : null, pl: pl, fuera: pl.filter((x) => esFuera(x.id)).length };
}
function renderResumen() {
  const W0 = weekStart(), min = hist.length ? hist[0].w : W0; if (!resW || resW > W0) resW = W0;
  const d = semana(resW), a = semana(masDias(resW, -7)), pc = Math.round(d.n / 28 * 100), trans = d.cur ? todayIdx + 1 : 7, r = d.n / (trans * 4), prev = Object.keys(costs).reduce((x, k) => x + costs[k], 0);
  const dl = (x, y, u, dec) => { if (!x || !y) return ''; const v = x - y; return '<em>' + (v > 0 ? '+' : v < 0 ? '−' : '=') + (v ? (dec ? fmtKg(Math.abs(v)) : L1(Math.abs(Math.round(v)))) + u : '') + ' vs. anterior</em>'; };
  const T = (ic, v, t, x) => '<div class="rt">' + icon(ic) + '<b>' + v + '</b><small>' + t + '</small>' + (x || '') + '</div>';
  const fk = Object.keys(photos).filter((k) => k.split('_')[0] === resW), vistos = {}, comidos = d.pl.filter((x) => !esFuera(x.id) && !photos[resW + '_' + x.i + '_' + x.s] && !vistos[x.id] && (vistos[x.id] = 1));
  $('#res').innerHTML = '<section class="res-h"><div class="res-n"><button data-rw="-7" aria-label="Semana anterior"' + (resW <= min ? ' disabled' : '') + '>' + icon('prev') + '</button><span>' + (d.cur ? 'Esta semana' : fmtDate(resW) + ' – ' + fmtDate(d.dias[6])) + '</span><button data-rw="7" aria-label="Semana siguiente"' + (d.cur ? ' disabled' : '') + '>' + icon('next') + '</button></div>' +
    '<p class="res-t">' + (!d.n ? (d.cur ? 'Empieza marcando una comida' : 'Semana sin apuntar') : r >= 0.85 ? '¡Vas de lujo!' : r >= 0.5 ? 'Buen ritmo' : 'Aún hay margen') + '</p><p class="res-s"><b>' + d.n + '</b> de 28 comidas hechas' + (d.fuera ? ', ' + d.fuera + ' fuera de casa' : '') + '</p>' +
    '<div class="res-d">' + d.s.n.map((n, i) => '<span class="' + (n >= 4 ? 'ok' : '') + (d.cur && i === todayIdx ? ' hy' : '') + '"><i style="--h:' + n * 25 + '%"></i>' + DAYS[i].short.charAt(0) + '</span>').join('') + '</div></section>' +
    '<div class="rts">' + T('flame', d.k ? L1(d.k) : '–', 'kcal al día', dl(d.k, a.k, '')) + T('gym', d.p ? d.p + ' g' : '–', 'proteína al día', dl(d.p, a.p, ' g')) + T('steps', d.st ? L1(d.st) : '–', 'pasos al día', dl(d.st, a.st, '')) + T('drop', d.ag ? litros(d.ag) + ' L' : '–', 'agua al día') +
    T('scale', d.kg !== null ? fmtKg(d.kg) + ' kg' : '–', 'tu peso', d.dk !== null ? '<em>' + (d.dk > 0 ? '+' : '') + fmtKg(d.dk) + ' kg vs. anterior</em>' : '') + T('coins', d.eu !== null ? eur(d.eu) : d.cur ? '≈ ' + eur(prev) : '–', d.eu !== null || !d.cur ? 'gastado en compra' : 'compra prevista', d.eu !== null && a.eu !== null ? dl(d.eu, a.eu, ' €') : '') + '</div>' +
    (d.k ? '<section class="card-g">' + barras(d.s.kcal, d.dias.map((x, i) => targetKcal(i)), 'kcal', 'Calorías por día', d.k) + '</section>' : '') + (d.st ? '<section class="card-g">' + barras(d.dias.map((x) => pasos[x] || 0), d.dias.map(pasosMeta), 'pasos', 'Pasos por día', d.st) + '</section>' : '') +
    (fk.length ? '<h3 class="jk-sub">Tus fotos</h3><div class="rail fot">' + fk.map((k) => '<button data-photo-open="' + k + '"><img src="' + photos[k] + '" alt=""><span>' + photoLabel(k).split(' · ')[0] + '</span></button>').join('') + '</div>' : '') +
    (comidos.length ? '<h3 class="jk-sub">Lo que has comido</h3><div class="rail">' + comidos.map((x) => recipeCard(DISHES[DISHES[x.id].left ? DISHES[x.id].base : x.id], false)).join('') + '</div>' : '') +
    (d.cur ? '<div class="tools res-a"><button class="tool primary" data-ra="img">' + icon('share') + 'Compartir mi semana</button><button class="tool" data-ra="gasto">' + icon('coins') + (d.eu !== null ? 'Cambiar el gasto' : 'Apuntar lo gastado') + '</button></div>' : '');
}

/* ---- Compra: cada producto con su imagen ---- */
const EMO = {}; ('bacalao🐟sepia🦑mejillones🦪caballa🥫pavo-picado🦃fideos-sopa🍜puerro🧅calabaza🎃coliflor🥦berenjena🍆macarrones🍝espaguetis🍝fideos🍜quinoa🌾garbanzos🫘boniato🍠pita🫓ternera🥩solomillo-cerdo🥩chorizo🌭merluza🐟gambas🦐salmon-ahumado🍣tofu🧊soja-tex🫘bebida-soja🥛yogur-soja🥣proteina-veg💪levadura-nut🧂agave🍯seitan🍖skyr🥣parmesano🧀mozzarella🧀feta🧀queso-crema🧀tomate-triturado🥫leche-coco🥥pesto🌿hummus🥣caldo🍲canela🟤cebolla🧅pimiento🫑calabacin🥒pepino🥒limon🍋zanahoria🥕brocoli🥦judias🫛espinacas🥬champinones🍄guisantes🫛lechuga🥬granola🥣nueces🌰chocolate🍫manzana🍎mango🥭pina🍍arroz🍚basmati🍚gnocchis🥔cuscus🌾tortillas🌯panes🍔patatas🥔ensaladilla🥗maiz🌽alubias🫘lentejas🫘pan-rallado🍞pan🥖pan-molde🍞pollo-empanado🍗entrecot🥩salmon🐟pechuga🍗contramuslos🍗carne-picada🥩bacon🥓atun🥫jamon🍖fiambre-pavo🥪huevos🥚hamburguesas🍔cottage🧀rallado🧀emmental🧀lonchas🧀nata🥛cherry🍅tomates🍅aguacates🥑mayonesa🫙tomate-frito🥫guacamole🥑aceite🫒soja🍶pimenton🌶️curry🍛ajo🧄avena🌾chia🌱cacahuete🥜leche🥛yogur🥣miel🍯platanos🍌proteina💪frutos-rojos🫐').replace(/([a-z][a-z-]*)([^a-z]+)/g, (m, k, e) => { EMO[k] = e; return ''; });
function prodTile(id) { return '<span class="prod" aria-hidden="true">' + (COMPRA_FOTOS.has(id) ? '<img src="img/compra/' + id + '.webp" alt="" loading="lazy">' : EMO[id] || '🛒') + '</span>'; }

/* ---- Portada del chef ---- */
const ASK = ['¿Qué ceno si llego tarde y con hambre?', '¿Cómo llego a la proteína sin batidos?', 'Una idea de postre que encaje hoy'];
function pintaChef() {
  const hay = chefLog.length > 0; $('#view-chef').classList.toggle('chat', hay);
  const i = todayIdx, hecho = plan[i].reduce((a, id, s) => { if (doneSet.has(i + '-' + s)) { a.k += DISHES[id].kcal * pf(i, s); a.p += (DISHES[id].prot || 0) * pf(i, s); } return a; }, { k: xsum(i, 'k'), p: xsum(i, 'p') }), fk = Math.round((targetKcal(i) - hecho.k) / 10) * 10, fp = Math.round(settings.prot - hecho.p);
  $('#chef-hi').innerHTML = hay ? '' : '<h2>' + (settings.name ? esc(settings.name) + ', ¿qué' : '¿Qué') + ' cocinamos?</h2><p>' + (fk > 100 ? 'Hoy te quedan ' + L1(fk) + ' kcal' + (fp > 5 ? ' y ' + fp + ' g de proteína' : '') + '.' : 'Hoy ya has llegado a tus calorías.') + ' Ya conozco tu menú, tus gustos y tu despensa.</p>';
  $('#chef-ask').innerHTML = hay ? '' : ASK.map((t) => '<button class="ask" data-ask>' + t + icon('next') + '</button>').join('');
}

/* ---- Eventos ---- */
function initSemana() {
  pasos = leeJSON('steps-v1', {});
  $('#view-resumen').addEventListener('click', (e) => {
    const w = e.target.closest('[data-rw]'); if (w) { resW = masDias(resW, +w.dataset.rw); renderResumen(); return; }
    const r = e.target.closest('[data-ra]'); if (r) { (r.dataset.ra === 'img' ? makeReport : openSpend)(r); return; }
    const b = e.target.closest('[data-act]'); if (b) onAct(e);
  });
  $('#w-chart').addEventListener('pointermove', pesoPunto); $('#w-chart').addEventListener('pointerdown', pesoPunto);
  $('#w-rng').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { pesoR = +b.dataset.r; pintaPeso(dailyWeights()); } });
  $('#body-cmp').addEventListener('input', (e) => { e.target.parentElement.style.setProperty('--x', e.target.value + '%'); });
  $('#chef-ask').addEventListener('click', (e) => { const b = e.target.closest('[data-ask]'); if (!b || !sampleFn) return; $('#chef-input').value = b.textContent; chefSend(); });
  $('#chef-input').addEventListener('input', (e) => { e.target.style.height = 'auto'; e.target.style.height = Math.min(140, e.target.scrollHeight) + 'px'; });
  $('#sheet-body').addEventListener('click', (e) => {
    const g = e.target.closest('[data-agua]'), m = e.target.closest('[data-meta]'), c = e.target.closest('[data-cmp]');
    if (g) { ponAgua(+g.dataset.d, +g.dataset.agua, true); }
    if (m) { settings.stepsGoal = +m.dataset.meta; store.set('target-v1', JSON.stringify(settings)); m.parentElement.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === m)); renderMenu(); }
    if (c) { cmp[c.dataset.cmp] = +c.dataset.t; pintaProgreso(); closeSheet(); $('#body-cmp').scrollIntoView({ block: 'center' }); }
    if (e.target.closest('#p-salud')) traePasos(true).then(() => closeSheet());
    const p = e.target.closest('#p-ok');
    if (p) { const n = parseInt($('#p-n').value.replace(/\D/g, ''), 10); if (!(n >= 0 && n < 100000)) { toast('Escribe tus pasos con números.'); return; } pasos[dayISO(+p.dataset.d)] = n; store.set('steps-v1', JSON.stringify(pasos)); renderMenu(); if (document.body.dataset.tab === 'resumen') renderResumen(); closeSheet(); toast('Pasos guardados.'); }
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) traePasos(false); }); traePasos(false);
}
