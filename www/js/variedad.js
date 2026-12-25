/* ================= Variedad de la semana =================
   Cuántas comidas y cenas llevan pescado y legumbres. Metas: recomendaciones dietéticas de la AESAN (2022),
   al menos 3 raciones de pescado y 4 de legumbres a la semana. «Generar semana» también las busca. */
const VARIEDAD = [{ k: 'pescado', t: 'Pescado', n: 3, e: '🐟' }, { k: 'legumbre', t: 'Legumbres', n: 4, e: '🫘' }];
const LEGUM = ['garbanzos', 'lentejas', 'alubias', 'tofu', 'soja-tex'];
function esDe(m, k) { return k === 'pescado' ? flagsOf(m).indexOf('pescado') >= 0 : needsOf(m.id).some((n) => LEGUM.indexOf(n[0]) >= 0); }
/* Solo lo que esta persona puede comer */
function variedadDe(pl) {
  const mains = pl.reduce((l, r) => l.concat(r[1], r[3]), []).map((id) => DISHES[id]).filter((m) => m && m.fuera === undefined), hay = Object.keys(DISHES).map((k) => DISHES[k]).filter((m) => m.cat === 'main' && cabe(m));
  return { l: VARIEDAD.filter((v) => hay.filter((m) => esDe(m, v.k)).length >= 3).map((v) => ({ ...v, van: mains.filter((m) => esDe(m, v.k)).length })), dist: new Set(mains.map((m) => m.base || m.id)).size, tot: mains.length };
}
function renderVariedad() {
  const el = $('#variedad'); if (!el) return; const v = variedadDe(plan); el.hidden = !v.l.length; if (!v.l.length) return;
  const todo = v.l.every((x) => x.van >= x.n);
  el.innerHTML = '<h2>Variedad de la semana</h2>' + v.l.map((x) => '<button class="va' + (x.van >= x.n ? ' ok' : '') + '" data-va="' + x.k + '"><span class="va-e" aria-hidden="true">' + x.e + '</span><span class="va-t"><b>' + x.t + '</b><small>' + (x.van >= x.n ? 'Objetivo cumplido' : (x.n - x.van === 1 ? 'Falta 1 plato' : 'Faltan ' + (x.n - x.van) + ' platos')) + '</small></span><span class="va-p" aria-hidden="true">' + Array.from({ length: x.n }, (_, i) => '<i' + (i < x.van ? ' class="on"' : '') + '></i>').join('') + '</span><span class="va-n">' + x.van + '<small>/' + x.n + '</small></span></button>').join('') +
    '<p>' + (todo ? '¡Semana redonda! ' : '') + v.dist + ' platos distintos en ' + v.tot + ' comidas y cenas. Metas semanales de la AESAN (Agencia Española de Seguridad Alimentaria y Nutrición).</p>';
}
function initVariedad() {
  $('#variedad').addEventListener('click', (e) => { const b = e.target.closest('[data-va]'); if (!b) return; setTab('comodin'); const f = document.querySelector('#filters [data-f="' + b.dataset.va + '"]'); f.click(); f.scrollIntoView({ inline: 'center', block: 'nearest' }); });
}
