/* ================= Una olla, dos objetivos =================
   Otra persona come del mismo guiso con sus propias calorías. Se cocina una sola vez:
   aquí se calcula el total y cuánto va en cada plato. Se guarda en settings.mate. */

const SLOT_NAMES = ['Desayuno', 'Comida', 'Merienda', 'Cena'];
const rFit = (x, lo, hi) => Math.min(hi, Math.max(lo, Math.round(x * 100) / 100));

function cleanMate(o) {
  if (!o || !(+o.kcal >= 1200 && +o.kcal <= 6000)) return null;
  return {
    name: String(o.name || '').trim().slice(0, 16) || 'Tu pareja', kcal: +o.kcal, prot: +o.prot || 90, goal: GOALS[o.goal] ? o.goal : 'keep',
    avoid: Array.isArray(o.avoid) ? o.avoid.filter((k) => AVOID.some((a) => a[0] === k)) : [],
    diet: DIETS[o.diet] ? o.diet : 'todo',
    slots: Array.isArray(o.slots) && o.slots.length === 4 ? o.slots.map((x) => x ? 1 : 0) : [0, 1, 0, 1],
    skip: o.skip && typeof o.skip === 'object' ? o.skip : {}, body: o.body || {}, own: +o.own || 0
  };
}
/* Lo que no come la otra persona, solo en las comidas que compartís */
function mateAvoids(m) {
  const t = settings.mate; if (!t) return false;
  const no = sinDe(t.diet, t.avoid); if (!no.length) return false;
  return (m.cat === 'main' ? [1, 3] : [0, 2]).some((s) => t.slots[s]) && flagsOf(m).some((k) => no.indexOf(k) >= 0);
}
/* Ración de la otra persona (0 si no come ahí). Se ajusta a los platos de cada día para clavar sus calorías */
function mfOf(pl, i, s) {
  const t = settings.mate; if (!t || !t.slots[s] || t.skip[i + '-' + s] || esFuera(pl[i][s])) return 0;
  const base = sinFuera(pl)[i].reduce((a, id) => a + DISHES[id].kcal, 0);
  return base ? rFit(t.kcal / base, 0.3, 1.6) : 0;
}
const mf = (i, s) => mfOf(plan, i, s);
const tf = (i, s) => pf(i, s) + mf(i, s);
/* Ración al abrir una receta suelta, fuera del menú */
function mfLoose(m) { const t = settings.mate; return t && (m.cat === 'main' ? [1, 3] : [0, 2]).some((s) => t.slots[s]) ? rFit(t.kcal / BASE_KCAL, 0.3, 1.6) : 0; }

/* Alimentos que se pueden repartir por separado, antes de mezclar */
const SEPARABLE = /huevo|hamburgues|lata|loncha|\bpan(es)?\b|rebanada|tiras|tortilla|entrecot|barra|aguacate|pl[aá]tano|pollo|pechuga|contramuslo|ternera|cerdo|salm[oó]n|merluza|gambas|jam[oó]n|pavo|bacon|tofu|patata|boniato/i;
function splitOf(t, a, b) {
  if (!b || !SEPARABLE.test(t) || /rallado|triturado/i.test(t)) return '';
  const tot = scaleItem(t, a + b, true), g = tot.match(/^(\d+)\s?(g)\b/), c = tot.match(/^(\d*½|\d+)\s/);
  let x, y, u = '';
  if (g) { u = ' g'; x = Math.round(+g[1] * a / (a + b) / 5) * 5; y = +g[1] - x; }
  else if (c) { const q = parseInt(c[1], 10) || 0, T = q + (c[1].indexOf('½') >= 0 ? 0.5 : 0); x = Math.round(T * a / (a + b) * 2) / 2; y = T - x; }
  if (!(x > 0 && y > 0)) return '';
  const f = (v) => u ? v + u : halfTxt(v);
  return '<small class="spl">Tú ' + f(x) + ' · ' + esc(settings.mate.name) + ' ' + f(y) + '</small>';
}

