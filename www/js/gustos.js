/* ================= Dieta, gustos y fotos =================
   Qué come cada persona, qué no le gusta, qué tiene en la cocina y qué foto lleva cada plato. */

/* ---- Tipo de alimentación ---- */
const DIETS = {
  todo: ['De todo', 'Carne, pescado y vegetales', 'pollo-teriyaki'],
  pesc: ['Pescetariana', 'Pescado sí, carne no', 'salmon-patata'],
  veget: ['Vegetariana', 'Con huevos y lácteos', 'shakshuka'],
  vegan: ['Vegana', 'Solo vegetal, sin miel', 'tofu-salteado']
};
const DIET_NO = { todo: [], pesc: ['carne'], veget: ['carne', 'pescado'], vegan: ['carne', 'pescado', 'lact', 'huevo', 'miel'] };
/* ---- Fructosa ----
   Siempre fuera: lo que lleva más fructosa que glucosa (miel, agave, manzana, mango...). Lo de FR_OPC también,
   salvo que la persona diga que lo tolera: la malabsorción depende de la cantidad y cambia de una a otra. */
const FR_OPC = [['platanos', 'Plátano', /pl[aá]tano/i], ['frutos-rojos', 'Frutos rojos', /frutos rojos|fresas?\b|ar[aá]ndano|frambuesa/i], ['pina', 'Piña', /pi[ñn]a\b/i], ['tomate-frito', 'Tomate frito', /tomate frito/i], ['chocolate', 'Chocolate', /chocolate/i]];
const FR_RX = /\bmiel\b|agave|sirope|jarabe|manzana|\bperas?\b|mango|sand[ií]a|mel[oó]n|cereza|\bhigos?\b|\buvas?\b|pasas|d[aá]til|ciruela|melocot|albaricoque|nectarina|naranja|mandarina|kiwi|papaya|granada|macedonia|zumo de fruta|mermelada|az[uú]car|granola|esp[aá]rrago|alcachofa|sorbitol/i, FR_IDS = ['miel', 'agave', 'granola', 'manzana', 'mango'];
function fructosaEn(txt, ids, tolera) { txt = txt.replace(/sin az[uú]car(es)?/gi, ''); return FR_RX.test(txt) || ids.some((x) => FR_IDS.indexOf(x) >= 0) || FR_OPC.some((g) => (tolera || []).indexOf(g[0]) < 0 && (g[2].test(txt) || ids.indexOf(g[0]) >= 0)); }
AVOID_RX.fructosa = { test: (t) => fructosaEn(t, []) }; AVOID_IDS.fructosa = FR_IDS.concat(FR_OPC.map((g) => g[0])).join(' ');
AVOID_RX.fructanos = /cebolla|fideos(?! de arroz)|\bajos?\b|puerro|alcachofa|macarr|espagueti|pasta|gnocchi|cusc|tortillas? de trigo|tortillas? grandes|\bpan\b|\bpanes\b|pita|empanad|rebanada|hummus|inulina/i;
AVOID_IDS.fructanos = 'cebolla ajo macarrones espaguetis fideos-sopa puerro gnocchis cuscus tortillas pan pan-molde panes pita pan-rallado pollo-empanado granola hummus guacamole caldo seitan';
/* ¿Lleva este plato algo que la persona no come? */
function choca(m, no, tolera) { return flagsOf(m).some((k) => no.indexOf(k) >= 0 && (k !== 'fructosa' || fructosaEn(m.items.join(' | '), needsOf(m.id).map((n) => n[0]), tolera))); }
function fructoHTML(o) {
  const f = o.avoid.indexOf('fructosa') >= 0, n = o.avoid.indexOf('fructanos') >= 0; if (!f && !n) return '';
  return '<div class="fructo">' + (f ? '<b>¿Qué toleras?</b><p>Empiezo sin miel, agave, azúcar ni fruta (el limón y el aguacate se quedan). Marca lo que te sienta bien y vuelve al menú.</p><div class="chips">' + FR_OPC.map((g) => '<button type="button" data-tol="' + g[0] + '" aria-pressed="' + ((o.tolera || []).indexOf(g[0]) >= 0) + '">' + g[1] + '</button>').join('') + '</div><p><b>En las etiquetas evita:</b> jarabe de glucosa y fructosa, concentrado de fruta, miel y sorbitol (E-420).</p><p class="av"><b>¿Es intolerancia hereditaria a la fructosa?</b> Este filtro no basta: hay más alimentos prohibidos, también verduras. Sigue solo la dieta de tu médico.</p>' : '') +
    (n ? '<p><b>Fructanos:</b> quito trigo, ajo y cebolla. Las legumbres también llevan algo: si te sientan mal, quítalas en «No me gusta».</p>' : '') + '</div>';
}
AVOID_RX.miel = /\bmiel\b/i; AVOID_IDS.miel = 'miel granola';

/* ---- Ingredientes que no gustan ---- */
const NOPE = [['champinones', 'Setas'], ['brocoli', 'Brócoli'], ['aguacates guacamole', 'Aguacate'], ['garbanzos lentejas alubias hummus', 'Legumbres'], ['tofu', 'Tofu'], ['soja-tex', 'Soja texturizada'], ['espinacas', 'Espinacas'], ['pimiento', 'Pimiento'], ['calabacin', 'Calabacín'], ['berenjena', 'Berenjena'], ['coliflor', 'Coliflor'], ['calabaza', 'Calabaza'], ['cebolla', 'Cebolla'], ['pepino', 'Pepino'], ['atun', 'Atún'], ['salmon salmon-ahumado', 'Salmón'], ['gambas', 'Gambas'], ['sepia mejillones', 'Sepia y mejillones'], ['bacalao', 'Bacalao'], ['caballa', 'Caballa'], ['platanos', 'Plátano'], ['mango pina', 'Mango y piña'], ['cacahuete', 'Cacahuete'], ['curry', 'Curry'], ['boniato', 'Boniato'], ['chocolate', 'Chocolate']];
const GEAR = [['cal', 'Horno o airfryer'], ['bat', 'Batidora']];
const TIEMPOS = [['15', '15 min'], ['25', '25 min'], ['40', '40 min'], ['0', 'Sin prisa']];

function cleanTastes(o) {
  o = o || {};
  const g = o.gear || {};
  return { diet: DIETS[o.diet] ? o.diet : 'todo', nope: Array.isArray(o.nope) ? o.nope.filter((k) => NOPE.some((n) => n[0] === k)) : [], tolera: Array.isArray(o.tolera) ? o.tolera.filter((k) => FR_OPC.some((g) => g[0] === k)) : [], maxMin: +o.maxMin || 0, gear: { cal: g.cal === 0 ? 0 : 1, bat: g.bat === 0 ? 0 : 1 } };
}
function sinDe(diet, avoid) { return (avoid || []).concat(DIET_NO[diet] || []); }
function minsOf(m) { return parseInt(m.time, 10) || 99; }
const gearCache = {};
function needsGear(m) {
  if (!gearCache[m.id]) { const t = m.items.concat(m.steps || []).join(' '); gearCache[m.id] = { cal: /airfryer|horno\b|horn[eé]a|gratina/i.test(t), bat: /tritur|batidora/i.test(t) }; }
  return gearCache[m.id];
}
/* Platos que no van contigo: dieta, alergias, ingredientes que no te gustan o utensilios que no tienes */
function isAvoided(m) {
  const no = sinDe(settings.diet, settings.avoid);
  if (no.length && choca(m, no, settings.tolera)) return true;
  if (settings.nope.length) { const ids = needsOf(m.id).map((n) => n[0]); if (settings.nope.some((g) => g.split(' ').some((id) => ids.indexOf(id) >= 0))) return true; }
  const g = needsGear(m); if ((g.cal && !settings.gear.cal) || (g.bat && !settings.gear.bat)) return true;
  return mateAvoids(m);
}
/* Las versiones vegetales de un plato solo se proponen a quien no puede comer el original */
function cabe(m) { return !m.left && !isAvoided(m) && !(m.de && DISHES[m.de] && !isAvoided(DISHES[m.de])); }
function isVegan(m) { const f = flagsOf(m); return !DIET_NO.vegan.some((k) => f.indexOf(k) >= 0); }