/* Panel con los dos platos */
function splitHTML(m, a, b) {
  if (!b) return '';
  const t = settings.mate, p = a / (a + b), me = Math.round(p * 100), ten = Math.min(9, Math.max(1, Math.round(p * 10)));
  const one = (name, f, share, k) => '<div><span class="pl"><img src="' + artSrc(m.id, m.emoji) + '" alt="" style="width:' + Math.round(Math.sqrt(share / Math.max(p, 1 - p)) * 100) + '%"></span><b>' + esc(name) + '</b><strong id="sp-' + k + '">' + Math.round(share * 100 - (k === 'b' ? 0.001 : 0)) + ' %</strong><small>' + Math.round(m.kcal * f) + ' kcal · ' + Math.round((m.prot || 0) * f) + ' g prot.</small></div>';
  return '<section class="split" data-p="' + p + '"><h3>Cómo servirlo</h3><div class="two">' + one('Tú', a, p, 'a') + one(t.name, b, 1 - p, 'b') + '</div>' +
    '<label class="fld">Pesa todo lo que ha salido (gramos)<input id="sp-w" type="text" inputmode="numeric" placeholder="Ej. 850" autocomplete="off"></label>' +
    '<p class="field-note">¿Sin báscula? De cada 10 cucharadas, ' + ten + ' para ti y ' + (10 - ten) + ' para ' + esc(t.name) + '.</p></section>';
}
function weighSplit(inp) {
  const box = inp.closest('.split'), w = parseInt(inp.value.replace(/\D/g, ''), 10), p = +box.dataset.p, ok = w >= 50 && w <= 20000, a = Math.round(w * p / 5) * 5;
  box.querySelector('#sp-a').textContent = ok ? a + ' g' : Math.round(p * 100) + ' %';
  box.querySelector('#sp-b').textContent = ok ? w - a + ' g' : 100 - Math.round(p * 100) + ' %';
}

/* Línea en cada tarjeta del menú */
function mateLine(m, i, s) {
  const t = settings.mate; if (!t || !t.slots[s]) return '';
  const f = mf(i, s), k = ' data-mate="' + i + '-' + s + '"';
  return f ? '<p class="mate-l"><span><b>' + esc(t.name) + '</b> ' + Math.round(m.kcal * f) + ' kcal · ' + Math.round((m.prot || 0) * f) + ' g prot.</span><button' + k + '>No come aquí</button></p>'
    : '<p class="mate-l off"><span>Aquí comes solo tú</span><button' + k + '>Añadir a ' + esc(t.name) + '</button></p>';
}
function mateDay(i) {
  const t = settings.mate; if (!t) return '';
  let n = 0, k = 0, p = 0;
  plan[i].forEach((id, s) => { const f = mf(i, s); if (f) { n++; k += Math.round(DISHES[id].kcal * f); p += Math.round((DISHES[id].prot || 0) * f); } });
  return n ? '<p class="sub"><b>' + esc(t.name) + '</b> come contigo ' + (n === 1 ? 'una vez' : n + ' veces') + ': ' + k + ' kcal y ' + p + ' g de proteína' + (n === 4 ? ', con ' + t.kcal + ' kcal de objetivo' : '') + '.</p>' : '';
}
function renderMate() {
  const t = settings.mate, el = $('#mate-card'), pic = '<span class="duo" aria-hidden="true"><img src="' + artSrc('tofu-curry') + '" alt=""><img src="' + artSrc('tofu-curry') + '" alt=""></span>';
  el.innerHTML = t ? '<div class="matec on"><span><b>Cocinas para ti y ' + esc(t.name) + '</b><small>' + t.kcal + ' kcal al día · ' + GOALS[t.goal][0].toLowerCase() + '</small></span><button class="tool" data-mate-edit>Editar</button></div>'
    : store.get('mate-no') === '1' ? '' : '<div class="matec">' + pic + '<b>Una olla, dos objetivos</b><p>¿Cocinas para alguien más? Hacéis el mismo plato y te digo cuánto va en cada uno.</p><div class="tools"><button class="tool primary" data-mate-edit>Añadir a alguien</button><button class="tool" data-mate-no>Ahora no</button></div></div>';
  $('#list-for').textContent = t ? 'Cantidades para ti y ' + t.name + '.' : '';
}