/* ---- Fotos ---- */
const parecidas = {};
function fotoDe(id) {
  const k = String(id).replace(/^L:/, ''); if (FOTOS.has(k)) return k;
  const m = DISHES[k]; if (!m) return null;
  if (m.foto && FOTOS.has(m.foto)) return m.foto;
  return m.custom ? fotoParecida(m) : null;
}
/* Para platos inventados: la foto del plato que más se parece, sin colar carne, pescado ni huevo donde no hay */
function fotoParecida(m) {
  const key = m.id + m.name; if (key in parecidas) return parecidas[key];
  const W = (t) => NORM(t).split(/[^a-z]+/).filter((w) => w.length > 3 && !/^(para|cucharad|gramos|rapid|casero|crudo)/.test(w)).map((w) => w.replace(/(es|s)$/, ''));
  const name = W(m.name), its = W((m.items || []).join(' ')), txt = m.name + ' ' + (m.items || []).join(' ');
  let best = null, bs = 3;
  FOTOS.forEach((id) => {
    const d = DISHES[id]; if (!d || (m.cat && d.cat !== m.cat)) return;
    if (['carne', 'pescado', 'huevo'].some((k) => flagsOf(d).indexOf(k) >= 0 && !AVOID_RX[k].test(txt))) return;
    const dn = W(d.name), di = W(d.items.join(' ')); let sc = 0;
    name.forEach((w) => { if (dn.indexOf(w) >= 0) sc += 3; else if (di.indexOf(w) >= 0) sc += 1; }); its.forEach((w) => { if (di.indexOf(w) >= 0) sc += 0.5; });
    if (sc > bs) { bs = sc; best = id; }
  });
  return (parecidas[key] = best);
}
const SIN_FOTO = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="400" height="400"><rect width="200" height="200" fill="#E9D2AE"/><g fill="none" stroke="#A9793F" stroke-width="4" stroke-linecap="round"><circle cx="100" cy="100" r="42"/><circle cx="100" cy="100" r="26" stroke-opacity=".5"/><path d="M36 66v20q0 8 7 8v42M50 66v20q0 8-7 8M43 66v22M160 66q-12 8-12 34h12v36z"/></g></svg>');
const FUERA_IMG = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="400" height="400"><rect width="200" height="200" fill="#F6D9A8"/><path d="M0 132h200v68H0z" fill="#C98B4B"/><path d="M24 40h152v34H24z" fill="#C8402F"/><path d="M24 40h25v34H24zM75 40h25v34H75zM126 40h25v34h-25z" fill="#FFF6E6"/><g fill="#C8402F"><circle cx="61.500" cy="74" r="12.500"/><circle cx="112.500" cy="74" r="12.500"/><circle cx="163.500" cy="74" r="12.500"/></g><g fill="#FFF6E6"><circle cx="36.500" cy="74" r="12.500"/><circle cx="87.500" cy="74" r="12.500"/><circle cx="138.500" cy="74" r="12.500"/></g><ellipse cx="100" cy="150" rx="52" ry="24" fill="#FFF"/><ellipse cx="100" cy="148" rx="34" ry="14" fill="#E9E1D2"/><path d="M66 145a34 30 0 0 1 68 0z" fill="#1B4A31"/><circle cx="100" cy="112" r="5" fill="#F2B01E"/></svg>');
const dibujo = window.artSrc;
window.artSrc = function (id, emoji, grande) {
  if (esFuera(id)) return FOTOS.has('fuera') ? 'img/platos/' + (grande ? 'g/' : '') + 'fuera.webp' : FUERA_IMG;
  const f = fotoDe(id), k = String(id).replace(/^L:/, ''); if (f) return 'img/platos/' + (grande ? 'g/' : '') + f + '.webp';
  if (DISHES[k] && DISHES[k].n && window.recipeArt(k)) return dibujo(k);
  return DISHES[String(id).replace(/^L:/, '')] ? SIN_FOTO : dibujo(id, emoji);
};
/* ¿La foto es de otro plato parecido? Entonces se avisa en la receta */
function fotoOrientativa(m) { const k = String(m.id).replace(/^L:/, ''), f = fotoDe(k); return !!f && f !== k && !(m.de === f && !/-f$/.test(k)); }

/* ---- Ajustes: bloque de gustos ---- */
function tastesHTML() {
  return '<h3>Tu alimentación</h3><div class="tools">' + Object.keys(DIETS).map((k) => '<button class="tool" data-diet="' + k + '" aria-pressed="' + (settings.diet === k) + '">' + DIETS[k][0] + '</button>').join('') + '</div>' + (settings.diet === 'vegan' ? '<p class="field-note">' + B12 + '</p>' : settings.diet === 'veget' ? '<p class="field-note">El parmesano tradicional lleva cuajo animal. Busca uno con cuajo vegetal.</p>' : '') +
    '<h3>No me gusta</h3><div class="tools">' + NOPE.map((n) => '<button class="tool" data-nope="' + n[0] + '" aria-pressed="' + (settings.nope.indexOf(n[0]) >= 0) + '">' + n[1] + '</button>').join('') + '</div>' +
    '<h3>Tiempo para cocinar entre semana</h3><div class="tools">' + TIEMPOS.map((t) => '<button class="tool" data-tmax="' + t[0] + '" aria-pressed="' + (String(settings.maxMin) === t[0]) + '">' + t[1] + '</button>').join('') + '</div>' +
    '<h3>En mi cocina tengo</h3><div class="tools">' + GEAR.map((g) => '<button class="tool" data-gear="' + g[0] + '" aria-pressed="' + !!settings.gear[g[0]] + '">' + g[1] + '</button>').join('') + '</div>';
}
const B12 = 'La comida vegetal no aporta vitamina B12 de forma fiable: con dieta vegana necesitas un suplemento o alimentos enriquecidos. Pregunta la dosis a tu médico o dietista, y si estás embarazada o tomas medicación, antes de empezar.';
function tasteClick(e) {
  const tb = e.target.closest('[data-tol]');
  if (tb && tb.closest('#sheet-body')) {
    const ix = settings.tolera.indexOf(tb.dataset.tol); if (ix >= 0) settings.tolera.splice(ix, 1); else settings.tolera.push(tb.dataset.tol);
    tb.setAttribute('aria-pressed', ix < 0); store.set('target-v1', JSON.stringify(settings)); const n = applyAvoid(); refreshAll(); toast(n ? 'He cambiado ' + n + (n === 1 ? ' plato' : ' platos') + ' de tu menú.' : 'Guardado. Lo tendré en cuenta en tus menús.'); return;
  }
  const b = e.target.closest('[data-diet],[data-nope],[data-tmax],[data-gear]'); if (!b || !b.closest('#sheet-body')) return;
  const d = b.dataset;
  if (d.diet) settings.diet = d.diet;
  if (d.nope) { const ix = settings.nope.indexOf(d.nope); if (ix >= 0) settings.nope.splice(ix, 1); else settings.nope.push(d.nope); }
  if (d.tmax) settings.maxMin = +d.tmax;
  if (d.gear) settings.gear[d.gear] = settings.gear[d.gear] ? 0 : 1;
  store.set('target-v1', JSON.stringify(settings));
  if (d.nope || d.gear) b.setAttribute('aria-pressed', d.nope ? settings.nope.indexOf(d.nope) >= 0 : !!settings.gear[d.gear]);
  else b.parentElement.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
  if (d.tmax) { toast('Lo tendré en cuenta en la próxima semana que generes.'); return; }
  const n = applyAvoid(); refreshAll(); toast(n ? 'He cambiado ' + n + (n === 1 ? ' plato' : ' platos') + ' de tu menú.' : 'Guardado. Tu menú ya encaja.');
}