/* Ficha de la otra persona */
let mateF = null;
function openMate(btn) {
  const t = settings.mate, b = (t && t.body) || {};
  mateF = { name: t ? t.name : '', goal: t ? t.goal : 'keep', sex: b.sex || 'm', age: b.age || '', cm: b.cm || '', kg: b.kg || '', act: b.act || '1.375', own: t && t.own || '', diet: t ? t.diet : 'todo', avoid: t ? t.avoid.slice() : [], slots: t ? t.slots.slice() : [0, 1, 0, 1] };
  const o = mateF, seg = (k, list) => '<div class="seg">' + list.map((x) => '<button type="button" data-mk="' + k + '" data-mv="' + x[0] + '" aria-pressed="' + (String(o[k]) === x[0]) + '">' + x[1] + '</button>').join('') + '</div>';
  openSheet('<div class="chef"><span class="big" aria-hidden="true">' + icon('pot') + '</span><div><small>Una olla, dos objetivos</small><h2 id="r-title">' + (t ? esc(t.name) : '¿Con quién comes?') + '</h2></div></div>' +
    '<div class="matef"><label class="fld">Nombre<input id="mt-name" type="text" maxlength="16" autocomplete="off" value="' + esc(o.name) + '"></label>' +
    '<h3>¿Qué quiere conseguir?</h3>' + seg('goal', [['gain', 'Ganar peso'], ['keep', 'Mantenerse'], ['lose', 'Perder grasa']]) +
    '<h3>Sus datos</h3>' + seg('sex', [['h', 'Hombre'], ['m', 'Mujer']]) +
    '<div class="tri"><label class="fld">Edad<input id="mt-age" type="text" inputmode="numeric" placeholder="años" value="' + o.age + '"></label><label class="fld">Altura<input id="mt-cm" type="text" inputmode="numeric" placeholder="cm" value="' + o.cm + '"></label><label class="fld">Peso<input id="mt-kg" type="text" inputmode="decimal" placeholder="kg" value="' + String(o.kg).replace('.', ',') + '"></label></div>' + seg('act', ACT) +
    '<h3>¿Qué coméis juntos?</h3><div class="seg">' + SLOT_NAMES.map((n, s) => '<button type="button" data-ms="' + s + '" aria-pressed="' + !!o.slots[s] + '">' + n + '</button>').join('') + '</div>' +
    '<h3>¿Cómo come?</h3>' + seg('diet', Object.keys(DIETS).map((k) => [k, DIETS[k][0]])).replace('class="seg"', 'class="seg wrap2"') +
    '<h3>Alergias o alimentos que no come</h3><div class="tools">' + AVOID.map((a) => '<button type="button" class="tool" data-ma="' + a[0] + '" aria-pressed="' + (o.avoid.indexOf(a[0]) >= 0) + '">' + a[1] + '</button>').join('') + '</div><p class="field-note">Quito esos platos de las comidas que compartís. Con alergias, comprueba siempre las etiquetas.</p>' +
    '<label class="fld">¿Ya sabe sus calorías? (opcional)<input id="mt-own" type="text" inputmode="numeric" placeholder="Si no, las calculo yo" value="' + o.own + '"></label>' +
    '<button class="cta-cook" id="mt-save">Guardar</button>' + (t ? '<div class="tools"><button class="tool danger" id="mt-del">' + icon('trash') + 'Quitar a ' + esc(t.name) + '</button></div>' : '') +
    '<p class="field-note">Son estimaciones generales y no sustituyen a un dietista ni a un médico. Cuéntaselo antes: guardas sus datos junto a los tuyos.</p></div>', btn);
}
/* Mismos límites que en la bienvenida. Devuelve un aviso si algo no vale y corrige el objetivo cuando no es prudente */
function bodyIssue(o) {
  if (!(o.age >= 14 && o.age <= 99)) return o.age && o.age < 14 ? 'Los cálculos son para mayores de 14 años.' : 'Escribe la edad (de 14 a 99).';
  if (!(o.cm >= 120 && o.cm <= 230)) return 'Escribe la altura en centímetros.';
  if (!(o.kg >= 35 && o.kg <= 250)) return 'Escribe el peso en kilos.';
  return '';
}
function safeGoal(o) { return o.goal === 'lose' && (o.age < 18 || o.kg / Math.pow(o.cm / 100, 2) < 18.5) ? 'keep' : o.goal; }
function saveMate() {
  const o = mateF, n = (id) => parseFloat($(id).value.replace(',', '.')) || '';
  o.age = n('#mt-age'); o.cm = n('#mt-cm'); o.kg = n('#mt-kg');
  const bad = bodyIssue(o); if (bad) { toast(bad); return; }
  if (!o.slots.some(Boolean)) { toast('Elige al menos una comida que hagáis juntos.'); return; }
  const g = safeGoal(o), moved = g !== o.goal; o.goal = g;
  const c = calcTargets(o), own = parseInt($('#mt-own').value.replace(/\D/g, ''), 10) || 0;
  if (own && !(own >= 1200 && own <= 6000)) { toast('Pon entre 1200 y 6000 kcal.'); return; }
  if (own && own < c.tdee && safeGoal({ age: o.age, cm: o.cm, kg: o.kg, goal: 'lose' }) === 'keep') { toast('Con sus datos no propongo un déficit. Pon ' + c.tdee + ' kcal o más.'); return; }
  const old = JSON.stringify(plan);
  settings.mate = cleanMate({ name: $('#mt-name').value, kcal: own || c.kcal, prot: c.prot, goal: o.goal, diet: o.diet, avoid: o.avoid, slots: o.slots, skip: settings.mate ? settings.mate.skip : {}, body: { sex: o.sex, age: o.age, cm: o.cm, kg: o.kg, act: o.act }, own: own });
  store.set('target-v1', JSON.stringify(settings)); applyAvoid(); refreshAll(); closeSheet(); setTab('menu');
  const t = settings.mate, ch = JSON.parse(old).reduce((a, r, i) => a + r.filter((id, s) => plan[i][s] !== id).length, 0);
  toast(moved ? 'Con sus datos no propongo un déficit. He puesto mantenimiento: ' + t.kcal + ' kcal.' : t.name + ': ' + t.kcal + ' kcal al día. ' + (ch ? (ch === 1 ? 'He cambiado 1 plato' : 'He cambiado ' + ch + ' platos') + ' que no come.' : 'La compra ya es para dos.'));
}
function mateClick(e) {
  const q = (s) => e.target.closest(s); let b;
  if ((b = q('[data-mate-edit]'))) { openMate(b); return; }
  if (q('[data-mate-no]')) { store.set('mate-no', '1'); renderMate(); toast('Lo tienes en Ajustes cuando quieras.'); return; }
  if ((b = q('[data-mate]'))) { const t = settings.mate, k = b.dataset.mate; if (!t) return; if (t.skip[k]) delete t.skip[k]; else t.skip[k] = 1; store.set('target-v1', JSON.stringify(settings)); renderMenu(); renderList(); return; }
  if (!mateF) return;
  if ((b = q('[data-mk]'))) { mateF[b.dataset.mk] = b.dataset.mv; b.parentElement.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)); return; }
  if ((b = q('[data-ms]'))) { const s = +b.dataset.ms; mateF.slots[s] = mateF.slots[s] ? 0 : 1; b.setAttribute('aria-pressed', !!mateF.slots[s]); return; }
  if ((b = q('[data-ma]'))) { const ix = mateF.avoid.indexOf(b.dataset.ma); if (ix >= 0) mateF.avoid.splice(ix, 1); else mateF.avoid.push(b.dataset.ma); b.setAttribute('aria-pressed', ix < 0); return; }
  if (q('#mt-save')) { saveMate(); return; }
  if (q('#mt-del')) { settings.mate = null; store.set('target-v1', JSON.stringify(settings)); refreshAll(); closeSheet(); toast('Vuelves a cocinar para una persona.'); }
}
